"""Trace the thin field-boundary lines of the council's 1:2500 site map into simplified model-axes polylines
(world/data/council_lines.json). The scan itself stays outside the repository (set LOCDIR). Check-only helper, run once.
Steps: dark thin strokes -> skeleton -> pixel graph -> polylines -> drop what lies on roads, buildings, text or the red site line."""
import sys, os, json, math
import numpy as np, cv2
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from ovlvec import q, itm_px, SCAN
from geo import itm_to_model, model_to_itm
Image = __import__('PIL.Image', fromlist=['Image']); Image.MAX_IMAGE_PIXELS = None

def px_to_model(X, Y):
    # inverse of ovlvec.m_px
    Xr = (X - q['cx']) * q['mpp']; Yr = (q['cy'] - Y) * q['mpp']; a = q['rot']
    dE = Xr * math.cos(a) + Yr * math.sin(a); dN = -Xr * math.sin(a) + Yr * math.cos(a)
    return itm_to_model(q['E0'] + dE, q['N0'] + dN)

def zhang_suen(img):
    img = img.copy().astype(np.uint8)
    def nb(im):
        P = np.pad(im, 1)
        return [P[:-2, 1:-1], P[:-2, 2:], P[1:-1, 2:], P[2:, 2:], P[2:, 1:-1], P[2:, :-2], P[1:-1, :-2], P[:-2, :-2]]
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            n = nb(img); P2, P3, P4, P5, P6, P7, P8, P9 = n
            B = sum(x.astype(int) for x in n)
            seq = n + [n[0]]
            A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(int) for i in range(8))
            if step == 0: c3 = (P2 * P4 * P6 == 0) & (P4 * P6 * P8 == 0)
            else: c3 = (P2 * P4 * P8 == 0) & (P2 * P6 * P8 == 0)
            m = (img == 1) & (B >= 2) & (B <= 6) & (A == 1) & c3
            if m.any(): img[m] = 0; changed = True
    return img

def trace(sk):
    """skeleton -> list of pixel polylines (x, y)"""
    H, W = sk.shape
    ys, xs = np.nonzero(sk); pts = set(zip(xs.tolist(), ys.tolist()))
    def nbrs(p):
        x, y = p
        return [(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy) and (x + dx, y + dy) in pts]
    deg = {p: len(nbrs(p)) for p in pts}
    nodes = {p for p, d in deg.items() if d != 2}
    seen = set(); lines = []
    def walk(a, b):
        path = [a, b]; seen.add((a, b)); seen.add((b, a))
        while path[-1] not in nodes:
            cur = path[-1]; nx = [n for n in nbrs(cur) if n != path[-2] and (cur, n) not in seen]
            if not nx: break
            n = nx[0]; seen.add((cur, n)); seen.add((n, cur)); path.append(n)
        return path
    for a in nodes:
        for b in nbrs(a):
            if (a, b) not in seen: lines.append(walk(a, b))
    for a in list(pts):                       # closed loops
        for b in nbrs(a):
            if (a, b) not in seen and a not in nodes: lines.append(walk(a, b))
    return lines

def main(thr=215):
    im = np.array(Image.open(SCAN + 'locimg-000.jpg').convert('RGB')).astype(int)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    gray = (r + g + b) // 3
    dark = (gray < thr) & (abs(r - b) < 60)                  # not the red site line / coloured annotation
    x0, y0, x1, y1 = 200, 250, 2620, 2120
    mask = np.zeros_like(dark); mask[y0:y1, x0:x1] = True; dark &= mask
    dark_u8 = dark.astype(np.uint8)
    # remove bold strokes (building outlines, text): opening with a 5x5 element marks the thick parts
    thin = cv2.morphologyEx(dark_u8, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    sk = zhang_suen(thin)
    lines = trace(sk)
    out = []
    for pl in lines:
        if len(pl) < 12: continue                           # < ~8 m
        P = [px_to_model(x, y) for x, y in pl[::3] + ([pl[-1]] if (len(pl) - 1) % 3 else [])]
        L = LineString(P).simplify(.8)
        if L.length >= 8: out.append(L)
    return out

def filtered(lines, near):
    """drop strokes that are really roads, building outlines, annotation or the school site"""
    from vectors import dec_pts, SCHOOL
    road_polys = []
    for r in near['roads'] + near['paths']:
        road_polys.append(LineString(dec_pts(r['p'])).buffer(r['w'] / 2 + 2.2))
    for b in near['buildings']:
        road_polys.append(Polygon(dec_pts(b['p'])).buffer(1.6))
    ex = unary_union(road_polys + [SCHOOL.buffer(2)])
    # annotation block (pixel rectangle)
    ann = Polygon([px_to_model(x, y) for x, y in [(800, 680), (1450, 680), (1450, 850), (800, 850)]])
    ex = unary_union([ex, ann])
    out = []
    for L in lines:
        d = L.difference(ex)
        for q in ([d] if d.geom_type == 'LineString' else list(getattr(d, 'geoms', []))):
            if q.geom_type == 'LineString' and q.length >= 6: out.append(q)
    return out

if __name__ == '__main__':
    raw = main()
    near = json.load(open(os.path.join(HERE, 'data', 'near_vec.json')))
    f = [L.simplify(.9) for L in filtered(raw, near)]
    json.dump([[(round(x, 1), round(z, 1)) for x, z in L.coords] for L in f], open(os.path.join(HERE, 'data', 'council_lines.json'), 'w'), separators=(',', ':'))
    print(len(f), 'lines', round(sum(L.length for L in f) / 1000, 1), 'km')

"""Ground colour of the detailed square, for the painted land map in src/61-roads.js.

  python world/near_tint.py [folder with img_mid.webp, near_vec.json and near_water.bin]   (default world/data)

Takes the NEAR square out of the cloud-free satellite picture (Copernicus Sentinel-2), removes everything that is not open
ground (houses, roads, yards, water: the page draws those itself) and fills the holes from the ground around them.
Writes world/data/near_tint.webp: 600 x 600 pixels of 8 m, row 0 = z max (north), column 0 = x min (east).
"""
import json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates, binary_dilation, percentile_filter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from geo import NEAR
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'data')
N, CELL = 600, 8.0
MID = (-11950.0, 12050.0, -12020.0, 11980.0)

def read_grid(path):
    b = open(path, 'rb').read(); nx, nz = struct.unpack('<ii', b[4:12]); x0, z0, dx, dz, sc, of = struct.unpack('<6f', b[12:36]); by = struct.unpack('<i', b[36:40])[0]
    n = nx * nz; body = np.frombuffer(b[40:], np.uint8)
    p = (body[:n].astype(np.int64) | (body[n:2 * n].astype(np.int64) << 8)) if by == 2 else body[:n].astype(np.int64)
    q = np.cumsum(np.cumsum(p.reshape(nz, nx), 1), 0)
    q = ((q + 32768) % 65536 - 32768) if by == 2 else ((q + 128) % 256 - 128)
    return q * sc + of, x0, z0, dx, dz

def dec(p):
    o, x, z = [], 0, 0
    for i in range(0, len(p), 2):
        x += p[i]; z += p[i + 1]; o.append((x / 10, z / 10))
    return o

def main():
    im = np.asarray(Image.open(os.path.join(SRC, 'img_mid.webp')).convert('RGB'), float) / 255
    h, w = im.shape[:2]; k = w / (MID[1] - MID[0])
    xs = NEAR[0] + (np.arange(N) + .5) * CELL; zs = NEAR[3] - (np.arange(N) + .5) * CELL
    cx = (xs - MID[0]) * k - .5; cy = (MID[3] - zs) * k - .5
    gy, gx = np.meshgrid(cy, cx, indexing='ij')
    lin = im ** 2.2
    a = np.stack([map_coordinates(lin[..., c], [gy, gx], order=3, mode='nearest') for c in range(3)], -1).clip(0, 1)
    # what is not open ground
    S = 4; mask = Image.new('L', (N * S, N * S)); d = ImageDraw.Draw(mask)
    P = lambda q: ((q[0] - NEAR[0]) / CELL * S, (NEAR[3] - q[1]) / CELL * S)
    v = json.load(open(os.path.join(SRC, 'near_vec.json')))
    m = lambda metres: max(1, int(round(metres / CELL * S)))
    for b in v['buildings']:
        pts = [P(q) for q in dec(b['p'])]
        if len(pts) > 2: d.polygon(pts, fill=255); d.line(pts + [pts[0]], fill=255, width=m(14))
    for r in v['roads']: d.line([P(q) for q in dec(r['p'])], fill=255, width=m(r['w'] + (12 if r['c'] == 'regional' else 5)))
    for r in v.get('parking', []):
        pts = [P(q) for q in dec(r['p'])]
        if len(pts) > 2: d.polygon(pts, fill=255); d.line(pts + [pts[0]], fill=255, width=m(12))
    bad = np.asarray(mask.resize((N, N), Image.BOX), float) / 255 > .3
    wat, wx, wz, dx, dz = read_grid(os.path.join(SRC, 'near_water.bin'))
    sd = map_coordinates(wat, [np.meshgrid((zs - wz) / dz, (xs - wx) / dx, indexing='ij')[0], np.meshgrid((zs - wz) / dz, (xs - wx) / dx, indexing='ij')[1]], order=1, mode='nearest')
    blue = a[..., 2] > a[..., 0] * 1.15                       # water seen by the satellite (its tide differs from the map's)
    bad |= (sd < 6) | binary_dilation(blue & (sd < 200), iterations=1)
    # inland, pixels much brighter or greyer than the ground round them are roofs, yards and lanes (partly) that no map shows
    lum = a.mean(-1); low = percentile_filter(lum, 30, size=25); gr = a[..., 1] / np.maximum(a[..., 0], 1e-3); hi = percentile_filter(gr, 70, size=25)
    bad |= (sd > 45) & ((lum > low * 1.42) | ((gr < hi * .74) & (hi > 1.25) & (lum > low * 1.12)))
    good = (~bad).astype(float)
    out = a.copy(); left = bad.copy()
    for sig in (1.5, 3, 6, 14, 40):
        wgt = gaussian_filter(good, sig); fil = np.stack([gaussian_filter(a[..., c] * good, sig) for c in range(3)], -1) / np.maximum(wgt, 1e-6)[..., None]
        use = left & (wgt > .08); out[use] = fil[use]; left &= ~use
    soft = gaussian_filter(bad.astype(float), .8)[..., None]   # no hard edges round the filled places
    sm = np.stack([gaussian_filter(out[..., c], 1.0) for c in range(3)], -1); out = out * (1 - soft) + sm * soft
    img = Image.fromarray((out.clip(0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8))
    dst = os.path.join(HERE, 'data', 'near_tint.webp'); img.save(dst, quality=88, method=6); print(dst, os.path.getsize(dst), 'bytes')
main()

"""Checks near_vec.json and far_vec.json as written (decoded), prints counts; anything non-zero under FAULTS needs a look."""
import os, sys, json, math, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
from vectors import dec_pts, SCHOOL, R336Z
from pack import write_grid
D = os.path.join(HERE, 'data')
d = json.load(open(os.path.join(D, 'near_vec.json')))
roads = [(r, LineString(dec_pts(r['p']))) for r in d['roads']]
pub = [(r, L) for r, L in roads if r['c'] in ('regional', 'local', 'lane')]
blds = [Polygon(dec_pts(b['p'])) for b in d['buildings']]
walls = [LineString(dec_pts(w['p'])) for w in d['walls']]
print('near: roads', len(roads), 'paths', len(d['paths']), 'buildings', len(blds), 'walls', len(walls), {o: round(sum(L.length for w, L in zip(d['walls'], walls) if w['o'] == o) / 1000, 1) for o in 'mcg'}, 'trees', len(d['trees']) // 4, 'streams', len(d['streams']), 'places', len(d['places']))
print('FAULTS')
print(' invalid building rings', sum(not b.is_valid for b in blds), '| under 5 m2', sum(b.area < 5 for b in blds))
bt = STRtree(blds); dbl = 0; ov = 0
for i, b in enumerate(blds):
    for j in bt.query(b):
        if j > i and b.is_valid and blds[j].is_valid:
            a = b.intersection(blds[j]).area
            if a > .4 * min(b.area, blds[j].area): dbl += 1
            elif a > 1: ov += 1
print(' doubled buildings', dbl, '| overlapping > 1 m2', ov)
cor = unary_union([L.buffer(r['w'] / 2 - .15, cap_style=2) for r, L in pub])
print(' buildings on a public road (> 1 m2)', sum(b.intersection(cor).area > 1 for b in blds if b.is_valid))
wt = STRtree(walls)
cross = sum(1 for r, L in roads for j in wt.query(L) if walls[j].intersects(L))
print(' wall/road crossings', cross, '| wall metres inside public carriageways', round(sum(L.intersection(cor).length for L in walls), 1))
bu = unary_union([b.buffer(0) for b in blds])
print(' wall metres inside buildings', round(sum(L.intersection(bu).length for L in walls), 1), '| in school grounds', round(sum(L.intersection(SCHOOL).length for L in walls), 1))
dev = [abs(z - R336Z) for r, L in roads if r['r'] == 'R336' for t in np.arange(0, L.length, 2) for x, z in [L.interpolate(t).coords[0]] if -300 <= x <= 400]
print(' R336 max |z - 24.4| for x -300..400:', round(max(dev), 2), 'm over', len(dev), 'samples')
# water: the land/sea grid made by the dem job (copy in world/data if present)
g = os.path.join(D, 'near_water.bin')
if os.path.exists(g):
    import struct
    raw = open(g, 'rb').read(); nx, nz, x0, z0, dx, dz, sc, off, nb = struct.unpack_from('<ii6fi', raw, 4)
    p = np.frombuffer(raw, np.uint8, nx * nz, 4 + 36).reshape(nz, nx).astype(np.int64)
    a = np.cumsum(np.cumsum(p, 0), 1) & 255; a = np.where(a > 127, a - 256, a) * sc + off
    def wat(x, z): return a[min(nz - 1, max(0, int(round((z - z0) / dz)))), min(nx - 1, max(0, int(round((x - x0) / dx))))]
    wet = [(round(b.centroid.x), round(b.centroid.y), int(wat(b.centroid.x, b.centroid.y))) for b in blds if wat(b.centroid.x, b.centroid.y) < -5]
    print(' buildings more than 5 m into water', len(wet), wet[:6])
names = sorted({r['n'] for r, L in roads if r['n']})
print('road names:', ', '.join(names))
for f in ('near_vec.json', 'far_vec.json'):
    b = open(os.path.join(D, f), 'rb').read(); c = zlib.compressobj(9, zlib.DEFLATED, -15)
    print(f, len(b), 'raw deflate', len(c.compress(b) + c.flush()))
f = json.load(open(os.path.join(D, 'far_vec.json')))
print('far: roads', len(f['roads']), 'buildings', len(f['buildings']) // 6, 'places', len(f['places']))
print('far names:', '; '.join(sorted({p['ga'] for p in f['places'] if p['ga']})))
# far buildings against the dem job's far water grid (50 m cells, so only clearly wet ones count)
g = os.path.join(D, 'far_water.bin')
if os.path.exists(g):
    import struct
    raw = open(g, 'rb').read(); nx, nz, x0, z0, dx, dz, sc, off, nb = struct.unpack_from('<ii6fi', raw, 4)
    p = np.frombuffer(raw, np.uint8, nx * nz, 40).reshape(nz, nx).astype(np.int64)
    a = np.cumsum(np.cumsum(p, 0), 1) & 255; a = np.where(a > 127, a - 256, a) * sc + off
    b = np.array(f['buildings']).reshape(-1, 6); xz = np.cumsum(b[:, :2], 0)
    i = np.clip(np.round((xz[:, 0] - x0) / dx).astype(int), 0, nx - 1); j = np.clip(np.round((xz[:, 1] - z0) / dz).astype(int), 0, nz - 1)
    print('far buildings more than 40 m into water:', int((a[j, i] < -40).sum()), 'of', len(b))

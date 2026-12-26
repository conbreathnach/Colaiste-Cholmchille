import sys, json, os, math
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, 'data', 'far_vec.json')))
cx, cz, hw, px = float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), 1600
s = px / (2 * hw); im = Image.new('RGB', (px, px), (240, 240, 232)); g = ImageDraw.Draw(im)
T = lambda x, z: (px / 2 - (x - cx) * s, px / 2 + (z - cz) * s)
for r in d['roads']:
    p = r['p']; x = p[0]; z = p[1]; pts = [T(x, z)]
    for i in range(2, len(p), 2): x += p[i]; z += p[i + 1]; pts.append(T(x, z))
    g.line(pts, fill={'regional': (220, 120, 30), 'local': (120, 120, 120), 'lane': (190, 190, 190)}[r['c']], width=2 if r['c'] == 'regional' else 1)
b = d['buildings']; x = z = 0
for i in range(0, len(b), 6):
    x += b[i]; z += b[i + 1]; X, Y = T(x, z); g.rectangle([X - 1, Y - 1, X + 1, Y + 1], fill=(200, 50, 50))
for p in d['places']:
    X, Y = T(p['x'], p['z']); g.ellipse([X - 3, Y - 3, X + 3, Y + 3], fill=(0, 0, 200)); g.text((X + 4, Y - 5), p['ga'] or p['en'], fill=(0, 0, 0))
im.save(sys.argv[1])

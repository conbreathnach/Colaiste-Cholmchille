# Overlay the generated building (walls = coll boxes, doors, windows, room codes) on a plan sheet.
# usage: python tools/plan_overlay.py building.json LEVEL sheet.jpg out.png X0 X1 Z0 Z1 ppm [sx sy]
# The sheets are the approved floor plans rasterised at 200 dpi (not in the repository). Shift sx sy in pixels, checked by
# matching the lift shaft, the stairs and the courtyard between sheets: ground floor 0 0, first floor -2.9 3.1,
# second floor 38 1 (an earlier 39 21 put the whole second floor 0.51 m too far south), roof plan -1 2 against the ground floor.
# The thick dashed line round the building is a boundary mark just OUTSIDE the wall, never a wall face.
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
Image.MAX_IMAGE_PIXELS = None
bj, lv, src, out = sys.argv[1:5]; X0, X1, Z0, Z1, ppm = map(float, sys.argv[5:10])
sx = float(sys.argv[10]) if len(sys.argv) > 10 else 0; sy = float(sys.argv[11]) if len(sys.argv) > 11 else 0
S, OX, OY = 39.37, 1420 + sx, 3150 + sy
B = json.load(open(bj)); L = next(l for l in B['levels'] if l['id'] == lv)
im = Image.open(src).convert('L').crop((int(OX + X0 * S), int(OY + Z0 * S), int(OX + X1 * S), int(OY + Z1 * S)))
W, H = int((X1 - X0) * ppm), int((Z1 - Z0) * ppm)
im = im.resize((W, H), Image.LANCZOS).point(lambda p: 110 + p * 145 // 255).convert('RGB')
d = ImageDraw.Draw(im, 'RGBA')
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 11)
except Exception: f = ImageFont.load_default()
P = lambda X, Z: ((X - X0) * ppm, (Z - Z0) * ppm)
for X in range(math.ceil(X0), int(X1) + 1):
    d.line([P(X, Z0), P(X, Z1)], fill=(0, 120, 255, 90 if X % 5 == 0 else 28))
    if X % 5 == 0: d.text((P(X, Z0)[0] + 2, 2), str(X), fill=(0, 80, 220), font=f)
for Z in range(math.ceil(Z0), int(Z1) + 1):
    d.line([P(X0, Z), P(X1, Z)], fill=(255, 0, 150, 90 if Z % 5 == 0 else 28))
    if Z % 5 == 0: d.text((2, P(X0, Z)[1] + 1), str(Z), fill=(200, 0, 120), font=f)
for c in L['coll']:
    x0, x1, z0, z1 = c[:4]
    d.rectangle([P(x0, z0), P(x1, z1)], fill=(230, 30, 30, 120))
for c in L.get('curved', []):
    cx, cz, r0, r1 = c['cx'], c['cz'], c['r0'], c['r1']
    for s in c['segs']:
        d.arc([P(cx - r1, cz - r1), P(cx + r1, cz + r1)], s[0], s[1], fill=(230, 30, 30, 160), width=max(1, int((r1 - r0) * ppm)))
for w in L['windows']:
    pl, a0, a1 = w['plane'], w['a0'], w['a1']
    if w['dir'] in ('N', 'S'): d.line([P(a0, pl), P(a1, pl)], fill=(20, 120, 255, 230), width=4)
    else: d.line([P(pl, a0), P(pl, a1)], fill=(20, 120, 255, 230), width=4)
for dr in L['doors']:
    b = dr['box']; d.rectangle([P(b[0], b[2]), P(b[1], b[3])], outline=(255, 140, 0, 255), fill=(255, 170, 0, 90), width=2)
for r in L['rooms']:
    if not r.get('rect'): continue
    x0, x1, z0, z1 = r['rect']; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    if X0 < cx < X1 and Z0 < cz < Z1: d.text(P(cx - 0.9, cz - 0.2), r['code'], fill=(0, 120, 50), font=f)
im.save(out); print(out, im.size)

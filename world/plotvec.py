"""Draw near_vec.json to a PNG (check only):  plotvec.py out.png cx cz half_width_m [px]"""
import sys, json, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
def dec(p):
    o = []; x = z = 0
    for i in range(0, len(p), 2):
        x = p[i] if i == 0 else x + p[i]; z = p[i + 1] if i == 0 else z + p[i + 1]; o.append((x / 10, z / 10))
    return o
def main(out, cx, cz, hw, px=1400, path=os.path.join(HERE, 'data', 'near_vec.json')):
    d = json.load(open(path)); s = px / (2 * hw)
    im = Image.new('RGB', (px, px), (236, 238, 226)); g = ImageDraw.Draw(im)
    T = lambda pts: [(px / 2 - (x - cx) * s, px / 2 + (z - cz) * s) for x, z in pts]   # +x west => left side shows +x? mirror so east is right
    LU = {'grass': (214, 232, 190), 'scrub': (190, 205, 160), 'wood': (150, 190, 140), 'sand': (240, 226, 170), 'bog': (205, 190, 170), 'pitch': (150, 215, 150), 'graveyard': (200, 210, 200), 'farmyard': (225, 215, 190)}
    for l in d['landuse']: g.polygon(T(dec(l['p'])), fill=LU.get(l['k'], (220, 220, 220)))
    for c in d['coast']:
        pts = T(dec(c['p']))
        if len(pts) > 2 and 'w' not in c: g.polygon(pts, fill={'beach': (245, 228, 160), 'rock': (150, 150, 150), 'islet': (170, 190, 150)}.get(c['k'], (200, 200, 200)))
        else: g.line(pts, fill=(90, 90, 90), width=3)
    for l in d['lakes']: g.polygon(T(dec(l['p'])), fill=(150, 190, 235))
    for st in d['streams']: g.line(T(dec(st['p'])), fill=(80, 140, 230), width=max(1, int(st['w'] * s)))
    for w in d['walls']: g.line(T(dec(w['p'])), fill={'m': (120, 90, 60), 'c': (200, 80, 200), 'g': (170, 140, 110)}[w['o']], width=1)
    RC = {'regional': (230, 150, 60), 'local': (255, 255, 255), 'lane': (250, 250, 250), 'drive': (235, 235, 235)}
    for r in sorted(d['roads'], key=lambda r: r['w']):
        pts = T(dec(r['p'])); g.line(pts, fill=(110, 110, 110), width=max(1, int(r['w'] * s) + 2)); g.line(pts, fill=RC[r['c']], width=max(1, int(r['w'] * s)))
    for r in d['paths']: g.line(T(dec(r['p'])), fill=(160, 110, 60), width=1)
    BK = {'house': (200, 80, 80), 'shed': (150, 150, 150), 'school': (60, 60, 220), 'church': (150, 60, 160), 'shop': (230, 150, 0), 'health': (0, 170, 170), 'factory': (90, 90, 90), 'farm': (170, 130, 60), 'garage': (120, 120, 160), 'ruin': (190, 190, 190), 'other': (170, 170, 170)}
    for i, b in enumerate(d['buildings']): g.polygon(T(dec(b['p'])), fill=BK.get(b['k'], (0, 0, 0)), outline=(0, 0, 0) if not b.get('s') else (0, 0, 255))
    t = d['trees']
    for i in range(0, len(t), 4): x, z = t[i] / 10, t[i + 1] / 10; X, Y = T([(x, z)])[0]; g.ellipse([X - 2, Y - 2, X + 2, Y + 2], fill=(40, 120, 40))
    for p in d['places']: X, Y = T([(p['x'], p['z'])])[0]; g.text((X, Y), p['ga'], fill=(0, 0, 0))
    im.save(out)
if __name__ == '__main__':
    a = sys.argv; main(a[1], float(a[2]), float(a[3]), float(a[4]), int(a[5]) if len(a) > 5 else 1400)

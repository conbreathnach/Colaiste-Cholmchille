"""Check only: draw near_vec.json over the council map (reads the scan from the scratchpad; writes to out/ only).
usage: ovlvec.py out.png [which: all|walls|roads] [x0 x1 z0 z1 crop in model m]"""
import sys, os, json, math
from PIL import Image, ImageDraw
from geo import model_to_itm
HERE = os.path.dirname(os.path.abspath(__file__))
SCAN = os.environ.get('LOCDIR', '/tmp/claude-0/-home-user/ae3e0fdd-511c-5c73-8434-9c0aa4f806f2/scratchpad/world/geo/')
Image.MAX_IMAGE_PIXELS = None
q = json.load(open(SCAN + 'loc_fit.json'))
def itm_px(E, N):
    dE, dN = E - q['E0'], N - q['N0']; a = q['rot']
    X = dE * math.cos(a) - dN * math.sin(a); Y = dE * math.sin(a) + dN * math.cos(a)
    return q['cx'] + X / q['mpp'], q['cy'] - Y / q['mpp']
def m_px(x, z): return itm_px(*model_to_itm(x, z))
def dec(p):
    o = []; x = z = 0
    for i in range(0, len(p), 2):
        x = p[i] if i == 0 else x + p[i]; z = p[i + 1] if i == 0 else z + p[i + 1]; o.append((x / 10, z / 10))
    return o
def main(out, which='all', path=os.path.join(HERE, 'data', 'near_vec.json')):
    d = json.load(open(path)); im = Image.open(SCAN + 'locimg-000.jpg').convert('RGB'); g = ImageDraw.Draw(im)
    T = lambda pts: [m_px(x, z) for x, z in pts]
    if which in ('all', 'walls'):
        for w in d['walls']: g.line(T(dec(w['p'])), fill={'m': (255, 0, 0), 'c': (200, 0, 200), 'g': (0, 160, 255)}[w['o']], width=3)
    if which in ('all', 'roads'):
        for r in d['roads'] + d['paths']: g.line(T(dec(r['p'])), fill=(0, 170, 0), width=3)
    if which in ('all', 'buildings'):
        for b in d['buildings']: g.polygon(T(dec(b['p'])), outline=(0, 0, 255))
    im.crop((200, 250, 2620, 2120)).save(out)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'all')

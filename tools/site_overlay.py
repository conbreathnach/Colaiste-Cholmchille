"""Lay the lines of the 1:500 site plan (council file 2361133) in red over a top view made by topview.cjs.
usage: site_overlay.py top.png site-1.jpg out.png X0 X1 Z0 Z1 [ppm]   site plan pixels: px = 2656.5 + 15.748 x, py = 2931 + 15.748 z (south at the top)"""
import sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
top, site, out = sys.argv[1:4]; x0, x1, z0, z1 = map(float, sys.argv[4:8]); s = float(sys.argv[8]) if len(sys.argv) > 8 else 8
K, OX, OY = 15.748, 2656.5, 2931.0
t = np.asarray(Image.open(top).convert('RGB')).astype(float); h, w = t.shape[:2]
S = Image.open(site).convert('L')
# picture row 0 is z0: the sheet has south at the top as well
X = (np.arange(w) + .5) / s + x0; Z = z0 + (np.arange(h) + .5) / s
px = np.clip(OX + K * X, 0, S.size[0] - 1).astype(int); py = np.clip(OY + K * Z, 0, S.size[1] - 1).astype(int)
p = np.asarray(S)[py][:, px].astype(float); a = np.clip((190 - p) / 120, 0, 1)[..., None]
r = t * .75 + 50; r = r * (1 - a) + np.array([225, 20, 20]) * a
Image.fromarray(np.clip(r, 0, 255).astype('uint8')).save(out); Image.fromarray(p.astype('uint8')).save(out.replace('.png', '_plan.png'))

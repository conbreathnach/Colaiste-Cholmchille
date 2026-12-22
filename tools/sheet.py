# contact sheets: python3 sheet.py <dir> <prefix-out> [cols rows]
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; C = int(sys.argv[3]) if len(sys.argv) > 3 else 3; Rr = int(sys.argv[4]) if len(sys.argv) > 4 else 3
fs = sorted(glob.glob(os.path.join(d, '*.png')))
try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: f = ImageFont.load_default()
n = C * Rr
for s in range(0, len(fs), n):
    ims = [Image.open(p).convert('RGB') for p in fs[s:s + n]]
    w, h = ims[0].size
    sh = Image.new('RGB', (C * w, Rr * h), (255, 255, 255)); dr = ImageDraw.Draw(sh)
    for k, (im, p) in enumerate(zip(ims, fs[s:s + n])):
        x, y = (k % C) * w, (k // C) * h; sh.paste(im, (x, y))
        lab = os.path.basename(p)[:-4]
        dr.rectangle([x, y, x + 12 + len(lab) * 14, y + 28], fill=(0, 0, 0)); dr.text((x + 6, y + 2), lab, fill=(255, 255, 0), font=f)
        dr.rectangle([x, y, x + w - 1, y + h - 1], outline=(255, 255, 255), width=2)
    sh.save(f'{out}{s // n:02d}.png'); print(f'{out}{s // n:02d}.png', len(ims))

"""Ground textures img_mid.webp / img_far.webp from Sentinel-2 L2A true colour (TCI).

Contains modified Copernicus Sentinel data 2025.
Scenes (AWS sentinel-cogs, sentinel-s2-l2a-cogs/29/U/<sq>/2025/5/<scene>/{TCI,SCL}.tif, all 17 May 2025, cloud 0-0.1 %):
  S2B_29UMV_20250517_1_L2A, S2B_29UMU_20250517_1_L2A, S2B_29UNV_20250517_0_L2A, S2B_29UNU_20250517_0_L2A
Output grids (model axes, see docs/DEVGUIDE.md): row 0 = z max, column 0 = x MIN.
Usage: python world/imagery.py [cache_dir]   (downloads the scenes into cache_dir if missing)
"""
import sys, os, urllib.request
import numpy as np, cv2, tifffile
from scipy import ndimage as ndi
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import model_to_itm
from pyproj import Transformer

BASE = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/29/U/'
SCENES = [('MV', 'S2B_29UMV_20250517_1_L2A'), ('MU', 'S2B_29UMU_20250517_1_L2A'),
          ('NV', 'S2B_29UNV_20250517_0_L2A'), ('NU', 'S2B_29UNU_20250517_0_L2A')]
MID = dict(x0=-11950., x1=12050., z0=-12020., z1=11980., w=2048, h=2048)
FAR = dict(x0=-40000., x1=60000., z0=-52000., z1=56000., w=2048, h=2212)
_itm2utm = Transformer.from_crs(2157, 32629, always_xy=True)

def fetch(cache):
    for sq, n in SCENES:
        for b in ('TCI', 'SCL'):
            f = f'{cache}/{n}_{b}.tif'
            if not os.path.exists(f):
                urllib.request.urlretrieve(f'{BASE}{sq[0]}/{sq[1]}/2025/5/{n}/{b}.tif', f)

def grid_utm(g):
    """UTM easting/northing at every output pixel centre (rows top = z max)."""
    x = g['x0'] + (np.arange(g['w']) + .5) * (g['x1'] - g['x0']) / g['w']
    z = g['z1'] - (np.arange(g['h']) + .5) * (g['z1'] - g['z0']) / g['h']
    X, Z = np.meshgrid(x, z)
    return _itm2utm.transform(*model_to_itm(X, Z))

def mosaic(cache, E, N, res, level, what='TCI'):
    """Mosaic of the scenes on a UTM canvas covering E, N at `res` m per pixel from overview `level`."""
    e0, e1, n0, n1 = np.floor(E.min() / res) * res - 2 * res, E.max() + 2 * res, N.min() - 2 * res, np.ceil(N.max() / res) * res + 2 * res
    W, H = int((e1 - e0) / res) + 1, int((n1 - n0) / res) + 1
    nb = 3 if what == 'TCI' else 1
    cv = np.zeros((H, W, nb), np.uint8)
    for sq, n in SCENES:
        tf = tifffile.TiffFile(f'{cache}/{n}_{what}.tif'); pg = tf.pages[level]; p0 = tf.pages[0]
        eo, no = p0.tags['ModelTiepointTag'].value[3:5]
        r = p0.tags['ModelPixelScaleTag'].value[0] * p0.shape[0] / pg.shape[0]
        a = pg.asarray().reshape(pg.shape[0], pg.shape[1], -1)
        # integer ratio assumed (res multiple of r)
        k = int(round(res / r))
        if k > 1: a = a[:a.shape[0] // k * k, :a.shape[1] // k * k].reshape(a.shape[0] // k, k, a.shape[1] // k, k, -1)[:, 0, :, 0]
        # canvas pixel (i, j) <-> tile pixel
        ci0 = int(round((eo - e0) / res)); cj0 = int(round((n1 - no) / res))
        ti0, tj0 = max(0, -ci0), max(0, -cj0)
        ci, cj = ci0 + ti0, cj0 + tj0
        h = min(a.shape[0] - tj0, H - cj); w = min(a.shape[1] - ti0, W - ci)
        if h <= 0 or w <= 0: continue
        src = a[tj0:tj0 + h, ti0:ti0 + w]; dst = cv[cj:cj + h, ci:ci + w]
        empty = ~dst.any(-1) if what == 'TCI' else (dst[..., 0] == 0)
        ok = src.any(-1) if what == 'TCI' else (src[..., 0] != 0)
        m = empty & ok; dst[m] = src[m]
    return cv, e0, n1, res

def sample(cv, e0, n1, res, E, N, interp=cv2.INTER_CUBIC):
    mx = ((E - e0) / res - .5).astype(np.float32); my = ((n1 - N) / res - .5).astype(np.float32)
    return cv2.remap(cv, mx, my, interp, borderMode=cv2.BORDER_REPLICATE)

def build(cache, g, res, level, blur):
    E, N = grid_utm(g)
    cv, e0, n1, r = mosaic(cache, E, N, res, level)
    cv = cv.astype(np.float32)
    if blur: cv = cv2.GaussianBlur(cv, (0, 0), blur)
    rgb = sample(cv, e0, n1, r, E, N)
    scl, se0, sn1, sr = mosaic(cache, E, N, 20., 0, 'SCL')
    sc = sample(scl[..., 0].astype(np.float32), se0, sn1, sr, E, N, cv2.INTER_NEAREST)
    return np.clip(rgb, 0, 255), sc

def water_mask(rgb, scl, px):
    """Sea, lakes and bog pools. SCL class 6 plus very dark bluish-neutral pixels plus turquoise shallows next to SCL water."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    sw = scl == 6
    k = np.ones((3, 3), np.uint8)
    near = cv2.dilate(sw.astype(np.uint8), k, iterations=max(1, int(round(100 / px)))) > 0
    dark = ((b >= 0.8 * r) & (g <= 1.5 * b + 2) & ((r + g + b) / 3 < 38)) | ((g <= 1.6 * b + 3) & ((r + g + b) / 3 < 16))
    turq = (b > r + 2) & (b >= 0.8 * g) & near
    w = sw | dark | turq
    w = ndi.binary_closing(w, k, iterations=1)
    w = ~ndi.binary_opening(~w, k)  # remove 1-2 px land specks inside water
    lab, n = ndi.label(w)
    if n:
        cnt = np.bincount(lab.ravel()); cnt[0] = 0
        w = (cnt[lab] >= max(6, int(1500 / px ** 2)))  # drop specks of dark land (< ~1500 m2)
    return w

DEEP = np.array([20., 58., 72.]); SHORE = np.array([52., 104., 108.])

def grade_land(rgb):
    """Remove the bluish cast, lift shadows, keep natural colour."""
    x = rgb / 255.
    x = x * np.array([1.0, 1.02, 0.90])
    x = np.clip(x, 0, 1) ** 0.80
    x = x + 0.035 * (1 - x) ** 3
    lum = x.mean(-1, keepdims=True)
    x = lum + (x - lum) * 1.12
    return np.clip(x, 0, 1) * 255.

def finish(rgb, scl, px, out, q, dbg=None):
    w = water_mask(rgb, scl, px)
    erode = max(1, int(round(25 / px)))
    core = ndi.binary_erosion(~w, iterations=erode)           # land colours safely away from the shore
    _, (iy, ix) = ndi.distance_transform_edt(~core, return_indices=True)
    src = rgb[iy, ix]
    spk = src.mean(-1) < 16                                   # tiny black pools / shadows left on land: paint over
    if spk.any():
        _, (jy, jx) = ndi.distance_transform_edt(spk, return_indices=True)
        src = src[jy, jx]
    land = grade_land(src)                            # nearest core colour everywhere not core
    d = ndi.distance_transform_edt(w) * px                    # metres from shore inside water
    d = ndi.gaussian_filter(d, 1.0)
    t = np.exp(-d / 200.)[..., None]
    sea = DEEP + (SHORE - DEEP) * t
    out_img = np.where(w[..., None], sea, land)
    out_img = cv2.GaussianBlur(out_img.astype(np.float32), (0, 0), 0.5) if False else out_img
    im = Image.fromarray(np.clip(out_img + .5, 0, 255).astype(np.uint8))
    for qq in range(98, 40, -2):                              # best quality that stays under the size budget (bytes)
        im.save(out, 'WEBP', quality=qq, method=6)
        if os.path.getsize(out) <= q: break
    print('  webp quality', qq)
    return w

if __name__ == '__main__':
    cache = sys.argv[1] if len(sys.argv) > 1 else 'out/s2'
    os.makedirs(cache, exist_ok=True); fetch(cache)
    outd = sys.argv[2] if len(sys.argv) > 2 else 'world/data'
    os.makedirs(outd, exist_ok=True)
    for name, g, res, lev, bl, q in (('far', FAR, 20., 1, 1.0, 780_000), ('mid', MID, 10., 0, 0.4, 880_000)):
        rgb, scl = build(cache, g, res, lev, bl)
        finish(rgb, scl, (g['x1'] - g['x0']) / g['w'], f'{outd}/img_{name}.webp', q)
        print(name, rgb.shape, os.path.getsize(f'{outd}/img_{name}.webp'))

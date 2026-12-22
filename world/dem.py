"""Elevation and water grids for the website: world/data/{near,far}_{dem,water}.bin

Sources
- Copernicus GLO-30 DEM (30 m, EGM2008 heights), AWS open data bucket copernicus-dem-30m, tiles N52/N53 x W009/W010/W011.
  (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA;
  all rights reserved.
- Water (sea, lakes, river areas): Overture Maps base/water (release 2026-12-16.0), derived from OpenStreetMap, (c) OpenStreetMap
  contributors, ODbL. Fetched with world/ov_fetch.py:fetch('base','water',(-10.55,52.62,-8.6,53.86),...) -> water_far.pkl.
Method
- DEM tiles are mosaicked (DIR/mosaic.npy) and sampled in lon/lat. near_dem (20 m): houses and trees removed (grey opening of the
  surface, strongest near mapped buildings), light smoothing. far_dem (80 m): mean of 3x3 samples blended towards the maximum on high
  ground so summits survive. All heights are metres OD minus 28.2 (model y), sea is exactly 0 m OD.
- Water grids are signed distance (+land, -water) to the true vector shorelines (sea polygon with islands as holes, lakes and river
  areas above an area threshold), by nearest point of the densified outline, sign from point-in-polygon.
- DEM and vectors are made consistent: sea cells 0 m, lakes flat at their median level, land beside water above the water level.
- One constant datum shift (DATUM) was fitted to the school's finished floor level (28.200 m OD at model origin).
Usage: python world/dem.py [dir_with_tiles_and_pickles]   (writes world/data/*.bin, out/dem_*.npz)
"""
import os, sys, pickle, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import ll_to_model, model_to_ll, NEAR
from pack import write_grid
import shapely
from shapely import wkb
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/-home-user/ae3e0fdd-511c-5c73-8434-9c0aa4f806f2/scratchpad/world'
OUT = os.path.join(HERE, 'data'); os.makedirs(OUT, exist_ok=True)
SEA = -28.2
DATUM = 0.45         # constant added to the DEM (metres): mean residual -0.53 m (sd 0.34) against 20 spot levels on the council site plan
NEARB = (-2550, 2650, -2620, 2580)          # near_dem extent (NEAR plus 200 m)
FARB = (-39950, 59970, -51940, 55980)       # far extent, lines through x=50, z=-20
def T0(): return time.time()
def log(*a): print(*a, flush=True)

# ---------------- DEM mosaic ----------------
def mosaic():
    p = os.path.join(DIR, 'dem', 'mosaic.npy')
    if os.path.exists(p): return np.load(p, mmap_mode='r')
    import tifffile
    M = np.zeros((7200, 7200), np.float32)
    for r, la in enumerate((53, 52)):
        for c, lo in enumerate((11, 10, 9)):
            f = os.path.join(DIR, 'dem', f'Copernicus_DSM_COG_10_N{la}_00_W{lo:03d}_00_DEM.tif')
            M[r * 3600:(r + 1) * 3600, c * 2400:(c + 1) * 2400] = tifffile.imread(f)
    np.save(p, M); return M
def dem_at(M, lon, lat):
    """bilinear sample of the mosaic (lon -11..-8, lat 52..54), pixel centres at +0.5"""
    col = (np.asarray(lon) + 11) * 2400 - 0.5; row = (54 - np.asarray(lat)) * 3600 - 0.5
    return ndi.map_coordinates(np.asarray(M), [row.ravel(), col.ravel()], order=1, mode='nearest').reshape(np.shape(lon))
def grid_xz(b, d):
    xs = np.arange(b[0], b[1] + 1e-6, d); zs = np.arange(b[2], b[3] + 1e-6, d); return xs, zs
def grid_ll(b, d, off=(0, 0)):
    xs, zs = grid_xz(b, d); X, Z = np.meshgrid(xs + off[0], zs + off[1]); lon, lat = model_to_ll(X, Z); return X, Z, lon, lat

# ---------------- water vectors ----------------
SEA_CLS = {'ocean'}
LAKE_SUB = {'lake', 'pond', 'reservoir', 'water', 'river', 'stream', 'canal', 'lagoon'}
def load_water():
    p = os.path.join(DIR, 'water_cache.pkl')
    if os.path.exists(p): return pickle.load(open(p, 'rb'))
    rows = pickle.load(open(os.path.join(DIR, 'water_far.pkl'), 'rb'))
    sea, lakes = [], []
    box = shapely.box(-10.6, 52.6, -8.55, 53.9)
    def tomodel(g):
        return shapely.transform(g, lambda c: np.column_stack(ll_to_model(c[:, 0], c[:, 1])))
    for r in rows:
        g = wkb.loads(r['geometry'])
        if g.geom_type not in ('Polygon', 'MultiPolygon'): continue
        if r['subtype'] == 'ocean': sea.append(shapely.clip_by_rect(g, -10.6, 52.6, -8.55, 53.9))
        elif r['subtype'] in LAKE_SUB and r['class'] not in ('wastewater', 'swimming_pool', 'dock', 'moat'):
            lakes.append((r['subtype'], r['class'], g))
    log('union sea', len(sea))
    S = shapely.union_all(sea); S = shapely.make_valid(S)
    S = tomodel(S)
    L = []
    for sub, cl, g in lakes:
        m = tomodel(g)
        if not m.is_valid: m = shapely.make_valid(m)
        if m.area >= 280: L.append((sub, cl, m))
    pickle.dump((S, L), open(p, 'wb')); return S, L

def densify_pts(geom, step):
    b = shapely.segmentize(shapely.get_parts(shapely.boundary(shapely.get_parts(geom))) if False else geom.boundary, step)
    return shapely.get_coordinates(b)

def water_sets(S, L, b, margin, min_area):
    """geometries clipped to extent b+margin: returns (union water geom, sea geom, list of (idx, geom) lakes)"""
    bx = shapely.box(b[0] - margin, b[2] - margin, b[1] + margin, b[3] + margin)
    sea = shapely.intersection(S, bx)
    lk = [(i, shapely.intersection(g, bx)) for i, (s, c, g) in enumerate(L) if g.area >= min_area and g.intersects(bx)]
    lk = [(i, g) for i, g in lk if not g.is_empty]
    return sea, lk

def signed_dist(px, pz, W, step):
    """+ outside (land), - inside water, metres, to the outline of geometry W"""
    pts = shapely.get_coordinates(shapely.segmentize(shapely.boundary(W), step))
    tree = cKDTree(pts)
    d, _ = tree.query(np.column_stack([px.ravel(), pz.ravel()]), workers=4)
    shapely.prepare(W)
    ins = shapely.contains_xy(W, px.ravel(), pz.ravel())
    return np.where(ins, -d, d).reshape(px.shape), tree

def build_water(S, L, b, d, margin, min_area, step, clampv):
    sea, lk = water_sets(S, L, b, margin, min_area)
    W = shapely.union_all([sea] + [g for i, g in lk])
    xs, zs = grid_xz(b, d); X, Z = np.meshgrid(xs, zs)
    sd, _ = signed_dist(X, Z, W, step)
    return sd, (sea, lk, W)

# ---------------- DEM ----------------
def debump(M, lonlat_box, bld_file=None):
    """surface -> terrain: remove houses/trees (grey opening, strongest near mapped buildings), light smoothing. Returns (sub, box)"""
    lo0, la0, lo1, la1 = lonlat_box
    c0, c1 = int((lo0 + 11) * 2400) - 4, int((lo1 + 11) * 2400) + 5; r0, r1 = int((54 - la1) * 3600) - 4, int((54 - la0) * 3600) + 5
    D = np.array(M[r0:r1, c0:c1], np.float64)
    O = ndi.grey_opening(D, size=3)
    delta = D - O
    rr, cc = np.mgrid[r0:r1, c0:c1]; lon = -11 + (cc + .5) / 2400; lat = 54 - (rr + .5) / 3600
    near = np.zeros(D.shape, bool)
    if bld_file:
        rows = pickle.load(open(bld_file, 'rb'))
        B = shapely.buffer(shapely.union_all([wkb.loads(r['geometry']) for r in rows]), 0.0002)
        shapely.prepare(B); near = shapely.contains_xy(B, lon.ravel(), lat.ravel()).reshape(D.shape)
    rem = np.where(near, delta, np.maximum(delta - 1.5, 0))
    D2 = ndi.gaussian_filter(D - rem, 0.8)
    return D2, (r0, c0)
def sample_sub(D2, org, lon, lat):
    col = (lon + 11) * 2400 - 0.5 - org[1]; row = (54 - lat) * 3600 - 0.5 - org[0]
    return ndi.map_coordinates(D2, [row.ravel(), col.ravel()], order=1, mode='nearest').reshape(np.shape(lon))

def lake_fix(h, X, Z, lk, sea, d, skip_sub=('river', 'stream', 'canal')):
    """lakes flat at their median level, land beside them above it. h in metres OD. lk: [(idx, geom)]
    All shores are raised first and all lake surfaces set afterwards, so a neighbouring shore cannot lift part of a lake."""
    flat = []
    still = [g for i, g in lk if LAKES_META[i][0] not in skip_sub]
    for g in shapely.get_parts(shapely.union_all(still)):          # overlapping outlines are one lake with one level
        if g.geom_type != 'Polygon': continue
        x0, z0, x1, z1 = g.bounds
        i0, i1 = max(int((x0 - 80 - X[0, 0]) / d), 0), min(int((x1 + 80 - X[0, 0]) / d) + 2, X.shape[1])
        j0, j1 = max(int((z0 - 80 - Z[0, 0]) / d), 0), min(int((z1 + 80 - Z[0, 0]) / d) + 2, Z.shape[0])
        if i1 <= i0 or j1 <= j0: continue
        px, pz = X[j0:j1, i0:i1], Z[j0:j1, i0:i1]
        pts = shapely.points(px.ravel(), pz.ravel())
        dist = shapely.distance(g, pts).reshape(px.shape); ins = shapely.contains_xy(g, px.ravel(), pz.ravel()).reshape(px.shape)
        sub_h = h[j0:j1, i0:i1]
        if ins.sum() >= 3: lev = float(np.median(sub_h[ins]))
        else:
            rp = g.representative_point(); lev = float(np.interp(0, [0], [np.median(sub_h[dist < d * 1.5])])) if (dist < d * 1.5).any() else None
        if lev is None: continue
        if lev < 1.0 and sea is not None and g.intersects(sea): lev = 0.0       # tidal: at sea level
        flat.append((sub_h, ins, lev))
        ring = (~ins) & (dist < 80)
        sub_h[ring] = np.maximum(sub_h[ring], lev + 0.1 + 0.015 * dist[ring])
    for sub_h, ins, lev in flat: sub_h[ins] = lev          # sub_h is a view of h
    return h

# ---------------- main ----------------
LAKES_META = []
def cached_water(S, L, name, b, d, margin, min_area, step):
    sea, lk = water_sets(S, L, b, margin, min_area)
    W = shapely.union_all([sea] + [g for i, g in lk])
    p = os.path.join(DIR, 'dem', name + '_sd.npz')
    if os.path.exists(p) and 'FORCE' not in os.environ: sd = np.load(p)['sd']
    else:
        xs, zs = grid_xz(b, d); X, Z = np.meshgrid(xs, zs); sd, _ = signed_dist(X, Z, W, step); np.savez_compressed(p, sd=sd)
    return sd, sea, lk

def main():
    global LAKES_META
    t = T0(); M = mosaic()
    S, L = load_water(); LAKES_META = L; log('water', len(L), 'lakes/rivers', round(time.time() - t, 1))
    # ---------- near ----------
    nb = NEARB
    sdn, seaN, lkN = cached_water(S, L, 'near_water', nb, 10, 300, 300, 1.0)
    write_grid(os.path.join(OUT, 'near_water.bin'), np.clip(sdn, -120, 120), nb[0], nb[2], 10, 10, 1.0, 0.0, 1)
    X, Z, lon, lat = grid_ll(nb, 20)
    D2, org = debump(M, (-9.50, 53.20, -9.28, 53.29), os.path.join(DIR, 'bld_near.pkl'))
    h = sample_sub(D2, org, lon, lat) + DATUM
    h = finish(h, X, Z, seaN, lkN, 20)
    near = h.copy(); np.save(os.path.join(DIR, 'dem', 'near_h.npy'), near)
    write_grid(os.path.join(OUT, 'near_dem.bin'), h + SEA, nb[0], nb[2], 20, 20, 0.05, SEA, 2)
    log('near done', round(time.time() - t, 1))
    # ---------- far ----------
    fb = FARB
    sdf, seaF, lkF = cached_water(S, L, 'far_water', fb, 50, 1500, 2000, 2.0)
    write_grid(os.path.join(OUT, 'far_water.bin'), np.clip(sdf, -FARCLAMP, FARCLAMP), fb[0], fb[2], 50, 50, 2.0, 0.0, 1)
    log('far water', round(time.time() - t, 1))
    X, Z, lon, lat = grid_ll(fb, 80, (0, 0))
    offs = [(-27, -27), (0, -27), (27, -27), (-27, 0), (0, 0), (27, 0), (-27, 27), (0, 27), (27, 27)]
    ss = []
    for ox, oz in offs:
        lo, la = model_to_ll(X + ox, Z + oz); ss.append(dem_at(M, lo, la))
    ss = np.array(ss); mean, mx = ss.mean(0), ss.max(0)
    w = np.clip((mean - 40) / 150, 0, 1) * FARW
    h = mean + w * (mx - mean) + DATUM
    h = finish(h, X, Z, seaF, lkF, 80)
    np.save(os.path.join(DIR, 'dem', 'far_h.npy'), h)
    write_grid(os.path.join(OUT, 'far_dem.bin'), h + SEA, fb[0], fb[2], 80, 80, 0.5, SEA, 2)
    log('far done', round(time.time() - t, 1))
FARW = 0.7
FARCLAMP = 200
def finish(h, X, Z, sea, lk, d):
    """make DEM and vectors consistent. h metres OD"""
    sd, _ = signed_dist(X, Z, sea, 1.0 if d <= 20 else 2.0)
    h = np.where(sd > 0, np.maximum(h, 0.2 + 0.02 * np.minimum(sd, 30)), 0.0)
    h = lake_fix(h, X, Z, lk, sea, d)
    h[sd <= 0] = 0.0
    return h
if __name__ == '__main__': main()

"""Builds world/data/near_vec.json and far_vec.json (the roads, houses, walls, streams and names the page draws).

Data: (c) OpenStreetMap contributors (ODbL), Overture Maps Foundation (release 2026-12-16.0), Microsoft ML Buildings (ODbL).
The council's 1:2500 site map is used only as a reference for the hand-traced lines in world/council_lines.py (no image is stored).

SCHEMA (all positions MODEL axes, metres; +x west, +z towards the R336). Point lists are FLAT INTEGER lists in decimetres:
  [x0, z0, dx1, dz1, dx2, dz2, ...]  = first point absolute, then each point as the difference from the one before.
  Rings are stored without the repeated closing point.
near_vec.json = {
  "v": 1, "NEAR": [x0, x1, z0, z1],
  "roads":  [{c, w, n, r, s, p}]   public roads, lanes and drives (centre lines, junctions share exact vertices)
        c  : "regional" (R336 and other R roads) | "local" | "lane" (boreen, service road) | "drive" (private drive)
        w  : carriageway width in metres between edges;  n: name in Irish as mapped ("" if none);  r: route ref ("R336" or "")
        s  : "paved" | "gravel" | "dirt";  b: 1 when the whole piece is a bridge (optional)
  "paths":  [{c, w, p}]   c: "foot" | "steps" | "track" | "path"
  "buildings": [{p, k, f, h, n, src, s}]   p ring; k: house|shed|school|church|shop|health|factory|farm|garage|ruin|other
        f floors (0 unknown), h eaves height m (0 unknown), n name, src "o" OSM / "m" ML / "x" other, s:1 = inside the school site
  "school": [indices into buildings that are the school grounds' own footprints (the page skips them)],
  "walls":  [{o, p}]  dry-stone field walls (polylines); o: "m" mapped, "c" traced from the council map, "g" generated
  "gates":  [x, z, ...] flat metres list of mapped gates
  "streams":[{w, n, p}]  centre lines, w width m;  "lakes": [{n, p}] rings (ponds and lakes)
  "coast":  [{k, p, w}]  k: beach|rock|islet|pier|slip|breakwater; polygons (rings) except pier/slip/breakwater which are lines with w
  "landuse":[{k, p}]  rings; k: grass|scrub|wood|sand|bog|pitch|graveyard|farmyard
  "trees":  flat list [x, z, kind, flag, ...] x,z decimetres absolute; kind 0 hawthorn 1 sycamore 2 other broadleaf 3 conifer; flag 0 mapped 1 generated
  "places": [{ga, en, x, z, k, y}]  x,z metres (1 decimal); k kind; y priority 1 (most important) .. 4
}
far_vec.json = { "v":1, "roads":[{c,w,n,r,p}] (p in metres, delta coded, ints),
   "buildings": flat [x, z, width, depth, angle*100, kind, ...] (metres ints; kind 0 house 1 shed 2 other/large 3 church 4 shop 5 school 6 factory),
   "places": [{ga,en,x,z,k,y,h}], "coast": [] }
"""
import sys, os, json, math, pickle, gzip, random, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, shapely
from shapely import wkb
from shapely.geometry import Point, LineString, Polygon, MultiPolygon, MultiLineString, box, GeometryCollection
from shapely.ops import unary_union, linemerge, substring, split
from shapely.strtree import STRtree
from geo import ll_to_model, model_to_ll, NEAR
DATA = os.environ.get('OVDATA', '/tmp/claude-0/-home-user/ae3e0fdd-511c-5c73-8434-9c0aa4f806f2/scratchpad/world/')
OUT = os.path.join(HERE, '..', 'out'); DST = os.path.join(HERE, 'data')
NX0, NX1, NZ0, NZ1 = NEAR[0] - 200, NEAR[1] + 200, NEAR[2] - 200, NEAR[3] + 200
SCHOOL = box(-30, -110, 125, 20)          # school grounds (model metres)
R336Z = 24.4

def M(g):
    return shapely.transform(g, lambda a: np.column_stack(ll_to_model(a[:, 0], a[:, 1])))
def load(name, geom=True):
    rows = pickle.load(open(DATA + name + '_near.pkl', 'rb'))
    for r in rows: r['m'] = M(wkb.loads(r['geometry']))
    return rows
def parts(g, kind):
    if g is None or g.is_empty: return []
    if hasattr(g, 'geoms'):
        o = []
        for q in g.geoms: o += parts(q, kind)
        return o
    return [g] if g.geom_type == kind else []
def nm(r, ga=True):
    n = r.get('names') or {}
    if not n: return ''
    if ga:
        for k, v in (n.get('common') or []):
            if k == 'ga': return v
    return n.get('primary') or ''
def enc(pts):
    """pts: iterable of (x, z) metres -> flat delta list in dm"""
    o = []; px = pz = 0
    for i, (x, z) in enumerate(pts):
        X, Z = int(round(x * 10)), int(round(z * 10))
        if i == 0: o += [X, Z]
        else: o += [X - px, Z - pz]
        px, pz = X, Z
    return o
def ring_pts(poly):
    c = list(poly.exterior.coords)[:-1]
    return c
def clean_poly(g, tol=.3):
    """largest valid polygon of g, simplified"""
    if g.is_empty: return None
    if not g.is_valid: g = g.buffer(0)
    ps = parts(g, 'Polygon')
    if not ps: return None
    p = max(ps, key=lambda q: q.area)
    p = p.simplify(tol, preserve_topology=True)
    if p.is_empty or p.area < .5: return None
    return Polygon(p.exterior)

# ---------------------------------------------------------------- roads
IRISH_LANE = ('Bóithrín', 'Boithrin', 'Bóthairín')
def road_class(r):
    c, sub = r['class'], r.get('subclass')
    n = nm(r)
    if c == 'secondary': return 'regional', 6.5
    if c in ('primary', 'trunk', 'motorway'): return 'regional', 7.0
    if c == 'tertiary': return 'regional', 6.0
    if c == 'unclassified' or c == 'residential':
        if n.startswith(IRISH_LANE): return 'lane', 3.0
        return 'local', (5.0 if c == 'unclassified' else 4.5)
    if c == 'service':
        if sub == 'driveway': return 'drive', 2.8
        if sub == 'parking_aisle': return 'lane', 5.0
        return 'lane', 3.5
    if c == 'track': return 'track', 3.0
    if c in ('path', 'footway', 'pedestrian', 'cycleway', 'bridleway'): return 'foot', 1.5
    if c == 'steps': return 'steps', 1.5
    return 'lane', 3.5
def surface(r):
    s = r.get('road_surface')
    if s:
        v = s[0]['value']
        if v in ('gravel', 'compacted', 'fine_gravel'): return 'gravel'
        if v in ('unpaved', 'dirt', 'ground', 'grass', 'earth', 'mud'): return 'dirt'
        if v == 'paved' or v == 'asphalt' or v == 'concrete': return 'paved'
    return None

def build_roads():
    rows = load('seg')
    items = []
    for r in rows:
        for L in parts(r['m'], 'LineString'):
            c, w = road_class(r)
            s = surface(r) or ('paved' if c in ('regional', 'local') else 'gravel' if c in ('track',) else 'paved' if c == 'lane' else 'gravel' if c == 'drive' else 'dirt')
            br = 0
            for f in (r.get('road_flags') or []):
                if 'is_bridge' in f['values'] and not f.get('between'): br = 1
            items.append(dict(c=c, w=w, n=nm(r), r='', s=s, L=L, b=br, cls=r['class']))
    # R336: the chain of secondary roads passing the school
    sec = [i for i in items if i['cls'] == 'secondary']
    P0 = Point(0, R336Z)
    start = [i for i in sec if i['L'].distance(P0) < 15]
    chain = set(map(id, start)); grow = True
    while grow:
        grow = False
        for i in sec:
            if id(i) in chain: continue
            for j in sec:
                if id(j) in chain and i['L'].distance(j['L']) < .5: chain.add(id(i)); grow = True; break
    for i in sec:
        if id(i) in chain: i['r'] = 'R336'; i['w'] = 7.6
    return items

def straighten_r336(items):
    """Make the R336 exactly z = R336Z for |x| <= 400 (the model's straight road), blending out to x = +-600."""
    ch = [i for i in items if i['r'] == 'R336']
    full = linemerge([i['L'] for i in ch])
    full = full if full.geom_type == 'LineString' else max(parts(full, 'LineString'), key=lambda g: g.length)
    xs = np.array(full.coords)
    order = np.argsort(xs[:, 0]); xs = xs[order]
    def zref(x): return float(np.interp(x, xs[:, 0], xs[:, 1]))
    def d(x):
        ax = abs(x)
        if ax <= 400: return R336Z - zref(x)
        e = 400 if x > 0 else -400
        return (R336Z - zref(e)) * max(0., 1 - (ax - 400) / 200)
    def warp(L, only_r336):
        out = []
        for (x, z, *_) in L.coords:
            dist = full.distance(Point(x, z))
            wgt = 1.0 if only_r336 else max(0., 1 - dist / 40)
            if only_r336 and abs(x) <= 400: out.append((x, R336Z))
            else: out.append((x, z + d(x) * wgt))
        return out
    for i in items:
        if i['r'] == 'R336': i['L'] = LineString(warp(i['L'], True))
        elif abs(i['L'].centroid.x) < 700 and full.distance(i['L']) < 45: i['L'] = LineString(warp(i['L'], False))
    return items

def snap_network(items, tol=2.0):
    """Endpoints meet other lines exactly: snap to a vertex within 0.8 m else insert a vertex on the line they touch."""
    for it in range(2):
        lines = [list(i['L'].coords) for i in items]
        geoms = [LineString(c) for c in lines]
        tree = STRtree(geoms)
        for k, c in enumerate(lines):
            for end in (0, -1):
                p = Point(c[end][:2])
                best = None
                for j in tree.query(p.buffer(tol)):
                    if j == k: continue
                    d = geoms[j].distance(p)
                    if best is None or d < best[0]: best = (d, j)
                if best is None or best[0] < 1e-6 or best[0] > tol: continue
                d, j = best
                g = lines[j]
                vd = [(math.hypot(q[0] - p.x, q[1] - p.y), n) for n, q in enumerate(g)]
                vd.sort()
                if vd[0][0] < .8: np_ = g[vd[0][1]][:2]
                else:
                    s = geoms[j].project(p); q = geoms[j].interpolate(s); np_ = (q.x, q.y)
                    # insert vertex
                    acc = 0; ins = None
                    for n in range(len(g) - 1):
                        seg = math.hypot(g[n + 1][0] - g[n][0], g[n + 1][1] - g[n][1])
                        if acc + seg >= s - 1e-9: ins = n + 1; break
                        acc += seg
                    if ins is not None and ins < len(g): g.insert(ins, np_)
                    geoms[j] = LineString(g)
                c[end] = (np_[0], np_[1])
            geoms[k] = LineString(c)
        for i, c in zip(items, lines):
            c2 = [q[:2] for q in c]
            # drop repeated points
            o = [c2[0]]
            for q in c2[1:]:
                if math.hypot(q[0] - o[-1][0], q[1] - o[-1][1]) > .05: o.append(q)
            if len(o) >= 2: i['L'] = LineString(o)
    return items


# ---------------------------------------------------------------- buildings
KIND_BY_CLASS = {'house': 'house', 'residential': 'house', 'detached': 'house', 'semidetached_house': 'house', 'terrace': 'house', 'apartments': 'house',
    'bungalow': 'house', 'cabin': 'house', 'static_caravan': 'shed', 'shed': 'shed', 'outbuilding': 'shed', 'garage': 'garage', 'garages': 'garage', 'carport': 'garage',
    'farm_auxiliary': 'farm', 'barn': 'farm', 'stable': 'farm', 'cowshed': 'farm', 'farm': 'farm', 'greenhouse': 'shed', 'roof': 'shed', 'school': 'school', 'university': 'school',
    'kindergarten': 'school', 'church': 'church', 'chapel': 'church', 'cathedral': 'church', 'commercial': 'shop', 'retail': 'shop', 'supermarket': 'shop', 'industrial': 'factory',
    'warehouse': 'factory', 'service': 'other', 'hospital': 'health', 'clinic': 'health', 'ruins': 'ruin', 'ruin': 'ruin', 'civic': 'other', 'public': 'other'}
NAME_KIND = [('séipéal', 'church'), ('eaglais', 'church'), ('church', 'church'), ('chapel', 'church'), ('scoil', 'school'), ('coláiste', 'school'), ('colaiste', 'school'), ('school', 'school'),
    ('siopa', 'shop'), ('shop', 'shop'), ('supermarket', 'shop'), ('tesco', 'shop'), ('pub', 'shop'), ('tigh ', 'shop'), ('café', 'shop'), ('cafe', 'shop'), ('hotel', 'shop'), ('garage', 'garage'),
    ('garáiste', 'garage'), ('clinic', 'health'), ('cógais', 'health'), ('medical', 'health'), ('pharmacy', 'health'), ('health', 'health'), ('fothrach', 'ruin'), ('ruin', 'ruin'),
    ('factory', 'factory'), ('ceardlann', 'factory'), ('teo', 'factory'), ('farm', 'farm')]
def bkind(r, area):
    n = nm(r, False).lower()
    k = KIND_BY_CLASS.get(r.get('class') or '') or {'residential': 'house', 'outbuilding': 'shed', 'agricultural': 'farm', 'education': 'school', 'commercial': 'shop',
        'religious': 'church', 'industrial': 'factory', 'transportation': 'other', 'civic': 'other'}.get(r.get('subtype') or '')
    for key, kk in NAME_KIND:
        if key in n: k = kk; break
    if k is None: k = 'house' if area >= 55 else 'shed'
    if k == 'house' and area < 22: k = 'shed'
    if k == 'shed' and area > 300: k = 'farm'
    return k
def src_of(r):
    d = (r.get('sources') or [{}])[0].get('dataset', '')
    return 'o' if d == 'OpenStreetMap' else 'm' if 'Microsoft' in d else 'x'
def build_buildings():
    rows = load('bld')
    area_box = box(NX0, NZ0, NX1, NZ1)
    cand = []
    for r in rows:
        for pg in parts(r['m'], 'Polygon'):
            if not pg.intersects(area_box): continue
            pg = pg.buffer(0)
            if pg.is_empty or pg.area < 6: continue
            cand.append((r, pg))
    cand.sort(key=lambda t: (0 if src_of(t[0]) == 'o' else 1, -t[1].area))
    geoms = [c[1] for c in cand]; tree = STRtree(geoms)
    final = {}; stats = dict(dup=0, cut=0, tiny=0)
    for idx, (r, g) in enumerate(cand):
        drop = False
        for j in tree.query(g):
            if j not in final or j == idx: continue
            o = final[j]
            if not g.intersects(o): continue
            ia = g.intersection(o).area
            if ia > .4 * min(g.area, o.area) or ia > .6 * g.area: drop = True; stats['dup'] += 1; break
            if ia > .02: g = g.difference(o.buffer(.05)); stats['cut'] += 1
            if g.is_empty: drop = True; break
        if drop: continue
        g = clean_poly(g, .3)
        if g is None or g.area < 6: stats['tiny'] += 1; continue
        final[idx] = g
    out = []
    for idx, g in final.items():
        r = cand[idx][0]
        k = bkind(r, g.area)
        f = r.get('num_floors') or 0
        h = r.get('height') or 0
        out.append(dict(g=g, k=k, f=int(f), h=round(float(h), 1), n=nm(r), src=src_of(r), s=0))
    print('buildings', len(out), stats)
    return out

def road_corridors(items):
    return [i['L'].buffer(i['w'] / 2, cap_style=2) for i in items if i['c'] in ('regional', 'local', 'lane')]
def resolve_building_road(blds, items):
    cor = road_corridors(items); cu = unary_union(cor); tree = STRtree(blds and [b['g'] for b in blds])
    log = []; res = []
    for b in blds:
        g = b['g']
        if not g.intersects(cu): res.append(b); continue
        ia = g.intersection(cu).area
        if ia > .5 * g.area:
            log.append(('dropped', b['k'], round(ia, 1), round(g.centroid.x), round(g.centroid.y))); continue
        g2 = clean_poly(g.difference(cu.buffer(.3)), .3)
        if g2 is None or g2.area < 6: log.append(('dropped', b['k'], round(ia, 1), round(g.centroid.x), round(g.centroid.y))); continue
        b['g'] = g2; log.append(('clipped', b['k'], round(ia, 1), round(g.centroid.x), round(g.centroid.y))); res.append(b)
    return res, log
def trim_minor(items, blds):
    """drives, tracks and lanes must not run through a building: cut them back"""
    bu = unary_union([b['g'].buffer(.4) for b in blds])
    out = []
    for i in items:
        if i['c'] in ('drive', 'track', 'lane') and i['L'].intersects(bu):
            for L in parts(i['L'].difference(bu), 'LineString'):
                if L.length > 2.5: j = dict(i); j['L'] = L; out.append(j)
        else: out.append(i)
    return out

# ---------------------------------------------------------------- water, land, landuse
def build_water():
    rows = load('water')
    streams, lakes, sea = [], [], []
    for r in rows:
        c = r['class']
        for g in parts(r['m'], 'LineString'):
            if c in ('stream', 'river', 'canal', 'drain'):
                streams.append(dict(w=(3.5 if c == 'river' else 1.2), n=nm(r), L=g))
        for g in parts(r['m'], 'Polygon'):
            if c in ('lake', 'pond', 'water', 'reservoir', 'river'):
                if g.area < 25: continue
                p = clean_poly(g, .6)
                if p is not None: lakes.append(dict(n=nm(r), g=p))
            if c in ('ocean', 'bay', 'sea'): sea.append(g)
    return streams, lakes, sea
LU = {'grass': 'grass', 'meadow': 'grass', 'farmland': 'grass', 'recreation_ground': 'grass', 'pitch': 'pitch', 'playground': 'pitch', 'cemetery': 'graveyard', 'farmyard': 'farmyard'}
LC = {'wood': 'wood', 'forest': 'wood', 'scrub': 'scrub', 'shrub': 'scrub', 'heath': 'bog', 'grass': 'grass', 'bog': 'bog', 'wetland': 'bog', 'sand': 'sand', 'beach': 'sand'}
def build_land():
    box_ = box(NX0, NZ0, NX1, NZ1)
    lu, coast = [], []
    for r in load('use'):
        k = LU.get(r['class'])
        if not k: continue
        for g in parts(r['m'], 'Polygon'):
            p = clean_poly(g.intersection(box_), 1.0)
            if p is not None and p.area > 80: lu.append(dict(k=k, g=p))
    for r in load('land'):
        c = r['class']
        for g in parts(r['m'], 'Polygon'):
            gi = g.intersection(box_)
            if gi.is_empty: continue
            if c in ('beach',) : p = clean_poly(gi, .8); p and coast.append(dict(k='beach', g=p))
            elif c == 'rock': p = clean_poly(gi, .8); p and coast.append(dict(k='rock', g=p))
            elif c == 'islet': p = clean_poly(gi, .8); p and coast.append(dict(k='islet', g=p))
            elif c in LC and g.area < 5e6:
                p = clean_poly(gi, 1.0)
                if p is not None and p.area > 80: lu.append(dict(k=LC[r['class']] if r['class'] != 'beach' else 'sand', g=p))
    infra = load('infra')
    for r in infra:
        c = r['class']
        for g in parts(r['m'], 'LineString'):
            if c == 'pier': coast.append(dict(k='pier', L=g, w=3.0))
            if c == 'breakwater': coast.append(dict(k='breakwater', L=g, w=4.0))
    return lu, coast, infra

def mapped_walls_gates(infra):
    walls, gates = [], []
    for r in infra:
        if r['class'] == 'wall':
            for g in parts(r['m'], 'LineString'): walls.append(dict(o='m', L=g))
        if r['class'] == 'gate':
            for g in parts(r['m'], 'Point'): gates.append((g.x, g.y))
    return walls, gates

def mapped_utilities(infra):
    poles, lines, parking = [], [], []
    box_ = box(NX0, NZ0, NX1, NZ1)
    for r in infra:
        c = r['class']
        if c in ('power_pole', 'utility_pole'):
            for g in parts(r['m'], 'Point'):
                if box_.contains(g): poles.append((g.x, g.y))
        elif c in ('minor_line', 'power_line', 'cable'):
            for g in parts(r['m'], 'LineString'):
                for q in clip_lines(g): lines.append(dict(k='power' if c != 'cable' else 'cable', L=q))
        elif c == 'parking':
            for g in parts(r['m'], 'Polygon'):
                if g.intersects(box_):
                    q = clean_poly(g, .3)
                    if q is not None: parking.append(q)
    return poles, lines, parking

# ---------------------------------------------------------------- output
def inbox(g): return g.intersects(box(NX0, NZ0, NX1, NZ1))
def clip_lines(L):
    return [q for q in parts(L.intersection(box(NX0, NZ0, NX1, NZ1)), 'LineString') if q.length > 1]
def gz_size(path): return len(gzip.compress(open(path, 'rb').read(), 9))

def write_near(items, blds, streams, lakes, lu, coast, walls, gates, trees, places, util=([], [], [])):
    ri = []; pa = []
    for i in items:
        for L in clip_lines(i['L']):
            pts = [q[:2] for q in L.simplify(.15).coords]
            if i['c'] in ('foot', 'steps', 'track'):
                pa.append(dict(c=i['c'], w=i['w'], p=enc(pts)))
            else:
                d = dict(c=i['c'], w=i['w'], n=i['n'], r=i['r'], s=i['s'], p=enc(pts))
                if i.get('b'): d['b'] = 1
                ri.append(d)
    bl = []; school = []
    for b in blds:
        g = b['g']
        if g.intersects(SCHOOL): b['s'] = 1
        d = dict(p=enc(ring_pts(g)), k=b['k'], f=b['f'], h=b['h'], n=b['n'], src=b['src'])
        if b['s']: d['s'] = 1; school.append(len(bl))
        bl.append(d)
    wl = []
    for w in walls:
        for L in clip_lines(w['L']):
            wl.append(dict(o=w['o'], p=enc([q[:2] for q in L.simplify(.25).coords])))
    st = []
    for s in streams:
        for L in clip_lines(s['L']): st.append(dict(w=s['w'], n=s['n'], p=enc([q[:2] for q in L.simplify(.3).coords])))
    lk = [dict(n=l['n'], p=enc(ring_pts(l['g']))) for l in lakes if inbox(l['g'])]
    co = []
    for c in coast:
        if 'L' in c:
            for L in clip_lines(c['L']): co.append(dict(k=c['k'], w=c['w'], p=enc([q[:2] for q in L.simplify(.3).coords])))
        else: co.append(dict(k=c['k'], p=enc(ring_pts(c['g']))))
    ln = [dict(k=l['k'], p=enc(ring_pts(l['g']))) for l in lu]
    tr = []
    for (x, z, k, f) in trees: tr += [int(round(x * 10)), int(round(z * 10)), k, f]
    out = dict(v=1, NEAR=[NX0 + 200, NX1 - 200, NZ0 + 200, NZ1 - 200], roads=ri, paths=pa, buildings=bl, school=school, walls=wl,
               gates=[round(v, 1) for g in gates for v in g], streams=st, lakes=lk, coast=co, landuse=ln, trees=tr, places=places,
               poles=[int(round(v * 10)) for q in util[0] for v in q], lines=[dict(k=l['k'], p=enc([q[:2] for q in l['L'].simplify(.3).coords])) for l in util[1]],
               parking=[dict(p=enc(ring_pts(q))) for q in util[2]])
    p = os.path.join(DST, 'near_vec.json')
    json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('near_vec.json', os.path.getsize(p), 'gz', gz_size(p), {k: len(v) for k, v in out.items() if isinstance(v, list)},
          'wall km', round(sum(w['L'].length for w in walls) / 1000, 1))
    return out

def near_main():
    items = build_roads()
    items = straighten_r336(items)
    items = snap_network(items)
    blds = build_buildings()
    blds, log = resolve_building_road(blds, items)
    items = trim_minor(items, blds)
    items = snap_network(items)
    open(os.path.join(OUT, 'overlaps.txt'), 'w').write('\n'.join(map(str, log)))
    streams, lakes, sea = build_water()
    lu, coast, infra = build_land()
    walls, gates = mapped_walls_gates(infra)
    trees = []
    places = []
    util = mapped_utilities(infra)
    return write_near(items, blds, streams, lakes, lu, coast, walls, gates, trees, places, util)

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'near'
    if what == 'near': near_main()

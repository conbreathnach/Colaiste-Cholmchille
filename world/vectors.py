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
far_vec.json = { "v":1, "roads":[{c,w,n,r,p}], "buildings": flat list, "places":[{ga,en,x,z,k,y,h}], "coast": [] }
  roads: c "regional"|"local"|"lane", w metres (4-8), p = flat INTEGER METRES [x0,z0,dx,dz,...] (first absolute, then deltas); roads inside NEAR are cut away
  buildings: six numbers per building, sorted by 500 m grid cell: [dx, dz, w, d, a, kind]
        dx,dz: centre in integer metres as a DELTA from the previous building (first one from 0,0); w,d: oriented rectangle sides in DECIMETRES
        (w along the axis, w >= d); a: angle of the w axis from model +x toward +z in 1/100 degree (multiples of 50, range -9000..9000);
        kind 0 house 1 shed/garage/farm/ruin 2 other/large 3 church 4 shop/health 5 school 6 factory.  Footprints below 28 m2 and everything inside NEAR are left out.
  places: x,z integer metres, k town|village|island|mountain|lake|headland|pier|airport|strand|castle|lighthouse|bay, y priority 1 (most) .. 4, h summit height m (mountains);
        ga = Irish name (Logainm form, "" when none is known), en = English name
"""
import sys, os, json, math, pickle, gzip, random, hashlib, glob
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
def dec_pts(p):
    o = []; x = z = 0
    for i in range(0, len(p), 2):
        x = p[i] if i == 0 else x + p[i]; z = p[i + 1] if i == 0 else z + p[i + 1]; o.append((x / 10, z / 10))
    return o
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

# ---------------------------------------------------------------- walls, trees, places
COUNCIL_PX = [(200, 250), (2620, 250), (2620, 2120), (200, 2120)]     # part of the council sheet that was traced
WALL_GEN_KM = 22.0
def council_area():
    from council_lines import px_to_model
    return Polygon([px_to_model(x, y) for x, y in COUNCIL_PX])
def line_parts(g, minlen):
    return [q for q in parts(g, 'LineString') if q.length >= minlen]
def rnd(*key):
    return random.Random(hashlib.md5(repr(key).encode()).hexdigest())
def wall_blockers(items, blds, streams, lakes, sea):
    """where no wall may run"""
    g = []
    for i in items:
        if i['c'] in ('regional', 'local', 'lane'): g.append(i['L'].buffer(i['w'] / 2 + .7))
        else: g.append(i['L'].buffer(i['w'] / 2 + .5))
    g += [b['g'].buffer(1.2) for b in blds]
    g += [s['L'].buffer(s['w'] / 2 + .3) for s in streams]
    g += [l['g'].buffer(1.0) for l in lakes]
    g += [q for q in sea]
    g.append(SCHOOL.buffer(2))
    return unary_union(g)
def build_walls(items, blds, streams, lakes, sea, lu, mapped, gates):
    block = wall_blockers(items, blds, streams, lakes, sea)
    inner = box(NEAR[0], NEAR[2], NEAR[1], NEAR[3])
    out = []
    def put(o, L, minlen=3.0):
        for q in line_parts(L.intersection(inner).difference(block), minlen): out.append(dict(o=o, L=q))
    council = [LineString(c) for c in json.load(open(os.path.join(DST, 'council_lines.json')))]
    council = [i['L'] for i in snap_network([dict(L=L) for L in council], tol=4.0)]     # field corners share their end points
    for L in council: put('c', L, 4.0)
    cbuf = unary_union([L.buffer(3.0) for L in council])
    for w in mapped: put('m', w['L'].difference(cbuf), 4.0)
    have = unary_union([w['L'].buffer(5.0) for w in out])
    area_c = council_area()
    gate_gaps = unary_union([Point(*p).buffer(2.2) for p in gates] + [b['g'].buffer(3.0) for b in blds] + [i['L'].buffer(2.4) for i in items if i['c'] in ('drive', 'track', 'foot', 'steps')])
    skip = unary_union([have, gate_gaps, area_c, block])
    cand = []
    def offer(L, bias):
        for q in line_parts(L.intersection(inner).difference(skip), 6.0):
            n = max(1, int(math.ceil(q.length / 70)))
            for k in range(n):
                s = substring(q, k * q.length / n, (k + 1) * q.length / n)
                c = s.interpolate(.5, normalized=True)
                r = math.hypot(c.x - 40, c.y + 45)
                cand.append((r * bias * (.7 + .6 * rnd(round(c.x), round(c.y)).random()), s))
    # walls along both sides of the public roads
    public = [i for i in items if i['c'] in ('regional', 'local', 'lane')]
    road_sides = unary_union([i['L'].buffer(i['w'] / 2 + 1.3, cap_style=2) for i in public])
    for ring in parts(road_sides.boundary, 'LineString'): offer(ring.simplify(.4), .9)
    # field divisions: strips across the land between roads and streams
    water = unary_union([g.buffer(12) for g in sea] + [l['g'].buffer(4) for l in lakes])
    land = inner.difference(water)
    bars = [i['L'] for i in public] + [s['L'] for s in streams] + [l['g'].exterior for l in lu if l['k'] in ('pitch', 'graveyard', 'farmyard', 'wood')]
    lines = unary_union([b.intersection(inner) for b in bars] + [land.boundary])
    for face in shapely.ops.polygonize(lines):
        if face.area < 3000 or not land.contains(face.representative_point()): continue
        f = face.buffer(-4)
        for pg in parts(f, 'Polygon'):
            if pg.area < 2500: continue
            R = rnd(round(pg.centroid.x), round(pg.centroid.y))
            mr = list(pg.minimum_rotated_rectangle.exterior.coords)
            e1 = np.subtract(mr[1], mr[0]); e2 = np.subtract(mr[2], mr[1])
            if np.linalg.norm(e1) < np.linalg.norm(e2): e1, e2 = e2, e1
            u = e1 / np.linalg.norm(e1); v = np.array([-u[1], u[0]])
            c0 = np.array(pg.centroid.coords[0]); pts = np.array(mr[:4]) - c0
            for axis, across, lo, hi in ((u, v, 55, 95), (v, u, 65, 120)):
                a = pts @ axis; b = pts @ across
                t = a.min() + R.uniform(lo, hi) * .8
                while t < a.max() - 25:
                    tilt = R.uniform(-.06, .06); seq = []
                    for k, d in enumerate(np.arange(b.min() - 5, b.max() + 35, 28)):
                        seq.append(tuple(c0 + axis * (t + tilt * (d - b.min()) + R.uniform(-1.3, 1.3)) + across * d))
                    offer(LineString(seq).intersection(pg), 1.0)
                    t += R.uniform(lo, hi)
    cand.sort(key=lambda t: t[0])
    total = 0
    for _, L in cand:
        if total > WALL_GEN_KM * 1000: break
        out.append(dict(o='g', L=L)); total += L.length
    print('walls km', {o: round(sum(w['L'].length for w in out if w['o'] == o) / 1000, 1) for o in 'mcg'})
    return out

def build_trees(items, blds, streams, lakes, sea, lu, walls):
    block = unary_union([i['L'].buffer(i['w'] / 2 + 2.0) for i in items] + [b['g'].buffer(2.5) for b in blds] + [s['L'].buffer(1.5) for s in streams]
                        + [l['g'].buffer(3) for l in lakes] + [g.buffer(8) for g in sea] + [SCHOOL.buffer(4)])
    shapely.prepare(block)
    inner = box(NEAR[0], NEAR[2], NEAR[1], NEAR[3])
    out = []
    def put(x, z, k, f=1):
        p = Point(x, z)
        if inner.contains(p) and not block.intersects(p) and all(abs(x - t[0]) > 2.5 or abs(z - t[1]) > 2.5 for t in out): out.append((x, z, k, f)); return True
        return False
    def near_r(x, z): return math.hypot(x - 40, z + 45)
    for b in blds:
        if b['k'] != 'house': continue
        c = b['g'].centroid; R = rnd('t', round(c.x), round(c.y))
        if R.random() > (.5 if near_r(c.x, c.y) < 900 else .25): continue
        a = R.uniform(0, 6.28)
        for n in range(R.randint(1, 3)):
            d = R.uniform(9, 15)
            put(c.x + d * math.cos(a + n * .35), c.y + d * math.sin(a + n * .35), 1 if R.random() < .7 else 2)
    for w in walls:
        c = w['L'].interpolate(.5, normalized=True); R = rnd('h', round(c.x), round(c.y))
        if w['L'].length > 20 and R.random() < (.16 if near_r(c.x, c.y) < 900 else .05):
            put(c.x + R.choice((-1, 1)) * 1.8, c.y + R.uniform(-1.8, 1.8), 0)
    for l in lu:
        if l['k'] != 'wood': continue
        x0, z0, x1, z1 = l['g'].bounds; R = rnd('w', round(x0), round(z0))
        for x in np.arange(x0, x1, 11):
            for z in np.arange(z0, z1, 11):
                X, Z = x + R.uniform(-3, 3), z + R.uniform(-3, 3)
                if len(out) < 3000 and l['g'].contains(Point(X, Z)): put(X, Z, 3 if R.random() < .5 else 2)
    print('trees', len(out))
    return out

def near_places():
    o = []
    for p in far_places():
        if NEAR[0] <= p['x'] <= NEAR[1] and NEAR[2] <= p['z'] <= NEAR[3]: o.append(p)
    return o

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


# ================================================================ FAR FILE
import glob
FOUT = os.path.join(HERE, '..', 'out')
SCHOOL_LL = (-9.38957, 53.244563)
def fload(name):
    rows = pickle.load(open(os.path.join(FOUT, name), 'rb'))
    return rows
def fgeom(r):
    return M(wkb.loads(r['geometry']))
NEARBOX = box(*[NEAR[0], NEAR[2], NEAR[1], NEAR[3]])
def within(g, rad=25000):
    c = g.centroid; return math.hypot(c.x - 50, c.y + 20) <= rad
ARAN_BOX_M = None
def aran_box():
    xs = [ll_to_model(lo, la) for lo, la in [(-9.82, 53.00), (-9.45, 53.00), (-9.82, 53.18), (-9.45, 53.18)]]
    return Polygon([(float(a), float(b)) for a, b in xs]).convex_hull
FROADC = {'motorway': ('regional', 8), 'trunk': ('regional', 8), 'primary': ('regional', 8), 'secondary': ('regional', 7), 'tertiary': ('regional', 6),
          'unclassified': ('local', 5), 'residential': ('local', 4.5), 'living_street': ('local', 4.5), 'service': ('lane', 4)}
def far_roads():
    ab = aran_box(); out = []; seen = set()
    for fn in sorted(glob.glob(os.path.join(FOUT, 'far_roads_*.pkl'))):
        for r in pickle.load(open(fn, 'rb')):
            if r['id'] in seen: continue
            seen.add(r['id'])
            c = r['class']
            if c not in FROADC: continue
            for L in parts(fgeom(r), 'LineString'):
                minor = c in ('unclassified', 'residential', 'living_street', 'service')
                if minor and not (within(L, 25000) or L.intersects(ab) or 'minor_sch' not in fn): continue
                if c == 'service' and not (within(L, 6000) or L.intersects(ab)): continue
                if c == 'service' and r.get('subclass') == 'driveway': continue
                for q in parts(L.difference(NEARBOX), 'LineString'):
                    if q.length < 20: continue
                    q = q.simplify(4.0)
                    k, w = FROADC[c]
                    out.append(dict(c=k, w=w, n=nm(r), r='', L=q, cls=c))
    return out
def fenc(pts):
    o = []; px = pz = 0
    for i, (x, z) in enumerate(pts):
        X, Z = int(round(x)), int(round(z))
        o += [X, Z] if i == 0 else [X - px, Z - pz]; px, pz = X, Z
    return o
FKIND = {'house': 0, 'shed': 1, 'garage': 1, 'farm': 1, 'other': 2, 'church': 3, 'shop': 4, 'school': 5, 'factory': 6, 'health': 4, 'ruin': 1}
def far_buildings(cap=60000):
    ab = aran_box(); seen = set(); cand = []
    towns = ('doolin', 'lisd', 'ballyv', 'letterf', 'clifden', 'roundst', 'cleggan', 'galway')
    for fn in sorted(glob.glob(os.path.join(FOUT, 'far_bld_*.pkl'))):
        tag = os.path.basename(fn)[8:-4]
        for r in pickle.load(open(fn, 'rb')):
            if r['id'] in seen: continue
            seen.add(r['id'])
            g = fgeom(r)
            for pg in parts(g, 'Polygon'):
                a = pg.area
                if a < 28: continue
                c = pg.centroid
                if NEARBOX.contains(c): continue
                if tag == 'sch' and not within(pg, 25000): continue
                rect = pg.minimum_rotated_rectangle
                if rect.geom_type != 'Polygon': continue
                cs = list(rect.exterior.coords)
                e1 = (cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]); e2 = (cs[2][0] - cs[1][0], cs[2][1] - cs[1][1])
                l1, l2 = math.hypot(*e1), math.hypot(*e2)
                if l1 < l2: e1, l1, e2, l2 = e2, l2, e1, l1
                ang = math.degrees(math.atan2(e1[1], e1[0])) % 180
                if ang > 90: ang -= 180
                k = FKIND.get(bkind(r, a), 2)
                if a > 600 and k in (0, 1): k = 2
                cand.append((a, c.x, c.y, l1, l2, ang, k))
    cand.sort(key=lambda t: -t[0] * (4 if math.hypot(t[1] - 50, t[2] + 20) < 12000 else 1))
    cand = cand[:cap]
    cell = 500
    cand.sort(key=lambda t: (int(t[2] // cell), int(t[1] // cell), t[1]))
    return cand
def far_places():
    P = []
    def add(ga, en, lon, lat, k, y, h=None):
        x, z = ll_to_model(lon, lat); d = dict(ga=ga, en=en, x=round(float(x)), z=round(float(z)), k=k, y=y)
        if h: d['h'] = int(h)
        P.append(d)
    EN = {'Ros an Mhíl': 'Rossaveal', 'An Cheathrú Rua': 'Carraroe', 'An Spidéal': 'Spiddal', 'Indreabhán': 'Inverin', 'Cill Rónáin': 'Kilronan', 'Leitir Móir': 'Lettermore',
          'Leitir Mealláin': 'Lettermullan', 'Casla': 'Costelloe', 'Bearna': 'Barna', 'Na Forbacha': 'Furbo', 'Maigh Cuilinn': 'Moycullen', 'Baile Chláir': 'Claregalway',
          'Ros Muc': 'Rosmuc', 'Cill Chiaráin': 'Kilkieran', 'Béal an Daingin': 'Bealadangan', 'An Caisleán Gearr': 'Castlegar', 'Mionlach': 'Minna', 'Camas': 'Camus',
          'Tír an Fhia': 'Tir an Fhia', 'Baile na hAbhann': 'Ballynahown', 'Leitir Fraic': 'Letterfrack', 'Lionán': 'Leenaun', 'Cill Mheáin': 'Kilmaine'}
    IMP = {'An Spidéal', 'Indreabhán', 'Ros an Mhíl', 'An Cheathrú Rua', 'Cill Rónáin', 'An Clochán', 'Leitir Fraic', 'Cloch na Rón', 'Dúlainn', 'Lios Dúin Bhearna', 'Baile Uí Bheacháin',
           'Maigh Cuilinn', 'Bearna', 'Na Forbacha', 'An Cloigeann', 'Uachtar Ard', 'Casla', 'Leitir Móir', 'Ros Muc', 'Cill Chiaráin', 'Fánóir', 'Cill Fhionnúrach', 'Lios Ceannúir'}
    seen = set()
    for r in fload('far_div.pkl'):
        if r['subtype'] != 'locality': continue
        g = wkb.loads(r['geometry'])
        n = r['names'] or {}; cm = dict(n.get('common') or []); prim = n.get('primary') or ''
        ga = cm.get('ga') or (prim if any(ch in prim for ch in 'áéíóúÁÉÍÓÚ') or prim in ('Casla', 'Camas', 'Mionlach') else '')
        if not ga: continue
        en = cm.get('en') or (prim if prim != ga else EN.get(ga, ''))
        en = EN.get(ga, en)
        c = r['class']; x, z = ll_to_model(g.x, g.y)
        d = math.hypot(x - 50, z + 20)
        if c == 'hamlet' and d > 30000: continue
        if c == 'village' and d > 45000 and ga not in IMP: continue
        if d > 70000 and c != 'city': continue
        if ga == 'Cathair na Gaillimhe': ga, en = 'Gaillimh', 'Galway'
        if ga == 'Pointe': continue
        if ga == 'na hAille': ga = 'Na hAille'
        if ga in seen: continue
        seen.add(ga)
        k = 'town' if c in ('city', 'town') else 'village'
        y = 1 if c == 'city' else 2 if (ga in IMP or c == 'town') else 3 if c == 'village' else 4
        add(ga, en, g.x, g.y, k, y)
    # peaks
    names = set()
    for r in fload('far_land.pkl'):
        g = wkb.loads(r['geometry']); n = r['names'] or {}; cm = dict(n.get('common') or []); prim = n.get('primary') or ''
        c = r['class']
        if c == 'peak':
            h = r.get('elevation') or 0
            if not prim or h < 250 or 'Top' in prim or 'top' in (cm.get('ga') or '') or 'barr' in (cm.get('ga') or '') or 'mullach' in (cm.get('ga') or ''): continue
            ga = cm.get('ga') or ''
            if (ga or prim) in names: continue
            names.add(ga or prim)
            en = prim if prim != ga else ''
            if ga == 'Binn Bhán or Maolán': ga, en = 'Binn Bhán', ''
            add(ga, en, g.x, g.y, 'mountain', 2 if h >= 700 else 3 if h >= 500 else 4, h)
    # fix known English / Irish forms
    for p in P:
        if p['ga'] == 'An Bhinn Bhán': p['en'] = 'Benbaun'
        if p['ga'] == 'An Bhinn Dubh': p['en'] = 'Bencollaghduff'
        if p['ga'] == 'Maol Réidh': p['en'] = 'Mweelrea'
        if p['ga'] == 'Binn an Choire': p['en'] = 'Bencorr'
        if p['ga'] == 'Binn Bhraoin': p['en'] = 'Benbreen'
    # islands
    ISL = {'Árainn': ('Inis Mór', 53.115, -9.69, 'island', 1), 'Inis Meáin': ('Inishmaan', 53.088, -9.585, 'island', 1), 'Inis Oírr': ('Inisheer', 53.064, -9.512, 'island', 1),
           'Inis Bó Finne': ('Inishbofin', 53.62, -10.22, 'island', 2), 'Iomaidh': ('Omey Island', 53.5, -10.13, 'island', 3), 'Inis Airc': ('Inishshark', 53.61, -10.28, 'island', 4),
           'Inis Toirc': ('Inishturk', 53.71, -10.12, 'island', 3), 'Leitir Móir': ('Lettermore', 53.2625, -9.7, 'island', 4), 'Garmna': ('Gorumna', 53.2565, -9.7, 'island', 4)}
    for ga, (en, lat, lon, k, y) in ISL.items():
        P = [p for p in P if not (p['ga'] == ga and p['k'] in ('village',))] if ga in ('Leitir Móir',) else P
        add(ga, en, lon, lat, k, y)
    add('Cill Rónáin', 'Kilronan', -9.667, 53.1185, 'village', 2) if 'Cill Rónáin' not in seen else None
    # curated features (positions from the mapped data)
    for ga, en, lon, lat, k, y, h in [
        ('Na Beanna Beola', 'The Twelve Bens', -9.83, 53.495, 'mountain', 2, 0), ('Sléibhte Mhám Toirc', 'Maumturk Mountains', -9.65, 53.50, 'mountain', 2, 0),
        ('Aillte an Mhothair', 'Cliffs of Moher', -9.41, 52.985, 'headland', 2, 0), ('Boirinn', 'The Burren', -9.05, 53.03, 'headland', 2, 0),
        ('Ceann Boirne', 'Black Head', -9.264, 53.154, 'headland', 3, 0), ('Pointe Fhíonaigh Bheara', 'Finavarra Point', -9.137, 53.15, 'headland', 4, 0),
        ('Ceann Ghólaim', 'Golam Head', -9.773, 53.23, 'headland', 4, 0), ('Gob na Cora', 'Gob na Cora', -9.501, 53.056, 'headland', 4, 0),
        ('Ceann na Faochana', 'Ceann na Faochana', -9.556, 53.049, 'headland', 4, 0), ('Rinn na Spáinneach', 'Spanish Point', -9.45, 52.849, 'headland', 4, 0),
        ('', 'Slyne Head', -10.236, 53.4, 'headland', 3, 0), ('', 'Rinvyle Point', -10.048, 53.61, 'headland', 4, 0),
        ('Céibh an Spidéil', 'Spiddal Pier', -9.307, 53.244, 'pier', 4, 0), ('Céibh Chill Rónáin', 'Kilronan Pier', -9.667, 53.118, 'pier', 3, 0),
        ('Céibh Inis Oírr', 'Inisheer Pier', -9.524, 53.066, 'pier', 4, 0), ('Céibh an Chloiginn', 'Cleggan Pier', -10.11, 53.557, 'pier', 4, 0),
        ('Céibh Dhúlainne', 'Doolin Pier', -9.401, 53.016, 'pier', 3, 0), ('Calafort na Gaillimhe', 'Galway Harbour', -9.052, 53.27, 'pier', 3, 0),
        ('Aerfort Chonamara', 'Connemara Airport', -9.47, 53.232, 'airport', 2, 0), ('Aerfort Inis Mór', 'Inis Mór Airport', -9.653, 53.1066, 'airport', 3, 0),
        ('Aerfort na Gaillimhe', 'Galway Airport', -8.941, 53.302, 'airport', 3, 0),
        ('An Trá Mhór', 'An Trá Mhór', -9.358, 53.243, 'strand', 4, 0), ('Trá Chuan an Mhada', "Dog's Bay", -9.964, 53.381, 'strand', 4, 0),
        ('Trá an Dóilín', 'Coral Strand', -9.63, 53.249, 'strand', 4, 0), ('Trá Fhánórach', 'Fanore Beach', -9.29, 53.119, 'strand', 4, 0),
        ('Trá na Leithinse', 'Lahinch Beach', -9.357, 52.938, 'strand', 4, 0), ('Trá na Sáile', 'Salthill Beach', -9.079, 53.258, 'strand', 4, 0),
        ('Caisleán Dhún Guaire', 'Dunguaire Castle', -8.926, 53.142, 'castle', 4, 0), ('Caisleán Uí Bhriain', "O'Brien's Castle", -9.513, 53.061, 'castle', 4, 0),
        ('Dún Aonghasa', 'Dún Aonghasa', -9.7663, 53.1236, 'castle', 3, 0), ('Caisleán Bhaile na hInse', 'Ballynahinch Castle', -9.862, 53.46, 'castle', 4, 0),
        ('Caisleán Aill na Brón', 'Ballinalacken Castle', -9.339, 53.046, 'castle', 4, 0),
        ('', 'Slyne Head Lighthouse', -10.234, 53.4, 'lighthouse', 3, 0), ('Teach Solais Inis Oírr', 'Inisheer Lighthouse', -9.5156, 53.0606, 'lighthouse', 4, 0),
        ('Loch Coirib', 'Lough Corrib', -9.31, 53.45, 'lake', 2, 0), ('Loch an Leicín', 'Lickeen Lough', -9.19, 53.04, 'lake', 4, 0),
        ('Cuan na Gaillimhe', 'Galway Bay', -9.2, 53.19, 'bay', 2, 0), ('Cuan Chill Chiaráin', 'Kilkieran Bay', -9.77, 53.32, 'bay', 3, 0),
        ('Cuan Mhaoil Réidh', 'Killary Harbour', -9.8, 53.6, 'bay', 3, 0)]:
        if ga == 'Teach Solais Inis Oírr': continue          # position not verified against the data
        add(ga, en, lon, lat, k, y, h)
    return P
def write_far():
    roads = far_roads(); blds = far_buildings(); places = far_places()
    ro = [dict(c=r['c'], w=r['w'], n=r['n'], r=r['r'], p=fenc([q[:2] for q in r['L'].coords])) for r in roads]
    bl = []; px = pz = 0
    for (a, x, z, l1, l2, ang, k) in blds:
        X, Z = int(round(x)), int(round(z))
        bl += [X - px, Z - pz, int(round(l1 * 10)), int(round(l2 * 10)), int(round(ang * 2)) * 50, k]; px, pz = X, Z
    out = dict(v=1, roads=ro, buildings=bl, places=places, coast=[])
    p = os.path.join(DST, 'far_vec.json')
    json.dump(out, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('far_vec.json', os.path.getsize(p), 'gz', gz_size(p), 'roads', len(ro), 'buildings', len(bl) // 6, 'places', len(places))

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
    walls = build_walls(items, blds, streams, lakes, sea, lu, walls, gates)
    trees = build_trees(items, blds, streams, lakes, sea, lu, walls)
    places = near_places()
    util = mapped_utilities(infra)
    return write_near(items, blds, streams, lakes, lu, coast, walls, gates, trees, places, util)

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'near'
    if what == 'near': near_main()
    if what == 'far': write_far()

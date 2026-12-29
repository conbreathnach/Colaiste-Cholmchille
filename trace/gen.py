# Plan data -> building JSON (walls, faces, openings, floors, ceilings, roofs, collision)
import sys, json, math, importlib.util
import numpy as np

HERE = sys.argv[1]
OUT = sys.argv[2]
DBG = sys.argv[3] if len(sys.argv) > 3 else None

def load(name):
    s = importlib.util.spec_from_file_location(name, f'{HERE}/{name}.py'); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
G = load('gf'); U = load('upper'); O = load('ext_old'); N = load('ext_new')   # outside openings and roof levels of the kept buildings; high glass and clear heights of the new one

R = 0.05
X0, X1, Z0, Z1 = -3.0, 90.0, -52.0, 9.0
NX = int(round((X1 - X0) / R)); NZ = int(round((Z1 - Z0) / R))
xs = X0 + (np.arange(NX) + 0.5) * R
zs = Z0 + (np.arange(NZ) + 0.5) * R
XX, ZZ = np.meshgrid(xs, zs)            # [j, i]

def sl(x0, x1, z0, z1):
    i0 = int(math.floor((x0 - X0) / R + 1e-6)); i1 = int(math.ceil((x1 - X0) / R - 1e-6))
    j0 = int(math.floor((z0 - Z0) / R + 1e-6)); j1 = int(math.ceil((z1 - Z0) / R - 1e-6))
    return slice(max(0, j0), max(0, min(NZ, j1))), slice(max(0, i0), max(0, min(NX, i1)))
def slr(x0, x1, z0, z1):                # to the nearest cell: the slated block must not lap over the corridor beside it
    return slice(int(round((z0 - Z0) / R)), int(round((z1 - Z0) / R))), slice(int(round((x0 - X0) / R)), int(round((x1 - X0) / R)))

LEVELS = [
    dict(id='G', y=0.0, foot=O.tops('G', G.FOOT), circ=G.FOOT_CIRC, spaces=G.SPACES, scirc=G.SPACE_CIRC, doors=G.DOORS),
    dict(id='E', y=2.91, foot=O.tops('E', U.E_FOOT), circ=U.E_FOOT_CIRC, spaces=U.E_SPACES, scirc=U.E_SPACE_CIRC, doors=U.E_DOORS),
    dict(id='F', y=3.825, foot=U.F_FOOT, circ=[], spaces=U.F_SPACES, scirc=[], doors=U.F_DOORS),
    dict(id='S', y=7.65, foot=U.S_FOOT, circ=[], spaces=U.S_SPACES, scirc=[], doors=U.S_DOORS, over=U.S_OVER),
]
ROOF_TYPES = ['none', 'flat', 'mono_east', 'mono_south', 'hall', 'butterfly', 'sen', 'old55', 'edge', 'band']     # edge: a flat roof with a low trim, no parapet; band: its edge is drawn by 52-newroofs.js
NOFLOOR = {'void', 'stair', 'lift', 'ramp'}
FIRST_STAIR_TYPES = {'stair'}
INNER = dict(G=getattr(G, 'INNER', []), E=getattr(U, 'E_INNER', []), F=getattr(U, 'F_INNER', []))
CIRCULATION = {'corridor', 'lobby', 'porch', 'atrium'}
def path(pts):                          # line of points; ('arc', cx, cz, r, a0, a1) = points on a circle, angles in degrees from +x to +z
    out = []
    for q in pts:
        if q[0] != 'arc': out.append(list(q)); continue
        _, cx, cz, r, a0, a1 = q; n = max(2, round(abs(a1 - a0) / 10))
        out += [[round(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / n)), 3), round(cz + r * math.sin(math.radians(a0 + (a1 - a0) * k / n)), 3)] for k in range(n + 1)]
    return [p for k, p in enumerate(out) if not k or p != out[k - 1]]
LOW = {k: [[t, y0, y1, path(p)] for (t, y0, y1, p) in v] for k, v in dict(G=getattr(G, 'LOW', []), E=getattr(U, 'E_LOW', [])).items()}

# ---------------------------------------------------------------- rasterise
for L in LEVELS:
    foot = np.zeros((NZ, NX), bool); top = np.zeros((NZ, NX), np.float32); roof = np.zeros((NZ, NX), np.int8)
    L['footIn'] = L['foot']
    for f in L['foot']:
        x0, x1, z0, z1, tp, rt = f
        s = (slr if rt == 'old55' else sl)(x0, x1, z0, z1); foot[s] = True
        under = (top[s] > tp + 0.05) & (roof[s] == ROOF_TYPES.index('old55'))      # a lower block lapping under the slates leaves the roof as it is
        top[s] = np.maximum(top[s], tp); roof[s] = np.where(under, roof[s], ROOF_TYPES.index(rt))
    circ = np.zeros((NZ, NX), bool)
    for (cx, cz, r, tp, t) in L['circ']:      # the round end of a block: half a disc towards -x, from the end of a FOOT piece
        m = ((XX - cx) ** 2 + (ZZ - cz) ** 2 <= r * r) & (XX < cx)
        circ |= m; foot |= m; top[m] = np.maximum(top[m], tp); roof[m & (roof == 0)] = ROOF_TYPES.index('flat')
    lab = np.full((NZ, NX), -1, np.int32)
    sp = []
    for s_ in L['spaces']:
        code, name, typ, x0, x1, z0, z1 = s_[:7]; off = s_[7] if len(s_) > 7 else 0.0
        sp.append(dict(code=code, name=name, type=typ, rect=[x0, x1, z0, z1], off=off, y=L['y'] + off))
        lab[sl(x0, x1, z0, z1)] = len(sp) - 1
    for q in INNER.get(L['id'], []):                           # wall pieces that stand inside a room (stubs, privacy walls)
        if len(q) < 6: lab[sl(*q[:4])] = -1
    for (code, cx, cz, r) in L['scirc']:
        base = next((k for k, q in enumerate(sp) if q['code'] == code), None)
        if base is None:
            typ = 'stair' if L['id'] == 'G' else 'corridor'
            sp.append(dict(code=code, name='Stairs' if typ == 'stair' else 'Stair landing', type=typ, circle=[cx, cz, r], off=0.0, y=L['y'])); base = len(sp) - 1
        lab[((XX - cx) ** 2 + (ZZ - cz) ** 2 <= r * r)] = base
    # a room is drawn to the faces of its walls, which stand on the raster: without this its floor and ceiling stop up to 5 cm short of them
    for k, q in enumerate(sp):
        jj, ii = np.nonzero(lab == k) if q.get('rect') else ((), ())
        if not len(jj): continue
        box = [X0 + ii.min() * R, X0 + (ii.max() + 1) * R, Z0 + jj.min() * R, Z0 + (jj.max() + 1) * R]
        q['rect'] = [round(float(b), 3) if abs(b - v) < R else v for b, v in zip(box, q['rect'])]
    # the parts of an angular room then lap by one cell: the part whose whole side lies in the lap gives way
    for a in range(len(sp)):
        for b in range(a + 1, len(sp)):
            p, q = sp[a].get('rect'), sp[b].get('rect')
            if not p or not q: continue
            w = [min(p[1], q[1]) - max(p[0], q[0]), min(p[3], q[3]) - max(p[2], q[2])]
            for t in (0, 1):
                if not (0.01 < w[t] < R + 0.01 and w[1 - t] > R + 0.01): continue
                for m, o in ((q, p), (p, q)):
                    if abs(m[3 - 2 * t] - m[2 - 2 * t] - w[1 - t]) > 0.01: continue
                    if m[2 * t] < o[2 * t]: m[2 * t + 1] = o[2 * t]
                    else: m[2 * t] = o[2 * t + 1]
                    break
    L.update(foot=foot, top=top, roof=roof, circm=circ, lab=lab, sp=sp)

# effective top: walls stop at the floor of any level above
for L in LEVELS:
    cover = np.full((NZ, NX), 99.0, np.float32)
    for M in LEVELS:
        if M['y'] > L['y'] + 0.3:
            cover = np.where(M['foot'], np.minimum(cover, M['y']), cover)
    L['cover'] = cover
    L['topEff'] = np.where(cover < 50, np.minimum(L['top'], cover), L['top'])
    L['low'] = np.zeros((NZ, NX), bool)
    for q in INNER.get(L['id'], []):
        if len(q) != 5: continue
        s = sl(*q[:4]); L['topEff'][s] = np.minimum(L['topEff'][s], q[4])      # a wall piece that ends below the ceiling
        if q[4] < L['y'] + 2.0: L['low'][s] = True                            # it stands on the level below: in the way only down there

def floor_at(L, x, z):
    i = int((x - X0) / R); j = int((z - Z0) / R)
    if not (0 <= i < NX and 0 <= j < NZ): return None, None
    k = L['lab'][j, i]
    if k < 0: return None, ('out' if not L['foot'][j, i] else 'wall')
    return L['sp'][k], 'space'

# ---------------------------------------------------------------- doors
# height of openings: kept buildings (and all doors to the outside), and the inner doors of the new building. Approved sections B-B, E-E, F-F:
# corridor door sets and the pairs of doors of the hall and the entrance hall 2410 (printed); room doors about 2.0 (scaled): usual opening 2.1, leaf 2.04
KIND_H = dict(single=2.2, double=2.25, ext=2.4, ext2=2.5, open=2.75, lift=2.2)
NEW_H = dict(single=2.1, double=2.41, open=2.41, lift=2.1)
NEW = 'GFS'      # levels with rooms of the new building
def opening_h(L, kind, *sp): return KIND_H[kind] if kind.startswith('ext') or L['id'] not in NEW or any(s and s['code'].startswith('ER') for s in sp) else NEW_H[kind]
# clear height of the rooms (printed 3150) and of the corridors (scaled 2.70); the rooms of the second floor follow its roof
CLEAR = dict(G=(3.15, 2.70), F=(3.15, 2.70), S=(None, 2.70))
# rooms and stair heads of the second floor: the ceiling slopes with the roof (C-C, F-F: 3.33 at the windows to 3.06 at the corridor on the south side, 3.31 to 2.9
# on the north side, scaled; 3150 printed for the middle). (z of the windows, height), (z of the corridor wall, height)
TOP_SLOPE = (((-46.25, 3.30), (-41.05, 3.03)), ((-30.45, 3.30), (-38.10, 3.03)))
for L in LEVELS:
    wall = L['foot'] & (L['lab'] < 0)
    doorid = np.full((NZ, NX), -1, np.int32)
    doors = []
    for d in list(L['doors']) + N.doors(L) + O.doors(L, wall, (X0, Z0, R)):
        x, z, w, ax, kind = d[:5]; yexp = d[5] if len(d) > 5 else None; xt = d[6] if len(d) > 6 else {}
        if xt == 'hi': xt = {'hi': 1}      # hinged at the end with the higher coordinate
        rch = xt['thick'] / 2 - 0.01 if 'thick' in xt else 0.75
        if ax == 'x': s = sl(x - w / 2, x + w / 2, z - rch, z + rch)
        else: s = sl(x - rch, x + rch, z - w / 2, z + w / 2)
        m = np.zeros((NZ, NX), bool); m[s] = True; m &= wall & (doorid < 0)
        if not m.any():
            if kind == 'open': continue
            spc, _k = floor_at(L, x, z)
            base = yexp if yexp is not None else (spc['y'] if spc else L['y'])
            box = [x - w / 2, x + w / 2, z - 0.06, z + 0.06] if ax == 'x' else [x - 0.06, x + 0.06, z - w / 2, z + w / 2]
            doors.append(dict(x=x, z=z, w=w, ax=ax, kind=kind, base=round(base, 3), head=round(xt.get('head', base + opening_h(L, kind, spc)), 3), ext=False, out=0,
                              box=[round(v, 3) for v in box], level=L['id'], rooms=[spc['code'] if spc else None] * 2, screen=True, **{k: v for k, v in xt.items() if k != 'head'}))
            continue
        jj, ii = np.nonzero(m)
        bx0, bx1 = X0 + ii.min() * R, X0 + (ii.max() + 1) * R
        bz0, bz1 = Z0 + jj.min() * R, Z0 + (jj.max() + 1) * R
        # floors on both sides
        sides = []
        for sgn in (-1, 1):
            px, pz = (x, (bz0 if sgn < 0 else bz1) + sgn * 0.3) if ax == 'x' else ((bx0 if sgn < 0 else bx1) + sgn * 0.3, z)
            spc, kindp = floor_at(L, px, pz)
            sides.append((spc, kindp))
        ys = [s_['y'] for s_, k in sides if s_ is not None and s_['type'] not in ('void', 'stair', 'ramp')]
        ext = any(k == 'out' for _, k in sides)
        base = yexp if yexp is not None else (max(ys) if ys else L['y'])
        if ext and 'thick' not in xt and O.retained(L['id'], x, z): continue      # the kept buildings' outside doors come from ext_old
        head = xt.get('head', base + opening_h(L, kind, *(s_ for s_, k in sides)))
        outSide = 0
        if ext: outSide = -1 if sides[0][1] == 'out' else 1
        rec = dict(x=x, z=z, w=w, ax=ax, kind=kind, base=round(base, 3), head=round(head, 3), ext=ext, out=outSide,
                   box=[round(bx0, 3), round(bx1, 3), round(bz0, 3), round(bz1, 3)], level=L['id'],
                   rooms=[(s_['code'] if s_ else None) for s_, k in sides])
        rec.update({k: v for k, v in xt.items() if k != 'head'})
        if 'sw' not in rec and not ext and kind in ('single', 'double'):     # a door opens into the room, away from the corridor (sw: 1 = towards +x / +z)
            cor = [s_ is not None and s_['type'] in CIRCULATION for s_, k in sides]
            if cor[0] != cor[1]: rec['sw'] = -1 if cor[1] else 1
        doors.append(rec); doorid[m] = len(doors) - 1
    L['doorid'] = doorid; L['doorsOut'] = doors; L['wall'] = wall

# ---------------------------------------------------------------- facade style
def wing(x, z):                         # the kept special needs wing and its stair tower (the link beside them is new)
    return z < -7.05 and (x > (74.0 if z > -30.45 else 74.55) or x > 71.3 and z < -35.95 or x > 68.9 and -33.73 < z < -30.45)
def facade_style(Lid, x, z):
    if Lid == 'S': return 'metal'
    if Lid == 'E': return 'sen' if wing(x, z) else 'render'
    if Lid == 'G':
        if O.stone(x, z): return 'stone'
        if wing(x, z): return 'sen'
        if z > -6.95 and x > 36.9: return 'stone'
    return 'render'

DIRS = {'N': (0, 1), 'S': (0, -1), 'W': (1, 0), 'E': (-1, 0)}   # (di, dj): W=+x, N=+z
def shift(a, di, dj, fill):
    out = np.full_like(a, fill)
    ys = slice(max(0, -dj), NZ - max(0, dj)); yd = slice(max(0, dj), NZ - max(0, -dj))
    xs_ = slice(max(0, -di), NX - max(0, di)); xd = slice(max(0, di), NX - max(0, -di))
    out[ys, xs_] = a[yd, xd]
    return out

# ---------------------------------------------------------------- sliver check (walls thinner than 8 cm between two rooms)
for L in LEVELS:
    lab = L['lab']; wall = L['foot'] & (lab < 0)
    found = []
    for (di, dj) in ((1, 0), (0, 1)):
        for th in (1,):
            a_ = shift(lab, -di, -dj, -1); b_ = shift(lab, di * th, dj * th, -1)
            m = wall & (a_ >= 0) & (b_ >= 0) & (a_ != b_)
            if th == 1: pass
            jj, ii = np.nonzero(m)
            for j, i in list(zip(jj, ii))[::7]:
                found.append((L['sp'][a_[j, i]]['code'], L['sp'][b_[j, i]]['code'], round(X0 + i * R, 2), round(Z0 + j * R, 2)))
    seen = set()
    for f in found:
        k = tuple(sorted(f[:2]))
        if k in seen: continue
        seen.add(k); print('SLIVER', L['id'], f)
# ---------------------------------------------------------------- windows
WIN_TYPES_ROOM = {'classroom', 'workshop', 'prep', 'office', 'music', 'graphics', 'art', 'textiles', 'homeec', 'lab', 'library',
                  'meditation', 'fitness', 'kitchen', 'staff', 'sen', 'sensory', 'media'}
def runs_1d(vals):
    out = []; start = None; cur = None
    for k, v in enumerate(list(vals) + [None]):
        if v != cur:
            if cur is not None and cur >= 0: out.append((start, k, cur))
            start, cur = k, v
    return out

def window_layout(L, spc, length, style, ext_dir, line_info):
    """return list of (a0, a1, sill, head, kind) in metres along the run (relative), heights relative to space floor"""
    t = spc['type']; wins = []
    if style == 'stone':
        n = max(1, int((length - 0.6) // 3.3))
        if length < 1.6: return []
        if t in ('wc', 'store', 'plant'):
            gap = (length - n * 1.0) / n
            return [(gap / 2 + k * (1.0 + gap), gap / 2 + k * (1.0 + gap) + 1.0, 1.5, 2.6, 'old') for k in range(n)]
        w = min(2.2, length - 0.8)
        gap = (length - n * w) / n
        return [(gap / 2 + k * (w + gap), gap / 2 + k * (w + gap) + w, 0.9, 2.95, 'old') for k in range(n)]
    if style == 'sen':
        if t in ('stair', 'corridor', 'lobby', 'ramp') and length < 4.0:
            return [(0.4, length - 0.4, 0.0, 2.6, 'screen')] if length > 1.4 else []
        if t in ('plant', 'lift'): return []
        if t in ('wc', 'store'):
            return [(length / 2 - 0.6, length / 2 + 0.6, 1.6, 2.4, 'high')] if length > 1.6 else []
        n = max(1, int(length // 4.6)); w = 2.6 if length > 3.4 else max(0.9, length - 1.0)
        gap = (length - n * w) / n
        out = []
        for k in range(n):
            a = gap / 2 + k * (w + gap)
            out.append((a, a + w, 0.9, 2.5, 'sen'))
            if gap > 1.3 and length > 3.4: out.append((a + w + 0.15, a + w + min(1.2, gap - 0.3), 0.6, 2.7, 'panel'))
        return out
    # second floor of the three-storey wing: continuous glazing in the metal band
    if style == 'metal':
        if t in ('library', 'meditation'):
            return [(0.25, length - 0.25, 0.1, 2.95, 'curtain')] if length > 1.2 else []
        if t in WIN_TYPES_ROOM:
            return [(0.35, length - 0.35, 0.8, 2.95, 'group')] if length > 1.6 else []
    # new build ('render' / 'metal')
    if t in ('plant', 'lift', 'void_') : return []
    if t in ('void', 'atrium'): return []          # hall clerestory and glass of the atrium: ext_new.py
    if t == 'lobby':
        return [(0.15, length - 0.15, 0.0, 4.0, 'curtain')] if length > 1.0 else []
    if t == 'hall':
        return []
    if t == 'stair':
        if length < 1.4: return []
        if spc['code'] in ('R.020', 'R.015'):          # glazed stair tower beside the east wing (north elevation)
            return [(0.15, length - 0.15, 0.02 if L['id'] != 'G' else 0.0, (3.805 if L['id'] == 'G' else 3.27), 'curtain')]
        w = min(1.5, length - 0.8)
        top = L.get('stairHead', {}).get(spc['code'], 3.4)
        return [(length / 2 - w / 2, length / 2 + w / 2, 0.5 if L['id'] == 'G' else 0.02, top, 'slot')]
    if t in ('corridor', 'porch', 'ramp'):
        if length < 4.2:
            return [(0.15, length - 0.15, 0.0, 3.0, 'screen')] if length > 1.2 else []
        n = max(1, int(length // 6.0)); w = 1.8
        gap = (length - n * w) / n
        return [(gap / 2 + k * (w + gap), gap / 2 + k * (w + gap) + w, 0.9, 3.0, 'std') for k in range(n)]
    if t in ('wc', 'store', 'changing'):
        if length < 1.6: return []
        n = max(1, int(length // 3.2)); w = 1.2
        gap = (length - n * w) / n
        return [(gap / 2 + k * (w + gap), gap / 2 + k * (w + gap) + w, 1.85, 2.75, 'high') for k in range(n)]
    if t in WIN_TYPES_ROOM:
        head = 3.0
        if length < 2.0: return [(0.3, length - 0.3, 0.85, head, 'std')] if length > 1.0 else []
        bay = 7.875
        n = max(1, int(round(length / bay)))
        step = length / n
        out = []
        for k in range(n):
            c = k * step + step / 2
            if step > 5.0:      # a pair of windows with a timber panel between them (elevations 2100-2102)
                gw = min(3.15, (step - 1.5) / 2)
                out.append((c - 0.42 - gw, c - 0.42, 0.85, head, 'group'))
                out.append((c + 0.42, c + 0.42 + gw, 0.85, head, 'group'))
                out.append((c - 0.4, c + 0.4, 0.7, head + 0.15, 'panel'))
            else:
                gw = min(4.9, step - 1.0) if step > 2.6 else max(1.0, step - 0.8)
                out.append((c - gw / 2, c + gw / 2, 0.85, head, 'group'))
        return out
    return []

def keep_run(spc, a, b, ax, o):
    """stretch of outer wall (cells a..b) and space to lay windows out by: see WIN_KEEP in upper.py"""
    k = U.WIN_KEEP.get(spc['code']); q = spc.get('rect')
    if not k: return a, b, spc
    if q and not q[0 if k[0] == 'x' else 2] < (k[1] + k[2]) / 2 < q[1 if k[0] == 'x' else 3]: return a, b, spc      # another room of the same code (R.015 on two floors)
    if k[0] == ax: a, b = int(round((k[1] - o) / R)), int(round((k[2] - o) / R))
    return a, b, dict(spc, type=k[3])

VIEWS = dict(G=getattr(G, 'VIEWS', []), E=getattr(U, 'E_VIEWS', []), F=getattr(U, 'VIEWS', []))
BLANK = dict(G=getattr(G, 'BLANK', []), E=getattr(U, 'E_BLANK', []), F=getattr(U, 'F_BLANK', []))
def blank(Lid, x, z): return any(q[0] <= x <= q[1] and q[2] <= z <= q[3] for q in list(BLANK.get(Lid, [])) + N.BLANK.get(Lid, []))
for L in LEVELS:
    L['stairHead'] = {}
    for s_ in L['sp']:
        if s_['type'] != 'stair' or not s_.get('rect'): continue
        x0_, x1_, z0_, z1_ = s_['rect']; i_ = int(((x0_ + x1_) / 2 - X0) / R); j_ = int(((z0_ + z1_) / 2 - Z0) / R)
        for M in LEVELS:
            if M['y'] > L['y'] + 0.3 and M['lab'][j_, i_] >= 0 and M['sp'][M['lab'][j_, i_]]['type'] == 'stair':
                L['stairHead'][s_['code']] = round(M['y'] - L['y'] - 0.02, 3); break
for L in LEVELS:
    lab, wall, doorid = L['lab'], L['wall'], L['doorid']
    foot = L['foot']
    winid = np.full((NZ, NX), -1, np.int32)
    wins = []; panels = []
    solidwall = wall & (doorid < 0)
    O.windows(L, wall, doorid, winid, wins, panels, (X0, Z0, R))
    N.windows(L, wall, doorid, winid, wins, panels, (X0, Z0, R))
    for dname, (di, dj) in DIRS.items():
        nb_foot = shift(foot, di, dj, False)
        face = solidwall & ~nb_foot & ~L['circm']
        # where a face backs onto another block that rises past this floor (a party wall), glazing starts above that block
        nbTop = np.zeros((NZ, NX), np.float32)
        for M in LEVELS:
            if M is L: continue
            nbM = shift(M['foot'], di, dj, False); nbT = shift(M['topEff'], di, dj, 0.0)
            ov = np.minimum(L['topEff'], nbT) - max(L['y'], M['y'])
            nbTop = np.where(nbM & (ov > 0.5), np.maximum(nbTop, nbT), nbTop)
        # inward probe: first space label going opposite to (di, dj)
        inl = np.full((NZ, NX), -1, np.int32); depth = np.zeros((NZ, NX), np.int16)
        alive = face.copy()
        for k in range(1, 30):
            labk = shift(lab, -di * k, -dj * k, -1)
            wk = shift(solidwall, -di * k, -dj * k, False)
            hit = alive & (labk >= 0)
            inl[hit] = labk[hit]; depth[hit] = k
            alive &= ~hit & wk
        if dname in ('N', 'S'):
            for j in range(NZ):
                row = np.where(face[j], inl[j], -2)
                if not (row >= 0).any(): continue
                for (a, b, k) in runs_1d(row.tolist()):
                    a, b, spc = keep_run(L['sp'][k], a, b, 'x', X0)
                    a_m, b_m = X0 + a * R, X0 + b * R
                    length = b_m - a_m
                    zc = Z0 + j * R + (R if dname == 'N' else 0)
                    style = facade_style(L['id'], (a_m + b_m) / 2, zc)
                    if O.drawn(style) or blank(L['id'], (a_m + b_m) / 2, zc): continue
                    lay = window_layout(L, spc, length, style, dname, None)
                    if dname == 'N' and L['id'] in ('G', 'F') and b_m < 8.2 and zc > -0.5: lay = []   # east wing gable: blank
                    for (w0, w1, sill, head, kind) in lay:
                        if w1 - w0 < 0.5: continue
                        i0 = a + int(round(w0 / R)); i1 = a + int(round(w1 / R))
                        nbt = float(nbTop[j, max(a, i0):max(a + 1, min(b, i1))].max())
                        if nbt > 0:
                            if spc['y'] + head - (nbt + 0.15) < 0.6: continue
                            sill = max(sill, nbt + 0.15 - spc['y'])
                        if kind == 'panel':
                            panels.append(dict(dir=dname, plane=round(zc, 3), a0=round(a_m + w0, 3), a1=round(a_m + w1, 3), y0=round(spc['y'] + sill, 3), y1=round(spc['y'] + head, 3), level=L['id']))
                            continue
                        dpt = int(np.median(depth[j, a:b][depth[j, a:b] > 0])) if (depth[j, a:b] > 0).any() else 8
                        jj = range(j, j - dj * dpt, -dj)
                        cells = [(jx, ix) for jx in jj for ix in range(i0, i1) if 0 <= jx < NZ and solidwall[jx, ix] and winid[jx, ix] < 0]
                        if not cells: continue
                        tmin = float(min(L['topEff'][jx, ix] for (jx, ix) in cells))
                        hd = min(spc['y'] + head, tmin - (0.02 if kind in ('curtain', 'screen', 'clerestory') else 0.25))
                        if hd - (spc['y'] + sill) < 0.45: continue
                        wins.append(dict(dir=dname, plane=round(zc, 3), a0=round(X0 + i0 * R, 3), a1=round(X0 + i1 * R, 3),
                                         sill=round(spc['y'] + sill, 3), head=round(hd, 3), depth=round(dpt * R, 3),
                                         kind=kind, style=style, room=spc['code'], level=L['id']))
                        for (jx, ix) in cells: winid[jx, ix] = len(wins) - 1
        else:
            for i in range(NX):
                col = np.where(face[:, i], inl[:, i], -2)
                if not (col >= 0).any(): continue
                for (a, b, k) in runs_1d(col.tolist()):
                    a, b, spc = keep_run(L['sp'][k], a, b, 'z', Z0)
                    a_m, b_m = Z0 + a * R, Z0 + b * R
                    length = b_m - a_m
                    xc = X0 + i * R + (R if dname == 'W' else 0)
                    style = facade_style(L['id'], xc, (a_m + b_m) / 2)
                    if O.drawn(style) or blank(L['id'], xc, (a_m + b_m) / 2): continue
                    lay = window_layout(L, spc, length, style, dname, None)
                    for (w0, w1, sill, head, kind) in lay:
                        if w1 - w0 < 0.5: continue
                        j0 = a + int(round(w0 / R)); j1 = a + int(round(w1 / R))
                        nbt = float(nbTop[max(a, j0):max(a + 1, min(b, j1)), i].max())
                        if nbt > 0:
                            if spc['y'] + head - (nbt + 0.15) < 0.6: continue
                            sill = max(sill, nbt + 0.15 - spc['y'])
                        if kind == 'panel':
                            panels.append(dict(dir=dname, plane=round(xc, 3), a0=round(a_m + w0, 3), a1=round(a_m + w1, 3), y0=round(spc['y'] + sill, 3), y1=round(spc['y'] + head, 3), level=L['id']))
                            continue
                        dpt = int(np.median(depth[a:b, i][depth[a:b, i] > 0])) if (depth[a:b, i] > 0).any() else 8
                        ii = range(i, i - di * dpt, -di)
                        cells = [(jx, ix) for ix in ii for jx in range(j0, j1) if 0 <= ix < NX and solidwall[jx, ix] and winid[jx, ix] < 0]
                        if not cells: continue
                        tmin = float(min(L['topEff'][jx, ix] for (jx, ix) in cells))
                        hd = min(spc['y'] + head, tmin - (0.02 if kind in ('curtain', 'screen', 'clerestory') else 0.25))
                        if hd - (spc['y'] + sill) < 0.45: continue
                        wins.append(dict(dir=dname, plane=round(xc, 3), a0=round(Z0 + j0 * R, 3), a1=round(Z0 + j1 * R, 3),
                                         sill=round(spc['y'] + sill, 3), head=round(hd, 3), depth=round(dpt * R, 3),
                                         kind=kind, style=style, room=spc['code'], level=L['id']))
                        for (jx, ix) in cells: winid[jx, ix] = len(wins) - 1
    # glazed viewing panels in internal walls (no room: they get no blind and no radiator)
    for (x, z, w, ax, sill, head, *op) in VIEWS.get(L['id'], []):
        s = sl(x - w / 2, x + w / 2, z - 0.5, z + 0.5) if ax == 'x' else sl(x - 0.5, x + 0.5, z - w / 2, z + w / 2)
        m = np.zeros((NZ, NX), bool); m[s] = True; m &= solidwall & (winid < 0)
        jj, ii = np.nonzero(m)
        cross, along, c0, a0 = (jj, ii, Z0, X0) if ax == 'x' else (ii, jj, X0, Z0)
        wins.append({**dict(dir='N' if ax == 'x' else 'W', plane=round(c0 + (cross.max() + 1) * R, 3), a0=round(a0 + along.min() * R, 3), a1=round(a0 + (along.max() + 1) * R, 3),
                         sill=round(L['y'] + sill, 3), head=round(L['y'] + head, 3), depth=round((cross.max() + 1 - cross.min()) * R, 3),
                         kind='view', style='view', room=None, level=L['id']), **(op[0] if op else {})})
        winid[m] = len(wins) - 1
    L['winid'] = winid; L['winsOut'] = wins; L['panelsOut'] = panels

# ---------------------------------------------------------------- per-cell solid intervals
# signature id per cell: 0 none; else index into SIG list of tuple of (y0,y1)
# where a wall of the level below rises to this floor, this level's walls start at the floor
# (no overlapping band of coplanar faces at the floor line)
GROUND = -1.65        # foot of the ground floor walls: at least 0.4 m below the lowest paving
for L in LEVELS:
    base = np.zeros((NZ, NX), bool)
    for M in LEVELS:
        if M['y'] < L['y'] - 0.3:
            base |= M['wall'] & (np.abs(M['topEff'] - L['y']) < 0.01)
    L['onWall'] = base
for L in LEVELS:
    yb = GROUND if L['id'] == 'G' else L['y'] - 0.32
    wall, doorid, winid, topE = L['wall'], L['doorid'], L['winid'], L['topEff']
    ybmap = np.where(L['onWall'], L['y'], yb).astype(np.float32); L['raised'] = np.zeros((NZ, NX), bool)
    for *r_, y_ in L.get('over', []): ybmap[sl(*r_)] = y_; L['raised'][sl(*r_)] = True
    L['ybmap'] = ybmap
    curved = L['circm'] & wall
    sig = {}
    sigmap = np.zeros((NZ, NX), np.int32)
    SIG = [()]
    def sid(t):
        if t not in sig: sig[t] = len(SIG); SIG.append(t)
        return sig[t]
    jj, ii = np.nonzero(wall & ~curved)
    tops = np.round(topE[jj, ii], 3)
    for j, i, tp in zip(jj, ii, tops):
        tp = float(tp)
        yb = float(ybmap[j, i])
        d = doorid[j, i]; w = winid[j, i]
        if d >= 0:
            hd = L['doorsOut'][d].get('top', L['doorsOut'][d]['head'])
            t = ((round(hd, 3), tp),) if hd < tp - 0.05 else ()
            if w >= 0: W = L['winsOut'][w]; t = tuple(q for q in ((round(hd, 3), W['sill']), (W['head'], tp)) if q[1] > q[0] + 0.02)   # a window high above a door
            D = L['doorsOut'][d]
            if L['id'] == 'G' and D['ext'] and D['base'] < 0.3: t = ((yb, round(D['base'] - 0.3, 3)),) + t     # the wall carries on under the threshold
        elif w >= 0:
            W = L['winsOut'][w]
            parts = []
            if W['sill'] > yb + 0.02: parts.append((yb, W['sill']))
            if W['head'] < tp - 0.02: parts.append((W['head'], tp))
            t = tuple(parts)
        else:
            t = ((yb, tp),) if tp > yb + 0.01 else ()
        sigmap[j, i] = sid(t)
    L['sigmap'] = sigmap; L['SIG'] = SIG; L['yb'] = GROUND if L['id'] == 'G' else L['y'] - 0.32; L['curved'] = curved

# ---------------------------------------------------------------- faces
INT_TYPES = sorted({s['type'] for L in LEVELS for s in L['sp']})
MATS = ['ext:render', 'ext:stone', 'ext:sen', 'ext:metal', 'reveal'] + ['int:' + t for t in INT_TYPES]
MIDX = {m: k for k, m in enumerate(MATS)}

def sub_intervals(a, b):
    out = []
    for (y0, y1) in a:
        segs = [(y0, y1)]
        for (c0, c1) in b:
            nxt = []
            for (s0, s1) in segs:
                if c1 <= s0 or c0 >= s1: nxt.append((s0, s1)); continue
                if c0 > s0: nxt.append((s0, c0))
                if c1 < s1: nxt.append((c1, s1))
            segs = nxt
        out += [s for s in segs if s[1] - s[0] > 0.01]
    return tuple(out)

for L in LEVELS:
    SIG, sigmap, lab, foot = L['SIG'], L['sigmap'], L['lab'], L['foot']
    faces = []
    opening = (L['doorid'] >= 0) | (L['winid'] >= 0)
    for dname, (di, dj) in DIRS.items():
        nsig = shift(sigmap, di, dj, 0)
        nlab = shift(lab, di, dj, -1)
        nfoot = shift(foot, di, dj, False)
        nopen = shift(opening, di, dj, False)
        ntop = shift(L['topEff'], di, dj, 0.0)
        ncurv = shift(L['curved'], di, dj, False)
        # a lower block built against this wall: its facade starts on that block's roof (below it the face
        # would sit inside the lower block, on top of that block's own wall and ceiling finishes)
        lowTop = np.zeros((NZ, NX), np.float32)
        for M in LEVELS:
            if M['y'] < L['y'] - 0.3:
                lowTop = np.where(shift(M['foot'], di, dj, False), np.maximum(lowTop, shift(M['topEff'], di, dj, 0.0)), lowTop)
        # walls of the levels above on the next cell: what lies behind them is never seen
        over = [(M['y'], shift(M['foot'] & (M['lab'] < 0) & (M['doorid'] < 0) & (M['winid'] < 0), di, dj, False), shift(M['topEff'], di, dj, 0.0)) for M in LEVELS if M['y'] > L['y'] + 3]
        cand = (sigmap > 0) & (nsig != sigmap) & ~ncurv
        jj, ii = np.nonzero(cand)
        recs = {}
        for j, i in zip(jj, ii):
            a = SIG[sigmap[j, i]]; b = SIG[nsig[j, i]]
            iv = sub_intervals(a, b)
            for y_, w_, t_ in over:
                if w_[j, i] and iv and iv[-1][1] > y_ + 0.02: iv = sub_intervals(iv, ((y_, float(t_[j, i])),))
            if not iv: continue
            if nlab[j, i] >= 0:
                mat = 'int:' + L['sp'][nlab[j, i]]['type']
                nt = float(ntop[j, i])
                if L['id'] == 'G' and ROOF_TYPES[shift(L['roof'], di, dj, 0)[j, i]] == 'old55' and iv[-1][1] > 4.1:
                    nt = max(nt, O.CEIL['old55'] + 0.02); iv = iv[:-1] + ((iv[-1][0], nt),)      # the ceiling is above the top of the outer wall, under the slates
                if iv[-1][1] < nt - 0.05 and abs(iv[-1][1] - float(L['cover'][j, i])) < 0.01 and not L['sp'][nlab[j, i]]['code'].startswith('ER'):
                    iv = iv[:-1] + ((iv[-1][0], nt),)      # the room is higher than this floor and its wall goes on in the level above (kept buildings: 51-retained.js)
                lo = tuple((y0, min(y1, nt)) for (y0, y1) in iv if min(y1, nt) - y0 > 0.01)
                hi = tuple((max(y0, nt), y1) for (y0, y1) in iv if y1 - max(y0, nt) > 0.01)
                if hi:
                    x = X0 + (i + 0.5) * R; z = Z0 + (j + 0.5) * R
                    if dname in ('N', 'S'):
                        line = round(Z0 + (j + (1 if dname == 'N' else 0)) * R, 3); along = i
                    else:
                        line = round(X0 + (i + (1 if dname == 'W' else 0)) * R, 3); along = j
                    recs.setdefault((line, hi, 'ext:' + facade_style(L['id'], x, z)), []).append(along)
                iv = lo
                if not iv: continue
            elif not nfoot[j, i]:
                x = X0 + (i + 0.5) * R; z = Z0 + (j + 0.5) * R
                mat = 'ext:' + facade_style(L['id'], x, z)
                lt = float(lowTop[j, i])
                if lt > 0:
                    iv = tuple((max(y0, lt + 0.03), y1) for (y0, y1) in iv if y1 - max(y0, lt + 0.03) > 0.01)
                    if not iv: continue
            elif nopen[j, i] or opening[j, i]: mat = 'reveal'
            elif shift(L['raised'], di, dj, False)[j, i]: mat = 'int:stair'
            else:
                x = X0 + (i + 0.5) * R; z = Z0 + (j + 0.5) * R
                mat = 'ext:' + facade_style(L['id'], x, z)
            if dname in ('N', 'S'):
                line = round(Z0 + (j + (1 if dname == 'N' else 0)) * R, 3); along = i
            else:
                line = round(X0 + (i + (1 if dname == 'W' else 0)) * R, 3); along = j
            recs.setdefault((line, iv, mat), []).append(along)
        for (line, iv, mat), lst in recs.items():
            lst.sort()
            start = prev = lst[0]
            for v in lst[1:] + [None]:
                if v is not None and v == prev + 1: prev = v; continue
                a0 = (X0 if dname in ('N', 'S') else Z0) + start * R
                a1 = (X0 if dname in ('N', 'S') else Z0) + (prev + 1) * R
                faces.append([dname, line, round(a0, 3), round(a1, 3), [list(map(lambda q: round(q, 3), p)) for p in iv], MIDX[mat]])
                if v is not None: start = prev = v
    L['faces'] = faces

# ---------------------------------------------------------------- greedy rectangles
def greedy(mask):
    m = mask.copy(); out = []
    H, W = m.shape
    for j in range(H):
        row = m[j]
        if not row.any(): continue
        idx = np.flatnonzero(row)
        breaks = np.flatnonzero(np.diff(idx) > 1)
        starts = np.concatenate(([idx[0]], idx[breaks + 1])); ends = np.concatenate((idx[breaks] + 1, [idx[-1] + 1]))
        for a, b in zip(starts, ends):
            if not m[j, a:b].all():
                # parts already consumed: split into sub-runs
                sub = np.flatnonzero(m[j, a:b]) + a
                if len(sub) == 0: continue
                br = np.flatnonzero(np.diff(sub) > 1)
                ss = np.concatenate(([sub[0]], sub[br + 1])); ee = np.concatenate((sub[br] + 1, [sub[-1] + 1]))
                runs = list(zip(ss, ee))
            else:
                runs = [(a, b)]
            for (a2, b2) in runs:
                k = j + 1
                while k < H and m[k, a2:b2].all(): k += 1
                m[j:k, a2:b2] = False
                out.append((int(a2), int(b2), int(j), int(k)))
    return out
def r2m(r): return [round(X0 + r[0] * R, 3), round(X0 + r[1] * R, 3), round(Z0 + r[2] * R, 3), round(Z0 + r[3] * R, 3)]

def under_landing(j, i, y):
    x = X0 + (i + 0.5) * R; z = Z0 + (j + 0.5) * R
    return any(l[0] != 'c' and abs(l[4] - y) < 0.02 and l[0] < x < l[1] and l[2] < z < l[3] for st in U.STAIRS for l in st['landings'])
for L in LEVELS:
    SIG, sigmap = L['SIG'], L['sigmap']
    caps = []
    # top caps of each interval, soffits (bottom of upper intervals) and sills (top of lower intervals)
    keyed = {}
    jj, ii = np.nonzero(sigmap > 0)
    byY = {round(M['y'], 3): M for M in LEVELS}
    for j, i in zip(jj, ii):
        iv = SIG[sigmap[j, i]]
        for k, (y0, y1) in enumerate(iv):
            wi, di = L['winid'][j, i], L['doorid'][j, i]      # the old windows and outside doors of the kept buildings bring their own
            old = wi >= 0 and not (L['winsOut'][wi].get('pat') or 'al:').startswith('al:') or di >= 0 and L['doorsOut'][di].get('look')
            if not old and (k > 0 or y0 > float(L['ybmap'][j, i]) + 0.05): keyed.setdefault(('soffit', y0), []).append((j, i))
            kind = 'top' if k == len(iv) - 1 else 'sill'
            cv = float(L['cover'][j, i])
            if kind == 'top' and cv < 50 and abs(y1 - cv) < 0.01:
                # wall top at the floor of the level above: hidden in (or coplanar with) what sits on it
                M = byY.get(round(cv, 3))
                if M is not None:
                    kk = M['lab'][j, i]
                    if kk >= 0:
                        if M['sp'][kk]['type'] not in NOFLOOR or under_landing(j, i, cv): continue      # under a floor
                    elif M['foot'][j, i]:
                        if M['doorid'][j, i] >= 0: continue                    # under a threshold
                        wi = M['winid'][j, i]
                        if wi >= 0 and M['winsOut'][wi]['sill'] <= cv + 0.02: kind = 'sill'   # floor-level glazing: a sill, not a dark cap
                        else: continue                                         # under a wall
            keyed.setdefault((kind, y1), []).append((j, i))
    for (kind, y), cells in keyed.items():
        m = np.zeros((NZ, NX), bool)
        cj, ci = zip(*cells); m[list(cj), list(ci)] = True
        for r in greedy(m): caps.append([kind, round(y, 3)] + r2m(r))
    L['caps'] = caps
    # collision: cells solid between floor+0.15 and floor+1.75
    solid = np.zeros((NZ, NX), bool)
    for s_id, iv in enumerate(SIG):
        if not iv: continue
        lo = L['y'] + 0.15; hi = L['y'] + 1.75
        blocks = any(y0 < hi and y1 > lo for (y0, y1) in iv)
        if blocks: solid |= (sigmap == s_id)
    for k, W in enumerate(L['winsOut']):        # nobody walks through a pane
        if W['sill'] < L['y'] + 1.75 and W['head'] > L['y'] + 0.15: solid |= (L['winid'] == k)
    solid &= (L['doorid'] < 0)
    L['collLow'] = [r2m(r) for r in greedy(solid & L['low'])]; solid &= ~L['low']
    solid |= L['curved']
    L['coll'] = [r2m(r) for r in greedy(solid)]

# ---------------------------------------------------------------- floors, ceilings, flat roofs, parapets
for L in LEVELS:
    floors = []; ceils = []
    for k, s in enumerate(L['sp']):
        if s['type'] in NOFLOOR: continue
        geo = s.get('rect') or s.get('circle')
        if s.get('rect'):                       # where another room was laid over this one (a niche in its corner) the floor is that room's
            own = np.zeros((NZ, NX), bool); own[sl(*s['rect'])] = True; oth = own & (L['lab'] >= 0) & (L['lab'] != k)
            if oth.any():
                floors += [dict(room=s['code'], type=s['type'], y=round(s['y'], 3), rect=[float(v) for v in r2m(r)], circle=None) for r in greedy(own & ~oth)]; continue
        floors.append(dict(room=s['code'], type=s['type'], y=round(s['y'], 3), rect=s.get('rect'), circle=s.get('circle')))
    for d in L['doorsOut']:
        floors.append(dict(room='door', type='threshold', y=d['base'], rect=d['box']))
    for k, s in enumerate(L['sp']):
        if s['type'] in ('void', 'lift'): continue
        if s.get('rect'):
            x0, x1, z0, z1 = s['rect']; cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        else:
            cx, cz = s['circle'][0], s['circle'][1]
        i = int((cx - X0) / R); j = int((cz - Z0) / R)
        cy = None; stairAbove = False
        for M in sorted(LEVELS, key=lambda q: q['y']):
            if M['y'] <= L['y'] + 0.3: continue
            if M['foot'][j, i]:
                kk = M['lab'][j, i]
                if kk >= 0 and M['sp'][kk]['type'] == 'void':
                    cy = float(M['topEff'][j, i]) - 0.55; break
                if kk >= 0 and M['sp'][kk]['type'] == 'stair' and s['type'] == 'stair':
                    stairAbove = True; continue
                cy = M['y'] - (0.33 if M['id'] == 'E' else 0.42); break       # the old floors are thinner (survey 0141)
        if stairAbove and cy is None: cy = None
        if s['type'] == 'stair' and stairAbove: continue
        roofed = cy is None
        if cy is None:
            if s.get('rect'):
                x0, x1, z0, z1 = s['rect']
                sub = L['topEff'][sl(x0, x1, z0, z1)]
                sub = sub[sub > s['y'] + 1.5]          # ignore cells outside this level's outline
                cy = float(sub.min()) - 0.45 if sub.size else float(L['topEff'][j, i]) - 0.45
            else:
                cy = float(L['topEff'][j, i]) - 0.45
            if L['roof'][j, i] == ROOF_TYPES.index('edge'): cy += 0.14      # a thin roof
        if L['cover'][j, i] > 50 and ROOF_TYPES[L['roof'][j, i]] in O.CEIL: cy = O.CEIL[ROOF_TYPES[L['roof'][j, i]]]
        clear = CLEAR.get(L['id'], (None, None))[s['type'] in ('corridor', 'porch')]
        if clear and s['type'] not in ('stair', 'hall') and not s['code'].startswith('ER') and cy - s['y'] < 5 and not (roofed and L['id'] == 'G'):
            # not the kept buildings, the high hall and atrium, or the entrance hall under its own roof: those follow their roofs;
            # under a low sloping roof just below its underside at the outer wall
            cy = min(max(s['y'], L['y']) + clear, cy + (0.29 if roofed else 0))
        if s['code'] == 'R.133s': cy = 3.825 + CLEAR['F'][1]      # the steps go on under the ceiling of the first floor corridor
        if s['type'] == 'stair':
            cy = float(L['topEff'][j, i]) - 0.35
        cy = O.ROOM_CEIL.get(s['code'], N.CEIL.get(s['code'], cy))      # printed clear heights
        ceils.append(dict(room=s['code'], type=s['type'], y=round(cy, 3), rect=s.get('rect'), circle=s.get('circle')))
        if L['id'] == 'S' and s['type'] not in ('corridor', 'store'):      # slope: heights along z0 and z1; y is the lower one
            (za, ha), (zb, hb) = TOP_SLOPE[s['rect'][2] > -39.6]
            ceils[-1]['slope'] = [round(L['y'] + ha + (hb - ha) * (z - za) / (zb - za), 3) for z in s['rect'][2:]]; ceils[-1]['y'] = min(ceils[-1]['slope'])
    for a in ceils:                             # a cupboard inside the outline of its room: its ceiling just below the room's, not in the same plane
        for b in ceils:
            if a is b or not a['rect'] or not b['rect'] or abs(a['y'] - b['y']) > 0.004: continue
            (p0, p1, p2, p3), (q0, q1, q2, q3) = a['rect'], b['rect']; w = min(p1, q1) - max(p0, q0); d = min(p3, q3) - max(p2, q2)
            if w > 0.06 and d > 0.06 and (p1 - p0) * (p3 - p2) < (q1 - q0) * (q3 - q2): a['y'] = round(a['y'] - 0.012, 3)
    L['floors'] = floors; L['ceils'] = ceils
    # top cells: foot not covered by a higher level's foot
    covered = L['cover'] < L['top'] + 0.3      # not where the level above only juts out over a lower roof
    topcells = L['foot'] & ~covered
    roofs = []; parapets = []
    flat = topcells & np.isin(L['roof'], [ROOF_TYPES.index(t) for t in ('flat', 'edge', 'band')]) & ~L['circm']      # the round end is drawn whole (curved)
    level = np.zeros((NZ, NX), np.float32)      # flat roofs of the other levels: where one carries on at the same height there is no parapet
    for M in LEVELS:
        if M is not L: level = np.maximum(level, np.where(M['foot'] & (M['cover'] > 50) & np.isin(M['roof'], [ROOF_TYPES.index(t) for t in ('flat', 'edge', 'band')]), M['topEff'], 0))
    for tp in np.unique(np.round(L['topEff'][flat], 3)):
        m = flat & (np.abs(L['topEff'] - tp) < 0.002)
        for r in greedy(m): roofs.append([round(float(tp), 3)] + r2m(r))
    for rt in ['flat', 'edge']:
      rmask = topcells & (L['roof'] == ROOF_TYPES.index(rt)) & ~L['circm']
      for tp in np.unique(np.round(L['topEff'][rmask], 3)):
        m = rmask & (np.abs(L['topEff'] - tp) < 0.002)
        # parapet edges: neighbour outside all higher structure (not foot at this level, or lower)
        for dname, (di, dj) in DIRS.items():
            nf = shift(L['foot'], di, dj, False); nt = shift(L['topEff'], di, dj, 0.0)
            ncov = shift(covered, di, dj, False)
            edge = m & (~nf | ((nt < tp - 0.05) & ~ncov)) & ~((np.abs(shift(level, di, dj, 0.0) - tp) < 0.02) & (rt in ('flat', 'edge')))
            jj, ii = np.nonzero(edge)
            # a wall at the edge or just inside it carries the facade up to this roof; a mono-pitch neighbour closes
            # the step with its own infill
            wnear = L['wall'] | shift(L['wall'], -di, -dj, False) | shift(L['wall'], -2 * di, -2 * dj, False)
            nmono = np.isin(shift(L['roof'], di, dj, 0), [k for k, t in enumerate(ROOF_TYPES) if t.startswith('mono')])
            byline = {}
            for j, i in zip(jj, ii):
                # no wall under the edge (a room here opens onto a lower-roofed one): the upstand comes down to that roof
                drop = round(float(nt[j, i]) + 0.03, 3) if (nf[j, i] and not wnear[j, i] and not nmono[j, i]) else round(float(tp), 3)
                if dname in ('N', 'S'): byline.setdefault((round(Z0 + (j + (1 if dname == 'N' else 0)) * R, 3), drop), []).append(i)
                else: byline.setdefault((round(X0 + (i + (1 if dname == 'W' else 0)) * R, 3), drop), []).append(j)
            for (line, drop), lst in byline.items():
                lst.sort(); start = prev = lst[0]
                for v in lst[1:] + [None]:
                    if v is not None and v == prev + 1: prev = v; continue
                    base = X0 if dname in ('N', 'S') else Z0
                    parapets.append([dname, line, round(base + start * R, 3), round(base + (prev + 1) * R, 3), round(float(tp), 3), rt, drop])
                    if v is not None: start = prev = v
    special = {}
    for rt in ROOF_TYPES[2:-2]:
        m = topcells & (L['roof'] == ROOF_TYPES.index(rt))
        if m.any():
            jj, ii = np.nonzero(m)
            special[rt] = [round(X0 + ii.min() * R, 3), round(X0 + (ii.max() + 1) * R, 3), round(Z0 + jj.min() * R, 3), round(Z0 + (jj.max() + 1) * R, 3), round(float(L['topEff'][m].min()), 3)]
    L['roofs'] = roofs; L['parapets'] = parapets; L['special'] = special
    # curved walls: angular solid segments
    cw = []
    for (cx, cz, r, tp, t) in L['circ']:
        segs = []; prev = None
        for a in range(0, 360, 2):
            ang = math.radians(a + 1)
            rr = r - t / 2
            x = cx + math.cos(ang) * rr; z = cz + math.sin(ang) * rr
            i = int((x - X0) / R); j = int((z - Z0) / R)
            solid = bool(L['curved'][j, i]) and L['lab'][j, i] < 0
            if solid and prev is None: prev = a
            if not solid and prev is not None: segs.append([prev, a]); prev = None
        if prev is not None: segs.append([prev, 360])
        cw.append(dict(cx=cx, cz=cz, r0=round(r - t, 3), r1=r, y0=L['yb'] if L['id'] == 'G' else L['y'], y1=tp, segs=segs))
    L['curvedOut'] = cw

# ---------------------------------------------------------------- output
out = dict(R=R, mats=MATS, levels=[], stairs=U.STAIRS, lifts=U.LIFTS)
for L in LEVELS:
    out['levels'].append(dict(id=L['id'], y=L['y'],
        rooms=[dict(code=s['code'], name=s['name'], type=s['type'], rect=s.get('rect'), circle=s.get('circle'), y=round(s['y'], 3)) for s in L['sp']],
        faces=L['faces'], caps=L['caps'], doors=L['doorsOut'], windows=L['winsOut'], panels=L['panelsOut'], floors=L['floors'], ceils=L['ceils'],
        roofs=L['roofs'], parapets=L['parapets'], special=L['special'], coll=L['coll'], curved=L['curvedOut'], inner=[list(q) for q in INNER.get(L['id'], [])], low=LOW.get(L['id'], []), collLow=L['collLow'], over=[list(q) for q in L.get('over', [])],
        foot=[list(f) for f in L['foot_src']] if 'foot_src' in L else None))
for k, L in enumerate(LEVELS): out['levels'][k]['foot'] = [list(f) for f in L['footIn']]
js = json.dumps(out, separators=(',', ':'))
open(OUT, 'w').write(js)
print('json bytes', len(js))
for L in LEVELS:
    print(L['id'], 'faces', len(L['faces']), 'caps', len(L['caps']), 'doors', len(L['doorsOut']), 'windows', len(L['winsOut']),
          'floors', len(L['floors']), 'ceils', len(L['ceils']), 'roofs', len(L['roofs']), 'parapets', len(L['parapets']), 'coll', len(L['coll']), 'special', list(L['special']))

# ---------------------------------------------------------------- debug images
if DBG:
    from PIL import Image
    for L in LEVELS:
        img = np.full((NZ, NX, 3), 255, np.uint8)
        img[L['foot']] = (235, 235, 225)
        img[L['lab'] >= 0] = (250, 250, 250)
        img[L['wall']] = (60, 60, 60)
        img[L['doorid'] >= 0] = (255, 150, 0)
        img[L['winid'] >= 0] = (40, 140, 255)
        img[L['curved']] = (150, 60, 160)
        Image.fromarray(img[::-1]).resize((NX // 2, NZ // 2), Image.NEAREST).save(f'{DBG}/dbg_{L["id"]}.png')

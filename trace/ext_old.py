# Outside openings, roof levels and ceilings of the buildings that are kept: the 1955 school house (with its north
# corridor, west wing and visitor toilets) and the two-storey special needs wing.
#
# Read off the survey elevations (0110, 0141) and the "proposed works" elevations (2400-2402). Every opening is given
# by its place ALONG the facade (model x or z, metres) and by the heights of its sill and head (model y = level - 28.2).
# The plane and the thickness of the wall are looked up in the traced plan, inside `band`, so the walls can be
# re-traced without touching this file. gen.py prints a line for every opening it cannot place.
import numpy as np

def drawn(style):               # are the windows of this piece of facade given here (or left out on purpose)?
    return style in ('sen', 'stone')
def retained(lv, x, z):         # outside doors here replace those of gf.py
    return lv == 'G' and (x > 36.9 and z > -7.3 or x > 74.0 and z < -7.05)
def stone(x, z):                # the west wing's stone walls run on south of the main range; towards the courtyard the new link takes over at z -8.4 (2402)
    return 72.5 < x < 83.0 and z > (-8.41 if x < 77 else -8.78)

# ---------------------------------------------------------------- levels
# roof levels by roof type and place: (level, roof type, x0, x1, z0, z1 of the part's centre, new level)
TOPS = [
    ('G', 'old55', 30, 80, -8, 6, 4.2),           # both slated ranges have their eaves at one height
    ('G', 'flat', 44, 73.5, 0.5, 4, 3.4),         # north corridor
    ('G', 'flat', 72, 85, 2, 8, 3.4),             # visitor toilets and porch
    ('G', 'flat', 72, 84, -6, 2, 3.62),           # west wing
    ('G', 'flat', 74, 82, -12, -7, 3.62),         # link between the west wing and the special needs wing
    ('E', 'sen', 71, 87, -47, -11, 5.6),          # special needs wing: eaves board y 5.16-5.5, ridge 7.9
]
# the west wing's roof is higher south of this line: (level, roof type, x0, x1, z0, z1 of the centre, line z, level north of it)
STEP = [('G', 'flat', 72, 84, -6, 2, -1.0, 3.4)]
def tops(lv, foot):
    out = []
    for f in foot:
        x0, x1, z0, z1, tp, rt = f
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        for (l, r, a0, a1, b0, b1, y) in TOPS:
            if l == lv and r == rt and a0 < cx < a1 and b0 < cz < b1: tp = y
        for (l, r, a0, a1, b0, b1, zs, y) in STEP:
            if l == lv and r == rt and a0 < cx < a1 and b0 < cz < b1 and z0 < zs < z1:
                out.append((x0, x1, zs, z1, y, rt)); z1 = zs
        out.append((x0, x1, z0, z1, tp, rt))
    return out
# rooms under the slates: 3.6 m high on the survey (ceiling at 32.60 m OD), a little above the window heads; corridor, porch and
# toilets under the flat roofs: 2.4 m (ceiling at 31.36), one level through to the west wing
CEIL = {'old55': 4.40, 'sen': 5.53}
ROOM_CEIL = {c: 3.17 for c in ('ER.002', 'ER.002b', 'ER.002d', 'ER.001', 'ER.015', 'ER.016', 'ER.017', 'ER.018', 'ER.019')}

# ---------------------------------------------------------------- openings
# glazing patterns: panes across, rows of panes in the upper sash, rows in the lower sash
SASH2 = 'sash32'                # 3 x 2 panes over 3 x 2
SASH3 = 'sash33'                # 3 x 3 panes over 3 x 3
SASH4 = 'sash42'                # 4 x 2 panes over 4 x 2
CLERE = 'clere'                 # one frame with a centre mullion
WINDOWS, DOORS, PANELS = [], [], []
def win(lv, dir, band, a0, a1, sill, head, n, m, pat, **kw):
    WINDOWS.append(dict(lv=lv, dir=dir, band=band, a0=a0, a1=a1, sill=sill, head=head, n=n, m=m, pat=pat, **kw))
def door(lv, dir, band, a0, a1, base, head, kind='ext2', **kw):
    DOORS.append(dict(lv=lv, dir=dir, band=band, a0=a0, a1=a1, base=base, head=head, kind=kind, **kw))
def casement(lv, dir, band, a0, a1, sill, head, code, ws=None, kind='sen', **kw):
    """new casement windows of the special needs wing: one letter per light, from the low coordinate up (CASE in
    51-retained.js: where its transom is and which panes open); ws = widths of the lights if they differ"""
    win(lv, dir, band, a0, a1, sill, head, len(code), 0, 'sen:' + code, ws=ws, kind=kind, **kw)
def panel(lv, dir, band, a0, a1, y0, y1, mat, **kw):
    PANELS.append(dict(lv=lv, dir=dir, band=band, a0=a0, a1=a1, y0=y0, y1=y1, mat=mat, **kw))
def group(lv, dir, band, a0, a1, sill, head, n, m, pat, doors=(), **kw):
    """n lights of equal width between stone mullions m wide; `doors` = (first light, last light, base, door head, kind):
    under those lights the wall is open to the floor and the lights carry on above the door as a fanlight"""
    w = (a1 - a0 - (n - 1) * m) / n
    at = lambda k: a0 + k * (w + m)
    k = 0
    for (d0, d1, base, dh, kind) in sorted(doors):
        if d0 > k: win(lv, dir, band, at(k), at(d0 - 1) + w, sill, head, d0 - k, m, pat, **kw)
        door(lv, dir, band, at(d0), at(d1) + w, base, dh, kind, top=head, over=[d1 - d0 + 1, pat], look='sash')
        k = d1 + 1
    if k < n: win(lv, dir, band, at(k), a1, sill, head, n - k, m, pat, **kw)

MULL = 0.23                     # dressed stone mullion between two lights
# --- north, corridor: double door and three pairs
B = (2.6, 4.3)
door('G', 'N', B, 49.08, 51.12, None, 2.85, 'ext2', look='white')
for a in (54.85, 60.6, 66.38): win('G', 'N', B, a, a + 2.05, 1.49, 2.88, 2, 0.21, SASH2)
# --- north, clerestory over the corridor roof
for k in range(9):
    c = 46.94 + 3.357 * k
    win('G', 'N', (0.3, 1.8), c - 0.49, c + 0.49, 3.47, 4.12, 1, 0, CLERE, over=True)
# --- north, visitor toilets
win('G', 'N', (5.6, 7.6), 77.0, 81.42, 1.58, 2.86, 5, MULL, SASH2)
# --- north, staff entrance in the porch: door leaf with a glazed side panel
door('G', 'N', (5.6, 7.6), 73.25, 75.05, None, 2.78, 'ext', look='porch', side=[0.62, 0.0])
# --- south
B = (-7.7, -5.9)
door('G', 'S', B, 45.6, 47.4, None, 2.32, 'ext2', top=3.18, over=[2, 'fan33'], look='plant')
group('G', 'S', B, 49.9, 56.0, 1.96, 4.1, 5, MULL, SASH3, [(2, 2, None, 2.92, 'ext')])
group('G', 'S', B, 58.6, 63.3, 1.96, 4.1, 4, MULL, SASH3)
group('G', 'S', B, 66.25, 73.45, 1.96, 4.1, 6, MULL, SASH3, [(2, 3, None, 2.92, 'ext2')])
# --- east, cross wing
B = (36.6, 38.4)
door('G', 'E', B, -5.76, -4.03, None, 2.78, 'ext2', look='white')
group('G', 'E', B, -2.13, 2.57, 1.96, 4.1, 4, MULL, SASH3)
# --- west, visitor toilets and west wing
group('G', 'W', (83.2, 84.8), 2.33, 5.94, 1.62, 2.79, 4, MULL, SASH2, jamb=0.35)
B = (81.0, 83.0)
win('G', 'W', B, -0.26, 0.61, 1.19, 2.84, 1, 0, SASH2)
group('G', 'W', B, -6.54, -1.28, 1.52, 2.71, 6, MULL, SASH2)

# =============== special needs wing (1995/2013), works drawing 2402; z from its north corner at -11.4 ===============
WB, EB, SB, NB = (84.9, 86.6), (73.9, 75.2), (-46.6, -45.2), (-12.2, -10.8)
# --- west: three groups over fibre cement panels, the first two with a door to the play area
casement('E', 'W', WB, -18.28, -12.52, 3.70, 5.12, 'abbba')
panel('G', 'W', WB, -18.28, -12.52, 2.29, 3.66, 'fibre')
casement('G', 'W', WB, -17.08, -12.52, 0.80, 2.28, 'bbba')
door('G', 'W', WB, -18.28, -17.08, None, 2.28, 'ext', look='sen')
casement('E', 'W', WB, -25.48, -20.82, 3.70, 5.12, 'abba')
panel('G', 'W', WB, -25.26, -20.82, 2.29, 3.66, 'fibre')
door('G', 'W', WB, -21.83, -20.82, None, 2.28, 'ext', look='sen', hi=1)
casement('G', 'W', WB, -25.26, -21.83, 0.80, 2.28, 'abb')
casement('E', 'W', WB, -30.31, -26.79, 3.70, 5.12, 'bba')
panel('G', 'W', WB, -30.31, -26.97, 2.25, 3.66, 'fibre')
casement('G', 'W', WB, -30.31, -27.01, 1.69, 2.24, 'hhhh', kind='high')
casement('E', 'W', WB, -33.13, -31.49, 3.70, 4.97, 'kk')
door('E', 'W', WB, -35.82, -34.78, None, 4.93, 'ext', look='sen')          # to the outside stair
door('G', 'W', WB, -35.84, -34.92, None, 1.95, 'ext', look='senplant')
# --- south: two groups of four lights, panels between the floors (x for a west face at 85.6)
for a in (72.87, 79.54):
    casement('G', 'S', SB, a, a + 4.56, 0.69, 2.38, 'fggf', xW=85.6)
    panel('G', 'S', SB, a, a + 4.56, 2.38, 3.32, 'fibre', xW=85.6)
    casement('E', 'S', SB, a, a + 4.56, 3.32, 5.0, 'fggf', xW=85.6)
# --- east (courtyard)
casement('E', 'E', EB, -24.62, -20.42, 3.71, 5.12, 'cddc')
panel('E', 'E', EB, -20.42, -17.43, 3.71, 5.12, 'fibre')
casement('E', 'E', EB, -17.43, -13.25, 3.71, 5.12, 'cddc')
casement('G', 'E', EB, -21.93, -19.36, 0.76, 2.28, 'cde', [1.09, 1.03, 0.45])
panel('G', 'E', EB, -19.36, -18.41, 0.74, 2.28, 'fibre')
casement('G', 'E', EB, -18.41, -15.81, 0.76, 2.28, 'edc', [0.45, 1.07, 1.08])
# court doors: a wide and a narrow leaf, each with two rails and a solid panel at the foot (rail=2), glazed panels beside them and one strip above
door('G', 'E', EB, -25.46, -22.81, None, 2.05, 'ext2', look='sen', top=2.28, over=[1, 'strip'], side=[0.32, 0.32], rail=2, split=0.59)
door('G', 'E', EB, -14.92, -12.27, 0.42, 2.28, 'ext2', look='sen', side=[0.32, 0.32], rail=2, split=0.4)      # beside the upper ramp: its sill lies with the ramp, the head stays
panel('G', 'E', EB, -29.92, -27.55, 0.36, 5.1, 'fibre')                    # the old hall window, closed as a fire break ...
casement('G', 'E', EB, -27.55, -26.36, 0.36, 2.22, 'p', kind='screen')     # ... but for one light
panel('G', 'E', EB, -27.55, -26.36, 2.22, 2.94, 'spandrel')
casement('E', 'E', EB, -27.55, -26.36, 2.94, 5.1, 'q', kind='screen')
# --- north: one window on the ground floor; the door above it is built up
casement('G', 'N', NB, 83.5, 84.55, 1.0, 2.6, 'a', xW=85.6)
# --- link to the school house (new)
door('G', 'E', EB, -11.11, -8.86, None, 2.71, 'ext2', look='sen')
door('G', 'W', (79.4, 81.0), -10.85, -9.04, None, 2.71, 'ext2', look='sen', split=0.38)
win('G', 'E', (72.4, 75.4), -8.12, -6.96, 1.47, 2.61, 1, 0, SASH4)         # small window in the stone just north of it

# ---------------------------------------------------------------- placing them on the traced plan
DI = {'N': (0, 1), 'S': (0, -1), 'W': (1, 0), 'E': (-1, 0)}
def _locate(L, wall, grid, dir, band, a0, a1, over=None):
    """(cells along the wall, index of the outer cell, thickness in cells, room index) of a stretch of facade"""
    X0, Z0, R = grid; NZ, NX = wall.shape; foot, lab = L['foot'], L['lab']
    ns = dir in 'NS'; di, dj = DI[dir]; s = di + dj
    A0, B0, NA, NB = (X0, Z0, NX, NZ) if ns else (Z0, X0, NZ, NX)
    i0, i1 = int(round((a0 - A0) / R)), int(round((a1 - A0) / R))
    b0, b1 = int(round((band[0] - B0) / R)), int(round((band[1] - B0) / R))
    get = (lambda M, a, b: M[b, a]) if ns else (lambda M, a, b: M[a, b])
    lines, depths, rooms, behind = [], [], [], []
    for a in range(max(0, i0), min(NA, i1)):
        rng = range(min(NB - 2, b1), max(1, b0), -1) if s > 0 else range(max(1, b0), min(NB - 2, b1))
        for b in rng:
            if not get(wall, a, b): continue
            if over is None: outside = not get(foot, a, b + s)
            else: outside = get(lab, a, b + s) >= 0 and get(L['topEff'], a, b + 2 * s) < over + 0.02
            if outside: lines.append((a, b)); break
    if not lines: return None
    vals, cnt = np.unique([b for _, b in lines], return_counts=True)
    line = int(vals[cnt.argmax()])
    for a, b in lines:
        if b != line: continue
        for k in range(1, 32):
            if get(lab, a, line - s * k) >= 0:
                depths.append(k); rooms.append(int(get(lab, a, line - s * k)))
                if behind and behind[-1][0] == rooms[-1] and a - behind[-1][2] < 2: behind[-1][2] = a
                else: behind.append([rooms[-1], a, a])
                break
            if not get(wall, a, line - s * k): break
    if not depths: return None
    d = int(np.median(depths)); r = max(set(rooms), key=rooms.count)
    return i0, i1, line, d, r, s, behind

def _fit(L, grid, W):
    """a group that would run round the corner of the traced wall is narrowed until a jamb is left there"""
    m = (W['a0'] + W['a1']) / 2; q = _locate(L, L['wall'], grid, W['dir'], W['band'], m - 0.2, m + 0.2)
    if q is None: return W['a0'], W['a1']
    X0, Z0, R = grid; ns = W['dir'] in 'NS'; A0 = X0 if ns else Z0; row = L['foot'][q[2], :] if ns else L['foot'][:, q[2]]; lo = hi = q[0]
    while lo > 0 and row[lo - 1]: lo -= 1
    while hi < len(row) - 1 and row[hi + 1]: hi += 1
    return max(W['a0'], A0 + lo * R + W['jamb']), min(W['a1'], A0 + (hi + 1) * R - W['jamb'])
def _west(L, grid, W):
    """some facades are measured from the west corner: how far the traced corner is from the one assumed (xW)"""
    if 'xW' not in W: return 0.0
    X0, Z0, R = grid; j = int(round((sum(W['band']) / 2 - Z0) / R)); s = 1 if W['dir'] == 'S' else -1
    ii = np.nonzero(L['foot'][j + 12 * s])[0]
    return X0 + (ii.max() + 1) * R - W['xW']

def doors(L, wall, grid):
    X0, Z0, R = grid; out = []
    for D in DOORS:
        if D['lv'] != L['id']: continue
        q = _locate(L, wall, grid, D['dir'], D['band'], D['a0'], D['a1'])
        if q is None: print('NO WALL for door', D); continue
        i0, i1, line, d, r, s, _ = q; ns = D['dir'] in 'NS'
        c = (Z0 if ns else X0) + (line + 0.5 - s * (d - 1) / 2) * R; a = (D['a0'] + D['a1']) / 2; w = D['a1'] - D['a0']
        xt = {k: D[k] for k in ('head', 'top', 'over', 'look', 'side', 'rail', 'hi', 'split') if k in D}
        xt['thick'] = d * R
        fl = L['sp'][r]['y'] if D['base'] is None else D['base']
        if D['base'] is None: xt['head'] = max(xt['head'], round(fl + 2.05, 3))       # a floor the plan has higher than the survey must not cut the leaf short
        out.append((a if ns else c, c if ns else a, w, 'x' if ns else 'z', D['kind'], D['base'], xt))
    return out

def windows(L, wall, doorid, winid, wins, panels, grid):
    X0, Z0, R = grid; solidwall = wall & (doorid < 0)
    heads = np.array([d['head'] for d in L['doorsOut']] + [99.0])       # by door number; -1 (no door) reads the last one
    for W in WINDOWS:
        if W['lv'] != L['id']: continue
        W = dict(W); sh = _west(L, grid, W); W['a0'] += sh; W['a1'] += sh
        if 'jamb' in W: W['a0'], W['a1'] = _fit(L, grid, W)
        free = wall & ((doorid < 0) | (heads[doorid] < W['sill'] - 0.1)) if W.get('over') else solidwall   # high windows may stand over a room's door
        q = _locate(L, free, grid, W['dir'], W['band'], W['a0'], W['a1'], W['sill'] if W.get('over') else None)
        if q is None: print('NO WALL for window', W); continue
        i0, i1, line, d, r, s, behind = q; ns = W['dir'] in 'NS'
        cells = [((b, a) if ns else (a, b)) for b in range(line, line - s * d, -s) for a in range(i0, i1)]
        cells = [c for c in cells if free[c] and winid[c] < 0]
        A0, B0 = (X0, Z0) if ns else (Z0, X0)
        a0, a1 = A0 + i0 * R, A0 + i1 * R; n, m = W['n'], W['m']; ws = W.get('ws') or [1] * n; f = (a1 - a0 - (n - 1) * m) / sum(ws)
        at = [a0 + sum(ws[:k]) * f + k * m for k in range(n)]; lights = [[round(at[k], 3), round(at[k] + ws[k] * f, 3)] for k in range(n)]
        room = L['sp'][r]['code']
        wins.append(dict(dir=W['dir'], plane=round(B0 + (line + (1 if s > 0 else 0)) * R, 3), a0=round(a0, 3), a1=round(a1, 3),
                         sill=W['sill'], head=W['head'], depth=round(d * R, 3), kind=W.get('kind') or ('clerestory' if W['pat'] == CLERE else 'old'),
                         style='sen' if L['id'] == 'E' or W['pat'].startswith('sen') else 'stone', room=room, level=L['id'],
                         pat=W['pat'], lights=lights, m=m))
        if len(behind) > 1: wins[-1]['segs'] = [[L['sp'][q_]['code'], round(A0 + a_ * R, 3), round(A0 + (b_ + 1) * R, 3)] for q_, a_, b_ in behind]
        for c in cells: winid[c] = len(wins) - 1
    for P in PANELS:
        if P['lv'] != L['id']: continue
        P = dict(P); sh = _west(L, grid, P); P['a0'] += sh; P['a1'] += sh
        q = _locate(L, wall, grid, P['dir'], P['band'], P['a0'], P['a1'])
        if q is None: print('NO WALL for panel', P); continue
        i0, i1, line, d, r, s, _ = q; ns = P['dir'] in 'NS'; A0, B0 = (X0, Z0) if ns else (Z0, X0)
        panels.append(dict(dir=P['dir'], plane=round(B0 + (line + (1 if s > 0 else 0)) * R, 3), a0=round(A0 + i0 * R, 3), a1=round(A0 + i1 * R, 3),
                           y0=P['y0'], y1=P['y1'], level=L['id'], mat=P['mat']))

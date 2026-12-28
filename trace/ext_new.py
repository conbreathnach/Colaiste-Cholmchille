# NEW BUILDING: openings and clear heights read from the elevations and sections (sheets 2100 to 2102), as ext_old.py does for the
# kept buildings. Metres above the ground floor level (28.200 m). band: strip in which the outer face of the wall is looked for;
# over: the wall rises out of a lower roof of the same building
from ext_old import _locate

def _row(lv, d, band, sill, head, kind, stretches, over=False):
    return [dict(lv=lv, dir=d, band=band, a0=a, a1=b, sill=sill, head=head, kind=kind, over=over) for a, b in stretches]

def _win(lv, d, band, a0, a1, code, mu=None, sill=0.875, head=3.10):
    """window of the aluminium system, one letter per light from the low coordinate up: c casement under a top-hung vent, v fixed
    light over a bottom-hung vent, f fixed, o opening light, n narrow light with a transom (second floor: a vent over it), p grey panel, e door leaf, d terrace door (ribbonWindow in src/52-newbuild.js).
    mu: mullions, otherwise all lights are equally wide; sill and head above the floor"""
    y = {'G': 0.0, 'F': 3.825, 'S': 7.65}[lv]; n = len(code)
    es = [a0, *(mu or [round(a0 + (a1 - a0) * k / n, 3) for k in range(1, n)]), a1]
    return [dict(lv=lv, dir=d, band=band, a0=a0, a1=a1, sill=round(y + sill, 3), head=round(y + head, 3), kind='group', over=False,
                 x=dict(pat='al:' + code, mu=[[m] for m in es[1:-1]], lights=[list(q) for c, *q in zip(code, es, es[1:]) if c != 'p']))]

BAR = 0.03          # half the width of a mullion
def _screen(lv, d, band, a0, a1, y0, y1, mu=(), tr=(), holes=(), grey=(), post='', joint='', over=False, vents=()):
    """glazed screen of the aluminium system. mu: mullions, tr: transoms, each a position (over the whole screen) or
    (position, from, to); holes: doors standing in it (from, to, head); grey: opaque panels (from, to, foot, top[, material]);
    post: glazed corner at the low end ('0') or the high end ('1'); joint: carries on below ('b') or above ('t') without a rail;
    over: it stands above a door opening of the same wall; vents: opening lights and folding leaves (from, to, foot, top[, width of the frame])"""
    M = [list(q) if isinstance(q, tuple) else [q, y0, y1] for q in mu]
    for h in holes:         # a mullion stands on each side of a door, outside its opening
        for e, s in ((h[0], -1), (h[1], 1)):
            if abs(e - a0) < 0.03 or abs(e - a1) < 0.03: continue
            near = [q for q in M if abs(q[0] - e) < 0.12]
            if near: near[0][0] = round(e + s * BAR, 3)
            else: M.append([round(e + s * BAR, 3), y0, h[2] + 0.03])
    T = [list(q) if isinstance(q, tuple) else [q, a0, a1] for q in tr]
    return [dict(lv=lv, dir=d, band=band, a0=a0, a1=a1, sill=y0, head=y1, kind='curtain', over=over, door=over,
                 x=dict(pat='al:screen', mu=M, tr=T, holes=[list(h) for h in holes], grey=[list(q) for q in grey], post=post, joint=joint, **({'vents': [list(q) for q in vents]} if vents else {})))]

_S1, _S2, _LG = (-48.3, -47.4), (-49.9, -49.0), -1.125        # planes of the south side, floor of the lower entrances
_E1 = (-0.9, 0.3)        # east face
_S3, _N3 = (-46.8, -46.0), (-30.5, -29.7)        # second floor
_N1, _M5, _M6 = (-29.4, -28.4), [49.30, 50.50, 51.04, 51.39, 51.90, 53.09], [61.05, 62.32, 62.90, 63.14, 63.70, 64.93]       # courtyard face and the mullions of its long windows
WINDOWS = (
    # clerestory of the hall: four groups on each side, between the brackets of the roof beams
    _row('F', 'N', (-13.6, -12.4), 8.30, 9.60, 'clerestory', [(13.30, 19.57), (19.83, 26.10), (26.37, 32.63), (32.92, 39.25)]) +
    _row('F', 'S', (-29.6, -28.7), 8.30, 9.60, 'clerestory', [(13.30, 18.20), (18.50, 26.05), (26.35, 33.95), (34.25, 39.25)], True) +
    _row('F', 'W', (39.0, 39.9), 8.30, 9.60, 'clerestory', [(-28.90, -25.23), (-25.00, -21.23), (-21.00, -17.21), (-16.97, -13.30)], True) +
    _row('F', 'E', (12.8, 13.5), 8.30, 9.60, 'clerestory', [(-28.90, -25.23), (-25.00, -21.23), (-21.00, -17.21), (-16.97, -13.30)], True) +
    # atrium: glass up to the ceiling, white band above it; the wall next to the music room is solid
    _screen('G', 'W', (47.0, 48.0), -26.40, -14.00, 0.0, 3.825, mu=[-23.80, -19.74, -15.56], tr=[2.36],
            holes=[(-26.25, -23.80, 2.33), (-18.00, -15.55, 2.33)], post='1', joint='t') +
    _screen('F', 'W', (47.0, 48.0), -26.40, -14.00, 3.825, 6.27, mu=[-23.77, -19.74, -15.52], tr=[4.30], post='1', joint='b') +
    _screen('G', 'N', (-14.6, -13.7), 45.25, 47.60, 0.0, 3.825, tr=[2.36], post='1', joint='t') +
    _screen('F', 'N', (-14.6, -13.7), 45.25, 47.60, 3.825, 6.27, tr=[4.30], post='1', joint='b') +
    # end of the corridor and fire stairs 1 at the front: glass from floor to roof, grey panels at the floor edges
    _screen('G', 'N', (-5.2, -3.9), 8.25, 10.35, 0.0, 3.825, tr=[2.40, 3.13], holes=[(8.25, 10.35, 2.37)], grey=[(8.25, 10.35, 3.13, 3.825)]) +
    _screen('F', 'N', (-5.2, -3.9), 8.25, 10.35, 3.825, 7.12, tr=[6.50], grey=[(8.25, 10.35, 6.50, 7.12)], joint='b') +
    _screen('G', 'N', (-5.2, -3.9), 10.65, 14.75, 0.0, 3.825, mu=[11.90, 13.22], tr=[(2.40, 11.90, 14.75), 3.13], post='1') +
    _screen('F', 'N', (-5.2, -3.9), 10.65, 14.75, 3.825, 7.12, mu=[11.90, 13.22], tr=[6.50], post='1', joint='b') +
    # its side to the plaza (plan; no elevation shows it: divided like the front), with the way out of the stairs
    _screen('G', 'W', (14.0, 15.2), -12.75, -4.20, 0.0, 3.825, mu=[-10.55, -9.30, -8.05, -6.80, -5.55], tr=[2.40, 3.13],
            holes=[(-12.65, -10.55, 2.37)], grey=[(-12.75, -10.52, 3.13, 3.825)], post='1') +
    _screen('F', 'W', (14.0, 15.2), -12.75, -4.20, 3.825, 7.12, mu=[-11.63, -10.52, -9.30, -8.05, -6.80, -5.55], tr=[6.50],
            grey=[(-12.75, -10.52, 6.50, 7.12)], post='1', joint='b') +
    # entrance hall: widths from the plan (sheet fp-2), heights from the elevations F-F and B-B
    _screen('G', 'E', (38.5, 39.6), -12.85, -9.50, 0.0, 4.20, mu=[(-11.15, 2.36, 4.20)], tr=[2.36], holes=[(-12.25, -10.05, 2.33)]) +
    _screen('G', 'W', (44.6, 45.6), -12.05, -9.50, 0.0, 4.20, mu=[(-11.05, 2.36, 4.20)], tr=[2.36], holes=[(-12.05, -10.05, 2.33)]) +
    # ---- south side (D-D). Three-storey wing: fire stairs 3 with a glazed bay from the door to the first floor ceiling, brown panels at
    # the edges of its half landings
    _screen('G', 'S', _S1, 67.80, 70.05, _LG, 3.825, mu=[(68.95, 1.23, 3.825)], tr=[1.23, 1.56, 1.80, 3.03], holes=[(67.80, 70.05, 1.20)],
            grey=[(67.80, 70.05, 1.56, 1.80, 'x:fibre')], joint='t') +
    _screen('F', 'S', _S1, 67.80, 70.05, 3.825, 6.90, mu=[68.95], tr=[4.70, 5.44, 5.72], grey=[(67.80, 70.05, 5.44, 5.72, 'x:fibre')], joint='b') +
    _win('F', 'S', _S1, 59.98, 66.03, 'cvvvc') + _win('F', 'S', _S1, 52.14, 58.16, 'cvvvc') + _win('F', 'S', _S1, 47.88, 50.34, 'vc') +
    _win('G', 'S', _S1, 59.98, 66.03, 'cvvvc') + _win('G', 'S', _S1, 55.72, 58.16, 'vc') + _win('G', 'S', _S1, 52.14, 54.59, 'cv') +
    # atrium stairs: glass over the porch
    _screen('G', 'S', _S1, 40.65, 43.95, 1.80, 3.825, mu=[41.59, 43.03], tr=[3.00], joint='t', over=True) +
    _screen('F', 'S', _S1, 40.65, 43.95, 3.825, 6.90, mu=[41.59, 43.03], tr=[4.67, 5.40, 5.67], grey=[(40.65, 43.95, 5.40, 5.67, 'x:fibre')], joint='b') +
    # south wing
    _win('F', 'S', _S2, 35.54, 37.98, 'vc') + _win('F', 'S', _S2, 27.17, 33.21, 'cvvvc') + _win('F', 'S', _S2, 19.29, 25.33, 'cvvvc') + _win('F', 'S', _S2, 15.02, 17.46, 'vc') +
    _win('G', 'S', _S2, 27.17, 33.21, 'cvvvc') + _win('G', 'S', _S2, 19.29, 25.33, 'cvvvc') + _win('G', 'S', _S2, 15.02, 17.46, 'vc') +
    # south end of the corridor: door with a fanlight, brown panel at the floor edge, glass above
    _screen('G', 'S', (-47.6, -46.9), 8.20, 10.05, 0.0, 3.825, tr=[2.40, 3.08], holes=[(8.20, 10.05, 2.37)], grey=[(8.20, 10.05, 3.08, 3.825, 'x:fibre')], joint='t') +
    _screen('F', 'S', (-47.6, -46.9), 8.20, 10.05, 3.825, 6.97, mu=[9.15], tr=[3.92, 6.25], grey=[(8.20, 10.05, 3.825, 3.92, 'x:fibre')], joint='b') +
    # east wing
    _win('G', 'S', _S1, 3.81, 7.04, 'fo', [5.83], 1.12, 2.37) + _win('F', 'S', _S1, 3.81, 7.04, 'fo', [5.83], 1.215, 2.425) +
    # ---- courtyard face of the three-storey wing (B-B): a grey panel in the long windows hides the column behind them
    _win('F', 'N', _N1, 48.14, 54.32, 'cvnpnvc', _M5) + _win('F', 'N', _N1, 55.91, 58.27, 'cv') + _win('F', 'N', _N1, 59.86, 66.16, 'cvnpnvc', _M6) +
    _win('G', 'N', _N1, 55.91, 58.27, 'cv') +
    # music room: folding doors of five leaves, the outer ones to walk through
    _screen('G', 'N', _N1, 48.14, 54.32, 0.0, 3.10, mu=[49.34, 50.59, 51.84, 53.09], tr=[(0.91, 49.34, 53.09)], holes=[(48.14, 49.31, 3.04), (53.12, 54.32, 3.04)],
            vents=[(49.37, 50.56, 0.02, 3.04, 0.09), (50.62, 51.81, 0.02, 3.04, 0.09), (51.87, 53.06, 0.02, 3.04, 0.09)]) +
    # classroom beside it: the window reaches the ground, with grey panels up to the sill height of the others
    _screen('G', 'N', _N1, 59.86, 66.16, 0.0, 3.10, mu=_M6, tr=[0.91, (2.42, 59.86, 61.05), (1.575, 61.05, 62.90), (1.575, 63.14, 64.93), (2.42, 64.93, 66.16)],
            grey=[(59.86, 66.16, 0.0, 0.91), (62.90, 63.14, 0.91, 3.10)],
            vents=[(59.92, 61.02, 0.94, 2.39), (59.92, 61.02, 2.45, 3.04), (61.08, 62.29, 0.94, 1.545), (63.73, 64.90, 0.94, 1.545), (64.96, 66.10, 0.94, 2.39), (64.96, 66.10, 2.45, 3.04)]) +
    # ---- east side (G-G): long windows in both storeys, three double doors of the workshops with a fanlight
    [w for a, b in ((-46.63, -40.54), (-38.69, -32.61), (-30.79, -24.70), (-22.84, -16.76), (-14.93, -8.84), (-7.01, -0.93)) for w in _win('F', 'E', _E1, a, b, 'cvvvc')] +
    [w for a, b in ((-46.63, -40.54), (-38.69, -32.61), (-7.01, -0.93)) for w in _win('G', 'E', _E1, a, b, 'cvvvc')] +
    _win('G', 'E', _E1, -22.84, -20.40, 'cv') + _win('G', 'E', _E1, -19.26, -16.76, 'vc') + _win('G', 'E', _E1, -12.49, -8.84, 'vvc', [-11.31, -10.07]) +
    [w for a, b in ((-30.83, -28.36), (-27.19, -24.70), (-14.93, -12.49)) for w in _screen('G', 'E', _E1, a, b, 0.0, 3.10, tr=[2.43], holes=[(a, b, 2.40)])] +
    # ---- second floor (D-D, B-B): a large pane and narrow lights with a vent between the fins; the doors to the terraces start at the
    # height of the terrace. South side: blank wall before both staircases
    [w for d, band, a, b, code, mu in (
        ('S', _S3, 48.60, 51.09, 'fn', [50.47]), ('S', _S3, 51.38, 55.02, 'nfn', [51.98, 54.40]), ('S', _S3, 55.31, 58.93, 'nfn', [55.90, 58.31]),
        ('S', _S3, 59.24, 62.90, 'nfn', [59.86, 62.28]), ('S', _S3, 63.17, 65.66, 'nf', [63.79]),
        ('N', _N3, 45.41, 47.16, 'fn', [46.57]), ('N', _N3, 47.46, 50.36, 'nfn', [48.05, 49.73]), ('N', _N3, 52.07, 54.96, 'nfn', [52.70, 54.37]),
        ('N', _N3, 55.27, 58.18, 'nfn', [55.86, 57.55]), ('N', _N3, 59.95, 62.84, 'nfn', [60.60, 62.30]), ('N', _N3, 63.16, 64.95, 'nf', [63.77]))
     for w in _win('S', d, band, a, b, code, mu, 0.87, 3.12)] +
    [w for d, band, a, b in (('S', _S3, 47.50, 48.60), ('S', _S3, 65.66, 66.76), ('N', _N3, 44.27, 45.41), ('N', _N3, 64.95, 66.05)) for w in _win('S', d, band, a, b, 'd', None, 0.65, 3.12)] +
    _win('S', 'E', (42.8, 43.6), -40.25, -39.10, 'e', None, 0.40, 2.46) +        # end of the corridor: door to the roof of the atrium
    _screen('S', 'N', (-38.4, -37.5), 67.35, 68.60, 7.67, 10.66, tr=[9.30]) +       # fire stairs 3
    # link to the special needs wing (B-B, plans): its end to the courtyard is glass over both storeys
    _screen('G', 'N', (-34.1, -33.4), 67.40, 69.45, 0.0, 2.91, mu=[(68.425, 2.40, 2.91)], tr=[2.43], holes=[(67.40, 69.45, 2.40)], joint='t') +
    _screen('E', 'N', (-34.1, -33.4), 67.40, 69.45, 2.91, 5.0, mu=[68.425], joint='b'))

# outside doors: (level, x, z, width, axis, kind, floor, extras); top: the glass over them carries on, set: leaf behind the wall face
def _door(lv, x, z, w, ax, head, top=None, base=None, kind='ext2', **kw):
    return (lv, (x, z, w, ax, kind, base, dict(dict(head=head, set=0.16), **({'top': top} if top else {}), **kw)))
DOORS = [
    _door('G', 9.30, -4.4, 2.10, 'x', 2.37, 3.825),                                                    # corridor to the plaza
    _door('G', 14.55, -11.60, 2.10, 'z', 2.37, 3.825),                                                 # fire stairs 1
    _door('G', 20.50, -13.05, 2.25, 'x', 2.42), _door('G', 32.15, -13.05, 2.25, 'x', 2.42),            # hall
    _door('G', 39.25, -11.15, 2.20, 'z', 2.33, 4.30), _door('G', 44.95, -11.05, 2.00, 'z', 2.33, 4.30),       # entrance hall
    _door('G', 47.40, -25.025, 2.45, 'z', 2.33, 3.825), _door('G', 47.40, -16.775, 2.45, 'z', 2.33, 3.825),   # social space
    # south side, from the lower yard but for the corridor; louvre: metal leaf with louvres
    _door('G', 68.925, -47.85, 2.25, 'x', 1.20, 3.825, _LG), _door('G', 12.45, -47.75, 2.20, 'x', 1.25, None, _LG),       # fire stairs 3 and 2
    _door('G', 48.53, -47.75, 1.05, 'x', 1.20, None, _LG, 'ext', louvre=1), _door('G', 36.75, -49.4, 2.20, 'x', 1.25, None, _LG, louvre=1),       # switch room, boiler room
    _door('G', 46.25, -47.75, 1.10, 'x', 1.20, None, _LG, 'ext', hi=1),                                 # lift lobby
    _door('G', 42.275, -48.75, 2.30, 'x', 1.20, None, _LG, set=0.07, thick=0.4), ('G', (42.275, -47.78, 2.35, 'x', 'open', _LG, dict(head=1.30, thick=0.5))),       # porch of the atrium stairs
    _door('G', 9.125, -47.18, 1.85, 'x', 2.37, 3.825),                                                  # corridor to the pitch
    _door('G', 48.74, -28.97, 1.16, 'x', 3.04, kind='ext', rail=0.28), _door('G', 53.70, -28.97, 1.18, 'x', 3.04, kind='ext', hi=1, rail=0.28),       # music room, folding doors
    *[_door('G', -0.25, round((a + b) / 2, 3), round(b - a, 3), 'z', 2.40, 3.10) for a, b in ((-30.83, -28.36), (-27.19, -24.70), (-14.93, -12.51))],       # workshops, to the east
    _door('G', 68.425, -33.88, 2.05, 'x', 2.40, 2.91, split=0.58, sw=-1, thick=0.35),       # link to the courtyard
]

# what is fixed on the walls: brown cladding sheets of the hall front (note 2 on the elevation), granite and grey panels beside
# the entrance, joints in the render at the floor levels
_BAY = [round(18.365 + 1.312 * k, 3) for k in range(-2, 17)]
PANELS = [
    dict(lv='G', dir='N', plane=-12.85, a0=14.77, a1=38.93, y0=0.12, y1=3.825, mat='clad', mu=_BAY, holes=[(19.375, 21.625, 2.42), (31.025, 33.275, 2.42)]),
    dict(lv='F', dir='N', plane=-12.85, a0=14.77, a1=39.58, y0=3.825, y1=7.12, mat='clad', mu=_BAY),
    dict(lv='G', dir='W', plane=45.20, a0=-13.96, a1=-12.08, y0=-0.60, y1=4.20, mat='granite'),
    dict(lv='G', dir='W', plane=45.20, a0=-9.47, a1=-6.95, y0=-0.60, y1=4.20, mat='infill', mu=[-8.15], tr=[2.36]),
    dict(lv='G', dir='E', plane=38.95, a0=-9.47, a1=-6.95, y0=-0.60, y1=4.20, mat='infill', mu=[-8.15], tr=[2.36]),
    dict(lv='G', dir='N', plane=0.20, a0=-0.45, a1=8.10, y0=3.82, y1=3.84, mat='joint'),
    dict(lv='F', dir='N', plane=0.20, a0=-0.45, a1=8.10, y0=7.64, y1=7.66, mat='joint'),
    # south side: brown panels between the windows (note 2), downpipes of the terrace, joint at the floor level
    dict(lv='F', dir='S', plane=-48.0, a0=58.17, a1=59.97, y0=4.63, y1=6.925, mat='board'),
    dict(lv='G', dir='S', plane=-48.0, a0=58.17, a1=59.97, y0=0.805, y1=3.10, mat='board'),
    *[dict(lv='F', dir='S', plane=-48.0, a0=x - 0.055, a1=x + 0.055, y0=-1.4, y1=8.40, mat='pipe') for x in (66.95, 59.07, 51.25)],
    *[dict(lv='F', dir='S', plane=z, a0=a, a1=b, y0=3.82, y1=3.84, mat='joint') for z, a, b in
      ((-48.0, 70.05, 71.35), (-48.0, 43.95, 67.80), (-48.0, 39.80, 40.65), (-49.6, 14.05, 39.80), (-48.0, 10.05, 14.05), (-48.0, -0.45, 8.20))],
    # courtyard face: grey sheets between the windows of the two storeys, downpipes, joint
    *[dict(lv='G', dir='N', plane=-28.8, a0=a, a1=b, y0=3.10, y1=4.62, mat='clad', col='x:sheet', mu=[round(a + (b - a) * k / 5, 3) for k in (1, 2, 3, 4)]) for a, b in ((48.14, 54.32), (59.86, 66.16))],
    *[dict(lv='F', dir='N', plane=-28.8, a0=x - 0.055, a1=x + 0.055, y0=-0.2, y1=8.40, mat='pipe') for x in (55.10, 59.05, 66.95)],
    *[dict(lv='F', dir='N', plane=-28.8, a0=a, a1=b, y0=3.82, y1=3.84, mat='joint') for a, b in ((47.60, 48.14), (54.32, 59.86), (66.16, 67.25))],
    # east side: brown panels between the windows (note 2), joint
    *[dict(lv=lv, dir='E', plane=-0.45, a0=a + 0.01, a1=b - 0.01, y0=y0, y1=y1, mat='board') for lv, a, b, y0, y1 in
      (('F', -40.54, -38.69, 4.63, 6.925), ('F', -24.70, -22.84, 4.63, 6.925), ('G', -40.54, -38.69, 0.805, 3.10), ('G', -24.70, -22.84, 0.805, 3.10), ('G', -8.84, -7.01, 0.805, 3.10))],
    dict(lv='F', dir='E', plane=-0.45, a0=-48.0, a1=0.20, y0=3.82, y1=3.84, mat='joint'),
]
# no window rule here any more: (x0, x1, z0, z1) of the finished facades
_DONE = [(8.0, 49.0, -14.7, -3.5), (46.0, 49.0, -29.0, -14.0), (-0.3, 72.0, -50.0, -46.8), (47.5, 67.3, -29.4, -28.4), (-0.6, 0.3, -48.1, 0.1), (7.6, 8.6, -4.6, 0.1)]
BLANK = {'G': _DONE, 'F': [*_DONE, (71.0, 71.7, -45.0, -42.5)], 'S': [(42.0, 70.0, -47.5, -29.0)]}

# ceilings with a printed clear height, and the entrance hall under its pitched roof
CEIL = {'R.032': 9.53, 'R.001': 6.285, 'R.037': 4.18, 'R.107': 6.975, 'R.108': 6.975, 'R.109': 6.975}

def doors(L): return [d for lv, d in DOORS if lv == L['id']]

def windows(L, wall, doorid, winid, wins, panels, grid):
    X0, Z0, R = grid; solid = wall & (doorid < 0)
    panels += [dict({k: v for k, v in p.items() if k != 'lv'}, level=L['id']) for p in PANELS if p['lv'] == L['id']]
    for W in WINDOWS:
        if W['lv'] != L['id']: continue
        ok = wall if W.get('door') else solid
        q = _locate(L, wall if 'x' in W else solid, grid, W['dir'], W['band'], W['a0'], W['a1'], W['sill'] if W['over'] else None)
        if q is None: print('NO WALL for window', W); continue
        i0, i1, line, d, r, s, behind = q; ns = W['dir'] in 'NS'; A0, B0 = (X0, Z0) if ns else (Z0, X0)
        cells = [((b, a) if ns else (a, b)) for b in range(line, line - s * d, -s) for a in range(i0, i1)]
        cells = [c for c in cells if ok[c] and winid[c] < 0]
        wins.append(dict(dir=W['dir'], plane=round(B0 + (line + (1 if s > 0 else 0)) * R, 3), a0=round(A0 + i0 * R, 3), a1=round(A0 + i1 * R, 3),
                         sill=W['sill'], head=W['head'], depth=round(d * R, 3), kind=W['kind'], style='render', room=L['sp'][r]['code'], level=L['id'], **W.get('x', {})))
        if len({b[0] for b in behind}) > 1 and W['x']['pat'] != 'al:screen':        # one window seen from two rooms
            wins[-1]['segs'] = [[L['sp'][k]['code'], round(A0 + a * R, 3), round(A0 + (b + 1) * R, 3)] for k, a, b in behind]
        for c in cells: winid[c] = len(wins) - 1

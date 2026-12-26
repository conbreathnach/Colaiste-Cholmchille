# NEW BUILDING: openings and clear heights read from the elevations and sections (sheets 2100 to 2102), as ext_old.py does for the
# kept buildings. Metres above the ground floor level (28.200 m). band: strip in which the outer face of the wall is looked for;
# over: the wall rises out of a lower roof of the same building
from ext_old import _locate

def _row(lv, d, band, sill, head, kind, stretches, over=False):
    return [dict(lv=lv, dir=d, band=band, a0=a, a1=b, sill=sill, head=head, kind=kind, over=over) for a, b in stretches]

WINDOWS = (
    # clerestory of the hall: four groups on each side, between the brackets of the roof beams
    _row('F', 'N', (-13.6, -12.4), 8.30, 9.60, 'clerestory', [(13.30, 19.57), (19.83, 26.10), (26.37, 32.63), (32.92, 39.25)]) +
    _row('F', 'S', (-29.6, -28.7), 8.30, 9.60, 'clerestory', [(13.30, 18.20), (18.50, 26.05), (26.35, 33.95), (34.25, 39.25)], True) +
    _row('F', 'W', (39.0, 39.9), 8.30, 9.60, 'clerestory', [(-28.90, -25.23), (-25.00, -21.23), (-21.00, -17.21), (-16.97, -13.30)], True) +
    _row('F', 'E', (12.8, 13.5), 8.30, 9.60, 'clerestory', [(-28.90, -25.23), (-25.00, -21.23), (-21.00, -17.21), (-16.97, -13.30)], True) +
    # atrium: glass up to the ceiling, white band above it; the wall next to the music room is solid
    _row('F', 'W', (47.0, 48.0), 3.825, 6.27, 'curtain', [(-26.42, -14.15)]) +
    _row('G', 'W', (47.0, 48.0), 0.0, 3.775, 'curtain', [(-26.42, -14.15)]) +
    _row('G', 'N', (-14.6, -13.7), 0.0, 3.775, 'curtain', [(45.30, 47.05)]) +
    _row('F', 'N', (-14.6, -13.7), 3.825, 6.27, 'curtain', [(45.30, 47.05)]))

# ceilings with a printed clear height, and the entrance hall under its pitched roof
CEIL = {'R.032': 9.53, 'R.001': 6.285, 'R.037': 4.18, 'R.107': 6.975, 'R.108': 6.975, 'R.109': 6.975}

def windows(L, wall, doorid, winid, wins, grid):
    X0, Z0, R = grid; solid = wall & (doorid < 0)
    for W in WINDOWS:
        if W['lv'] != L['id']: continue
        q = _locate(L, solid, grid, W['dir'], W['band'], W['a0'], W['a1'], W['sill'] if W['over'] else None)
        if q is None: print('NO WALL for window', W); continue
        i0, i1, line, d, r, s, _ = q; ns = W['dir'] in 'NS'; A0, B0 = (X0, Z0) if ns else (Z0, X0)
        cells = [((b, a) if ns else (a, b)) for b in range(line, line - s * d, -s) for a in range(i0, i1)]
        cells = [c for c in cells if solid[c] and winid[c] < 0]
        wins.append(dict(dir=W['dir'], plane=round(B0 + (line + (1 if s > 0 else 0)) * R, 3), a0=round(A0 + i0 * R, 3), a1=round(A0 + i1 * R, 3),
                         sill=W['sill'], head=W['head'], depth=round(d * R, 3), kind=W['kind'], style='render', room=L['sp'][r]['code'], level=L['id']))
        for c in cells: winid[c] = len(wins) - 1

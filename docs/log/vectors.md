# vectors: roads, houses, walls, streams, names

Files: `world/vectors.py` (builder, schema at the top), `world/data/{near_vec,far_vec,council_lines}.json`,
`world/check_vec.py` (checks), `world/plotvec.py`, `world/plotfar.py`, `world/ovlvec.py` (draw), `world/council_lines.py`
(traces the council map's boundary lines; the scan stays outside the repo), `world/far_fetch.py`, `world/ov_fetch.py`.

Build: `python world/vectors.py near` / `far`, then `python world/check_vec.py`.

Done and checked (check_vec.py, all faults 0):
- near: 300 roads, 96 paths, 1833 buildings (10 on the school site), 49.6 km walls (mapped 9.8, council map 17.8,
  generated 22), 476 trees, 64 streams, poles, power lines, car parks, gates. 80 kB compressed.
- R336 within 0.05 m of z 24.4 for x -300..400. No doubled buildings, none on a public road or in water, no wall
  crosses a road or building or enters the school grounds.
- far: 11206 roads, 60000 buildings, 363 places. 627 kB raw deflate.

Fixed on the way: endpoint snapping had joined far-away lines (long false diagonals).

Illustrative / uncertain:
- Walls marked g and all trees are invented to fit the field pattern; c walls are traced automatically and have gaps.
- Building kinds are judged from tags, names and size; floors and heights are mostly unknown (0).
- Label positions of ranges, headlands, piers, airports, strands, castles and lighthouses are hand entered from the
  mapped data and are approximate (some a few hundred metres).
- Some hills have no Irish name in the data: they keep the English one only.

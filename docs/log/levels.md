# Real ground levels, the ways in and the courtyard

From the site layout plan 1010, the landscape plan 1020, the elevations 2000 and 2401. Printed level minus 28.200 m = y in the model.

## How it works (`src/39-levels.js`)
- The site code still draws on its flat reference (paving 0.10, roads 0.03, concrete 0.06, ground 0). `Part.build` then moves every corner by
  `siteLift(x, z)` = real level minus flat level, and cuts long edges where the ground bends (`LAY_TOL`: 4 to 25 mm).
- Things registered while it draws (furniture, signs, trees, tufts, hedges, lamps) are moved by the same amount; bicycles tilt with the slope.
- `siteLevel(x, z)`: the real ground without its covering. In front of the school a triangle net between about 1300 points taken from the drawings
  (`levelPoints`), behind it the falling yard, in the courtyard `courtLevel`. Terrain, buildings, people, cars and the walker use it directly.
- `realLevels(part, fn)`: a piece of the site code that knows real heights itself (walls, gates, steps); it is not moved again.
- The drawn ground lies 2 to 9 cm deeper under paving and roads and is left out where one surface covers it (`hiddenGround`).

## Piece A: front, R336, lane, turning heads, car park
- Printed levels met within 2 cm: main road 29.91 (east) to 27.90 (west), lane 28.76 to 28.57, plaza 28.75 down to 28.22 at the main door,
  car park 27.75 to 26.40, field 26.68 to 26.26.
- Lane ends, kerbs, islands and the paths round them traced again from the site plan; the exit road, the car park gate and the accessible
  bays meet as drawn.
- Built as drawn (`src/48-entrance.js`): the 1 m wall of salvaged stone round the east turning head with its pier at the R336, the wall of
  the east yard, the 2.4 m entrance rail with four double gates, the gate for people by the east wing, the car park railing with its
  sliding gate, the fence round the west turning head. The old wire fences on these lines are gone.
- The walls along the road and the east boundary, the bridge walls, the gate piers and the arch stand on the real ground.

## Checks
- Smoke log 0. Float check: 109 loose, 16 hover, 2 sunk, 2 off the wall (release 6.10: 141, 15, 1, 1). What hovers are chairs indoors.
- Overview: no more draw calls; triangles see the commit text.

## Piece B: the courtyard (`src/49-court.js`, `courtRamps` in `56-wing-rooms.js`)
- Printed levels: yard 28.000 at the stone wall, 28.200 at the doors of the hall and the wing (falls about 1 in 45); garden 28.775; ramps
  28.000, 28.410, 28.760 (they began on the flat paving before).
- As drawn: straight stone wall from the 1955 school to the wing, three granite seat steps of a half circle (inner radii 5.3, 5.9, 6.5 m, back
  7.1 m) that run round their ends, round planter (radius 2.5 m, bed 1.95 m) with three shrubs, garden behind the wall, bed beside the ramps.
  Block paving also before the west door of the entrance hall. The former stone ring with its mound was on no drawing and is gone.
- Benches, tables, bin, inspection covers, plants, people and the start point of the tour stand on the new levels, clear of the new doors.
- The view before the works keeps its old yard (`LEVELS.old`).

## Piece C: treatment plant, gates (`src/47-southside.js`), south wall, play area
- Plant behind the ballcourt as on the site layout plan: four tanks of radius 1.63 m and the pump sump of 0.9 m under level concrete lids 0.3 m
  above the tarmac, control kiosk 2.35 x 5.4 m, wire mesh fence of 2.2 m (landscape plan, type 8) with a gate on each side.
- The service road at x 97 has its double gate of 4.2 m: two mesh leaves on square posts, open into the yard as drawn.
- Old stone wall along the south edge instead of a wire fence: 1 m above the field, which it holds; the land beyond lies 0.5 to 0.9 m lower
  (landscape plan, section A-A).
- Play area of the special needs wing (`src/49-court.js`, levels `WING_LINE` and `playY` in 39-levels.js): triangle of poured rubber with four round
  fields inside the 2.4 m rail, level with the two doors and falling 1 in 21 away from the wall. The low white fence and the grass mound were on no
  drawing and are gone; seat, planters, logs, bird table, water basin and chime stay as furniture that is not on the drawings.
- Ground at the wing's west wall as on drawing 2402 and on 2100, section C-C, which agree within 5 cm: 0.0 (z -11 to -18), -0.24 (z -21 to -25), then down to
  -0.86 at z -27.1 and level to z -36, -1.06 at z -40, -1.36 at z -46. In the south the play area runs down a bank to that level, so the low hatch at
  z -27.7 to -28.4 is free. One difference: in front of the second door (z -21.3) the floor stays level with the threshold instead of 0.24 below it.
- Wildflower meadow over the whole strip between the ballcourt and the old wall with its narrow concrete path (0.55 m), as on both plans
  (`src/44-planting.js`). The school garden (polytunnel, raised beds, shed, weather station, sundial) was on no drawing and is gone with its prefabs.
- The kerb of the ballcourt is a rim now. It was a plate under the whole court and came through the tarmac at the north end after piece A.
- The playing pitch was under the grass after piece A (its south corners took the height of the ground beyond the field); it lies 3 cm above it again.

## Piece D: the stream and the west boundary (`src/38-stream.js`)
- The middle of the Aille is the boundary line of the site layout plan (it lay up to 5.7 m beside it; the map's own line agrees with the plan).
- The bank on the school's side goes down in planted terraces as on the landscape plan (type 9): 0.72 m from the bed to the first, then 0.47 and
  0.48 m, stretched where the ground is higher. The edges follow the thin lines on the plans; south of z -38 there is one terrace.
- Levels: sections B-B and E-E (bed -3.17 at z -6 and 2.6 m wide, top of the bank -1.7 at 3.45 m from the middle, field opposite -2.6) and the
  survey's spot levels in the field by the road (-1.95 to -2.36). The bed between them is interpolated; the fall is about 1 in 110.
- The bank is one strip mesh (64 cross-sections) sewn into the 2 m grid of the ground without a gap; `bankY(x, z)` gives its height and
  `terrainY`, `walkY` and `siteLift` know it. The flat reference has no channel there.
- Culvert: head wall and parapet of 2.5 m at z 18.45 to 19.05 as drawn, upstand to the old stone wall from x 135.5; north wall at x 131.3 to 138.9.
- The 2.4 m rail runs from the car park round the turning head to the parapet: (118.95, 4.85) (126.15, 14.2) (126.15, 18.9) (131.6, 18.85).
- Planting mixes NV1 and NV2 as far as the water, three more trees by the turning head, old wall piece at z -39.4 to x 126.2.
- The height grid under the bank keeps complete `flat` and `real` values, because site code (the walk, the right of way, meadows) asks for them there.
- The normal map of the water runs over its edge into itself, so no line shows every 5 m on the stream (30 m on the sea).

## Piece E: thresholds, the yard east of the workshops, benches
- All 36 outside doors measured: outside the door the surface lies level with the floor (landings, plinths) or 1.2 to 2.5 cm below it.
  Behind the building the paving was 5 to 10.7 cm above the floors at the lower doors (-1.125); it is at -1.14 now and falls to the printed
  levels at the grass (26.930 m, 26.784 m). The walk at the construction workshop was 2 cm too high, the play area 2.3 cm at its two doors.
- Main entrance of the 1955 school: the landing had a gap of 15 cm, 0.8 m deep, before the sill. Closed.
- West door of the entrance hall: block paving since piece B, 2 cm below the floor; no grass there any more.
- Yard east of the workshops: site plan, landscape plan and ground floor plan show a plain concrete yard behind its wall (28.050 m), block
  paving in front of it, and the three pairs of workshop doors. The canopy, the mesh fence, the practice walls and the bay joints are gone.
- The benches beside the car park paths stand on a slab laid at the real slope (one hovered 4 cm).

## Checks changed
- `tools/floatcheck.cjs`: trees of the grounds are measured against the finished surface under the trunk (lawns and beds may be raised).
- `tools/flicker.cjs`: two planes are compared at the place where their faces overlap, not only by their distance from the middle of the world.
  Sloping planes that lean 0.001 differently can agree there and lie 2 to 3 cm apart at x 35. The line `treeGrate <> wall:paving` at (35.4, 6.5)
  was such a pair: mulch 0.560, paving 0.536. Nothing is wrong at the grille.

## Left
- Nothing on the drawings' lines that I know of. Not on any drawing: the exact level of the stream's bed at the culvert and south of z -27.

## For others
- Wall lights without a wall behind them: (74.55, z -24.15 and -13.6), (74.9, -10), (85.55, -35.38).
- Chairs hover in R.013 and R.116; call point 0.26 m in front of its wall at (49.65, 1.4, -29.22), where the court face got wider windows.

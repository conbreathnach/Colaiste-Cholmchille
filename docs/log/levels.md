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

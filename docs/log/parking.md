# parking

## Drawing fit (site layout plan 2361133, raster 7225x4875 px at 200 dpi, 1:500)
Model axes and drawing axes are aligned (top of sheet = -Z, right = +X). px = 2656.5 + 15.748 X, py = 2931 + 15.748 Z
(origin = grid 01/A; checked on grid lines 01..12, the building outline and the ballcourt).
Landscape plan 1020 is used by eye against the same features.

## Measured (model x, z)
- Car park 35: rows in `CAR_ROWS` (src/40-site.js) + accessible bays x 96..100.8 at z -9.1 and -5.3.
- Set-down 10: strip z 10.7..13.1; 9 spaces of 5.8 m, lines x 10.25, 16.1, 21.9, 27.7, 33.5, 39.3, 45.1, 50.9, 56.7, 62.5;
  kerb slants out to z 13.1 at x 64.9 (flush to 73.3); accessible space x 78.06..85.1, recessed to z 10.1, hatched kerb ramps
  x 75.4..77.7 and 85.1..88. No EV space is marked on the drawing: the 9th space (x 56.7..62.5) takes the charger.
- Crossing: dashed path lines across the lane at x 73.3..74.8 to the pedestrian gate in the roadside wall.
- Roadside wall (front elevation 2000 + plans): x 21.7..28.4, 34.2..72.3, 75.9..82, about z 19; openings x 28.4..34.2
  (gate) and 73.3..74.8 (old pedestrian gate with piers and the wrought iron sign, kept).

## Done
- Car park: 35 spaces (rows 6+6+3+4+5+9 and 2 accessible with hatched zones, dropped kerbs, signs), 6 m aisle, service road
  mouth, right of way, paths, benches, low stone walls, fence by the sliding gate. All on terrainY, so a new ground ramp is followed.
- Set-down: 9 spaces + 1 accessible; charger in the ninth; build-out and crossing at x 74; roadside wall with the railed
  gate (x 28.4..34.2) and the old pedestrian gate and arch moved from x 56 to x 74. The zebra, beacons and yellow bus box,
  which lay across the drawn bays and are not on the drawings, are gone; the bus stops in the lane at x 62.5.
- Bikes: 2 shelters, 18 hoop stands each (72 bikes; 43 required).
- Planting: src/44-planting.js (specimen trees, shrubs, beds, NV1-NV4, wildflower meadow, meadow wall).

## Left / illustrative
- The school garden (beds, polytunnel, shed) stays in the meadow; drawing 1020 shows only meadow there.
- No gates modelled at the service road mouth (x 97, z -54..-49) or the small gate beside the sliding gate.
- floatcheck "loose" counts short walls, rails and plants that stand on the terrain (the check does not count the terrain).
- Overview triangles rose (more trees, shrubs, tufts, bikes); draw calls unchanged.

## For others
- floatcheck hover: indoor desk1, chair, ceilRose, radiator.

# grounds

## As on the drawings (site layout plan 1010, landscape plan 1020)
- South side (47-southside.js): grass comes up to a line with rounded corners (x 14.1 to 79.8, z -60.9 to -53.9); block paving only between
  that line and the building, in front of the south-east corner, and in the 3.95 m wide link to the ballcourt; two planted beds with
  granite seats; raised walk with steps at the south-east corner; four low steps and two planters before the SEN wing.
- Service yard: gas compound (three tanks), caretaker's office, mesh fences and gates, ESB kiosk behind high stone walls.
- Stone walls beside the car park: the retained old wall from (118, -102) by (112, -75), (100, -39) and (94, -23) to (87, 5), with the gaps the plan
  draws (field gate, service road, paths), and the new low walls of salvaged stone.
- Levels: the yard beside the SEN wing falls from 0 at z -29.5 to -1.45 at z -50, so that the paved way behind the building is level. The ground
  between yard and car park road falls with the road. The car park road is unchanged.
- The stream beside the right of way moved 3 to 7 m west, out of the right of way, to where the plan has the watercourse.
- Pitch 71.9 x 36.3 m with halfway line, two more cross lines, circle, areas and arcs; ballcourt 17.0 x 30.2 m with three courts.
- Paving and asphalt of these parts are cut along the ground's own triangles (`groundPoly`), so the ground cannot show through.

## Not on the drawings (illustrative)
- Goal size (4.88 x 2.13 m, goes with the drawn goal areas), nets, ball-stop netting behind the goals, line colours of the ballcourt.
- Place and look of the bin store, benches, bins, lamp posts, Slí posts; the school garden (raised beds, polytunnel, shed).

## Fixed earlier
- Floating: wind chimes, CCTV cameras and wall lights, bus shelter and yard roofs, bench seat, LPG saddles, gate pier caps, arch, standing stone,
  basketball rings, lamp posts, bollards, beacons, tree stakes, exit signpost.
- Placement: bird table out of the play mound, birch out of the access road, no shrubs under landings.

## Left
- The garden stands on what the plan calls wild flower meadow (only moved off the wall line). No drawing shows a garden.
- Levels, boundary walls, entrance rail and gates, steel fences, treatment plant, courtyard, east yard: measured, not built. See below.
- floatcheck lists posts and plinths that pass through the ground, and shrubs in raised planters: they do not float.

## For others: buildings
- Boiler room R.014: the approved ground floor plan has its double door at x 35.6 to 37.9 and no steps. The model has it at x 37.1 to 38.7 with steps
  that leave 1.3 m of the paved way. R.106: door at x 41.2 to 43.3 on the plan, 40.2 to 41.8 in the model.
- R.017: the model has a door in the south wall at x 2.1 to 3.9, the plan only a window at x 3.7 to 6.9.
- floatcheck "loose": indoor unitBox/unitCyl near R.014/R.107, unitGlow, chairs, desks, ceiling roses, one radiator, shot clocks,
  call point, sounder, speaker, wifi, towel dispenser; stream concrete at (-34,19).

## For others: levels printed on the site layout plan (28.200 m = y 0)
Model x, z: plan / model now.
- Road R336: (-19.2, 24.5) 1.71 / 0; (114.3, 23.5) -0.30 / 0.
- Lane and front: (-18.9, 15.1) 1.22 / 0; (-12.5, 6.3) 0.73 / 0; (3, 14) 0.56 / 0; (35.2, 7.4) 0.55 / 0.10; (42.8, 15) 0.68 / 0; (90.5, 15) 0.37 / 0;
  (102.1, 4.8) -0.45 / 0; (113.5, 20.2) -0.35 / 0.
- Main entrance (24.8, -9.2) 0.02 / 0.10; east yard (-7.6, -21.7) -0.15 / 0; courtyard (68.5, -25.3) -0.20 / 0.10, its garden (72.5, -10.5) 0.59 / 0.10.
- Car park (103, -13.2) -0.96 / 0; (106.3, -37) -1.49 / -0.47; (109.9, -51.8) -1.80 / -1.30; (116.7, -73.9) -2.08 / -1.45; right of way (118.1, -94.5) -2.66 / -1.46.
- South side (17.4, -53.9) -1.27 / -1.29; (80.5, -52) -1.42 / -1.40: agree.
- Field (77.3, -62.7) -1.52 / -1.45; (94.7, -62.5) -1.71 / -1.39; (77.3, -92.5) -1.75 / -1.45; (94.7, -90.2) -1.94 / -1.39. One plane fits these four and
  (17.4, -53.9) within 2 cm: y = -1.523 + 0.0078 (z + 62.7) - k (x - 77.3), k = 0.01086 for x above 77.3, 0.0031 below.
- Fixed numbers that must move with new levels: `Y_PITCH` (pitch, goals, ballcourt, hoops, ball-stop nets), `YARD_LEVEL` and `roadFall` in 30-world.js; in
  47-southside.js the tanks' plinth and the office floor (`yP`, `yF`), the SEN terrace (-0.92), the raised walk and plant room landing (floor level, stay).
  All else in that file follows `terrainY`.
- `groundPoly(part, key, outline, lift)` lays a surface of any outline on the drawn ground without flicker (call it after buildTerrain); add its outline to
  `groundLift` so that walkers and furniture stand on it. `stoneWall` and `meshFence` follow the ground and stop the walker.

## For others: walls, fences and gates measured on the plans (model x, z)
- Boundary wall, existing stone, about 1 m above the field, 0.68 m thick (the model has wire fences). East: (-28.6, 18.7) (-24.8, 5) (-20.6, -10)
  (-16.3, -20.8) (-11.1, -30) (-9.4, -34.4) (-7.6, -42) (-5.1, -47.5) (-4.4, -51.7) (-4.1, -62) (-3.2, -73) (-1.2, -84.5) (0.75, -95) (2, -105.2).
  South: (2, -105.2) (22, -104.4) (44, -103.8) (69.5, -103.4) (118.4, -102.2).
- Open drain inside the east wall: (-27.6, 18.2) (-24, 7.4) (-19.4, -4.4) (-14.6, -18.5) (-9.35, -28.2) (-6.1, -34) (-4.8, -39.6) (-4.06, -43.2).
- Salvaged stone wall at the entrance, 1 m high, 0.68 m thick: (16.3, 3.2) (6.6, 11) (4.9, 10) (2.9, 7.2) (0.3, 4.3) (-2.3, 2.2) (-5.8, 0.67) (-9.4, 0.15) (-12.5, 0.36)
  (-16.1, 1.3) (-20.2, 4.4) (-22.8, 7.9) (-23.8, 11) (-24.05, 15.1) (-25.8, 17.9). Gate for people (-1.9, 2) to (-0.4, 0.2).
- Entrance rail 2.4 m high on z 3.2 from x 16.3 to 37.2; double gates x 20 to 22.75, 22.9 to 25.65, 28.75 to 31.5, 31.65 to 34.45.
- Sliding gate: opening x 101.9 to 107.9 on z 0.1, leaf slides to x 95.5; gates for people x 94.4 to 95.5 and 108.1 to 109.6.
- Steel fence 2.4 m: (109.7, 0.1) (118.85, 0.1) (119, 4.8) (124, 11.3) (126, 17.5) (131.5, 18.2), and (85.8, -11.1) to (94.4, 0).
- East yard: brushed concrete x -9 to -0.4, z -38 to -7.7; block paving x -6 to -0.4, z -7.7 to 0.4. Its wall, 1 m above the yard, 0.54 m thick, flat coping:
  (-6, 0.4) (-6, -7.4) (-9.2, -7.7) (-9.2, -23.9) (-7.3, -28) (-2.9, -38.1).
- Treatment plant: mesh fence 2.2 m round x 78.6 to 95.6, z -100.1 to -91.5, gates x 90 to 91 on the south side of the ballcourt; tarmac; four tanks r 1.63 at
  x 81.6 and 85.05, z -97.6 and -94.15 (model: r 1.35, about 1.2 m further south); small tank r 0.9 at (88.1, -97.8); kiosk x 91.2 to 93.55, z -98.5 to -93.1.

## For others: garden, play area and courtyard measured on the plans
- Meadow: all of x 95.5 to the old wall, z -102 to -54, and the corner x 83.75 to 97, z -61 to -53.8 (built). Sand filter under it, nothing to see:
  (97.8, -97) (114.6, -97) (108.5, -71) (97.8, -71).
- SEN play area: triangle (85.9, -29.4) (92.3, -21.5) (87, -9.4) inside the steel fence, rubber floor with three circles: r 1.2 at (87, -25.1), r 1.95 at
  (88.35, -18.1), r 1.2 at (86.8, -13.8). Ramped path 1.5 m wide from (85.1, -8.65) to (93, 0).
- Courtyard: planted circle r 1.92 with kerb to r 2.5 at (61.85, -18.4); curved seat steps r 5.2, 5.85, 6.45, 7.05 on the north side, ending on the line
  (48, -7.5) to (74.3, -28.2), which divides the paving from the garden.

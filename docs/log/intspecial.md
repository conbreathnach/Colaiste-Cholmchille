# Specialist rooms

Science labs, prep and chemical store; engineering, technology, preparation and construction workshops; graphics; art;
home economics; textiles; music; multimedia.

## 1. Partitions and doors corrected to the approved plans

Measured on 300 dpi crops of the ground-floor and first-floor plans (model metres; x towards the west, z towards the road).

| Item | Was | Plan (measured) | Now |
| --- | --- | --- | --- |
| Chemical store R.127s | x 53.75..55.05, z -36.95..-29.60 (between the labs) | inside x 38.13..39.69, z -36.87..-34.34 (a corner of the prep room) | x 37.65..39.65, z -36.95..-34.35 |
| Science prep R.126 | one rectangle | runs round the store | R.126 z -34.15..-29.60 and R.126b x 39.85..43.35, z -36.95..-34.15, open to each other |
| Lab R.127 | x 43.55..53.55 | party wall x 54.91..55.21 | x 43.55..54.95 |
| Lab R.127 corridor door | x 47.9 | opening x 52.64..53.61, hinge x 53.6 | x 53.15 |
| Lab R.128 corridor doors | x 65.0 | openings x 56.23..57.20 (hinge 57.2) and 63.85..64.80 (hinge 63.8) | x 56.7 and 64.3 |
| Lab to lab | none | opening z -30.92..-29.87, hinge z -29.87 | x 55.1, z -30.4 |
| Store door | x 54.4 off the corridor | opening x 38.62..39.60, hinge 39.6, in the end wall | x 39.1, z -34.25 |
| Prep room corridor door | x 38.8 | none: the plan enters from a recess shared with the staff toilets | x 41.3 (x 38.8 is now inside the store) |
| Clay and kiln area R.111k | walled room, door (2.6, -44.45) | open; floor finish changes at z -44.3 | z -47.90..-44.35, open to R.111 |
| Clay and kiln area R.102k | walled room x 64.00.., corridor door x 65.5 | open; floor finish changes at x 63.65 | x 63.65..66.95, open to R.102 |
| Engineering to its prep room | no door | double door x 4.72..6.36, z -27.8 | double door x 5.55, 1.7 wide |
| Glazed viewing panels of the technology prep room | none | x 1.47..3.95 in both end walls | x 1.45..3.95, 1.1 to 2.1 m high, in both walls |
| Engineering second corridor door | double, z -31.0 | single z -33.13..-32.15, hinge z -32.13 | single, z -32.6 |
| Technology prep corridor door | z -24.0 | none (timber racks) | removed |
| Construction second corridor door | double, z -8.0 | none (teaching wall) | removed |
| Music room second door | x 49.0 | none (teaching wall) | removed |
| Graphics R.008 door | x 56.3 | opening x 56.78..57.74, hinge 56.75 | x 57.25 |

The outside is unchanged: same windows, panels, outside doors and outside faces in `building.json` before and after (checked by
comparing the two files). Windows are laid out from the length of a room's outer wall, so `WIN_KEEP` in `trace/upper.py` keeps the
old stretch for the four rooms whose inner walls moved.

The other differences found then (recess to the staff toilets, doors of R.102, R.111 and R.112, partitions R.109/R.108 and
R.009/R.008, south wall of R.017) are corrected in the plan data as well since.

## 2. Furniture as the approved plans draw it

The plans show the Department of Education's standard room layouts without a legend; every piece below was measured on 300 dpi
crops and placed at those coordinates (`src/54-specialist.js`, one function per room under `SPECIAL_ROOMS`).

| Room | As drawn, now in the model |
| --- | --- |
| R.127, R.128 laboratories | six L-shaped places for 4 in two rows (the third of each row turned round), service bench with sink and eye-wash along the west wall, demonstration trolley, teacher's desk, storage wall behind the board, three tall presses, radiators in the two drawn zones |
| R.019 construction | twelve benches for 24, bandsaw, sander, two lathes, two pillar drills and mortiser in their marked zones, worktop with two sinks, three deep racks |
| R.018 preparation | planer, bandsaw, cross-cut saw and grinder in their marked zones, dust collector, extract main through both walls, three timber racks |
| R.017 engineering | six long benches for 24, centre lathes, folder, grinder, hacksaw, mill, sander and two pillar drills in their marked zones, hot metal corner with brazing hearth, forge and anvil bench, bar rack |
| R.015 technology | eight three-sided benches for 24, worktops along the south and west walls with drills, vacuum formers, strip heaters, scroll saws and a 3D printer, lathe, sander, bandsaw, mill, folder, two laser cutters |
| R.008 graphics | 24 drawing desks in three rows with both wings turned to the board, teacher's desk with its return, printer bench |
| R.111, R.102 art | paired tables, worktop with two sinks, computer bench with six places, plan chests, storage wall; clay area with caged kiln under a hood, three wheels, clay table, shelves |
| R.112 home economics | four double cooking islands (one side of the last at wheelchair height), each with a table for six, units with cookers and sinks along both end walls, two fridges |
| R.109 textiles | ten sewing machines along the side walls, three groups of tables for cutting and hand work, sink, storage wall |
| R.005 music | ten trapezium tables in a horseshoe, two rows of chairs before them and two beside them, digital piano, drum kit, storage |

Not as drawn, because the model has a door or window there that the plan has not, or because two drawn things exclude each other:

- R.018: the dust collector stands 0.45 m further in, beside the way of the outside door (z -27.2..-24.7); 1.95 m of that door stay free.
- R.017: the bar rack stands at z -32.3..-31.1 instead of -30.4..-28.2, where the model has an outside door.
- R.019: the distribution board hangs on the corridor side at z -0.6; its drawn place on the outer wall is a window in the model.
- R.017 / R.018: the piece drawn in the way of the double door between them is left out.
- R.015: no radiators where a machine or worktop is drawn as well.
- Nothing hung on the walls is on the drawings (section 3).

## 3. What hangs and stands in these rooms

Not on the drawings: chosen as usual in an Irish school, kept modest (`src/54-specialwalls.js`, one function per room under `DRESS`).

- All rooms with machines, gas or cookers: emergency stops with their label, extinguishers, first aid box, "must wear" and warning
  signs in the standard shapes (Irish first), distribution board with its warning sign.
- Laboratories: gas stop and water valve beside the board, eye-wash sign, goggle rack, white coats, periodic table, posters on
  safety, hazard symbols, glassware and the cell, microscopes, burners, test tubes, a skeleton in R.127.
- Workshops: boards with wood or metal tools, goggles, aprons, small-parts drawers, sheet rack, pupils' work on the benches.
- Art: pupils' pictures, paints and brushes, drying rack, easel, pots, aprons and a hot-surface sign at the kiln.
- Home economics, textiles, graphics, music: hand-washing sign, utensils and pans; thread rack, cloth rolls, dressed dummies;
  pinned drawings and solids; harp, fiddles, bodhráns, button accordion.
- The lesson on each screen belongs to the subject of the room.

Second look: extract of the bandsaw in R.015 reaches the ceiling; aprons, easel, teacher's computers and bags no longer cut into
sinks, cupboards, whiteboards and one another; extinguishers and first aid in R.128 and R.102, which had none; copybooks and begun
pictures at the places; chairs, stools and apparatus slightly out of line; call points only on solid wall (`src/58-fittings.js`).

## For others

- `lathe` and `metalLathe` in `src/53-prefabs.js` have the headstock on the operator's right; real ones have it on the left. Mirrored
  versions are used in the workshops now, the old two are no longer placed anywhere.
- R.019: the model has a window at the outer wall, z -3.7..-0.6, where the plan has solid wall with the distribution board.
- R.005: the plan shows one glazed screen x 48.2..54.2 where the model has two outside doors; a chair of the drawn horseshoe stands
  0.8 m before the second one (x 53.7).

# Object check, second round (helper "props2")

New check: `node tools/partcheck.cjs <page or dump.json> [names]` looks INSIDE every object for parts that touch nothing,
faces that lie in one plane (they flicker) and parts below the floor. `--dump file.json` writes the shapes of all objects.
First run on the base: 65 of 245 objects with a fault. Now 10 of 231, all listed under "For others" or harmless.

## Piece 1: floating and wrong parts
| Object | What was wrong | Now |
|---|---|---|
| bird table | roof on nothing, thin pole | four corner posts, braces, gables, rim, seed |
| sundial | a stick on a plain cylinder | turned pedestal, bronze plate, gnomon at 53.24° pointing true north, hour lines worked out for the site |
| staked tree | ties crossed in the air | stakes each side, rubber ties with a wrap round the trunk |
| hall projector | box beside its arm | wall plate, arm and head joined, lens, vents |
| display stand, leaflets | squares in the air, a plain panel | three ledges with upright books; wall rack with pockets and printed leaflets |
| quiet den | canopy on nothing | posts, rails, draped cloth seen from both sides, cushions |
| drum kit | drums and cymbals in the air | bass drum on spurs, toms on a holder, three-legged stands, hi-hat, pedal, stool |
| wind chime, weather station, hoist track, finger post | parts beside their carrier | each part carried; the arms of the finger post start inside the post |
| laptop | blank slab | keyboard, touchpad, hinge, bezel |
| fibre-optic strands | hung from nothing | from a ceiling plate, whatever the height of the room |
| pigeonholes, keyboard, cross trainer, weight bench, kettlebells, easel, showers, reception desk, dress form, ironing board, music stand, hurley rack, table tennis, sensory panel, raised bed, cameras, litter bin, sliding gate and about 20 small ones | loose handles, faces in one plane, solid blocks for hollow things | joined, hollow, no common planes |
| camera at the west yard | sat in the downpipe | 20 cm beside it |

Names, origins, footprints and resting heights are kept. Cost: 446,722 to 453,416 prop triangles, no draw calls.

Removed because nothing places them: unitBoxS, desk2, roundTable, monitorScreen, projector, magHold, bballGoal, goal5, servery,
drinksFridgeBody, belisha, belishaGlobe, pergola, evBay. Do not use these names any more.

New helpers for shapes (`PGeo` in 52-props.js): `quad` one flat face, `turnX` a turned shape about the x axis (round things on a
wall), `sheet` a bent sheet, `sub` a group of parts in its own turned frame.

## Piece 2: plants with real leaves, faces nobody can see
- `PGeo.foliage` (52-props.js) draws leaves as bent strips, both sides, in one shape with the rest of the object.
- plantPot has three looks (blades with a pale edge, dragon tree, broad leaves on stems) in a 12-sided pot with a lip; raisedBed has three
  (leeks and lettuce, cabbages and potatoes, runner beans on canes and chard). `PROP_LOOKS` picks the look by the place when the objects are
  baked, the items keep their name: plantDragon, plantLeaf, raisedBedB and raisedBedC are never placed by name. planterX: grasses, lavender,
  thyme and red leaves in a planter with a cap.
- `PGeo.build` leaves out faces that lie inside or flat against another solid part of the same object, by itself, for every object. The list
  `UNSEEN` adds undersides of what always stands on a floor or table and backs of what is always fixed to a wall. Do not put a name there
  whose back or underside can be seen (glass, brackets, lintels).
- Checked: all 308 objects drawn from 14 sides with and without these faces. Differences only from below or behind for the names on the
  list, elsewhere at most 2 pixels along an edge. A ray test found solid ground or wall behind the left-out faces.
- Toilets: fittings on the end partition of a row were sunk into it (55-furniture.js, one line): hooks and rails now lie on it.

## For others (seen, not mine)
- 54-public.js: milkFridge chrome strips and dark base in one plane with the red sides (flicker); trays of trayStack 8 mm apart;
  fruit of fruitBowl not touching; edges of saladCase in one plane; balls of ballCage 3 cm above the floor plate.
- 54-classroom.js: the drawer unit of ldeskA and ldeskB hangs 2 cm above the floor.
- 71-crowd.js: stadSign has several letter faces in one plane.
- signpost at 37.6 / 5.6 stands 5 cm in the paving; the speaker at 69.94 / 7.3 / -42.5 touches no ceiling.
- 45-grounds.js: three of the five camera places find no wall within 3 m and stay empty.
- 55-furniture.js: the list SOLID still names desk2, servery and drinksFridgeBody (harmless).

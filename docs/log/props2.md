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

## Piece 3: kitchens, printers, fitness suite, small things on desks and walls
| Object | What was wrong | Now |
|---|---|---|
| kitchenRun, kitchenUnit, kitchenBay | blocks with lines for doors, the sink a grey square, the tap a stick | plinth, doors and drawers with a gap round them, bar handles, worktop with an upstand, steel bowl let into the top with a waste, swan-neck tap with a lever |
| fridge, dishwasher, washer, microwave, boiler, labFridge | boxes with one or two rectangles | bevelled doors on a seal, handles, displays and keys, controls of the microwave on the right, a domed glass in the washer door, a lock and a warning sign on the lab fridge |
| kettle | spout a flat wedge | spout with a lip, lid, water gauge, loop handle |
| printer, copier | plain boxes | paper drawers, output tray with a sheet, scanner and sheet feeder, tilted touch panel |
| treadmill, rower | boxes; the rail of the rower had nothing under its end | belt round a roller, hand rails, console; flywheel in a cage, foot boards, seat, handle on its chain, monitor, a foot at each end |
| dumbbells | bars on two shelves | hexagonal weights growing along the rack |
| brazing hearth, server rack, amplifier, gym bench, sounder, emergency stop, gas stop, drinks bottle, mug, staff alarm | few-sided or plain | fire bricks, torch and hood; servers, switch and patch leads; knobs and grille; balance beam and splayed legs; rounder shapes |
| water feature (court of the special-needs wing) | its water lay inside the solid stone, so nobody saw it | hollow basin, two bowls, water running over their rims |
| defibrillator | its yellow case was inside a solid green box | open-fronted cabinet, yellow case with the heart sign |
| desk phone, eye-wash station | two black blocks; bottles half in the panel | sloping case with display, keys, handset and cord; two bottles with eye cups in a holder |
| art sinks, lab sink | grey rectangles for bowls | hollow glazed sinks, rim and bowl, swan-neck taps |

Names, origins, heights and footprints are kept (handles stand up to 3 cm further out).

Removed because no current copy places them (others have drawn their own): sofa, matting, labIsland, kiln, workbench, toolBoard, weldScreen,
piano, keyboard, crossTrainer. Do not use these names any more. kitchenBay stands nowhere either, but 55-furniture.js still names it.

New helpers for shapes (`PGeo`): `face` and `open` (one face of the box drawn last in its own colour, or left out), `label` (upright rectangle
facing +x), `frame` (level rectangle with a hole), `bowl`, `hose` (four-sided tube with mitred bends, 8 triangles a piece; for taps, leads, rails).
`KIT`, `kFront`, `kBar`, `kBase`, `kTop`, `kSink`, `kWall` in 53-prefabs.js draw kitchen fronts, handles, plinths, tops, sinks and wall cupboards.
The search for hidden faces was rewritten (same faces left out, a little quicker). It costs about 0.13 s of processor time once at the start
on the build machine, for the 208 objects of 53-prefabs.js.

Last check: all 289 objects drawn from 14 sides with and without the left-out faces: no hole in any view a visitor can have; differences only
from below or behind (cookSide and cookEasy 42 pixels from the wall side, milkFridge 15 pixels from its own flicker). Rooms looked at: staff
kitchenette, canteen kitchen, special-needs kitchens, home economics, print room, offices, fitness suite, hall, workshops, art rooms, court.
All 93 pinboards carry papers. The rim of the art sinks is 6 mm below the window board beside them.

## For others (seen, not mine)
- 54-public.js: milkFridge chrome strips and dark base in one plane with the red sides (flicker); trays of trayStack 8 mm apart;
  fruit of fruitBowl not touching; edges of saladCase in one plane; balls of ballCage 3 cm above the floor plate.
- 54-classroom.js: the drawer unit of ldeskA and ldeskB hangs 2 cm above the floor.
- 71-crowd.js: stadSign has several letter faces in one plane.
- signpost at 37.6 / 5.6 stands 5 cm in the paving; the speaker at 69.94 / 7.3 / -42.5 touches no ceiling.
- 45-grounds.js: three of the five camera places find no wall within 3 m and stay empty.
- 55-furniture.js: the list SOLID still names desk2, servery and drinksFridgeBody (harmless).

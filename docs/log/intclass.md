# Classrooms, corridors and stairs (helper "intclass", December)

## Classrooms (src/54-classroom.js)
- `CLASS_PLAN` holds what the approved plans draw in each of the 12 general classrooms: round tables for four with the open side for a wheelchair,
  the L-shaped teacher's desk and its chair, the board line, the two presses on the teaching wall, the radiator under the window. Measured with a
  plan crop per room and checked by drawing the model's furniture over the sheets. Everything stands relative to `r.y` and `ceilOf(r)`.
- Each room teaches one subject: slide on the panel, posters, pupils' work, wall map (`SLIDES`, `POSTER_BODY`, `WORK`, `MAPS`, `DISPLAYS`). R.009, R.107 and
  ER.102 have no class at the moment (`idle`): chairs pushed in, nobody's things.
- Second floor: the walls between R.205, R.206 and R.207 are movable walls on the plan (dashed, with the stack drawn at the window end). They are shown closed, nine
  panels of 850 (`foldingWalls`); only paper hangs on them.
- Signs and pictures share one atlas; `signCell` now fills several shelves, because the displays need more room.

## Corridors, lobbies and lift lobbies (src/54-corridors.js)
- `CORRIDORS` lists per room what hangs where: side, wanted middle, kind, argument. `hangSpot` looks for the free stretch next to it (no window, door, open leaf of a corridor door,
  or other piece); a kind with `!` in front goes exactly there. `HANG` says how each kind is hung; heights come from `r.y`, `ceilOf(r)` and `door.d.head`.
- Widths, door places and swings of the corridors agree with the plans within 5 cm. Refuge places (`REFUGES`) are the dashed boxes on the plans; the rest is modest school furniture:
  subject boards, framed pictures, an escape plan per floor drawn from the model (`planCell`), hose reels, water points in the niches, lift call plates, mats at the outside doors.
- Exit signs of corridor door sets, clocks and sounders stay under the 2.70 ceiling and off the door heads. Checked with rays: nothing hangs without a wall behind it or behind a leaf.
- The sign atlas was full (five outdoor signs came out blank): door plates and arrow signs now use smaller cells, everything fits again with about 30 rows to spare.

## Stairs (trace/upper.py `STAIRS`, src/51-stairrails.js, `buildStairs` in src/50-school.js)
- The number of a riser stands on the step above it on the plans; read like that, every flight of fire stairs 1 to 3 and of the atrium stairs now lies on its drawn lines. Checked by drawing
  the model's flights, walls and balustrades over the plan sheets of all three floors.
- Fire stairs 3 has an open well. From the first floor nine risers go up to a half landing at 5.26 and fifteen more to the second floor under the narrow block (sections C-C, F-F); all
  steps 159 high. The second floor's stair room and the piece of wall at the end of corridor R.208 stand where they are drawn.
- `rails: 'bars'` (atrium: 'glass') uses the new code: round handrail 0.9 m over the step edges on both sides, on a wall with brackets, 0.3 m level at both ends and turned into the wall; bars
  at most 11 cm apart between newels; landings 1.1 m, also in front of the windows that go down past a half landing and along the glass front of fire stairs 1.
- `guards` stop people at their own height only (75-walk.js), so one can walk underneath a half landing. `bars` is the rail that keeps people from the low place under fire stairs 1.
- Dark edge on every step and on the landing's edge, skirting along flights and landings, plastered walls under the lower flights, no gaps under landings.
- `S_OVER` in trace/upper.py: a wall of the second floor over the open landing of fire stairs 3 starts at the ceiling, not at the floor above; `cutCeiling` leaves the cells beside it alone.
- Soffits, strings and their ends are closed: 1 cm lower than the steps, as wide as the strings, up to the face at the top of the flight.

## Second look (all classrooms, first-floor corridors, stairs)
- Light switches of the classrooms are on the handle side of the door.
- `ceilGrid(c)` in src/50-school.js: where two ceilings meet without a wall, the 600 mm lines run on (each direction on its own; the longest corridor with one row of lights keeps its lights
  in the middle). 50 joints, none broken; tiles, lights and everything that src/58-fittings.js puts into a tile use the same grid.
- Hoist cupboard R.131h: the door is 0.70 wide and right beside the lockers as drawn, so its leaf opens in front of them and not through them.
- Neighbours at a table or on a bench (within 1.7 m) differ in hair and face; two headscarves are never side by side (`dressPerson`).
- Hair (`figureAtlas`, `buildHair` in src/68-people.js): the strands are drawn with black ink only (`HAIR_INK`), so the lightest one is 1.25 times the hair's own colour; black and dark brown
  hair used to show white and yellow lines. The far figures have the same average colour.
- Things that lie or hang side by side (school bags, bottles, pencil cases, jackets) never have the same colour (`freeColour`); no bag stands in a chair leg or in another bag.
- R.006: the radiator the plan draws in front of the glass wall is there, a low one on two feet. R.107: the shaft in the corner is a piece of wall (`F_INNER` in trace/upper.py) with skirting.
- Blinds under a sloping ceiling hang as high as the ceiling is at the window (`windowsPass`), so no dark slot is left above them on the second floor.
- Outer corners: the skirting of one wall runs round the end of the other, and the soft shading of both walls meets there (src/50-school.js, src/58-contact.js); before, a light line showed.
- Headscarf: the hood hangs over the jaw into the part round the neck, which no longer lets collar and tie through; the sleeves are closed at the top (src/68-people.js).
- Stairs ER.024 (1955 wing): one dark terrazzo floor in the whole room as in the other stairs (`ROOM_FINISH.stair`), skirting round its foot and round end, no slot under the string of the flight.
- Feet at a table: shin and shoe keep clear of the table's legs (`legHit` in src/69-poses.js).
- R.008: eight pupils sat side-on at their drawing desks, because the test for knee room took the space under the board for solid; they face the desk now (`solidAt` in src/69-poses.js).
- R.126b: the grey sliver seen from (40.2, -36.4) is the inside of the tall cupboard at (39.9, -36.32); a camera put there stands in it, a visitor cannot. Not a fault.
- Thin dotted or upright lines in headless pictures (R.207 over the screen, R.206 across the presses, dots on long walls and in hair) come from the software renderer: they are gone when zoomed
  from the same place, and rays find no gap.

## For others
- Roof over fire stairs 3 (`F_FOOT` 67.20 to 71.35, 8.20): it was raised for headroom over the old half landing. That landing is at 5.26 now, so the roof can go down to its neighbours at 7.70 as
  the sections draw it (ceiling at 7.30 stays).
- Less than 0.7 m from a door, in its way (x, z): shelves R.132/R.116 and R.117 (11.59, -17.3) and ER.105/ER.104 (80.0, -29.43); bin ER.S06b/ER.S04 (82.35, -26.64).
- R.008: two pairs of school bags stand in each other (61.05, -44.97 and 64.8, -46.8).
- tools/peoplecheck.cjs takes the space under the drawing boards of R.008 for solid (the sheet on the board has no underside): its lines `in drawDesk` are false alarms.

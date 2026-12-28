# Classrooms, corridors and stairs (helper "intclass", December)

## Classrooms (src/54-classroom.js)
- `CLASS_PLAN` holds what the approved plans draw in each of the 12 general classrooms: round tables for four with the open side for a wheelchair,
  the L-shaped teacher's desk and its chair, the board line, the two presses on the teaching wall, the radiator under the window. Measured with a
  plan crop per room and checked by drawing the model's furniture over the sheets. Everything stands relative to `r.y` and `ceilOf(r)`.
- R.006: the desk stands 1.0 m further south than drawn as long as the room has its outside double door (see below).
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

## For others
- Outside openings: the double door from R.006 to the court (trace/gf.py, x 62.0, z -29.2) is on neither the ground floor plan nor section B-B (2100): both draw one
  six-light window x 59.9 to 66.1. R.005 is drawn with one glazed screen of five panels x 48.2 to 54.2 where the model has two double doors. First floor, south side:
  R.107 has one window x 35.6 to 38.05 and R.108 one x 27.2 to 33.15; the model has two in each.
- Boiler flues: plan 1012 shows them in a boxed shaft in the corner of R.107, at (34.43, -48.83) and (34.73, -48.83). The terminals on the roof (`buildRoofExtras`) stand at x 35.4 and
  36.65. `furnishClassroom` boxes the shaft in as soon as no window is in its way.
- R.008 (graphics) and R.005 (music) are laid out differently from the plan.
- Roof over fire stairs 3 (`F_FOOT` 67.20 to 71.35, 8.20): it was raised for headroom over the old half landing. That landing is at 5.26 now, so the roof can go down to its neighbours at 7.70 as
  the sections draw it (ceiling at 7.30 stays).
- Entrance lobby ER.014: the leaflet rack at (37.82, 1.6) hangs in front of the window.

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

## For others
- Outside openings: the double door from R.006 to the court (trace/gf.py, x 62.0, z -29.2) is on neither the ground floor plan nor section B-B (2100): both draw one
  six-light window x 59.9 to 66.1. R.005 is drawn with one glazed screen of five panels x 48.2 to 54.2 where the model has two double doors. First floor, south side:
  R.107 has one window x 35.6 to 38.05 and R.108 one x 27.2 to 33.15; the model has two in each.
- Boiler flues: plan 1012 shows them in a boxed shaft in the corner of R.107, at (34.43, -48.83) and (34.73, -48.83). The terminals on the roof (`buildRoofExtras`) stand at x 35.4 and
  36.65. `furnishClassroom` boxes the shaft in as soon as no window is in its way.
- R.008 (graphics) and R.005 (music) are laid out differently from the plan.
- Lesson slides of the special rooms show the wrong picture: Sábháilteacht sa Cheardlann and An lá inniu the seasons, Bia Sláintiúil a colour wheel, Táthú agus Prásáil and Dearadh Faisin
  grey lines; the formula of Fótaisintéis is not balanced and is cut off.
- Entrance lobby ER.014: the leaflet rack at (37.82, 1.6) hangs in front of the window.

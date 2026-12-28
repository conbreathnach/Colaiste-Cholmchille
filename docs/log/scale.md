# Sizes and heights: fittings, ceilings, doors

Drawings: approved elevations and sections 2100, 2101, 2102. "Printed" = a dimension on the sheet; "scaled" = measured between the printed
floor levels 28.200 / 32.025 / 35.850 m OD (y 0 / 3.825 / 7.65), good to about 0.03 m. Guide = the Department's SDG 02-03, least clear height.
The plan is not stretched. Kept buildings (ER rooms) keep their surveyed heights.

## Clear heights, above the room's own floor (m)
| Where | Before | Now | Drawing | Guide |
|---|---|---|---|---|
| Teaching rooms, ground and first floor | 3.41 to 3.89 | 3.15 | 3.15 printed (B-B, C-C, E-E, F-F) | 3.15 |
| R.107, R.108, R.109 under the south wing's sloping roof | 2.63 | 2.92 | 3.15 scaled (B-B) | 3.15 |
| Changing, fitness | 3.41, 3.53 | 3.15 | 3.15 scaled (B-B) | 2.7 changing |
| Offices, stores, toilets, kitchen | 3.41 to 3.53 | 3.15 | not cut, taken as the rooms | 2.4 to 2.7 |
| Corridors, porch, ground and first floor | 3.38 to 3.53 | 2.70 | 2.70 scaled (B-B) | 2.7 |
| Entrance hall R.037 | 3.38 | 3.15 | top of its screen 3.18 scaled | 2.7 |
| Dining area R.001a, under the first floor | 3.41 | 3.15 | not cut, taken as the rooms | |
| Atrium R.001 | 7.25 | 7.25 | slopes 6.8 to 7.1 scaled | |
| Hall R.032 | 8.95 | 8.95 | 9.53 printed | 7.0 |
| Second floor | 2.90 | 2.90 | 3.15 printed, slopes 3.27 to 2.88 | 3.15 |
| Corridor door sets | 2.25, glass above to 3.10 | 2.41, wall above | 2.41 printed | |
| Openings without a door | 2.75 | 2.41 | taken as the door sets | |
| Room doors, opening / leaf | 2.20 / 2.14 | the same | | |
| Movable wall, hall to atrium | 3.00 | 3.00 | 3.18 scaled | |

`CLEAR` and `OPEN_NEW` in `trace/gen.py` hold the new values. A room under a low roof goes as high as the roof allows, so R.107 to R.109 reach
3.15 by themselves once the eaves of the south wing are raised. `ceilingBeams` in `src/50-school.js` closes the space above a ceiling that ends
in the open (atrium edge, stairs, changing rooms).

Faults found on the way and corrected: the underside of a wall was missing wherever a floor stands on that wall (109 places, seen as dark slits
over glass screens); the welcome screen in R.037 hung half inside the ceiling; the mirror of the meditation room hung half under its floor.

## Fittings
Lockers 300 x 450 x 1800, only where the plans draw them (one side of R.034b and R.131, 106 drawn, 105 placed). Desks 1200 x 600 x 730. Dining
tables 1900 x 750 with two benches, 1480 over the benches. Notice boards 1200 x 900 with A3 sheets. Room signs 200 x 150, centred at 1.5 m.
Clocks 300, exit signs 350 x 170, art tables 2400 x 1200 on legs.

## Not done
- Hall: the printed 9.53 needs the roof top at 10.17 (printed); the model's roof top is at 9.50.
- South wing roof: eaves drawn at about 8.0 (9300 printed from the pitch-side ground), high edge about 10.8 (12105 printed); the model has 6.90
  and 9.50. Window heads there are 2.83, drawn 3.085.
- Second floor ceilings are flat at 2.90 instead of sloping.
- Glazed corridor ends (R.036, R.132, R.132l) are 3.0 high and pass the 2.70 ceiling; how the ceiling meets the glass is not drawn.
- ER.S02: the clock reaches 0.11 into the ceiling.
- Furniture layouts drawn differently on the plans (x, z of centres):
  classrooms have round tables of 1.0 m with four chairs on the diagonals (R.006, R.009, R.107, R.108, R.113, R.114, R.205 to R.207);
  R.019 has 12 benches of 1.65 x 0.7 at x 2.65 / 4.5, z -3.78 / -6.33 / -8.85 / -11.4 / -13.95 / -16.43;
  R.017 has 6 benches of 3.5 x 0.8 at x 3.1 / 5.08, z -33.7 / -38.1 / -42.6;
  R.111 has groups of four tables of 1.6 x 0.76 at x 3.53, z -34.4 / -37.1 / -39.9 / -42.55, R.102 the same at z -43.97, x 53.84 / 56.56 / 59.24 / 61.9;
  the laboratories have six L-shaped benches of about 1.76 x 1.3; the technology room has eight round pods of about 1.85 m.

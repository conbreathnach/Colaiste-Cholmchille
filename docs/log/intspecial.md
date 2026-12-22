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

Seen on the plan but not changed (not in the agreed list):
- first floor: the recess at x 36.05..37.87, z -36.95..-32.9 off the corridor that gives access to both staff toilets (R.124, R.125)
  and to the science prep room; the DCC room R.123 ends at x 35.85. The model enters both toilets through the DCC room.
- R.112 first door at z -29.65 (model -30.2); R.102 second door at x 61.47 (model 62.1); R.111 second door z -34.15 (model -34.4);
  R.109 / R.108 partition x 26.1..26.4 (model 25.4..25.7); R.009 / R.008 partition x 55.0..55.2 (model 55.35..55.6).
- Engineering south wall: the plan has a window x 3.7..6.9 where the model has an outside double door x 2.1..3.9 (outside walls).

## For others

- Meditation room (second floor): the wall mirror is placed by its foot but the mirror is centred on its position, so it reaches
  1.25 m under the floor and shows under the ceiling of the art room below (R.102, z -41.45). It needs half its height added.

# The outside of the special needs wing against drawing 2402

Sheet 2402 (1:100, 150 dpi: 59.12 px per metre across, 59.58 up). West: z = -11.4 - (px - 1002) / 59.12, y = 32.36 - py / 59.58. East: z = -11.4 + (px - 1780.5) / 59.12,
y = 14.465 - py / 59.58. South: x = 85.3 - (px - 3004) / 59.12, y = 14.473 - py / 59.58. The elevations have the true scale, the plans read 0.86 % long: far from the
north corner a place on the elevation is up to 0.3 m nearer than on the plan. Openings north of z -34 keep the elevation's places, everything on the gable and the stair the plan's
(z' = -11.4 + (z + 11.4) * 1.0086). `tools/elevview.cjs` takes straight-on pictures of the model at the scale of the sheet.

## As drawn now
- West wall: face x 85.3 south of z -26.7, 85.5 north of it (both plans, elevation 3). The long eaves run on over it to z -36.3; the verge of the gable is at x 85.65.
- Boxed eaves down to the window heads: 5.12 on the long sides, 5.04 on the south side.
- Rainwater pipes with side steps: outlets z -11.75, -25.6, -26.66, -30.3 (west), -26.0 (courtyard); the third goes round the corner of the wall, clear of the window.
- Escape stair: 12 and 15 risers (first floor plan), goings 0.2825, landing z -39.53..-40.93, last riser z -44.88; top of the parapet 3.94 / 2.12 / 0.32, end z -44.55.
- Way to the plant room: two steps down in the opening, landing at -0.42, three steps to the yard; kerb with a rail on the west side.
- Mast with two dishes at the screen wall, box on the fascia, boxes and vents as on the sheet; fibre cement boards 0.32 wide.
- South: the dark base stands 0.24 out and ends in a sill course at 0.58..0.66.
- Courtyard doors: leaves 0.59 / 0.41 and 0.40 / 0.60, each with two rails and a solid foot; one light over both. Window by the link 4 x 2 panes over 4 x 2.
- The door in the north wall upstairs is walled up on the first floor plan: not built. The mast on the east gable is not on the approved south elevation: not built.

## Uncertain
- Terrace south of the wing: the ground floor plan has tiers at z -49.46, -48.84, -47.27, -46.53 and a flight x 77.49..79.0 with half steps, elevation 2 shows four risers there, elevation 3 two
  tiers. Left as it was (four low steps between two planters).
- The two-light window upstairs at z -31.5..-33.15 is on every elevation but not on the first floor plan: kept.

## For others
- Ground west of the wing (30-world.js YARD_LEVEL): drawn it falls from 0 at z -25 to about -0.75 at z -27.1; the model keeps 0 to z -29.5. A low hatch (z -27.73..-28.40,
  y -0.88..-0.12) is under the ground there for that reason.

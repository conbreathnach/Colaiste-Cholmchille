# nearworld: the real land, roads, houses and walls inside NEAR

Files: `src/59-land.js` (heights, ground colours, drawn surface, `worldY`), `src/61-roads.js`, `src/62-houses.js`, `src/63-walls.js`,
`src/60-context.js` (what is left of the old surroundings: trees, `COLLIDERS`), `world/near_tint.py` -> `world/data/near_tint.webp`.

## Design
- **Heights**: 601 x 601 lattice, 8 m, over NEAR (lines x = 2 mod 8, z = 4 mod 8), worked out at start: cubic B-spline of near_dem minus
  `GEO.drop`, small roughness (bog strong, fields weak), then road beds (level across, 9 cm under the road surface), house plots, the
  school's levels (`siteMaskF`, 80 m blend), shore from near_water, lakes. Cells along streams are split into 2 m cells with a channel.
  `landY(x,z)` = drawn land exactly; `worldY(x,z)` = land, road or water surface, outside NEAR `farY(x,z)` if the far land defines it.
- **Drawn surface**: one mesh, 40 x 40 blocks of 120 m, index only changes: 8 m steps in blocks of loaded near tiles, 24 m within 620 m
  and along the shore, 40 m beyond. Neighbouring blocks share edge points, so there are no cracks. The school's own ground
  (`SITE_GRID` -70..170, -140..100) is a separate mesh.
- **Ground colours**: one canvas over NEAR (2048 px, touch 1024): satellite colours graded to the lawn colour (103,141,70), field-by-field
  shades (flood fill between walls), shore, roads, walls; times a detail texture at three scales whose mean is 1.
- **Roads**: pieces of near_vec joined into chains through junctions (highest class goes straight on), resampled, with a height
  profile; side roads take the height of the road they meet over 16 m. Cross-section across the R336 at +-3.8, edge lines at 3.4 (z 21.0 and
  27.8), centre dashes 3 m every 9 m with phase x = -60 + 9k, so it joins the modelled stretch x -60..160.
- **Near tiles** 240 m (road surfaces, walls, hedges, trees, garden things), built a few ms per frame round the viewer; **houses** in
  large chunks, always drawn, walls and roofs first, windows only near.
- One material for all hard things (`MAT.near`): texture array + colour, depth bias and night glow per vertex.

## Measured facts
- R336 profile (z 24.4, y above FFL): x -1000: 4.6, -500: 3.8, -100: 1.2, 50: 0.07, 150: -1.0, 500: 0.5, 700: -7.0, 1000: -7.9. Shore at x 50: z about -1000.
- near_vec: 300 roads, 1833 buildings, 49.6 km walls (c around the school, g to about 700 m, m elsewhere), 20.2 km streams, 8 lakes, 476 trees.
- `gates` in near_vec are in decimetres (its note says metres).

## Changes on the site
- The access road falls evenly 1 in 19 from the car park (z -27.5) to the service road (z -55.5), then runs level: it has to meet the
  service road at pitch level there, so the ramp ends at -55.5 and not at -66.
- The stream leaves the site to its real course: two points at the south end of `STREAM` (z < -110) moved.

## For others
- Irish regional roads have broken yellow edge lines; they are solid on the modelled stretch.

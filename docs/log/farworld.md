# The wider world (src/25-haze.js, src/31-far.js; sky, sun and fog in src/30-world.js)

## Measured facts (from world/data and the school's position)
- far_dem: 1250 x 1350 heights, 80 m apart, from x -39950, z -51940 (step 0.5 m, sea exactly 0). far_water: 50 m apart, + on land, clamped to +-200 m.
- img_mid covers x -11950..12050, z -12020..11980; img_far covers x -40000..60000, z -52000..56000 (outer edges of the picture; row 0 = largest z).
- The two height maps agree along the border of the detailed square to 0.2 m on average, 1.7 m at most.
- 636 height nodes stand in the sea by the water map (median 1 m, 99 % under 8 m): set to sea level when loaded.
- True bearing, distance and angle above the horizontal from the library roof (Earth's curve and refraction included):
  Inis Oírr 203°, 22-24 km · Cliffs of Moher (O'Brien's Tower) 184°, 30.2 km · Black Head 140°, 12.9 km · Slieve Elva 154.5°, 19.5 km, +0.75° ·
  Dún Aonghasa 242.5°, 28.5 km · Errisbeg 294.5°, 42.6 km · Diamond Hill 314°, 48.5 km · Derryclare 316°, 38 km · Bencorr 317.7°, 39.5 km, +0.79° ·
  Benbaun 317.3°, 42.6 km · Mweelrea 326.5°, 52.6 km, +0.59° · Galway docks 83°, 23 km. (The Bens are at 314-318°, not 330-340°.)
- Cliffs are smeared by the 80 m grid. Height at 80/110/190/300 m inland: Moher middle 80/112/150/153, Dún Aonghasa 67/68/61/52, Inis Meáin 30/33/37/41;
  an ordinary steep coast keeps climbing: Black Head 18/25/50/90. At O'Brien's Tower the map's edge lies about 250 m behind the real one.

## Decisions
- One haze function for everything (25-haze.js, in place of three's fog): near and far materials, the far land and the sky's horizon use the same
  colours, so there is no seam where one takes over. VISIBILITY is the one constant.
- Drawing order differs from the first plan (far scene first, clear depth, school scene): the school scene's solid objects are drawn first, then the
  far scene in the last tenth of the depth range, then the school's glass. The picture is the same, but hidden far land costs nothing.
- Land: quadtree of 16 x 16 cell patches in one instanced draw call, each sliding into its parent's shape before it is replaced; skirts hide hairlines.
- Cliffs: height nodes between the shoreline and the plateau behind it are raised to the plateau when the ground stands at least 9 m high 80 m inland,
  reaches 40 % of the plateau there and levels off within 430 m; the last 110 m are carried out to the shoreline in the shader.
- What should show from the roof (from the land model, eye 14 m above the floor): Burren 0.4-0.96° high at 123-165° (12-30 km), Cliffs of Moher 0.08-0.22° at
  177-186°, Inis Oírr at 204°, Inis Meáin 216-219°, Inis Mór 225-249°. To the north the local bog hills (70-145 m, 2-8 km off) hide nearly everything: only the
  tops of the Bens (318°, 0.69°) and the Maumturks (330°, 0.96°, 31 km) rise above them.

## What was built

- `src/25-haze.js`: one haze for near and far (`VISIBILITY` 95 km, thinning upwards); replaces three's fog. `src/30-world.js`: sky, sun and time of day by true
  north. `src/31-far.js`: land, sea and lakes outside the detailed square, the two passes, `farY`, `farTint`. `src/32-far-villages.js`: roads, houses, night lights.
- Drawing: inside the square the school uses 90 % of the depth range and the far scene the rest, drawn between the solid and the see-through things of the
  school, so windows and glass show the far land. Outside the square both share one depth range. Beyond 24 km (12 km on touch) the school is left out.
- Land: one instanced draw call, 640 triangles per patch, at most 240 patches (110 on touch), sliding into the coarser level, so nothing pops.
- Coast: the shore line comes from the distance map per pixel; patches move their vertices onto it. The 80 m height map smears cliffs over 150 m, so where the
  open Atlantic reaches the shore (exposure 0.2-0.45 and more) and the ground is high right behind it, the cliff top is carried out to the shore line and stands
  upright. Exposure at real cliffs 0.62-1.0 (Moher, Aran, Cleggan Head), at sheltered steep shores 0-0.13 (Leitir Fraic, Killary, Kylemore, Ros an Mhíl).
- Colours: the satellite pictures get the same brightening as the detailed square (`grade`, copied from paintLand in 59-land.js: change both together). In the
  first 420 m outside the square my land takes over the painted colours along its edge (`TEX.land`), if that texture exists.
- Without 59-land.js the old 3.1 km ground stays, my land runs on up to its edge, and the old sea plane is trimmed to it.
- Houses: 60,000 from the map as small gabled boxes within about 6 km (3,000 at most, 1,200 on touch), as dots beyond, as lights at night. Position, size and
  direction are from the map; eaves height, colours and which windows are lit are made up.

## Checked

- Sun against the NOAA formulas for 15 September: height within 0.5°, direction within 0.4° at 8, 13, 15 and 20 h. Compass shows the true bearing (277, 280, 120
  and 20° looked at, same shown).
- Same tone in the three pictures: near_tint and img_mid differ by 1-6 of 255 on average round the edge; the step seen before came from the brightening alone.

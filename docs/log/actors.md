# Log: people, vehicles, trees (actors)

## Part 1: people
- Was: box figures (220 triangles, 9 draw calls) with a two-colour ball for a head; walkers went through bins, trees, benches, each other and (the bus passengers) the reception.
- Now `src/68-people.js` (shapes and painted details), `src/69-poses.js` (shader, dress, poses, sitting, strides), `src/71-crowd.js` (who is where, walking, playing).
  All figures share one outline per level of detail (2862 / 1092 / 308 triangles) and take shape, pose and colours from three small textures: 3 draw calls for everybody, 1 for their shade.
- 12 bodies, 14 hair styles, 16 faces, school uniform (crest and tie are invented and neutral), PE kit, bibs, staff clothes, warden in hi-vis with a STAD sign.
  Heights by school year: 1.45 to 1.60 m in first year, up to 1.85 m for seniors, adults 1.58 to 1.88 m.
- Walkers keep left on tracks that bend round furniture, trees, posts and standing people (worked out at start-up from what is really there), step aside for each other and wait for the visitor.
- Sitters measure their seat, desk and leg room; where a bench is solid (labs, art tables) they sit side-on. Dining tables in R.001a had length and width swapped, so their solid sides stood in front of the knees: turned.
- `tools/peoplecheck.cjs [html] [seconds]`: every indoor figure against furniture and walls, tracks against obstacles and closed doors, sitters against their seats, distances between people over time.
- The downloadable model now contains the people (it had none).

## Part 2: vehicles
- Was: one box car (4.3 m, no bumpers, no plates) in random colours, a box bus built from ten meshes, 2 draw calls plus ten more whenever the bus was in view.
- Now `src/69-vehicles.js` (shapes, painted details, shader, drawing) and `src/70-actors.js` (routes, driving, parking). Five kinds at real size: hatchback 4.05 x 1.75 x 1.45 m,
  saloon 4.6 x 1.85 x 1.46, SUV 4.5 x 1.86 x 1.64, van 4.9 x 1.9 x 1.95, school coach 12 x 2.55 x 3.3. All share one list of triangles per level of detail
  (about 2600 near, 342 beyond 45 m, 24 m in the light version) and one picture: at most 3 draw calls for everything, none when no vehicle is in view.
- Number plates look Irish but are impossible (the last part starts with 0). No makes, no badges. Colours in `PAINT_MIX`, order of kinds in `KIND_MIX`.
- A vehicle is placed by the points of the road under its two axles (`placeVehicle`), so it turns, climbs and pulls in to a set-down space like a real one; parked cars stand on the ground
  under their four wheels. A bay on ground so twisted that a wheel would hang in the air (three at the south end of the car park) stays empty.
- They keep left, give way at the end of the lane, pass a car that stands in its space, stop for the visitor, and block the visitor's way (`WALK_BLOCK`), who can always walk out of one.
- One quad under each vehicle carries its contact shade, its shadow (moving things are not in the shadow map) and, after dark, the light of its headlamps.
- Set pieces: a car with a parking badge in one of the two accessible bays, an electric car on the charger at the ninth set-down space (its lead: `LEAD`), a van in the eighth.

## For others
- Doors open for the visitor only, so no walker's track may cross a door leaf.
- The crude cars beside the neighbours' houses (`standCar` in 62-houses.js, 63-walls.js) are still boxes; they could use the far shapes of 69-vehicles.js.
- The south end of the car park leans up to 10 degrees and is twisted at x 117, z -52: the ground there needs levelling.
- People are drawn too bright at night compared with everything round them.

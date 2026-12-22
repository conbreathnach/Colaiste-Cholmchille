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

## For others
- Doors open for the visitor only, so no walker's track may cross a door leaf.

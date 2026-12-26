# travel: walking range, drone, flights to places, place names, credits

## Done
- Walk: the whole NEAR square (25 m inside its edge, calm message), stops at cliffs and at wading depth (near_water), 7.5 m/s run
  outside the grounds (Shift, joystick to the rim, or the Run button on touch), unstick if shut in.
- Drone: new mode in the dock; keys, drag, wheel; joystick, Up/Down, Fast on touch; 2 m / 25 m clearance, 4000 m ceiling, data rectangle.
- Travel panel: 15 real places and back to the school, flights of 2 to 6 s (cut under reduced motion), place card.
- Orbit: zoom to 4.5 km, target anywhere in NEAR, camera above the land.
- Place names from far_vec/near_vec `places`, Irish first, fading, no overlaps, hidden behind land and behind the school.
- About panel: the landscape and the map data credits. "Bay" texts now say about 1 km (map data), not 0.5 km.
- 85-travel loads the height/water grids itself (keeping the blocks) if no other code has.

## Coordinate checks (two sources each)
World data (far_vec place, or far_dem/near_water) plus a published position: Spiddal, Carraroe, airport, Aran islands, Black Head,
Galway, Letterfrack (far_vec + Wikipedia/logainm and others); Cliffs of Moher, Twelve Bens, Kylemore, Diamond Hill, Rossaveel
terminal (published + elevation/water grids); shore (near_water + near_dem).

## Left
- Views were composed against a throwaway mesh of far_dem; look again once farworld's terrain, sea and fog are merged.
- Camera near/far per mode is in CAM_RANGE (85-travel); check with farworld's passes.

## For others
- vectors: far_vec place "Dún Aonghasa" (x 27256, z -8517) is in the sea in far_dem/far_water; published position is about 53.1255, -9.7670.
- vectors: two Benbaun entries in far_vec ("Binn Bhán or Maolán" is another hill; its name has an English "or").
- nearworld: walking has no collision with houses or field walls outside the grounds; push (x, z) => boolean into WALK_BLOCK (75-walk).
- farworld: fog ends at 3600 m and the sky radius is 6000 m: from the drone the land must be drawn to about 60 km.

# Developer guide

Interactive 3D model of Coláiste Cholmcille (Na hAille, Indreabhán, Co. Galway) as approved under Galway County Council
planning file 22/302, set in its real landscape. three.js r170, no framework, one self-contained HTML page.

## Build and layout
- `python3 build.py [out.html]` makes a development page (default `out/test.html`). `--release` writes the live `index.html`:
  only the release step runs it.
- `src/*.js` are concatenated in name order into ONE module: every top-level name is global to all files. Order matters
  for `const`; functions are hoisted. `template.html` holds the page, CSS and UI markup.
- `building.json` is generated, never edited: `python3 trace/gen.py trace building.json` from `trace/gf.py` (ground),
  `trace/upper.py` (E = existing upper floor, F = first, S = second).
- `world/` holds the scripts that make the map data; the results the page embeds are in `world/data/` (see "World data").
- `vendor/three/` is our own copy of the 3D library. The page loads it from beside itself and takes the public address only if that fails.
- **Two versions of the page.** Full: more than four cores, a mouse, the screen's short side 600 px or more. Light (`LOW_POWER`): phones, tablets, small computers: fewer
  people and plants, simpler shapes, smaller shadows. The tools open the full one; `CC_DEVICE=light` in front of a command gives the light one. Check both.
- **Start-up.** `init()` in `90-main.js` builds in steps. Steps wrapped in `optional(name, fn)` may fail: the page still opens, the fault is in the console and in `BROKEN`.
  Storage for things that are counted (people, plants, cars) grows with the count; never give it a fixed size.
- `tools/*.cjs` are headless checks (at most 3 browsers run at once across all jobs; a tool waits for its turn).

## Coordinates (model axes, metres)
- +X = west along the road, +Z = towards the R336 (true bearing 349.38°, so NOT true north), +Y up.
- y 0 = finished floor level 28.200 m OD. Sea level is y -28.2 (`SEA_Y`). Floors: G 0, E 2.91, F 3.825, S 7.65.
- `GEO` in `src/05-world-data.js` and `world/geo.py` convert model <-> ITM (EPSG:2157) <-> lat/lon. `GEO.dir(bearing)` gives
  a compass direction in model axes. `GEO.drop(x,z)` is the Earth's curvature drop. Origin: 53.244563 N, 9.389570 W.
- School building: x -0.45..86, z -49.6..6.9. R336 carriageway z 20.6..28.2 (straight for +-400 m). Site falls to y -1.45 at the pitch.
- Rotations: `rot` about Y turns local +x to (cos rot, -sin rot). So a wall-mounted thing facing +z has rot -PI/2.

## Building blocks
- `new Part(name, group)`: `part.g(materialKey)` returns a builder with `box(x0,x1,y0,y1,z0,z1)`, `obox`, `prism`, `cyl`,
  `face(points, uv?, insidePoint)`; finish with `part.build({cast})`. Everything in a Part is merged per material: add to an
  existing Part rather than making new meshes. Groups: `G.site`, `G.newBuild`, `G.existing`, `G.common`, `G.before`, ...
- Ground pieces (`40-site.js`): `surf`, `strip`, `groundStrip` (follows the drawn terrain), `kerbBand`, `wallLine`,
  `lineMark`, `fenceLine`, `lampPost`, `tree`. Heights: `Y_ROAD` 0.03, `Y_PAVE` 0.1, `Y_PITCH` -1.45, `siteY(x,z)` = the surface a
  thing stands on, `terrainY(x,z)` = height of the drawn terrain mesh, `groundHeight(x,z)` = the design surface.
- Real levels (`39-levels.js`): the site code draws on a flat reference (the heights above); `Part.build` and `flatLevels(false)` then lift
  everything to the real ground by `siteLift(x,z)`. So give flat heights in site code, or wrap a piece that knows real heights in
  `realLevels(part, fn)`. Code that runs later (buildings, people, traffic) works at real heights: `walkY(x,z)`, `siteLevel(x,z)`.
  A new level is one more point or line in `levelPoints`. Walls, rails and gates of the site: `48-entrance.js`.
  The stream and its stepped bank are tables in `38-stream.js` (`bankY(x,z)`), sewn into the ground's mesh.
- Instanced objects: `prefab(name, kind, (P) => {...})` in `53-prefabs.js`/`52-props.js` define the geometry (vertex colours, one
  shared material), `put(name, x,y,z, rot, tint, scale)` places one indoors, `putX` outdoors. Reuse prefabs: one prefab = one or
  two draw calls however many are placed. `unitBox` is centred on its origin.
- Rooms (`55-furniture.js`): `roomFrame(r)`, `side(r,'x0'|'x1'|'z0'|'z1')`, `freeRuns` (free wall lengths), `slots`, `atWall(r, side, a, name, y)`,
  `claim`. `ceilOf(r)` = ceiling height. Never place anything over a door, a window or another object.
- Plants: `TREE_SITE`/`TREE_CTX` (trees), `TUFTS` (grass, flowers: `[x, y, z, height, kind, tint]`), `HEDGE_TOPS`; `64-trees.js` turns them into one mesh with one picture.
- People: `68-people.js` (shapes), `69-poses.js` (poses, clothes), `71-crowd.js` (who sits, stands, walks where; worked out from the furniture that is really there).
  Vehicles: `69-vehicles.js` (shapes), `70-actors.js` (routes, parking). Both draw everybody in one to three calls.
- South side: `47-southside.js` with `groundPoly` (a surface of any outline on the falling ground), `stoneWall`, `meshFence`, `groundLift`.
- Walk surfaces: `SCHOOL.surfaces.push({x0,x1,z0,z1,y,kind})`, a slope with `ramp: {ax, dir, y0, y1}`, a circle, or `{poly, h}` with a height function.
- Signs: `signQuad(cell, x,y,z, rot, w,h, kind, floorY, ext)` faces (cos rot, -sin rot); `flatDecal` lies on the ground.
  `signCell(id,w,h,draw)` draws into one shared 2048x3072 atlas; reuse cells, it is nearly full.
- Text people read is Irish first (Gaeltacht school). Check spelling, use real words only.

## World data (`world/data`, embedded by build.py; files named near* load before the first frame)
Grids are written with `world/pack.py write_grid` and read with `readGrid` / `loadGrid(name)` into `WGRID[name]` (`.at(x,z)`).
All positions are MODEL axes. The detailed square `NEAR` is x -2350..2450, z -2420..2380.
| file | content |
|---|---|
| `near_dem.bin` | land height minus 28.2 m (so model y, without curvature), 20 m cells, NEAR plus 200 m margin, int16 x 0.05 m |
| `near_water.bin` | signed distance to the nearest sea/lake/river water edge in metres, + on land, - in water, clamped to +-120, 10 m cells, int8 |
| `far_dem.bin` | same as near_dem, 80 m cells with grid lines through x=50, z=-20; x -40 000..60 000, z -52 000..56 000 (Galway city to Slyne Head, Cliffs of Moher and the Aran Islands to Mweelrea), int16 x 0.5 m |
| `far_water.bin` | same as near_water, 50 m cells, int8 with scale 2 (+-254 m) |
| `img_mid.webp` | cloud-free Sentinel-2 true colour, x -11 950..12 050, z -12 020..11 980, row 0 = z max (top), column 0 = x MIN (east) |
| `img_far.webp` | the same for the far_dem rectangle |
| `near_vec.json` | `{roads,paths,buildings,walls,streams,lakes,coast,landuse,trees,places}`, points as flat integer lists in decimetres, first absolute then deltas |
| `far_vec.json` | `{roads, buildings, places, coast}` outside NEAR, points in metres (integers), same delta coding |
Road: `{c: class, w: width m, n: name, r: route ref, s: surface, p: [...]}`. Building near: `{p: ring, k: kind, f: floors, h: eaves height or 0, n: name, src}`.
Building far: flat list `[x, z, width, depth, angle*100, kind]` per building. Place: `{ga, en, x, z, k: kind, y}`.

## Rules
1. Faithful to the approved plans and to the real place. Never invent a fact; note what is illustrative.
2. Nothing floats, sinks, overlaps, z-fights, blocks a door, faces the wrong way or shows a back face. Check it by eye.
3. Keep it fast: it must stay smooth on a phone. `tools/perf.cjs` waits for the landscape: overview about 140 draw calls / 550k triangles, corridor walk about 170 / 760k.
   No new material or mesh where an existing Part, prefab or material will do. No per-frame allocation.
4. No console errors or warnings. `tools/smoke.cjs` must end with `log count 0`.
5. No secrets or personal data. No council PDFs, drawings or photos in the repo (copyright); no model or assistant names in
   code, comments or commit text.

## Checks
- `node tools/smoke.cjs out/test.html`: starts, counts, console output.
- `node tools/pick.cjs out/test.html '{"W":1100,"H":700,"views":[{"view":[[camx,camy,camz],[tx,ty,tz]],"shot":"out/a.png","pts":[[px,py]]},{"walk":[x,z,yaw,y,pitch,fov],"shot":"out/b.png"}]}'`
  takes screenshots and says what is at a pixel. Walk yaw: 0 looks to -z, PI to +z, -PI/2 to +x. Put many views in one call.
- `node tools/probe.cjs out/test.html "js expression"`: evaluate in the page (`__dbg`, `__app`, `__scene`, `__PROP`, `__perf()`).
- `node tools/roomshots.cjs`, `audit.cjs` (every room), `walktest.cjs`, `propwall.cjs` (objects through walls), `propprop.cjs`
  (objects through objects), `flicker.cjs` (two colours in one plane, between different objects), `roomsweep.cjs` (every room from two corners on labelled sheets), `zfight.cjs`, `facecheck.cjs`, `perf.cjs`, `qa.cjs`, `export.cjs`, `validate.cjs`.
- `tools/devices.cjs <page>` starts the page as six kinds of device (computer, phone, laptop, tablet, narrow panel, old computer); `tools/offline.cjs index.html` with the public
  library address blocked; `tools/peoplecheck.cjs` tests every person against furniture, walls and each other.
- It also waits until the school is in the picture (edges in the middle of the screen), so an empty first picture counts as a failure.
- `python3 tools/gate.py out/verify<new> out/verify<old>` compares two releases and closes the gate when anything got worse (faults, draw calls, triangles, walks).
- `node tools/wallbacks.cjs <page> <folder> [part/parts]` paints the backs of wall faces magenta and looks round every room and the outside: magenta means a hole in a
  wall. The backs are drawn only while the building is cut open (`setCut`), so every wall needs a face on each side it can be seen from.
- `tools/release.sh <version>` builds a release, exports the model and runs everything into `out/verify<version>/`; `tools/summary.sh <folder>` prints the result.
  **The website is built from the branch `dev-v6`**: push it only with a checked release.

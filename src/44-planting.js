// ---------------------------------------------------------------------------
// Planting to the landscape plan (drawing 1020) with tree positions from the site layout plan (1010): staked specimen
// trees, native shrub groups, shrub beds in bark mulch, and the four native vegetation mixes NV1 to NV4.
// ---------------------------------------------------------------------------
const PLANT = {
  // [x, z, species, scale]
  trees: [
    // entrance plaza and the set-down lane
    [18.3, -0.9, 'broad', 0.8], [27.4, -0.9, 'broad', 0.8], [35.4, -0.9, 'broad', 0.8], [18.3, 6.9, 'broad', 0.8], [27.3, 6.9, 'broad', 0.8], [35.4, 6.9, 'broad', 0.8],
    [48.0, 7.2, 'rowan', 0.6], [52.3, 7.2, 'rowan', 0.6], [60.3, 7.2, 'rowan', 0.6],
    // sculpture garden
    [56.7, -11.1, 'birch', 0.7], [58.5, -9.5, 'rowan', 0.6], [67.3, -9.6, 'birch', 0.7], [71.3, -8.6, 'rowan', 0.6], [69.9, -18.7, 'rowan', 0.6], [72.1, -24.4, 'birch', 0.7],
    // beside the existing school and round the staff car park
    [89.7, -31.7, 'rowan', 0.65], [93.75, -29.6, 'birch', 0.9], [90.5, -27.8, 'rowan', 0.65], [96.0, -22.4, 'birch', 0.9], [94.7, -17.9, 'rowan', 0.7], [95.0, -15.3, 'rowan', 0.65], [92.0, -14.4, 'rowan', 0.65], [91.0, -8.2, 'rowan', 0.65],
    [101.2, -31.75, 'alder', 0.6], [100.3, -29.2, 'alder', 0.55], [110.0, -27.7, 'birch', 0.8], [109.9, -10.9, 'birch', 0.8], [115.0, -22.8, 'alder', 0.65], [114.2, -16.1, 'rowan', 0.7], [114.4, -3.6, 'alder', 0.6], [115.1, 2.0, 'birch', 0.8],
    [115.2, -42.5, 'birch', 0.8], [117.5, -36.3, 'rowan', 0.65], [119.7, -44.2, 'alder', 0.65], [121.5, -48.9, 'alder', 0.65], [123.3, -43.0, 'alder', 0.65], [119.9, -69.1, 'birch', 0.8],
    // the two turning heads
    [-10.4, 12.3, 'broad', 0.85], [-12.4, 15.0, 'broad', 1.0], [-6.8, 14.3, 'broad', 0.95], [104.4, 13.8, 'broad', 0.95], [107.3, 15.9, 'broad', 1.0], [101.6, 16.3, 'broad', 0.8], [122.0, 14.8, 'broad', 0.95], [120.2, 9.4, 'alder', 0.6], [122.0, 10.2, 'rowan', 0.55], [120.2, 12.2, 'birch', 0.55], [125.0, 17.6, 'alder', 0.5],
    // east end of the new building
    [-10.0, -6.0, 'alder', 0.7], [-8.8, -6.4, 'birch', 0.7], [-12.2, -4.5, 'rowan', 0.6], [-9.4, -3.0, 'broad', 0.85], [-12.4, -1.8, 'rowan', 0.6],
    // behind the treatment plant and round the sand filter (willow)
    [77.2, -102, 'willow', 0.9], [80.7, -102, 'willow', 0.9], [84.2, -102, 'willow', 0.9], [87.8, -102, 'willow', 0.9], [91.4, -102, 'willow', 0.9], [95.3, -102, 'willow', 0.9],
    [99.6, -99.4, 'willow', 0.9], [103.4, -99.4, 'willow', 0.9], [107.3, -99.4, 'willow', 0.9], [111.1, -99.4, 'willow', 0.9], [114.9, -99.4, 'willow', 0.9], [114.7, -95.5, 'willow', 0.9],
  ],
  // loose native shrubs (the dotted groups on the plan)
  shrubs: [[-15.6, -6.6], [-13.3, -3.5], [-17.0, -1.0], [-11.7, -10.5], [-14.0, -11.6], [-11.5, -21.8], [-13.8, -15.9], [-11.5, -13.0],
    [123.4, -56.4], [123.9, -54.4], [123.6, -47.8], [121.9, -43.2], [120.6, -37.8], [123.2, -35.6], [123.4, -30.5], [119.0, -30.0], [119.9, -18.2], [119.6, -15.8], [118.6, -10.2], [119.4, -8.6], [118.8, -4.6], [119.8, -3.2], [119.6, 0.8], [117.4, 3.6],
    [122.6, -91], [123.4, -86], [122.8, -76]],
  // shrub beds in 100 mm bark mulch [x0, x1, z0, z1]
  beds: [[37.5, 48.0, 4.75, 5.6], [52.3, 59.5, 4.3, 5.6], ...Array.from({ length: 8 }, (_, i) => [36.46, 37.16, -2.7 + i, -1.8 + i]),   // round the school house, kerbed: retainedBeds()
    [14.42, 33.94, -50.7, -49.62], [49.46, 66.74, -49.64, -48.02]],
  // native vegetation areas: mix number and outline
  nv: [
    [4, [[-15.6, -13], [-9.6, -13], [-9.6, -8.1], [-6.4, -7.8], [-6.4, 0.4], [-9.4, -0.1], [-13, 0.3], [-19.2, -2]]], // between the open drain and the walls
    [4, [[-15.6, -13], [-13.9, -18.5], [-11, -24], [-8.7, -28.2], [-7.75, -28.1], [-9.6, -24], [-9.6, -13]]],
    [4, [[49.0, -7.2], [56.4, -13.55], ...COURT_ARC(7.5, 130, 104, 5), [60.2, -7.2]], true],   // the courtyard's garden: round the lawn behind the steps
    [3, [[61.4, -7.2], ...COURT_ARC(7.5, 93, 66, 4), [69.4, -9.8], [67.6, -7.2]], true],
    [2, [...COURT_ARC(7.5, -25, 22, 8), [70.9, -15.2], [71.6, -17.9], [71.25, -19], [68.6, -22.5]], true],
    [1, [[70.8, -24.4], [73.2, -21.3], [74.3, -21.3], [74.3, -27.3]], true],
    [3, [[86.8, -35], [95, -35], [94.6, -30.5], [91, -26], [86.8, -30]]],
    [3, [[92.2, -19.6], [95.4, -16.6], [94.9, -11], [89.5, -9.2], [87.6, -11.6]]],
    [3, [[97.4, -27], [101.7, -27], [102.6, -31], [101, -34.5], [99.8, -32]]],
    // the west side as far as the stream: beside the turning head, outside the rail, between the walk or the bays and the water
    [1, [[111.6, 1.2], [118.4, 0.6], [118.5, 5], [125.7, 14.4], [125.7, 18.2], [122.9, 18], [120.6, 14.5], [118.9, 9], [115.9, 4.4]]],
    [1, [[118.9, 0.6], [119.3, 4.9], [126.5, 14.4], [130.4, 14.4], [128.9, 11], [126.3, 6], [124.6, 2], [123.4, -0.5], [122.6, -4.5], [123.7, -9], [123, -14], [123.9, -21], [124.3, -24.5], [127, -28.9], [128, -34], [128.5, -38.4], [116.9, -38.4], [115, -31], [114.7, -28.7], [118.7, -25], [119.4, -17.4], [116.4, -8.2]]],
    [2, [[117.9, -40.8], [128.6, -40.4], [127.6, -48], [125.9, -56.4], [124.8, -61.5], [124.6, -65.3], [122.9, -61], [118.5, -43.2]]],
    [2, [[119.1, -67.9], [124.2, -66.6], [124.2, -70], [126, -78], [127.2, -89], [125, -96.5], [124.1, -101.5], [123.6, -101.5], [123.2, -95], [122.3, -85], [120.8, -75]]],
  ],
};
// blooms per mix: NV1 wet ground (buttercup, iris, loosestrife), NV2 (poppy, clover, meadowsweet), NV3 (white clover), NV4 (knapweed, daisy)
const NV_LOOK = { 1: { h: 0.62, blooms: ['buttercup', 'knapweed', 'meadowsweet'] }, 2: { h: 0.6, blooms: ['poppy', 'clover', 'meadowsweet'] }, 3: { h: 0.34, blooms: ['clover'] }, 4: { h: 0.52, blooms: ['knapweed', 'daisy', 'buttercup'] } };
function plantSite(S, R) {
  const paved = (x, z) => PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p));
  for (const [x, z, type, s] of PLANT.trees) { const t = tree(TREE_SITE, x, z, s, type); if (t) t.spec = true; }
  for (const [x, z] of PLANT.shrubs) tree(TREE_SITE, x, z, 0.42 + R() * 0.2, 'shrub');
  const nearDoor = (x, z) => SCHOOL.doors.some((d) => d.ext && Math.hypot(d.center.x - x, d.center.z - z) < 1.7);
  const covered = (x, z) => SCHOOL.surfaces.some((f) => f.x0 !== undefined && f.y > 0.12 && f.y < 1.5 && x > f.x0 - 0.5 && x < f.x1 + 0.5 && z > f.z0 - 0.5 && z < f.z1 + 0.5);
  for (const [x0, x1, z0, z1] of PLANT.beds) {
    for (let x = x0; x < x1 - 0.05; x += 0.9) {
      const xb = Math.min(x1, x + 0.9), mx = (x + xb) / 2, mz = (z0 + z1) / 2;
      if (insideFoot(mx, z0) || insideFoot(mx, z1) || nearDoor(mx, mz) || covered(mx, mz)) continue;
      if (z0 < -46 || !paved(mx, mz)) groundQuad(S, 'bark', [[x, z0], [xb, z0], [xb, z1], [x, z1]], 0.08);
      tree(TREE_SITE, mx + (R() - 0.5) * 0.2, mz + (R() - 0.5) * 0.15, 0.3 + R() * 0.08, 'shrub');
    }
  }
  // the native mixes: a sward with tufts and flower heads scattered over it
  const busy = PROP.items.filter((it) => it.g < 0 && ['parkBench', 'picnic', 'litterBin', 'orienteer', 'unitBox'].includes(it.name)).map((it) => [it.x, it.z]);
  for (const [mix, poly, court] of PLANT.nv) {
    const look = NV_LOOK[mix], xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    if (court) { if (mix === 2 || mix === 4) surf(S, 'meadow', poly, 0.035); } else for (let x = Math.min(...xs); x < Math.max(...xs); x += 1) for (let z = Math.min(...zs); z < Math.max(...zs); z += 1) {
      const q = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
      if (!inPoly(x + 0.5, z + 0.5, poly) || insideFoot(x + 0.5, z + 0.5) || q.some(([a, b]) => insideFoot(a, b) || onHard(a, b))) continue;
      // mixes 2 and 4 are tall flowering swards; 1 and 3 stay plain grass under their tufts
      if ((mix === 2 || mix === 4) && !paved(x + 0.5, z + 0.5) && !onBank(x + 0.5, z + 0.5, 0.8)) groundQuad(S, 'meadow', q, 0.015);
    }
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.05) for (let z = Math.min(...zs); z < Math.max(...zs); z += 1.05) {
      const px = x + R() * 0.9, pz = z + R() * 0.9;
      if (!inPoly(px, pz, poly) || insideFoot(px, pz) || onHard(px, pz, 0.4) || nearDoor(px, pz) || covered(px, pz) || paved(px, pz)) continue;
      if (busy.some(([a, b]) => Math.hypot(a - px, b - pz) < 1.1)) continue;
      const y = terrainY(px, pz) - 0.004, k = look.h * (0.72 + R() * 0.5), q = R();
      TUFTS.push([px, y, pz, k, q < 0.42 ? look.blooms[(R() * look.blooms.length) | 0] : q < 0.75 || mix === 3 ? 'grass' : 'meadow', ['#ffffff', '#f3f4dc', '#e6efd8'][(R() * 3) | 0]]);
    }
  }
  // the wildflower meadow from the ballcourt to the old wall, over the sand filter, with its narrow concrete path (both plans)
  const track = [[99.5, -61.3], [104.8, -65.7], [101.7, -81.6], [104.2, -87]], trackFoot = [...lineAside(track, 0.275), ...lineAside(track, -0.275).reverse()], clear = [...lineAside(track, 0.5), ...lineAside(track, -0.5).reverse()];
  const field = [[95.6, -100.1], [117.6, -100.1], [115.1, -88.6], [112.2, -75], [111.9, -74.4], [110.55, -70], [109, -66.5], [105.6, -54.1], [103.4, -54.1], [103.4, -56.7], [99.4, -56.7], [99.4, -54.1], [96.9, -54.1], [96.9, -61.2], [95.6, -61.2]];
  groundPoly(S, 'meadow', field, 0.05); groundPoly(S, 'pathConcrete', trackFoot, 0.07);
  for (const M of [field, [...MEADOW_LINE, [96.9, -61.2]]]) for (let x = Math.min(...M.map((p) => p[0])) + 0.3; x < 117.5; x += 1.1) for (let z = -99.7; z < -54; z += 1.1) {
    const px = x + R(), pz = z + R(); if (!inPoly(px, pz, M) || inPoly(px, pz, clear) || [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].some(([a, b]) => !inPoly(px + a, pz + b, M))) continue; // clear of the path and of the walls
    const y = terrainY(px, pz) - 0.004;
    TUFTS.push([px, y, pz, 0.4 + R() * 0.24, R() < 0.55 ? ['daisy', 'buttercup', 'poppy', 'knapweed', 'clover'][(R() * 5) | 0] : 'meadow', R() < 0.5 ? '#ffffff' : '#f3f4dc']);
  }
}

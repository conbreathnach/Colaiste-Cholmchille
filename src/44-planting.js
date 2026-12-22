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
    [-10.4, 12.3, 'broad', 0.85], [-12.4, 15.0, 'broad', 1.0], [-6.8, 14.3, 'broad', 0.95], [104.4, 13.8, 'broad', 0.95], [107.3, 15.9, 'broad', 1.0], [101.6, 16.3, 'broad', 0.8], [122.0, 14.8, 'broad', 0.95], [120.2, 9.4, 'alder', 0.6],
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
    [16.6, 33.0, -51.3, -50.4], [49.2, 66.0, -50.6, -49.8], [71.6, 73.4, -50.4, -49.6], [83.4, 85.2, -49.9, -49.1]],
  // native vegetation areas: mix number and outline
  nv: [
    [4, [[-17, -13], [-8.5, -13], [-6, -4], [-6.5, 0.5], [-13, 0.5], [-19, -2]]],
    [4, [[-12.5, -24], [-8, -34], [-7, -20], [-10, -12], [-15, -13]]],
    [4, [[50, -7.4], [58.6, -12.2], [61.5, -11.4], [61.5, -7.4]]],
    [3, [[61.5, -7.4], [61.5, -11.4], [66, -12.8], [70, -16], [73.6, -16], [73.6, -7.4]]],
    [2, [[69.6, -16], [70.4, -22], [73.6, -22], [73.6, -16]]],
    [1, [[70.4, -22], [70.6, -25.6], [73.6, -27.6], [73.6, -22]]],
    [3, [[86.8, -35], [95, -35], [94.6, -30.5], [91, -26], [86.8, -30]]],
    [3, [[92.2, -19.6], [95.4, -16.6], [94.9, -11], [89.5, -9.2], [87.6, -11.6]]],
    [3, [[97.4, -27], [101.7, -27], [102.6, -31], [101, -34.5], [99.8, -32]]],
    [1, [[118.9, -27], [124, -32.5], [124.1, -5], [122.4, 0], [119.6, 0], [118.2, -5.5], [119.4, -13], [119.2, -24]]],
    [1, [[116.2, -38.5], [124.4, -38.5], [123.6, -31], [118, -27.8], [115.9, -30.4]]],
    [1, [[118.2, -50], [123.8, -50], [124.8, -40.8], [116.8, -40.8], [116.3, -44.5]]],
    [2, [[121.4, -61], [123.8, -64], [124.6, -51], [121.2, -52]]],
  ],
};
// blooms per mix: NV1 wet ground (buttercup, iris, loosestrife), NV2 (poppy, clover, meadowsweet), NV3 (white clover), NV4 (knapweed, daisy)
const NV_LOOK = { 1: { h: 1.15, blooms: ['#f2cc1c', '#9b3fa8', '#f2cc1c'] }, 2: { h: 1.0, blooms: ['#d8392b', '#c65a8e', '#efe8cc'] }, 3: { h: 0.45, blooms: ['#f4f3ea'] }, 4: { h: 0.85, blooms: ['#8f4fb0', '#f4f3ea', '#e8c230'] } };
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
  for (const [mix, poly] of PLANT.nv) {
    const look = NV_LOOK[mix], xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]), court = paved(poly[0][0] + 0.5, poly[0][1] - 0.5) && poly[0][0] > 45 && poly[0][0] < 80;
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 1) for (let z = Math.min(...zs); z < Math.max(...zs); z += 1) {
      const q = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
      if (!inPoly(x + 0.5, z + 0.5, poly) || insideFoot(x + 0.5, z + 0.5) || q.some(([a, b]) => insideFoot(a, b) || onHard(a, b))) continue;
      if (!court && paved(x + 0.5, z + 0.5)) continue;
      // mixes 2 and 4 are tall flowering swards; 1 and 3 stay plain grass under their tufts (over paving, a grass bed)
      if (mix === 2 || mix === 4) groundQuad(S, 'meadow', q, court ? Y_PAVE + 0.012 : 0.015);
      else if (court) groundQuad(S, 'grass', q, Y_PAVE + 0.012);
    }
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.55) for (let z = Math.min(...zs); z < Math.max(...zs); z += 1.55) {
      const px = x + R() * 1.1, pz = z + R() * 1.1;
      if (!inPoly(px, pz, poly) || insideFoot(px, pz) || onHard(px, pz, 0.4) || nearDoor(px, pz) || covered(px, pz) || (!court && paved(px, pz))) continue;
      if (busy.some(([a, b]) => Math.hypot(a - px, b - pz) < 1.1)) continue;
      const y = court ? Y_PAVE : terrainY(px, pz) - 0.004, k = look.h * (0.75 + R() * 0.5);
      putX('nvTuft', px, y, pz, R() * 6, R() < 0.5 ? '#ffffff' : '#d5e0b0', [k, k, k]);
      if (R() < 0.45) putX('nvBloom', px + 0.2, y, pz + 0.1, R() * 6, look.blooms[(R() * look.blooms.length) | 0], [1, k, 1]);
    }
  }
  // the wildflower meadow over the sand filter, and the low stone wall between it and the right of way
  groundQuad(S, 'meadow', [[97.5, -96], [114, -96], [109.8, -67], [97.5, -67]], 0.03);
  const M = [[97.5, -96], [114, -96], [110, -79], [97.5, -79]];
  for (let x = 98; x < 114; x += 1.8) for (let z = -95.5; z < -79; z += 1.8) {
    const px = x + R(), pz = z + R(); if (!inPoly(px, pz, M)) continue;
    const y = terrainY(px, pz) - 0.004;
    if (R() < 0.5) putX('nvTuft', px, y, pz, R() * 6, '#e6e4b4', [0.6, 0.65, 0.6]);
    putX('nvBloom', px + 0.25, y, pz - 0.2, R() * 6, ['#f4f3ea', '#e8c230', '#d8392b', '#8f4fb0', '#5873c8'][(R() * 5) | 0], [1, 0.55, 1]);
  }
  groundKerb(S, [[110.4, -69.6], [113, -76], [117.3, -97]], 0.4, 0.6, 'fieldStone');
  // the planter in the middle of the stone ring
  for (let k = 0; k < 7; k++) { const a = k * 0.9; putX('nvTuft', 61.5 + Math.cos(a) * 1.3, 0.5, -18.4 + Math.sin(a) * 1.3, a, '#ffffff', [0.9, 0.7, 0.9]); }
}

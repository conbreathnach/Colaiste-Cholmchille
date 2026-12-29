// ---------------------------------------------------------------------------
// The real levels of the site, from the approved site layout plan (spot levels), the landscape plan and the elevations
// ---------------------------------------------------------------------------
// The site is drawn by code that knows a flat reference: paving at 0.10, roads at 0.03, grass at 0, the ground behind the
// school at -1.45 (30-world.js, 40-site.js). While that code runs (LEVELS.flat = true) every height it asks for is flat, and
// what it builds is lifted on the way out by siteLift(x, z) = real level - flat level: meshes in Part.build, props, signs and
// plants as they are registered. Everything else (the land, the buildings, people, cars, the walker) asks for the real level.
const LEVELS = { flat: false, old: false, ready: false, tri: null, cell: null };
const LEVEL_OFF = { r: 0.03, p: 0.1, c: 0.06, a: 0.045, g: 0 }; // what the flat reference has there: road, paving, brushed concrete, car park, ground
// The wall of salvaged stone at the entrance, along its middle: x, z, footpath outside, ground inside. It holds the ground of the turning head.
const GATE_WALL = [[16.3, 3.2, 0.59, 0.57], [6.64, 11, 0.63, 0.16], [5.5, 10.3, 0.635, 0.14], [4.6, 9.47, 0.64, 0.125], [3.1, 7.04, 0.655, 0.1], [2, 5.9, 0.665, 0.085], [0, 3.9, 0.685, 0.055], [-2, 2.53, 0.7, 0.02], [-4, 1.56, 0.72, -0.01],
  [-6, 0.88, 0.737, -0.045], [-8, 0.46, 0.755, -0.09], [-9.4, 0.33, 0.765, -0.12], [-11.3, 0.46, 0.78, -0.2], [-13, 0.8, 0.795, -0.28], [-14.5, 1.36, 0.815, -0.36], [-16.3, 2.27, 0.855, -0.45], [-18, 3.24, 0.91, -0.53], [-19.65, 4.69, 0.97, -0.6],
  [-20.86, 5.96, 1.02, -0.63], [-22, 7.56, 1.08, -0.65], [-22.78, 9.29, 1.135, -0.63], [-23.44, 11.1, 1.18, -0.6], [-23.84, 12.9, 1.23, -0.52], [-23.96, 15, 1.29, -0.4], [-24.2, 16.4, 1.38, -0.3], [-24.49, 17.15, 1.45, -0.23], [-25.1, 18.1, 1.58, -0.12]];
const GATE_PAVED = 10; // so many of its points have paving on both sides, the rest the garden inside
// The wall of the east yard: x, z, yard inside, ground outside.
const YARD_WALL = [[-6, 0.4, -0.04, -0.12], [-6, -7.4, -0.1, -0.14], [-9.2, -7.7, -0.14, -0.16], [-9.2, -23.9, -0.16, -0.2], [-7.3, -28, -0.14, -0.22], [-2.9, -38.1, -0.06, -0.2]];
const DRAIN = [[-27.1, 16.7], [-24, 7.4], [-19.4, -4.4], [-14.6, -18.5], [-9.35, -28.2], [-6.1, -34], [-4.8, -39.6], [-4.06, -43.2]]; // open drain inside the east wall
// Field and strip behind the school: one plane fits the printed levels there within 2 cm
const fieldPlane = (x, z) => -1.523 + 0.0078 * (z + 62.7) - (x > 77.3 ? 0.01086 : 0.0031) * (x - 77.3);
const LEVEL_LINES = [ // [surface, spacing of the points along the line, [x, z, level], ...]: straight falls between the points
  // R336: 29.907 and 27.901 printed on the centre line, 27.853 on the edge at the exit; it eases into the land at both ends
  ['r', 6, [-60, 24.4, 2.06], [-42, 24.4, 1.97], [-26, 24.4, 1.81], [114.4, 24.4, -0.3], [124, 24.4, -0.43], [136, 24.4, -0.52], [160, 24.4, -0.56]],
  ['r', 4, [-60, 20.6, 2.06], [-45, 20.6, 1.94], [-26, 20.6, 1.76], [114.4, 20.6, -0.35], [124, 20.6, -0.48], [136, 20.6, -0.565], [150, 20.6, -0.6], [160, 20.6, -0.56]],
  ['r', 6, [-60, 28.2, 2.06], [-45, 28.2, 1.94], [-26, 28.2, 1.76], [114.4, 28.2, -0.35], [124, 28.2, -0.48], [136, 28.2, -0.565], [150, 28.2, -0.6], [160, 28.2, -0.56]],
  ['g', 6, [-60, 29.6, 2.03], [-45, 29.6, 1.91], [-26, 29.6, 1.73], [114.4, 29.6, -0.38], [127.5, 29.6, -0.55], [131, 29.6, -0.95], [136.6, 29.6, -0.95], [140.5, 29.6, -0.62], [150, 29.6, -0.63], [160, 29.6, -0.59]],
  ['g', 10, [-60, 36, 1.35], [-40, 36, 1.25], [-20, 36, 1.1], [20, 36, 0.85], [40, 36, 0.75], [60, 36, 0.5], [80, 36, 0.2], [100, 36, -0.05], [118, 36, -0.25], [127, 36, -0.3], [131.3, 36, -0.7], [137.2, 36, -0.7], [142, 36, -0.35], [160, 36, -0.3]],
  // the verge between the R336 and the lane falls from the one to the other between z 19.4 and the kerb
  ['g', 4, [-60, 19.08, 2.01], [-45, 19.08, 1.89], [-38, 19.08, 1.82]], ['g', 0.9, [-38, 19.08, 1.82], [-28.6, 19.08, 1.73]], ['p', 1, [-28.6, 19.08, 1.83], [-26.4, 19.2, 1.79], [-25.6, 19.4, 1.76], [-25, 19.2, 1.7], [-24.75, 18.6, 1.63]],
  ['g', 1, [-25.5, 18.25, -0.15], [-26.4, 18.35, -0.2], [-27.4, 18.35, -0.2], [-28, 18.4, 0], [-28.7, 18.4, 0.75], [-29.4, 18.4, 1.15], [-33, 18.4, 1.5], [-37.5, 18.4, 1.62]], // the ground south of the pier and of the old wall along the road
  ['g', 2, [-4, 19.4, 1.4], [2, 19.4, 1.31], [43, 19.4, 0.693], [90.7, 19.4, -0.025], [94, 19.4, -0.075], [101, 19.4, -0.18]],
  ['g', 2, [2, 17.35, 0.573], [43, 17.35, 0.68], [90.7, 17.35, 0.37], [94, 17.35, 0.31]],
  // the east turning head: way in from the main road (29.418 printed) and way out to the lane
  ['r', 3, [-24.4, 19.6, 1.65], [-12.4, 20, 1.51]], ['r', 3, [-23, 17.6, 1.43], [-14.8, 17.4, 1.39]], ['r', 3, [-22.6, 15.3, 1.22], [-15.25, 15.3, 1.22]],
  ['r', 2, [-4.63, 12.7, 0.595], [-4.3, 14.6, 0.58], [-3.4, 16.2, 0.585], [-1.2, 17, 0.59], [1.9, 17.2, 0.6]], ['r', 2, [-0.4, 5.6, 0.62], [2.7, 9.9, 0.58], [5.2, 12.35, 0.548], [7.9, 13, 0.55]], ['g', 4, [-9.8, 14.6, 1.05], [-9, 18.4, 1.34]],
  // the set-down lane: 28.763, 28.879 and 28.568 printed, falling a little to the bays; the paving along it
  ['r', 6, [3.1, 17.2, 0.605], [43, 17.2, 0.7085], [90.7, 17.2, 0.4], [92, 17.2, 0.385]],
  ['r', 6, [10.25, 10.7, 0.53], [43, 10.7, 0.611], [86, 10.7, 0.335], [90, 10.7, 0.305]],
  ['p', 6, [7.9, 13, 0.62], [10.25, 10.45, 0.6], [43, 10.45, 0.68], [62.8, 10.45, 0.55], [75.4, 9.85, 0.46], [85, 9.85, 0.405]],
  ['p', 3, [16.7, 7.6, 0.6], [23, 7.6, 0.59], [35.2, 7.6, 0.547], [45.2, 7.6, 0.52], [61, 7.6, 0.41], [70, 7.6, 0.32]],
  // the line of the entrance rail and the fronts of the 1955 school (section A-A)
  ['p', 3, [16.6, 3.2, 0.57], [23, 3.2, 0.55], [30, 3.2, 0.52], [37.3, 3.2, 0.5]],
  ['p', 3, [37.3, 5, 0.5], [45.2, 5, 0.48]], ['p', 3, [45.2, 3.46, 0.475], [50, 3.46, 0.47], [61, 3.46, 0.33], [70, 3.46, 0.22], [73, 3.46, 0.18]],
  ['p', 2, [73, 6.9, 0.17], [77, 6.9, 0.13], [83.4, 6.9, 0.11]],
  // the school's own yard: down to the main entrance (28.221) and along the east wing
  ['p', 3, [14.75, -8.8, 0], [25, -8.8, 0.02], [37.3, -8.8, 0.02]], ['p', 4, [14.75, -12.85, -0.02], [39.2, -12.85, -0.02]],
  ['p', 3, [8.1, -4.2, -0.02], [14.75, -4.2, -0.01], [14.75, -8.8, 0]], ['p', 3, [-0.4, 0.35, -0.02], [8.1, 0.35, -0.02], [8.1, -4.2, -0.02]],
  ['p', 2, [37.3, 3.2, 0.5], [37.3, -1, 0.31], [37.3, -6.85, 0.06], [39.2, -6.85, 0], [39.2, -9, -0.01]],
  // the east yard (28.05) and the way along the east wing
  ['p', 3, [-0.4, 0.35, -0.02], [-0.4, -7.7, -0.02]], ['c', 4, [-0.4, -7.7, -0.02], [-0.4, -46, -0.02]], ['c', 4, [-7.6, -9, -0.13], [-7.6, -21.7, -0.15]],
  // staff entrance, west side of the 1955 school and the way to the car park gate (27.755)
  ['p', 2, [83.4, 6.9, 0.11], [83.4, 2.7, -0.03], [82.3, 2.7, -0.03], [82.3, -9.6, -0.05]], ['p', 2, [86, 3.7, -0.12], [90, 3.7, -0.24], [94, 3.2, -0.31], [98, 2.2, -0.4]], ['p', 2, [85.2, -8.65, -0.05], [93, 0, -0.45], [98, -1.2, -0.54]],
  // west turning head
  ['r', 2, [92, 17.2, 0.385], [95.08, 17, 0.25], [97, 15.9, 0.13], [98.66, 13.84, 0], [99.53, 11.77, -0.1], [101.12, 10.22, -0.2], [103.5, 9.31, -0.32], [105.9, 9.47, -0.41], [108.9, 11.38, -0.43], [110.45, 14.95, -0.4]],
  ['r', 2, [85.1, 10.7, 0.34], [87.95, 12.97, 0.365], [90, 12.4, 0.33], [91.8, 10.85, 0.22], [93, 8.72, 0.08], [94.3, 6.8, -0.08], [96, 5.18, -0.21], [98, 3.85, -0.34], [100, 2.83, -0.45], [101.4, 1.25, -0.51], [101.9, -0.4, -0.555]], ['r', 3, [102.1, 5, -0.45], [105, 4.5, -0.47], [108.25, 0.3, -0.555]],
  ['r', 2, [108.25, 0.3, -0.555], [109.1, 2.1, -0.54], [110.83, 3.75, -0.53], [112.9, 5.18, -0.52], [114.96, 7.4, -0.505], [116.7, 10.42, -0.49], [117.5, 13.36, -0.48], [117.82, 16.06, -0.465], [118.7, 18.2, -0.45], [120.6, 19.85, -0.44]],
  ['p', 2, [110.2, 0.1, -0.47], [111.94, 2.4, -0.45], [115.28, 5, -0.43], [118, 9.15, -0.41], [119.25, 13.36, -0.39], [119.97, 16.86, -0.37], [122.7, 19.2, -0.39]], ['g', 2, [111.4, 0.8, -0.62], [115.9, 4.4, -0.6], [118.7, 8.8, -0.57], [120, 13.3, -0.55], [120.7, 16.5, -0.54], [123.2, 18.4, -0.58]],
  // car park (27.240, 26.713, 26.399) and right of way (26.124, 25.541)
  ['a', 3, [101.9, -0.4, -0.54], [101.9, -2.75, -0.645], [102.05, -5, -0.71], [102.05, -13.1, -0.95], [102.05, -26.7, -1.25], [103.9, -33.6, -1.4], [106.6, -43.3, -1.61], [108.4, -49, -1.74], [109.6, -55.7, -1.85], [112.2, -67, -2]],
  ['a', 4, [105, 0, -0.545], [105.1, -13.1, -0.96], [105.1, -26.7, -1.265], [107.8, -36.9, -1.49], [112, -51.6, -1.81], [115.3, -67, -2]],
  ['a', 3, [108.1, -0.4, -0.555], [108.1, -13.1, -0.97], [108.1, -26.7, -1.28], [109.05, -29.86, -1.345], [112.45, -41.8, -1.6], [113.17, -44.3, -1.655], [118.2, -66.5, -2.01]],
  ['g', 3, [96, -2.75, -0.67], [96, -11.6, -0.93], [97.15, -11.7, -0.94], [97.15, -26.8, -1.28], [99.2, -32.4, -1.42], [101.9, -42.1, -1.63], [103.6, -48.9, -1.76]],
  ['g', 3, [113, -2.6, -0.76], [113, -26.8, -1.36], [113.8, -28.6, -1.4], [117.2, -40.8, -1.66], [118, -43.2, -1.71], [123, -65.5, -2.12]],
  ['g', 3, [95, -2.75, -0.6], [95, -11.6, -0.85], [94.6, -18.5, -0.85], [92.7, -24.2, -0.5], [94.9, -27.8, -0.8]], ['g', 3, [96.9, -49, -1.63], [96.9, -53.9, -1.68], [96.9, -61, -1.74]],
  ['a', 4, [112.2, -67, -2], [110.9, -69.9, -2.01], [112.55, -75, -2.08], [115.45, -88.6, -2.45], [118.5, -102.4, -2.88]], ['a', 4, [118.3, -67, -2.02], [120.4, -75, -2.12], [121.9, -85, -2.4], [122.9, -95, -2.7], [123.2, -102.6, -2.9]],
  // the outer edge of the walk beside the bays; the bank of the stream beyond it: 38-stream.js. The verge and the field on the other side of the stream (spot levels of the survey)
  ['g', 2.5, [118.6, 0.3, -0.84], [118.5, -0.4, -0.84], [116.05, -8.2, -0.96], [119, -17.5, -1.23], [118.25, -24.7, -1.4], [114.8, -28, -1.42]],
  ['g', 2, [123.2, 18.4, -0.58], [126, 19.05, -0.51], [130, 19.05, -0.55], [137.5, 19.15, -0.58]], ['g', 5, [137.5, 19.15, -0.58], [150, 19.1, -0.6], [157, 19, -0.6]], ['g', 5, [138.2, 18.1, -1.1], [146, 18, -1.1], [157, 17.3, -1]], ['g', 5, [141, 16.3, -1.45], [147, 16.3, -1.35]],
  ['g', 12, [136.7, 13.6, -2.22], [138.3, 12.2, -2.27], [142.2, 12.3, -2.18], [146.1, 11.6, -1.99]], ['g', 12, [135.2, 8.1, -2.27], [138.3, 7.6, -2.27], [142, 6.5, -1.95], [145.2, 5.8, -1.53]],
  ['g', 5, [122.5, -106, -3], [121.4, -113, -3.1], [123, -125, -3.3]], ['g', 5, [129, -106, -3.05], [128, -113, -3.15], [131, -125, -3.3]],
  ['g', 12, [140, 0, -2.05], [140, -20, -2.15], [140, -60, -2.4], [140, -100, -2.85], [140, -125, -3.1]], ['g', 12, [160, 12, -0.85], [160, 0, -1], [160, -20, -1.3], [160, -40, -1.6], [160, -60, -1.8], [160, -80, -2], [160, -100, -2.3], [160, -125, -2.75]],
  // outside the old wall to the east: the fields as sections A-A, B-B, D-D and G-G cut them
  ['g', 5, [-29.3, 18, 1.1], [-28.3, 14, 0.2], [-26, 6, -0.5], [-21.4, -10, -0.62], [-17.1, -20.8, -0.7], [-11.9, -30, -0.72], [-10.2, -34.4, -0.4], [-8.4, -42, -0.5], [-5.9, -47.5, -0.55], [-5.2, -51.7, -0.45], [-4.9, -62, -0.45], [-4, -73, -0.85], [-2, -84.5, -1.95], [0, -95, -2.4], [1.2, -106, -2.7]],
  ['g', 5, [-27.2, 17.6, -0.35], [-26.2, 14, -0.6], [-24.2, 5.5, -0.65], [-19.8, -10, -0.65], [-15.4, -20.8, -0.66], [-10.2, -30, -0.66], [-8.6, -34.4, -0.6], [-6.8, -42, -0.5], [-4.6, -47, -0.45], [-3.6, -51.7, -0.42]],
  ['g', 5, [-24.6, 12.5, -0.62], [-21.4, 3, -0.65], [-17.2, -5, -0.62], [-12.8, -18.5, -0.6], [-7.9, -28.6, -0.45], [-4.6, -35, -0.4], [-3.6, -40, -0.4], [-3.1, -45.5, -0.4], [-3.2, -50.4, -0.42]],
  ['g', 12, [-44, 14, 0.75], [-40, 0, 0.1], [-32, -20, -0.5], [-30, -30, -0.7], [-28, -37, -0.2], [-24.6, -51.7, -0.55], [-20, -62, -0.2], [-20, -70, -0.7], [-20, -77, -0.95], [-20, -81, -1.38], [-20, -84.4, -2.1], [-20, -101, -2.6], [-20, -125, -2.9]],
  ['g', 12, [-60, 14, 1.3], [-60, 0, 0.75], [-60, -20, 0.35], [-60, -40, -0.25], [-60, -60, -0.9], [-60, -80, -1.7], [-60, -100, -2.45], [-60, -125, -3.05]],
  ['g', 12, [1, -107, -2.6], [40, -107, -2.45], [80, -107, -2.7], [112, -106, -2.85]], ['g', 14, [-40, -125, -2.95], [0, -125, -2.8], [40, -125, -2.85], [80, -125, -3.1], [104, -125, -3.35]],
];
// the old wall on the east side of the ground behind the school, by z; the field outside and the ground inside meet under it
const WALL_EAST = [[-28.6, 18.7], [-24.8, 5], [-20.6, -10], [-16.3, -20.8], [-11.1, -30], [-9.4, -34.4], [-7.6, -42], [-5.1, -47.5], [-4.4, -51.7], [-4.1, -62], [-3.2, -73], [-1.2, -84.5], [0.75, -95], [2, -105.2]];
// the old wall on the south side holds the field: the land beyond it lies lower (landscape plan, section A-A)
const WALL_SOUTH = [[2, -105.2], [22, -104.4], [44, -103.8], [69.5, -103.4], [118.4, -102.2]];
const southWallZ = (x) => { let i = 1; while (i < WALL_SOUTH.length - 1 && x > WALL_SOUTH[i][0]) i++; const [a, za] = WALL_SOUTH[i - 1], [b, zb] = WALL_SOUTH[i]; return za + (zb - za) * clamp((x - a) / (b - a), 0, 1); };
const BANK_TOP = [[-0.48, -40], [-0.48, -62], [-0.92, -73], [-1.95, -84.5], [-2.02, -106]]; // [level, z] inside that wall

// The ground at the west wall of the special needs wing: [level, z] (drawing 2402, and 2100 section C-C). In front of the two new doors the play area lies
// level with the floor; there the drawings have the ground of the survey, 0.24 lower. From the wall it falls away 1 in 21, inside the rail and beside it.
const WING_LINE = [[-0.012, -9.6], [-0.012, -22.4], [-0.25, -24.6], [-0.28, -25.2], [-0.82, -27], [-0.82, -29.9]], playY = (x, z) => alongLine(WING_LINE, z) - 0.0475 * (x - 85.5);
const PLAY_RAIL = [[85.36, -29.85], [92.05, -21.45], [86.95, -9.74]];

function levelPoints() {
  const P = [], run = (pts, step) => pts.forEach(([x, z, y], i) => {
    if (!i) { P.push([x, z, y]); return; }
    const [u, w, v] = pts[i - 1], n = Math.max(1, Math.round(Math.hypot(x - u, z - w) / step)); for (let k = 1; k <= n; k++) P.push([u + ((x - u) * k) / n, w + ((z - w) * k) / n, v + ((y - v) * k) / n]);
  });
  // a line of points beside another line, `o` metres to the left of its direction as seen on the plan, with the level that applies there
  const beside = (pts, o, level) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1;
    let nx = u[1] / lu + v[1] / lv, nz = -(u[0] / lu + v[0] / lv); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const m = 1 / Math.max(0.6, i && i < pts.length - 1 ? Math.abs(nx * v[1] - nz * v[0]) / lv : 1); return [p[0] + nx * o * m, p[1] + nz * o * m, level(p, i)];
  });
  // walls that hold ground: two lines close together, so that the steep piece between them stays inside the wall
  run(beside(GATE_WALL, 0.2, (p) => p[2] - LEVEL_OFF.p), 0.6); run(beside(GATE_WALL, -0.2, (p, i) => p[3] - (i < GATE_PAVED ? LEVEL_OFF.p : 0)), 0.6);
  run(beside(YARD_WALL, 0.2, (p) => p[3]), 1.2); run(beside(YARD_WALL, -0.2, (p, i) => p[2] - (i < 2 ? LEVEL_OFF.p : LEVEL_OFF.c)), 1.2);
  for (const o of [-0.45, 0.45]) run(beside(DRAIN, o, (p) => -1.02 - 0.05 * clamp((18 - p[1]) / 60, 0, 1)), 1.4);
  for (const [kind, step, ...pts] of LEVEL_LINES) run(pts.map(([x, z, y]) => [x, z, y - LEVEL_OFF[kind]]), step);
  // the east turning head, level across: from the main road down to the lane, round its island by angle
  for (const [a, y] of [[180, 1.15], [195, 1.06], [215, 0.955], [235, 0.83], [252, 0.73], [275, 0.68], [300, 0.645], [320, 0.62]]) {
    const c = Math.cos((a * Math.PI) / 180), n = Math.sin((a * Math.PI) / 180); run([[-9.8 + 12.5 * c, 14.6 + 12.5 * n, y - 0.03], [-9.8 + 5.5 * c, 14.6 + 5.5 * n, y - 0.03]], 3);
  }
  for (const z of [-9.6, -12, -14.4, -16.8, -19.2, -21.45, -22.4, -23.5, -24.6, -25.2, -26.1, -27, -28.4]) { // under the play area and just outside its rail
    const [a, t, b] = PLAY_RAIL, e = 0.3 + (z > t[1] ? lerp(t[0], b[0], (t[1] - z) / (t[1] - b[1])) : lerp(t[0], a[0], (t[1] - z) / (t[1] - a[1]))), n = Math.ceil((e - 85.45) / 2.4); for (let i = 0; i <= n; i++) { const x = lerp(85.45, e, i / n); P.push([x, z, playY(x, z) - 0.11]); }
  }
  for (let z = -61; z > -104; z -= 6) P.push([96.9, z, fieldPlane(96.9, z) - 0.05]); // the meadow meets the field there
  BANK_ROWS.forEach((r, i) => { if (i % 2 === 0 || i === BANK_ROWS.length - 1) for (const p of [r[0], r[r.length - 1]]) P.push([p[0], p[2], p[1]]); }); // both sides of the stream's bank
  return P;
}
// Delaunay triangles over the points [x, z, y] (Bourke's sweep); between three points the ground is even
function levelTriangles(P) {
  const n = P.length, R = mulberry32(77), X = P.map((p) => p[0] + (R() - 0.5) * 2e-4), Z = P.map((p) => p[1] + (R() - 0.5) * 2e-4); X.push(-4000, 4000, 0); Z.push(-3000, -3000, 5000);
  const circ = (i, j, k) => {
    const ax = X[j] - X[i], az = Z[j] - Z[i], bx = X[k] - X[i], bz = Z[k] - Z[i], d = 2 * (ax * bz - az * bx), a = ax * ax + az * az, b = bx * bx + bz * bz, x = (bz * a - az * b) / d, z = (ax * b - bx * a) / d;
    return { i, j, k, x: X[i] + x, z: Z[i] + z, r: x * x + z * z };
  };
  let open = [circ(n, n + 1, n + 2)]; const done = [];
  for (const c of P.map((_, i) => i).sort((a, b) => X[a] - X[b])) {
    const keep = [], E = new Map(), side = (a, b) => { const k = a < b ? a * 8192 + b : b * 8192 + a; if (E.has(k)) E.delete(k); else E.set(k, [a, b]); };
    for (const t of open) { const dx = X[c] - t.x, dz = Z[c] - t.z; if (dx > 0 && dx * dx > t.r) done.push(t); else if (dx * dx + dz * dz < t.r) { side(t.i, t.j); side(t.j, t.k); side(t.k, t.i); } else keep.push(t); }
    for (const [a, b] of E.values()) keep.push(circ(a, b, c)); open = keep;
  }
  return done.concat(open).filter((t) => t.i < n && t.j < n && t.k < n).map((t) => [t.i, t.j, t.k]);
}
const LEVEL_BOX = [-60, 160, -125, 36], LEVEL_CELL = 4;
function buildLevels() {
  const seen = new Set(), P = levelPoints().filter(([x, z]) => { const k = Math.round(x * 10) + ':' + Math.round(z * 10); return !seen.has(k) && seen.add(k); }), nx = Math.ceil((LEVEL_BOX[1] - LEVEL_BOX[0]) / LEVEL_CELL);
  const cell = Array.from({ length: nx * Math.ceil((LEVEL_BOX[3] - LEVEL_BOX[2]) / LEVEL_CELL) }, () => []), T = [];
  for (const t of levelTriangles(P)) { // for each triangle: one corner, and the two weights and the level as planes over x and z
    const [a, b, c] = t.map((i) => P[i]), d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(d) < 1e-7) continue;
    const k = T.length; T.push(a[0], a[1], a[2], (c[1] - a[1]) / d, -(c[0] - a[0]) / d, -(b[1] - a[1]) / d, (b[0] - a[0]) / d, b[2] - a[2], c[2] - a[2]);
    const [i0, i1, j0, j1] = [Math.min(a[0], b[0], c[0]) - LEVEL_BOX[0], Math.max(a[0], b[0], c[0]) - LEVEL_BOX[0], Math.min(a[1], b[1], c[1]) - LEVEL_BOX[2], Math.max(a[1], b[1], c[1]) - LEVEL_BOX[2]].map((v) => Math.floor(v / LEVEL_CELL));
    for (let j = j0; j <= Math.min(j1, cell.length / nx - 1); j++) for (let i = i0; i <= Math.min(i1, nx - 1); i++) cell[j * nx + i].push(k);
  }
  LEVELS.tri = new Float64Array(T); LEVELS.cell = cell; LEVELS.nx = nx; LEVELS.ready = true; LEVELS.last = 0; LEVELS.points = P;
}
// level between the points
function pointLevel(x, z) {
  if (!LEVELS.ready) buildLevels();
  x = clamp(x, LEVEL_BOX[0] + 1e-3, LEVEL_BOX[1] - 1e-3); z = clamp(z, LEVEL_BOX[2] + 1e-3, LEVEL_BOX[3] - 1e-3);
  const T = LEVELS.tri, at = (k, e) => { const dx = x - T[k], dz = z - T[k + 1], u = dx * T[k + 3] + dz * T[k + 4], v = dx * T[k + 5] + dz * T[k + 6]; return u >= -e && v >= -e && u + v <= 1 + e ? T[k + 2] + u * T[k + 7] + v * T[k + 8] : NaN; };
  let y = at(LEVELS.last, 0); if (y === y) return y;
  const C = LEVELS.cell[Math.floor((z - LEVEL_BOX[2]) / LEVEL_CELL) * LEVELS.nx + Math.floor((x - LEVEL_BOX[0]) / LEVEL_CELL)];
  for (const e of [1e-9, 1e-4, 0.05]) for (const k of C) { y = at(k, e); if (y === y) { LEVELS.last = k; return y; } }
  return 0;
}
// the ground behind the school: its shape is that of the flat reference (30-world.js), on the levels of the field
const YARD_FALL = [[-27.5, -0.92], [-36, -0.92], [-40, -1.06], [-44, -1.27], [-46, -1.36], [-47.8, -1.5], [-50, -1.55]]; // [z, level] on from the play area, from the same drawings
function southLevel(x, z) {
  const Q = fieldPlane(x, z) - 0.05 + 0.05 * smoothstep(-58, -52, z) * smoothstep(60, 80, x);
  let h = -1.19 * smoothstep(-46.2, -47.4, z) + (Q + 1.19) * smoothstep(-50.2, -53.8, z); // paving 1.5 cm below the floor (-1.125) at the lower doors, then down to the printed levels at the grass
  if (x > 70 && z < -26.5 && (x > 70.5 || z < -47.5)) {
    let y = Q; for (let i = 1; i < YARD_FALL.length; i++) { const [za, ya] = YARD_FALL[i - 1], [zb, yb] = YARD_FALL[i]; if (z > zb) { y = ya + (((i === YARD_FALL.length - 1 ? Q : yb) - ya) * (z - za)) / (zb - za); break; } }
    h = lerp(h, y, z > -45 ? smoothstep(84.2, 85.4, x) : z > -47.5 ? 1 : smoothstep(70, 73.4, x));
  }
  if (z < -50.2 && x < 2.85) h = lerp(h, alongLine(BANK_TOP, z), smoothstep(-50.2, -50.4, z) * clamp((2.85 - x) / 4.65, 0, 1)); // it runs up to the old wall
  return h;
}
function southShare(x, z) { // 1 where that shape counts, 0 where the level points do
  const s = southWallZ(x); if (z > -26.5 || z < s - 1.6 || x > 100) return 0;
  const e = z < -50.2 ? alongLine(WALL_EAST, z) : lerp(-0.1, -2.8, smoothstep(-45.6, -46.6, z)), w = lerp(92.5, 96, smoothstep(-34, -37, z)), f = smoothstep(-49, -54, z);
  return smoothstep(e - 0.3, e + 0.3, x) * (1 - smoothstep(lerp(w, 96.7, f), lerp(w + 4, 97.1, f), x)) * smoothstep(-26.5, -28.5, z) * smoothstep(s - 1.6, s - 0.5, z);
}
// ---- the courtyard as the landscape plan draws it: paving that falls from the glass front and the wing to a straight stone wall; behind
// the wall the garden, level with the top of three granite steps round a planter. Printed: 28.00 m at the foot of the ramps beside the
// special needs wing, 28.41 m on their landing, 28.79 m in front of the door of the link ----
const COURT_AT = (r, a) => [61.86 + r * Math.cos((a * Math.PI) / 180), -18.38 + r * Math.sin((a * Math.PI) / 180)]; // round the middle of the planter
const COURT_ARC = (r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => COURT_AT(r, a + ((b - a) * i) / n));
function lineAside(pts, d) { // the line moved sideways by d along (-dz, dx), mitred at the corners
  const dir = (i) => { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return pts.map((p, k) => { const a = dir(Math.max(0, k - 1)), b = dir(Math.min(pts.length - 2, k)), m = [-(a[1] + b[1]), a[0] + b[0]], c = m[1] * a[0] - m[0] * a[1]; return [p[0] + (m[0] * d) / c, p[1] + (m[1] * d) / c]; });
}
const COURTYARD = (() => {
  const at = COURT_AT, arc = COURT_ARC, A = [[68.45, -23.47], [71.76, -19.23], [72.11, -17.77], [70.63, -11.69], [70.23, -9.86], [74.95, -8.02]], B = [[69.61, -24.44], [72.95, -20.16], [73.89, -18.98], [73.52, -17.47], [72.11, -11.32]]; // both edges of the ramps
  const mouth = lineAside([at(7.2, -38), ...A.slice(0, 4)], 0.1), north = [[48.07, -6.85], [56.248, -13.868]], wing = lineAside([B[0], at(16.2, -38)], 0.1);
  // the garden's outline, d further in than the middle of its walls and the outside of the steps
  const green = (d, z, x) => { const n = lineAside(north, d); return [[n[0][0], z], n[1], ...arc(7.2 + d, 137, 132, 1), ...arc(7.06, 131, -27, 32), ...arc(7.2 + d, -28, -33, 1), ...lineAside(mouth, d), ...lineAside(A.slice(3), d).slice(1, 2), [x, -8.02 + d], [x, z]]; };
  const bed = (d, x) => { const w = lineAside(wing, d)[0], k = lineAside(B.slice(0, 2), -0.02 - d), z = (x) => w[1] - 0.7803 * (x - w[0]); return [[k[0][0], z(k[0][0])], [x, z(x)], [x, -20.82 - d], [k[1][0], k[1][1] + 0.1 - d]]; }; // beside the wing
  return {
    A, B, R: [5.3, 5.9, 6.52, 7.1], a0: -38, tread: [0.063, 0.327, 0.59], pot: [2.53, 1.95], wallTop: 0.65,
    walls: [[...north, ...arc(7.2, 137, 132, 1)], [...arc(7.2, -28, -33, 1), ...mouth], wing],   // middle lines
    garden: green(0.05, -6.8, 75), inGarden: green(0.02, -6.7, 75.1), bed: bed(0.05, 74.66), inBed: bed(0.02, 74.8),
    yard: [[45.15, -6.8], [45.15, -14.05], [47.55, -14.05], [47.55, -28.85], [67.2, -28.85], [67.2, -33.8], [70.55, -33.8], ...Array.from({ length: 13 }, (_, i) => { const a = ((270 - i * 15) * Math.PI) / 180; return [70.55 + 1.5 * Math.cos(a), -32.1 + 1.5 * Math.sin(a)]; }), // round the stair tower
      [74.7, -30.6], [74.7, wing[1][1]], wing[0], [B[0][0] + 0.02, B[0][1] + 0.02], [A[0][0] + 0.02, A[0][1] + 0.02], mouth[1], mouth[0], ...arc(5.35, -37.2, 141.2, 36), north[1], [north[0][0], -6.8]],
  };
})();
const inCourt = (x, z) => x > 45 && x < 75.2 && z > -33.9 && z < -6.7;
function courtLevel(x, z) {
  const dx = x - 61.86, dz = z + 18.38, r = Math.hypot(dx, dz);
  if (r > 5.355 && r <= 7.04) { // on the steps: each runs round the ends of the next one; the lawn begins under the edge of the top one
    let a = (Math.atan2(dz, dx) * 180) / Math.PI - COURTYARD.a0; if (a < 0) a += 360;
    const e = Math.min(a, 180 - a); if (e > 1) return COURTYARD.tread[Math.min(r < 5.9 ? 0 : r < 6.52 ? 1 : 2, Math.floor(e / 5))];
  }
  const t = dx * 0.788 - dz * 0.6157, p = dx * 0.6157 + dz * 0.788; // along the wall's line, and across it towards the garden
  if (p > 0 && r > 5.3 && inPoly(x, z, COURTYARD.inGarden)) { // up to the sills of the 1955 school
    const w = 0.6516 * (x - 48.07) + 0.7585 * (z + 6.85), q = 0.9317 * (z + 9.86) - 0.3632 * (x - 70.23);
    return 0.575 + 0.145 * clamp((z + 13) / 6.15, 0, 1) * clamp(w / 2.5, 0, 1) * clamp(q / 2, 0, 1);
  }
  if (p > 0 && t > 9 && inPoly(x, z, COURTYARD.inBed)) { // level with the floor of the wing, down to the ramp at its foot
    const s = 0.615 * (x - 69.61) + 0.788 * (z + 24.44), q = 0.788 * (x - 69.61) - 0.615 * (z + 24.44); return Math.min(-0.02, -0.155 + 0.076 * Math.max(0, s) + 0.3 * Math.max(0, q));
  }
  const d1 = x < 47.6 || z < -28.8 ? 0 : Math.min(x - 47.6, z + 28.8), d2 = p < 0 ? (Math.abs(t) > 5.3 ? -p : Math.hypot(p, 5.3 - Math.abs(t))) : Math.max(0, 5.3 - r);
  return -0.02 - Math.min(0.18, 0.045 * d1, (0.18 * d1) / (d1 + d2 + 1e-6)) - LEVEL_OFF.p;
}
// The real level of the ground at a point, less the covering that the flat reference draws on it.
function siteLevel(x, z) {
  if (inCourt(x, z)) return LEVELS.old ? 0 : courtLevel(x, z); // old: the yard before the works
  const k = southShare(x, z);
  return k >= 1 ? southLevel(x, z) : k <= 0 ? pointLevel(x, z) : lerp(pointLevel(x, z), southLevel(x, z), k);
}
// ==== THREE below ====
// ---- the flat reference, and the lift from it to the real levels ----
const siteHeightF = (x, z) => (LEVELS.flat ? flatHeightF(x, z) : siteLevel(x, z)); // the ground without the stream's channel
const _bed = { x: 0, z: 0, d: 0 };
function streamAt(x, z) { // nearest point of the stream's centre line, and how far it is
  let best = 1e9; const o = _bed;
  for (let i = 0; i < STREAM.length - 1; i++) {
    const [ax, az] = STREAM[i], [bx, bz] = STREAM[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; o.x = px; o.z = pz; o.d = d; }
  }
  return o;
}
function channelLevel(x, z) { // with the stepped bank of the stream (38-stream.js); north of the road and south of the site a channel 1.1 m deep, level across
  const h = siteLevel(x, z); if (x < 112) return h; if (z < 29.1 && z > -103.9) { const y = z < BANK.z1 + 0.15 ? bankY(x, z) : null; return y === null ? h : y; }
  const s = streamAt(x, z); return s.d < 3.6 ? lerp(h, siteLevel(s.x, s.z) - 1.1, 1 - smoothstep(1.2, 3.6, s.d)) : h;
}
// Where the front of the school is surfaced (paving, roads, verges, islands), on a half-metre raster: how far a point is from
// a surface, and how deep inside one. There things stand on the exact level and the drawn ground is sunk a little below it;
// everywhere else they stand on the drawn ground, whose triangles are straight between its grid points.
const HARD = { x0: -34, z0: -28, d: 0.5, nx: 324, nz: 98, out: null, inn: null };
function hardRaster() {
  const { x0, z0, d, nx, nz } = HARD, on = new Uint8Array(nx * nz), E = LANE_ENDS;
  for (const P of [...PAVE_RECTS.map((r) => rectP(...r)), ...PAVE_POLYS, ...E.hard, E.eIslandPoly, E.wIslandPoly, rectP(E.eX, E.wX, E.Z1, E.ZR)]) for (let j = 0; j < nz; j++) {
    const z = z0 + (j + 0.5) * d, X = []; P.forEach(([ax, az], i) => { const [bx, bz] = P[(i + 1) % P.length]; if ((az > z) !== (bz > z)) X.push(ax + ((bx - ax) * (z - az)) / (bz - az)); }); X.sort((a, b) => a - b);
    for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.ceil((X[k] - x0) / d - 0.5)); i < nx && x0 + (i + 0.5) * d <= X[k + 1]; i++) on[j * nx + i] = 1;
  }
  const far = (v) => { // distance in metres to the nearest cell that is `v`
    const D = new Float32Array(nx * nz).fill(99), s = d * Math.SQRT2, see = (k, i, j, a, b, w) => { const u = i + a, t = j + b; if (u >= 0 && t >= 0 && u < nx && t < nz) D[k] = Math.min(D[k], D[t * nx + u] + w); };
    for (let k = 0; k < on.length; k++) if (on[k] === v) D[k] = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; see(k, i, j, -1, 0, d); see(k, i, j, 0, -1, d); see(k, i, j, -1, -1, s); see(k, i, j, 1, -1, s); }
    for (let j = nz - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const k = j * nx + i; see(k, i, j, 1, 0, d); see(k, i, j, 0, 1, d); see(k, i, j, 1, 1, s); see(k, i, j, -1, 1, s); }
    return D;
  };
  HARD.out = far(1); HARD.inn = far(0);
}
function hardAt(A, x, z) { // between the raster's points
  const { x0, z0, d, nx, nz } = HARD, u = (x - x0) / d - 0.5, v = (z - z0) / d - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i > nx - 2 || j > nz - 2) return A === HARD.out ? 99 : 0;
  const s = u - i, t = v - j, k = j * nx + i; return (A[k] * (1 - s) + A[k + 1] * s) * (1 - t) + (A[k + nx] * (1 - s) + A[k + nx + 1] * s) * t;
}
function exactShare(x, z) { // 1 on and beside those surfaces, 0 where things stand on the drawn ground
  if (z > 19.2 || inCourt(x, z)) return 1; if (z < -27) return 0; if (!HARD.out) hardRaster();
  const s = clamp(2 - hardAt(HARD.out, x, z), 0, 1); if (s <= 0) return 0;
  return s * smoothstep(-27, -25, z) * (x > 95 ? lerp(1, smoothstep(2, 4, z), clamp(x - 95, 0, 1)) : 1); // the car park is laid on the drawn ground
}
// What the ground drawn at a grid point is lowered to: under surfaces, and beside the walls that hold ground, so that no earth
// shows on their low side.
function sunkLevel(x, z, y, cell) {
  if (inCourt(x, z)) return -0.8; // everything there is drawn: paving, steps, garden
  for (const [W, off] of [[GATE_WALL, (i) => (i < GATE_PAVED ? LEVEL_OFF.p : 0)], [YARD_WALL, () => 0]]) for (let i = 1; i < W.length; i++) {
    const a = W[i - 1], b = W[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) > cell * 1.45) continue;
    y = Math.min(y, W === GATE_WALL ? lerp(a[3] - off(i - 1), b[3] - off(i), t) : Math.min(lerp(a[2] - (i < 2 ? LEVEL_OFF.p : LEVEL_OFF.c), b[2] - (i < 2 ? LEVEL_OFF.p : LEVEL_OFF.c), t), lerp(a[3], b[3], t)));
  }
  const road = z > 20.6 && z < 28.2; if (!road && (z <= -25 || x < HARD.x0 || x > HARD.x0 + HARD.nx * HARD.d)) return y; if (!HARD.inn) hardRaster();
  const deep = road ? Math.min(z - 20.6, 28.2 - z) + 0.4 : hardAt(HARD.inn, x, z);
  return deep > 0.3 && exactShare(x, z) >= 1 ? y - Math.min(0.09, (deep - 0.3) * 0.06) : y; // by and by, so that the ground beside them stays where it is
}
// Is a piece of the drawn ground out of sight under one of the new surfaces, and in the view before the works under the old yard?
function hiddenGround(x0, x1, z0, z1) {
  if (inCourt(x0, z0) && inCourt(x1, z1)) return true; if (x0 < -2.7 || x1 > 96.7 || z0 < -9.7 || z1 > 16.9) return false;
  const K = [[x0 - 0.3, z0 - 0.3], [x1 + 0.3, z0 - 0.3], [x0 - 0.3, z1 + 0.3], [x1 + 0.3, z1 + 0.3]];
  return [...PAVE_RECTS.map((r) => rectP(...r)), ...PAVE_POLYS, ...LANE_ENDS.hard].some((P) => K.every(([x, z]) => inPoly(x, z, P)));
}
function drawnLift(x, z) { // from the flat reference's drawn ground to the real one
  for (let L = TERRAIN_LV.length - 1; L >= 0; L--) {
    const T = TERRAIN_LV[L], R = T.rect; if (x < R[0] || x > R[1] || z < R[2] || z > R[3]) continue;
    const i = gridCell(T.xs, x), j = gridCell(T.zs, z), n = T.xs.length, k = j * n + i, m = k + n, A = T.real, B = T.flat;
    if (T.off && T.off[k]) { const y = bankY(x, z); if (y !== null) return y - terrainY(x, z, 'flat'); }
    const a = A[k] - B[k], b = A[k + 1] - B[k + 1], c = A[m] - B[m], d = A[m + 1] - B[m + 1]; if (!(a + b + c + d < 1e9)) continue;
    if (T.dip[k] || T.dip[k + 1] || T.dip[m] || T.dip[m + 1]) return siteLevel(x, z) - flatHeightF(x, z); // beside the building the ground dips under the walls
    const u = (x - T.xs[i]) / (T.xs[i + 1] - T.xs[i]), v = (z - T.zs[j]) / (T.zs[j + 1] - T.zs[j]);
    return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
  }
  return z > 19.2 ? siteLevel(x, z) - flatHeightF(x, z) : 0;
}
function siteLift(x, z) {
  const s = exactShare(x, z); if (s <= 0) return drawnLift(x, z);
  const e = siteLevel(x, z) - flatHeightF(x, z); return s >= 1 ? e : lerp(drawnLift(x, z), e, s);
}
// Switches between the two. On the way out of the flat reference all that was registered in it meanwhile is lifted.
const LEVELLED = new WeakSet();
function flatLevels(on) {
  if (on === LEVELS.flat) return;
  const each = (fn) => { for (const L of [PROP.items, SIGN.quads, TREE_SITE, TREE_CTX, TUFTS, HEDGE_TOPS, LAMPS]) for (const q of L) if (!LEVELLED.has(q)) { LEVELLED.add(q); if (fn) fn(q, L); } };
  if (on) each(null);
  LEVELS.flat = on; for (const T of TERRAIN_LV) T.h = on ? T.flat : T.real;
  if (!on) each((q, L) => {
    if (L === TUFTS) q[1] += siteLift(q[0], q[2]);
    else if (L === HEDGE_TOPS) { const y = q[4]; q[4] = (x, z) => y + siteLift(x, z); }
    else if (q.flat) q.laid = true;                   // a sign lying on the ground: each corner is lifted by itself (buildSigns)
    else {
      q.y += siteLift(q.x, q.z);
      const c = Math.cos(q.rot) / 2, s = Math.sin(q.rot) / 2, slope = (a, b) => Math.atan(siteLift(q.x + a, q.z + b) - siteLift(q.x - a, q.z - b));
      if (q.name === 'bicycle' || q.name === 'treeGrate') q.tilt = slope(c, -s);   // both wheels on the slope
      if (q.name === 'treeGrate') { q.lean = slope(s, c); q.y += 0.004; }           // a wide plate lies in it both ways
    }
  });
}
// Runs a piece of the flat code at real heights. What it builds in `part` is then left as it is.
function realLevels(part, fn) {
  if (!LEVELS.flat) return fn();
  const from = new Map(); if (part) for (const [k, g] of part.gbs) from.set(k, g.p.length);
  flatLevels(false); const r = fn(); flatLevels(true);
  if (part) for (const [k, g] of part.gbs) { const a = from.get(k) || 0; if (g.p.length > a) (g.real || (g.real = [])).push([a, g.p.length]); }
  return r;
}
// Lifts the triangles of a part. Long edges are cut where the ground bends, always at the same points for the same edge, so that
// neighbours stay together; the cut pieces lie within a few millimetres of the ground, those of upright things within centimetres.
const LAY_TOL = { asphalt: 0.005, markings: 0.004, yellowPaint: 0.004, tactile: 0.004, paving: 0.008, pathConcrete: 0.008, concrete: 0.008, kerb: 0.01, grass: 0.012, meadow: 0.01, bark: 0.012, soft: 0.01 };
let layTol = 0.005;
function bendAt(a, b) { // the point of the edge a-b that the lift moves furthest from a straight line, null where it stays within the tolerance
  if (a[0] > b[0] || (a[0] === b[0] && a[2] > b[2])) { const t = a; a = b; b = t; }
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 0.3) return null;
  const la = siteLift(a[0], a[2]), lb = siteLift(b[0], b[2]), off = (t) => Math.abs(siteLift(a[0] + dx * t, a[2] + dz * t) - la - (lb - la) * t);
  const n = Math.min(400, Math.max(2, Math.ceil(l / 0.45))); let best = layTol, at = 0; for (let i = 1; i < n; i++) { const o = off(i / n); if (o > best) { best = o; at = i / n; } }
  if (!at) return null;
  let lo = Math.max(0, at - 1 / n), hi = Math.min(1, at + 1 / n); for (let i = 0; i < 12; i++) { const p = lo + (hi - lo) * 0.382, q = lo + (hi - lo) * 0.618; if (off(p) > off(q)) hi = q; else lo = p; }
  const t = clamp((lo + hi) / 2, 0.02, 0.98); return { o: best, l, p: a.map((v, i) => v + (b[i] - v) * t) };
}
function layTriangle(a, b, c, out, deep) {
  if (deep < 16) {
    const E = [bendAt(a, b), bendAt(b, c), bendAt(c, a)]; let k = -1; for (let i = 0; i < 3; i++) if (E[i] && (k < 0 || E[i].o * E[i].l > E[k].o * E[k].l)) k = i;
    if (k >= 0) { const p = E[k].p, [u, v, w] = k === 0 ? [a, b, c] : k === 1 ? [b, c, a] : [c, a, b]; layTriangle(u, p, w, out, deep + 1); layTriangle(p, v, w, out, deep + 1); return; }
    const m = Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(b[0] - c[0], b[2] - c[2]), Math.hypot(c[0] - a[0], c[2] - a[2])), n = Math.min(60, Math.ceil(m / 0.9));
    if (n > 2) { // its edges fit: does the middle?
      const L = [a, b, c].map((q) => siteLift(q[0], q[2])); let best = layTol * 1.6, at = null;
      for (let i = 1; i < n; i++) for (let j = 1; i + j < n; j++) { const u = i / n, v = j / n, w = 1 - u - v, o = Math.abs(siteLift(a[0] * w + b[0] * u + c[0] * v, a[2] * w + b[2] * u + c[2] * v) - L[0] * w - L[1] * u - L[2] * v); if (o > best) { best = o; at = [w, u, v]; } }
      if (at) { const p = a.map((q, i) => q * at[0] + b[i] * at[1] + c[i] * at[2]); layTriangle(a, b, p, out, deep + 1); layTriangle(b, c, p, out, deep + 1); layTriangle(c, a, p, out, deep + 1); return; }
    }
  }
  out.push(a, b, c);
}
function liftGB(g, tol, from = 0) { // from: number in g.p; what was built before it, or at real heights, is left as it is
  const P = g.p, N = g.n, U = g.u, C = g.c && g.c.length === P.length ? g.c : null, keep = g.real || [], p = [], n = [], u = [], c = C ? [] : null; let r = 0; layTol = tol;
  for (let i = 0; i < P.length; i += 9) {
    while (r < keep.length && i >= keep[r][1]) r++;
    const V = [0, 3, 6].map((k) => { const q = [P[i + k], P[i + k + 1], P[i + k + 2], U[((i + k) / 3) * 2], U[((i + k) / 3) * 2 + 1]]; if (C) q.push(C[i + k], C[i + k + 1], C[i + k + 2]); return q; }), out = [], real = i < from || (r < keep.length && i >= keep[r][0]);
    if (real) out.push(...V); else layTriangle(...V, out, 0);
    for (const q of out) { p.push(q[0], q[1] + (real ? 0 : siteLift(q[0], q[2])), q[2]); n.push(N[i], N[i + 1], N[i + 2]); u.push(q[3], q[4]); if (C) c.push(q[5], q[6], q[7]); }
  }
  g.p = p; g.n = n; g.u = u; if (C) g.c = c;
}
const liftPart = (part) => { for (const [key, g] of part.gbs) liftGB(g, part.parent === G.before ? 0.02 : LAY_TOL[key] || 0.025); };
// a line [x, z], ... with points added where the ground under it bends by more than tol
function bendLine(pts, tol = 0.01) {
  const out = [pts[0]], go = (a, b, deep) => { const m = deep < 9 ? bendAt([a[0], 0, a[1]], [b[0], 0, b[1]]) : null; if (!m) { out.push(b); return; } const p = [m.p[0], m.p[2]]; go(a, p, deep + 1); go(p, b, deep + 1); };
  layTol = tol; for (let i = 1; i < pts.length; i++) go(pts[i - 1], pts[i], 0); return out;
}
// an upright band along a line, level across: kerbs, hedges, walls. y0 and y1 are heights above the flat reference (numbers, or
// functions of a point and its number); the corners are mitred.
function groundBand(part, key, pts, w, y0, y1, { s, tol = 0.01, ends = true } = {}) {
  const L = bendLine(pts, tol), n = L.length, at = (v, p, i) => (v.call ? v(p, i) : v), g = part.g(key);
  const S = L.map((p, i) => {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, d = i ? [(p[0] - a[0]) / l1, (p[1] - a[1]) / l1] : [(b[0] - p[0]) / l2, (b[1] - p[1]) / l2], e = i < n - 1 ? [(b[0] - p[0]) / l2, (b[1] - p[1]) / l2] : d;
    const l = Math.hypot(d[0] + e[0], d[1] + e[1]) || 1, u = [(d[0] + e[0]) / l, (d[1] + e[1]) / l], m = w / 2 / Math.max(0.5, u[0] * d[0] + u[1] * d[1]), y = siteLift(p[0], p[1]), f = y + at(y0, p, i), t = y + at(y1, p, i);
    return [V3(p[0] - u[1] * m, f, p[1] + u[0] * m), V3(p[0] - u[1] * m, t, p[1] + u[0] * m), V3(p[0] + u[1] * m, t, p[1] - u[0] * m), V3(p[0] + u[1] * m, f, p[1] - u[0] * m), V3(p[0], (f + t) / 2, p[1])];
  });
  const from = g.p.length; for (let i = 1; i < n; i++) { const a = S[i - 1], b = S[i], m = a[4].clone().add(b[4]).multiplyScalar(0.5); for (const k of [0, 1, 2]) g.face([a[k], b[k], b[k + 1], a[k + 1]], s, m); }
  if (ends) { g.face(S[0].slice(0, 4), s, S[1][4]); g.face(S[n - 1].slice(0, 4), s, S[n - 2][4]); }
  if (LEVELS.flat) (g.real || (g.real = [])).push([from, g.p.length]);
  return L;
}
function liftMesh(mesh) { // a plane of its own (the pitch, the ballcourt): its corners, at their exact level: the drawn ground falls away right beside them
  const A = mesh.geometry.attributes.position, up = (x, z) => siteLevel(Math.max(x, 2.9), z) - flatHeightF(x, z); for (let i = 0; i < A.count; i++) A.setY(i, A.getY(i) + up(A.getX(i) + mesh.position.x, A.getZ(i) + mesh.position.z)); mesh.geometry.computeVertexNormals(); mesh.geometry.computeBoundingSphere();
}

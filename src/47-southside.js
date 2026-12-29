// ---------------------------------------------------------------------------
// The south side of the school as the site layout plan (1010) and the landscape plan (1020) draw it: the block-paved way behind
// the building and round to the ballcourt, its planted beds, the raised walk and steps at the south-east corner, the low
// terrace of the SEN wing, the service yard with the gas compound and the caretaker's office, the ESB kiosk, and the stone
// walls beside the car park. Levels: y 0 = 28.200 m.
// ---------------------------------------------------------------------------
const GRASS_LINE = joinPts([[14.1, -60.9]], arcXZ(18.5, -58, 4.4, 4.1, 180, 90, 10), arcXZ(76, -57.5, 3.8, 3.6, 90, 0, 10), [[79.8, -61.2]]); // round the grass
const MEADOW_LINE = joinPts([[83.75, -61.2]], arcXZ(88, -57.5, 4.25, 3.7, 180, 90, 10), [[96.9, -53.8]]);                                   // round the meadow
const SOUTH_PAVE = joinPts([[-3.7, -60.9]], GRASS_LINE, MEADOW_LINE, [[96.9, -43.1], [85.2, -43.1], [85.2, -45.85], [71.25, -45.85], [71.25, -47.9], [43.95, -47.9], [43.95, -48.8], [40.6, -48.8], [40.6, -47.9], [39.7, -47.9],
  [39.7, -49.5], [14.2, -49.5], [14.2, -47.9], [10.5, -47.9], [10.5, -50.2], [-3.7, -50.2]]);
const YARD_FLOOR = [[85.2, -43.1], [96.9, -43.1], [96.9, -37.6], [90.6, -37.6], [90.6, -34.6], [85.2, -34.6]]; // brushed concrete round the gas compound
const FOOTWAY_KERB = [[107.2, -53.9], [108.4, -54.3], [109.2, -55.05], [109.67, -56], [112.2, -67]];
const ROW_FOOTWAY = joinPts([[105.75, -53.9], [109.1, -66.5], [110.6, -69.6], [112, -68.5]], [...FOOTWAY_KERB].reverse()); // between the low wall and the car park road
// south of the service road's mouth: the paved corner with its curved kerb, and the path from there along the bays and the old wall (site layout plan)
const YARD_CORNER = Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [101.17 * b[0] + 104.1 * b[1] + 106.45 * b[2] + 106.68 * b[3], -49.2 * b[0] - 49.2 * b[1] - 46.4 * b[2] - 43.35 * b[3]]; });
const WALL_PATH = [...YARD_CORNER, [101.86, -44.72], [100.4, -39.4], [100.1, -39.2], [98.7, -34.2], [97.8, -30.8], [96.6, -28.1], [95.1, -25], [93.98, -22.67], [93.32, -23.5], [92.08, -22.5], [92, -23.2], [94.6, -27], [96.2, -30], [97.3, -33.9]];
const COURT = { x0: 78.5, x1: 95.5, z0: -91.4, z1: -61.2 };                                                    // tarmac of the ballcourt
// how far the surface under a foot lies above the ground there
function groundLift(x, z) {
  if (z > -34 || z < -91.5 || x < -4 || x > 113) return 0;
  if (x > COURT.x0 && x < COURT.x1 && z < COURT.z1) return 0.06;
  return [SOUTH_PAVE, YARD_FLOOR, ROW_FOOTWAY].some((p) => inPoly(x, z, p)) ? 0.05 : 0;
}
// A surface of any outline on the drawn ground: it is cut along the ground's own triangles and so lies `lift` above them
// everywhere. Beside the building, where the ground dips under the walls, it keeps the designed level.
function groundPoly(part, key, poly, lift) {
  const g = part.g(key), T = THREE.ShapeUtils.triangulateShape(poly.map(([x, z]) => new THREE.Vector2(x, z)), []).map((t) => {
    const [a, b, c] = t.map((i) => poly[i]); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, b, c] : [a, c, b]; });
  const X = poly.map((p) => p[0]), Z = poly.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
  const cut = (P, a, b) => { // the part of the convex outline P to the left of a -> b
    const out = [], side = ([x, z]) => (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], s = side(p), t = side(q); if (s > -1e-9) out.push(p); if ((s > 1e-9 && t < -1e-9) || (s < -1e-9 && t > 1e-9)) { const k = s / (s - t); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
    return out;
  };
  const crossed = (ax, bx, az, bz) => poly.some((p, i) => { let P = [p, poly[(i + 1) % poly.length]], t0 = 0, t1 = 1; const d = [P[1][0] - P[0][0], P[1][1] - P[0][1]]; // does an edge run through the cell?
    for (const [o, e, lo, hi] of [[P[0][0], d[0], ax, bx], [P[0][1], d[1], az, bz]]) { if (Math.abs(e) < 1e-9) { if (o <= lo || o >= hi) return false; continue; } const u = (lo - o) / e, v = (hi - o) / e; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
    return t0 < t1; });
  for (const { xs, zs, h } of TERRAIN_LV) for (let j = 0, n = xs.length; j + 1 < zs.length; j++) {
    if (zs[j + 1] <= z0 || zs[j] >= z1) continue;
    for (let i = 0; i + 1 < n; i++) {
      if (xs[i + 1] <= x0 || xs[i] >= x1) continue;
      const k = j * n + i, H = [h[k], h[k + 1], h[k + n], h[k + n + 1]]; if (H.some((v) => v !== v)) continue; // a finer grid has this cell
      const ax = xs[i], bx = xs[i + 1], az = zs[j], bz = zs[j + 1], A = [ax, az], B = [bx, az], C = [ax, bz], D = [bx, bz];
      const dips = [A, B, C, D].some((p, m) => groundHeight(...p) - H[m] > 0.01), whole = !crossed(ax, bx, az, bz);
      if (whole && !inPoly((ax + bx) / 2, (az + bz) / 2, poly)) continue;
      const Y0 = ([x, z]) => { if (dips) return groundHeight(x, z) + lift; const u = (x - ax) / (bx - ax), v = (z - az) / (bz - az); return (u + v <= 1 ? H[0] + u * (H[1] - H[0]) + v * (H[2] - H[0]) : H[3] + (1 - u) * (H[2] - H[3]) + (1 - v) * (H[1] - H[3])) + lift; };
      for (const tri of [[A, B, C], [B, D, C]]) for (const t of whole ? [null] : T) {
        let P = tri; if (t) for (let e = 0; e < 3 && P.length > 2; e++) P = cut(P, t[e], t[(e + 1) % 3]);
        if (P.length > 2) g.face(P.map((p) => V3(p[0], Y0(p), p[1])), undefined, V3(P[0][0], -60, P[0][1]));
      }
    }
  }
}
// An old dry stone wall that follows the ground: wider at the foot, uneven on top, loose cope stones; the same section as the
// field walls of the surroundings (63-walls.js). Stops the walker.
function stoneWall(part, pts, { h = 1.05, t = 0.5, cope = true, seed = 5, size = 1.15 } = {}) {
  const g = part.g('fieldStone'), R = mulberry32(seed), N = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.1));
    for (let k = i ? 1 : 0; k <= n; k++) N.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
    blockBox((ax + bx) / 2, (az + bz) / 2, (bx - ax) / l, (bz - az) / l, l / 2, t / 2);
  }
  const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const S = N.map((p, i) => {
    const d = dir(N[Math.max(0, i - 1)], N[Math.max(1, i)]), e = dir(N[Math.min(N.length - 2, i)], N[Math.min(N.length - 1, i + 1)]);
    const l = Math.hypot(d[0] + e[0], d[1] + e[1]) || 1, u = [(d[0] + e[0]) / l, (d[1] + e[1]) / l], m = 1 / Math.max(0.6, u[0] * d[0] + u[1] * d[1]); // corners keep the full thickness
    const y0 = terrainY(p[0], p[1]), top = y0 + h + (R() - 0.5) * 0.12, j = (R() - 0.5) * 0.05, at = (o, y) => V3(p[0] - u[1] * (o * m + j), y, p[1] + u[0] * (o * m + j));
    return { a: at(t / 2 + 0.08, y0 - 0.35), b: at(t / 2 - 0.05, top), c: at(0.05 - t / 2, top), d: at(-0.08 - t / 2, y0 - 0.35), m: at(0, y0 + h / 2), t: at(0, top) };
  });
  for (let i = 0; i + 1 < S.length; i++) {
    const p = S[i], q = S[i + 1], m = p.m.clone().add(q.m).multiplyScalar(0.5);
    g.face([p.a, q.a, q.b, p.b], size, m); g.face([p.d, q.d, q.c, p.c], size, m); g.face([p.b, q.b, q.c, p.c], size, m);
    if (!cope) continue;
    const U = q.t.clone().sub(p.t), L = U.length(); U.multiplyScalar(1 / L);
    for (let s = 0; s < L - 0.08;) {
      const w = Math.min(L - s, 0.2 + R() * 0.26), hh = 0.07 + R() * 0.09, a = (R() - 0.5) * 0.3, c = Math.cos(a), n = Math.sin(a), l = Math.hypot(U.x, U.z), ux = (U.x * c - U.z * n) / l, uz = (U.z * c + U.x * n) / l;
      g.obox(p.t.clone().addScaledVector(U, s + w / 2).add(V3(0, hh / 2 - 0.03, 0)), V3(ux, 0, uz), V3(-uz, 0, ux), w / 2 - 0.012, hh / 2, t / 2 - 0.06 + R() * 0.06, 1.15); s += w;
    }
  }
  const e = S[0], f = S[S.length - 1]; g.face([e.a, e.b, e.c, e.d], 1.15, S[1].m); g.face([f.a, f.b, f.c, f.d], 1.15, S[S.length - 2].m);
}
// weld-mesh fencing on steel posts, and a leaf of the same mesh as a gate
function meshFence(part, pts, h = 2.2, leaf = false) {
  const g = part.g('steel'), mesh = part.g('fenceMesh'), foot = leaf ? 0.04 : -0.32; // posts stand in the ground, a leaf hangs clear of it
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 2.5)), U = V3((bx - ax) / l, 0, (bz - az) / l), W = V3(-U.z, 0, U.x);
    const P = Array.from({ length: n + 1 }, (_, k) => { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n; return V3(x, terrainY(x, z) + 0.05, z); });
    for (const p of P) g.obox(V3(p.x, p.y + (h + 0.02 + foot) / 2, p.z), U, W, 0.03, (h + 0.02 - foot) / 2, 0.03);
    for (let k = 0; k < n; k++) {
      const a = P[k], b = P[k + 1], up = (v, y) => V3(v.x, v.y + y, v.z), m = a.clone().add(b).multiplyScalar(0.5);
      for (const y of [0.06, h / 2, h - 0.02]) { const D = b.clone().sub(a), len = D.length(); g.obox(up(m, y), D.multiplyScalar(1 / len), W, len / 2, 0.018, 0.018); }
      mesh.face([up(a, 0.06), up(b, 0.06), up(b, h - 0.02), up(a, h - 0.02)], 1);
    }
    blockBox((ax + bx) / 2, (az + bz) / 2, U.x, U.z, l / 2, 0.05);
  }
}
function buildSouthSide(S) {
  if (!WALK_BLOCK.includes(blockedNear)) WALK_BLOCK.push(blockedNear); // the walls and gates below stop the walker from the start, not only once the surroundings are there
  groundPoly(S, 'paving', SOUTH_PAVE, 0.05);
  groundPoly(S, 'pathConcrete', YARD_FLOOR, 0.05);
  groundPoly(S, 'meadow', [...MEADOW_LINE, [96.9, -61.2]], 0.03);
  for (const line of [GRASS_LINE, MEADOW_LINE]) groundKerb(S, line, 0.1, 0.075); // flush concrete edging
  // planted beds against the building (planting: 44-planting.js) with a granite seat along the front
  groundKerb(S, [[14.35, -49.65], [14.35, -51.06], [16.3, -51.06]], 0.12, 0.13); groundKerb(S, [[31.8, -51.06], [34, -51.06], [34, -49.65]], 0.12, 0.13); groundKerb(S, [[16.3, -50.88], [31.8, -50.88]], 0.36, 0.45, 'granite');
  groundKerb(S, [[49.4, -48.05], [49.4, -50], [51, -50]], 0.12, 0.13); groundKerb(S, [[64.7, -50], [66.8, -50], [66.8, -48.05]], 0.12, 0.13); groundKerb(S, [[51, -49.82], [64.7, -49.82]], 0.36, 0.45, 'granite');
  for (const [x, z] of [[6.2, -58.5], [38.1, -58.5], [70.1, -58.5], [94.2, -54.6]]) lampPost(S, x, z, 6, terrainY(x, z), z < -55 ? Math.PI / 2 : -Math.PI / 2);
  southEastCorner(S); senTerrace(S); serviceYard(S); treatmentPlant(S);

  // ---- stone walls beside the car park. Kept: along the meadow, with the field gate in its gap, and round the east side of the car park road
  stoneWall(S, [[118.1, -102.2], [115.1, -88.6], [112.2, -75], [111.9, -74.4]]);
  stoneWall(S, [[110.55, -70], [109, -66.5]], { seed: 6 });
  stoneWall(S, [[100.1, -39.2], [98.7, -34.2], [97.8, -30.8], [96.6, -28.1], [95.1, -25], [93.7, -22.8]], { seed: 7 });
  stoneWall(S, [[91, -18.3], [89.6, -13.8]], { seed: 8 }); stoneWall(S, [[88.4, -11.8], [88.4, -10.3]], { seed: 9 }); stoneWall(S, [[88.4, -9.3], [88.4, -7.8]], { seed: 10 });
  stoneWall(S, [[87.9, -3.7], [87.2, 5.1]], { seed: 11 }); stoneWall(S, [[118.1, -39.65], [126.2, -39.2]], { seed: 12 });
  // new low walls of salvaged stone, and the high ones round the ESB kiosk
  stoneWall(S, [[109, -66.5], [105.6, -54], [103.75, -53.9]], { h: 0.6, t: 0.6, seed: 13 }); stoneWall(S, [[118.3, -67.2], [123.7, -65.8], [122.5, -61.6]], { h: 0.6, t: 0.6, seed: 14 });
  stoneWall(S, [[97.05, -53.95], [99.2, -53.95]], { h: 2.15, size: 0.8, seed: 15 }); stoneWall(S, [[99.45, -53.5], [99.45, -56.6], [103.35, -56.6], [103.35, -53.5]], { h: 2.15, size: 0.8, seed: 16 });
  { // field gate, standing open into the meadow
    const [x, z] = [110.62, -70.2], U = V3(-0.86, 0, 0.51), W = V3(-U.z, 0, U.x), y = terrainY(x, z), g = S.g('steel'), at = (s, up) => V3(x + U.x * s, y + up, z + U.z * s);
    for (const [px, pz] of [[x, z], [111.8, -74.25]]) S.g('timber').box(px - 0.09, px + 0.09, terrainY(px, pz) - 0.3, terrainY(px, pz) + 1.35, pz - 0.09, pz + 0.09);
    for (const up of [0.2, 0.42, 0.64, 0.86, 1.12]) g.obox(at(2.1, up), U, W, 1.95, 0.02, 0.02);
    for (const s of [0.16, 2.1, 4.04]) g.obox(at(s, 0.66), U, W, 0.022, 0.48, 0.022);
    blockBox(x + U.x * 2.1, z + U.z * 2.1, U.x, U.z, 2, 0.05);
  }
  // footway between the low wall and the car park road
  groundPoly(S, 'paving', ROW_FOOTWAY, 0.05); crossingKerb(S, FOOTWAY_KERB, [107.55, -54.02], [109.55, -55.76]);
  groundPoly(S, 'paving', WALL_PATH, 0.05); crossingKerb(S, [[96.95, -49.2], ...YARD_CORNER], [103.17, -48.72], [105.42, -46.75]);
  // the way for people on foot across the mouth of the service road: two broken lines
  for (const [a, b] of [[[105.9, -53.5], [104.62, -47.95]], [[109.28, -54.9], [106.85, -43.9]]]) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l - 0.3; s += 1.42) { const at = (t) => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l]; paintLine(S, 'markings', at(s), at(Math.min(l, s + 1)), 0.1); }
  }
  groundPoly(S, 'asphalt', [[107.2, -53.9], [109.278, -53.9], [109.6, -55.7], [109.67, -56], [109.2, -55.05], [108.4, -54.3]], 0.044);
  // ESB kiosk on its plinth
  const yE = terrainY(101.4, -55); S.g('concrete').box(100.1, 102.7, yE - 0.3, yE + 0.15, -55.8, -54.1); S.g('esbGreen').box(100.3, 102.5, yE + 0.15, yE + 2.2, -55.65, -54.25);
  S.g('esbGreen').box(100.24, 102.56, yE + 2.2, yE + 2.27, -55.71, -54.19, undefined, { bottom: true }); S.g('steel').box(101.385, 101.415, yE + 0.25, yE + 2.1, -54.255, -54.235);
  blockBox(101.4, -54.95, 1, 0, 1.3, 0.85);
}
// A kerb along `pts`, let down to the road between the points nearest to `from` and `to`, with blister paving behind the low part
function crossingKerb(S, pts, from, to) {
  const near = (q) => { let best = null; for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((q[0] - ax) * dx + (q[1] - az) * dz) / (dx * dx + dz * dz), 0, 1), p = [ax + dx * t, az + dz * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || d < best.d) best = { d, i, p }; } return best; };
  const A = near(from), B = near(to), low = [A.p, ...pts.slice(A.i + 1, B.i + 1), B.p].filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 0.02);
  groundKerb(S, [...pts.slice(0, A.i + 1), A.p].filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 0.02)); groundKerb(S, [B.p, ...pts.slice(B.i + 1)].filter((p, i, L) => !i || Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 0.02));
  groundKerb(S, low, 0.15, 0.056);
  // which side of the kerb the footway lies on: the inside of the bend
  const m = low[Math.floor(low.length / 2)], mx = (A.p[0] + B.p[0]) / 2 - m[0], mz = (A.p[1] + B.p[1]) / 2 - m[1], [q0, q1] = [low[0], low[low.length - 1]], cx = q1[0] - q0[0], cz = q1[1] - q0[1], l = Math.hypot(cx, cz), s = Math.sign(-cz * mx + cx * mz) || 1, nx = (-cz / l) * s, nz = (cx / l) * s;
  const lay = low.map((p) => [p[0] + nx * 0.1, p[1] + nz * 0.1]); groundPoly(S, 'tactile', [...lay, [q1[0] + nx * 0.9, q1[1] + nz * 0.9], [q0[0] + nx * 0.9, q0[1] + nz * 0.9]], 0.056);
}
// The corner by the construction workshop: a walk at floor level behind a stone-faced wall, and steps down to the paving.
function southEastCorner(S) {
  const top = -0.015, lo = -1.7, c = S.g('pathConcrete'), foot = walkY(5.5, -51.2), n = 7, rise = (top - foot) / n;
  const y0 = siteLevel(-1.5, -45.5) + LEVEL_OFF.c; c.face([V3(-2.7, y0, -45.5), V3(-0.45, y0, -45.5), V3(-0.45, top, -46.7), V3(-2.7, top, -46.7)], undefined, V3(-1.5, -9, -46)); // up from the east yard
  for (const [x0, x1, z0, z1] of [[-2.7, -0.45, -50, -46.7], [-0.45, 8.2, -50, -47.9], [8.2, 10.35, -52.1, -47.9], [8.1, 10.15, -47.9, -47.2]]) c.box(x0, x1, lo, top, z0, z1);
  for (let k = 1; k < n; k++) S.g('concrete').box(8.2 - k * 0.3, 8.2 - (k - 1) * 0.3, lo, top - k * rise, -52.1, -50.25);
  S.g('tactile').face([V3(8.3, top + 0.006, -52.05), V3(8.9, top + 0.006, -52.05), V3(8.9, top + 0.006, -50.05), V3(8.3, top + 0.006, -50.05)], 0.5, V3(8.6, -9, -51));
  const wall = (o, i, x0, x1, z0, z1) => { // stone outside, rendered inside, one coping over both
    S.g('fieldStone').box(...o, 1.4); S.g('render').box(...i); S.g('kerb').box(x0 - 0.03, x1 + 0.03, 0.92, 0.99, z0 - 0.03, z1 + 0.03, undefined, { bottom: true }); COLLIDERS.push([x0, x1, z0, z1]); };
  wall([-2.95, -2.8, lo, 0.92, -50.1, -38.4], [-2.8, -2.7, lo, 0.92, -50, -38.4], -2.95, -2.7, -49.9, -38.4);
  wall([-2.95, 8.2, lo, 0.92, -50.25, -50.1], [-2.8, 8.2, lo, 0.92, -50.1, -50], -2.95, 8.2, -50.25, -50);
  wall([5.9, 10.6, lo, 0.92, -52.35, -52.2], [5.9, 10.45, lo, 0.92, -52.2, -52.1], 5.9, 10.6, -52.35, -52.1);
  wall([10.45, 10.6, lo, 0.92, -52.2, -47.97], [10.35, 10.45, lo, 0.92, -52.1, -47.97], 10.35, 10.6, -52.0, -48);
  for (const z of [-52.02, -50.33]) { // handrails, level over the last step
    const a = V3(8.35, top + 0.88, z), b = V3(6.35, foot + 0.9, z), U = b.clone().sub(a), l = U.length(), g = S.g('steel'); g.obox(a.clone().add(b).multiplyScalar(0.5), U.multiplyScalar(1 / l), V3(0, 0, 1), l / 2, 0.021, 0.021);
    g.box(6.05, 6.36, foot + 0.879, foot + 0.921, z - 0.021, z + 0.021); for (const [x, y] of [[8.3, top], [7.3, top - 3.5 * rise], [6.1, foot]]) g.box(x - 0.015, x + 0.015, y, y + 0.88, z - 0.015, z + 0.015);
  }
  const F = SCHOOL.surfaces; for (const [x0, x1, z0, z1] of [[-2.7, -0.45, -50, -45.6], [-0.45, 8.2, -50, -47.95], [8.2, 10.35, -52.1, -47.95], [8.2, 10.1, -47.95, -47.2]]) F.push({ x0, x1, z0, z1, y: top, kind: 'landing' });
  F.push({ x0: 6.4, x1: 8.2, z0: -52.1, z1: -50.25, ramp: { ax: 'x', dir: 1, y0: foot, y1: top }, kind: 'flight' });
}
// South of the SEN wing: four low steps up to its dark base between two planters.
function senTerrace(S) {
  const y0 = walkY(78, -49.5), y1 = -0.92, Z = [-49.33, -48.77, -47.77, -47.05, -45.9];
  for (let k = 0; k < 4; k++) { const y = y0 + ((y1 - y0) * (k + 1)) / 4; S.g('concrete').box(73.45, 83.1, -1.8, y, Z[k], Z[k + 1]); SCHOOL.surfaces.push({ x0: 73.45, x1: 83.1, z0: Z[k], z1: Z[k + 1], y, kind: 'landing' }); }
  for (const [x0, x1] of [[71.35, 73.45], [83.1, 85.25]]) {
    S.g('concrete').box(x0, x1, -1.8, y1, -49.3, -45.9); S.g('bark').box(x0 + 0.15, x1 - 0.15, y1, y1 + 0.03, -49.15, -46.05); COLLIDERS.push([x0, x1, -49.3, -45.9]);
    for (let k = 0; k < 4; k++) { const t = tree(TREE_SITE, x0 + 0.65 + (k % 2) * 0.8, -48.6 + k * 0.62, 0.3, 'shrub'); if (t) t.y = y1; }
  }
}
// The treatment plant behind the ballcourt: four tanks and the pump sump under level concrete lids, the control kiosk, tarmac, a
// mesh fence with a gate on each side.
function treatmentPlant(S) {
  const zN = -91.53, zS = -100.1;
  groundPoly(S, 'asphalt', rectP(78.6, 95.6, zS, zN), 0.045);
  meshFence(S, [[89.95, zN], [78.6, zN], [78.6, zS], [89.95, zS]]); meshFence(S, [[91.05, zS], [95.6, zS], [95.6, zN], [91.05, zN]]);
  for (const z of [zN, zS]) meshFence(S, [[90.02, z], [90.98, z]], 2.1, true);
  realLevels(S, () => {
    const con = S.g('concrete'), st = S.g('steel'), gr = S.g('esbGreen'), lid = (x, z) => siteLevel(x, z) + 0.34;
    for (const [x, z, r] of [[81.67, -97.6, 1.63], [85.07, -97.6, 1.63], [81.67, -94.15, 1.63], [85.07, -94.15, 1.63], [88.1, -97.8, 0.9]]) { con.cyl(x, z, r, lid(x, z) - 0.7, lid(x, z), 22); st.cyl(x, z, 0.32, lid(x, z), lid(x, z) + 0.06, 12); }
    const [x0, x1, z0, z1] = [91.2, 93.55, -98.5, -93.1], y = siteLevel(92.4, -95.8) + 0.16, m = (z0 + z1) / 2;
    con.box(x0 - 0.12, x1 + 0.12, y - 0.6, y, z0 - 0.12, z1 + 0.12); gr.box(x0, x1, y, y + 2.2, z0, z1); gr.box(x0 - 0.07, x1 + 0.07, y + 2.2, y + 2.3, z0 - 0.07, z1 + 0.07, undefined, { bottom: true });
    for (const z of [m - 0.9, m, m + 0.9]) st.box(x0 - 0.012, x0, y + 0.06, y + 2.08, z - 0.015, z + 0.015);   // double door towards the tanks
    st.box(x0 - 0.012, x0, y + 2.06, y + 2.09, m - 0.9, m + 0.9); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) st.box(x0 - 0.02, x0, y + 0.3 + k * 0.06, y + 0.33 + k * 0.06, m + s * 0.45 - 0.28, m + s * 0.45 + 0.28); // louvres
  });
}
// West of the SEN wing the ground is 0.8 to 1.4 m lower than the floors: bin store, gas compound, caretaker's office.
function serviceYard(S) {
  const con = S.g('concrete'), st = S.g('steel'), tk = S.g('tank'), yP = -0.84;
  // three LPG tanks side by side on one plinth
  con.box(90.5, 96.1, -1.6, yP, -42.15, -38.5);
  for (const x of [91.3, 93.3, 95.3]) {
    const r = 0.55, cy = yP + 0.9, n = 16, z0 = -41.5, z1 = -39.2, P = (i, z) => { const a = (i / n) * Math.PI * 2; return V3(x + Math.cos(a) * r, cy + Math.sin(a) * r, z); }, m = V3(x, cy, -40.35);
    for (let i = 0; i < n; i++) { tk.face([P(i, z0), P(i + 1, z0), P(i + 1, z1), P(i, z1)], 1, m); for (const [ze, zt] of [[z0, -41.85], [z1, -38.85]]) tk.face([P(i, ze), P(i + 1, ze), V3(x, cy, zt)], 1, m); }
    tk.cyl(x, -40.35, 0.17, cy + 0.5, cy + 0.72, 10);
    for (const z of [-41.1, -39.6]) { con.box(x - 0.42, x + 0.42, yP, cy - 0.4, z - 0.14, z + 0.14); st.box(x - 0.36, x + 0.36, cy - 0.44, cy - 0.33, z - 0.16, z + 0.16); }
  }
  COLLIDERS.push([90.5, 96.1, -42.15, -38.5]);
  // caretaker's office and store
  const co = new Part('Caretaker_Office', G.site), yF = -0.76, W = walls4(90.5, 97, -37.7, -34.4), H = yF + 2.9;
  co.g('render').box(90.5, 97, -1.6, H, -37.7, -34.4); flatRoof(co, 90.5, 97, -37.7, -34.4, H); door(co, W.E, 0.8, 1.7, 2.1, false, yF); win(co, W.W, 1.0, yF + 1.0, 1.3, 1.1, { mull: 1 }); win(co, W.S, 3.2, yF + 1.0, 1.5, 1.1, { mull: 1 }); co.build();
  COLLIDERS.push([90.5, 97, -37.7, -34.4]);
  // mesh fencing 2.2 m: round the compound and across the way in from the car park, whose gates stand open
  meshFence(S, [[96.95, -37.75], [96.95, -47]]); meshFence(S, [[96.95, -48.1], [96.95, -49.3]]); meshFence(S, [[96.95, -43.1], [89.6, -43.1]]); meshFence(S, [[87.6, -43.1], [87.2, -43.1]]); meshFence(S, [[90.45, -34.5], [88.46, -34.5]]);
  meshFence(S, [[96.95, -47.055], [96.95, -48.045]], 2.0, true);
  for (const p of [[[89.57, -43.16], [89.57, -44.11]], [[87.63, -43.16], [87.63, -44.11]]]) meshFence(S, p, 2.0, true);
  // the double gate of the service road, 4.2 m wide, open into the yard: square posts, leaves of framed mesh with a brace, on hinges
  for (const [z, s] of [[-53.5, 1], [-49.3, -1]]) {
    const y = terrainY(96.95, z), a = 1.3, ux = -Math.sin(a), uz = Math.cos(a) * s, U = V3(ux, 0, uz), W = V3(-uz, 0, ux), at = (d, h) => V3(96.95 + ux * d, y + h, z + uz * d);
    st.box(96.89, 97.01, y - 0.4, y + 2.35, z - 0.06, z + 0.06); meshFence(S, [[96.95 + ux * 0.13, z + uz * 0.13], [96.95 + ux * 2.05, z + uz * 2.05]], 2.1, true);
    for (const h of [0.35, 1.85]) st.obox(at(0.08, h), U, W, 0.05, 0.05, 0.02);
    const D = at(2.03, 2.05).sub(at(0.15, 1.15)), l = D.length(); D.multiplyScalar(1 / l); st.obox(at(1.09, 1.6), D, W, l / 2, 0.018, 0.012);
    st.obox(at(1.99, 0.28), U, W, 0.012, 0.27, 0.035);  // drop bolt
    blockBox(96.95, z, 1, 0, 0.08, 0.08);
  }
  // walled and covered bin store (SDG 02-03 11.6 c) against the fence, open to the yard
  { const x0 = 92.6, x1 = 96.4, z0 = -45, z1 = -43.3, g = S.g('render'), y = walkY(94.5, z0) + 0.02, h = 1.9;
    con.box(x0, x1, y - 0.5, y, z0 - 0.1, z1); g.box(x0, x0 + 0.2, y, y + h, z0, z1 - 0.2); g.box(x1 - 0.2, x1, y, y + h, z0, z1 - 0.2); g.box(x0, x1, y, y + h, z1 - 0.2, z1);
    st.box(x0 - 0.1, x1 + 0.1, y + h + 0.25, y + h + 0.32, z0 - 0.3, z1 + 0.1); for (const x of [x0 + 0.1, x1 - 0.1]) for (const z of [z0 + 0.1, z1 - 0.1]) st.box(x - 0.05, x + 0.05, y + h, y + h + 0.3, z - 0.05, z + 0.05);
    [['#2e7d32', 93.65], ['#1565c0', 95.35]].forEach(([col, x]) => putX('eurobin', x, y, -44.2, Math.PI / 2, col));
    for (const x of [x0, x1 - 0.2]) COLLIDERS.push([x, x + 0.2, z0, z1]); COLLIDERS.push([x0, x1, z1 - 0.2, z1]); }
  // the plant room door under the escape stair (plan, elevation 3 on 2402): down two steps in the opening of the parapet to a landing, three more to
  // the yard; along the open side a kerb (its rail: senStair), on the other a low wall in line with the screen wall
  const lo = -1.7, X = 85.3, xp = 86.93, xk = 88.17, yL = -0.42, foot = walkY(87.6, -37.4), rise = (yL - foot) / 3, zs = -36.19, yr = yL + 1.06;
  con.box(X, 86.43, lo, 0, -36.12, -34.78); con.box(86.43, 86.7, lo, yL / 3, -36.12, -34.78); con.box(86.7, xp, lo, (yL * 2) / 3, -36.12, -34.78); con.box(xp, xk, lo, yL, zs, -34.78);
  for (let k = 1; k < 3; k++) con.box(xp, xk, lo, yL - k * rise, zs - k * 0.32, zs - (k - 1) * 0.32);
  S.g('kerb').box(xk, 88.4, lo, yL + 0.03, -37.03, -34.78); S.g('render').box(xp, 88.4, lo, yr - 0.06, -34.78, -34.5); S.g('kerb').box(xp, 88.43, yr - 0.06, yr, -34.81, -34.47, undefined, { bottom: true });
  COLLIDERS.push([xk, 88.4, -37.03, -34.5], [xp, 88.4, -34.78, -34.5]);
  SCHOOL.surfaces.push({ x0: X, x1: 86.43, z0: -36.1, z1: -34.78, y: 0, kind: 'landing' }, { x0: 86.43, x1: xp, z0: -36.1, z1: -34.78, ramp: { ax: 'x', dir: -1, y0: yL, y1: 0 }, kind: 'flight' },
    { x0: xp, x1: xk, z0: zs, z1: -34.78, y: yL, kind: 'landing' }, { x0: xp, x1: xk, z0: zs - 0.64, z1: zs, ramp: { ax: 'z', dir: 1, y0: foot, y1: yL }, kind: 'flight' });
}

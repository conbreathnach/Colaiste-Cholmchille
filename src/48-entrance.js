// ---------------------------------------------------------------------------
// The ways in, as the site layout plan (1010), the boundary types on the landscape plan (1020) and the front elevation (2000)
// draw them: the wall of salvaged stone round the east turning head, the wall of the east yard, the entrance rail with its four
// double gates, the gate for people beside the east wing, and the railings with the sliding gate at the car park. Real heights.
// ---------------------------------------------------------------------------
const EAST_YARD = [[-9.2, -7.7], [-0.4, -7.7], [-0.4, -45.5], [-2.7, -45.5], [-2.7, -38.4], [-2.9, -38.1], [-7.3, -28], [-9.2, -23.9]]; // brushed concrete inside the yard wall
const ENTRANCE_GATES = [[20, 22.75], [22.9, 25.65], [28.75, 31.5], [31.65, 34.45]]; // the openings in the rail, x from and to
function uvQuad(part, key, P, U, size, out) { // one four-sided piece facing `out`, with its place in the pattern in metres
  const g = part.g(key), N = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize(), turn = N.dot(out) < 0; if (turn) N.negate();
  for (const k of turn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { g.p.push(P[k].x, P[k].y, P[k].z); g.n.push(N.x, N.y, N.z); g.u.push(U[k][0] / size, U[k][1] / size); }
}
// A built wall along a line [x, z], ...: upright faces, corners mitred, foot and top as functions of a point and its number.
// `a` and `b` are the materials of its two faces (a: to the left when walking along the line and looking down on a plan with
// +x to the left), `top` that of its top; `cope`: height of a flat coping that stands 3 cm over both faces. Stops the walker.
function builtWall(part, pts, w, footOf, topOf, { a = 'fieldStone', b = a, top = a, cope = 0, s = 1.3, block = true } = {}) {
  const n = pts.length, S = []; let run = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[Math.max(0, i - 1)], r = pts[Math.min(n - 1, i + 1)], l1 = Math.hypot(p[0] - q[0], p[1] - q[1]), l2 = Math.hypot(r[0] - p[0], r[1] - p[1]);
    const d = l1 ? [(p[0] - q[0]) / l1, (p[1] - q[1]) / l1] : [(r[0] - p[0]) / l2, (r[1] - p[1]) / l2], e = l2 ? [(r[0] - p[0]) / l2, (r[1] - p[1]) / l2] : d;
    const l = Math.hypot(d[0] + e[0], d[1] + e[1]) || 1, u = [(d[0] + e[0]) / l, (d[1] + e[1]) / l], m = 1 / Math.max(0.5, u[0] * d[0] + u[1] * d[1]); run += l1;
    const y = topOf(p, i), at = (o, h) => V3(p[0] - u[1] * o * m, h, p[1] + u[0] * o * m); S.push({ at, run, y, lo: footOf(p, i), hi: y - cope });
  }
  const quad = (...a) => uvQuad(part, ...a); // the pattern runs on along the wall
  for (let i = 1; i < n; i++) {
    const p = S[i - 1], q = S[i], h = w / 2, P = (o, c, y) => c.at(o, y), n1 = P(1, p, 0).sub(P(0, p, 0)), up = V3(0, 1, 0), c = cope ? h + 0.03 : h, k = cope ? 'kerb' : top;
    const V = (y0, y1) => [[p.run, y0(p)], [q.run, y0(q)], [q.run, y1(q)], [p.run, y1(p)]], lo = (e) => e.lo, hi = (e) => e.hi, ye = (e) => e.y;
    for (const [key, o] of [[a, 1], [b, -1]]) quad(key, [P(h * o, p, p.lo), P(h * o, q, q.lo), P(h * o, q, q.hi), P(h * o, p, p.hi)], V(lo, hi), s, n1.clone().multiplyScalar(o));
    quad(k, [P(c, p, p.y), P(c, q, q.y), P(-c, q, q.y), P(-c, p, p.y)], V(() => c, () => -c), s, up);
    if (cope) for (const o of [1, -1]) { quad(k, [P(c * o, p, p.hi), P(c * o, q, q.hi), P(c * o, q, q.y), P(c * o, p, p.y)], V(hi, ye), s, n1.clone().multiplyScalar(o)); quad(k, [P(h * o, p, p.hi), P(h * o, q, q.hi), P(c * o, q, q.hi), P(c * o, p, p.hi)], V(() => h, () => c), s, V3(0, -1, 0)); }
    if (block) { const A = P(0, p, 0), B = P(0, q, 0), l = Math.hypot(B.x - A.x, B.z - A.z); blockBox((A.x + B.x) / 2, (A.z + B.z) / 2, (B.x - A.x) / l, (B.z - A.z) / l, l / 2, h); }
  }
  for (const [c, d] of [[S[0], S[1]], [S[n - 1], S[n - 2]]]) quad(b, [c.at(w / 2, c.lo), c.at(-w / 2, c.lo), c.at(-w / 2, c.y), c.at(w / 2, c.y)], [[0, c.lo], [w, c.lo], [w, c.y], [0, c.y]], s, c.at(0, 0).sub(d.at(0, 0)));
}
// Railing of upright bars between posts, 2.4 m high; its rails follow the ground
const BAR = 0.125;
function bars(part, a, b, y0, y1, first = true) { // a, b: [x, level, z] at both ends; bars from y0 to y1 above it
  const g = part.g('steel'), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), n = Math.max(1, Math.round(l / BAR)), ux = dx / l, uz = dz / l, t = 0.009;
  for (let i = first ? 0 : 1; i < n; i++) {
    const f = (i + (first ? 0.5 : 0)) / n, x = a[0] + dx * f, z = a[2] + dz * f, y = a[1] + (b[1] - a[1]) * f;
    const C = [[-t, -t], [t, -t], [t, t], [-t, t]].map(([s, o]) => [x + ux * s - uz * o, z + uz * s + ux * o]);
    for (let k = 0; k < 4; k++) { const p = C[k], q = C[(k + 1) % 4]; g.face([V3(p[0], y + y0, p[1]), V3(q[0], y + y0, q[1]), V3(q[0], y + y1, q[1]), V3(p[0], y + y1, p[1])], undefined, V3(x, y + (y0 + y1) / 2, z)); }
  }
}
const postAt = (part, x, z, h = 2.4, r = 0.035, y = walkY(x, z)) => part.g('steel').box(x - r, x + r, y - 0.02, y + h, z - r, z + r);
function railOf(part, a, b, h, r = 0.022) { const A = V3(a[0], a[1] + h, a[2]), D = V3(b[0], b[1] + h, b[2]).sub(A), l = D.length(), f = Math.hypot(D.x, D.z); part.g('steel').obox(A.addScaledVector(D, 0.5), D.multiplyScalar(1 / l), V3(-D.z * l / f, 0, D.x * l / f), l / 2, r, r); }
function railing(part, pts, h = 2.4) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2.8)), P = Array.from({ length: n + 1 }, (_, k) => { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); return [x, walkY(x, z), z]; });
    P.forEach((p, k) => { if (k || i === 1) postAt(part, p[0], p[2], h, 0.035, p[1]); if (!k) return; const q = P[k - 1]; bars(part, q, p, 0.1, h, false); for (const y of [0.1, h - 0.16]) railOf(part, q, p, y); });
    blockBox((ax + bx) / 2, (az + bz) / 2, (bx - ax) / l, (bz - az) / l, l / 2, 0.04);
  }
}
// One leaf of a gate, standing in the direction (dx, dz) from its hinge; it hangs level
function gateLeaf(part, x, z, dx, dz, len, h = 2.3, y = walkY(x, z)) {
  const at = (s) => [x + dx * s, y, z + dz * s], a = at(0.06), b = at(len - 0.03);
  for (const p of [a, b]) part.g('steel').obox(V3(p[0], y + (h + 0.08) / 2, p[2]), V3(dx, 0, dz), V3(-dz, 0, dx), 0.022, (h - 0.08) / 2, 0.022);
  for (const q of [0.1, 1.05, h - 0.02]) railOf(part, a, b, q); bars(part, a, b, 0.1, h - 0.02, false);
  blockBox(x + (dx * len) / 2, z + (dz * len) / 2, dx, dz, len / 2, 0.04);
}
function buildEntrance(S) {
  // ---- the wall of salvaged stone: 1 m above the footpath, down to the lower ground on its other side ----
  builtWall(S, [...GATE_WALL, [-25.4, 18.5, 1.55, -0.1]], 0.6, (p) => Math.min(p[2], p[3]) - 0.35, (p) => p[2] + 1);
  // its pier at the R336 (front elevation): 1 m square with a cap
  { const y = GATE_WALL[GATE_WALL.length - 1][2], cx = -25.72, cz = 18.82; S.g('fieldStone').box(cx - 0.5, cx + 0.5, y - 0.9, y + 1.28, cz - 0.5, cz + 0.5, 1.3, { top: false }); S.g('kerb').box(cx - 0.58, cx + 0.58, y + 1.28, y + 1.38, cz - 0.58, cz + 0.58, undefined, { bottom: true }); blockBox(cx, cz, 1, 0, 0.5, 0.5); }
  // the wall of the east yard: stone outside, rendered inside, level coping 1 m above the yard, on to the wall of the south-east corner
  builtWall(S, [[-6, 0.72], ...YARD_WALL.slice(1, -1), [-2.83, -38.45]], 0.5, () => -0.75, () => 0.99, { a: 'render', b: 'fieldStone', cope: 0.07 });
  // ---- the entrance rail from the stone wall to the gable of the 1955 school, its gates standing open inwards ----
  const Z = 3.2; let x0 = 16.62;
  for (const [a, b] of ENTRANCE_GATES) {
    if (a - x0 > 0.4) railing(S, [[x0, Z], [a - 0.05, Z]]);
    for (const [x, o] of [[a, -1], [b, 1]]) { postAt(S, x + 0.05 * o, Z, 2.45, 0.05); gateLeaf(S, x, Z, 0, -1, (b - a) / 2); }
    x0 = b + 0.05;
  }
  railing(S, [[x0, Z], [37.24, Z]]);
  // the gate for people between that wall and the corner of the east wing: two leaves, folded back against wall and building
  { const A = [-1.52, 2.2], B = [-0.58, 0.5]; postAt(S, ...A, 2.45, 0.045); postAt(S, ...B, 2.45, 0.045); gateLeaf(S, ...A, -0.86, -0.51, 0.98); gateLeaf(S, ...B, -0.2, -0.98, 0.98); }
  // ---- the way to the car park: railing from the SEN play area to the road, the sliding gate drawn back beside it, two gates for people ----
  railing(S, [[86.05, -10.9], [94.35, 0.1]]); railing(S, [[95.45, 0.1], [101.85, 0.1]]); railing(S, [[109.6, 0.1], [118.85, 0.1], [118.95, 4.85], [126.15, 14.2], [126.15, 18.9], [131.6, 18.85]]);
  for (const [x, z, dz, xb] of [[94.4, 0.1, 1, 95.4], [108.2, 0.1, -1, 109.55]]) { postAt(S, x, z, 2.45, 0.05); postAt(S, xb, z, 2.45, 0.05); gateLeaf(S, x, z, 0, dz, Math.abs(xb - x) - 0.06); }
  postAt(S, 101.9, 0.1, 2.5, 0.06); postAt(S, 108.05, 0.1, 2.5, 0.06);
}

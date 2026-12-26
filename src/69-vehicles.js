// ---------------------------------------------------------------------------
// Vehicles: hatchback, saloon, SUV, small van and the school coach. Lofted bodies, everything else painted in code
// ---------------------------------------------------------------------------
// Local axes: +x forward, +y up, +z the right-hand side (the driver's). Metres, y 0 = under the tyres. L, B, H are the outside measures without
// mirrors, r the tyre radius, ax the axles. TOP and BELT are lines along the car (x, y), W its half width: all three are stretched to L and B below.
// X and far: where the near and the far body are cut into cross-sections. F and R: windscreen and rear window from their foot to their head.
const VT = {
  hatch: { L: 4.05, B: 1.75, H: 1.45, r: 0.31, ax: [1.27, -1.26], tw: 0.2, sill: 0.21, wr: 0.6, rim: 0.085, edge: 0.09, cell: [0, 0, 480, 177], a: 2.1, h: 1.55, wheel: 0, tag: [0.41, 0.68],
    TOP: [[2.05, 0.7], [1.86, 0.83], [1.5, 0.92], [0.98, 1.0], [0.16, 1.425], [-0.35, 1.495], [-1.1, 1.475], [-1.66, 1.41], [-1.98, 1.0], [-2.05, 0.86]], BELT: [[2.05, 0.66], [1.5, 0.87], [0.98, 0.935], [-1.66, 1.0], [-1.98, 0.96], [-2.05, 0.8]],
    W: [[2.05, 0.62], [1.98, 0.735], [1.82, 0.82], [1.5, 0.86], [0.9, 0.873], [-1.3, 0.875], [-1.8, 0.835], [-1.98, 0.77], [-2.05, 0.69]], X: [2.05, 1.98, 1.82, 0.98, 0.56, 0.16, -0.35, -0.75, -1.66, -1.84, -1.98, -2.05], F: [0.98, 0.16], R: [-1.66, -1.98], far: [2.05, 1.82, 0.98, 0.16, -0.75, -1.66, -1.98, -2.05] },
  saloon: { L: 4.6, B: 1.85, H: 1.46, r: 0.32, ax: [1.4, -1.32], tw: 0.21, sill: 0.2, wr: 0.62, rim: 0.08, edge: 0.1, cell: [0, 1026, 480, 160], a: 2.34, h: 1.52, wheel: 1, tag: [0.4, 0.62], boot: 1,
    TOP: [[2.3, 0.68], [2.1, 0.81], [1.6, 0.91], [1.02, 0.985], [0.18, 1.4], [-0.32, 1.46], [-0.95, 1.425], [-1.72, 1.06], [-2.08, 1.025], [-2.24, 0.98], [-2.3, 0.86]], BELT: [[2.3, 0.64], [1.6, 0.855], [1.02, 0.92], [-1.72, 1.0], [-2.08, 0.975], [-2.24, 0.93], [-2.3, 0.8]],
    W: [[2.3, 0.64], [2.22, 0.77], [2.02, 0.865], [1.6, 0.91], [1, 0.922], [-1.5, 0.925], [-2.05, 0.885], [-2.24, 0.81], [-2.3, 0.73]], X: [2.3, 2.22, 2.02, 1.02, 0.6, 0.18, -0.32, -0.95, -1.33, -1.72, -2.08, -2.24, -2.3], F: [1.02, 0.18], R: [-0.95, -1.72], far: [2.3, 2.02, 1.02, 0.18, -0.95, -1.72, -2.24, -2.3] },
  suv: { L: 4.5, B: 1.86, H: 1.64, r: 0.335, ax: [1.39, -1.3], tw: 0.22, sill: 0.26, wr: 0.64, rim: 0.085, edge: 0.09, cell: [0, 177, 480, 171], a: 2.3, h: 1.68, wheel: 1, clad: 1, tag: [0.45, 0.8],
    TOP: [[2.3, 0.82], [2.12, 0.98], [1.7, 1.06], [1.06, 1.12], [0.3, 1.56], [-0.3, 1.64], [-1.5, 1.63], [-2.0, 1.57], [-2.22, 1.1], [-2.3, 0.97]], BELT: [[2.3, 0.78], [1.7, 1.0], [1.06, 1.05], [-2.0, 1.11], [-2.22, 1.06], [-2.3, 0.92]],
    W: [[2.3, 0.66], [2.22, 0.79], [2.02, 0.88], [1.7, 0.915], [1, 0.925], [-1.6, 0.925], [-2.05, 0.89], [-2.22, 0.83], [-2.3, 0.75]], X: [2.3, 2.22, 2.02, 1.06, 0.68, 0.3, -0.3, -1.0, -2.0, -2.12, -2.22, -2.3], F: [1.06, 0.3], R: [-2.0, -2.22], far: [2.3, 2.02, 1.06, 0.3, -0.6, -2.0, -2.22, -2.3] },
  van: { L: 4.9, B: 1.9, H: 1.95, r: 0.33, ax: [1.58, -1.4], tw: 0.21, sill: 0.25, wr: 0.75, rim: 0.12, edge: 0.13, cell: [0, 348, 480, 194], a: 2.5, h: 2.02, wheel: 2, tag: [0.5, 0.86],
    TOP: [[2.45, 0.88], [2.28, 1.04], [2.0, 1.13], [1.62, 1.2], [0.86, 1.82], [0.4, 1.93], [-1.0, 1.95], [-2.38, 1.92], [-2.43, 1.2], [-2.45, 1.0]], BELT: [[2.45, 0.84], [2.0, 1.04], [1.62, 1.09], [0.4, 1.13], [-2.38, 1.13], [-2.45, 0.94]],
    W: [[2.45, 0.7], [2.36, 0.83], [2.16, 0.93], [1.8, 0.965], [1, 0.975], [-2.2, 0.975], [-2.38, 0.96], [-2.43, 0.935], [-2.45, 0.9]], X: [2.45, 2.36, 2.16, 1.62, 1.24, 0.86, 0.4, -0.5, -2.2, -2.38, -2.43, -2.45], F: [1.62, 0.86], R: [-2.38, -2.43], far: [2.45, 2.16, 1.62, 0.86, 0.3, -2.38, -2.43, -2.45] },
  coach: { L: 12, B: 2.55, H: 3.3, r: 0.5, ax: [3.25, -2.75], tw: 0.3, sill: 0.3, wr: 1.2, rim: 0.34, edge: 0.2, cell: null, a: 6.05, h: 3.4, wheel: 3, big: 1, tag: [0.52, 0.62],
    TOP: [[6, 3.16], [5.86, 3.25], [5.5, 3.3], [-5.7, 3.3], [-6, 3.22]], BELT: [[6, 1.2], [-6, 1.2]], W: [[6, 1.12], [5.93, 1.2], [5.7, 1.262], [5.3, 1.275], [-5.6, 1.275], [-5.92, 1.235], [-6, 1.17]], X: [6, 5.93, 5.7, 5.3, 1.3, 0, -4.4, -5.6, -5.92, -6], F: null, R: null, far: [6, 5.7, 1, -5.6, -6] },
};
for (const id in VT) { // stretch the drawn lines to the outside measures; the nose and the tail bulge out by the last 5 cm
  const T = VT[id], kx = (T.L / 2 - 0.05) / T.TOP[0][0], ky = T.H / Math.max(...T.TOP.map((q) => q[1])), kz = T.B / 2 / Math.max(...T.W.map((q) => q[1])); T.e = T.L / 2 - 0.05;
  for (const q of [...T.TOP, ...T.BELT, ...T.W]) q[0] *= kx; for (const q of [...T.TOP, ...T.BELT]) q[1] *= ky; for (const q of T.W) q[1] *= kz; for (const n of ['X', 'far', 'F', 'R']) if (T[n]) T[n] = T[n].map((x) => x * kx);
}
const CAR_KINDS = ['hatch', 'saloon', 'suv', 'van'];
const VA = { W: 1024, H: 1188, blank: [868, 300], wheels: [[870, 0], [946, 0], [870, 78], [946, 78]], plate: [872, 162, 148, 32], busL: [0, 544, 860, 238], busR: [0, 784, 860, 238], busF: [863, 544, 160, 238], busB: [863, 784, 160, 238], badge: [872, 504, 46, 33] };
const vuv = (c, u, v) => [(c[0] + 1 + clamp(u, 0, 1) * (c[2] - 2)) / VA.W, 1 - (c[1] + 1 + (1 - clamp(v, 0, 1)) * (c[3] - 2)) / VA.H];
const frontCell = (T, back) => (T.big ? (back ? VA.busB : VA.busF) : [484 + (back ? 191 : 0), T.cell[1], 190, T.cell[3]]);

// Every kind is cut into the same number of pieces, so all of them share one list of triangles per level of detail and one draw call; a small
// texture holds the corners of each kind (69-poses.js does the same for people).
const VN = { near: { X: 31, wheel: 18 }, far: { X: 8, wheel: 10 } };
class VGeo { // plain lists: position, shade of the paint, normal, part (0 body, 0.25 its front, 0.5 its back, 1 rear wheel, 2 front wheel, 3 number plate, 4 badge), uv, hub (x, z)
  constructor() { this.p = []; this.c = []; this.n = []; this.k = []; this.t = []; this.h = []; this.i = []; }
  v(p, n, t, c = 1, k = 0, h = [0, 0]) { const l = Math.hypot(...n) || 1; this.p.push(...p); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.t.push(...t); this.c.push(c); this.k.push(k); this.h.push(...h); return this.k.length - 1; }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  normals(P) {
    const R = P.length, C = P[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], N = P.map((r, i) => r.map((q, j) => { const u = sub(P[Math.min(R - 1, i + 1)][j], P[Math.max(0, i - 1)][j]), w = sub(r[Math.min(C - 1, j + 1)], r[Math.max(0, j - 1)]), n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], l = Math.hypot(...n); return l > 1e-9 ? n.map((e) => e / l) : null; }));
    return (i, j) => N[i][j] || N[Math.min(R - 1, i + 1)][j] || N[Math.max(0, i - 1)][j] || [0, 1, 0];
  }
  grid(P, cell, c) { // P[row][col]; every quad looks into its own picture, so corners are not shared
    const R = P.length, C = P[0].length, nn = this.normals(P);
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) {
      const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], m = [0, 1, 2].map((a) => Q.reduce((s, [r, q]) => s + nn(r, q)[a], 0) / 4), f = cell(i, j, m);
      this.quad(...Q.map(([r, q]) => this.v(P[r][q], nn(r, q), f.uv(P[r][q]), c(P[r][q], m), f.face || 0)));
    }
  }
  skin(P, uv, c, k, h) { // a grid with one picture: shared corners
    const nn = this.normals(P), o = this.k.length, C = P[0].length; P.forEach((r, i) => r.forEach((q, j) => this.v(q, nn(i, j), uv(q, nn(i, j)), c(nn(i, j)), k, h)));
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < C - 1; j++) this.quad(o + i * C + j, o + i * C + j + 1, o + (i + 1) * C + j + 1, o + (i + 1) * C + j);
  }
}
// the outline of one cross-section, from the sill on the right-hand side up to the middle of the roof
function vehicleSection(T, x, y0) {
  const nose = (y) => lut([[0.2, 0.06], [0.42, 0], [0.56, 0.01], [0.78, 0.07], [1.0, 0.16]], y / (T.H / 1.5)), k = x > 0 ? 1 - smoothstep(0, 0.32, T.e - x) : 0;
  const yT = lut2(T.TOP, x), yB = Math.min(lut2(T.BELT, x), yT - 0.025), w = lut2(T.W, x), c = T.big ? 1 : smoothstep(0.03, 0.36, yT - yB), m = T.H / 1.5, h = yT - yB, wr = Math.min(T.wr, w - 0.07);
  const y3 = yB - 0.07, y2 = Math.min(T.big ? 0.9 : 0.62 * m, y3 - 0.03), y1 = Math.min(T.big ? 0.6 : 0.37 * m, y2 - 0.1);
  return [[y0, w - 0.018], [Math.max(y0 + 0.012, y1), w - 0.004], [Math.max(y0 + 0.024, y2), w], [Math.max(y0 + 0.036, y3), w - (T.big ? 0.001 : 0.018)], [yB, w - (T.big ? 0.004 : 0.05)],
    [yB + h * 0.5, lerp(w * 0.9, T.big ? w - 0.012 : lerp(w - 0.05, wr, 0.42), c)], [lerp(yB + h * 0.8, yT - T.rim, c), lerp(w * 0.8, wr, c)], [lerp(yB + h * 0.93, yT - T.rim * 0.26, c), lerp(w * 0.55, wr - T.edge, c)], [yT - 0.004, lerp(w * 0.27, wr * 0.52, c)], [yT, 0]]
    .map(([y, z]) => [x - (T.big ? 0.05 * smoothstep(1.6, 3.2, y) : nose(y)) * k, y, z]);
}
function vehicleShape(T, near) {
  const M = new VGeo(), N = near ? VN.near : VN.far, blank = [VA.blank[0] / VA.W, 1 - VA.blank[1] / VA.H], ra = T.r + (T.big ? 0.09 : 0.065), hub = T.r, one = () => 1;
  let X = near ? [...T.X] : [...T.far]; if (near) for (const a of T.ax) for (const k of [-1, -0.92, -0.71, -0.38, 0, 0.38, 0.71, 0.92, 1]) X.push(a + k * ra); // extra cuts round the wheel arches
  X = X.sort((a, b) => b - a).filter((x, i, A) => !i || A[i - 1] - x > 0.012 || T.ax.some((q) => Math.abs(Math.abs(x - q) - ra) < 1e-6));
  while (X.length < N.X) { let k = 1; for (let i = 2; i < X.length; i++) if (X[i - 1] - X[i] > X[k - 1] - X[k]) k = i; X.splice(k, 0, (X[k - 1] + X[k]) / 2); }
  const arch = (x) => { if (!near) return 0; for (const a of T.ax) { const d = Math.abs(x - a); if (d < ra + 1e-6) return d > ra * 0.98 ? T.sill : hub + Math.sqrt(ra * ra - d * d); } return 0; };
  const half = (x) => vehicleSection(T, x, Math.max(T.sill + 0.05 * (1 - smoothstep(0, 0.2, Math.min(T.e - x, T.e + x))), arch(x)));
  const J = near ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 2, 4, 6, 7, 9], nJ = J.length, rows = X.map((x) => { const h = half(x); return [...J.map((j) => h[j]), ...[...J].reverse().slice(1).map((j) => [h[j][0], h[j][1], -h[j][2]])]; });
  const face = (back) => { const c = frontCell(T, back), a = T.big ? 1.3 : 0.95; return { face: back ? 0.5 : 0.25, uv: (p) => vuv(c, 0.5 + (back ? p[2] : -p[2]) / (2 * a), p[1] / T.h) }; }, FR = face(false), BK = face(true), TOP = { uv: () => blank };
  const side = (z) => ({ uv: (p) => (T.big ? vuv(z > 0 ? VA.busR : VA.busL, 0.5 + ((z > 0 ? 1 : -1) * p[0]) / (2 * T.a), p[1] / T.h) : vuv(T.cell, 0.5 + p[0] / (2 * T.a), p[1] / T.h)) }), S1 = side(1), S0 = side(-1), top6 = J.indexOf(6), belt = J.indexOf(4);
  M.grid(rows, (i, j, m) => { const x = (X[i] + X[i + 1]) / 2, roof = Math.min(j, 2 * nJ - 3 - j) >= top6; if (!T.big) { if (x > T.X[1] || (roof && x < T.F[0] && x > T.F[1])) return FR; if (x < T.X[T.X.length - 2] || (x < T.R[0] && x > T.R[1] && Math.min(j, 2 * nJ - 3 - j) >= belt)) return BK; if (roof) return TOP; } if (m[0] > 0.72 && X[i] > T.e - 0.15) return FR; if (m[0] < -0.72) return BK; return m[1] > 0.93 ? TOP : m[2] > 0 ? S1 : S0; }, (p) => (p[1] < T.sill + 0.07 ? 0.6 : 1));
  for (const back of [false, true]) { // nose and tail
    const e = back ? rows[rows.length - 1] : rows[0], cols = near ? [1, 0.55, 0, -0.55, -1] : [1, 0, -1], P = []; for (let j = 0; j < nJ; j++) P.push(cols.map((c) => [e[j][0] + (back ? -1 : 1) * 0.05 * (1 - c * c), e[j][1], e[j][2] * c]));
    M.grid(back ? P.map((r) => [...r].reverse()) : P, () => (back ? BK : FR), one);
  }
  { // soft corners: where the pieces meet they share one normal
    const at = new Map(), key = (v) => Math.round(M.p[v * 3] * 2000) + ',' + Math.round(M.p[v * 3 + 1] * 2000) + ',' + Math.round(M.p[v * 3 + 2] * 2000); for (let v = 0; v < M.k.length; v++) { const q = key(v), a = at.get(q) || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] += M.n[v * 3 + i]; at.set(q, a); }
    for (let v = 0; v < M.k.length; v++) { const a = at.get(key(v)), l = Math.hypot(...a); if (l > 0.1) for (let i = 0; i < 3; i++) M.n[v * 3 + i] = a[i] / l; }
  }
  { const zb = lut2(T.W, 0) - T.tw - 0.1, y = T.sill + 0.03, a = T.e - 0.07; M.quad(...[[a, zb], [-a, zb], [-a, -zb], [a, -zb]].map(([x, z]) => M.v([x, y, z], [0, -1, 0], blank, 0.02))); } // floor
  T.ax.forEach((ax, f) => { for (const s of [1, -1]) {
    const w = lut2(T.W, ax), zo = s * (near ? w - 0.012 : w + 0.012), zi = zo - s * (T.tw + 0.1), wc = [...VA.wheels[T.wheel], 76, 76], n = N.wheel;
    if (near) { // dark arch lining with its back wall
      const A = []; for (let q = 0; q <= 8; q++) { const a = (q / 8) * Math.PI; A.push([ax + Math.cos(a) * ra, q % 8 ? hub + Math.sin(a) * ra : T.sill, Math.cos(a), Math.sin(a)]); }
      const I = A.map(([x, y, c, d]) => [M.v([x, y, zo], [-c, -d, 0], blank, 0.05), M.v([x, y, zi], [-c, -d, s], blank, 0.01)]), c = M.v([ax, T.sill, zi], [0, 0, s], blank, 0.01);
      for (let q = 0; q < 8; q++) { const [a, b] = I[q], [d, e] = I[q + 1]; if (s > 0) M.i.push(a, e, b, a, d, e, c, b, e); else M.i.push(a, b, e, a, e, d, c, e, b); }
    }
    const R = (near ? [[0.001, -0.46], [1, -0.5], [1, 0.36], [0.95, 0.5], [0.7, 0.5], [0.66, 0.34], [0.001, 0.42]] : [[1, -0.5], [1, 0.5], [0.001, 0.5]]).map(([r, z]) => { const row = []; for (let q = 0; q <= n; q++) { const a = (s * q * 2 * Math.PI) / n; row.push([ax + Math.cos(a) * r * T.r, hub + Math.sin(a) * r * T.r, zo + s * (z - 0.5) * T.tw]); } return row; });
    M.skin(R, (p) => { const u = p[0] - ax, v = p[1] - hub, r = 0.484 / ((p[2] - zo) * s < -0.6 * T.tw ? Math.hypot(u, v) : T.r); return vuv(wc, 0.5 + u * r, 0.5 + v * r); }, () => hub, f ? 1 : 2, [ax, s * (w - T.tw / 2)]);
  } });
  if (!near) return M;
  { // door mirrors on a stalk; on the coach they hang from arms at the front corners. Rows of rings: centre, half axes
    const x = T.big ? 0 : lerp(T.F[1], T.F[0], 0.7), y = T.big ? 0 : lut2(T.BELT, x) + 0.05, w = T.big ? 0 : lut2(T.W, x), g = vuv(frontCell(T, true), 0.5, T.big ? 0.68 : (lut2(T.TOP, T.R[0]) * 0.55 + lut2(T.TOP, T.R[1]) * 0.45) / T.h);
    const R = T.big ? [[[5.55, 3.08, 1.12], [0, 0.03, 0], [0, 0, 0.03]], [[5.95, 3.06, 1.3], [0, 0.028, 0], [-0.012, 0, 0.025]], [[6.14, 2.88, 1.43], [0.024, 0.014, 0], [0, 0, 0.026]], [[6.14, 2.8, 1.43], [0.05, 0, 0], [0, 0, 0.1]], [[6.14, 2.36, 1.43], [0.055, 0, 0], [0, 0, 0.115]], [[6.14, 2.3, 1.43], [0.001, 0, 0], [0, 0, 0.001]]]
      : [[[x, y - 0.055, w - 0.05], [0.045, 0, 0], [0, 0.02, 0]], [[x, y - 0.04, w + 0.035], [0.038, 0, 0], [0, 0.022, 0]], [[x, y + 0.01, w + 0.05], [0.055, 0, 0], [0, 0.055, 0]], [[x - 0.01, y + 0.02, w + 0.12], [0.068, 0, 0], [0, 0.074, 0]], [[x - 0.025, y + 0.015, w + 0.2], [0.055, 0, 0], [0, 0.06, 0]], [[x - 0.035, y + 0.012, w + 0.222], [0.001, 0, 0], [0, 0.001, 0]]];
    for (const s of [1, -1]) M.grid(R.map(([c, u, v]) => { const r = []; for (let q = 0; q <= 10; q++) { const a = (s * q * Math.PI) / 5, k = Math.max(-0.45, Math.cos(a)), l = Math.sin(a), p = [0, 1, 2].map((i) => c[i] + k * u[i] + l * v[i]); r.push([p[0], p[1], p[2] * s]); } return r; }), (i, j, m) => (m[0] < -0.8 ? { uv: () => g } : TOP), (p, m) => (T.big ? 0.05 : m[1] < -0.5 ? 0.3 : 0.94));
  }
  for (const back of [false, true]) { // number plates
    const d = back ? -1 : 1, x = d * (T.L / 2 + 0.006), y = T.tag[back ? 1 : 0]; M.quad(...[[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => M.v([x, y + b * 0.056, -a * d * 0.26], [d, 0, 0], vuv(VA.plate, 0.5 + a * 0.5, 0.5 + b * 0.5), 0.9, 3)));
  }
  { // parking badge behind the windscreen, on the passenger's side; only drawn for the car that has one
    const q = T.big ? null : [lerp(T.F[0], T.F[1], 0.08), lerp(T.F[0], T.F[1], 0.24)], skin = (x, z) => { let i = 0; while (i < X.length - 2 && X[i + 1] > x) i++; const y = (r) => { let j = r.length - 1; while (j > 1 && r[j - 1][2] < z) j--; const [a, b] = [r[j - 1], r[j]]; return lerp(b[1], a[1], (z - b[2]) / (a[2] - b[2] || 1)); }; return lerp(y(rows[i + 1]), y(rows[i]), (x - X[i + 1]) / (X[i] - X[i + 1])); };
    M.quad(...[[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { if (!q) return M.v([0, 1, 0], [0, 1, 0], blank, 1, 4); const x = q[b], z = -0.42 - 0.15 * a; return M.v([x, skin(x, z) + 0.008, z], [0.5, 0.86, 0], vuv(VA.badge, a, b), 0.9, 4); }));
  }
  return M;
}
const lut2 = (T, x) => { for (let i = 1; i < T.length; i++) if (x >= T[i][0]) { const [a, u] = T[i - 1], [b, v] = T[i]; return lerp(v, u, clamp((x - b) / (a - b), 0, 1)); } return T[T.length - 1][1]; }; // tables that run from front to back

// ---- the pictures -----------------------------------------------------------------------------------------------------------------------
const GLASS = 'rgba(20,27,33,0.9)'; // this strength of cover marks glass for the shader
const PLATES = [['191-G-0417', 'GAILLIMH'], ['222-G-0088', 'GAILLIMH'], ['161-G-0935', 'GAILLIMH'], ['12-G-0273', 'GAILLIMH'], ['08-G-0561', 'GAILLIMH'], ['241-G-0024', 'GAILLIMH'], ['171-MO-0318', 'MAIGH EO'], ['202-D-0746', 'BAILE ÁTHA CLIATH'], ['231-CE-0159', 'AN CLÁR'], ['06-G-0830', 'GAILLIMH']]; // invented: the last part of a real number never starts with 0
function vehicleAtlas() {
  const K = LOW_POWER ? 1 : 2, [cv, c] = mkCanvas(VA.W * K, VA.H * K);
  const view = (cell, w, h, flip, fn) => { c.save(); c.scale(K, K); c.beginPath(); c.rect(cell[0], cell[1], cell[2], cell[3]); c.clip(); c.translate(cell[0] + 1 + (cell[2] - 2) / 2, cell[1] + cell[3] - 1); c.scale((flip ? -1 : 1) * (cell[2] - 2) / w, -(cell[3] - 2) / h); fn(); c.restore(); };
  const poly = (P, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }, line = (P, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }, disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, both = (fn) => { fn(1); fn(-1); }, box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const SEAM = 'rgba(6,8,10,0.72)', TRIM = '#101214', text = (s, x, y, h, f, font, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, -1); c.fillStyle = f; c.font = `${font} 100px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(h / 100, h / 100); c.fillText(s, 0, 0); c.restore(); };
  for (const id of CAR_KINDS) {
    const T = VT[id], m = T.H / 1.5, F = T.F, R = T.R, ra = T.r + 0.065, van = id === 'van', y = (v) => v * m, low = T.sill + (T.clad ? 0.16 : 0.1), sec = (x, j) => vehicleSection(T, x, T.sill)[j], along = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(lerp(a, b, i / n)));
    const yb = (x) => lut2(T.BELT, x) + 0.004, yr = (x) => sec(x, 6)[1], zf = lut2(T.W, T.X[1]), xf = T.X[1] - 0.03, xr = T.X[T.X.length - 2], zr = lut2(T.W, xr); // zf, xf and zr, xr: the corners where the pictures of front and back meet those of the sides
    const lampF = [0.6, 0.75].map(y), lampR = van ? [0.8, 1.26] : T.boot ? [0.7, 0.85] : [0.715, 0.865].map(y);
    view(T.cell, 2 * T.a, T.h, false, () => {
      box(-T.a, 0, 2 * T.a, T.sill + (T.clad ? 0.13 : 0.07), TRIM); for (const [a, b] of [[T.ax[0] + ra * 0.8, T.a], [-T.a, T.ax[1] - ra * 0.8]]) box(a, 0, b - a, low, TRIM); // sills and lower bumpers
      for (const a of T.ax) { if (T.clad) disc(a, T.r, ra + 0.055, '#17191b'); disc(a, T.r, ra, '#050607'); }
      const back = van ? 0.02 : R[0] + (id === 'hatch' ? 0.3 : 0.12), P = along(F[0], van ? 0.05 : -0.35, 20, (x) => [x, yr(x) - 0.045]).filter(([x, h]) => h > yb(x) + 0.012); // side windows: their edge follows the pillar and the roof
      P.unshift([P[0][0] + 0.03, yb(P[0][0])]); if (van) P.push([back, yr(back) - 0.045], [back - 0.04, yb(back)]); else if (T.boot) P.push([-0.62, yr(-0.62) - 0.05], [-0.9, yr(-0.9) - 0.07], [-1.24, yb(-1.24) + 0.1], [-1.2, yb(-1.2)]); else P.push([-1.1, yr(-1.1) - 0.045], [back - 0.02, yr(back) - 0.06], [back - (id === 'hatch' ? 0.2 : 0.13), yb(back) + 0.05], [back + 0.06, yb(back)]);
      const shape = (Q) => { c.beginPath(); Q.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); }; c.save(); shape(P); c.clip(); c.clearRect(-3, 0, 6, 3);
      const g = c.createLinearGradient(0, yb(0), 0, yr(0)); g.addColorStop(0, 'rgba(12,16,20,0.9)'); g.addColorStop(1, 'rgba(27,35,42,0.9)'); c.fillStyle = g; c.fillRect(-3, 0, 6, 3);
      for (const q of van ? [0.42] : [0.0, T.boot ? -0.86 : -0.98]) poly([[q - 0.12, yb(q)], [q - 0.2, yr(q) - 0.2], [q - 0.04, yr(q) - 0.17], [q + 0.1, yb(q)]], 'rgba(4,6,8,0.45)'); c.restore(); // seats
      line([...P, P[0]], TRIM, 0.024);
      const B = van ? [0.02] : id === 'suv' ? [-0.36, -1.28] : [-0.4]; for (const b of B) line([[b + 0.02, yb(b)], [b - 0.02, yr(b) - 0.03]], TRIM, 0.075);
      const d0 = F[0] - 0.12, d1 = van ? 0.02 : B[0], d2 = van ? 0 : T.ax[1] + ra * 0.86, foot = T.sill + 0.1; // door gaps
      line([[d0, yb(d0)], [d0 + 0.02, y(0.62)], [d0 - 0.06, foot], [d1 - 0.02, foot], [d1, yb(d1)]], SEAM, 0.011);
      if (!van) line([[d1, yb(d1)], [d1 - 0.02, foot], [d2 + 0.1, foot], [d2 - 0.02, T.r + ra * 0.62], [d2 - 0.2, y(0.8)], [d2 - 0.2, yb(d2)]], SEAM, 0.011); else { line([[d1 - 0.06, foot], [d1 - 0.06, 1.8], [-0.98, 1.8], [-0.98, foot]], SEAM, 0.011); line([[-1.0, 1.1], [-2.3, 1.1]], SEAM, 0.016); }
      for (const [x, h] of van ? [[0.2, 1.0], [-0.86, 1.02]] : [[d1 + 0.17, y(0.86)], [d2 - 0.06, y(0.88)]]) { box(x - 0.085, h - 0.022, 0.17, 0.034, 'rgba(0,0,0,0.42)'); box(x - 0.08, h - 0.004, 0.16, 0.018, 'rgba(255,255,255,0.35)'); }
      line([[T.ax[0] - ra, y(0.63)], [T.ax[1] + ra, y(0.66)]], 'rgba(0,0,0,0.18)', 0.02); line([[T.ax[0] - ra, y(0.655)], [T.ax[1] + ra, y(0.685)]], 'rgba(255,255,255,0.12)', 0.014);
      const [a, b] = lampF, [u, v] = lampR; poly([[T.a, a - 0.02], [T.a, b + 0.015], [xf, b + 0.015], [xf - 0.345, y(0.8)], [xf - 0.285, y(0.69)], [xf, a - 0.02]], '#1b1f23'); poly([[T.a, a], [T.a, b - 0.005], [xf, b - 0.005], [xf - 0.31, y(0.785)], [xf - 0.26, y(0.7)], [xf, a]], '#aab2b7'); // lamps reach round the corners
      poly(van ? [[-T.a, u], [-T.a, v], [xr + 0.13, v - 0.02], [xr + 0.11, u + 0.02]] : [[-T.a, u], [-T.a, v], [xr, v], [xr + 0.25, y(0.885)], [xr + 0.33, y(0.745)], [xr, u]], '#a51518'); line([[-T.a, y(0.55)], [T.ax[1] - ra * 1.05, y(0.55)]], SEAM, 0.01); line([[T.a, y(0.55)], [T.ax[0] + ra * 1.05, y(0.55)]], SEAM, 0.01);
    });
    view(frontCell(T, false), 1.9, T.h, false, () => {
      const ya = lut2(T.TOP, F[0]), [a, b] = lampF; box(-1, 0, 2, low, TRIM);
      poly([[-0.6, y(0.3)], [0.6, y(0.3)], [0.53, y(0.5)], [-0.53, y(0.5)]], TRIM); for (let i = 0; i < 3; i++) line([[-0.56, y(0.34 + i * 0.05)], [0.56, y(0.34 + i * 0.05)]], '#2b2f33', 0.01); // lower intake
      poly([[-0.42, y(0.58)], [0.42, y(0.58)], [0.47, y(0.68)], [-0.47, y(0.68)]], '#0c0e10'); line([[-0.46, y(0.685)], [0.46, y(0.685)]], '#9aa1a6', 0.014); for (let i = 1; i < 3; i++) line([[-0.44, y(0.58 + i * 0.033)], [0.44, y(0.58 + i * 0.033)]], '#33383c', 0.009);
      line([[-zf, y(0.55)], [-0.56, y(0.53)]], SEAM, 0.01); line([[zf, y(0.55)], [0.56, y(0.53)]], SEAM, 0.01);
      both((s) => { poly([[s * 0.48, a], [s * zf, a - 0.02], [s, a - 0.02], [s, b + 0.015], [s * zf, b + 0.015], [s * 0.51, y(0.7)]], '#1b1f23'); poly([[s * 0.51, a + 0.018], [s * zf, a], [s, a], [s, b - 0.005], [s * zf, b - 0.005], [s * 0.54, y(0.688)]], '#8f989e'); disc(s * (zf - 0.15), y(0.655), 0.036, '#ffffff'); disc(s * (zf - 0.05), y(0.672), 0.038, '#ffffff'); disc(s * (zf - 0.09), y(0.4), 0.04, '#23272b'); });
      line([[-0.7, y(0.735)], [-0.62, y(0.745)], [0.62, y(0.745)], [0.7, y(0.735)]], SEAM, 0.01);
      const E = along(F[0], F[1], 10, (x) => sec(x, 6)).map(([, h, z], i) => [z - 0.048, i ? h : h - 0.03]), W = [...E.map(([z, h]) => [-z, h]), [0, lut2(T.TOP, F[1]) - 0.004], ...E.reverse()], ring = () => { c.beginPath(); W.forEach(([u, v], i) => (i ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); }; // windscreen: its edge runs beside the pillars
      c.save(); ring(); c.clip(); c.clearRect(-1, 0, 2, 3); const yh = lut2(T.TOP, F[1]), h = yh - ya, g = c.createLinearGradient(0, ya, 0, yh); g.addColorStop(0, 'rgba(10,13,16,0.9)'); g.addColorStop(1, 'rgba(32,41,49,0.9)'); c.fillStyle = g; c.fillRect(-1, 0, 2, 3);
      both((s) => poly([[s * 0.2, ya], [s * 0.2, ya + h * 0.5], [s * 0.27, ya + h * 0.68], [s * 0.42, ya + h * 0.68], [s * 0.5, ya + h * 0.5], [s * 0.5, ya]], 'rgba(2,3,5,0.42)')); // seats, and the steering wheel on the right-hand side: on the left in this picture
      c.strokeStyle = 'rgba(1,2,3,0.8)'; c.lineWidth = 0.026; c.beginPath(); c.ellipse(-0.35, ya + h * 0.3, 0.17, h * 0.2, 0, 0, 7); c.stroke(); box(-1, ya - 0.05, 2, 0.05 + h * 0.12, 'rgba(5,6,8,0.6)'); c.restore();
      ring(); c.strokeStyle = TRIM; c.lineWidth = 0.024; c.stroke(); line([[-0.62, ya], [0.62, ya]], TRIM, 0.05); line([[-0.52, ya + 0.02], [0.04, ya + 0.06]], '#08090a', 0.02); line([[0.06, ya + 0.02], [0.58, ya + 0.06]], '#08090a', 0.02); box(-0.06, yh - 0.075, 0.12, 0.035, '#0a0b0d');
    });
    view(frontCell(T, true), 1.9, T.h, false, () => {
      const y0 = van ? 1.24 : lut2(T.TOP, R[1]) + 0.015, y1 = lut2(T.TOP, R[0]) - (van ? 0.22 : 0.035), wb = T.wr - 0.07, lid = T.boot ? lut2(T.TOP, -T.e) - 0.02 : y0 - 0.03, [u, v] = lampR; box(-1, 0, 2, low, TRIM); line([[-1, y(0.55)], [-0.62, y(0.55)], [-0.56, y(0.53)], [0.56, y(0.53)], [0.62, y(0.55)], [1, y(0.55)]], SEAM, 0.011);
      const E = van ? null : along(R[1], R[0], 6, (x) => sec(x, 6)).map(([, h, z]) => [Math.min(z, lut2(T.W, R[1]) - 0.1) - 0.045, clamp(h, y0, y1)]), panes = van ? [[[-wb, y0], [-0.03, y0], [-0.03, y1], [-wb, y1]], [[0.03, y0], [wb, y0], [wb, y1], [0.03, y1]]] : [[...E.map(([z, h]) => [-z, h]), ...E.reverse()]];
      for (const Q of panes) { const ring = () => { c.beginPath(); Q.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); }; c.save(); ring(); c.clip(); c.clearRect(-1, 0, 2, 3); box(-1, 0, 2, 3, 'rgba(17,22,27,0.9)'); if (!van) both((s) => box(s * 0.36 - 0.13, y0, 0.26, (y1 - y0) * 0.5, 'rgba(3,5,7,0.4)')); c.restore(); ring(); c.strokeStyle = TRIM; c.lineWidth = 0.032; c.stroke(); }
      if (van) { line([[0, low], [0, 1.84]], SEAM, 0.014); box(0.05, 0.98, 0.14, 0.03, '#15171a'); both((s) => { poly([[s * (zr - 0.12), u], [s, u], [s, v], [s * (zr - 0.12), v]], '#a51518'); poly([[s * (zr - 0.12), 0.94], [s, 0.94], [s, 1.02], [s * (zr - 0.12), 1.02]], '#d9b3a0'); }); } else {
        both((s) => { poly([[s * 0.5, lerp(u, v, 0.25)], [s * zr, u], [s, u], [s, v], [s * 0.52, v]], '#a51518'); poly([[s * 0.52, lerp(u, v, 0.42)], [s * 0.64, lerp(u, v, 0.35)], [s * 0.64, lerp(u, v, 0.58)], [s * 0.52, lerp(u, v, 0.63)]], '#d8d3cd'); disc(s * (zr - 0.05), lerp(u, v, 0.55), 0.03, '#d42a20'); });
        line([[-0.56, lid], [-0.6, y(0.74)], [-0.55, y(0.55)], [0.55, y(0.55)], [0.6, y(0.74)], [0.56, lid]], SEAM, 0.011); if (!T.boot) line([[-0.4, y0 + 0.03], [0.02, y0 + 0.06]], '#0a0b0d', 0.018); }
      both((s) => box(s * 0.6 - 0.07, low + 0.04, 0.14, 0.028, '#8c1a16'));
    });
  }
  // wheels: two alloys, a steel wheel with cover, the bus wheel
  VA.wheels.forEach(([x, y], k) => view([x, y, 76, 76], 2.06, 2.06, false, () => {
    c.translate(0, 1.03); disc(0, 0, 1.05, '#141516'); disc(0, 0, 0.9, '#1b1c1e'); disc(0, 0, 0.7, k === 3 ? '#8f9498' : '#0b0c0d'); c.strokeStyle = '#b9bec2'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, 0.61, 0, 7); c.stroke();
    if (k < 2) for (let i = 0; i < (k ? 7 : 5) * 2; i++) { const a = Math.floor(i / 2) * ((2 * Math.PI) / (k ? 7 : 5)) + (i % 2 ? 0.15 : -0.15) * (k ? 0.7 : 1); line([[Math.cos(a) * 0.1, Math.sin(a) * 0.1], [Math.cos(a) * 0.61, Math.sin(a) * 0.61]], k ? '#9ba1a6' : '#c3c8cb', k ? 0.07 : 0.1); }
    else { disc(0, 0, 0.61, k === 3 ? '#c9cdd0' : '#aeb3b7'); for (let i = 0; i < 10; i++) disc(Math.cos(i * 0.628) * 0.47, Math.sin(i * 0.628) * 0.47, k === 3 ? 0.05 : 0.07, '#26292c'); if (k === 3) disc(0, 0, 0.26, '#6d7276'); }
    disc(0, 0, 0.15, '#d5d9db'); disc(0, 0, 0.1, '#7e858a');
  }));
  PLATES.forEach(([n, county], k) => { const [x, y, w, h] = VA.plate; view([x, y + k * 34, w, h], 0.52, 0.112, false, () => { box(-0.26, 0, 0.52, 0.112, '#f4f5f2'); box(-0.26, 0, 0.042, 0.112, '#1b3fa0'); text('IRL', -0.239, 0.028, 0.03, '#ffffff', 'bold'); c.fillStyle = '#f3d02a'; for (let i = 0; i < 8; i++) { const a = i * 0.785; disc(-0.239 + Math.cos(a) * 0.012, 0.075 + Math.sin(a) * 0.012, 0.0028, '#f3d02a'); } text(county, 0.02, 0.1, 0.017, '#16181a', 'bold'); text(n, 0.02, 0.046, 0.082, '#101113', 'bold'); }); });
  // the coach: white, with a dark blue and sea-green sweep; one door, at the front on the left-hand side, and a way out for emergencies on the right
  const GRN = '#24716d', NAV = '#1b2947', GOLD = '#efbf1f', pane = (P) => { c.save(); c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); c.clearRect(-7, 0, 14, 4); c.fillStyle = GLASS; c.fillRect(-7, 0, 14, 4); c.restore(); }, glassBand = (x0, x1, y0, y1) => pane([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const sign = (x, y, w, h, flip) => { box(x - w / 2 - 0.02, y - h / 2 - 0.02, w + 0.04, h + 0.04, '#15171a'); box(x - w / 2, y - h / 2, w, h, GOLD); text('BUS SCOILE', x, y, h * 0.9, '#121314', 'bold', flip); };
  for (const left of [true, false]) view(left ? VA.busL : VA.busR, 12.1, 3.4, left, () => { // drawn with the front at +x; the left side is turned over, so its lettering is turned back
    box(-6.05, 0, 12.1, 0.42, '#24272a');
    poly([[-6.05, 0.42], [-6.05, 1.42], [-4.7, 1.42], [-3.2, 1.1], [-0.9, 0.42]], NAV); poly([[-4.7, 1.42], [-4.25, 1.42], [-2.75, 1.08], [-0.3, 0.42], [-0.9, 0.42], [-3.2, 1.1]], GRN);
    const y0 = 1.52, y1 = 2.82; poly([[-5.82, y0], [-5.82, y1], [5.5, y1], [5.86, y0 + 0.1], [5.86, y0 - 0.12], [4.5, y0 - 0.12], [4.35, y0]], TRIM); // one dark band of glass
    const win = left ? [[-5.74, -4.36], [-4.3, -2.92], [-2.86, -1.48], [-1.42, -0.04], [0.02, 1.4], [1.46, 2.84], [2.9, 4.3]] : [[-5.74, -4.36], [-4.3, -2.92], [-2.86, -1.48], [-1.42, -0.32], [0.62, 1.7], [1.76, 3.14], [3.2, 4.4]];
    for (const [a, b] of win) { glassBand(a, b, y0 + 0.05, y1 - 0.05); for (let q = a + 0.3; q < b - 0.1; q += 0.72) { box(q - 0.2, y0 + 0.05, 0.4, 0.42, 'rgba(24,46,62,0.42)'); box(q - 0.14, y0 + 0.45, 0.28, 0.13, 'rgba(120,128,132,0.28)'); } }
    if (left) { // the door
      box(4.5, 0.34, 0.98, 2.5, TRIM); box(4.56, 0.4, 0.86, 2.38, '#dcdfde'); box(4.62, 0.86, 0.74, 1.86, TRIM); glassBand(4.65, 5.33, 0.9, 2.68); line([[4.72, 0.95], [4.72, 1.75]], '#d9a92f', 0.03); box(4.66, 0.44, 0.7, 0.05, '#9aa0a3'); pane([[5.54, 1.45], [5.8, 1.45], [5.8, 1.68], [5.54, 2.58]]);
    } else { // driver's window and the emergency door
      pane([[4.52, 1.45], [5.8, 1.45], [5.8, 1.68], [5.45, 2.74], [4.52, 2.74]]); line([[4.95, 1.45], [4.95, 2.74]], TRIM, 0.035); box(-0.26, 0.62, 0.84, 2.22, TRIM); box(-0.22, 0.66, 0.76, 0.84, '#e6e8e6'); glassBand(-0.2, 0.52, 1.57, 2.76); box(0.36, 1.2, 0.12, 0.05, '#b0271f'); line([[0.0, 1.62], [0.32, 1.62]], '#b0271f', 0.05);
    }
    for (const a of VT.coach.ax) { disc(a, VT.coach.r, 0.62, '#0a0b0c'); }
    const hatchline = 'rgba(0,0,0,0.42)'; line([[2.55, 1.3], [-2.05, 1.3]], hatchline, 0.014); for (const x of [2.55, 1.42, 0.68, -0.36, -1.2, -2.05]) line([[x, 0.42], [x, 1.3]], hatchline, 0.014); for (const x of [2.0, 1.05, -0.8, -1.62]) box(x - 0.07, 0.56, 0.14, 0.035, '#7d8387'); // luggage doors
    line([[-5.9, 1.3], [-3.45, 1.3]], hatchline, 0.012); if (!left) for (let q = 0; q < 6; q++) line([[-5.6, 0.62 + q * 0.07], [-4.5, 0.62 + q * 0.07]], 'rgba(0,0,0,0.5)', 0.026);
    for (const x of [-5.3, -3.6, -0.9, 1.05, 2.45, 4.3]) box(x - 0.05, 0.44, 0.1, 0.045, '#d9801f');
    poly([[5.95, 0.6], [5.95, 0.92], [5.62, 0.92], [5.72, 0.6]], '#1b1f23'); box(-6.05, 0.7, 0.09, 0.62, '#a51518');
  });
  view(VA.busF, 2.6, 3.4, false, () => { // the driver sits on the right-hand side: on the left in this picture
    box(-1.3, 0, 2.6, 0.42, '#24272a'); box(-0.6, 0.42, 1.2, 0.2, '#24272a'); for (let i = 0; i < 3; i++) line([[-0.62, 0.72 + i * 0.055], [0.62, 0.72 + i * 0.055]], 'rgba(10,12,14,0.8)', 0.02);
    poly([[-1.3, 1.02], [1.3, 1.02], [1.3, 1.12], [0.3, 1.09], [-0.3, 1.09], [-1.3, 1.12]], NAV); poly([[-1.2, 1.22], [1.2, 1.22], [1.17, 2.8], [1.08, 3.12], [-1.08, 3.12], [-1.17, 2.8]], TRIM); pane([[-1.15, 1.28], [1.15, 1.28], [1.1, 2.74], [-1.1, 2.74]]);
    box(-1.12, 1.28, 2.24, 0.16, 'rgba(6,8,10,0.55)'); poly([[-0.8, 1.44], [-0.3, 1.44], [-0.33, 1.9], [-0.44, 2.08], [-0.66, 2.08], [-0.77, 1.9]], 'rgba(3,5,7,0.4)'); c.strokeStyle = 'rgba(2,3,4,0.75)'; c.lineWidth = 0.035; c.beginPath(); c.ellipse(-0.55, 1.5, 0.24, 0.17, 0, 0, 7); c.stroke(); // seat back and wheel
    box(-1.1, 2.4, 2.2, 0.34, 'rgba(4,6,8,0.35)'); sign(0, 2.94, 1.56, 0.28); line([[-0.98, 1.3], [-0.12, 1.46]], '#08090a', 0.032); line([[0.12, 1.3], [0.98, 1.46]], '#08090a', 0.032);
    both((s) => { poly([[s * 0.72, 0.6], [s * 1.22, 0.6], [s * 1.24, 0.94], [s * 0.86, 0.9]], '#1b1f23'); disc(s * 0.9, 0.74, 0.085, '#ffffff'); disc(s * 1.1, 0.76, 0.075, '#ffffff'); box(s * 1.0 - 0.13, 0.47, 0.26, 0.05, '#c9701c'); });
  });
  view(VA.busB, 2.6, 3.4, false, () => {
    box(-1.3, 0, 2.6, 0.42, '#24272a'); box(-1.3, 0.42, 2.6, 1.0, NAV); poly([[-1.3, 1.42], [1.3, 1.42], [1.3, 1.5], [-1.3, 1.5]], GRN); poly([[-1.02, 1.74], [1.02, 1.74], [0.98, 2.66], [-0.98, 2.66]], TRIM); pane([[-0.97, 1.79], [0.97, 1.79], [0.93, 2.61], [-0.93, 2.61]]); sign(0, 2.92, 1.56, 0.28);
    box(-0.86, 0.72, 1.72, 0.62, 'rgba(8,10,16,0.5)'); for (let i = 0; i < 7; i++) line([[-0.82, 0.78 + i * 0.083], [0.82, 0.78 + i * 0.083]], 'rgba(0,0,0,0.65)', 0.03);
    both((s) => { box(s * 1.09 - 0.1, 0.62, 0.2, 0.72, '#1b1f23'); disc(s * 1.09, 1.22, 0.078, '#d42a20'); disc(s * 1.09, 1.03, 0.07, '#c9701c'); disc(s * 1.09, 0.86, 0.07, '#d42a20'); disc(s * 1.09, 0.7, 0.055, '#d9d6d0'); });
  });
  view(VA.badge, 0.148, 0.106, false, () => { box(-0.074, 0, 0.148, 0.106, '#c3dcea'); box(-0.066, 0.036, 0.06, 0.062, '#1b4fa3'); c.strokeStyle = '#ffffff'; c.lineWidth = 0.006; c.beginPath(); c.arc(-0.038, 0.058, 0.014, 1.2, 6); c.stroke(); disc(-0.041, 0.088, 0.0055, '#ffffff'); line([[-0.04, 0.08], [-0.038, 0.063], [-0.026, 0.063], [-0.02, 0.047]], '#ffffff', 0.006); for (const y of [0.09, 0.075, 0.06, 0.045]) line([[0.004, y], [0.062, y]], '#3d5a74', 0.005); line([[-0.06, 0.02], [0.06, 0.02]], '#3d5a74', 0.008); });
  const t = toTex(cv, { repeat: false }); t.name = 'Vehicles'; return t;
}

// ---- shapes in a texture, and the material: paint and glass with a cheap reflection of sky and ground, turning wheels, plates, lamps -----------------
const CARS = { near: LOW_POWER ? 24 : 45, shape: {}, row: {}, form: null, mesh: [], shade: null, group: null, lead: null }, VROW = 341; // corners per row of the texture, three texels each
function packShapes() {
  for (const id in VT) CARS.shape[id] = [vehicleShape(VT[id], true), vehicleShape(VT[id], false)];
  const all = Object.entries(CARS.shape).flatMap(([id, S]) => S.map((s, k) => [id, k, s])); all.push(['lead', 0, CARS.shape.lead = chargingLead(CARS.shape.hatch[0])]);
  let rows = 0; for (const [id, k, s] of all) { (CARS.row[id] = CARS.row[id] || [])[k] = rows; rows += Math.ceil(s.k.length / VROW); }
  const d = new Float32Array(VROW * 3 * rows * 4); for (const [id, k, s] of all) for (let v = 0, o = CARS.row[id][k] * VROW * 12; v < s.k.length; v++, o += 12) d.set([s.p[v * 3], s.p[v * 3 + 1], s.p[v * 3 + 2], s.c[v], s.n[v * 3], s.n[v * 3 + 1], s.n[v * 3 + 2], s.k[v], s.t[v * 2], s.t[v * 2 + 1], s.h[v * 2], s.h[v * 2 + 1]], o);
  const t = CARS.form = new THREE.DataTexture(d, VROW * 3, rows, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true;
}
function vehicleMaterial() {
  const m = new THREE.MeshPhongMaterial({ shininess: 90, specular: 0x555555, emissive: 0xffffff, emissiveIntensity: 0.2 }), map = vehicleAtlas(); m.name = 'vehicles'; m.userData.map = map;
  m.onBeforeCompile = (s) => {
    s.uniforms.uInk = { value: map }; s.uniforms.uForm = { value: CARS.form };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform highp sampler2D uForm; attribute vec4 aCar; attribute vec2 aWho; varying vec2 vInk; varying float vFace, vLamp, vCoat;')
      .replace('#include <color_vertex>', `int vc = (gl_VertexID % ${VROW}) * 3, vr = int(aWho.x + 0.5) + gl_VertexID / ${VROW};
vec4 fa = texelFetch(uForm, ivec2(vc, vr), 0), fb = texelFetch(uForm, ivec2(vc + 1, vr), 0), fc = texelFetch(uForm, ivec2(vc + 2, vr), 0); bool wheel = fb.w > 0.9 && fb.w < 2.5; vColor = instanceColor * (wheel ? 0.03 : fa.w); vCoat = wheel ? 0.0 : smoothstep(0.1, 0.5, fa.w);`)
      .replace('#include <beginnormal_vertex>', `vec3 objectNormal = fb.xyz, car = fa.xyz; vInk = fc.xy; vFace = fb.w < 0.9 ? fb.w * 4.0 : 0.0; vLamp = aCar.w;
if (wheel) { vec3 hub = vec3(fc.z, fa.w, fc.w); float a = -aCar.x, c = cos(a), n = sin(a); mat2 R = mat2(c, n, -n, c); car.xy = R * (car.xy - hub.xy) + hub.xy; objectNormal.xy = R * objectNormal.xy;
  if (fb.w > 1.5) { c = cos(aCar.y); n = sin(aCar.y); R = mat2(c, -n, n, c); car.xz = R * (car.xz - hub.xz) + hub.xz; objectNormal.xz = R * objectNormal.xz; } }
else if (fb.w > 3.5) { if (aWho.y < 0.5) car = vec3(0.0, 1.0, 0.0); } else if (fb.w > 2.5) vInk.y -= aCar.z * ${(34 / VA.H).toFixed(6)};`)
      .replace('#include <begin_vertex>', 'vec3 transformed = car;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uInk; varying vec2 vInk; varying float vFace, vLamp, vCoat;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 ink = texture2D(uInk, vInk); diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb, ink.a); float glass = smoothstep(0.8, 0.86, ink.a) * (1.0 - smoothstep(0.93, 0.97, ink.a)) * (1.0 - smoothstep(0.02, 0.08, fwidth(ink.a))), solid = smoothstep(0.93, 0.98, ink.a);')
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength *= (1.0 - 0.8 * glass) * max(vCoat, 0.25);')
      .replace('#include <emissivemap_fragment>', 'float lamp = vFace > 1.5 ? step(0.34, ink.r) * step(ink.g, 0.04) : vFace > 0.5 ? step(0.9, min(ink.r, min(ink.g, ink.b))) : 0.0; totalEmissiveRadiance *= lamp * solid * vLamp * ink.rgb;')
      .replace('#include <opaque_fragment>', `#if NUM_HEMI_LIGHTS > 0
{ float nv = saturate(dot(normal, geometryViewDir)), fr = pow(1.0 - nv, 4.0), up = dot(reflect(-geometryViewDir, normal), hemisphereLights[0].direction);
  vec3 sky = mix(hemisphereLights[0].groundColor * 0.16, hemisphereLights[0].skyColor * (0.34 + 0.3 * exp(-7.0 * max(up, 0.0))), smoothstep(-0.06, 0.1, up));
  float F = mix(mix(0.07 + 0.5 * fr, 0.02 + 0.12 * fr, solid), 0.1 + 0.6 * fr, glass) * max(vCoat, 0.6 * solid); outgoingLight = outgoingLight * (1.0 - F) + sky * F * 1.6; }
#endif
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'vehicles';
  return m;
}

// ---- which ones to draw, and how --------------------------------------------------------------------------------------------------------------------
const PAINTS = { white: '#e6e8e7', silver: '#9ea3a8', grey: '#6a6f74', dark: '#3a3e43', black: '#191b1e', navy: '#1a2740', blue: '#2b4a6b', green: '#22372d', red: '#7d1b20' }; // the usual colours, not too bright
const PAINT_MIX = ['silver', 'grey', 'white', 'black', 'dark', 'blue', 'silver', 'white', 'grey', 'black', 'navy', 'silver', 'dark', 'grey', 'white', 'red', 'black', 'silver', 'grey', 'navy', 'green', 'white'], KIND_MIX = ['hatch', 'suv', 'saloon', 'hatch', 'hatch', 'suv', 'saloon', 'suv'];
// makes the shared meshes; `list` holds every vehicle there will ever be
function makeVehicles(list) {
  packShapes(); const mat = MAT.carLights = vehicleMaterial(), g = CARS.group = new THREE.Group(), n = list.length + 1, c = new THREE.Color(); g.name = 'Vehicles';
  list.forEach((v, i) => { v.len = VT[v.type].L; v.plate = v.plate ?? i % PLATES.length; v.rgb = c.set(PAINTS[v.paint] || PAINTS.white).toArray(); v.spin = rnd() * 6; v.steer = 0; v.far = 1; v.m = new THREE.Matrix4(); });
  const dyn = (a, k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage);
  CARS.mesh = [0, 1].map((far) => {
    const s = CARS.shape.hatch[far], geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); geo.setIndex(s.i); geo.setAttribute('aCar', dyn(0, 4)); geo.setAttribute('aWho', dyn(0, 2));
    const o = new THREE.InstancedMesh(geo, mat, n); o.instanceColor = dyn(0, 3); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    o.name = far ? 'Vehicles_far' : 'Vehicles_near'; o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.raycast = () => {}; g.add(o); return o;
  });
  g.add(CARS.shade = vehicleShade(n)); return g;
}
// under every vehicle: dark where it stands, and its shadow swept away from the sun (moving things are not in the shadow map); after dark the light of the headlamps on the road
function vehicleShade(max) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aBox', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage)); // half length, half width, height, lamps on
  const m = new THREE.ShadowMaterial({ color: 0x030405, transparent: true, premultipliedAlpha: true, fog: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.userData.sun = { value: new THREE.Vector4(0, 0, 1, 0) }; m.userData.night = { value: 0 }; // direction on the ground, length per metre of height, strength
  m.onBeforeCompile = (s) => {
    s.uniforms.uSun = m.userData.sun; s.uniforms.uNight = m.userData.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBox; uniform vec4 uSun; uniform float uNight; varying vec2 vP, vS, vB; varying float vBeam;')
      .replace('#include <begin_vertex>', 'vec2 run = uSun.xy * uSun.z * aBox.z; vS = vec2(dot(run, instanceMatrix[0].xz), dot(run, instanceMatrix[2].xz)); vB = aBox.xy; vP = position.xz * (aBox.xy + 0.35 + 0.5 * abs(vS)) + 0.5 * vS; vBeam = aBox.w * uNight; if (vBeam > 0.0) { vP.y *= 2.4; if (position.x > 0.0) vP.x = max(vP.x, aBox.x + 17.0); } vec3 transformed = vec3(vP.x, 0.015, vP.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSun; varying vec2 vP, vS, vB; varying float vBeam;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `float dark = max(0.62 * (1.0 - smoothstep(0.0, 0.5, length(max(abs(vP) - vB + 0.22, 0.0)))), swept() * uSun.w * getShadowMask()), run = vP.x - vB.x, wide = 0.65 + 0.17 * run, off = (abs(vP.y) - 0.35 * vB.y) / wide;
  gl_FragColor = vec4(color * dark + vec3(1.0, 0.93, 0.78) * (vBeam * 0.4 * smoothstep(0.2, 2.6, run) * exp(-run * 0.2) * (1.0 - smoothstep(11.0, 16.5, run)) * exp(-off * off)), dark);`)
      .replace('void main() {', `float swept() { vec2 s = vS + vec2(1e-4), b = vB - 0.06, p = (vP - b) / s, q = (vP + b) / s, lo = min(p, q), hi = max(p, q); float t = min(min(hi.x, hi.y), 1.0) - max(max(lo.x, lo.y), 0.0); return smoothstep(0.0, 0.22, t * length(s)); }
void main() {`);
  };
  m.customProgramCacheKey = () => 'vehicleShade';
  const o = new THREE.InstancedMesh(g, m, max); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.name = 'Vehicles_shade'; o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 1; o.count = 0; o.visible = false; o.raycast = () => {}; return o;
}
// new place of a vehicle, from the points on the road under its front and its rear axle: the wheels turn with the way it goes and steer with the bend
const _vf = new THREE.Vector3(), _vu = new THREE.Vector3(), _vr = new THREE.Vector3(), _vs = new THREE.Sphere();
function placeVehicle(v, A, B, roll = 0) { // roll: how much higher the right-hand side stands, per metre
  const T = VT[v.type], e = v.m.elements, x = e[12], z = e[14], c = e[0], s = e[2];
  _vf.set(A.x - B.x, A.y - B.y, A.z - B.z).normalize(); _vr.set(-_vf.z, 0, _vf.x).normalize(); _vr.y = roll; _vr.normalize(); _vu.crossVectors(_vr, _vf).normalize(); _vr.crossVectors(_vf, _vu);
  v.m.makeBasis(_vf, _vu, _vr); e[12] = B.x - _vf.x * T.ax[1]; e[13] = B.y - _vf.y * T.ax[1]; e[14] = B.z - _vf.z * T.ax[1];
  const d = Math.hypot(e[12] - x, e[14] - z); if (v.set && d > 1e-4 && d < 4) { v.spin = (v.spin + d / T.r) % 6.2832; const dh = Math.asin(clamp(c * e[2] - s * e[0], -1, 1)); v.steer += (clamp(Math.atan((-dh / d) * (T.ax[0] - T.ax[1])), -0.6, 0.6) - v.steer) * 0.2; }
  v.set = true;
}
function drawVehicles(list, cam, fr, hide) {
  const c = cam.position, [N, F] = CARS.mesh, B = CARS.shade; let ns = 0; N.count = F.count = 0;
  const put = (o, e, rgb, row, spin, steer, plate, lamp, badge) => { const n = o.count++, a = o.geometry.attributes.aCar.array, w = o.geometry.attributes.aWho.array; o.instanceMatrix.array.set(e, n * 16); o.instanceColor.array.set(rgb, n * 3); a[n * 4] = spin; a[n * 4 + 1] = steer; a[n * 4 + 2] = plate; a[n * 4 + 3] = lamp; w[n * 2] = row; w[n * 2 + 1] = badge; };
  for (const v of list) {
    if (v.hidden || (hide && hide(v))) continue; const e = v.m.elements, d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z), T = VT[v.type]; if (d > 1100) continue;
    _vs.center.set(e[12], e[13] + T.H / 2, e[14]); _vs.radius = T.L * 0.56 + (NIGHT > 0.1 && !v.parked && d < 260 ? 15 : d < 90 ? 2.5 : 0); if (fr && !fr.intersectsSphere(_vs)) continue; // the extra is for its shadow and its lights
    v.far = d < (CARS.near + (v.far ? 0 : 2)) * (T.big ? 1.8 : 1) ? 0 : 1; put(v.far ? F : N, e, v.rgb, CARS.row[v.type][v.far], v.spin, v.steer, v.plate, v.parked ? 0.1 : 1, v.badge ? 1 : 0);
    if (v.lead && d < 40) put(N, CARS.lead, PAINTS.none, CARS.row.lead[0], 0, 0, 0, 0, 0);
    if (d < 260) { B.instanceMatrix.array.set(e, ns * 16); const w = B.geometry.attributes.aBox.array; w[ns * 4] = T.L / 2; w[ns * 4 + 1] = T.B / 2; w[ns * 4 + 2] = T.H * (T.big ? 0.96 : 0.8); w[ns * 4 + 3] = v.parked ? 0 : 1; ns++; }
  }
  for (const o of CARS.mesh) if ((o.visible = o.count > 0)) o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = o.geometry.attributes.aCar.needsUpdate = o.geometry.attributes.aWho.needsUpdate = true;
  B.count = ns; if ((B.visible = ns > 0)) B.instanceMatrix.needsUpdate = B.geometry.attributes.aBox.needsUpdate = true;
}
PAINTS.none = [0.02, 0.02, 0.022]; CARS.lead = new THREE.Matrix4().elements;
// the lead from a charging post to a car, in world metres: the body's grid of corners drawn out to a thin tube, all other corners folded away
const LEAD = [[59.6, 1.08, 10.34], [59.6, -0.02, 10.78], [58.1, -0.05, 10.7], [57.98, 0.93, 10.98]];
function chargingLead(H) {
  const M = new VGeo(), blank = [VA.blank[0] / VA.W, 1 - VA.blank[1] / VA.H], n = VN.near.X, at = (t) => [0, 1, 2].map((i) => { const u = 1 - t, P = LEAD; return u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]; });
  const R = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), c = at(t), a = at(Math.max(0, t - 0.01)), b = at(Math.min(1, t + 0.01)), d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = V3(0, 0, 1).cross(d).normalize(), v = d.clone().cross(u), r = i < 2 || i > n - 3 ? 0.03 : 0.013; return Array.from({ length: 19 }, (_, q) => { const g = (q * Math.PI) / 9; return [0, 1, 2].map((k) => c[k] + r * (Math.cos(g) * u.getComponent(k) + Math.sin(g) * v.getComponent(k))); }); });
  M.grid(R, () => ({ uv: () => blank }), () => 1); while (M.k.length < H.k.length) M.v(at(0), [0, 1, 0], blank); return M;
}
// parked and moving vehicles near the school as ordinary meshes for the downloadable model: paint, and the pictures as a layer over it
function vehiclesForFile(list) {
  const P = [], N = [], C = [], I = [], P2 = [], N2 = [], U2 = [], I2 = [], p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), bu = VA.blank[0] / VA.W, bv = 1 - VA.blank[1] / VA.H, one = {};
  const weld = (s) => { // corners with the same place, direction and picture only once
    const map = new Map(), use = [], at = s.k.map((k, v) => { const q = [s.p[v * 3], s.p[v * 3 + 1], s.p[v * 3 + 2], s.n[v * 3], s.n[v * 3 + 1], s.n[v * 3 + 2], s.t[v * 2], s.t[v * 2 + 1], s.c[v], k].map((e) => Math.round(e * 5000)).join(); if (!map.has(q)) { map.set(q, use.length); use.push(v); } return map.get(q); });
    const X = []; for (let t = 0; t < s.i.length; t += 3) { const [a, b, c] = [at[s.i[t]], at[s.i[t + 1]], at[s.i[t + 2]]]; if (a !== b && b !== c && c !== a) X.push(a, b, c); } return { s, use, X };
  };
  const add = (id, e, v) => {
    const { s, use, X } = one[id] = one[id] || weld(id === 'lead' ? CARS.shape.lead : CARS.shape[id][0]), o = P.length / 3, map = new Map(); nm.getNormalMatrix(e);
    for (const i of use) { const w = s.k[i] > 0.9 && s.k[i] < 2.5; p.set(s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]).applyMatrix4(e); n.set(s.n[i * 3], s.n[i * 3 + 1], s.n[i * 3 + 2]).applyMatrix3(nm).normalize(); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); for (let c = 0; c < 3; c++) C.push(Math.round(clamp(v.rgb[c] * (w ? 0.03 : s.c[i]), 0, 1) * 255)); C.push(255); }
    for (let t = 0; t < X.length; t += 3) {
      const T = [X[t], X[t + 1], X[t + 2]]; if (s.k[use[T[0]]] > 3.5 && !v.badge) continue; I.push(o + T[0], o + T[1], o + T[2]); if (T.every((q) => Math.abs(s.t[use[q] * 2] - bu) < 1e-5 && Math.abs(s.t[use[q] * 2 + 1] - bv) < 1e-5)) continue;
      for (const q of T) { if (!map.has(q)) { map.set(q, P2.length / 3); for (let c = 0; c < 3; c++) { P2.push(P[(o + q) * 3 + c] + N[(o + q) * 3 + c] * 0.002); N2.push(N[(o + q) * 3 + c]); } const i = use[q]; U2.push(s.t[i * 2], s.t[i * 2 + 1] - (s.k[i] > 2.5 && s.k[i] < 3.5 ? (v.plate * 34) / VA.H : 0)); } I2.push(map.get(q)); }
    }
  };
  for (const v of list) { if (v.hidden || Math.abs(v.m.elements[12] - 50) > 160) continue; add(v.type, v.m, v); if (v.lead) add('lead', new THREE.Matrix4().fromArray(CARS.lead), { rgb: PAINTS.none }); }
  const g = new THREE.BufferGeometry(), d = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setIndex(I);
  d.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); d.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); d.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); d.setIndex(I2);
  const a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'vehicle_paint', vertexColors: true, roughness: 0.35, metalness: 0.3 })), b = new THREE.Mesh(d, new THREE.MeshStandardMaterial({ name: 'vehicle_details', map: MAT.carLights.userData.map, transparent: true, depthWrite: false, roughness: 0.3, metalness: 0.1 })); a.name = 'Vehicles'; b.name = 'Vehicles_details'; return [a, b];
}

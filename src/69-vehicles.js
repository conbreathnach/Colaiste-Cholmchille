// ---------------------------------------------------------------------------
// Vehicles: hatchback, estate, van and the school bus. Lofted bodies, everything else painted in code, one material
// ---------------------------------------------------------------------------
// Local axes: +x forward, +y up, +z the right-hand side. All sizes in metres. TOP and BELT are lines along the car (x, y), W its half width.
const VT = {
  hatch: { L: 4.1, H: 1.5, r: 0.31, ax: [1.27, -1.28], tw: 0.2, sill: 0.21, wr: 0.6, rim: 0.085, edge: 0.09, cell: [0, 0, 480, 177], a: 2.1, h: 1.55, wheel: 0,
    TOP: [[2.05, 0.7], [1.86, 0.83], [1.5, 0.92], [0.98, 1.0], [0.16, 1.425], [-0.35, 1.495], [-1.1, 1.475], [-1.66, 1.41], [-1.98, 1.0], [-2.05, 0.86]], BELT: [[2.05, 0.66], [1.5, 0.87], [0.98, 0.935], [-1.66, 1.0], [-1.98, 0.96], [-2.05, 0.8]],
    W: [[2.05, 0.62], [1.98, 0.735], [1.82, 0.82], [1.5, 0.86], [0.9, 0.873], [-1.3, 0.875], [-1.8, 0.835], [-1.98, 0.77], [-2.05, 0.69]], X: [2.05, 1.98, 1.82, 0.98, 0.56, 0.16, -0.35, -0.75, -1.66, -1.84, -1.98, -2.05], F: [0.98, 0.16], R: [-1.66, -1.98], far: [2.05, 1.82, 0.98, 0.16, -0.75, -1.66, -1.98, -2.05] },
  estate: { L: 4.6, H: 1.62, r: 0.345, ax: [1.42, -1.32], tw: 0.22, sill: 0.25, wr: 0.64, rim: 0.085, edge: 0.09, cell: [0, 177, 480, 171], a: 2.35, h: 1.68, wheel: 1, clad: 1,
    TOP: [[2.3, 0.8], [2.12, 0.95], [1.7, 1.03], [1.06, 1.1], [0.3, 1.53], [-0.3, 1.61], [-1.5, 1.6], [-2.0, 1.55], [-2.22, 1.08], [-2.3, 0.95]], BELT: [[2.3, 0.76], [1.7, 0.97], [1.06, 1.03], [-2.0, 1.09], [-2.22, 1.04], [-2.3, 0.9]],
    W: [[2.3, 0.66], [2.22, 0.79], [2.02, 0.88], [1.7, 0.915], [1, 0.925], [-1.6, 0.925], [-2.05, 0.89], [-2.22, 0.83], [-2.3, 0.75]], X: [2.3, 2.22, 2.02, 1.06, 0.68, 0.3, -0.3, -1.0, -2.0, -2.12, -2.22, -2.3], F: [1.06, 0.3], R: [-2.0, -2.22], far: [2.3, 2.02, 1.06, 0.3, -0.6, -2.0, -2.22, -2.3] },
  van: { L: 4.9, H: 1.96, r: 0.335, ax: [1.6, -1.4], tw: 0.21, sill: 0.25, wr: 0.76, rim: 0.12, edge: 0.13, cell: [0, 348, 480, 194], a: 2.5, h: 2.02, wheel: 2,
    TOP: [[2.45, 0.86], [2.28, 1.02], [2.0, 1.12], [1.62, 1.2], [0.86, 1.82], [0.4, 1.94], [-1.0, 1.96], [-2.38, 1.93], [-2.43, 1.2], [-2.45, 1.0]], BELT: [[2.45, 0.8], [2.0, 1.03], [1.62, 1.09], [0.4, 1.13], [-2.38, 1.13], [-2.45, 0.94]],
    W: [[2.45, 0.7], [2.36, 0.83], [2.16, 0.93], [1.8, 0.965], [1, 0.975], [-2.2, 0.975], [-2.38, 0.96], [-2.45, 0.93]], X: [2.45, 2.36, 2.16, 1.62, 1.24, 0.86, 0.4, -0.5, -2.2, -2.38, -2.43, -2.45], F: [1.62, 0.86], R: [-2.38, -2.43], far: [2.45, 2.16, 1.62, 0.86, 0.3, -2.38, -2.43, -2.45] },
  bus: { L: 12, H: 3.2, r: 0.48, ax: [3.3, -2.7], tw: 0.3, sill: 0.3, wr: 1.2, rim: 0.34, edge: 0.2, cell: null, a: 6.05, h: 3.3, wheel: 3, big: 1,
    TOP: [[6, 3.06], [5.86, 3.15], [5.5, 3.2], [-5.7, 3.2], [-6, 3.12]], BELT: [[6, 1.2], [-6, 1.2]], W: [[6, 1.12], [5.93, 1.2], [5.7, 1.262], [5.3, 1.275], [-5.6, 1.275], [-5.92, 1.235], [-6, 1.17]], X: [6, 5.93, 5.7, 5.3, 1.3, 0, -4.4, -5.6, -5.92, -6], F: null, R: null, far: [6, 5.7, 1, -5.6, -6] },
};
const VA = { S: 1024, blank: [868, 300], wheels: [[870, 0], [946, 0], [870, 78], [946, 78]], plate: [872, 162, 148, 32], busL: [0, 544, 860, 238], busR: [0, 784, 860, 238], busF: [863, 544, 160, 238], busB: [863, 784, 160, 238] };
const vuv = (c, u, v) => [(c[0] + 1 + clamp(u, 0, 1) * (c[2] - 2)) / VA.S, 1 - (c[1] + 1 + (1 - clamp(v, 0, 1)) * (c[3] - 2)) / VA.S];
const frontCell = (T, back) => (T.big ? (back ? VA.busB : VA.busF) : [484 + (back ? 191 : 0), T.cell[1], 190, T.cell[3]]);

class VGeo { // plain lists: position, normal, uv, shade of the paint, and what a vertex belongs to (0 body with its face, 1 rear wheel, 2 front wheel, 3 plate)
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.k = []; this.i = []; }
  v(p, n, t, c = 1, k = [0, 0, 0, 0]) { const l = Math.hypot(...n) || 1; this.p.push(...p); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.t.push(...t); this.c.push(c, c, c); this.k.push(...k); return this.p.length / 3 - 1; }
  grid(P, cell, c, k) { // P[row][col]; every quad looks into its own picture, so corners are not shared
    const R = P.length, C = P[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], N = P.map((r, i) => r.map((q, j) => { const u = sub(P[Math.min(R - 1, i + 1)][j], P[Math.max(0, i - 1)][j]), w = sub(r[Math.min(C - 1, j + 1)], r[Math.max(0, j - 1)]), n = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], l = Math.hypot(...n); return l > 1e-9 ? n.map((e) => e / l) : null; }));
    const nn = (i, j) => N[i][j] || N[Math.min(R - 1, i + 1)][j] || N[Math.max(0, i - 1)][j] || [0, 1, 0];
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) {
      const Q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], m = [0, 1, 2].map((a) => Q.reduce((s, [r, q]) => s + nn(r, q)[a], 0) / 4), f = cell(i, j, m), id = Q.map(([r, q]) => this.v(P[r][q], nn(r, q), f.uv(P[r][q]), typeof c === 'function' ? c(P[r][q], m) : c, k || [f.face || 0, 0, 0, 0]));
      this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
    }
  }
  build() { const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.t, 2], ['color', this.c, 3], ['aHub', this.k, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(this.i); return g; }
}
function vehicleGeometry(T, near) {
  const M = new VGeo(), blank = [VA.blank[0] / VA.S, 1 - VA.blank[1] / VA.S], ra = T.r + (T.big ? 0.09 : 0.065), hub = T.r;
  // cross-sections: extra ones round the wheel arches
  let X = near ? [...T.X] : [...T.far]; if (near) for (const a of T.ax) for (const k of [-1, -0.92, -0.71, -0.38, 0, 0.38, 0.71, 0.92, 1]) X.push(a + k * ra);
  X = X.sort((a, b) => b - a).filter((x, i, A) => !i || A[i - 1] - x > 0.012 || T.ax.some((q) => Math.abs(Math.abs(x - q) - ra) < 1e-6));
  const nose = (y) => lut([[0.2, 0.06], [0.42, 0], [0.56, 0.01], [0.78, 0.07], [1.0, 0.16]], y / (T.H / 1.5)), arch = (x) => { if (!near) return 0; for (const a of T.ax) { const d = Math.abs(x - a); if (d < ra + 1e-6) return hub + Math.sqrt(Math.max(0, ra * ra - d * d)) - (d > ra * 0.98 ? hub - T.sill : 0); } return 0; };
  const half = (x) => {
    const end = Math.min(T.L / 2 - x, T.L / 2 + x), y0 = Math.max(T.sill + 0.05 * (1 - smoothstep(0, 0.2, end)), arch(x)), yT = lut2(T.TOP, x), yB = Math.min(lut2(T.BELT, x), yT - 0.025), w = lut2(T.W, x), c = T.big ? 1 : smoothstep(0.03, 0.36, yT - yB), m = T.H / 1.5, h = yT - yB;
    const wr = Math.min(T.wr, w - 0.07), q = [[y0, w - 0.018], [Math.max(y0 + 0.012, 0.37 * m), w - 0.004], [Math.max(y0 + 0.024, 0.62 * m), w], [Math.max(y0 + 0.036, yB - 0.07), w - 0.018], [yB, w - (T.big ? 0.004 : 0.05)],
      [yB + h * lerp(0.62, 0.5, c), lerp(w * 0.84, T.big ? w - 0.012 : lerp(w - 0.05, wr, 0.42), c)], [lerp(yB + h * 0.86, yT - T.rim, c), lerp(w * 0.66, wr, c)], [lerp(yB + h * 0.95, yT - T.rim * 0.26, c), lerp(w * 0.46, wr - T.edge, c)], [yT - 0.004, lerp(w * 0.23, wr * 0.52, c)], [yT, 0]];
    return q.map(([y, z]) => { const k = x > 0 ? 1 - smoothstep(0, 0.32, T.L / 2 - x) : 0; return [x - (T.big ? 0.05 * smoothstep(1.6, 3.2, y) : nose(y)) * k, y, z]; });
  };
  const J = near ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 2, 4, 6, 7, 9], full = (h) => [...J.map((j) => h[j]), ...[...J].reverse().slice(1).map((j) => [h[j][0], h[j][1], -h[j][2]])], rows = X.map((x) => full(half(x))), nJ = J.length;
  const face = (back) => { const c = frontCell(T, back), a = T.big ? 1.3 : 0.95; return { face: back ? 2 : 1, uv: (p) => vuv(c, 0.5 + (back ? p[2] : -p[2]) / (2 * a), p[1] / T.h) }; }, FR = face(false), BK = face(true), TOP = { uv: () => blank };
  const side = (z) => ({ uv: (p) => (T.big ? vuv(z > 0 ? VA.busR : VA.busL, 0.5 + ((z > 0 ? 1 : -1) * p[0]) / (2 * T.a), p[1] / T.h) : vuv(T.cell, 0.5 + p[0] / (2 * T.a), p[1] / T.h)) });
  const S1 = side(1), S0 = side(-1), top6 = J.indexOf(6);
  const cellOf = (i, j, m) => { const x = (X[i] + X[i + 1]) / 2, jj = Math.min(j, 2 * nJ - 3 - j), roof = jj >= top6; if (T.F && roof && x < T.F[0] && x > T.F[1]) return FR; if (T.R && x < T.R[0] && (roof || m[0] < -0.62)) return BK; if (!T.big && roof) return TOP; if (m[0] > 0.72 && X[i] > T.L / 2 - 0.2) return FR; if (m[0] < -0.72) return BK; return m[1] > 0.93 ? TOP : m[2] > 0 ? S1 : S0; };
  M.grid(rows, cellOf, (p, m) => (p[1] < T.sill + 0.07 ? 0.6 : 1));
  // nose and tail
  for (const back of [false, true]) {
    const e = back ? rows[rows.length - 1] : rows[0], n = nJ, cols = near ? [1, 0.55, 0, -0.55, -1] : [1, 0, -1], P = []; for (let j = 0; j < n; j++) P.push(cols.map((c) => [e[j][0] + (back ? -1 : 1) * (T.big ? 0.05 : 0.045) * (1 - c * c), e[j][1], e[j][2] * c]));
    M.grid(back ? P.map((r) => [...r].reverse()) : P, () => (back ? BK : FR), 1);
  }
  { const zb = lut2(T.W, 0) - T.tw - 0.1, y = T.sill + 0.03, a = T.L / 2 - 0.12, d = [[a, zb], [a, -zb], [-a, -zb], [-a, zb]].map(([x, z]) => M.v([x, y, z], [0, -1, 0], blank, 0.02)); M.i.push(d[0], d[2], d[1], d[0], d[3], d[2]); } // floor
  T.ax.forEach((ax, f) => { for (const s of [1, -1]) {
    const w = lut2(T.W, ax), kind = f ? 1 : 2, zo = s * (near ? w - 0.012 : w + 0.012), n = near ? (T.big ? 18 : 14) : 9, k = [ax, hub, s * (w - T.tw / 2), kind], wc = [...VA.wheels[T.wheel], 76, 76];
    if (near) { // dark arch lining
      const A = []; for (let q = 0; q <= 8; q++) { const a = (q / 8) * Math.PI; A.push([ax + Math.cos(a) * ra, hub + Math.sin(a) * ra]); } A[0][1] = A[8][1] = T.sill;
      const I = A.map(([x, y]) => [M.v([x, y, zo], [0, -1, s], blank, 0.05), M.v([x, y, zo - s * (T.tw + 0.1)], [0, -1, s], blank, 0.01)]), c = M.v([ax, T.sill, zo - s * (T.tw + 0.1)], [0, 0, s], blank, 0.01);
      for (let q = 0; q < 8; q++) { const [a, b] = I[q], [d, e] = I[q + 1]; if (s > 0) M.i.push(a, b, e, a, e, d, c, b, e); else M.i.push(a, e, b, a, d, e, c, e, b); }
    }
    const PR = near ? [[1, -0.5], [1, 0.4], [0.94, 0.5], [0.68, 0.46], [0.65, 0.3], [0.001, 0.36]] : [[1, -0.5], [1, 0.5], [0.001, 0.5]], R = [];
    for (const [r, z] of PR) { const row = []; for (let q = 0; q <= n; q++) { const a = (q / n) * 2 * Math.PI; row.push([ax + Math.cos(a) * r * T.r, hub + Math.sin(a) * r * T.r, zo + s * (z - 0.5) * T.tw]); } R.push(s > 0 ? row : row.reverse()); }
    M.grid(R, (i, j, m) => ({ uv: (p) => vuv(wc, 0.5 + ((p[0] - ax) / T.r) * (i ? 0.485 : 0.47), 0.5 + ((p[1] - hub) / T.r) * (i ? 0.485 : 0.47)) }), 0.03, k);
  } });
  if (near) { // door mirrors
    const mx = T.big ? 6.12 : (T.F[0] + T.F[1]) / 2 + (T.F[0] - T.F[1]) * 0.22, my = T.big ? 2.5 : lut2(T.BELT, mx) + 0.07, mz = lut2(T.W, Math.min(mx, T.L / 2 - 0.3)) + (T.big ? 0.12 : 0.075), S = T.big ? [0.07, 0.24, 0.11] : [0.075, 0.075, 0.1];
    for (const s of [1, -1]) { const g = new THREE.SphereGeometry(1, 7, 5), P = g.attributes.position, b = M.p.length / 3; for (let q = 0; q < P.count; q++) M.v([mx + P.getX(q) * S[0], my + P.getY(q) * S[1], s * mz + P.getZ(q) * S[2]], [P.getX(q), P.getY(q), P.getZ(q)], blank, T.big ? 0.05 : P.getX(q) < -0.5 ? 0.12 : 0.9); for (let q = 0; q < g.index.count; q++) M.i.push(b + g.index.array[q]); }
  }
  if (!T.big) for (const back of [false, true]) { // number plates
    const y = back ? (T === VT.hatch ? 0.7 : T === VT.van ? 0.86 : 0.8) : 0.42 * (T.H / 1.5), x = back ? -T.L / 2 - 0.058 : T.L / 2 + 0.053, d = back ? -1 : 1, c = VA.plate; const q = [[1, -1], [-1, -1], [-1, 1], [1, 1]].map(([a, b]) => M.v([x, y + b * 0.056, a * d * 0.26], [d, 0, 0], vuv(c, 0.5 - a * 0.5, 0.5 + b * 0.5), 0.9, [0, 0, 0, 3])); M.i.push(q[0], q[2], q[1], q[0], q[3], q[2]);
  }
  return M.build();
}
const lut2 = (T, x) => { for (let i = 1; i < T.length; i++) if (x >= T[i][0]) { const [a, u] = T[i - 1], [b, v] = T[i]; return lerp(v, u, clamp((x - b) / (a - b), 0, 1)); } return T[T.length - 1][1]; }; // tables that run from front to back

// ---- the pictures -----------------------------------------------------------------------------------------------------------------------
const GLASS = 'rgba(20,27,33,0.9)'; // this strength of cover marks glass for the shader
const PLATES = [['191-G-0417', 'GAILLIMH'], ['222-G-0088', 'GAILLIMH'], ['161-G-0935', 'GAILLIMH'], ['12-G-0273', 'GAILLIMH'], ['08-G-0561', 'GAILLIMH'], ['241-G-0024', 'GAILLIMH'], ['171-MO-0318', 'MAIGH EO'], ['202-D-0746', 'BAILE ÁTHA CLIATH'], ['151-D-0092', 'BAILE ÁTHA CLIATH'], ['231-CE-0159', 'AN CLÁR'], ['06-G-0830', 'GAILLIMH']]; // invented: real numbers never start with 0
function vehicleAtlas() {
  const K = LOW_POWER ? 1 : 2, [cv, c] = mkCanvas(VA.S * K, VA.S * K);
  const view = (cell, w, h, flip, fn) => { c.save(); c.scale(K, K); c.beginPath(); c.rect(cell[0], cell[1], cell[2], cell[3]); c.clip(); c.translate(cell[0] + 1 + (cell[2] - 2) / 2, cell[1] + cell[3] - 1); c.scale((flip ? -1 : 1) * (cell[2] - 2) / w, -(cell[3] - 2) / h); fn(); c.restore(); };
  const poly = (P, f) => { c.fillStyle = f; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }, line = (P, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }, disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, both = (fn) => { fn(1); fn(-1); }, box = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const SEAM = 'rgba(6,8,10,0.72)', TRIM = '#101214', text = (s, x, y, h, f, font, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, -1); c.fillStyle = f; c.font = `${font} 100px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.scale(h / 100, h / 100); c.fillText(s, 0, 0); c.restore(); };
  for (const id of ['hatch', 'estate', 'van']) {
    const T = VT[id], m = T.H / 1.5, F = T.F, R = T.R, yb = (x) => lut2(T.BELT, x) + 0.004, yr = (x) => lut2(T.TOP, x) - T.rim, ra = T.r + 0.065, van = id === 'van';
    view(T.cell, 2 * T.a, T.h, false, () => {
      box(-T.a, 0, 2 * T.a, T.sill + 0.07, TRIM); // sills and lower bumpers
      for (const a of T.ax) { if (T.clad) disc(a, T.r, ra + 0.06, '#191b1e'); disc(a, T.r, ra, '#050607'); }
      const x0 = F[0] - 0.16, x1 = R[0] + (van ? 0 : 0.1), P = [[x0, yb(x0)]]; // side windows
      if (van) { P.push([F[1] + 0.02, yr(F[1])], [0.02, yr(0.02)], [-0.02, yb(0)]); } else { P.push([F[1] + 0.02, yr(F[1])], [-0.35, yr(-0.35)], [-1.1, yr(-1.1)], [x1 - 0.02, yr(x1) - 0.03], [x1 - (id === 'hatch' ? 0.16 : 0.1), yb(x1) + 0.05], [x1 + 0.1, yb(x1)]); }
      poly(P, TRIM); c.save(); c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); c.clearRect(-3, 0, 6, 3);
      const g = c.createLinearGradient(0, yb(0), 0, yr(0)); g.addColorStop(0, 'rgba(15,20,25,0.9)'); g.addColorStop(1, 'rgba(38,48,57,0.9)'); c.fillStyle = g; c.fillRect(-3, 0, 6, 3);
      for (const s of van ? [0.42] : [0.0, -0.98]) { poly([[s - 0.12, yb(s)], [s - 0.2, yr(s) - 0.16], [s - 0.04, yr(s) - 0.13], [s + 0.1, yb(s)]], 'rgba(4,6,8,0.3)'); } c.restore();
      line([...P, P[0]], TRIM, 0.028); line([[F[1] + 0.02, yr(F[1])], [van ? 0.02 : R[0], yr(R[0])]], 'rgba(8,10,12,0.75)', 0.03);
      const B = van ? [0.02] : id === 'hatch' ? [-0.42] : [-0.36, -1.28]; for (const b of B) line([[b + 0.02, yb(b)], [b - 0.02, yr(b)]], TRIM, 0.075);
      const d0 = F[0] - 0.12, d1 = van ? 0.02 : B[0], d2 = van ? 0 : T.ax[1] + ra * 0.86, low = T.sill + 0.1; // door gaps
      line([[d0, yb(d0)], [d0 + 0.02, 0.62 * m], [d0 - 0.06, low], [d1 - 0.02, low], [d1, yb(d1)]], SEAM, 0.011);
      if (!van) line([[d1, yb(d1)], [d1 - 0.02, low], [d2 + 0.1, low], [d2 - 0.02, T.r + ra * 0.62], [d2 - 0.2, 0.8 * m], [d2 - 0.2, yb(d2)]], SEAM, 0.011); else { line([[d1 - 0.06, low], [d1 - 0.06, 1.84], [-0.98, 1.84], [-0.98, low]], SEAM, 0.011); line([[-1.0, 1.1], [-2.3, 1.1]], SEAM, 0.016); }
      for (const [x, y] of van ? [[0.2, 1.0], [-0.86, 1.02]] : [[d1 + 0.17, 0.86 * m], [d2 - 0.06, 0.88 * m]]) { box(x - 0.085, y - 0.022, 0.17, 0.034, 'rgba(0,0,0,0.42)'); box(x - 0.08, y - 0.004, 0.16, 0.018, 'rgba(255,255,255,0.4)'); }
      line([[T.ax[0] - ra, 0.63 * m], [T.ax[1] + ra, 0.66 * m]], 'rgba(0,0,0,0.18)', 0.02); line([[T.ax[0] - ra, 0.655 * m], [T.ax[1] + ra, 0.685 * m]], 'rgba(255,255,255,0.12)', 0.014);
      const e = T.L / 2; poly([[e, 0.56 * m], [e, 0.7 * m], [e - 0.42, 0.79 * m], [e - 0.36, 0.67 * m]], '#23272b'); poly([[e, 0.58 * m], [e, 0.69 * m], [e - 0.3, 0.755 * m], [e - 0.27, 0.67 * m]], '#eef2f2'); // lamps reach round the corners
      if (van) poly([[-e, 0.8], [-e, 1.24], [-e + 0.12, 1.24], [-e + 0.12, 0.8]], '#a51518'); else poly([[-e, 0.86 * m * 0.94], [-e, 0.66 * m], [-e + 0.36, 0.7 * m], [-e + 0.26, 0.86 * m]], '#a51518'); line([[-e + 0.03, 0.56 * m], [-e + 0.5, 0.54 * m]], SEAM, 0.01); line([[e - 0.03, 0.52 * m], [e - 0.4, 0.55 * m]], SEAM, 0.01);
    });
    view(frontCell(T, false), 1.9, T.h, false, () => {
      const wa = lut2(T.W, 1.0), ya = lut2(T.TOP, F[0]), yh = lut2(T.TOP, F[1]), y = (v) => v * m;
      box(-1, 0, 2, T.sill + 0.09, TRIM); poly([[-0.62, y(0.3)], [0.62, y(0.3)], [0.54, y(0.5)], [-0.54, y(0.5)]], TRIM); for (let i = 0; i < 3; i++) line([[-0.56, y(0.34 + i * 0.05)], [0.56, y(0.34 + i * 0.05)]], '#2b2f33', 0.01); // lower intake
      poly([[-0.42, y(0.58)], [0.42, y(0.58)], [0.47, y(0.68)], [-0.47, y(0.68)]], '#0c0e10'); line([[-0.46, y(0.685)], [0.46, y(0.685)]], '#aeb4b8', 0.016); for (let i = 1; i < 3; i++) line([[-0.44, y(0.58 + i * 0.033)], [0.44, y(0.58 + i * 0.033)]], '#33383c', 0.009);
      both((s) => { poly([[s * 0.49, y(0.6)], [s * 0.92, y(0.61)], [s * 0.92, y(0.78)], [s * 0.52, y(0.7)]], '#1b1f23'); poly([[s * 0.53, y(0.62)], [s * 0.9, y(0.63)], [s * 0.9, y(0.74)], [s * 0.55, y(0.685)]], '#8f989e'); disc(s * 0.62, y(0.655), 0.034, '#ffffff'); disc(s * 0.74, y(0.67), 0.036, '#ffffff'); disc(s * 0.7, y(0.36), 0.045, '#23272b'); });
      line([[-0.66, y(0.7)], [-0.62, y(0.74)], [0.62, y(0.74)], [0.66, y(0.7)]], SEAM, 0.01);
      c.clearRect(-0.95, ya - 0.03, 1.9, yh - ya + 0.06); poly([[-wa * 0.8, ya - 0.03], [wa * 0.8, ya - 0.03], [T.wr + 0.03, yh + 0.03], [-T.wr - 0.03, yh + 0.03]], TRIM); // windscreen
      c.save(); c.beginPath(); [[-wa * 0.76, ya + 0.035], [wa * 0.76, ya + 0.035], [T.wr - 0.02, yh - 0.02], [-T.wr + 0.02, yh - 0.02]].forEach(([x, q], i) => (i ? c.lineTo(x, q) : c.moveTo(x, q))); c.clip(); c.clearRect(-1, 0, 2, 3); const g = c.createLinearGradient(0, ya, 0, yh); g.addColorStop(0, 'rgba(12,16,20,0.9)'); g.addColorStop(1, 'rgba(44,56,66,0.9)'); c.fillStyle = g; c.fillRect(-1, 0, 2, 3); both((s) => poly([[s * 0.2, ya], [s * 0.2, ya + (yh - ya) * 0.55], [s * 0.27, ya + (yh - ya) * 0.74], [s * 0.42, ya + (yh - ya) * 0.74], [s * 0.5, ya + (yh - ya) * 0.55], [s * 0.5, ya]], 'rgba(3,5,7,0.3)')); c.restore();
      line([[-0.5, ya + 0.02], [0.04, ya + 0.055]], '#0a0b0d', 0.02); line([[0.06, ya + 0.02], [0.56, ya + 0.055]], '#0a0b0d', 0.02); box(-0.06, yh - 0.07, 0.12, 0.035, '#0a0b0d');
    });
    view(frontCell(T, true), 1.9, T.h, false, () => {
      const y = (v) => v * m, y0 = van ? 1.24 : lut2(T.TOP, R[1]) + 0.01, y1 = lut2(T.TOP, R[0]) - (van ? 0.2 : 0.02), wb = T.wr - (van ? 0.06 : 0);
      box(-1, 0, 2, T.sill + 0.12, TRIM); line([[-0.8, y(0.5)], [0.8, y(0.5)]], SEAM, 0.012);
      for (const [a, b] of van ? [[-wb, -0.03], [0.03, wb]] : [[-wb - 0.05, wb + 0.05]]) { const k = van ? 0 : 0.04; poly([[a - k, y0 - 0.02], [b + k, y0 - 0.02], [b, y1], [a, y1]], TRIM); c.save(); c.beginPath(); [[a + 0.03, y0 + 0.02], [b - 0.03, y0 + 0.02], [b - 0.04, y1 - 0.04], [a + 0.04, y1 - 0.04]].forEach(([x, q], i) => (i ? c.lineTo(x, q) : c.moveTo(x, q))); c.clip(); c.clearRect(-1, 0, 2, 3); box(-1, 0, 2, 3, 'rgba(22,28,34,0.9)'); if (!van) both((s) => box(s * 0.36 - 0.13, y0, 0.26, (y1 - y0) * 0.5, 'rgba(3,5,7,0.28)')); c.restore(); }
      if (van) { line([[0, 0.42], [0, 1.86]], SEAM, 0.014); box(0.05, 0.98, 0.14, 0.03, '#15171a'); both((s) => { poly([[s * 0.8, 0.78], [s * 0.95, 0.78], [s * 0.95, 1.26], [s * 0.8, 1.26]], '#a51518'); box(s * 0.875 - 0.06, 0.94, 0.12, 0.1, '#e9b7a0'); }); } else {
        both((s) => { poly([[s * 0.5, y(0.76)], [s * 0.95, y(0.7)], [s * 0.95, y(0.86)], [s * 0.52, y(0.86)]], '#a51518'); poly([[s * 0.52, y(0.775)], [s * 0.66, y(0.77)], [s * 0.66, y(0.8)], [s * 0.52, y(0.805)]], '#d8d3cd'); disc(s * 0.76, y(0.8), 0.03, '#d42a20'); });
        line([[-0.56, y0 - 0.02], [-0.6, y(0.74)], [-0.55, y(0.54)], [0.55, y(0.54)], [0.6, y(0.74)], [0.56, y0 - 0.02]], SEAM, 0.011); poly([[-0.34, y(0.41) + 0.02], [0.34, y(0.41) + 0.02], [0.34, y(0.54)], [-0.34, y(0.54)]], 'rgba(0,0,0,0.12)'); line([[-0.4, y0 + 0.02], [0.02, y0 + 0.05]], '#0a0b0d', 0.018); }
      both((s) => box(s * 0.62 - 0.07, y(0.36), 0.14, 0.028, '#8c1a16'));
    });
  }
  // wheels: two alloys, a steel wheel with cover, the bus wheel
  VA.wheels.forEach(([x, y], k) => view([x, y, 76, 76], 2.06, 2.06, false, () => {
    c.translate(0, 1.03); disc(0, 0, 1.05, '#141516'); disc(0, 0, 0.9, '#1b1c1e'); disc(0, 0, 0.7, k === 3 ? '#8f9498' : '#0b0c0d'); c.strokeStyle = '#b9bec2'; c.lineWidth = 0.05; c.beginPath(); c.arc(0, 0, 0.66, 0, 7); c.stroke();
    if (k < 2) for (let i = 0; i < (k ? 7 : 5) * 2; i++) { const a = Math.floor(i / 2) * ((2 * Math.PI) / (k ? 7 : 5)) + (i % 2 ? 0.15 : -0.15) * (k ? 0.7 : 1); line([[Math.cos(a) * 0.1, Math.sin(a) * 0.1], [Math.cos(a) * 0.66, Math.sin(a) * 0.66]], k ? '#9ba1a6' : '#c3c8cb', k ? 0.07 : 0.1); }
    else { disc(0, 0, 0.62, k === 3 ? '#c9cdd0' : '#aeb3b7'); for (let i = 0; i < 10; i++) disc(Math.cos(i * 0.628) * 0.47, Math.sin(i * 0.628) * 0.47, k === 3 ? 0.05 : 0.07, '#26292c'); if (k === 3) disc(0, 0, 0.26, '#6d7276'); }
    disc(0, 0, 0.15, '#d5d9db'); disc(0, 0, 0.1, '#7e858a');
  }));
  PLATES.forEach(([n, county], k) => { const [x, y, w, h] = VA.plate; view([x, y + k * 34, w, h], 0.52, 0.112, false, () => { box(-0.26, 0, 0.52, 0.112, '#f4f5f2'); box(-0.26, 0, 0.042, 0.112, '#1b3fa0'); text('IRL', -0.239, 0.028, 0.03, '#ffffff', 'bold'); c.fillStyle = '#f3d02a'; for (let i = 0; i < 8; i++) { const a = i * 0.785; disc(-0.239 + Math.cos(a) * 0.012, 0.075 + Math.sin(a) * 0.012, 0.0028, '#f3d02a'); } text(county, 0.02, 0.1, 0.017, '#16181a', 'bold'); text(n, 0.02, 0.046, 0.082, '#101113', 'bold'); }); });
  // the bus: white with a sea-green skirt; doors on the left-hand side
  const GRN = '#1f6f6b', NAV = '#1b2c55', glassBand = (x0, x1, y0, y1) => { c.clearRect(x0, y0, x1 - x0, y1 - y0); box(x0, y0, x1 - x0, y1 - y0, GLASS); };
  for (const left of [true, false]) view(left ? VA.busL : VA.busR, 12.1, 3.3, left, () => { // drawn with the front at +x; the left side is turned over, so its lettering is turned back
    box(-6.05, 0, 12.1, 0.95, GRN); box(-6.05, 0, 12.1, 0.36, '#16181a'); poly([[-6.05, 0.95], [-6.05, 1.18], [-3.4, 1.18], [-1.2, 0.95]], NAV); line([[-6.05, 0.95], [6.05, 0.95]], '#e8ecea', 0.03);
    for (const a of VT.bus.ax) disc(a, 0.48, 0.57, '#050607');
    box(-5.8, 1.3, 11.6, 1.42, TRIM); const doors = left ? [[4.35, 5.6], [-0.35, 0.95]] : [], X = [-5.75, -4.5, -3.0, -1.5, 0.95, 2.4, 3.7, 4.35, 5.75];
    let win = left ? [[-5.7, -4.35], [-4.3, -2.9], [-2.85, -1.45], [-1.4, -0.4], [1.0, 2.3], [2.35, 3.4], [3.45, 4.3], [5.64, 5.86]] : [[-5.7, -4.35], [-4.3, -2.9], [-2.85, -1.45], [-1.4, 0], [0.05, 1.45], [1.5, 2.9], [2.95, 4.2], [4.25, 5.8]];
    for (const [a, b] of win) { glassBand(a, b, 1.34, 2.68); for (let s = a + 0.35; s < b - 0.2; s += 0.62) box(s - 0.17, 1.34, 0.34, 0.5, 'rgba(26,52,66,0.32)'); line([[a, 2.36], [b, 2.36]], 'rgba(6,8,10,0.75)', 0.018); }
    for (const [a, b] of doors) { box(a - 0.03, 0.34, b - a + 0.06, 2.42, TRIM); const m = (a + b) / 2; for (const [p, q] of [[a + 0.03, m - 0.02], [m + 0.02, b - 0.03]]) glassBand(p, q, 0.46, 2.6); line([[m - 0.07, 0.9], [m - 0.07, 1.9]], '#e0b63a', 0.03); line([[m + 0.07, 0.9], [m + 0.07, 1.9]], '#e0b63a', 0.03); }
    text('BUS SCOILE', left ? -2.9 : 0.4, 2.93, 0.24, NAV, 'bold', left); if (left) { box(2.45, 2.42, 1.9, 0.24, '#0a0b0c'); text('Coláiste Cholmcille', 3.4, 2.54, 0.17, '#ffb52e', 'bold', left); }
    for (const x of [-4.6, -1.5, 1.6]) line([[x, 0.36], [x, 0.94]], 'rgba(0,0,0,0.3)', 0.014); for (const x of [-5.4, -4.6, 0.4, 2.2, 4.9]) box(x, 0.42, 0.1, 0.05, '#d9801f'); box(-6.05, 0.75, 0.1, 0.5, '#a51518');
  });
  view(VA.busF, 2.6, 3.3, false, () => {
    box(-1.3, 0, 2.6, 0.95, GRN); box(-1.3, 0, 2.6, 0.4, '#16181a'); box(-1.3, 0.93, 2.6, 0.03, '#e8ecea'); box(-1.22, 1.2, 2.44, 1.9, TRIM); glassBand(-1.16, 1.16, 1.24, 2.58); line([[0, 1.24], [0, 2.58]], 'rgba(8,10,12,0.75)', 0.02);
    box(-1.05, 2.66, 2.1, 0.34, '#08090a'); text('Coláiste Cholmcille', 0.0, 2.83, 0.215, '#ffb52e', 'bold'); poly([[-0.75, 1.24], [-0.2, 1.24], [-0.28, 1.78], [-0.42, 1.95], [-0.55, 1.95], [-0.68, 1.78]], 'rgba(3,5,7,0.28)'); line([[-0.95, 1.28], [-0.1, 1.42]], '#0a0b0d', 0.03); line([[0.15, 1.28], [1.0, 1.42]], '#0a0b0d', 0.03);
    both((s) => { poly([[s * 0.72, 0.56], [s * 1.2, 0.56], [s * 1.2, 0.86], [s * 0.8, 0.86]], '#1b1f23'); disc(s * 0.88, 0.71, 0.1, '#ffffff'); disc(s * 1.08, 0.72, 0.08, '#ffffff'); }); box(-0.27, 0.46, 0.54, 0.13, '#f4f5f2'); box(-0.27, 0.46, 0.045, 0.13, '#1b3fa0'); text('181-G-0052', 0.02, 0.525, 0.1, '#101113', 'bold');
  });
  view(VA.busB, 2.6, 3.3, false, () => {
    box(-1.3, 0, 2.6, 0.95, GRN); box(-1.3, 0, 2.6, 0.4, '#16181a'); box(-1.3, 0.95, 2.6, 0.23, NAV); box(-0.95, 1.75, 1.9, 0.95, TRIM); glassBand(-0.9, 0.9, 1.8, 2.65); text('BUS SCOILE', 0, 2.92, 0.2, NAV, 'bold');
    for (let i = 0; i < 6; i++) line([[-0.8, 1.26 + i * 0.07], [0.8, 1.26 + i * 0.07]], 'rgba(0,0,0,0.45)', 0.022); both((s) => { box(s * 1.08 - 0.1, 0.62, 0.2, 0.66, '#1b1f23'); disc(s * 1.08, 1.14, 0.075, '#d42a20'); disc(s * 1.08, 0.95, 0.075, '#c9701c'); disc(s * 1.08, 0.76, 0.075, '#d42a20'); }); box(-0.27, 0.56, 0.54, 0.13, '#f4f5f2'); box(-0.27, 0.56, 0.045, 0.13, '#1b3fa0'); text('181-G-0052', 0.02, 0.625, 0.1, '#101113', 'bold');
  });
  const t = toTex(cv, { repeat: false }); t.name = 'Vehicles'; return t;
}

// ---- material: paint and glass with a cheap reflection of sky and ground, turning wheels, plates, lamps ---------------------------------------------
function vehicleMaterial() {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x555555, emissive: 0xffffff, emissiveIntensity: 0.2 }), map = vehicleAtlas(); m.name = 'vehicles'; m.userData.map = map;
  m.onBeforeCompile = (s) => {
    s.uniforms.uInk = { value: map };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aHub, aCar; varying vec2 vInk; varying float vFace, vLamp;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vec3 car = position; vInk = uv; vFace = aHub.w < 0.5 ? aHub.x : 0.0; vLamp = aCar.w;
if (aHub.w > 2.5) vInk.y -= aCar.z * ${(34 / VA.S).toFixed(6)};
else if (aHub.w > 0.5) { float a = -aCar.x, c = cos(a), n = sin(a); mat2 R = mat2(c, n, -n, c); car.xy = R * (car.xy - aHub.xy) + aHub.xy; objectNormal.xy = R * objectNormal.xy;
  if (aHub.w > 1.5) { c = cos(aCar.y); n = sin(aCar.y); R = mat2(c, -n, n, c); car.xz = R * (car.xz - aHub.xz) + aHub.xz; objectNormal.xz = R * objectNormal.xz; } }`)
      .replace('#include <begin_vertex>', 'vec3 transformed = car;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uInk; varying vec2 vInk; varying float vFace, vLamp;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 ink = texture2D(uInk, vInk); diffuseColor.rgb = mix(diffuseColor.rgb, ink.rgb, ink.a); float glass = smoothstep(0.8, 0.86, ink.a) * (1.0 - smoothstep(0.93, 0.97, ink.a)), solid = smoothstep(0.93, 0.98, ink.a);')
      .replace('#include <emissivemap_fragment>', `float lamp = vFace > 1.5 ? step(0.34, ink.r) * step(ink.g, 0.04) : vFace > 0.5 ? step(0.9, min(ink.r, min(ink.g, ink.b))) : 0.0; totalEmissiveRadiance *= lamp * solid * vLamp * ink.rgb;`)
      .replace('#include <opaque_fragment>', `#if NUM_HEMI_LIGHTS > 0
{ float nv = saturate(dot(normal, geometryViewDir)), fr = pow(1.0 - nv, 4.0), up = dot(reflect(-geometryViewDir, normal), hemisphereLights[0].direction);
  vec3 sky = mix(hemisphereLights[0].groundColor * 0.16, hemisphereLights[0].skyColor * (0.34 + 0.3 * exp(-7.0 * max(up, 0.0))), smoothstep(-0.06, 0.1, up));
  float F = mix(mix(0.07 + 0.5 * fr, 0.02 + 0.12 * fr, solid), 0.16 + 0.75 * fr, glass) * step(0.045, vColor.r + vColor.g + vColor.b + solid); outgoingLight = outgoingLight * (1.0 - F) + sky * F * 1.6; }
#endif
#include <opaque_fragment>`);
  };
  return m;
}

// ---- which ones to draw, and how --------------------------------------------------------------------------------------------------------------------
const PAINTS = ['#eceeed', '#eceeed', '#b9bdc1', '#b9bdc1', '#6f757b', '#3b4045', '#17191c', '#17191c', '#1f3f74', '#5f86a8', '#9c1c22', '#2c4a3a', '#8d8272'];
const CARS = { sets: {}, near: LOW_POWER ? 20 : 30, group: null, shade: null, sun: null };
// gives every vehicle its shape, paint and plate, and makes the shared meshes
function makeVehicles(list) {
  const mat = MAT.carLights = vehicleMaterial(), g = CARS.group = new THREE.Group(), c = new THREE.Color(); g.name = 'Vehicles';
  for (const v of list) {
    const q = rnd(); v.type = v.isBus ? 'bus' : v.type || (q < 0.52 ? 'hatch' : q < 0.88 ? 'estate' : 'van'); v.len = VT[v.type].L; v.plate = Math.floor(rnd() * PLATES.length); v.rgb = c.set(v.isBus ? '#eef0ee' : v.type === 'van' && rnd() < 0.7 ? '#eceeed' : pick(PAINTS)).toArray(); v.spin = rnd() * 6; v.steer = 0; v.far = 1; v.m = new THREE.Matrix4();
  }
  for (const id in VT) {
    const n = list.filter((v) => v.type === id).length; if (!n) continue;
    CARS.sets[id] = [true, false].map((near) => {
      const geo = vehicleGeometry(VT[id], near), o = new THREE.InstancedMesh(geo, mat, n); geo.setAttribute('aCar', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      o.name = 'Vehicles_' + id + (near ? '' : '_far'); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.raycast = () => {}; g.add(o); return o;
    });
  }
  g.add(CARS.shade = vehicleShade(list.length));
  return g;
}
// under every vehicle: dark where it stands, and its shadow swept away from the sun
function vehicleShade(max) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aBox', new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShadowMaterial({ color: 0x0a0d10, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); CARS.sun = { value: new THREE.Vector4(0, 0, 1, 0) };
  m.onBeforeCompile = (s) => {
    s.uniforms.uSun = CARS.sun;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aBox; uniform vec4 uSun; varying vec2 vP, vS, vB;')
      .replace('#include <begin_vertex>', 'vec2 run = uSun.xy * uSun.z * aBox.z; vS = vec2(dot(run, instanceMatrix[0].xz), dot(run, instanceMatrix[2].xz)); vB = aBox.xy; vP = position.xz * (aBox.xy + 0.35 + 0.5 * abs(vS)) + 0.5 * vS; vec3 transformed = vec3(vP.x, 0.015, vP.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSun; varying vec2 vP, vS, vB;')
      .replace('opacity * ( 1.0 - getShadowMask() )', 'max(0.62 * (1.0 - smoothstep(0.0, 0.5, length(max(abs(vP) - vB + 0.22, 0.0)))), swept() * uSun.w * getShadowMask())')
      .replace('void main() {', `float swept() { vec2 s = vS + vec2(1e-4), b = vB - 0.06, p = (vP - b) / s, q = (vP + b) / s, lo = min(p, q), hi = max(p, q); float t = min(min(hi.x, hi.y), 1.0) - max(max(lo.x, lo.y), 0.0); return smoothstep(0.0, 0.22, t * length(s)); }
void main() {`);
  };
  const o = new THREE.InstancedMesh(g, m, max); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.name = 'Vehicles_shade'; o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 1; o.count = 0; o.raycast = () => {}; return o;
}
// new place of a vehicle: its wheels turn with the way it goes and steer with the bend
function placeVehicle(v, m) {
  const a = v.m.elements, b = m.elements, dx = b[12] - a[12], dz = b[14] - a[14], d = Math.hypot(dx, dz);
  if (v.set && d > 1e-4 && d < 4) { const T = VT[v.type]; v.spin = (v.spin + d / T.r) % 6.2832; const dh = Math.asin(clamp(a[0] * b[2] - a[2] * b[0], -1, 1)), st = clamp(Math.atan((-dh / d) * (T.ax[0] - T.ax[1])), -0.6, 0.6); v.steer += (st - v.steer) * 0.2; }
  v.set = true; v.m.copy(m);
}
function drawVehicles(list, cam, fr) {
  const c = cam.position, S = CARS.sets, B = CARS.shade; let ns = 0; for (const id in S) for (const o of S[id]) o.count = 0;
  for (const v of list) {
    if (v.hidden) continue; const e = v.m.elements, d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z), T = VT[v.type]; if (d > 1100) continue;
    _vs.center.set(e[12], e[13] + 0.8, e[14]); _vs.radius = T.L * 0.56 + (d < 90 ? 1.5 : 0); if (fr && !fr.intersectsSphere(_vs)) continue;
    v.far = d < (CARS.near + (v.far ? 0 : 2)) * (T.big ? 2.2 : 1) ? 0 : 1;
    const o = S[v.type][v.far], n = o.count++; o.instanceMatrix.array.set(e, n * 16); o.instanceColor.array.set(v.rgb, n * 3); const q = o.geometry.attributes.aCar.array; q[n * 4] = v.spin; q[n * 4 + 1] = v.steer; q[n * 4 + 2] = v.plate; q[n * 4 + 3] = v.parked ? 0.1 : 1;
    if (d < 260) { B.instanceMatrix.array.set(e, ns * 16); const w = B.geometry.attributes.aBox.array; w[ns * 3] = T.L / 2; w[ns * 3 + 1] = T.big ? 1.27 : 0.88; w[ns * 3 + 2] = T.H * (T.big ? 0.96 : 0.8); ns++; }
  }
  for (const id in S) for (const o of S[id]) { o.visible = o.count > 0; if (o.visible) o.instanceMatrix.needsUpdate = o.instanceColor.needsUpdate = o.geometry.attributes.aCar.needsUpdate = true; }
  B.count = ns; B.visible = ns > 0; if (ns) B.instanceMatrix.needsUpdate = B.geometry.attributes.aBox.needsUpdate = true;
}
const _vs = new THREE.Sphere();
// parked and moving vehicles near the school as ordinary meshes for the downloadable model: paint, and the pictures as a layer over it
function vehiclesForFile(list) {
  const P = [], N = [], C = [], I = [], P2 = [], N2 = [], U2 = [], I2 = [], p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), bu = VA.blank[0] / VA.S, bv = 1 - VA.blank[1] / VA.S;
  for (const v of list) {
    if (v.hidden || Math.abs(v.m.elements[12] - 50) > 160) continue;
    const g = CARS.sets[v.type][0].geometry, A = g.attributes, X = g.index.array, o = P.length / 3, map = new Map(); nm.getNormalMatrix(v.m);
    for (let i = 0; i < A.position.count; i++) { p.fromBufferAttribute(A.position, i).applyMatrix4(v.m); n.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); for (let c = 0; c < 3; c++) C.push(Math.round(clamp(v.rgb[c] * A.color.getX(i), 0, 1) * 255)); C.push(255); }
    for (let t = 0; t < X.length; t += 3) {
      const T = [X[t], X[t + 1], X[t + 2]]; I.push(o + T[0], o + T[1], o + T[2]); if (T.every((q) => Math.abs(A.uv.getX(q) - bu) < 1e-5 && Math.abs(A.uv.getY(q) - bv) < 1e-5)) continue;
      for (const q of T) { if (!map.has(q)) { map.set(q, P2.length / 3); for (let c = 0; c < 3; c++) { P2.push(P[(o + q) * 3 + c] + N[(o + q) * 3 + c] * 0.002); N2.push(N[(o + q) * 3 + c]); } U2.push(A.uv.getX(q), A.uv.getY(q) - (A.aHub.getW(q) > 2.5 ? (v.plate * 34) / VA.S : 0)); } I2.push(map.get(q)); }
    }
  }
  const g = new THREE.BufferGeometry(), d = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setIndex(I);
  d.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); d.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); d.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); d.setIndex(I2);
  const a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'vehicle_paint', vertexColors: true, roughness: 0.35, metalness: 0.3 })), b = new THREE.Mesh(d, new THREE.MeshStandardMaterial({ name: 'vehicle_details', map: MAT.carLights.userData.map, transparent: true, depthWrite: false, roughness: 0.3, metalness: 0.1 })); a.name = 'Vehicles'; b.name = 'Vehicles_details'; return [a, b];
}

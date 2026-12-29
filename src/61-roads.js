// ---------------------------------------------------------------------------
// Roads of the detailed square: the R336, side roads, boreens, drives and tracks from the map data
// ---------------------------------------------------------------------------
// ROADS holds every centre line as one run of points after the other: X, Z, half width W, height of the bed B (the land under
// the road) and of the surface Y, distance along the line S, and C, the number of the line. Two neighbouring points with the
// same C are a piece of road. Lines run through junctions: the more important road goes straight on, the others end in it.
const ROAD_LIFT = 0.09;                                // the surface lies this much above the bed (3 cm on the school's stretch)
const RCLASS = { regional: 0, local: 1, lane: 2, drive: 3, track: 4 };
const ROADS = { chains: [], n: 0, cell: 16 };
const OWN_ROAD = [-60, 160];                           // the stretch of the R336 drawn with the site (40-site.js)
function prepRoads() {
  // the old school drive and the lane through the school grounds are gone on the plans
  const GONE = [[-33, 20.6], [-20.5, -8.5], [-8.5, -42.6], [-5.1, -54.1], [-2.5, -70], [2.5, -105], [115, -105], [121, -127], [137, -127], [136, -100], [128, -50], [131, 20.6]];
  const key = (p) => Math.round(p[0] * 10) * 100003 + Math.round(p[1] * 10);
  const raw = [...NV.roads.map((r) => ({ c: RCLASS[r.c], w: r.w, name: r.n, s: r.s, b: r.b, p: r.p })), ...NV.paths.filter((r) => r.c === 'track').map((r) => ({ c: 4, w: r.w, name: '', s: 'gravel', b: 0, p: r.p }))];
  const ends = new Set(); for (const r of raw) { ends.add(key(r.p[0])); ends.add(key(r.p[r.p.length - 1])); }
  const P = [];                                        // the pieces, cut wherever another one ends on them
  for (const r of raw) {
    let cur = []; const flush = () => { if (cur.length > 1) P.push({ ...r, p: cur }); cur = []; };
    r.p.forEach((q, i) => { if (inPoly(q[0], q[1], GONE)) { flush(); return; } cur.push(q); if (i && i < r.p.length - 1 && ends.has(key(q))) { flush(); cur.push(q); } });
    flush();
  }
  const at = new Map(), endOf = (i, e) => (e ? P[i].p[P[i].p.length - 1] : P[i].p[0]);
  P.forEach((r, i) => [0, 1].forEach((e) => { const k = key(endOf(i, e)); if (!at.has(k)) at.set(k, []); at.get(k).push(i * 2 + e); }));
  const away = (h) => { const p = P[h >> 1].p, e = h & 1, n = p.length, a = endOf(h >> 1, e); let q = a; for (let i = 1; i < n; i++) { q = e ? p[n - 1 - i] : p[i]; if (Math.hypot(q[0] - a[0], q[1] - a[1]) > 7) break; } const l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; return [(q[0] - a[0]) / l, (q[1] - a[1]) / l]; };
  const link = new Map();
  for (const L of at.values()) {
    let best = null, bs = 1e9;
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const ra = P[L[a] >> 1], rb = P[L[b] >> 1]; if (ra.c !== rb.c || (ra.s === 'paved') !== (rb.s === 'paved') || L[a] >> 1 === L[b] >> 1) continue;
      const u = away(L[a]), v = away(L[b]), dot = u[0] * v[0] + u[1] * v[1]; if (dot > (L.length === 2 ? 0.5 : -0.45)) continue;
      const s = ra.c * 10 + (ra.name === rb.name ? 0 : 1) + dot; if (s < bs) { bs = s; best = [L[a], L[b]]; }
    }
    if (best) { link.set(best[0], best[1]); link.set(best[1], best[0]); }
  }
  const used = new Uint8Array(P.length), lines = [];
  const follow = (h) => { // h: the free end to start from
    const pts = []; let c = null, name = '', first = P[h >> 1];
    while (h !== undefined && !used[h >> 1]) {
      const r = P[h >> 1], p = h & 1 ? r.p.slice().reverse() : r.p; used[h >> 1] = 1; if (!name) name = r.name;
      for (const q of p) if (!pts.length || key(q) !== c) { pts.push([q[0], q[1], r.w]); c = key(q); }
      h = link.get(h ^ 1);
    }
    lines.push({ c: first.c, s: first.s, w: first.w, name, pts });
  };
  for (let i = 0; i < P.length; i++) for (const e of [0, 1]) if (!used[i] && !link.has(i * 2 + e)) follow(i * 2 + e);
  for (let i = 0; i < P.length; i++) if (!used[i]) follow(i * 2);
  lines.sort((a, b) => a.c - b.c || b.w - a.w || b.pts.length - a.pts.length);
  // smooth curves through the mapped points, a point about every 5 m
  const X = [], Z = [], W = [], C = [], S = [], nodes = new Map();
  for (const L of lines) {
    let p = L.pts.filter((q, i, l) => !i || i === l.length - 1 || at.has(key(q)) || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 1.6);
    if (L.c === 0) { // points exactly where the stretch drawn with the site begins and ends
      const o = []; p.forEach((q, i) => { if (i) { const a = p[i - 1]; for (const x of a[0] < q[0] ? OWN_ROAD : [...OWN_ROAD].reverse()) if ((a[0] - x) * (q[0] - x) < 0 && Math.abs(q[1] - 24.4) < 2) o.push([x, 24.4, q[2]]); } o.push(q); }); p = o;
    }
    const ch = { c: L.c, s: L.s, w: L.w, name: L.name, o: X.length, n: 0, ends: [null, null], mouths: [], hard: L.s === 'paved' }, id = ROADS.chains.length;
    let s = 0;
    const put = (x, z, w) => { const n = X.length; if (n > ch.o) s += Math.hypot(x - X[n - 1], z - Z[n - 1]); X.push(x); Z.push(z); W.push(w / 2); C.push(id); S.push(s); ch.n++; };
    const mark = (q) => { const k = key(q); if (at.has(k)) { if (!nodes.has(k)) nodes.set(k, []); nodes.get(k).push([id, X.length - 1]); } };
    let open = false;                                  // cut at the edge of the square
    for (let i = 0; i < p.length; i++) {
      const b = p[i], a = p[i - 1];
      if (i) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 5.2)), p0 = p[i - 2] || [2 * a[0] - b[0], 2 * a[1] - b[1]], p3 = p[i + 1] || [2 * b[0] - a[0], 2 * b[1] - a[1]];
        const l0 = Math.max(0.5, Math.hypot(a[0] - p0[0], a[1] - p0[1])), l3 = Math.max(0.5, Math.hypot(p3[0] - b[0], p3[1] - b[1])), T = (d) => [((a[d] - p0[d]) / l0 * l + (b[d] - a[d]) / l * l0) / (l0 + l) * l, ((b[d] - a[d]) / l * l3 + (p3[d] - b[d]) / l3 * l) / (l3 + l) * l], tx = T(0), tz = T(1); // tangents weighted by distance, so uneven spacing makes no loops
        for (let k = 1; k < n; k++) {
          const t = k / n, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, D = 3 * t2 - 2 * t3, E = t3 - t2, x = A * a[0] + B * tx[0] + D * b[0] + E * tx[1], z = A * a[1] + B * tz[0] + D * b[1] + E * tz[1];
          if (inNear(x, z)) { put(x, z, lerp(a[2], b[2], t)); open = true; }
        }
      }
      if (inNear(b[0], b[1])) { put(b[0], b[1], b[2]); mark(b); open = true; } else if (open && ch.n) break;
    }
    if (ch.n < 2) { while (X.length > ch.o) { X.pop(); Z.pop(); W.pop(); C.pop(); S.pop(); } for (const l of nodes.values()) for (let i = l.length - 1; i >= 0; i--) if (l[i][0] === id) l.splice(i, 1); continue; }
    ch.len = s; ROADS.chains.push(ch);
  }
  const n = ROADS.n = X.length; Object.assign(ROADS, { X: Float32Array.from(X), Z: Float32Array.from(Z), W: Float32Array.from(W), C: Int16Array.from(C), S: Float32Array.from(S), B: new Float32Array(n), Y: new Float32Array(n) });
  // which pieces touch which 16 m cell
  const G2 = ROADS.gn = Math.ceil((NEAR.h * 2) / ROADS.cell), cnt = new Int32Array(G2 * G2 + 1), each = (fn) => {
    for (let i = 0; i < n - 1; i++) {
      if (C[i] !== C[i + 1]) continue; const r = W[i] + 1, c = (v, o) => clamp(Math.floor((v - o) / ROADS.cell), 0, G2 - 1);
      for (let j = c(Math.min(Z[i], Z[i + 1]) - r, LAND.Z0), j1 = c(Math.max(Z[i], Z[i + 1]) + r, LAND.Z0); j <= j1; j++) for (let a = c(Math.min(X[i], X[i + 1]) - r, LAND.X0), a1 = c(Math.max(X[i], X[i + 1]) + r, LAND.X0); a <= a1; a++) fn(j * G2 + a, i);
    }
  };
  each((q) => cnt[q + 1]++); for (let q = 0; q < G2 * G2; q++) cnt[q + 1] += cnt[q];
  const fill = cnt.slice(0, G2 * G2), list = new Int32Array(cnt[G2 * G2]); each((q, i) => { list[fill[q]++] = i; });
  ROADS.grid = cnt; ROADS.list = list;
  // heights: the smoothed land along the line; a road that ends in another one takes over its level before it gets there
  const { B } = ROADS;
  ROADS.chains.forEach((ch, id) => {
    const o = ch.o, e = o + ch.n - 1; for (let i = o; i <= e; i++) B[i] = fieldAt(LAND.bed, X[i], Z[i]);
    for (const w of [0, 1]) {
      const i = w ? e : o; let par = null;
      for (const l of nodes.values()) for (const q of l) if (q[1] === i) for (const m of l) if (m[0] < id && (par === null || m[0] < par[0])) par = m; // lines are in order of importance
      if (!par) { const r = roadNear(X[i], Z[i], 6, 9, id); if (r && C[r.k] < id && r.d < r.hw + 1.5) par = [C[r.k], r.t < 0.5 ? r.k : r.k + 1]; } // the map lines do not always share a point
      if (!par) continue;
      const pc = ROADS.chains[par[0]], through = par[1] > pc.o && par[1] < pc.o + pc.n - 1, hw = W[par[1]], y = B[par[1]];
      ch.ends[w] = { chain: par[0], k: par[1], hw, through };
      for (let q = 0; q < ch.n; q++) { // level with the other road as long as it runs beside it
        const j = w ? e - q : o + q, d = w ? S[e] - S[j] : S[j], c = chainAt(par[0], par[1], X[j], Z[j], 3 + (d >> 2), B); if (c.d > hw + 14 || d > 120) break;
        B[j] = lerp(c.y, B[j], Math.min(smoothstep(hw + 1, hw + 14, c.d), smoothstep(hw, hw + 16, d)));
      }
      if (through) pc.mouths.push({ chain: id, end: w, k: par[1] });
    }
  });
  for (let i = 0; i < n; i++) { const k = siteMaskF(X[i], Z[i]); ROADS.Y[i] = lerp(B[i] + ROAD_LIFT, siteHeightF(X[i], Z[i]) + Y_ROAD, k); }
}
// the road closest to a point, up to r metres from its centre line and of class cls or more important; the answer object is reused
const _road = { k: 0, t: 0, d: 0, hw: 0, y: 0, side: 1, x: 0, z: 0, c: 0 };
function roadNear(x, z, r, cls = 9, skip = -1) {
  const { X, Z, W, C, chains, grid, list, gn, cell } = ROADS; if (!grid) return null;
  const i0 = Math.max(0, Math.floor((x - r - LAND.X0) / cell)), i1 = Math.min(gn - 1, Math.floor((x + r - LAND.X0) / cell)), j0 = Math.max(0, Math.floor((z - r - LAND.Z0) / cell)), j1 = Math.min(gn - 1, Math.floor((z + r - LAND.Z0) / cell));
  let best = r * r, bk = -1, bt = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let q = grid[j * gn + i], e = grid[j * gn + i + 1]; q < e; q++) {
    const k = list[q]; if (chains[C[k]].c > cls || C[k] === skip) continue;
    const ax = X[k], az = Z[k], dx = X[k + 1] - ax, dz = Z[k + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), ex = x - ax - dx * t, ez = z - az - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; bk = k; bt = t; }
  }
  if (bk < 0) return null;
  const o = _road, dx = X[bk + 1] - X[bk], dz = Z[bk + 1] - Z[bk]; o.k = bk; o.t = bt; o.d = Math.sqrt(best); o.hw = lerp(W[bk], W[bk + 1], bt); o.y = lerp(ROADS.Y[bk], ROADS.Y[bk + 1], bt); o.x = X[bk] + dx * bt; o.z = Z[bk] + dz * bt; o.c = chains[C[bk]].c;
  o.side = (x - o.x) * dz - (z - o.z) * dx > 0 ? 1 : -1; return o;
}
// place on the R336 for a distance x along it (which is the model's x on the straight in front of the school) and a lane z there:
// o.x, o.y, o.z, turn o.h and slope o.p compared with the straight
function r336At(x, z, o) {
  o.h = o.p = 0; o.x = x; o.y = siteLevel(x, z) + Y_ROAD; o.z = z; const ch = ROADS.main; if (!ch || (x >= OWN_ROAD[0] && x <= OWN_ROAD[1])) { o.p = Math.atan((siteLevel(x + 1, z) - siteLevel(x - 1, z)) / 2); return o; }
  const { X, Z, Y, S } = ROADS, s = ch.s0 + (x - OWN_ROAD[0]) * ch.dir; let a = ch.o, b = ch.o + ch.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; }
  const l = S[b] - S[a] || 1, t = (s - S[a]) / l, dx = (X[b] - X[a]) / l * ch.dir, dz = (Z[b] - Z[a]) / l * ch.dir, side = z - 24.4;
  o.x = lerp(X[a], X[b], t) - dz * side; o.z = lerp(Z[a], Z[b], t) + dx * side; o.y = lerp(Y[a], Y[b], t); o.h = Math.atan2(-dz, dx); o.p = Math.atan((Y[b] - Y[a]) / l * ch.dir); return o;
}
// height of the road surface at a point, null where there is no road
function roadY(x, z) {
  const { X, Z, W, C, grid, list, gn, cell } = ROADS; if (!grid) return null;
  const i = Math.floor((x - LAND.X0) / cell), j = Math.floor((z - LAND.Z0) / cell); if (i < 0 || j < 0 || i >= gn || j >= gn) return null;
  let y = null, bc = 1e9;
  for (let q = grid[j * gn + i], e = grid[j * gn + i + 1]; q < e; q++) {
    const k = list[q]; if (C[k] >= bc) continue; // lines are in order of importance: the upper surface wins
    const ax = X[k], az = Z[k], dx = X[k + 1] - ax, dz = Z[k + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), ex = x - ax - dx * t, ez = z - az - dz * t;
    if (ex * ex + ez * ez <= W[k] * W[k]) { y = lerp(ROADS.Y[k], ROADS.Y[k + 1], t); bc = C[k]; }
  }
  return y;
}

// ---- drawn surfaces ---------------------------------------------------------------
// One mesh holds every road surface of the square. Roads are level across; a road that ends in another one leans into its
// slope over the last metres and opens out with rounded corners, laid over the edge of the road it meets.
const RLIFT = [0, 0.004, 0.008, 0.012, 0.016];         // lesser roads lie a few millimetres over the ones they meet
function roadDir(k) { const { X, Z, C } = ROADS, a = k && C[k - 1] === C[k] ? k - 1 : k, b = k + 1 < ROADS.n && C[k + 1] === C[k] ? k + 1 : k, dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
function chainAt(id, k0, x, z, span = 7, H = ROADS.Y) { // nearest point of one line near its sample k0: { d, y, s, side, dx, dz }
  const { X, Z, S, chains } = ROADS, ch = chains[id], a = Math.max(ch.o, k0 - span), b = Math.min(ch.o + ch.n - 1, k0 + span); let o = null, best = 1e18;
  for (let k = a; k < b; k++) {
    const dx = X[k + 1] - X[k], dz = Z[k + 1] - Z[k], l2 = dx * dx + dz * dz || 1e-6; let t = ((x - X[k]) * dx + (z - Z[k]) * dz) / l2; if (k > a || a > ch.o) t = Math.max(0, t); if (k < b - 1 || b < ch.o + ch.n - 1) t = Math.min(1, t);
    const ex = x - X[k] - dx * t, ez = z - Z[k] - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; const l = Math.sqrt(l2), c = clamp(t, 0, 1); o = { d: Math.sqrt(d), y: H[k] + (H[k + 1] - H[k]) * c, s: S[k] + (S[k + 1] - S[k]) * c, side: ex * dz - ez * dx > 0 ? 1 : -1, dx: dx / l, dz: dz / l }; }
  }
  return o;
}
function leanY(id, w, x, z, y) { // surface height next to the end w of a line that meets another road
  const e = ROADS.chains[id].ends[w]; if (!e) return y;
  const p = chainAt(e.chain, e.k, x, z); return lerp(p.y, y, smoothstep(e.hw, e.hw + 10, p.d)) + RLIFT[ROADS.chains[id].c] * (p.d < e.hw + 10 ? 1 : 0);
}
const roadLook = (ch) => (ch.c === 0 ? ['#ffffff', NL.r336, 9] : ch.s === 'paved' && ch.c === 1 ? ['#ffffff', NL.road, 6] : ch.s === 'paved' && ch.c === 2 ? ['#ffffff', NL.lane, 6] : ch.c === 4 || (ch.c === 2 && ch.s !== 'paved') ? ['#ffffff', NL.track, 6] : ch.s === 'paved' ? ['#8b8b86', NL.asphalt, 6] : ['#9b958a', NL.gravel, 4]);
function up3(mb, a, b, c, pos) { const [ax, az] = pos[0], [bx, bz] = pos[1], [cx, cz] = pos[2]; if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) > 0) mb.tri(a, b, c); else mb.tri(a, c, b); }
// where a line ends in another road: where its surface starts (left and right) and how the two corners are rounded
function mouthShape(id, w) {
  const { X, Z, S, W, chains } = ROADS, ch = chains[id], e = ch.ends[w], o = ch.o, n = ch.n, idx = (i) => (w ? o + n - 1 - i : o + i), pc = chains[e.chain];
  if (e.shape) return e.shape;
  const cut = e.hw - (ch.s === 'paved' && ch.c < 3 ? 0.5 : pc.c > 1 ? 0.3 : 0.02); let i = 1, sd = 0;
  for (; i < n - 1; i++) { const k = idx(i), p = chainAt(e.chain, e.k, X[k], Z[k]); sd = p.side; const [dx, dz] = roadDir(k), l = chainAt(e.chain, e.k, X[k] - dz * W[k], Z[k] + dx * W[k]), r = chainAt(e.chain, e.k, X[k] + dz * W[k], Z[k] - dx * W[k]); if (l.side === sd && r.side === sd && l.d > cut + 0.4 && r.d > cut + 0.4) break; }
  const k = idx(i), hw = W[k]; let [cx, cz] = roadDir(k); if (w) { cx = -cx; cz = -cz; } // away from the junction
  const p = chainAt(e.chain, e.k, X[k], Z[k]), px = p.dx, pz = p.dz, mx = pz * p.side, mz = -px * p.side; // m: from the other road to this side
  const run = cx * mx + cz * mz, corner = (sg, off) => { const x = X[k] - cz * hw * sg, z = Z[k] + cx * hw * sg, q = chainAt(e.chain, e.k, x, z), t = Math.min((q.d - off) / Math.max(run, 0.25), 14); return [x - cx * t, z - cz * t]; };
  const cY = (x, z) => { const q = chainAt(id, k, x, z, 5); return leanY(id, w, x, z, q.y); };
  const shape = e.shape = { i, k, L: corner(1, cut), R: corner(-1, cut), flares: [], cY };
  const r0 = pc.c > 2 || ch.c > 2 ? 2.2 : ch.c === 2 ? 4 : 5.5, tm = r0 * 1.7;
  for (const sg of [1, -1]) {
    const K0 = corner(sg, cut), K = corner(sg, e.hw), along = -cz * sg * px + cx * sg * pz > 0 ? 1 : -1, ax = px * along, az = pz * along; // a: along the other road, away from the mouth
    const cs = clamp(ax * cx + az * cz, -0.95, 0.95), half = Math.acos(cs) / 2, t = Math.min(tm, r0 / Math.tan(half)), r = t * Math.tan(half), bx = ax + cx, bz = az + cz, bl = Math.hypot(bx, bz) || 1, od = r / Math.sin(half), O = [K[0] + bx / bl * od, K[1] + bz / bl * od];
    const A = [K[0] + ax * t, K[1] + az * t], B = [K[0] + cx * t, K[1] + cz * t], a0 = Math.atan2(A[1] - O[1], A[0] - O[0]); let da = Math.atan2(B[1] - O[1], B[0] - O[0]) - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const pts = [K0, [A[0] - mx * (e.hw - cut), A[1] - mz * (e.hw - cut)]]; for (let q = 0; q <= 5; q++) pts.push([O[0] + Math.cos(a0 + da * q / 5) * r, O[1] + Math.sin(a0 + da * q / 5) * r]);
    shape.flares.push({ pts, t });
  }
  return shape;
}
function drawChain(mb, id) {
  const { X, Z, Y, S, W, chains } = ROADS, ch = chains[id], [col, layer, len] = roadLook(ch), o = ch.o, last = o + ch.n - 1, side = [];
  let a = o, b = last; const m = [ch.ends[0] && mouthShape(id, 0), ch.ends[1] && mouthShape(id, 1)]; if (m[0]) a = m[0].k; if (m[1]) b = m[1].k; if (a > b) return;
  const s0 = ch.c === 0 ? ch.s0 ?? 0 : 0, bias = 1 + ch.c, sections = [];
  const put = (L, R, s, w, e0) => { const y = e0 !== undefined ? [L, R].map(([x, z]) => m[e0].cY(x, z)) : [L, R].map(([x, z]) => { let v = null; for (const e of [0, 1]) if (m[e]) { const d = e ? S[last] - s : s - S[o]; if (d < ch.ends[e].hw + 26) v = leanY(id, e, x, z, v ?? w); } return v ?? w; }); sections.push([L, R, s, y]); };
  if (m[0]) put(m[0].L, m[0].R, S[a] - Math.hypot((m[0].L[0] + m[0].R[0]) / 2 - X[a], (m[0].L[1] + m[0].R[1]) / 2 - Z[a]), Y[a], 0);
  let kept = a;
  for (let k = a; k <= b; k++) {
    if (k > a && k < b) { // leave out points of straight, evenly sloping stretches
      const f = kept, t = (S[k + 1] - S[f]), u = (S[k] - S[f]) / t, near = (m[0] && S[k] - S[o] < 32) || (m[1] && S[last] - S[k] < 32); let ok = !near && t < 42;
      for (let j = f + 1; ok && j <= k; j++) { const v = (S[j] - S[f]) / t; if (Math.hypot(lerp(X[f], X[k + 1], v) - X[j], lerp(Z[f], Z[k + 1], v) - Z[j]) > 0.07 || Math.abs(lerp(Y[f], Y[k + 1], v) - Y[j]) > 0.02 || Math.abs(W[j] - W[f]) > 0.02) ok = false; }
      if (ok && ch.c) continue;
    }
    kept = k; const [dx, dz] = roadDir(k), w = W[k]; put([X[k] - dz * w, Z[k] + dx * w], [X[k] + dz * w, Z[k] - dx * w], S[k], Y[k]);
  }
  if (m[1]) put(m[1].R, m[1].L, S[b] + Math.hypot((m[1].L[0] + m[1].R[0]) / 2 - X[b], (m[1].L[1] + m[1].R[1]) / 2 - Z[b]), Y[b], 1);
  mb.set(col, layer, bias);
  const own = (q) => ch.c === 0 && q[0][0] * 0.5 + q[1][0] * 0.5 > OWN_ROAD[0] - 0.01 && q[0][0] * 0.5 + q[1][0] * 0.5 < OWN_ROAD[1] + 0.01;
  let prev = -1;
  sections.forEach((q, i) => {
    const [L, R, s, y] = q, v = mb.v(L[0], y[0], L[1], 0, 1, 0, (s - s0) / len, 0); mb.v(R[0], y[1], R[1], 0, 1, 0, (s - s0) / len, 1);
    if (prev >= 0 && !(own(q) && own(sections[i - 1]))) { mb.tri(prev, v, prev + 1); mb.tri(prev + 1, v, v + 1); } prev = v;
  });
  // rounded corners
  if (ch.c < 5) for (const e of [0, 1]) if (m[e]) {
    const hard = ch.s === 'paved', pc = chains[ch.ends[e].chain]; mb.set(hard ? '#8f8f89' : '#9b958a', hard ? NL.asphalt : NL.gravel, bias - 0.5); const s = hard ? 6 : 4;
    for (const f of m[e].flares) { const v = f.pts.map(([x, z]) => mb.v(x, m[e].cY(x, z) - 0.002, z, 0, 1, 0, x / s, z / s)); for (let i = 1; i < v.length - 1; i++) up3(mb, v[0], v[i], v[i + 1], [f.pts[0], f.pts[i], f.pts[i + 1]]); }
    // a stop line where a road meets the R336, on the left of those who come out of it
    if (pc.c === 0 && ch.c < 3 && hard) { const { L, R } = m[e], side = e ? [R, L] : [L, R], c = [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2]; let [ux, uz] = roadDir(m[e].k); if (e) { ux = -ux; uz = -uz; } const lf = side[1], g = 0.9, t = 0.3, q = [[lerp(c[0], lf[0], 0.08) + ux * g, lerp(c[1], lf[1], 0.08) + uz * g], [lerp(c[0], lf[0], 0.88) + ux * g, lerp(c[1], lf[1], 0.88) + uz * g]]; q.push([q[1][0] + ux * t, q[1][1] + uz * t], [q[0][0] + ux * t, q[0][1] + uz * t]); mb.set('#e8e8e2', NL.plain, bias + 3); const v = q.map(([x, z]) => mb.v(x, m[e].cY(x, z) + 0.004, z, 0, 1, 0, 0, 0)); up3(mb, v[0], v[1], v[2], [q[0], q[1], q[2]]); up3(mb, v[0], v[2], v[3], [q[0], q[2], q[3]]); }
  }
}
function* buildRoads() {
  const mb = new MB(16000), { chains, X, S } = ROADS;
  for (const ch of chains) if (ch.c === 0) for (let k = ch.o; k < ch.o + ch.n; k++) if (Math.abs(X[k] - OWN_ROAD[0]) < 0.01) { ch.s0 = S[k]; ch.dir = X[k + 1] > X[k] ? 1 : -1; ROADS.main = ch; } // the dashes run on from the site's own stretch
  for (let i = 0; i < chains.length; i++) { drawChain(mb, i); if (i % 24 === 23) yield; }
  const m = mb.mesh('Roads', false); G.context.add(m); ROADS.mesh = m; ROADS.tris = mb.ni / 3; yield;
  settleLand(mb);
}
// the land next to skewed junctions can stand a little proud of the road, on the shore it can fall away under it: move it there
function settleLand(mb) {
  const { N, D, X0, Z0, h } = LAND, P = mb.P, I = mb.I, pos = LANDMESH.mesh.geometry.attributes.position, T = [[1 / 3, 1 / 3], [0.04, 0.04], [0.92, 0.04], [0.04, 0.92], [0.5, 0.5], [0.02, 0.5], [0.5, 0.02]]; let hit = 0;
  for (let pass = 0; pass < 4; pass++) for (let q = 0; q < mb.ni; q += 3) {
    const a = I[q] * 3, b = I[q + 1] * 3, c = I[q + 2] * 3;
    for (const [u, v] of T) {
      const w = 1 - u - v, x = P[a] * w + P[b] * u + P[c] * v, z = P[a + 2] * w + P[b + 2] * u + P[c + 2] * v, y = P[a + 1] * w + P[b + 1] * u + P[c + 1] * v - 0.035, l = latticeY(x, z) - y, over = pass ? Math.max(l, 0) : l < -0.26 ? l + 0.24 : 0; if (!over) continue; // too high, or far below: a bank under the road
      const fx = (x - X0) / D, fz = (z - Z0) / D, i = Math.floor(fx), j = Math.floor(fz), s = fx - i, t = fz - j, k = j * N + i; if (i < 0 || j < 0 || i > N - 2 || j > N - 2) continue;
      const V = s + t <= 1 ? [k, 1 - s - t, k + 1, s, k + N, t] : [k + N + 1, s + t - 1, k + N, 1 - s, k + 1, 1 - t], sum = V[1] * V[1] + V[3] * V[3] + V[5] * V[5];
      for (let e = 0; e < 6; e += 2) { const n = V[e], gx = X0 + (n % N) * D, gz = Z0 + Math.floor(n / N) * D; if (gx >= SITE_GRID[0] && gx <= SITE_GRID[1] && gz >= SITE_GRID[2] && gz <= SITE_GRID[3]) continue; h[n] -= over * V[e + 1] / sum; pos.array[n * 3 + 1] = h[n]; hit++; }
    }
  }
  if (!hit) return;
  pos.clearUpdateRanges(); pos.needsUpdate = true; LAND.fh.fill(NaN); LANDMESH.done.fill(0); LANDMESH.lvl.fill(9); followViewer(true);
}
NEAR_JOBS.push(buildRoads);

// ---- beside the roads: grass verges, culverts, name plates (in the tiles near the viewer) -------------------------
const CROSSINGS = [], CROSSG = new Map();              // where a stream passes under a road: { x, z, k, st, ... }; by 32 m cells
function findCrossings() {
  const { X, Z, C } = ROADS;
  for (const st of STREAMS) { let last = -9; for (let i = 0; i < st.pts.length - 1; i++) {
    const [ax, az] = st.pts[i], [bx, bz] = st.pts[i + 1], r = roadNear((ax + bx) / 2, (az + bz) / 2, 5); if (!r) continue;
    const k = r.k, cx = X[k], cz = Z[k], dx = X[k + 1] - cx, dz = Z[k + 1] - cz, ex = bx - ax, ez = bz - az, den = ex * dz - ez * dx; if (Math.abs(den) < 1e-6) continue;
    const t = ((cx - ax) * dz - (cz - az) * dx) / den, u = ((cx - ax) * ez - (cz - az) * ex) / den; if (t < 0 || t > 1 || u < -0.05 || u > 1.05 || i - last < 3) continue; last = i;
    const x = ax + ex * t, z = az + ez * t; if (x > SITE_RECT[0] && x < SITE_RECT[1] && z > SITE_RECT[2] && z < SITE_RECT[3]) continue;
    const c = { x, z, k, st, u, sx: ex, sz: ez, r: st.big ? 11 : 6 }; CROSSINGS.push(c); for (const a of [-12, 12]) for (const b of [-12, 12]) { const q = Math.floor((z + b) / 32) * 1000 + Math.floor((x + a) / 32); if (!CROSSG.has(q)) CROSSG.set(q, new Set()); CROSSG.get(q).add(c); }
  } }
}
function crossingAt(x, z, m = 0) { const l = CROSSG.get(Math.floor(z / 32) * 1000 + Math.floor(x / 32)); if (l) for (const c of l) if ((x - c.x) ** 2 + (z - c.z) ** 2 < (c.r + m) ** 2) return c; return null; }
const roadTiles = { seg: null, cross: null, signs: null };
function* prepRoadTiles() {
  const { X, Z, C, chains, n } = ROADS;
  roadTiles.seg = binTiles(n - 1, (k) => (C[k] === C[k + 1] ? [(X[k] + X[k + 1]) / 2, (Z[k] + Z[k + 1]) / 2] : null));
  roadTiles.cross = binTiles(CROSSINGS.length, (i) => [CROSSINGS[i].x, CROSSINGS[i].z]);
  // a name plate where a named road leaves a more important one
  const S = roadTiles.list = [], seen = new Set();
  chains.forEach((ch, id) => { if (ch.name && ch.c > 0 && ch.c < 4) for (const w of [0, 1]) { const e = ch.ends[w]; if (!e || chains[e.chain].name === ch.name || seen.has(ch.name + chains[e.chain].c)) continue; seen.add(ch.name + chains[e.chain].c); S.push([id, w]); } });
  roadTiles.signs = binTiles(S.length, (i) => { const [id, w] = S[i], ch = chains[id], k = w ? ch.o + ch.n - 1 : ch.o; return [X[k], Z[k]]; });
}
NEAR_JOBS.push(prepRoadTiles);
// is a point on a road, a rounded corner or within m metres of one?
const nearRoad = (x, z, m) => { const r = roadNear(x, z, 4 + m); return !!r && r.d < r.hw + m; };
function vergeStrip(mb, k) {
  const { X, Z, Y, W, C, chains } = ROADS, ch = chains[C[k]]; if (ch.c === 0 && X[k] > OWN_ROAD[0] - 1 && X[k + 1] > OWN_ROAD[0] - 1 && X[k] < OWN_ROAD[1] + 1 && X[k + 1] < OWN_ROAD[1] + 1) return;
  const wide = ch.c === 0 ? 1.5 : ch.c < 3 ? 1.2 : 0.8;
  for (const sg of [1, -1]) {
    const p = [k, k + 1].map((q) => { const [dx, dz] = roadDir(q), nx = -dz * sg, nz = dx * sg, w = W[q]; return { q, nx, nz, at: (o) => [X[q] + nx * (w + o), Z[q] + nz * (w + o)] }; });
    let bad = false; for (const e of p) { const [x, z] = e.at(0.7), r = roadNear(x, z, 12, 9, C[k]); if (r && r.d < r.hw + 0.4) bad = true; e.o = r && r.d < r.hw + 5 && r.c < 5 ? clamp((r.d - r.hw) * 0.3, 0.1, 1) : 1; } if (bad) continue; // another road joins here
    const cr = crossingAt(X[k] + p[0].nx * p[0].o, Z[k] + p[0].nz * p[0].o, 1) || crossingAt(X[k + 1], Z[k + 1], 1);
    const row = p.map((e) => { const [ax, az] = e.at(-0.06), [bx, bz] = e.at(wide * 0.45 * e.o), [cx, cz] = e.at(wide * e.o), y = Y[e.q]; return [[ax, y - 0.004, az], [bx, cr ? y - 0.05 : Math.max(landY(bx, bz) + 0.02, y - 0.05), bz], [cx, landY(cx, cz) - 0.04, cz]]; });
    const t = groundTint(X[k] + p[0].nx * 9, Z[k] + p[0].nz * 9), g = [lerp(t[0], 104, 0.45), lerp(t[1], 132, 0.45), lerp(t[2], 68, 0.45)], o = p[0].q % 97; let v;
    mb.set(ch.c === 0 ? '#7d786b' : g.map((q) => q * 0.86), ch.c === 0 ? NL.gravel : NL.grass, 1); v = []; for (const r of row) v.push(mb.v(...r[0], 0, 1, 0, r[0][0] / 2.4, r[0][2] / 2.4));
    mb.set(g, NL.grass, 1); for (const r of row) v.push(mb.v(...r[1], 0, 1, 0, r[1][0] / 2.4, r[1][2] / 2.4)); mb.set(g.map((q) => q * 0.97), NL.grass, 1); for (const r of row) v.push(mb.v(...r[2], 0, 1, 0, r[2][0] / 2.4, r[2][2] / 2.4));
    for (const j of cr ? [0] : [0, 2]) { const [a, b, c, d] = [v[j], v[j + 1], v[j + 2], v[j + 3]]; if (sg > 0) { mb.tri(a, b, c); mb.tri(b, d, c); } else { mb.tri(a, c, b); mb.tri(b, c, d); } }
  }
}
// the opening of a culvert: a dark arch on the outer face of its wall, (nx, nz) pointing out of the wall
function arch(mb, x, z, nx, nz, r, by, top) {
  const dx = nz, dz = -nx, cy = by + 0.35, h = Math.min(r, top - cy), P = [[x - dx * r, by - 0.4, z - dz * r], [x + dx * r, by - 0.4, z + dz * r]]; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; P.push([x + dx * Math.cos(a) * r, cy + Math.sin(a) * h, z + dz * Math.cos(a) * r]); }
  mb.set('#141617', NL.plain, 4).face(P, 2);
}
function culvert(mb, c) {
  const { W, Y } = ROADS, [dx, dz] = roadDir(c.k), hw = W[c.k], big = c.st.big, [bw, dep] = channel(c.st, c.x, c.z), y = lerp(Y[c.k], Y[c.k + 1], c.u), sin = Math.abs(c.sx * -dz + c.sz * dx) / (Math.hypot(c.sx, c.sz) || 1), half = Math.min(bw / Math.max(sin, 0.4) + 0.4, 9);
  for (const sg of [1, -1]) {
    const nx = -dz * sg, nz = dx * sg, off = hw + 0.75, t = off / Math.max(0.35, sin), l = Math.hypot(c.sx, c.sz) || 1, dir = (c.sx * nx + c.sz * nz) > 0 ? 1 : -1, x = c.x + c.sx / l * dir * t, z = c.z + c.sz / l * dir * t, o = roadNear(x, z, 9, 9, ROADS.C[c.k]); if (o && o.d < o.hw + 0.5) continue;
    const top = y + (big ? 0.85 : 0.4), low = landY(x + nx * 2, z + nz * 2) - 0.5;
    mb.set('#a3a097', NL.dry).box(x, z, dx, dz, half, 0.22, Math.min(low, y - dep - 0.4), top, 2); mb.set('#b9b6ab', NL.conc).box(x, z, dx, dz, half + 0.05, 0.27, top, top + 0.09, 2);
    arch(mb, x + nx * 0.24, z + nz * 0.24, nx, nz, big ? 1.5 : 0.42, y - dep - 0.1, y - 0.35);
  }
}
function namePlate(mb, id, w) {
  const { X, Z, chains } = ROADS, ch = chains[id], e = ch.ends[w], cell = NEARMAT.names.get(ch.name); if (!cell) return;
  const m = mouthShape(id, w), f = m.flares[0], g = m.flares[1], at = (q) => { const a = q.pts[4], k = q.pts[0], l = Math.hypot(a[0] - k[0], a[1] - k[1]) || 1; return [a[0] + (a[0] - k[0]) / l * 0.9, a[1] + (a[1] - k[1]) / l * 0.9]; };
  let p = at(f); if (nearRoad(p[0], p[1], 0.35)) p = at(g); if (nearRoad(p[0], p[1], 0.35)) return;
  const k = w ? ch.o + ch.n - 1 : ch.o, [px, pz] = roadDir(e.k), y = landY(p[0], p[1]), side = (p[0] - X[k]) * -pz + (p[1] - Z[k]) * px > 0 ? -1 : 1, sx = px * side, sz = pz * side; // the plate stands along the road people come from and faces it
  mb.set('#4a4f52', NL.plain); for (const u of [-0.46, 0.46]) mb.box(p[0] + px * u, p[1] + pz * u, px, pz, 0.03, 0.03, y - 0.3, y + 1.0, 1);
  const [ly, u0, v0, uw, vh] = cell, a = [p[0] - sx * 0.62, p[1] - sz * 0.62], b = [p[0] + sx * 0.62, p[1] + sz * 0.62]; mb.set('#f4f4ef', NL.plain).box(p[0], p[1], px, pz, 0.62, 0.02, y + 0.78, y + 1.0, 1);
  mb.set('#ffffff', ly, 3); mb.wall(...a, ...b, y + 0.785, y + 0.995, 1, [u0, v0 + vh * 0.92, u0 + uw, v0 + 0.005], 0.024);
}
TILE_PARTS.push((mb, t) => { mb.casts = 0; for (const k of roadTiles.seg[t.id]) vergeStrip(mb, k); mb.casts = 1; for (const i of roadTiles.cross[t.id]) culvert(mb, CROSSINGS[i]); if (t.id === tileOf(133, 24)) { for (const [x, z, nz] of [[streamX(29.22), 29.22, 1], [streamX(18.43), 18.43, -1]]) arch(mb, x, z, 0, nz, 1.05, groundHeight(x, z + nz * 0.6) - 0.05, siteLevel(x, 24.4) - 0.3); } for (const i of roadTiles.signs[t.id]) namePlate(mb, ...roadTiles.list[i]); });

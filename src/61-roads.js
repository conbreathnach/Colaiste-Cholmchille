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
  // heights: the smoothed land along the line; a road that ends in another one takes over its level before it gets there
  const { B } = ROADS;
  ROADS.chains.forEach((ch, id) => {
    const o = ch.o, e = o + ch.n - 1; for (let i = o; i <= e; i++) B[i] = fieldAt(LAND.bed, X[i], Z[i]);
    for (const w of [0, 1]) {
      const i = w ? e : o; let par = null;
      for (const l of nodes.values()) for (const q of l) if (q[1] === i) for (const m of l) if (m[0] < id && (par === null || m[0] < par[0])) par = m; // lines are in order of importance
      if (!par) continue;
      const pc = ROADS.chains[par[0]], through = par[1] > pc.o && par[1] < pc.o + pc.n - 1, hw = W[par[1]], y = B[par[1]];
      ch.ends[w] = { chain: par[0], k: par[1], hw, through };
      for (let j = o; j <= e; j++) { const d = w ? S[e] - S[j] : S[j]; if (d < hw + 16) B[j] = lerp(y, B[j], smoothstep(hw, hw + 16, d)); }
      if (through) pc.mouths.push({ chain: id, end: w, k: par[1] });
    }
  });
  for (let i = 0; i < n; i++) { const k = siteMaskF(X[i], Z[i]); ROADS.Y[i] = lerp(B[i] + ROAD_LIFT, siteHeightF(X[i], Z[i]) + Y_ROAD, k); }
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
}
// the road closest to a point, up to r metres from its centre line and of class cls or more important; the answer object is reused
const _road = { k: 0, t: 0, d: 0, hw: 0, y: 0, side: 1, x: 0, z: 0, c: 0 };
function roadNear(x, z, r, cls = 9) {
  const { X, Z, W, C, chains, grid, list, gn, cell } = ROADS; if (!grid) return null;
  const i0 = Math.max(0, Math.floor((x - r - LAND.X0) / cell)), i1 = Math.min(gn - 1, Math.floor((x + r - LAND.X0) / cell)), j0 = Math.max(0, Math.floor((z - r - LAND.Z0) / cell)), j1 = Math.min(gn - 1, Math.floor((z + r - LAND.Z0) / cell));
  let best = r * r, bk = -1, bt = 0;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let q = grid[j * gn + i], e = grid[j * gn + i + 1]; q < e; q++) {
    const k = list[q]; if (chains[C[k]].c > cls) continue;
    const ax = X[k], az = Z[k], dx = X[k + 1] - ax, dz = Z[k + 1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), ex = x - ax - dx * t, ez = z - az - dz * t, d = ex * ex + ez * ez;
    if (d < best) { best = d; bk = k; bt = t; }
  }
  if (bk < 0) return null;
  const o = _road, dx = X[bk + 1] - X[bk], dz = Z[bk + 1] - Z[bk]; o.k = bk; o.t = bt; o.d = Math.sqrt(best); o.hw = lerp(W[bk], W[bk + 1], bt); o.y = lerp(ROADS.Y[bk], ROADS.Y[bk + 1], bt); o.x = X[bk] + dx * bt; o.z = Z[bk] + dz * bt; o.c = chains[C[bk]].c;
  o.side = (x - o.x) * dz - (z - o.z) * dx > 0 ? 1 : -1; return o;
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

// ---------------------------------------------------------------------------
// The real land inside the detailed square (NEAR): map data, heights, ground colours and the drawn surface
// ---------------------------------------------------------------------------
// Heights come from the 20 m land model (near_dem), refined to an 8 m lattice of 601 x 601 points: roads get a level bed,
// houses a level plot, the shore runs into the sea where the water map says, lakes lie in their hollows and streams have a
// channel (8 m cells along a stream are split into 2 m ones). landY(x, z) is the height of that surface. The school site
// and the road in front keep their designed levels (30-world.js) and run out into the land over 80 m.
const LAND = { N: 601, D: 8, X0: NEAR.cx - NEAR.h, X1: NEAR.cx + NEAR.h, Z0: NEAR.cz - NEAR.h, Z1: NEAR.cz + NEAR.h, h: null, bed: null, fine: null, fh: null, fs: null, nf: 0 };
const NEAR_FLATTEN = []; // level plots asked for by other files: { poly: [[x, z], ...], y: height or null (the land's own mean level), blend: metres }
let NV = null;           // the decoded map data (near_vec.json), points as [x, z] in metres
const vecPts = (p) => { const o = []; let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; o.push([x / 10, z / 10]); } return o; };
const seaAt = (x, z) => SEA_Y - GEO.drop(x, z);

// Loaded and worked out before anything is built: every other part asks for heights
async function loadNear() {
  const [dem, water, vec, tint] = await Promise.all([loadGrid('near_dem'), loadGrid('near_water'), worldBlob('near_vec', true), worldImage('near_tint')]); // near_vec stays in the page: the travel list reads its place names later
  const v = vec ? JSON.parse(new TextDecoder().decode(vec)) : {}, list = (k) => v[k] || [];
  NV = {
    roads: list('roads').map((r) => ({ ...r, p: vecPts(r.p) })), paths: list('paths').map((r) => ({ ...r, p: vecPts(r.p) })),
    builds: list('buildings').map((b) => ({ ...b, p: vecPts(b.p) })), school: new Set(list('school')), walls: list('walls').map((w) => ({ o: w.o, p: vecPts(w.p) })),
    streams: list('streams').map((s) => ({ ...s, p: vecPts(s.p) })), lakes: list('lakes').map((l) => ({ ...l, p: vecPts(l.p) })), coast: list('coast').map((c) => ({ ...c, p: vecPts(c.p) })),
    landuse: list('landuse').map((l) => ({ ...l, p: vecPts(l.p) })), parking: list('parking').map((l) => vecPts(l.p)), lines: list('lines').map((l) => ({ k: l.k, p: vecPts(l.p) })),
    trees: list('trees'), gates: list('gates'), poles: list('poles'), places: list('places'),
  };
  NV.builds.forEach((b, i) => { if (NV.school.has(i)) return; const X = b.p.map((q) => q[0]), Z = b.p.map((q) => q[1]), f = [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; if (f[1] > -150 && f[0] < 260 && f[3] > -230 && f[2] < 160) HOUSE_FOOT.push(f); }); // no tree of the grounds stands in a neighbour's house
  const px = tintPixels(tint);
  buildLand(dem, water, px);
  paintLand(water, px);
  buildLandMaterial();
}
// the ground colours of the satellite picture, 8 m per pixel, row 0 = north edge (z max), column 0 = x min
function tintPixels(img) {
  const n = 600, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#4f6039'; g.fillRect(0, 0, n, n);
  if (img) { g.drawImage(img, 0, 0, n, n); img.close(); }
  return g.getImageData(0, 0, n, n);
}

// ---- heights ---------------------------------------------------------------
function buildLand(dem, water, px) {
  const { N, D, X0, Z0 } = LAND, n2 = N * N, h = LAND.h = new Float32Array(n2);
  if (dem) { // cubic B-spline through the 20 m grid, one direction at a time: no terraces, no kinks along its lines
    const line = (o0, d, m) => { const I = new Int32Array(N), W = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const f = clamp((o0 + D * i) / d, 1, m - 2.001), k = Math.floor(f), t = f - k, u = 1 - t; I[i] = k - 1; W[i * 4] = u * u * u / 6; W[i * 4 + 1] = (3 * t * t * t - 6 * t * t + 4) / 6; W[i * 4 + 2] = (3 * u * u * u - 6 * u * u + 4) / 6; W[i * 4 + 3] = t * t * t / 6; } return [I, W]; };
    const [ix, wx] = line(X0 - dem.x0, dem.dx, dem.nx), [iz, wz] = line(Z0 - dem.z0, dem.dz, dem.nz), T = new Float32Array(N * dem.nz), v = dem.v;
    for (let r = 0; r < dem.nz; r++) for (let i = 0, q = r * dem.nx; i < N; i++) { const k = q + ix[i], w = i * 4; T[r * N + i] = v[k] * wx[w] + v[k + 1] * wx[w + 1] + v[k + 2] * wx[w + 2] + v[k + 3] * wx[w + 3]; }
    for (let j = 0; j < N; j++) { const a = iz[j] * N, w = j * 4, w0 = wz[w], w1 = wz[w + 1], w2 = wz[w + 2], w3 = wz[w + 3]; for (let i = 0; i < N; i++) h[j * N + i] = T[a + i] * w0 + T[a + N + i] * w1 + T[a + 2 * N + i] * w2 + T[a + 3 * N + i] * w3; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] -= GEO.drop(X0 + i * D, Z0 + j * D);
  }
  // roads follow a smoothed copy of the land
  const bed = LAND.bed = new Float32Array(h), tmp = new Float32Array(n2);
  for (let pass = 0; pass < 3; pass++) { boxBlur(bed, tmp, N, 1); boxBlur(tmp, bed, N, N); }
  prepRoads();
  // small unevenness, stronger in the bog than in the fields
  const R = mulberry32(77), A = Float32Array.from({ length: 160 * 160 }, () => R() * 2 - 1), sm = [0, 0.15625, 0.5, 0.84375], P = px.data;
  const bogAt = (i, j) => { const k = ((599 - Math.min(j, 599)) * 600 + Math.min(i, 599)) * 4, r = P[k], g = P[k + 1]; return clamp(((r - g) / (r + g + 1) + 0.07) * 8, 0, 1); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = i >> 2, b = j >> 2, u = sm[i & 3], v = sm[j & 3], k = b * 160 + a, c = (b >> 1) * 160 + (a >> 1), u2 = ((i & 7) + 0.5) / 8, v2 = ((j & 7) + 0.5) / 8;
    const n1 = (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + 160] * (1 - u) + A[k + 161] * u) * v, n3 = (A[c] * (1 - u2) + A[c + 1] * u2) * (1 - v2) + (A[c + 160] * (1 - u2) + A[c + 161] * u2) * v2;
    h[j * N + i] += (n1 * 0.6 + n3 * 0.5) * (0.1 + 0.55 * bogAt(i, j));
  }
  // beds for the roads: level across, blending into the land on both sides
  const W = new Float32Array(n2), Y = new Float32Array(n2), K = new Float32Array(n2);
  const { X: RX, Z: RZ, Y: RY, W: RW, C: RC, n: rn } = ROADS;
  for (let s = 0; s < rn - 1; s++) {
    if (RC[s] !== RC[s + 1]) continue;
    const ax = RX[s], az = RZ[s], bx = RX[s + 1], bz = RZ[s + 1], hw = RW[s], full = hw + 4.5, reach = full + (hw > 3.5 ? 18 : 9), dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1e-6;
    const i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - reach - X0) / D)), i1 = Math.min(N - 1, Math.floor((Math.max(ax, bx) + reach - X0) / D)), j0 = Math.max(0, Math.ceil((Math.min(az, bz) - reach - Z0) / D)), j1 = Math.min(N - 1, Math.floor((Math.max(az, bz) + reach - Z0) / D));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = X0 + i * D - ax, z = Z0 + j * D - az, t = clamp((x * dx + z * dz) / l2, 0, 1), ex = x - dx * t, ez = z - dz * t, d2 = ex * ex + ez * ez;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2), f = d <= full ? 1 : 1 - (d - full) / (reach - full), kk = f * f * (3 - 2 * f), w = (kk * kk) / (0.5 + d2), q = j * N + i;
      W[q] += w; Y[q] += w * (RY[s] + (RY[s + 1] - RY[s]) * t - ROAD_LIFT); if (kk > K[q]) K[q] = kk;
    }
  }
  for (let q = 0; q < n2; q++) if (W[q] > 0) h[q] += (Y[q] / W[q] - h[q]) * K[q];
  // level plots: under every house, and where other files ask for one
  const plot = (poly, y, full, blend, strength) => {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const r = full + blend, i0 = Math.max(0, Math.ceil((x0 - r - X0) / D)), i1 = Math.min(N - 1, Math.floor((x1 + r - X0) / D)), j0 = Math.max(0, Math.ceil((z0 - r - Z0) / D)), j1 = Math.min(N - 1, Math.floor((z1 + r - Z0) / D));
    if (y === null) { y = 0; for (const [x, z] of poly) y += latticeY(x, z); y /= poly.length; }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = X0 + i * D, z = Z0 + j * D, d = inPoly(x, z, poly) ? 0 : ringDist(x, z, poly); if (d >= r) continue;
      const q = j * N + i; h[q] += (y - h[q]) * strength * (1 - smoothstep(full, r, d)) * (1 - K[q]);
    }
  };
  for (const [i, b] of NV.builds.entries()) if (!NV.school.has(i)) plot(b.p, null, 3, 11, 0.9);
  for (const p of NV.parking) if (!inPoly(p[0][0], p[0][1], SCHOOL_PLOT)) plot(p, null, 3, 11, 1);
  for (const f of NEAR_FLATTEN) plot(f.poly, f.y ?? null, 1, f.blend ?? 15, 1);
  // into the school's own levels
  for (let j = Math.floor((SITE_RECT[2] - SITE_BLEND - Z0) / D); j <= Math.ceil((SITE_RECT[3] + SITE_BLEND - Z0) / D); j++) for (let i = Math.floor((SITE_RECT[0] - SITE_BLEND - X0) / D); i <= Math.ceil((SITE_RECT[1] + SITE_BLEND - X0) / D); i++) {
    const x = X0 + i * D, z = Z0 + j * D, q = j * N + i, k = siteMaskF(x, z); if (k <= 0) continue;
    h[q] += (siteHeightF(x, z) - h[q]) * k; if (W[q] > 0) h[q] += (Y[q] / W[q] - h[q]) * K[q] * (1 - k * k); // the roads there have the blended height already
  }
  // the shore: the land meets the sea where the water map says, the sea bed falls away from there
  if (water) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = j * N + i; if (h[q] > SEA_Y + 7) continue;
    const x = X0 + i * D, z = Z0 + j * D, d = water.at(x, z), s = seaAt(x, z);
    if (d < 0) { if (h[q] < s + 1.2) h[q] = s + (d > -15 ? d * 0.07 : -1.05 - (-15 - d) * 0.055); }
    else if (d < 30) h[q] = Math.max(s + 0.1 + d * 0.05, lerp(s + 0.1 + d * 0.08, h[q], smoothstep(1, 22, d)));
    else h[q] = Math.max(h[q], s + 1.2);
  }
  // lakes: a level surface, a bed below it, the rim just above it
  for (const L of NV.lakes) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of L.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const i0 = Math.max(0, Math.ceil((x0 - 16 - X0) / D)), i1 = Math.min(N - 1, Math.floor((x1 + 16 - X0) / D)), j0 = Math.max(0, Math.ceil((z0 - 16 - Z0) / D)), j1 = Math.min(N - 1, Math.floor((z1 + 16 - Z0) / D)), lv = [], near = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + i * D, z = Z0 + j * D, ins = inPoly(x, z, L.p), d = ringDist(x, z, L.p); if (ins) lv.push(h[j * N + i]); if (ins || d < 16) near.push([j * N + i, ins ? -d : d]); }
    if (!lv.length) { L.y = null; continue; }
    lv.sort((a, b) => a - b); L.y = lv[lv.length >> 2];
    for (const [q, d] of near) h[q] = d < 0 ? L.y - Math.min(0.15 - d * 0.12, 1.8) : Math.max(L.y + 0.12 + d * 0.03, lerp(L.y + 0.12 + d * 0.03, h[q], smoothstep(2, 16, d)));
  }
  prepStreams();
}
function boxBlur(src, dst, N, step) { // running mean over 7 points along one direction, r = 3, edges clamped
  const other = step === 1 ? N : 1;
  for (let a = 0; a < N; a++) {
    const o = a * other; let s = src[o] * 4 + src[o + step] + src[o + 2 * step] + src[o + 3 * step];
    for (let i = 0; i < N; i++) { dst[o + i * step] = s / 7; s += src[o + Math.min(i + 4, N - 1) * step] - src[o + Math.max(i - 3, 0) * step]; }
  }
}
function ringDist(x, z, poly) { // distance to the outline of a polygon
  let b = 1e18;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const ax = poly[j][0], az = poly[j][1], dx = poly[i][0] - ax, dz = poly[i][1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), ex = x - ax - dx * t, ez = z - az - dz * t, d = ex * ex + ez * ez; if (d < b) b = d; }
  return Math.sqrt(b);
}
// a lattice field at any point: cells are split along the b-c diagonal, exactly as they are drawn
function fieldAt(f, x, z) {
  const N = LAND.N, fx = Math.min(Math.max((x - LAND.X0) / 8, 0), N - 1.0001), fz = Math.min(Math.max((z - LAND.Z0) / 8, 0), N - 1.0001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i;
  const a = f[k], b = f[k + 1], c = f[k + N], d = f[k + N + 1];
  return u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
}
const latticeY = (x, z) => fieldAt(LAND.h, x, z);
function landY(x, z) {
  const c = fineCell(x, z);
  if (c < 0) return latticeY(x, z);
  const o = fineHeights(c), fx = (x - LAND.X0) / 2, fz = (z - LAND.Z0) / 2, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = o + (j & 3) * 5 + (i & 3), f = LAND.fh;
  const a = f[k], b = f[k + 1], cc = f[k + 5], d = f[k + 6];
  return u + v <= 1 ? a + u * (b - a) + v * (cc - a) : d + (1 - u) * (cc - d) + (1 - v) * (b - d);
}

// ---- streams ---------------------------------------------------------------
// Every stream is a list of points with the half width of its channel (banks), its depth and the half width of its bed. The
// Aille keeps the shape it has on the school's plans where it passes the site.
const STREAMS = [];
function prepStreams() {
  const near = (p) => p[0] > 100 && p[0] < 170 && p[1] > -140 && p[1] < 70;
  for (const s of NV.streams) {
    const big = s.w > 2;
    let p = s.p;
    if (p.some(near)) { // the mapped line and the plans differ by a few metres: keep the plans' line on the site and join the ends
      const a = p.findIndex(near), b = p.length - 1 - [...p].reverse().findIndex(near);
      p = [...p.slice(0, a), [130, 62], ...STREAM, [139, -138], ...p.slice(b + 1)].filter((q, i, l) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 1);
    }
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), n = Math.max(1, Math.round(l / 5)); for (let k = 0; k < n; k++) pts.push([lerp(p[i][0], p[i + 1][0], k / n), lerp(p[i][1], p[i + 1][1], k / n)]); }
    pts.push(p[p.length - 1]);
    STREAMS.push({ w: s.w, n: s.n, big, pts });
  }
  const { N, X0, Z0 } = LAND, C = N - 1, fine = LAND.fine = new Int32Array(C * C).fill(-1), segs = [];
  STREAMS.forEach((S, si) => {
    for (let k = 0; k < S.pts.length - 1; k++) {
      const [ax, az] = S.pts[k], [bx, bz] = S.pts[k + 1], r = channel(S, (ax + bx) / 2, (az + bz) / 2)[0] + 5.7;
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - r - X0) / 8)), i1 = Math.min(C - 1, Math.floor((Math.max(ax, bx) + r - X0) / 8)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - r - Z0) / 8)), j1 = Math.min(C - 1, Math.floor((Math.max(az, bz) + r - Z0) / 8));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = X0 + i * 8 + 4, z = Z0 + j * 8 + 4, dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1);
        if (Math.hypot(x - ax - dx * t, z - az - dz * t) > r) continue;
        const q = j * C + i; if (fine[q] < 0) { fine[q] = LAND.nf++; segs.push([]); }
        segs[fine[q]].push(si, k);
      }
    }
  });
  LAND.fs = segs; LAND.fh = new Float32Array(LAND.nf * 25).fill(NaN);
  LAND.fc = new Int32Array(LAND.nf); for (let q = 0; q < C * C; q++) if (fine[q] >= 0) LAND.fc[fine[q]] = q;
  findCrossings();
}
function channel(S, x, z) { // [half width at the top of the banks, depth, half width of the bed]
  if (!S.big && x > 95 && x < 170 && z > -170 && z < 130) { const k = 1 - Math.max(smoothstep(44, 105, z), smoothstep(-126, -165, z)); return [lerp(2.9, 9 - 2.5 * smoothstep(-20, -6, z), k), lerp(0.65, 1.1, k), lerp(0.5, 1.2, k)]; }
  return S.big ? [5.4, 1.0, 1.7] : [2.9, 0.65, 0.5];
}
function fineCell(x, z) { // number of the split cell at a point, -1 where the lattice is not split
  if (!LAND.fine) return -1;
  const i = Math.floor((x - LAND.X0) / 8), j = Math.floor((z - LAND.Z0) / 8);
  return i < 0 || j < 0 || i > LAND.N - 2 || j > LAND.N - 2 ? -1 : LAND.fine[j * (LAND.N - 1) + i];
}
function fineHeights(c) { // offset of the 5 x 5 heights of a split cell, worked out the first time they are needed
  const o = c * 25, f = LAND.fh; if (f[o] === f[o]) return o;
  const q = LAND.fc[c], C = LAND.N - 1, x0 = LAND.X0 + (q % C) * 8, z0 = LAND.Z0 + Math.floor(q / C) * 8, S = LAND.fs[c], road = roadNear(x0 + 4, z0 + 4, 18);
  for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) {
    const x = x0 + a * 2, z = z0 + b * 2; let dig = 0;
    for (let k = 0; k < S.length; k += 2) {
      const st = STREAMS[S[k]], [ax, az] = st.pts[S[k + 1]], [bx, bz] = st.pts[S[k + 1] + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      const [w, dp, bw] = channel(st, x, z); if (d < w) dig = Math.max(dig, dp * (1 - smoothstep(bw, w, d)));
    }
    if (dig && Math.abs(z - 24.4) <= 4.7 && x > SITE_RECT[0] && x < SITE_RECT[1]) dig = 0; // the culvert in front of the school
    else if (dig && road && !crossingAt(x, z)) { const r = roadNear(x, z, 12); if (r && !(z > SITE_RECT[2] && z < SITE_RECT[3] && x < SITE_RECT[1] && x > SITE_RECT[0])) dig *= smoothstep(r.hw + 1.0, r.hw + 2.6, r.d); }
    f[o + b * 5 + a] = latticeY(x, z) - dig;
  }
  return o;
}
function fineCellMesh(pos, idx, x0, x1, z0, z1) { // the 2 m triangles of a split cell, for the school's own grid
  const o = fineHeights(fineCell(x0 + 4, z0 + 4)), v = pos.length / 3;
  for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) pos.push(x0 + a * 2, LAND.fh[o + b * 5 + a], z0 + b * 2);
  for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const k = v + b * 5 + a; idx.push(k, k + 5, k + 1, k + 1, k + 5, k + 6); }
}

// ---- ground colours ----------------------------------------------------------
const LAWN = [103, 141, 70]; // the school's lawns (same as the grass texture)
function paintLand(water, px) {
  const S = IS_TOUCH ? 1024 : 2048, k = S / (NEAR.h * 2), [c, g] = mkCanvas(S, S), X = (x) => (x - LAND.X0) * k, Z = (z) => (LAND.Z1 - z) * k, D = px.data, n = 600;
  // satellite colours brought to the light of the model
  const lut = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) lut[i] = 255 * 0.935 * Math.pow(i / 255, 0.7265);
  const grade = (r, gg, b) => { r = lut[r]; gg = lut[gg]; b = lut[b]; const l = 0.3 * r + 0.59 * gg + 0.11 * b; return [l + (r - l) * 1.18 + 4, l + (gg - l) * 1.18, l + (b - l) * 1.18 - 3]; };
  const [m, mg] = mkCanvas(n, n), im = mg.createImageData(n, n), O = im.data, R = mulberry32(9);
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q += 4) {
    let col = grade(D[q], D[q + 1], D[q + 2]);
    const z = LAND.Z1 - (j + 0.5) * 8;
    if (water && z < -350) { // rock and shingle along the shore, weed below the tide line, the sea bed
      const d = water.at(LAND.X0 + (i + 0.5) * 8, z), y = LAND.h[(599 - j) * LAND.N + i];
      if (d < 26 && y < SEA_Y + 5) { const t = R() * 22 - 11, rock = [142 + t, 136 + t, 122 + t], weed = [92 + t, 84 + t, 56 + t], k1 = 1 - smoothstep(8, 26, d); col = d > 0 ? col.map((v, a) => lerp(v, rock[a], k1)) : rock.map((v, a) => lerp(v, weed[a], smoothstep(0, -9, d))); if (d < -14) col = [70, 82, 74]; }
    }
    O[q] = col[0]; O[q + 1] = col[1]; O[q + 2] = col[2]; O[q + 3] = 255;
  }
  mg.putImageData(im, 0, 0); LAND.tint = O;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, S, S);
  const ring = (p) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); };
  const path = (p) => { g.beginPath(); p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); };
  for (const l of NV.coast) if (l.k === 'beach' || l.k === 'sand') { ring(l.p); g.fillStyle = 'rgba(205,190,152,0.9)'; g.fill(); }
  const LU = { pitch: '#6b9b48', grass: 'rgba(104,140,68,0.45)', wood: 'rgba(66,88,44,0.7)', scrub: 'rgba(96,104,58,0.6)', graveyard: '#8d9a76', sand: '#cdbe98' };
  for (const l of NV.landuse) if (LU[l.k]) { ring(l.p); g.fillStyle = LU[l.k]; g.fill(); }
  fieldTints(g, k, D, grade);
  // the school grounds
  ring([[-34, 20], [-21.5, -8.5], [-9.5, -42.6], [-6, -54], [-3.5, -70], [1.5, -106], [119, -106], ...STREAM.filter((p) => p[1] > -105 && p[1] < 20).reverse()]); g.fillStyle = `rgb(${LAWN})`; g.fill();
  ring([...BANK_ROWS.map((r) => [r[11][0], r[11][2]]), ...BANK_ROWS.map((r) => [r[4][0], r[4][2]]).reverse()]); g.fillStyle = 'rgba(92,110,52,0.5)'; g.fill(); // the bank of the stream is not mown
  // roads and tracks a little narrower than they are: the road surfaces themselves are laid on top near the viewer
  g.lineCap = g.lineJoin = 'round';
  for (const [cls, col, less] of [[4, 'rgba(142,131,108,0.8)', 0.9], [3, 'rgba(140,136,126,0.85)', 0.8], [2, '#77776f', 0.6], [1, '#6c6e6c', 0.7], [0, '#5e6163', 1.2]]) {
    g.strokeStyle = col;
    for (const r of ROADS.chains) if (r.c === cls) { g.lineWidth = Math.max(r.w - less, 1.6) * k; g.beginPath(); for (let i = r.o; i < r.o + r.n; i++) (i === r.o ? g.moveTo(X(ROADS.X[i]), Z(ROADS.Z[i])) : g.lineTo(X(ROADS.X[i]), Z(ROADS.Z[i]))); g.stroke(); }
  }
  // stone walls as fine lines, with a little shade on their north side
  for (const [dz, col] of [[0.9, 'rgba(38,46,26,0.30)'], [0, 'rgba(150,148,138,0.62)']]) { g.strokeStyle = col; g.lineWidth = 1.0 * k + 0.25; g.beginPath(); for (const w of NV.walls) w.p.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z + dz)) : g.moveTo(X(x), Z(z + dz)))); g.stroke(); }
  for (const s of STREAMS) { g.strokeStyle = 'rgba(58,66,44,0.55)'; g.lineWidth = (s.big ? 5 : 2.6) * k; path(s.pts); g.stroke(); }
  TEX.land = toTex(c, { repeat: false }); TEX.land.name = 'land';
  LAND.canvas = c;
}
// the far land's colours are known a little later: the outer 420 m of this map run over into them
function onFarTint() {
  if (!LAND.canvas) return; const n = 600, [m, mg] = mkCanvas(n, n), im = mg.createImageData(n, n), O = im.data, c = [0, 0, 0];
  for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q += 4) { const e = Math.min(i, j, n - 1 - i, n - 1 - j) * 8; if (e > 420) continue; if (!farTint(LAND.X0 + (i + 0.5) * 8, LAND.Z1 - (j + 0.5) * 8, c)) return; O[q] = c[0] * 255; O[q + 1] = c[1] * 255; O[q + 2] = c[2] * 255; O[q + 3] = 255 * (1 - smoothstep(20, 420, e)); }
  mg.putImageData(im, 0, 0); const g = LAND.canvas.getContext('2d'); g.drawImage(m, 0, 0, LAND.canvas.width, LAND.canvas.height); TEX.land.needsUpdate = true;
}
// each field between its walls and roads gets its own shade: found by flooding the gaps between the lines on a 4 m raster
function fieldTints(g, k, D, grade) {
  const x0 = -1100, z1 = 760, c = 4, w = 590, h = 390, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const q = cv.getContext('2d', { willReadFrequently: true }), draw = (p) => p.forEach(([x, z], i) => (i ? q.lineTo((x - x0) / c, (z1 - z) / c) : q.moveTo((x - x0) / c, (z1 - z) / c)));
  q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.strokeStyle = '#000'; q.lineCap = 'round'; q.lineWidth = 2.1; q.beginPath();
  for (const l of NV.walls) draw(l.p); for (const l of NV.roads) draw(l.p); for (const l of NV.streams) draw(l.p); q.stroke();
  const img = q.getImageData(0, 0, w, h), P = img.data, lab = new Int32Array(w * h), st = new Int32Array(w * h), R = mulberry32(31), cols = [null];
  for (let s = 0; s < w * h; s++) {
    if (lab[s] || P[s * 4] < 128) continue;
    const id = cols.length; let n = 1, a = 0, sr = 0, sg = 0, sb = 0, edge = false; st[0] = s; lab[s] = id;
    while (a < n) {
      const v = st[a++], i = v % w, j = (v - i) / w, t = (clamp(Math.floor((LAND.Z1 - (z1 - j * c)) / 8), 0, 599) * 600 + clamp(Math.floor((x0 + i * c - LAND.X0) / 8), 0, 599)) * 4; sr += D[t]; sg += D[t + 1]; sb += D[t + 2];
      if (i === 0 || j === 0 || i === w - 1 || j === h - 1) { edge = true; continue; }
      for (const u of [v - 1, v + 1, v - w, v + w]) if (!lab[u] && P[u * 4] >= 128) { lab[u] = id; st[n++] = u; }
    }
    const area = n * c * c;
    if (edge || area > 60000 || area < 150) { cols.push(null); continue; }
    const col = grade(Math.round(sr / n), Math.round(sg / n), Math.round(sb / n)), u = R(), f = 0.9 + R() * 0.24;
    // some fields lately cut or grazed (brighter), some full of rushes (browner), most in between
    const aim = u < 0.22 ? [122, 148, 80] : u < 0.45 ? [112, 116, 70] : u < 0.55 ? [130, 134, 84] : [98, 126, 66];
    cols.push(col.map((v, i) => clamp(lerp(v, aim[i], 0.5) * f, 0, 255)));
  }
  for (let pass = 0; pass < 3; pass++) { const src = lab.slice(); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const v = j * w + i; if (!src[v]) lab[v] = src[v - 1] || src[v + 1] || src[v - w] || src[v + w]; } } // over the lines themselves
  for (let v = 0; v < w * h; v++) { const cc = cols[lab[v]], o = v * 4; if (cc) { P[o] = cc[0]; P[o + 1] = cc[1]; P[o + 2] = cc[2]; P[o + 3] = 205; } else P[o + 3] = 0; }
  for (let v = 0; v < w * h; v++) if (!P[v * 4 + 3]) { const o = v * 4; for (const u of [v - 1, v + 1, v - w, v + w]) if (u >= 0 && u < w * h && P[u * 4 + 3]) { P[o] = P[u * 4]; P[o + 1] = P[u * 4 + 1]; P[o + 2] = P[u * 4 + 2]; break; } } // no dark fringe
  q.putImageData(img, 0, 0);
  g.drawImage(cv, (x0 - c / 2 - LAND.X0) * k, (LAND.Z1 - z1 - c / 2) * k, w * c * k, h * c * k);
}
// three kinds of fine ground, one per colour channel: grass, heather and rushes, stones
function texGroundDetail() {
  const R = mulberry32(101), S = 512, out = mkCanvas(S, S)[1], im = out.createImageData(S, S), layer = (fn, ch) => {
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S);
    const at = (px, py, r, f) => { for (const ox of px < r ? [0, S] : px > S - r ? [0, -S] : [0]) for (const oy of py < r ? [0, S] : py > S - r ? [0, -S] : [0]) f(px + ox, py + oy); }; // wrapped round the edges
    fn(x, at); const d = x.getImageData(0, 0, S, S).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; s = 128 - s / (S * S); for (let i = 0; i < d.length; i += 4) im.data[i + ch] = d[i] + s;
  };
  const grey = (v, a) => `rgba(${v},${v},${v},${a})`;
  const blot = (x, at, n, r0, r1, a) => { for (let i = 0; i < n; i++) { const r = r0 + R() * r1, v = R() < 0.5 ? 40 : 220; at(R() * S, R() * S, r, (px, py) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, grey(v, a)); g.addColorStop(1, grey(v, 0)); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); }); } };
  const blades = (x, at, n, l0, l1, w) => { for (let i = 0; i < n; i++) { const a = R() * 7, l = l0 + R() * l1, v = Math.floor(50 + R() * 175); x.strokeStyle = grey(v, 0.55); x.lineWidth = w * (0.6 + R()); at(R() * S, R() * S, l, (px, py) => { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * 0.6, py + Math.sin(a) * l * 0.6, px + Math.cos(a + 0.5) * l, py + Math.sin(a + 0.5) * l); x.stroke(); }); } };
  layer((x, at) => { blot(x, at, 90, 14, 46, 0.2); blades(x, at, 5600, 3, 7, 1.4); }, 0);
  layer((x, at) => { blot(x, at, 700, 5, 14, 0.4); blades(x, at, 2600, 3, 6, 2); }, 1);
  layer((x, at) => { blot(x, at, 60, 12, 40, 0.2); for (let i = 0; i < 1500; i++) { const r = 2 + R() * R() * 15, v = Math.floor(95 + R() * 110), a = R() * 3; at(R() * S, R() * S, r + 2, (px, py) => { x.fillStyle = grey(30, 0.5); x.beginPath(); x.ellipse(px + 1.4, py + 1.8, r, r * 0.75, a, 0, 7); x.fill(); x.fillStyle = grey(v, 0.95); x.beginPath(); x.ellipse(px, py, r, r * 0.72, a, 0, 7); x.fill(); }); } }, 2);
  for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
  out.putImageData(im, 0, 0);
  return toTex(out.canvas, { srgb: false });
}
function buildLandMaterial() {
  TEX.ground = texGroundDetail();
  const m = MAT.terrain = new THREE.MeshLambertMaterial({ color: 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  const u = { uLand: { value: TEX.land }, uDet: { value: TEX.ground }, uLandR: { value: new THREE.Vector3(LAND.X0, LAND.Z0, 1 / (NEAR.h * 2)) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLand, uDet; uniform vec3 uLandR; varying vec2 vGround;').replace('#include <map_fragment>', `
      { // colour of the place from the land map, structure from four scales of the detail texture (which average out to 1)
        vec3 base = texture2D( uLand, ( vGround - uLandR.xy ) * uLandR.z ).rgb;
        float lum = dot( base, vec3( 0.3, 0.59, 0.11 ) ) + 0.001;
        float heath = smoothstep( -0.12, 0.22, ( base.r - base.g ) / lum );
        float stone = 1.0 - smoothstep( 0.28, 0.62, ( max( base.r, base.g ) - base.b ) / lum );
        vec2 q = vec2( 0.8 * vGround.x + 0.6 * vGround.y, 0.8 * vGround.y - 0.6 * vGround.x );
        vec3 a = texture2D( uDet, vGround * 0.29 ).rgb, b = texture2D( uDet, q * 0.071 ).rgb, c = texture2D( uDet, vGround.yx * 0.0113 + 0.37 ).rgb, d = texture2D( uDet, q.yx * 0.0029 + 0.11 ).rgb;
        float f = mix( mix( a.r, a.g, heath ), a.b, stone ), m = mix( mix( b.r, b.g, heath ), b.b, stone );
        diffuseColor.rgb = base * max( 0.15, 1.0 + ( f - 0.5 ) * 1.3 + ( m - 0.5 ) * 0.8 + ( mix( c.r, c.g, heath ) - 0.5 ) * 0.9 + ( mix( d.r, d.g, 0.3 + 0.7 * heath ) - 0.5 ) * ( 0.5 + 0.5 * heath ) );
        diffuseColor.rgb *= 1.0 + vec3( 0.3, 0.1, -0.1 ) * ( b.g - 0.5 + d.r - 0.5 ) * ( 1.0 - stone ); // drier and greener patches
      }`);
  };
  m.customProgramCacheKey = () => 'land';
}

// ---- the drawn surface ---------------------------------------------------------
// One mesh for the whole square, made of 40 x 40 blocks of 120 m. A block is drawn with steps of 8 m near the viewer, 24 m
// further out and along the shore, 40 m beyond; only the index changes when the viewer moves on. Where two blocks with
// different steps meet, both use the edge points of one of them, so there are no gaps. The school's own ground (SITE_GRID,
// four blocks) is a separate, finer mesh.
const BLOCKS = 40, STEPS = [1, 3, 5];
const LANDMESH = { mesh: null, lvl: new Uint8Array(BLOCKS * BLOCKS).fill(9), idx: null, shore: new Uint8Array(BLOCKS * BLOCKS), done: null, tris: 0, ball: [], parts: null };
const siteBlock = (bi, bj) => { const x = LAND.X0 + bi * 120, z = LAND.Z0 + bj * 120; return x >= SITE_GRID[0] && x < SITE_GRID[1] && z >= SITE_GRID[2] && z < SITE_GRID[3]; };
function buildLandMesh() {
  const { N, D, X0, Z0, h, nf } = LAND, nv = N * N + nf * 25 + 4 * 121 * 2, pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
    pos[k * 3] = X0 + i * D; pos[k * 3 + 1] = h[k]; pos[k * 3 + 2] = Z0 + j * D;
    const gx = (h[i ? k - 1 : k] - h[i < N - 1 ? k + 1 : k]) / 16, gz = (h[j ? k - N : k] - h[j < N - 1 ? k + N : k]) / 16, l = 127 / Math.sqrt(1 + gx * gx + gz * gz);
    nor[k * 4] = gx * l; nor[k * 4 + 1] = l; nor[k * 4 + 2] = gz * l;
  }
  // a curtain 40 m deep round the edge of the square, in case the far land does not quite meet it
  let s = N * N + nf * 25; LANDMESH.skirt = [];
  for (const [fi, fj, nx, nz] of [[(t) => t * 5, () => 0, 0, -1], [(t) => 600 - t * 5, () => 600, 0, 1], [() => 0, (t) => 600 - t * 5, -1, 0], [() => 600, (t) => t * 5, 1, 0]]) for (let t = 0; t <= 120; t++, s += 2) {
    const k = fj(t) * N + fi(t);
    for (const e of [0, 1]) { pos.set([pos[k * 3], h[k] - e * 40, pos[k * 3 + 2]], (s + e) * 3); nor.set([nx * 127, 0, nz * 127, 0], (s + e) * 4); }
    if (t % 10 === 0 && t < 120) LANDMESH.skirt.push({ sk: [], s: new THREE.Sphere(V3(pos[s * 3] + nz * nz * 100 * (fi(5) > fi(0) ? 1 : -1), h[k] - 20, pos[s * 3 + 2] + nx * nx * 100 * (fj(5) > fj(0) ? 1 : -1)), 330) });
    if (t < 120) LANDMESH.skirt[LANDMESH.skirt.length - 1].sk.push(s, s + 2, s + 1, s + 1, s + 2, s + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  LANDMESH.idx = new Uint32Array(900000);
  g.setIndex(new THREE.BufferAttribute(LANDMESH.idx, 1).setUsage(THREE.DynamicDrawUsage));
  g.boundingSphere = new THREE.Sphere(V3(NEAR.cx, 0, NEAR.cz), NEAR.h * 1.5); g.boundingBox = new THREE.Box3(V3(X0, -70, Z0), V3(LAND.X1, 60, LAND.Z1));
  LANDMESH.done = new Uint8Array(nf);
  for (let bj = 0; bj < BLOCKS; bj++) for (let bi = 0; bi < BLOCKS; bi++) { let a = 1e9, b = -1e9; for (let j = 0; j <= 15; j++) for (let i = 0; i <= 15; i++) { const y = h[(bj * 15 + j) * N + bi * 15 + i]; if (y < a) a = y; if (y > b) b = y; } LANDMESH.ball.push(new THREE.Sphere(V3(X0 + bi * 120 + 60, (a + b) / 2, Z0 + bj * 120 + 60), Math.hypot(85, (b - a) / 2) + 4)); }
  const w = WGRID.near_water;
  if (w) for (let bj = 0; bj < BLOCKS; bj++) for (let bi = 0; bi < BLOCKS; bi++) { let a = false, b = false; for (let j = 0; j <= 120; j += 20) for (let i = 0; i <= 120; i += 20) { if (w.at(X0 + bi * 120 + i, Z0 + bj * 120 + j) > 0) a = true; else b = true; } if (a && b) LANDMESH.shore[bj * BLOCKS + bi] = 1; }
  const m = LANDMESH.mesh = new THREE.Mesh(g, MAT.terrain); m.name = 'Land'; m.receiveShadow = true; m.frustumCulled = false; m.onBeforeRender = (r, s, cam) => { if (LANDMESH.parts) ringRange(g, LANDMESH.parts, LANDMESH.tris * 3, ringSight(cam)); };
  G.terrain.add(m);
}
// which block is drawn with which step, for a viewer at (x, z); near(bi, bj) says which blocks must be exact
function drawLand(x, z, near) {
  const L = LANDMESH, lv = L.lvl, N = LAND.N; let same = true;
  for (let bj = 0, b = 0; bj < BLOCKS; bj++) for (let bi = 0; bi < BLOCKS; bi++, b++) {
    const x0 = LAND.X0 + bi * 120, z0 = LAND.Z0 + bj * 120, d = Math.hypot(Math.max(x0 - x, 0, x - x0 - 120), Math.max(z0 - z, 0, z - z0 - 120));
    const v = near(bi, bj) ? 0 : L.shore[b] || d < (IS_TOUCH ? 380 : 620) ? 1 : 2;
    if (lv[b] !== v) { lv[b] = v; same = false; }
  }
  if (same) return false;
  const I = L.idx, fine = LAND.fine, C = N - 1, base = N * N, geo = L.mesh.geometry; let p = 0, lo = 1e9, hi = -1;
  const stepOf = (bi, bj, own) => (bi < 0 || bj < 0 || bi >= BLOCKS || bj >= BLOCKS ? own : siteBlock(bi, bj) ? 1 : Math.max(own, STEPS[lv[bj * BLOCKS + bi]]));
  // the blocks stand in the index in the order of their direction from the viewer, so that what is in view is one stretch of it (88-ring.js)
  const parts = [], dir = (q) => { q.a = Math.atan2(q.s.center.z - z, q.s.center.x - x); q.in = true; parts.push(q); };
  for (let bj = 0, b = 0; bj < BLOCKS; bj++) for (let bi = 0; bi < BLOCKS; bi++, b++) if (!siteBlock(bi, bj)) dir({ bi, bj, b, s: L.ball[b] });
  L.skirt.forEach(dir); parts.sort((q, r) => q.a - r.a);
  for (const part of parts) {
    part.at = p; part.n = 0; if (part.sk) { I.set(part.sk, p); p += part.n = part.sk.length; continue; }
    const { bi, bj, b } = part, s = STEPS[lv[b]], i0 = bi * 15, j0 = bj * 15, E = [stepOf(bi, bj - 1, s), stepOf(bi, bj + 1, s), stepOf(bi - 1, bj, s), stepOf(bi + 1, bj, s)], plain = E[0] === s && E[1] === s && E[2] === s && E[3] === s;
    const a0 = plain ? 0 : s, a1 = plain ? 15 : 15 - s;
    for (let j = a0; j < a1; j += s) for (let i = a0; i < a1; i += s) {
      const q = (j0 + j) * N + i0 + i;
      if (s === 1) {
        const f = fine[(j0 + j) * C + i0 + i];
        if (f >= 0) { // stream banks
          if (!L.done[f]) { landFine(f); if (f < lo) lo = f; if (f > hi) hi = f; }
          for (let y = 0; y < 4; y++) for (let w = 0; w < 4; w++) { const k = base + f * 25 + y * 5 + w; I[p++] = k; I[p++] = k + 5; I[p++] = k + 1; I[p++] = k + 1; I[p++] = k + 5; I[p++] = k + 6; }
          continue;
        }
      }
      const r = q + s * N; I[p++] = q; I[p++] = r; I[p++] = q + s; I[p++] = q + s; I[p++] = r; I[p++] = r + s;
    }
    if (!plain) for (let side = 0; side < 4; side++) { // a strip from the outermost row of this block's own step to the edge shared with the neighbour
      const e = E[side], O = (a) => (side === 0 ? j0 * N + i0 + a : side === 1 ? (j0 + 15) * N + i0 + a : side === 2 ? (j0 + a) * N + i0 : (j0 + a) * N + i0 + 15), In = (a) => (side === 0 ? (j0 + s) * N + i0 + a : side === 1 ? (j0 + 15 - s) * N + i0 + a : side === 2 ? (j0 + a) * N + i0 + s : (j0 + a) * N + i0 + 15 - s);
      const flip = side === 1 || side === 2; let o = 0, q = s;
      while (o < 15 || q < 15 - s) {
        const out = q >= 15 - s || (o < 15 && o + e <= q + s), A = O(o), B = In(q), T = out ? O(o + e) : In(q + s);
        I[p++] = A; if (flip) { I[p++] = T; I[p++] = B; } else { I[p++] = B; I[p++] = T; }
        if (out) o += e; else q += s;
      }
    }
    part.n = p - part.at;
  }
  L.tris = p / 3; L.parts = p * 2 <= I.length ? parts : null; if (L.parts) I.copyWithin(p, 0, p);     // twice, for a stretch across the seam
  geo.setDrawRange(0, p); geo.userData.ring = p; geo.index.clearUpdateRanges(); geo.index.addUpdateRange(0, L.parts ? p * 2 : p); geo.index.needsUpdate = true;
  if (hi >= 0) for (const [n, k] of [['position', 3], ['normal', 4]]) { const t = geo.attributes[n]; t.clearUpdateRanges(); t.addUpdateRange((base + lo * 25) * k, (hi - lo + 1) * 25 * k); t.needsUpdate = true; }
  return true;
}
function landFine(f) { // vertices of one split cell
  const o = fineHeights(f), q = LAND.fc[f], C = LAND.N - 1, x0 = LAND.X0 + (q % C) * 8, z0 = LAND.Z0 + Math.floor(q / C) * 8, v = LAND.N * LAND.N + f * 25, geo = LANDMESH.mesh.geometry, P = geo.attributes.position.array, Q = geo.attributes.normal.array;
  for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) {
    const k = v + b * 5 + a, x = x0 + a * 2, z = z0 + b * 2, gx = (landY(x - 2, z) - landY(x + 2, z)) / 4, gz = (landY(x, z - 2) - landY(x, z + 2)) / 4, l = 127 / Math.sqrt(1 + gx * gx + gz * gz);
    P[k * 3] = x; P[k * 3 + 1] = LAND.fh[o + b * 5 + a]; P[k * 3 + 2] = z; Q[k * 4] = gx * l; Q[k * 4 + 1] = l; Q[k * 4 + 2] = gz * l;
  }
  LANDMESH.done[f] = 1;
}
function landNormal(x, z, out) { const gx = (landY(x - 2, z) - landY(x + 2, z)) / 4, gz = (landY(x, z - 2) - landY(x, z + 2)) / 4; return out.set(gx, 1, gz).normalize(); }
// height of the surface you see and walk on, anywhere: land, road or water in the square, the far land outside it
function worldY(x, z) {
  if (!inNear(x, z)) { if (typeof farY === 'function') return farY(x, z); const y = demY(x, z); return y === y ? y : seaAt(x, z); }
  if (x >= SITE_RECT[0] && x <= SITE_RECT[1] && z >= SITE_RECT[2] && z <= SITE_RECT[3]) return siteDesignY(x, z);
  let y = landY(x, z); const r = roadY(x, z); if (r !== null && r > y) y = r;
  if (y < SEA_Y + 1) return Math.max(y, seaAt(x, z));
  for (const L of NV.lakes) if (L.y !== null && y < L.y && inPoly(x, z, L.p)) return L.y;
  return y;
}

// ---- water in the lakes and streams (the sea is drawn with the far land) -------------
function buildNearWater() {
  const pos = [], nor = [], uv = [], idx = [], vert = (x, y, z) => { pos.push(x, y, z); nor.push(0, 1, 0); uv.push(x / 5, z / 5); return pos.length / 3 - 1; };
  for (const L of NV.lakes) {
    if (L.y === null) continue;
    // a little larger than the lake, so the water always runs under the bank
    const n = L.p.length, area = L.p.reduce((s, p, i) => s + p[0] * L.p[(i + 1) % n][1] - L.p[(i + 1) % n][0] * p[1], 0), sg = area > 0 ? 1 : -1;
    const ring = L.p.map((p, i) => { const a = L.p[(i + n - 1) % n], b = L.p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [clamp(p[0] + ((b[1] - a[1]) / l) * 7 * sg, LAND.X0, LAND.X1), clamp(p[1] - ((b[0] - a[0]) / l) * 7 * sg, LAND.Z0, LAND.Z1)]; });
    const v0 = pos.length / 3; for (const [x, z] of ring) vert(x, L.y, z);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) { const [p, q, r] = [ring[a], ring[b], ring[c]], up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0; idx.push(v0 + a, v0 + (up ? b : c), v0 + (up ? c : b)); }
  }
  const lake = (x, z) => NV.lakes.some((L) => L.y !== null && inPoly(x, z, L.p));
  for (const st of STREAMS) {
    const P = st.pts, bed = P.map(([x, z]) => latticeY(x, z)), lev = bed.map((_, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(P.length - 1, i + 2); k++) { s += bed[k]; n++; } return s / n; });
    let prev = -1;
    P.forEach(([x, z], i) => {
      const road = roadNear(x, z, 9), site = x > 95 && x < 150 && z < 42 && z > -126; // the stretch on the site has its own water (40-site.js)
      if (!inNear(x, z) || site || (road && road.d < road.hw + 0.7 && !crossingAt(x, z)) || lake(x, z) || bed[i] < SEA_Y + 0.4) { prev = -1; return; }
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, [, dp, bw] = channel(st, x, z), hw = bw * 1.55 + 0.35, y = Math.max(lev[i], bed[i] - 0.1) - dp + (st.big ? 0.4 : dp > 1 ? 0.45 : 0.2);
      const v = vert(x + nx * hw, y, z + nz * hw); vert(x - nx * hw, y, z - nz * hw);
      if (prev >= 0) idx.push(prev, v, prev + 1, prev + 1, v, v + 1);
      prev = v;
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MAT.water); m.name = 'Lakes_And_Streams'; m.receiveShadow = false; G.terrain.add(m);
}

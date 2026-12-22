// ---------------------------------------------------------------------------
// Houses, sheds and other buildings of the detailed square, one for every footprint on the map
// ---------------------------------------------------------------------------
// The footprints are real. Heights, roofs, colours, windows and doors are not on the map: they are chosen, always the same
// way for the same building, from what is usual in the area. HOUSES.list holds one entry per building:
//   { i, kind, look, cx, cz, U: [x, z], rects: [{ u0, u1, v0, v1, roof... }], yf: floor, y0: foot of the walls }
const HOUSES = { list: [], of: null, chunks: [], cell: 24, gn: Math.ceil(NEAR.h * 2 / 24), grid: null };
const HCHUNK = 1200, HCN = 4;                          // the far view is cut into 4 x 4 pieces
const isSkipped = (p) => typeof NEIGHBOUR_SKIP !== 'undefined' && NEIGHBOUR_SKIP.some((q) => inPoly(q[0], q[1], p));

// a footprint as one main rectangle and up to four wings, in axes along its walls
function fitFootprint(p0) {
  const p = p0.filter((q, i) => { const r = p0[(i + p0.length - 1) % p0.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.15; }), n = p.length;
  let c4 = 0, s4 = 0, area = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), t = Math.atan2(dz, dx) * 4; c4 += Math.cos(t) * l; s4 += Math.sin(t) * l; area += a[0] * b[1] - b[0] * a[1]; } area = Math.abs(area) / 2;
  const t = Math.atan2(s4, c4) / 4, cu = Math.cos(t), su = Math.sin(t), L = p.map(([x, z]) => [x * cu + z * su, z * cu - x * su]);
  const lines = (d) => { const v = L.map((q) => q[d]).sort((a, b) => a - b), o = []; let s = v[0], m = 1; for (let i = 1; i <= v.length; i++) { if (i < v.length && v[i] - s / m < 0.8) { s += v[i]; m++; } else { o.push(s / m); s = v[i]; m = 1; } } return o; };
  const A = lines(0), B = lines(1), na = A.length - 1, nb = B.length - 1, on = []; for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) on.push(inPoly((A[i] + A[i + 1]) / 2, (B[j] + B[j + 1]) / 2, L) ? 1 : 0);
  const rects = []; let got = 0;
  for (let q = 0; q < 5; q++) {
    let best = 0, r = null;
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { if (on[j * na + i] !== 1) continue; let lim = nb; for (let e = i; e < na && on[j * na + e] === 1; e++) { let f = j; while (f < lim && on[f * na + e] === 1) f++; lim = f; const w = A[e + 1] - A[i], h = B[lim] - B[j], s = w * h * (Math.min(w, h) < 1.2 ? 0.2 : 1); if (s > best) { best = s; r = [i, e, j, lim - 1]; } } }
    if (!r || (q && best < 3)) break;
    for (let j = r[2]; j <= r[3]; j++) for (let i = r[0]; i <= r[1]; i++) on[j * na + i] = 2;
    const R = { u0: A[r[0]], u1: A[r[1] + 1], v0: B[r[2]], v1: B[r[3] + 1] }; got += (R.u1 - R.u0) * (R.v1 - R.v0); if (Math.min(R.u1 - R.u0, R.v1 - R.v0) > 1) rects.push(R);
  }
  if (!rects.length || got < area * 0.7 || got > area * 1.4) { // not made of right angles: a rectangle of the same size
    const u = L.map((q) => q[0]), v = L.map((q) => q[1]), u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v), k = Math.sqrt(area / ((u1 - u0) * (v1 - v0))), cx = (u0 + u1) / 2, cv = (v0 + v1) / 2;
    rects.length = 0; rects.push({ u0: cx + (u0 - cx) * k, u1: cx + (u1 - cx) * k, v0: cv + (v0 - cv) * k, v1: cv + (v1 - cv) * k });
  }
  return { U: [cu, su], rects, area };
}
const toWorld = (H, u, v) => [u * H.U[0] - v * H.U[1], u * H.U[1] + v * H.U[0]];
const WALLC = ['#f1efe8', '#f3f1ea', '#eeece4', '#f1efe8', '#f2f0ea', '#ebe9e2', '#ece4d2', '#e9e0cb', '#efe6d3', '#dcdad3', '#d3d1ca', '#e6d9b0', '#dcc7ab', '#c9bca6'];
const SLATEC = ['#4c5258', '#464c53', '#555a5e', '#41474e', '#4a4f57'], TILEC = ['#5a5350', '#5f514b', '#524c49', '#66524a', '#4d4a49'], TINC = ['#8f9694', '#7f8886', '#6f7b74', '#8a4c3a', '#96a09c', '#5d6e62'], DOORC = ['#7a2e2a', '#24455c', '#2f5a40', '#f0efe9', '#5a3b27', '#3c4146', '#8a6a2c', '#1f2f45'];
const pickOf = (R, l) => l[Math.floor(R() * l.length)];
// shape and look of one building
function planHouse(b, i) {
  const f = fitFootprint(b.p), R = mulberry32(i * 7919 + 13), H = { i, kind: b.k, name: b.n, area: f.area, U: f.U, rects: f.rects }, M = f.rects[0];
  for (let pass = 0; pass < 2; pass++) { // a few outlines on the map touch a road by some decimetres: move them clear of it
    let hit = 0, mx = 0, mz = 0; const at = []; for (const r of f.rects) { const nu = Math.ceil((r.u1 - r.u0) / 4), nv = Math.ceil((r.v1 - r.v0) / 4); for (let k = 0; k <= nu; k++) for (const v of [r.v0, r.v1]) at.push([lerp(r.u0, r.u1, k / nu), v]); for (let k = 1; k < nv; k++) for (const u of [r.u0, r.u1]) at.push([u, lerp(r.v0, r.v1, k / nv)]); }
    for (const [u, v] of at) { const [x, z] = toWorld(H, u, v), q = roadNear(x, z, 8); if (q && q.hw + 0.7 - q.d > hit) { hit = q.hw + 0.7 - q.d; const c = toWorld(H, (M.u0 + M.u1) / 2, (M.v0 + M.v1) / 2), l = Math.hypot(c[0] - q.x, c[1] - q.z) || 1; mx = (c[0] - q.x) / l; mz = (c[1] - q.z) / l; } }
    if (!hit || hit > 4) break; const du = (mx * f.U[0] + mz * f.U[1]) * (hit + 0.1), dv = (mz * f.U[0] - mx * f.U[1]) * (hit + 0.1); for (const r of f.rects) { r.u0 += du; r.u1 += du; r.v0 += dv; r.v1 += dv; }
  }
  for (const r of f.rects) for (let u = r.u0; u <= r.u1 + 0.01; u += Math.max(1, (r.u1 - r.u0) / Math.ceil((r.u1 - r.u0) / 3))) for (let v = r.v0; v <= r.v1 + 0.01; v += Math.max(1, (r.v1 - r.v0) / Math.ceil((r.v1 - r.v0) / 3))) { // what still stands in a road is cut back to its edge
    const q = roadNear(...toWorld(H, u, v), 5); if (!q || q.d > q.hw + 0.35) continue; const m = q.hw + 0.4, a = q.x * f.U[0] + q.z * f.U[1], b = q.z * f.U[0] - q.x * f.U[1], cut = [a + m - r.u0, r.u1 - a + m, b + m - r.v0, r.v1 - b + m], k = cut.indexOf(Math.min(...cut)); if (cut[k] <= 0 || cut[k] > (k < 2 ? r.u1 - r.u0 : r.v1 - r.v0) * 0.45) continue;
    if (k === 0) r.u0 += cut[0]; else if (k === 1) r.u1 -= cut[1]; else if (k === 2) r.v0 += cut[2]; else r.v1 -= cut[3];
  }
  let cx = 0, cz = 0; for (const r of f.rects) { const [x, z] = toWorld(H, (r.u0 + r.u1) / 2, (r.v0 + r.v1) / 2), a = (r.u1 - r.u0) * (r.v1 - r.v0); cx += x * a; cz += z * a; r.area = a; } const s = f.rects.reduce((t, r) => t + r.area, 0); H.cx = cx / s; H.cz = cz / s;
  // the levels: floor at the highest side, walls down below the lowest one (and below the coarser ground of the far view)
  let lo = 1e9, hi = -1e9; for (const r of f.rects) for (const [u, v] of [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1], [(r.u0 + r.u1) / 2, (r.v0 + r.v1) / 2]]) { const [x, z] = toWorld(H, u, v), y = groundHeight(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  H.yf = hi + 0.15; H.y0 = lo - 1.3; H.lo = lo;
  // the road it looks to
  const rd = roadNear(H.cx, H.cz, 90, 3); H.road = rd ? [rd.x - H.cx, rd.z - H.cz, rd.d, rd.hw] : null; const l = rd ? Math.hypot(H.road[0], H.road[1]) || 1 : 1, fx = rd ? H.road[0] / l : -0.18, fz = rd ? H.road[1] / l : -0.98; H.f = [fx, fz];
  const du = M.u1 - M.u0, dv = M.v1 - M.v0, L = Math.max(du, dv), W = Math.min(du, dv), rr = R();
  const kind = (b.k === 'house' && f.area > 430) || b.k === 'factory' && f.area > 200 ? 'works' : b.k === 'house' && f.area < 34 ? 'shed' : b.k === 'farm' || (b.k === 'shed' && f.area > 95) ? 'barn' : b.k === 'other' || b.k === 'factory' ? 'shed' : b.k; H.look = kind;
  H.wall = pickOf(R, WALLC); H.wl = NL.render; H.trim = R() < 0.75 ? '#f4f4f0' : pickOf(R, ['#4a3526', '#3a3f44', '#5b6065']); H.door = pickOf(R, DOORC); H.win = Math.floor(R() * 3); H.dark = R() < 0.35 ? pickOf(R, ['#5c5f60', '#3f4346', '#8b8a83']) : null; H.rc = R() < 0.82 ? pickOf(R, SLATEC) : pickOf(R, TILEC); H.rl = SLATEC.includes(H.rc) ? NL.slate : NL.tile; H.r = R; H.up = 0; H.over = 0.28;
  if (kind === 'house') {
    const two = (L / W < 1.5 && M.area > 62 && M.area < 190 && rr < 0.62) || (rr < 0.14 && M.area > 85), dorm = !two && W > 6.4 && rr > 0.62; H.up = two ? 1 : 0; H.dorm = dorm ? (R() < 0.6 ? 1 : 2) : 0;
    H.eave = two ? 5.15 : dorm ? 3.05 : 2.6 + R() * 0.15; const old = W < 6.6 && !two; H.pitch = old ? 0.8 + R() * 0.08 : dorm ? 0.88 : 0.55 + R() * 0.12; H.hip = !old && !dorm && W > 7.5 && R() < 0.32; if (old && R() < 0.12) { H.wall = '#b5b1a6'; H.wl = NL.dry; H.dark = null; } H.chim = R() < 0.9 ? (R() < 0.5 ? 2 : 1) : 0;
    if (H.pitch * W / 2 > 4.6) H.pitch = 9.2 / W;
  } else if (kind === 'garage') { H.eave = 2.45; H.pitch = 0.62; H.over = 0.2; }
  else if (kind === 'shed') {
    const t = R(); H.over = 0.12; H.eave = clamp(1.9 + f.area * 0.008, 2, 2.9); H.pitch = 0.36; H.rc = pickOf(R, TINC); H.rl = NL.seam; H.wall = pickOf(R, ['#c9c6bc', '#b5b2a8', '#e9e6dc', '#a9a69d', '#bdb9ae', '#dedad0']);
    if (t < 0.22) { H.wall = '#a8a499'; H.wl = NL.dry; H.pitch = 0.62; if (R() < 0.4) { H.rc = pickOf(R, SLATEC); H.rl = NL.slate; } } else if (t < 0.5) H.mono = true; else if (t < 0.6) { H.wall = pickOf(R, ['#6f7b74', '#8a9391', '#5d6e62']); H.wl = NL.seam; }
  } else if (kind === 'barn') { H.over = 0.15; H.eave = f.area > 260 ? 4.4 : 3.4; H.pitch = 0.27; H.rc = pickOf(R, ['#8f9694', '#7f8886', '#6f7b74', '#5d6e62']); H.rl = NL.seam; H.wall = pickOf(R, ['#6f7b74', '#8a9391', '#5d6e62', '#7c4436']); H.wl = NL.seam; H.arc = f.area < 130 && R() < 0.4; if (H.arc) { H.rc = '#84483a'; H.eave = 3.6; } }
  else if (kind === 'works') { H.over = 0; H.eave = f.area > 1200 ? 6.6 : 5; H.pitch = 0.1; H.rc = '#b4b9ba'; H.rl = NL.seam; H.wall = pickOf(R, ['#d7dbdc', '#c9cfd2', '#e2e2dc', '#b9c4c9']); H.wl = NL.seam; H.dark = '#9a9c9a'; }
  else if (kind === 'church') { H.eave = 5; H.pitch = 0.95; H.wall = '#efece3'; H.over = 0.25; H.rc = '#464c53'; H.rl = NL.slate; }
  else { H.eave = b.k === 'shop' && f.area < 260 ? (R() < 0.5 ? 5.1 : 3) : 3.3; H.up = H.eave > 5 ? 1 : 0; H.pitch = 0.5; H.hip = W > 9 && R() < 0.5; if (H.pitch * W / 2 > 3.6) H.pitch = 7.2 / W; } // shops and schools
  // each rectangle: direction of its ridge, how it joins the main one
  for (const [k, r] of f.rects.entries()) {
    const ru = r.u1 - r.u0, rv = r.v1 - r.v0; r.along = ru >= rv ? 0 : 1; r.eave = H.eave; r.pitch = H.pitch; r.join = null; if (!k) continue;
    const m = M, touchU = r.v1 > m.v0 + 0.3 && r.v0 < m.v1 - 0.3 && (Math.abs(r.u0 - m.u1) < 0.2 ? 1 : Math.abs(r.u1 - m.u0) < 0.2 ? -1 : 0), touchV = r.u1 > m.u0 + 0.3 && r.u0 < m.u1 - 0.3 && (Math.abs(r.v0 - m.v1) < 0.2 ? 1 : Math.abs(r.v1 - m.v0) < 0.2 ? -1 : 0), side = touchU ? [0, touchU] : touchV ? [1, touchV] : null;
    if (H.up && r.area < M.area * 0.45) r.eave = Math.min(H.eave, 2.6);
    if (!side || H.look === 'works') continue;
    const depth = side[0] ? rv : ru, width = side[0] ? ru : rv, long = side[0] !== M.along; const out = side[0] ? r.u0 < m.u0 - 0.4 || r.u1 > m.u1 + 0.4 : r.v0 < m.v0 - 0.4 || r.v1 > m.v1 + 0.4; r.join = { axis: side[0], sg: side[1], long, out }; // out: it reaches past the wall it stands against
    if (depth < 2.7 && width > depth * 1.25) { r.lean = true; r.along = 1 - side[0]; continue; }                         // a lean-to against the wall
    r.along = side[0]; const mw = (M.along ? M.u1 - M.u0 : M.v1 - M.v0), top = H.pitch * mw / 2; if (long && r.eave === H.eave) r.pitch = Math.min(H.pitch * 1.05, (top - 0.15) / (width / 2)); else r.pitch = Math.min(H.pitch, Math.max(0.3, (H.eave - r.eave + top - 0.2) / (width / 2)));
  }
  H.mat = null; return H;
}

// ---- geometry -----------------------------------------------------------------------
// one rectangle in a frame along its ridge: centre c, unit vectors A (along) and B (across), half sizes a and b
function frameOf(H, r) {
  const c = toWorld(H, (r.u0 + r.u1) / 2, (r.v0 + r.v1) / 2), [x, z] = H.U, A = r.along ? [-z, x] : [x, z];
  return { cx: c[0], cz: c[1], ax: A[0], az: A[1], bx: -A[1], bz: A[0], a: (r.along ? r.v1 - r.v0 : r.u1 - r.u0) / 2, b: (r.along ? r.u1 - r.u0 : r.v1 - r.v0) / 2 };
}
const at2 = (F, s, t) => [F.cx + F.ax * s + F.bx * t, F.cz + F.az * s + F.bz * t], at3 = (F, s, t, y) => [F.cx + F.ax * s + F.bx * t, y, F.cz + F.az * s + F.bz * t];
function roofFace(mb, p, s = 2) { let k = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) k += p[j][2] * p[i][0] - p[i][2] * p[j][0]; mb.face(k > 0 ? p : p.slice().reverse(), s); }
// which end of its frame a wing has at the main building: +1, -1 or 0
function joinEnd(H, r) { return r.join && !r.lean && !r.join.out && r.along === r.join.axis ? -r.join.sg : 0; }
function roofOf(H, r) { // heights of a rectangle: eave ye, ridge yr, and its shape
  const F = frameOf(H, r), ye = H.yf + r.eave, yr = ye + r.pitch * F.b; return { F, ye, yr, tan: r.pitch };
}
function shell(mb, H, r) {
  const { F, ye, yr, tan } = roofOf(H, r), { a, b } = F, y0 = H.y0, o = H.over, og = H.look === 'works' ? 0 : Math.min(o, 0.14), up = 0.07;
  const W = (s0, t0, s1, t1, top) => mb.wall(...at2(F, s0, t0), ...at2(F, s1, t1), y0, top);
  mb.set(H.wall, H.wl);
  if (r.lean) { // sloping down from the wall it stands against
    const q = r.join, s = (q.axis ? H.U[1] * -1 : H.U[0]) * q.sg, z = (q.axis ? H.U[0] : H.U[1]) * q.sg, d = F.bx * s + F.bz * z > 0 ? 1 : -1, hi = Math.min(ye - 0.05, H.yf + 2.95), lw = hi - Math.min(0.75, b * 0.7), y = (t) => lerp(hi, lw, (t * d + b) / (2 * b));
    mb.face([at3(F, a, b, y0), at3(F, a, -b, y0), at3(F, a, -b, y(-b)), at3(F, a, b, y(b))]); mb.face([at3(F, -a, -b, y0), at3(F, -a, b, y0), at3(F, -a, b, y(b)), at3(F, -a, -b, y(-b))]);
    if (d > 0) W(-a, b, a, b, lw); else W(a, -b, -a, -b, lw);
    mb.set(H.rc, H.rl); const e = 0.18, yo = lw - (hi - lw) / (2 * b) * e; roofFace(mb, [at3(F, -a - 0.1, -b * d, hi + up), at3(F, a + 0.1, -b * d, hi + up), at3(F, a + 0.1, (b + e) * d, yo + up), at3(F, -a - 0.1, (b + e) * d, yo + up)]);
    r.top = [hi, lw, d]; return;
  }
  if (H.look === 'works') { // flat-looking roof behind a low parapet
    const pt = ye + 0.5; W(-a, b, a, b, pt); W(a, -b, -a, -b, pt); W(a, b, a, -b, pt); W(-a, -b, -a, b, pt); mb.set(H.rc, H.rl); const yk = Math.min(ye + tan * b, pt + 0.6); for (const t of [1, -1]) roofFace(mb, [at3(F, -a, b * t, ye), at3(F, a, b * t, ye), at3(F, a, 0, yk), at3(F, -a, 0, yk)]);
    mb.set(H.wall, H.wl); W(a, b, -a, b, pt); W(-a, -b, a, -b, pt); W(a, -b, a, b, pt); W(-a, b, -a, -b, pt); return; // the inside of the parapet
  }
  if (H.mono && r === H.rects[0]) { // one slope, high side towards the front
    const d = (H.f[0] * F.bx + H.f[1] * F.bz) > 0 ? 1 : -1, hi = ye + Math.min(b * 0.5, 0.9), y = (t) => (t * d > 0 ? hi : ye - 0.1);
    W(-a, b, a, b, y(b)); W(a, -b, -a, -b, y(-b)); mb.face([at3(F, a, b, y0), at3(F, a, -b, y0), at3(F, a, -b, y(-b)), at3(F, a, b, y(b))]); mb.face([at3(F, -a, -b, y0), at3(F, -a, b, y0), at3(F, -a, b, y(b)), at3(F, -a, -b, y(-b))]);
    mb.set(H.rc, H.rl); const e = o + 0.05, k = (hi - ye + 0.1) / (2 * b) * e; roofFace(mb, [at3(F, -a - og, (b + e) * d, hi + k + up), at3(F, a + og, (b + e) * d, hi + k + up), at3(F, a + og, -(b + e) * d, ye - 0.1 - k + up), at3(F, -a - og, -(b + e) * d, ye - 0.1 - k + up)]); r.top = [hi, ye - 0.1, d]; return;
  }
  const je = joinEnd(H, r), M = H.rects[0], ends = [-1, 1].map((e) => (je === e ? 'join' : H.hip && (r === M || F.b > 2.6) ? 'hip' : 'gable'));
  W(-a, b, a, b, ye); W(a, -b, -a, -b, ye);
  if (H.arc) { // round-topped hay shed
    const n = 6, P = Array.from({ length: n + 1 }, (_, i) => { const g = Math.PI * (0.12 + 0.76 * i / n); return [-Math.cos(g) / Math.cos(Math.PI * 0.12) * b, ye + (Math.sin(g) - Math.sin(Math.PI * 0.12)) * b * 0.62]; });
    for (const e of [1, -1]) mb.face([[a * e, b * e], [a * e, -b * e]].map(([s, t]) => at3(F, s, t, y0)).concat((e > 0 ? P : P.slice().reverse()).map(([t, y]) => at3(F, a * e, t, y)))); mb.set(H.rc, H.rl); for (let i = 0; i < n; i++) roofFace(mb, [at3(F, -a - og, P[i][0], P[i][1] + up), at3(F, a + og, P[i][0], P[i][1] + up), at3(F, a + og, P[i + 1][0], P[i + 1][1] + up), at3(F, -a - og, P[i + 1][0], P[i + 1][1] + up)]); return;
  }
  if (ends[1] === 'gable') mb.face([at3(F, a, b, y0), at3(F, a, -b, y0), at3(F, a, -b, ye), at3(F, a, 0, yr), at3(F, a, b, ye)]); else if (ends[1] === 'hip') W(a, b, a, -b, ye);
  if (ends[0] === 'gable') mb.face([at3(F, -a, -b, y0), at3(F, -a, b, y0), at3(F, -a, b, ye), at3(F, -a, 0, yr), at3(F, -a, -b, ye)]); else if (ends[0] === 'hip') W(-a, -b, -a, b, ye);
  // roof: eave and ridge ends
  mb.set(H.rc, H.rl); const yo = ye - o * tan + up, y1 = yr + up, E = [0, 1].map((e) => { const sg = e ? 1 : -1, k = ends[e]; if (k === 'gable') return [sg * (a + og), sg * (a + og)]; if (k === 'hip') return [sg * (a + o), sg * Math.max(0, a - b)];
    const main = H.pitch, lift = yr - (H.yf + H.eave), mw = r.join.long ? Math.max(0, lift) / main : 0; return [sg * (a + 0.02), sg * (a + (r.join.long ? mw : 0.02))]; });
  for (const t of [1, -1]) roofFace(mb, [at3(F, E[0][0], (b + o) * t, yo), at3(F, E[1][0], (b + o) * t, yo), at3(F, E[1][1], 0, y1), at3(F, E[0][1], 0, y1)]);
  for (const e of [0, 1]) if (ends[e] === 'hip') roofFace(mb, [at3(F, E[e][0], b + o, yo), at3(F, E[e][0], -(b + o), yo), at3(F, E[e][1], 0, y1)]);
  r.ends = ends; r.E = E;
  if (r === M && H.look === 'house') { // chimneys on the ridge
    const R = mulberry32(H.i + 5), rl = E[0][1], rr = E[1][1], sp = H.hip ? 0.3 : 0.55; H.chims = []; for (let q = 0; q < H.chim; q++) { const s = H.chim === 2 ? (q ? rr - sp : rl + sp) : lerp(rl + sp, rr - sp, R() < 0.5 ? 0.02 : 0.35 + R() * 0.3); H.chims.push(s); mb.set(R() < 0.8 ? H.wall : '#a39a8c', R() < 0.8 ? NL.render : NL.stone).box(...at2(F, s, 0), F.bx, F.bz, 0.42, 0.27, yr - 0.55, yr + 0.85, 2); }
  }
}
// openings: cells of the window and door layers [u0, v at the bottom, u1, v at the top]
const WCELL = [[0.02, 0.018, 0.48, 0.48], [0.52, 0.48, 0.98, 0.018], [0.018, 0.98, 0.48, 0.52], [0.52, 0.98, 0.98, 0.52]], DCELL = [[0, 0.5, 0.5, 0], [0.5, 0.5, 1, 0], [0, 1, 0.5, 0.5], [0.5, 1, 1, 0.5]];
const WSIZE = [[1.15, 1.2], [1.25, 1.35], [1.9, 1.25], [1.8, 2.05]];
const inRect = (H, x, z, m, skip) => { const u = x * H.U[0] + z * H.U[1], v = z * H.U[0] - x * H.U[1]; return H.rects.some((r) => r !== skip && u > r.u0 - m && u < r.u1 + m && v > r.v0 - m && v < r.v1 + m); };
// calls fn(wall frame, position along it, height, width, height of the opening, cell, kind) for every window and door of a building
function openings(H, fn) {
  if (H.look === 'church') return churchOpenings(H, fn);
  const R = mulberry32(H.i * 31 + 7), M = H.rects[0];
  for (const r of H.rects) {
    const { F, ye } = roofOf(H, r), main = r === M, floors = r.eave > 4.5 && H.look !== 'works' ? 2 : 1, je = joinEnd(H, r), low = r.lean ? Math.min(r.top ? r.top[1] : 9, ye) - H.yf : r.eave;
    for (const side of [0, 1, 2, 3]) { // +B, -B, +A, -A
      const sgn = side % 2 ? -1 : 1, long = side < 2, nx = (long ? F.bx : F.ax) * sgn, nz = (long ? F.bz : F.az) * sgn, half = long ? F.a : F.b, off = long ? F.b : F.a; if (!long && je === sgn) continue;
      const dx = nz, dz = -nx, cx = F.cx + nx * off, cz = F.cz + nz * off; // along the wall, to the right as seen from outside
      const clear = (s, w) => { for (const e of [-w / 2, 0, w / 2]) if (inRect(H, cx + dx * (s + e) + nx * 0.5, cz + dz * (s + e) + nz * 0.5, 0.05, r)) return false; return Math.abs(s) + w / 2 < half - 0.25; };
      const face = nx * H.f[0] + nz * H.f[1], front = long ? face > 0 || (Math.abs(face) < 0.05 && side === 0) : face > 0.75, put = (s, y, w, h, cell, k) => { if (clear(s, w)) { fn({ x: cx, z: cz, dx, dz, nx, nz }, s, H.yf + y, w, h, cell, k); return true; } return false; }, L = half * 2;
      if (H.look === 'house' || H.look === 'shop' || H.look === 'school') {
        if (r.lean && (!long || (r.top && r.top[2] !== sgn))) { if (!long && L > 1.7 && R() < 0.6) put(0, 0, 0.9, 2, 0, 'door'); continue; }
        const big = H.look !== 'house';
        if (long) {
          const n = Math.max(1, Math.round(L / (big ? 3.1 : 2.95))), bw = L / n, dn = main && front ? (n % 2 ? n >> 1 : (n >> 1) - (R() < 0.5 ? 1 : 0)) : main ? Math.floor(R() * n) : -1; let wc = front ? H.win : (H.win + 1) % 2; if (big) wc = 2;
          for (let q = 0; q < n; q++) { const s = -half + (q + 0.5) * bw, [w, h] = WSIZE[wc], ww = Math.min(w, bw - 0.7); if (ww < 0.6) continue; if (q === dn) put(s, 0, H.look === 'shop' && front ? 1.6 : 0.95, 2.08, front ? (R() < 0.5 ? 1 : 0) : 1, 'door'); else if (front || R() < 0.8) put(s, low < 2.3 ? 0.8 : 0.92, ww, low < 2.3 ? 0.95 : h, wc, 'win'); if (floors > 1 && (front || R() < 0.8)) put(s, 3.55, Math.min(ww, 1.3), 1.15, H.win % 2, 'win'); }
        } else if (L > 3.2) { if (!main && L > 4 && R() < 0.75) put(0, 0.75, Math.min(2.2, L - 1.4), 1.4, 2, 'win'); else if (R() < 0.55) put((R() - 0.5) * L * 0.3, 0.92, 1, 1.15, H.win % 2, 'win'); if (floors > 1 && R() < 0.5) put(0, 3.55, 1, 1.1, H.win % 2, 'win'); else if (H.dorm && main) put(0, 3.35, 1.1, 1.1, H.win % 2, 'win'); }
      } else if (H.look === 'garage') { if (!main) continue; if (!long && face > 0.2) put(0, -0.05, Math.min(2.6, L - 0.9), 2.1, 2, 'door'); else if (long && face > 0.8) put(L > 7 ? -L * 0.2 : 0, -0.05, Math.min(2.6, L - 0.9), 2.1, 2, 'door'); else if (long && R() < 0.5) put(L * 0.2, 1, 0.9, 0.8, 1, 'win'); }
      else if (H.look === 'shed') { if (!main) continue; if (long && face > 0.35) { put(-L * 0.18, -0.06, L > 5 ? 1.9 : 0.95, Math.min(1.95, low - 0.15), 3, 'door'); if (L > 4.6) put(L * 0.24, 0.95, 0.8, 0.65, 1, 'win'); } else if (!long && face > 0.85) put(0, -0.06, Math.min(L - 0.8, 2.2), Math.min(1.95, low - 0.15), 3, 'door'); }
      else if (H.look === 'barn') { if (main && !long && (face > 0 || (Math.abs(face) < 0.03 && side === 2))) put(0, -0.08, Math.min(L - 1.4, 4.2), Math.min(3.4, low - 0.4), 3, 'door'); }
      else if (H.look === 'works') { const n = Math.floor(L / 5.2), bw = L / Math.max(1, n); for (let q = 0; q < n; q++) { const s = -half + (q + 0.5) * bw; if (front ? q % 5 === 3 : q % 4 === 1) put(s, -0.1, 3.6, 4, 2, 'door'); else if (front) put(s, 1, 3.4, 1.3, 2, 'win'); } }
    }
  }
}
function churchOpenings(H, fn) { const M = H.rects[0], { F } = roofOf(H, M); for (const sg of [1, -1]) { const nx = F.bx * sg, nz = F.bz * sg, n = Math.max(3, Math.round(F.a * 2 / 3.6)); for (let q = 0; q < n; q++) { const s = -F.a + (q + 0.5) * F.a * 2 / n, x = F.cx + nx * F.b, z = F.cz + nz * F.b; if (!inRect(H, x + nz * s + nx * 0.5, z - nx * s + nz * 0.5, 0.3, M)) fn({ x, z, dx: nz, dz: -nx, nx, nz }, s, H.yf + 1.3, 1.0, 2.7, 0, 'win'); } }
  const e = F.ax * H.f[0] + F.az * H.f[1] > 0 ? 1 : -1, nx = F.ax * e, nz = F.az * e; fn({ x: F.cx + nx * F.a, z: F.cz + nz * F.a, dx: nz, dz: -nx, nx, nz }, 0, H.yf, 1.9, 2.5, 0, 'door'); }
function putOpening(mb, H, R, w, s, y, wd, h, cell, kind) {
  const x0 = w.x + w.dx * (s - wd / 2), z0 = w.z + w.dz * (s - wd / 2), x1 = w.x + w.dx * (s + wd / 2), z1 = w.z + w.dz * (s + wd / 2);
  if (kind === 'win') mb.set(H.trim, NL.win, 3, R() < 0.38 ? 110 + R() * 145 : 0); else mb.set(cell === 2 ? '#e8e8e4' : cell === 3 ? pickOf(R, ['#5d6e62', '#6d4433', '#7f8886', '#41566a']) : H.door, NL.door, 3, cell === 1 && R() < 0.4 ? 160 : 0);
  mb.wall(x0, z0, x1, z1, y, y + h, 2, (kind === 'win' ? WCELL : DCELL)[cell], 0.025); // x0 is on the left as seen from outside
}
// rooms in the roof: roof lights in the slope or small dormers standing on it
function dormers(H) {
  if (!H.dorm) return []; const M = H.rects[0], { F, ye, yr, tan } = roofOf(H, M), R = mulberry32(H.i + 77), out = [], n = clamp(Math.round(F.a * 2 / 4.2), 2, 4), ff = F.bx * H.f[0] + F.bz * H.f[1] >= 0 ? 1 : -1;
  for (const t of [ff, -ff]) { const kind = t === ff ? H.dorm : 1; for (let q = 0; q < n; q++) { if (t !== ff && R() < 0.4) continue; const s = -F.a + (q + 0.5) * F.a * 2 / n; let ok = true; for (const e of [-1, 1]) { const [x, z] = at2(F, s + e, (F.b + 0.4) * t); if (inRect(H, x, z, 0.1, M)) ok = false; } if (ok) out.push({ F, s, t, kind, ye, yr, tan }); } }
  return out;
}
function dormerShell(mb, H) {
  for (const d of dormers(H)) {
    const { F, s, t, ye, tan } = d; if (d.kind === 1) { // roof light: a pane lying 6 cm over the slates
      const u0 = F.b * 0.62, u1 = F.b * 0.62 - 0.85, y = (u) => ye + (F.b - u) * tan + 0.12, P = [at3(F, s - 0.42, u0 * t, y(u0)), at3(F, s + 0.42, u0 * t, y(u0)), at3(F, s + 0.42, u1 * t, y(u1)), at3(F, s - 0.42, u1 * t, y(u1))]; mb.set('#6f8596', NL.plain, 4, 0); roofFace(mb, P); continue;
    }
    const w = 0.85, f = F.b * 0.8, y0 = ye + (F.b - f) * tan, y1 = y0 + 1.25, yt = y1 + 0.55, back = (y) => F.b - (y - ye) / tan; // a small gabled house on the roof
    mb.set(H.wall, H.wl); const L = t > 0 ? [-w, w] : [w, -w]; mb.face([at3(F, s + L[0], f * t, y0 - 0.1), at3(F, s + L[1], f * t, y0 - 0.1), at3(F, s + L[1], f * t, y1), at3(F, s, f * t, yt), at3(F, s + L[0], f * t, y1)]);
    for (const e of [1, -1]) { const c = [at3(F, s + w * e, f * t, y0 - 0.1), at3(F, s + w * e, back(y1) * t, y1), at3(F, s + w * e, f * t, y1)]; mb.face(e * t > 0 ? c.reverse() : c); }
    mb.set(H.rc, H.rl); for (const e of [1, -1]) roofFace(mb, [at3(F, s + (w + 0.12) * e, (f + 0.12) * t, y1 - 0.05), at3(F, s, (f + 0.12) * t, yt + 0.06), at3(F, s, back(yt) * t, yt + 0.06), at3(F, s + (w + 0.12) * e, back(y1) * t, y1 - 0.05)]);
  }
}
function buildShell(mb, H) {
  for (const r of H.rects) shell(mb, H, r); dormerShell(mb, H);
  if (H.look === 'church') { // bellcote and cross on the front gable
    const M = H.rects[0], { F, yr } = roofOf(H, M), e = F.ax * H.f[0] + F.az * H.f[1] > 0 ? 1 : -1, s = (F.a - 0.35) * e; mb.set(H.wall, NL.render).box(...at2(F, s, 0), F.bx, F.bz, 0.75, 0.35, yr - 1, yr + 1.5, 2); mb.set('#d9d7cf', NL.conc).box(...at2(F, s, 0), F.bx, F.bz, 0.07, 0.07, yr + 1.5, yr + 2.7, 2); mb.box(...at2(F, s, 0), F.bx, F.bz, 0.38, 0.07, yr + 2.15, yr + 2.29, 2);
  }
}
function buildOpenings(mb, H) {
  const R = mulberry32(H.i * 17 + 3); openings(H, (w, s, y, wd, h, cell, kind) => putOpening(mb, H, R, w, s, y, wd, h, cell, kind));
  for (const d of dormers(H)) if (d.kind === 2) { const { F, s, t, ye, tan } = d, f = F.b * 0.8, y0 = ye + (F.b - f) * tan, nx = F.bx * t, nz = F.bz * t, [x, z] = at2(F, s, f * t); putOpening(mb, H, R, { x, z, dx: nz, dz: -nx, nx, nz }, 0, y0 + 0.12, 1.1, 1.0, 0, 'win'); }
}

// ---- lookups --------------------------------------------------------------------
// the building within m metres of a point, or null
function houseAt(x, z, m = 0) {
  if (!HOUSES.grid) return null; const c = HOUSES.cell, n = HOUSES.gn, l = HOUSES.grid.get(Math.floor((z - LAND.Z0) / c) * n + Math.floor((x - LAND.X0) / c)); if (!l) return null;
  for (const H of l) if (inRect(H, x, z, m, null)) return H; return null;
}
// height of the roof (or chimney) over a point, -Infinity where no building stands
function houseTop(x, z) {
  if (!HOUSES.grid) return -Infinity; const c = HOUSES.cell, l = HOUSES.grid.get(Math.floor((z - LAND.Z0) / c) * HOUSES.gn + Math.floor((x - LAND.X0) / c)); let top = -Infinity; if (!l) return top;
  for (const H of l) {
    if (x < H.box[0] - 1 || x > H.box[1] + 1 || z < H.box[2] - 1 || z > H.box[3] + 1) continue;
    for (const r of H.rects) {
      const { F, ye, yr, tan } = roofOf(H, r), dx = x - F.cx, dz = z - F.cz, s = dx * F.ax + dz * F.az, t = dx * F.bx + dz * F.bz, o = H.over; if (Math.abs(s) > F.a + o || Math.abs(t) > F.b + o) continue;
      let y; if (r.top) y = lerp(r.top[r.lean ? 0 : 1], r.top[r.lean ? 1 : 0], clamp((t * r.top[2] + F.b) / (2 * F.b), 0, 1)) + 0.07; else if (H.look === 'works') y = ye + 0.6; else if (H.arc) y = ye + F.b * 0.4; else y = yr + 0.13 - Math.max(Math.abs(t), H.hip && !r.join ? Math.abs(s) - (F.a - F.b) : 0) * tan;
      if (y > top) top = y;
      if (r === H.rects[0] && H.chims && Math.abs(t) < 0.5) for (const q of H.chims) if (Math.abs(s - q) < 0.45) top = Math.max(top, yr + 1.22);
    }
  }
  return top;
}
function* buildHouses() {
  let n = 0; const n2 = HOUSES.gn, c = HOUSES.cell; HOUSES.grid = new Map(); WALK_BLOCK.push((x, z) => houseAt(x, z, 0.3) !== null);
  for (const [i, b] of NV.builds.entries()) {
    if (NV.school.has(i) || isSkipped(b.p) || b.p.some(([x, z]) => !inNear(x, z))) continue; const H = planHouse(b, i); HOUSES.list.push(H);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const r of H.rects) for (const [u, v] of [[r.u0, r.v0], [r.u1, r.v0], [r.u1, r.v1], [r.u0, r.v1]]) { const [x, z] = toWorld(H, u, v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } H.box = [x0, x1, z0, z1];
    for (let j = Math.floor((z0 - 4 - LAND.Z0) / c); j <= Math.floor((z1 + 4 - LAND.Z0) / c); j++) for (let a = Math.floor((x0 - 4 - LAND.X0) / c); a <= Math.floor((x1 + 4 - LAND.X0) / c); a++) { const k = j * n2 + a; if (!HOUSES.grid.has(k)) HOUSES.grid.set(k, []); HOUSES.grid.get(k).push(H); }
    if (++n % 50 === 0) yield;
  }
  planDrives(); yield; yield* prepWalls(); yield* prepPlants();
  // the far view: every building with roof, chimneys, windows and doors, in 4 x 4 pieces; the windows are left out far away
  const bins = Array.from({ length: HCN * HCN }, () => []), p = camera.position; for (const H of HOUSES.list) bins[clamp(Math.floor((H.cz - LAND.Z0) / HCHUNK), 0, HCN - 1) * HCN + clamp(Math.floor((H.cx - LAND.X0) / HCHUNK), 0, HCN - 1)].push(H);
  const order = bins.map((_, k) => k).sort((a, b) => hChunkDist(a, p.x, p.z) - hChunkDist(b, p.x, p.z));
  for (const k of order) {
    const mb = new MB(bins[k].length * 90 + 2000); let q = 0; for (const H of bins[k]) { buildShell(mb, H); if (++q % 60 === 0) yield; } const shells = mb.ni; mb.casts = 0; yield; // of these big pieces only the houses throw shadows
    const x0 = LAND.X0 + (k % HCN) * HCHUNK, z0 = LAND.Z0 + Math.floor(k / HCN) * HCHUNK; farThings(mb, (x, z) => x >= x0 && x < x0 + HCHUNK && z >= z0 && z < z0 + HCHUNK); const ni = mb.ni; yield;
    for (const H of bins[k]) { buildOpenings(mb, H); if (++q % 60 === 0) yield; } if (!mb.ni) continue; yield;
    const m = mb.mesh('Houses_' + k); m.userData.shell = shells; HOUSES.chunks.push({ k, m, ni, all: mb.ni }); G.context.add(m); houseLod(); requestShadowUpdate(); yield;
  }
}
const hChunkDist = (k, x, z) => { const x0 = LAND.X0 + (k % HCN) * HCHUNK, z0 = LAND.Z0 + Math.floor(k / HCN) * HCHUNK; return Math.hypot(Math.max(x0 - x, 0, x - x0 - HCHUNK), Math.max(z0 - z, 0, z - z0 - HCHUNK)); };
function houseLod() { const p = camera.position; for (const c of HOUSES.chunks) c.m.geometry.setDrawRange(0, hChunkDist(c.k, p.x, p.z) < (IS_TOUCH ? 300 : 800) ? c.all : c.ni); }
NEAR_JOBS.push(buildHouses);

// ---- drives ------------------------------------------------------------------------
// Drives the map does not show: a house near a road, with no mapped lane up to it, gets a gravel or tarred strip from the
// road to its front and a yard before the door. Illustrative, like the gaps in the walls they make.
const DRIVES = { list: [], grid: new Map(), cell: 24 };
function planDrives() {
  for (const H of HOUSES.list) {
    if (H.look !== 'house' || !H.road) continue; const M = H.rects[0], { F } = roofOf(H, M), R = mulberry32(H.i + 901);
    const ff = F.bx * H.f[0] + F.bz * H.f[1], gable = Math.abs(ff) < 0.35, t = ff >= 0 ? 1 : -1, near = roadNear(H.cx, H.cz, 60); if (!near) continue;
    if (near.c >= 3 && near.d < near.hw + F.a + 9) continue; // a mapped drive leads here
    const d = H.road[2] - H.road[3]; if (d > 52 || d < 6) continue;
    const e = R() < 0.5 ? 1 : -1, front = gable ? [[(F.a + 3.2) * (F.ax * H.f[0] + F.az * H.f[1] > 0 ? 1 : -1), 0]] : [[(F.a - 1.6) * e, (F.b + 3) * t], [-(F.a - 1.6) * e, (F.b + 3) * t]];
    for (const [s, q] of front) {
      const T = at2(F, s, q), r = roadNear(T[0], T[1], 60, 2); if (!r || r.d - r.hw < 1.5) continue; const l = r.d, ux = (r.x - T[0]) / l, uz = (r.z - T[1]) / l, len = l - r.hw + 0.4; let ok = true;
      for (let k = 0; ok && k <= len; k += 1.5) for (const w of [-1.9, 1.9]) { const x = T[0] + ux * k - uz * w, z = T[1] + uz * k + ux * w, o = houseAt(x, z, 0.4); if (o || fineCell(x, z) >= 0 || inHandPlot(x, z) || x > SITE_RECT[0] - 4 && x < SITE_RECT[1] + 4 && z > SITE_RECT[2] && z < SITE_RECT[3]) ok = false; }
      if (!ok) continue; const y = R(), D = { H, x: T[0], z: T[1], ux, uz, len, w: 1.55, look: y < 0.45 ? ['#9b958a', NL.gravel] : y < 0.8 ? ['#77787a', NL.asphalt] : ['#b3b1a8', NL.conc], cx: T[0] + ux * len / 2, cz: T[1] + uz * len / 2 };
      DRIVES.list.push(D); H.drive = D; H.yard = gable ? null : { F, t, s0: -F.a - 0.6, s1: F.a + 0.6, q0: F.b, q1: F.b + 4.6 };
      for (let k = 0; k <= len + 6; k += 6) for (const w of [-4, 4]) { const x = T[0] + ux * k - uz * w, z = T[1] + uz * k + ux * w, c = Math.floor((z - LAND.Z0) / DRIVES.cell) * 1000 + Math.floor((x - LAND.X0) / DRIVES.cell); if (!DRIVES.grid.has(c)) DRIVES.grid.set(c, new Set()); DRIVES.grid.get(c).add(D); }
      break;
    }
  }
}
function driveAt(x, z, m = 0) { const l = DRIVES.grid.get(Math.floor((z - LAND.Z0) / DRIVES.cell) * 1000 + Math.floor((x - LAND.X0) / DRIVES.cell)); if (l) for (const D of l) { const dx = x - D.x, dz = z - D.z, k = dx * D.ux + dz * D.uz, w = Math.abs(dz * D.ux - dx * D.uz); if (k > -m && k < D.len + m && w < D.w + m) return D; } return null; }
const yardAt = (x, z, m = 0) => { const H = houseAt(x, z, 5.2 + m), y = H && H.yard; if (!y) return null; const dx = x - y.F.cx, dz = z - y.F.cz, s = dx * y.F.ax + dz * y.F.az, q = (dx * y.F.bx + dz * y.F.bz) * y.t; return s > y.s0 - m && s < y.s1 + m && q > y.q0 - m && q < y.q1 + m ? H : null; };
// a patch of ground lying 3 cm over the land: rows of points across, given as functions of two parameters
function groundPatch(mb, nu, nv, at, s, lift = 0.035) { const v0 = mb.nv; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, z] = at(i / nu, j / nv); mb.v(x, groundHeight(x, z) + lift, z, 0, 1, 0, x / s, z / s); } const [a, b, c] = [at(0, 0), at(1, 0), at(0, 1)], up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = v0 + j * (nu + 1) + i; if (up) { mb.tri(k, k + 1, k + nu + 1); mb.tri(k + 1, k + nu + 2, k + nu + 1); } else { mb.tri(k, k + nu + 1, k + 1); mb.tri(k + 1, k + nu + 1, k + nu + 2); } } }

// ---- close up ------------------------------------------------------------------------
// what is added to a building near the viewer: gutters, boards, sills, steps, plinth, pots, drive, yard, car, bins, oil tank
function houseDetail(mb, H) {
  const R = mulberry32(H.i * 13 + 1), home = H.look === 'house' || H.look === 'shop' || H.look === 'school' || H.look === 'church', M = H.rects[0];
  for (const r of H.rects) {
    if (H.look === 'works' || !r.E) continue; const { F, ye, yr, tan } = roofOf(H, r), { a, b } = F, o = H.over, yo = ye - o * tan + 0.07, col = home || H.look === 'garage' ? H.trim : '#6f7472', [E0, E1] = r.E;
    for (const t of [1, -1]) { // fascia with a gutter, soffit
      const p = at2(F, E0[0], (b + o) * t), q = at2(F, E1[0], (b + o) * t), [m, n] = t > 0 ? [p, q] : [q, p]; mb.set(col, NL.plain); mb.wall(...m, ...n, yo - 0.17, yo + 0.01, 2);
      if (home || H.look === 'garage') { mb.set(H.trim === '#f4f4f0' ? '#e6e6e2' : '#2c3033', NL.plain); mb.wall(...m, ...n, yo - 0.13, yo - 0.02, 2, null, 0.1); const g = (s, u, y) => at3(F, s, u * t, y), top = [g(E0[0], b + o, yo - 0.02), g(E1[0], b + o, yo - 0.02), g(E1[0], b + o + 0.1, yo - 0.02), g(E0[0], b + o + 0.1, yo - 0.02)], bot = top.map(([x, y, z]) => [x, y - 0.11, z]); roofFace(mb, top); down(mb, bot); }
      mb.set(col, NL.plain); down(mb, [at3(F, E0[0], b * t, yo - 0.15), at3(F, E1[0], b * t, yo - 0.15), at3(F, E1[0], (b + o) * t, yo - 0.15), at3(F, E0[0], (b + o) * t, yo - 0.15)]);
    }
    for (const e of [0, 1]) { const sg = e ? 1 : -1, s = r.E[e][0]; if (r.ends[e] === 'gable') for (const t of [1, -1]) { // barge boards
      mb.set(col, NL.plain); const top = [at3(F, s, (b + o) * t, yo), at3(F, s, 0, yr + 0.07)], P = [top[0], top[1], [top[1][0], top[1][1] - 0.18, top[1][2]], [top[0][0], top[0][1] - 0.17, top[0][2]]]; mb.face(sg * t > 0 ? P : P.reverse());
      const u = (x, y) => [at3(F, s, x * t, y - 0.12), at3(F, sg * a, x * t, y - 0.12)]; const [A, B] = u(b + o, yo), [C, D] = u(0, yr + 0.07); down(mb, [A, B, D, C]);
    } else if (r.ends[e] === 'hip') { const p = at2(F, s, b + o), q = at2(F, s, -(b + o)), [m, n] = sg > 0 ? [p, q] : [q, p]; mb.set(col, NL.plain); mb.wall(...m, ...n, yo - 0.17, yo + 0.01, 2); down(mb, [at3(F, sg * a, b, yo - 0.15), at3(F, sg * a, -b, yo - 0.15), at3(F, s, -(b + o), yo - 0.15), at3(F, s, b + o, yo - 0.15)]); } }
    if (H.rl !== NL.seam) { mb.set(H.rl === NL.slate ? '#5b6066' : '#5a4a44', NL.conc, 2); for (const t of [1, -1]) roofFace(mb, [at3(F, E0[1], 0, yr + 0.13), at3(F, E1[1], 0, yr + 0.13), at3(F, E1[1], 0.14 * t, yr + 0.1 - 0.14 * tan), at3(F, E0[1], 0.14 * t, yr + 0.1 - 0.14 * tan)]); } // ridge tiles
    if (home && r === M) for (const [s, t] of [[a - 0.12, 1], [-a + 0.12, -1]]) { const [x, z] = at2(F, s, (b + 0.05) * t); mb.set('#e2e2de', NL.plain).box(x, z, F.ax, F.az, 0.035, 0.035, groundHeight(x, z) - 0.1, yo - 0.15, 2, false); } // downpipes
  }
  if (H.dark) { mb.set(H.dark, H.look === 'works' ? NL.conc : NL.render, 1); const h = H.look === 'works' ? 1.4 : 0.22; for (const r of H.rects) { const { F } = roofOf(H, r), { a, b } = F, je = joinEnd(H, r), w = (p, q) => mb.wall(...at2(F, ...p), ...at2(F, ...q), H.y0 + 0.9, H.yf + h, 2, null, 0.012); w([-a, b], [a, b]); w([a, -b], [-a, -b]); if (je !== 1) w([a, b], [a, -b]); if (je !== -1) w([-a, -b], [-a, b]); } }
  const band = R() < 0.3 ? '#f4f4f0' : null; let steps = 0;
  openings(H, (w, s, y, wd, h, cell, kind) => {
    const x = w.x + w.dx * s, z = w.z + w.dz * s;
    if (kind === 'win') { mb.set(H.look === 'house' ? '#d9d7d0' : '#c9c8c2', NL.conc); sill(mb, x, z, w, wd / 2 + 0.08, y - 0.08, y, 0.1); if (band && H.look === 'house') { mb.set(band, NL.plain, 1); for (const [u0, u1, v0, v1] of [[-wd / 2 - 0.13, -wd / 2, y - 0.02, y + h + 0.13], [wd / 2, wd / 2 + 0.13, y - 0.02, y + h + 0.13], [-wd / 2, wd / 2, y + h, y + h + 0.13]]) mb.wall(x + w.dx * u0, z + w.dz * u0, x + w.dx * u1, z + w.dz * u1, v0, v1, 2, null, 0.012); } return; }
    if (cell > 1) return; const g = groundHeight(x + w.nx * 0.6, z + w.nz * 0.6), n = clamp(Math.ceil((y - g - 0.02) / 0.19), 1, 4); mb.set('#b1afa6', NL.conc); for (let q = 0; q < n; q++) { const dep = 0.45 + (n - 1 - q) * 0.3, top = y - 0.02 - (n - 1 - q) * ((y - g) / n); mb.box(x + w.nx * dep / 2, z + w.nz * dep / 2, w.dx, w.dz, wd / 2 + 0.2, dep / 2, g - 0.4, top, 2); } steps++;
    if (H.look === 'house' && steps === 1 && R() < 0.45) { mb.set(H.trim, NL.plain).box(x + w.nx * 0.4, z + w.nz * 0.4, w.dx, w.dz, wd / 2 + 0.3, 0.42, y + h + 0.14, y + h + 0.24, 2); down(mb, [[x - w.dx * (wd / 2 + 0.3), y + h + 0.14, z - w.dz * (wd / 2 + 0.3)], [x + w.dx * (wd / 2 + 0.3), y + h + 0.14, z + w.dz * (wd / 2 + 0.3)], [x + w.dx * (wd / 2 + 0.3) + w.nx * 0.82, y + h + 0.14, z + w.dz * (wd / 2 + 0.3) + w.nz * 0.82], [x - w.dx * (wd / 2 + 0.3) + w.nx * 0.82, y + h + 0.14, z - w.dz * (wd / 2 + 0.3) + w.nz * 0.82]]); }
  });
  if (H.chims) { const { F, yr } = roofOf(H, M); for (const s of H.chims) { const [x, z] = at2(F, s, 0); mb.set('#a8a59b', NL.conc).box(x, z, F.bx, F.bz, 0.48, 0.33, yr + 0.85, yr + 0.93, 2); mb.set('#a5654a', NL.plain); for (const q of [-0.2, 0.2]) mb.box(x + F.bx * q, z + F.bz * q, F.bx, F.bz, 0.09, 0.09, yr + 0.93, yr + 1.22, 1); } }
  if (H.yard) { const { F, t, s0, s1, q0, q1 } = H.yard; let clear = true; for (const s of [s0, 0, s1]) for (const q of [q0 + 2, q1]) { const [x, z] = at2(F, s, q * t); if (nearRoad(x, z, 0.3)) clear = false; } if (clear) { mb.set(H.drive.look[0], H.drive.look[1], 1); groundPatch(mb, Math.ceil((s1 - s0) / 3), 3, (u, v) => at2(F, lerp(s0, s1, u), lerp(q0, q1, v) * t), H.drive.look[1] === NL.gravel ? 4 : H.drive.look[1] === NL.asphalt ? 6 : 2, 0.03); } }
  if (H.look === 'house') { mb.casts = 1; yardThings(mb, H, R); mb.casts = 0; }
}
const down = (mb, p) => { let k = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) k += p[j][2] * p[i][0] - p[i][2] * p[j][0]; mb.face(k > 0 ? p.slice().reverse() : p, 2); }; // faces the ground
function sill(mb, x, z, w, a, y0, y1, d) { const l = [x - w.dx * a, z - w.dz * a], r = [x + w.dx * a, z + w.dz * a], L = [l[0] + w.nx * d, l[1] + w.nz * d], Q = [r[0] + w.nx * d, r[1] + w.nz * d]; mb.wall(...L, ...Q, y0, y1); mb.wall(...l, ...L, y0, y1); mb.wall(...Q, ...r, y0, y1); roofFace(mb, [[l[0], y1, l[1]], [r[0], y1, r[1]], [Q[0], y1, Q[1]], [L[0], y1, L[1]]]); down(mb, [[l[0], y0, l[1]], [r[0], y0, r[1]], [Q[0], y0, Q[1]], [L[0], y0, L[1]]]); }
// a car standing on the ground, turned by its direction (dx, dz)
function standCar(mb, x, z, dx, dz, col) {
  blockBox(x, z, dx, dz, 2.13, 0.88);
  const y = groundHeight(x, z) + 0.035, sl = (groundHeight(x + dx * 1.4, z + dz * 1.4) - groundHeight(x - dx * 1.4, z - dz * 1.4)) / 2.8, P = (s, t, h) => [x + dx * s - dz * t, y + h + s * sl, z + dz * s + dx * t];
  const loft = (rings, cap) => { for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; mb.face([rings[k][j], rings[k][i], rings[k + 1][i], rings[k + 1][j]], 2); } if (cap) roofFace(mb, rings[rings.length - 1]); }, ring = (s0, s1, w, h) => [P(s0, -w, h), P(s1, -w, h), P(s1, w, h), P(s0, w, h)];
  mb.set(col, NL.plain); loft([ring(-2.05, 2.08, 0.82, 0.24), ring(-2.12, 2.14, 0.88, 0.6), ring(-2.0, 2.0, 0.84, 0.93)], true); mb.set('#1d252c', NL.plain); loft([ring(-1.75, 1.0, 0.78, 0.93), ring(-1.2, 0.35, 0.64, 1.42)], false); mb.set(col, NL.plain); loft([ring(-1.2, 0.35, 0.64, 1.42), ring(-1.15, 0.28, 0.6, 1.47)], true);
  mb.set('#17181a', NL.plain); for (const s of [-1.32, 1.35]) for (const t of [-0.8, 0.8]) { const c = []; for (let i = 0; i < 8; i++) { const g = i / 8 * 6.2832; c.push([Math.cos(g) * 0.32, 0.32 + Math.sin(g) * 0.32]); } const o = t > 0 ? 0.9 : -0.9; const f = c.map(([a, h]) => P(s + a, o, h)); mb.face(t > 0 ? f.reverse() : f, 1); }
  mb.set('#e9ecec', NL.plain, 2); for (const t of [-0.6, 0.6]) mb.face([P(2.12, t + 0.17, 0.62), P(2.12, t - 0.17, 0.62), P(2.06, t - 0.17, 0.78), P(2.06, t + 0.17, 0.78)], 1); mb.set('#8e1d1a', NL.plain, 2); for (const t of [-0.62, 0.62]) mb.face([P(-2.11, t - 0.15, 0.66), P(-2.11, t + 0.15, 0.66), P(-2.04, t + 0.15, 0.84), P(-2.04, t - 0.15, 0.84)], 1);
}
const CARC = ['#e8e8e6', '#2b2e33', '#8c9196', '#5e6469', '#27425f', '#7a1f1f', '#c9ccce', '#3a4a3c', '#1c2f4c'];
function yardThings(mb, H, R) {
  const M = H.rects[0], { F } = roofOf(H, M), free = (x, z, m) => !houseAt(x, z, m) && !nearRoad(x, z, m) && fineCell(x, z) < 0;
  if (H.drive && R() < 0.6) { const D = H.drive, y = H.yard; let x = D.x, z = D.z, dx = D.ux, dz = D.uz; if (y && R() < 0.6) { dx = F.ax; dz = F.az; [x, z] = at2(F, 0, (F.b + 3.1) * y.t); } if (R() < 0.5) { dx = -dx; dz = -dz; } if (free(x, z, 1.1) && free(x + dx * 2.2, z + dz * 2.2, 0.6) && free(x - dx * 2.2, z - dz * 2.2, 0.6)) { standCar(mb, x, z, dx, dz, pickOf(R, CARC)); H.car = [x, z]; } }
  const e = R() < 0.5 ? 1 : -1; if (M.join) return;
  if (R() < 0.55) { const [x, z] = at2(F, (F.a + 0.5) * e, F.b * 0.4); if (free(x, z, 0.1)) for (let k = 0; k < 3; k++) { const [u, v] = at2(F, (F.a + 0.5) * e, F.b * 0.4 - k * 0.68); if (!free(u, v, 0.1)) continue; const g = groundHeight(u, v); mb.set(['#2f3335', '#2f6a3a', '#5a3d26'][k], NL.plain).box(u, v, F.bx, F.bz, 0.27, 0.3, g + 0.04, g + 1.0, 2); mb.set(['#26292b', '#28592f', '#4b331f'][k], NL.plain).box(u, v, F.bx, F.bz, 0.29, 0.33, g + 1.0, g + 1.07, 2); } }
  if (R() < 0.4) { const [x, z] = at2(F, (F.a + 2.4) * -e, -F.b * 0.3); if (free(x, z, 0.6) && !nearRoad(x, z, 2)) { const g = groundHeight(x, z); mb.set('#a9a79e', NL.conc); for (const q of [-0.6, 0.6]) mb.box(x + F.bx * q, z + F.bz * q, F.bx, F.bz, 0.12, 0.45, g - 0.2, g + 0.4, 2); mb.set('#3d5a43', NL.plain).box(x, z, F.bx, F.bz, 0.95, 0.5, g + 0.4, g + 1.35, 2); mb.box(x, z, F.bx, F.bz, 0.8, 0.38, g + 1.35, g + 1.5, 2); } }
}
const houseTiles = { h: null, d: null };
TILE_PARTS.push((mb, t) => {
  if (!houseTiles.h) { houseTiles.h = binTiles(HOUSES.list.length, (i) => [HOUSES.list[i].cx, HOUSES.list[i].cz]); houseTiles.d = binTiles(DRIVES.list.length, (i) => [DRIVES.list[i].cx, DRIVES.list[i].cz]); }
  mb.casts = 0; for (const i of houseTiles.h[t.id]) houseDetail(mb, HOUSES.list[i]);
  for (const i of houseTiles.d[t.id]) { const D = DRIVES.list[i], y0 = D.H.yard ? 1.4 : 0, s = D.look[1] === NL.gravel ? 4 : D.look[1] === NL.asphalt ? 6 : 2; mb.set(D.look[0], D.look[1], 2); groundPatch(mb, 2, Math.max(2, Math.ceil((D.len - y0) / 2.2)), (u, v) => { const k = lerp(-y0, D.len, v), w = (u * 2 - 1) * (D.w + 0.9 * smoothstep(D.len - 2.6, D.len, k)); return [D.x + D.ux * k - D.uz * w, D.z + D.uz * k + D.ux * w]; }, s, 0.05); }
  mb.casts = 1;
});

// ---------------------------------------------------------------------------
// The crowd: who is where; walking on keep-left tracks, standing in groups, sitting in class, playing
// ---------------------------------------------------------------------------
const PEOPLE = [];
const PM = {}; // the figure meshes: near, mid, far and their shade on the ground
const WARDEN = { x: 72.75, z: 12.58, h: 0.1, height: 1.76 }; // where the crossing warden stands
const BIBS = ['#e8c13c', '#e06a2c'];

// ---- tracks: smooth lines with a point every 0.2 m, its height and heading ------------------------------------------------
const TSTEP = 0.2;
// line parallel to pts, `off` metres to the left of the walking direction; back = there and back again with a turn at both ends
function makeTrack(pts, { off = 0, loop = false, back = false, y = null } = {}) {
  const P = loop ? [...pts, pts[0]] : pts, raw = [];
  for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 0.1)); for (let k = 0; k < n; k++) raw.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]); }
  if (!loop) raw.push(P[P.length - 1]);
  const n = raw.length, W = 7, mid = raw.map((_, i) => { // corners rounded by averaging over 1.4 m
    let sx = 0, sz = 0, m = 0; const w = loop ? W : Math.min(W, i, n - 1 - i);
    for (let k = -w; k <= w; k++) { const q = raw[loop ? (i + k + n) % n : i + k]; sx += q[0]; sz += q[1]; m++; } return [sx / m, sz / m]; });
  const dir = (i) => { const a = mid[loop ? (i - 1 + n) % n : Math.max(0, i - 1)], b = mid[loop ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const side = (s) => mid.map((q, i) => { const [dx, dz] = dir(i); return [q[0] + dz * s, q[1] - dx * s]; });
  let line = side(off);
  if (back) {
    const turn = (i, s) => { const [dx, dz] = dir(i), q = mid[i], o = []; for (let k = 1; k < 12; k++) { const a = (k / 12) * Math.PI, c = Math.cos(a) * off * s, f = Math.sin(a) * off * s; o.push([q[0] + dz * c + dx * f, q[1] - dx * c + dz * f]); } return o; };
    line = [...line, ...turn(n - 1, 1), ...side(-off).reverse(), ...turn(0, -1)];
  }
  const closed = loop || back, T = sampleLine(line, closed, y);
  return dodge(T, y) ? sampleLine(T.C, closed, y) : T;
}
function sampleLine(line, closed, y) {
  const C = closed ? [...line, line[0]] : line, cum = [0];
  for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const L = cum[cum.length - 1], m = Math.max(2, Math.round(L / TSTEP)), T = { L, m, closed, X: new Float32Array(m + 1), Z: new Float32Array(m + 1), Y: new Float32Array(m + 1), H: new Float32Array(m + 1), B: new Float32Array(m + 1) };
  for (let i = 0, k = 1; i <= m; i++) { const s = (i / m) * L; while (k < cum.length - 1 && cum[k] < s) k++; const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1); T.X[i] = lerp(C[k - 1][0], C[k][0], t); T.Z[i] = lerp(C[k - 1][1], C[k][1], t); }
  for (let i = 0; i <= m; i++) { const a = closed ? (i - 1 + m) % m : Math.max(0, i - 1), b = closed ? (i + 1) % m : Math.min(m, i + 1); T.H[i] = Math.atan2(T.X[b] - T.X[a], T.Z[b] - T.Z[a]); T.Y[i] = y ?? walkY(T.X[i], T.Z[i]); }
  for (let i = 0; i <= m; i++) { const d = turnTo(T.H[closed ? (i + m - 2) % m : Math.max(0, i - 2)], T.H[closed ? (i + 2) % m : Math.min(m, i + 2)]); T.B[i] = clamp(1 - Math.abs(d) * 0.42, 0.5, 1); } // slower round tight bends
  return T;
}
// is there room for somebody to stand or walk here? (walls, furniture, trees, posts, other people who stand about)
function takenAt(x, z, y, r = 0.29) {
  const inside = PEOPLE.firstIndoor !== undefined;
  if (inside || insideFoot(x, z)) for (let k = 0; k < 8; k++) if (wallAt(x + Math.cos(k * 0.7854) * r, z + Math.sin(k * 0.7854) * r, y)) return true;
  if (!inside) { if (siteBlocked(x, z)) return true; for (const t of TREE_SITE) if ((t.x - x) ** 2 + (t.z - z) ** 2 < (r + 0.2) ** 2) return true; }
  if (!SITMAP.size) propTop(x, z, 0, 1);
  for (const it of SITMAP.get(Math.floor(x / 2) * 4099 + Math.floor(z / 2)) || []) {
    const B = PROP.defs[it.name].geo.boundingBox, S = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s]; if (it.y + B.max.y * S[1] < y + 0.14 || it.y + B.min.y * S[1] > y + 1.8) continue;
    const c = Math.cos(it.rot), s = Math.sin(it.rot), dx = x - it.x, dz = z - it.z, a = dx * c - dz * s, b = dx * s + dz * c;
    if (a > B.min.x * S[0] - r && a < B.max.x * S[0] + r && b > B.min.z * S[2] - r && b < B.max.z * S[2] + r) return true;
  }
  for (const p of PEOPLE) if (p.kind === 'idle' && Math.abs(p.y - y) < 1 && (p.x - x) ** 2 + (p.z - z) ** 2 < (r + 0.42) ** 2) return true;
  return false;
}
// bends a track round whatever stands in its way, by at most 1.3 m to either side; true if it had to
function dodge(T, y) {
  const M = Math.floor(T.m / 2), J = 8, W = 2 * J + 1, hit = new Uint8Array(M), at = (i, j, r) => { const k = i * 2, o = j * 0.16; return takenAt(T.X[k] + Math.cos(T.H[k]) * o, T.Z[k] - Math.sin(T.H[k]) * o, T.Y[k], r); };
  let any = false, start = 0; for (let i = 0; i < M; i++) if (at(i, 0)) { hit[i] = 1; any = true; }
  if (!any) return false;
  const near = (i) => { for (let k = -11; k <= 11; k++) { const q = T.closed ? (i + k + M) % M : i + k; if (hit[q]) return true; } return false; }, act = Array.from({ length: M }, (_, i) => near(i));
  if (T.closed) { start = act.indexOf(false); if (start < 0) start = 0; }
  const cost = new Float32Array(M * W), from = new Int8Array(M * W);
  for (let n = 0; n < M; n++) {
    const i = (start + n) % M;
    for (let j = -J; j <= J; j++) {
      const c = act[i] ? Math.abs(j) * 0.04 + (at(i, j) ? 40 : at(i, j, 0.38) ? 1 : 0) : j ? 1e6 : 0; let best = n ? 1e9 : 0, b = 0;
      if (n) for (let d = -1; d <= 1; d++) if (Math.abs(j + d) <= J) { const v = cost[(n - 1) * W + j + d + J] + (d ? 0.05 : 0); if (v < best) { best = v; b = d; } }
      cost[n * W + j + J] = c + best; from[n * W + j + J] = b;
    }
  }
  const off = new Float32Array(M); let j = 0; for (let k = -J, best = 1e9; k <= J; k++) if (cost[(M - 1) * W + k + J] < best) { best = cost[(M - 1) * W + k + J]; j = k; }
  for (let n = M - 1; n >= 0; n--) { off[(start + n) % M] = j * 0.16; j += from[n * W + j + J]; }
  for (let r = 0; r < 3; r++) { const o = off.slice(); for (let i = 0; i < M; i++) off[i] = 0.25 * o[(i - 1 + M) % M] + 0.5 * o[i] + 0.25 * o[(i + 1) % M]; }
  T.C = []; for (let i = 0; i < M; i++) T.C.push([T.X[i * 2] + Math.cos(T.H[i * 2]) * off[i], T.Z[i * 2] - Math.sin(T.H[i * 2]) * off[i]]);
  if (!T.closed) T.C.push([T.X[T.m], T.Z[T.m]]);
  return true;
}
// the nearest free place to stand
function freeSpot(x, z, y, ok = () => true) {
  for (let r = 0; r < 2; r += 0.12) for (let k = 0; k < (r ? 12 : 1); k++) { const a = k * 0.5236 + r, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (!takenAt(px, pz, y, 0.31) && ok(px, pz)) return [px, pz]; }
  return null;
}
const turnTo = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
function onTrack(p) { // put a walker where their distance along the track says
  const T = p.track, q = T.closed ? ((p.d % T.L) + T.L) % T.L : clamp(p.d, 0, T.L), f = (q / T.L) * T.m, i = Math.min(T.m - 1, Math.floor(f)), k = f - i;
  p.x = lerp(T.X[i], T.X[i + 1], k); p.z = lerp(T.Z[i], T.Z[i + 1], k); p.y = lerp(T.Y[i], T.Y[i + 1], k); p.h = T.H[i] + turnTo(T.H[i], T.H[i + 1]) * k; p.bend = T.B[i];
  if (p.lat) { p.x += Math.cos(p.h) * p.lat; p.z -= Math.sin(p.h) * p.lat; p.h += p.veer || 0; } // a step aside
}

// ---- people ----------------------------------------------------------------------------------------------------------------
// kind: 'path' (track, d), 'idle' (stands; style), 'sit' (seat), 'play' (area), 'bus' (gets off the bus and walks in)
function addPerson(o) {
  const p = Object.assign({ x: 0, z: 0, y: 0, h: 0, kind: 'idle', speed: 1.3, phase: rnd() * 6, visible: true, held: 0, shade: 1, v: 0, turn: 0, lod: 2, due: 0 }, o);
  p.student = o.student ?? rnd() < 0.82;
  p.i = PEOPLE.length; roomForPerson(p.i); PEOPLE.push(p);
  p.hasBag = p.student && !o.noBag && !o.kit && rnd() < 0.7;
  p.indoor = PEOPLE.firstIndoor !== undefined; p.lv = p.indoor ? LVL_GROUP(p.y) : 0;
  dressPerson(p, Object.assign({ hat: !p.indoor }, o));
  if (p.kind === 'sit') { p.shade = 0; sitPose(p, o.seat, o.style); } else if (p.kind === 'idle') standPose(p, o.style || 'relaxed'); else {
    const q = rnd(); // how they walk, and how they stand when they have to wait
    p.gait = p.kind === 'play' ? 'walk' : p.hasBag && q < 0.34 ? 'strap' : q > 0.9 ? 'phone' : !p.hasBag && q > 0.68 ? 'folder' : 'walk';
    standPose(p, p.gait === 'strap' ? 'relaxed' : p.gait === 'walk' ? 'relaxed' : p.gait); p.rest = FIG.P.slice(p.i * PROW, p.i * PROW + PJ);
    if (p.track) onTrack(p);
  }
  if (p.kind === 'idle' && o.y === undefined) p.y = walkY(p.x, p.z);
  placeFigure(p);
  return p;
}
// people who stay where they are: breathing, glances, writing, talking with the hands, now and then a hand goes up
function liven(p, t) {
  const o = p.o, b = o.base, f = p.phase, g = Math.sin(t * 0.31 + f * 3) + 0.6 * Math.sin(t * 0.173 + f * 7), st = p.style;
  let yaw = b.head[0] + 7 * g, nod = b.head[1] + 2.5 * Math.sin(t * 0.47 + f * 5);
  if (p.look !== undefined) { const u = st === 'write' || st === 'keys' ? smoothstep(0.75, 0.95, Math.sin(t * 0.21 + f * 9)) : st === 'talk' ? smoothstep(0.4, 0.7, Math.sin(t * 0.16 + f)) : smoothstep(-0.7, -0.4, Math.sin(t * 0.19 + f * 4)); yaw = lerp(yaw, p.look + 3 * g, u); nod = lerp(nod, 2, u); } // looks up at the teacher
  if (p.with) { const q = p.with[Math.floor((t * 0.22 + f) % p.with.length)]; p.gaze = (p.gaze ?? 0) + (q - (p.gaze ?? 0)) * 0.12; yaw = p.gaze + 2 * g; } // looks at whoever is talking
  o.head[0] = yaw; o.head[1] = nod; o.chest[1] = b.chest[1] + 0.5 * Math.sin(t * 1.6 + f); o.chest[0] = b.chest[0] + 1.5 * Math.sin(t * 0.13 + f);
  if (b.hipX !== undefined) o.hip[0] = b.hipX + 0.006 * Math.sin(t * 0.37 + f);
  if (st === 'write') { const w = Math.sin(t * 0.21 + f * 9) < 0.6 ? 1 : 0; o.R.w[0] = b.R[0] + 0.022 * Math.sin(t * 0.7 + f) + 0.004 * w * Math.sin(t * 11); o.R.w[2] = b.R[2] + 0.003 * w * Math.sin(t * 13 + f); }
  if (st === 'keys') { o.R.w[1] = b.R[1] + 0.004 * Math.max(0, Math.sin(t * 7 + f)); o.L.w[1] = b.L[1] + 0.004 * Math.max(0, Math.sin(t * 8.3 + f)); }
  if (st === 'talk' && b.R) { const m = 0.5 + 0.5 * Math.sin(t * 0.5 + f * 2); o.R.w[1] = b.R[1] + (p.kind === 'sit' && p.o.rest ? 0.05 * m * (0.6 + 0.4 * Math.sin(t * 2.6 + f)) : 0.05 * m * Math.sin(t * 2.6 + f)); o.R.w[0] = b.R[0] + 0.03 * m * Math.sin(t * 1.9); }
  if (p.asks && o.rest) { // hand up: from the desk to above the head and back
    const u = smoothstep(0.9, 0.97, Math.sin(t * 0.14 + f * 11)), R = o.R, a = o.rest, y = o.hip[1] + 0.98, z = o.hip[2] + 0.1;
    if (u > 0 || p.up) { p.up = u > 0; R.w[0] = lerp(a.w[0], -0.2, u); R.w[1] = lerp(a.w[1], y, u); R.w[2] = lerp(a.w[2], z, u); R.ey = u > 0.02 ? null : p.ey0; R.p = [-1, -0.25 * (1 - u), 0.1 * u]; R.f = [lerp(a.f[0], 0.05, u), lerp(a.f[1], 1, u), lerp(a.f[2], 0.05, u)]; R.n = [lerp(a.n[0], 0.1, u), lerp(a.n[1], 0, u), lerp(a.n[2], 1, u)]; R.up = 0.03 * u; }
  }
  solvePose(p.T, o, p.i * PROW);
}

// ---- movement ---------------------------------------------------------------------------------------------------------------
const WALKERS = [];
// how fast a walker may go without treading on the heels of someone ahead; both step aside when their ways cross
function clearAhead(p, vmax) {
  const h = p.h - (p.veer || 0), sx = Math.sin(h), sz = Math.cos(h); let v = vmax, side = 0;
  for (const q of WALKERS) {
    if (q === p || !q.visible || Math.abs(q.y - p.y) > 1) continue;
    const rx = q.x - p.x, rz = q.z - p.z, d2 = rx * rx + rz * rz; if (d2 > 14) continue;
    const ahead = rx * sx + rz * sz, left = rx * sz - rz * sx, along = Math.sin(q.h) * sx + Math.cos(q.h) * sz;
    if (ahead < 0) continue;
    if (along > 0.6 && Math.abs(left) < 0.5) { v = Math.min(v, Math.max(0, (ahead - 0.95) * 1.5 + q.v * 0.6)); continue; } // same way: keep a distance
    const wx = q.v * Math.sin(q.h) - vmax * sx, wz = q.v * Math.cos(q.h) - vmax * sz, w2 = wx * wx + wz * wz, tc = w2 > 1e-4 ? clamp(-(rx * wx + rz * wz) / w2, 0, 2.6) : 0, mx = rx + wx * tc, mz = rz + wz * tc, gap = Math.sqrt(mx * mx + mz * mz);
    if (gap > 0.8) continue;
    const l = mx * sz - mz * sx; side += (l > 0.02 || (l > -0.02 && left > 0) ? -1 : 1) * (0.8 - gap); // passes on my left: step to the right
    if (gap < 0.55 && p.i > q.i && along > -0.7) v = Math.min(v, tc < 1.4 ? vmax * 0.25 : vmax * 0.6); // the later one slows down as well
  }
  if (MODE === 'walk' && Math.abs(walk.y - p.y) < 1) { const rx = walk.x - p.x, rz = walk.z - p.z, a = rx * sx + rz * sz, l = rx * sz - rz * sx; if (a > 0 && a < 2.2 && Math.abs(l) < 0.62) { side += l > 0 ? -0.5 : 0.5; if (a < 0.95) v = 0; } }
  p.latTo = clamp(side * 0.8, -0.42, 0.42);
  return v;
}
function stepWalker(p, dt) {
  const want = clearAhead(p, p.speed * (p.bend ?? 1)), l0 = p.lat || 0;
  p.v += clamp(want - p.v, -3.2 * dt, 1.8 * dt); p.d += p.v * dt;
  p.lat = l0 + clamp(p.latTo - l0, -0.55 * dt, 0.55 * dt) * clamp(p.v, 0.3, 1); if (Math.abs(p.lat) < 0.003 && !p.latTo) p.lat = 0;
  const veer = p.v > 0.2 ? clamp((p.lat - l0) / (dt * p.v || 1), -0.45, 0.45) : 0; p.veer = (p.veer || 0) + (veer - (p.veer || 0)) * Math.min(1, dt * 6);
  onTrack(p); p.turn += (p.v * dt) / (STRIDE.walk * p.s);
}
function stepPlayer(p, dt) {
  const a = p.area; let vx = 0, vz = 0;
  if (p.wait > 0) { p.wait -= dt; if (p.ball) p.face = Math.atan2(p.ball.x - p.x, p.ball.z - p.z); } else {
    const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
    if (d < 0.5) { p.wait = rr(0.2, 1.8); const b = p.ball; if (b && rnd() < 0.6) { p.tx = clamp(b.x + rr(-6, 6), a[0], a[1]); p.tz = clamp(b.z + rr(-5, 5), a[2], a[3]); } else { p.tx = rr(a[0], a[1]); p.tz = rr(a[2], a[3]); } } else { const s = p.speed * Math.min(1, d / 1.5); vx = (dx / d) * s; vz = (dz / d) * s; }
  }
  for (const q of p.team) { // keep clear of each other
    if (q === p) continue; const rx = p.x - q.x, rz = p.z - q.z, d = Math.hypot(rx, rz); if (d < 1.5 && d > 1e-3) { const k = ((1.5 - d) / d) * 2.6; vx += rx * k; vz += rz * k; }
  }
  const e = Math.min(1, dt * 3.2); p.vx = (p.vx || 0) + (vx - (p.vx || 0)) * e; p.vz = (p.vz || 0) + (vz - (p.vz || 0)) * e;
  p.x += p.vx * dt; p.z += p.vz * dt; p.v = Math.hypot(p.vx, p.vz);
  for (const q of p.team) if (q !== p) { const rx = p.x - q.x, rz = p.z - q.z, d = Math.hypot(rx, rz); if (d < 0.7 && d > 1e-3) { const k = ((0.7 - d) / d) * 0.5; p.x += rx * k; p.z += rz * k; } } // never into one another
  p.x = clamp(p.x, a[0], a[1]); p.z = clamp(p.z, a[2], a[3]);
  const to = p.v > 0.4 ? Math.atan2(p.vx, p.vz) : p.face ?? p.h; p.h += clamp(turnTo(p.h, to), -7 * dt, 7 * dt);
  p.y = p.floor ?? walkY(p.x, p.z);
  p.turn += (p.v * dt) / ((p.v > 2 ? STRIDE.run : STRIDE.walk) * p.s);
}
const _fr = new THREE.Frustum(), _fpm = new THREE.Matrix4(), _fs = new THREE.Sphere(V3(), 1.15);
function updatePeople(dt, t) {
  const n = INTERIOR_ON || PEOPLE.firstIndoor === undefined ? PEOPLE.length : PEOPLE.firstIndoor, walking = MODE === 'walk', lv = walking ? LVL_GROUP(walk.y + 0.3) : -1, top = CUT.level === 'all' ? 99 : CUT_H[CUT.level] - 0.3;
  camera.updateMatrixWorld(); _fr.setFromProjectionMatrix(_fpm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const c = camera.position, ids = FIG.meshes.map((m) => m.geometry.attributes.aPid.array), shade = PM.blob.geometry.attributes.aPid.array, cnt = [0, 0, 0]; let ns = 0;
  for (let j = 0; j < n; j++) {
    const p = PEOPLE[j];
    if (p.kind === 'path') stepWalker(p, dt);
    else if (p.kind === 'play') stepPlayer(p, dt);
    else if (p.kind === 'bus') {
      if (p.state !== 'walk') continue;
      if (p.d < 0) { p.d += p.speed * dt; p.visible = p.d >= 0; if (!p.visible) continue; }
      stepWalker(p, dt); if (p.d >= p.track.L - 0.05) { p.state = 'in'; p.visible = false; continue; }
    }
    // draw it? how detailed?
    const dx = p.x - c.x, dy = p.y + 1 - c.y, dz = p.z - c.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (p.indoor && (p.y > top || (walking && (p.lv === lv ? d > 42 : Math.abs(p.lv - lv) > 1 || d > 10)))) continue;
    _fs.center.set(p.x, p.y + 0.9, p.z); if (!_fr.intersectsSphere(_fs)) continue;
    const e = p.lod; p.lod = d < FIG_NEAR + (e === 0 ? 1 : 0) ? 0 : d < FIG_MID + (e < 2 ? 1.5 : 0) ? 1 : 2;
    const mover = p.kind === 'path' || p.kind === 'play' || p.kind === 'bus';
    if (mover) {
      const run = p.v > 2; if (p.lod < 2 || ((FRAME_NO + j) & 1) || dt > 0.03) playClip(p, CLIPS[run ? 'run' : p.gait], p.turn + p.phase, clamp((p.v - 0.05) / (run ? 0.5 : 0.7), 0, 1));
      placeFigure(p);
    } else if (p.lod < 2 && FRAME_NO >= p.due) { liven(p, t); p.due = FRAME_NO + (p.lod ? 5 : 2) + (j % 2); }
    ids[p.lod][cnt[p.lod]++] = p.i; if (p.shade && d < 60) shade[ns++] = p.i;
  }
  for (let k = 0; k < 3; k++) showSome(FIG.meshes[k], cnt[k]);
  showSome(PM.blob, ns); FIG.drawn = cnt[0] + cnt[1] + cnt[2];
  if (FIG.poseNew) { FIG.pose.needsUpdate = true; FIG.poseNew = false; }
  if (FIG.whoNew) { FIG.who.needsUpdate = true; FIG.whoNew = false; }
  _tv.copy(sun.position).sub(sun.target.position); const h = Math.hypot(_tv.x, _tv.z) || 1; // where the shadows fall
  MAT.peopleBlob.userData.sun.value.set(-_tv.x / h, -_tv.z / h, Math.min(3.2, h / Math.max(_tv.y, 1)), 0.5 * clamp(sun.intensity / 2.2, 0, 1));
}
function showSome(m, n) {
  m.visible = n > 0; if (!n) return;
  const a = m.geometry.attributes.aPid; m.geometry.instanceCount = n; a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true;
}

// ---- who is where --------------------------------------------------------------------------------------------------------------
function group(x, z, n, o = {}) { // people standing together, turned to each other
  const r = n < 3 ? 0.6 : 0.62 + n * 0.055; let G0 = [];
  for (let k = 0; k < 60; k++) { // looks for a free place round the wanted one
    const a0 = rnd() * 6, cx = x + rr(-1, 1) * k * 0.04, cz = z + rr(-1, 1) * k * 0.04; G0 = [];
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 2 * Math.PI + rr(-0.12, 0.12), px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r; G0.push([px, pz, Math.atan2(cx - px, cz - pz) + rr(-0.2, 0.2)]); }
    if (G0.every(([px, pz]) => !takenAt(px, pz, walkY(px, pz), 0.3))) break;
  }
  G0.forEach(([px, pz, h], i) => {
    const p = addPerson(Object.assign({ kind: 'idle', x: px, z: pz, h, style: pick(['talk', 'talk', 'relaxed', 'pockets', 'crossed', 'phone2', 'clasped']) }, o));
    p.with = G0.filter((_, k) => k !== i).map(([qx, qz]) => clamp((turnTo(h, Math.atan2(qx - px, qz - pz)) * 180) / Math.PI, -55, 55));
    if (p.hasBag && rnd() < 0.3) standPose(p, 'straps');
  });
}
// off the school bus and in by the main door
const BUS_WALK = [[67.35, 14.2], [67.35, 12.7], [67.9, 10.3], [67.9, 8.6], [66.2, 7.5], [62.2, 7.5], [60, 8.3], [52, 8.25], [40, 8.2], [36.6, 8.7], [34.4, 8.3], [33.05, 6], [33.05, 1], [33.3, -1.6], [34.1, -3.6], [34.1, -5.9], [35.6, -7.6], [37.2, -8.8]];   // through the gate in the rail and round the steps of the east door
function unloadBus() {
  let k = 0;
  for (const p of PEOPLE) if (p.kind === 'bus') { p.state = 'walk'; p.visible = true; p.d = -k * 1.05 - 0.2; p.v = 0; p.lat = 0; k++; }
}
function buildCrowd() {
  const few = (n) => (LOW_POWER ? Math.ceil(n * 0.6) : n), P = PEOPLE;
  makeFigures(LOW_POWER ? 400 : 560); makeClips();
  // out of doors, those who stay put first: the walkers go round them
  for (const [x, z, n] of [[22, -3.5, 4], [26.9, 5.1, 3], [52.4, 6.45, 3], [57.3, -16.9, 3], [87.4, 9.4, 2], [43.6, -51.2, 3], [91.7, -20, 2], [50.2, -24.4, 3], [5.2, -56.8, 2]]) group(x, z, n);
  for (const [x, z, h] of [[63.0, 9.55, 0.2], [64.1, 9.4, -0.3], [65.3, 9.6, 0.1], [66.5, 9.35, 0.5]]) addPerson({ kind: 'idle', x, z, h, student: true, style: pick(['phone', 'pockets', 'straps', 'relaxed', 'phone2']) }); // waiting for the bus
  for (const x of [63.5, 65.7]) addPerson({ kind: 'sit', seat: { h: 0, top: 0.4, desk: 0, edge: 0, ring: 0, free: 0.7, bench: true }, style: pick(['phone', 'talk', 'lap']), x, z: 8.74, h: 0, y: walkY(x, 8.74), student: true, noBag: true });
  courtPeople();
  addPerson(Object.assign({ kind: 'idle', style: 'warden', kit: 'warden', student: false }, WARDEN)); // at the crossing to the old gate
  const spread = (tracks, n, o) => { for (let i = 0; i < n; i++) { const T = tracks[i % tracks.length], k = Math.ceil(n / tracks.length); addPerson(Object.assign({ kind: 'path', track: T, d: ((Math.floor(i / tracks.length) + rr(0.1, 0.8)) / k) * T.L, speed: rr(1.08, 1.45) }, o)); } };
  const there = (pts, off, y) => [makeTrack(pts, { off, back: true, y })], round = (pts, off, y) => [makeTrack(pts, { off, loop: true, y }), makeTrack([...pts].reverse(), { off, loop: true, y })];
  for (const [tr, n] of CROWD_OUT(there, round)) spread(tr, few(n));
  // football on the pitch, basketball on the ballcourt
  const ball = PEOPLE.ball = { x: 40, z: -82, tx: 40, tz: -82 }, side = (n, area, o) => { const T = []; for (let i = 0; i < n; i++) { const p = addPerson(Object.assign({ kind: 'play', area, x: rr(area[0] + 1, area[1] - 1), z: rr(area[2] + 1, area[3] - 1), wait: rr(0, 2), team: T, student: true, noBag: true, kit: 'bib', top: BIBS[i % 2] }, o)); p.tx = rr(area[0], area[1]); p.tz = rr(area[2], area[3]); T.push(p); } };
  side(LOW_POWER ? 10 : 14, [8, 72, -97, -67], { ball, speed: 4 }); side(6, [80.4, 93.7, -89.6, -63.2], { speed: 3.1, kit: 'pe' });
  const lanes = [-0.35, 0.1].map((off) => makeTrack(BUS_WALK, { off }));
  for (let i = 0; i < 12; i++) addPerson({ kind: 'bus', state: 'in', visible: false, track: lanes[i % 2], d: 0, speed: 1.22 + (i % 2) * 0.1, student: true });
  // indoors: classes in session, teachers in front of them, people in the corridors, PE in the hall
  const inClass = new Set(['R.019', 'R.017', 'R.008', 'R.005', 'R.006', 'R.127', 'R.128', 'R.113', 'R.114', 'R.112', 'R.205', 'R.206', 'R.207', 'R.203', 'R.203b', 'R.001', 'R.001a', 'ER.111', 'ER.112', 'R.102', 'R.109', 'R.108', 'ER.S02', 'ER.101', 'ER.003', 'ER.009']);
  PEOPLE.firstIndoor = P.length; // everyone added from here on is indoors
  const fill = LOW_POWER ? 0.4 : 0.7, front = {}, year = {};
  for (const s of STANDS) front[s.room] = s;
  const taught = new Set(), free = new Set(['R.001', 'R.001a', 'ER.003', 'R.203', 'R.203b']);
  for (const s of SEATS) {
    if (!s.staff && (!inClass.has(s.room) || rnd() > fill)) continue; // the staff at the issue desk and the reception are always there
    const fx = Math.cos(s.h) * 0.27, fz = -Math.sin(s.h) * 0.27; if (wallAt(s.x - fx, s.z - fz, s.y) || wallAt(s.x + fz, s.z - fx, s.y) || wallAt(s.x - fz, s.z + fx, s.y)) continue; // a chair pushed against a wall
    const I = seatInfo(s); I.bench = s.bench; if (I.top < 0.25) continue;
    const staff = s.staff || s.room === 'ER.003' || s.room === 'ER.009', T = front[s.room], q = rnd(); year[s.room] = year[s.room] || 1 + Math.floor(rnd() * 6);
    const style = I.screen ? 'keys' : !I.desk ? (q < 0.35 ? 'phone' : q < 0.7 ? 'talk' : 'lap') : free.has(s.room) || staff ? (q < 0.45 ? 'talk' : q < 0.7 ? 'listen' : q < 0.85 ? 'write' : 'chin') : q < 0.42 ? 'write' : q < 0.72 ? 'listen' : q < 0.84 ? 'chin' : q < 0.93 ? 'back' : 'talk';
    const A = T && !free.has(s.room) ? Math.atan2(T.x - s.x, T.z - s.z) : null; if (A !== null) I.turn = style === 'write' ? 1 : turnTo(I.h, A) > 0 ? 1 : -1; else if (style === 'write') I.turn = 1;
    const p = addPerson({ kind: 'sit', seat: I, style, x: s.x, z: s.z, h: I.h, y: s.y, student: !staff, noBag: true, year: year[s.room] });
    if (A !== null) { const a = (turnTo(p.h, A) * 180) / Math.PI; if (Math.abs(a) < 105) p.look = clamp(a, -66, 66); p.asks = style === 'listen' && !(p.side < 0) && rnd() < 0.3; }
    p.ey0 = p.o.R.ey; taught.add(s.room);
  }
  for (const s of STANDS) if (taught.has(s.room)) { const at = freeSpot(s.x, s.z, s.y, (x, z) => (roomAt(x, z, s.y + 0.6) || {}).code === s.room) || [s.x, s.z], q = rnd(), p = addPerson({ kind: 'idle', style: q < 0.3 ? 'talk' : q < 0.5 ? 'point' : q < 0.68 ? 'behind' : q < 0.86 ? 'tablet' : 'relaxed', x: at[0], z: at[1], h: s.h + Math.PI / 2, y: s.y, student: false }); p.with = [-38, 12, 34, -16, 4]; }
  for (const [x, z, h, o] of [[21.6, -33.2, 1.2, { style: 'talk' }], [22.9, -32.4, -1.9, { style: 'crossed', student: false }], [26.4, -34.4, 0.4, { style: 'relaxed' }], [29.4, -31.4, 2.6, { style: 'phone' }]]) { // fitness suite
    const at = freeSpot(x, z, 3.825, (a, b) => (roomAt(a, b, 4.4) || {}).code === 'R.122'); if (at) addPerson(Object.assign({ kind: 'idle', x: at[0], z: at[1], h, y: 3.825, student: true, noBag: true }, o, o.student === false ? null : { kit: 'pe' })); }
  for (const [tr, n] of CROWD_IN(there, round)) spread(tr, LOW_POWER ? Math.ceil(n / 2) : n, { speed: rr(1.0, 1.25) });
  side(LOW_POWER ? 8 : 12, [15.4, 37.4, -27.2, -15.2], { floor: 0, y: 0, speed: 2.6, kit: 'pe' });
  const bm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 9), MAT.white); bm.castShadow = false; bm.name = 'Football'; G.actors.add(bm); PEOPLE.ballMesh = bm;
  for (const p of P) if (p.kind === 'path' || p.kind === 'bus') WALKERS.push(p);
}
// tracks for walkers: [tracks, how many people]
const CROWD_OUT = (there, round) => [
  [there([[12.2, 8.15], [47, 8.3], [60, 8.3], [62.4, 7.45], [66.4, 7.45], [67.6, 8.5], [68.8, 10.4], [70.4, 11.24], [75.4, 11.24], [77.1, 9.95], [78.6, 8.3], [84, 8.2], [89, 7.6], [92.4, 4.2], [94.9, 1.9], [94.9, -1.6], [94.6, -10.6]], 0.42), 14], // footpath, and round to the car park
  [there([[13.5, 8.8], [18.6, 8.5], [21.4, 5.4], [21.4, 1.5], [24.6, -1.8], [30, -5], [37.6, -8.4]], 0.45), 5], // gate to main door
  [there([[16.4, -11.3], [22, -11.0], [30, -11.4], [37.2, -11.1]], 0.45), 4], // along the hall windows
  [there([[35.2, -7.2], [34.1, -5.9], [34.1, -3.6], [30.6, -0.6], [30.1, 1.4], [30.1, 6.4]], 0.4), 4],
  [round([...arcPts(61.86, -18.38, 3.95, -70, 160, 14), [57.4, -20.6], [58.4, -24.6], [61.5, -25.6], [64.2, -24.4]], 0.42), 7], // round the planter in the courtyard
  [there([[48.5, -12.6], [48.6, -21], [51, -26.4], [56, -27.6], [64, -27.6]], 0.42), 5],
  [there([[40.4, -50.4], [43, -51.6], [66, -51.7], [82, -51.6]], 0.36), 7], // behind the school
  [there([[95.8, -51.4], [90, -50.6], [88.4, -45.5]], 0.3), 2], // from the car park to the yard
  [there([[40.6, -51.8], [38, -55], [34, -59.5], [31, -63]], 0.45), 4], // to the pitch
  [there([[-1.6, -45.2], [-1.6, -36], [-2.5, -20], [-2.4, -1.4], [-1.1, 1.3], [1.4, 2.9], [4.4, 3.3]], 0.42), 4], // through the gate beside the east wing
];
const CROWD_IN = (there) => [
  [there([[40.5, -38.45], [66.4, -38.45]], 0.45, 0), 4], [there([[15.0, -39.1], [38.6, -39.1]], 0.45, 0), 3], [there([[9.2, -43.0], [9.2, -6.0]], 0.42, 0), 3],
  [there([[41.7, -15.5], [41.66, -29.8]], 0.33, 0), 4], [there([[41.6, -9.2], [42.0, -13.0]], 0.4, 0), 1], // past the lunch tables to the servery; the lobby
  [there([[11.0, -39.1], [38.8, -39.1]], 0.45, 3.825), 3], [there([[40.5, -38.45], [66.2, -38.45]], 0.45, 3.825), 3],
  [there([[9.2, -46.0], [9.2, -6.0]], 0.42, 3.825), 2], [there([[44.3, -39.6], [66.6, -39.6]], 0.42, 7.65), 2], [there([[76.5, -27.0], [76.5, -17.0]], 0.36, 0), 1], [there([[46.2, 1.95], [74.0, 1.95]], 0.4, 0.76), 2],
];
function updateBall(dt) {
  const b = PEOPLE.ball; if (!b) return;
  let near = null, nd = 1e9; // the nearest player kicks it somewhere new
  for (const p of PEOPLE) if (p.ball) { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < nd) { nd = d; near = p; } if (rnd() < 0.004) { p.tx = b.x + rr(-2, 2); p.tz = b.z + rr(-2, 2); p.wait = 0; } }
  if (near && nd < 0.75) { b.tx = clamp(b.x + rr(-18, 18), 9, 71); b.tz = clamp(b.z + rr(-10, 10), -96, -68); }
  const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
  if (d > 0.05) { const v = Math.min(d, dt * Math.min(12, d * 1.5 + 1)); b.x += (dx / d) * v; b.z += (dz / d) * v; PEOPLE.ballMesh.rotation.x += v * 8 * Math.sign(dz || 1); }
  PEOPLE.ballMesh.position.set(b.x, walkY(b.x, b.z) + 0.13, b.z);
}
// the crossing warden's sign: a red disc with STAD on a pole
HOOK.prefabs.push(() => prefab('stadSign', 'prop', (P) => {
  P.cyl(0, 0, 0.015, -0.98, 0.74, '#e9e9e4', 8); P.cyl(0, 0, 0.018, -0.2, 0.06, '#2a2d31', 8);
  P.cylX(1.0, 0, 0.29, -0.011, 0.011, '#c4161c', 28); for (const s of [-1, 1]) { P.cylX(1.0, 0, 0.27, s * 0.011, s * 0.0125, '#f4d21f', 28); P.cylX(1.0, 0, 0.25, s * 0.0125, s * 0.014, '#c4161c', 28); }
  const bars = { S: [[0, 1, 1, 0.84], [0, 1, 0.58, 0.42], [0, 1, 0.16, 0], [0, 0.24, 1, 0.5], [0.76, 1, 0.5, 0]], T: [[0, 1, 1, 0.84], [0.38, 0.62, 1, 0]], A: [[0, 0.24, 1, 0], [0.76, 1, 1, 0], [0, 1, 1, 0.84], [0, 1, 0.52, 0.36]], D: [[0, 0.24, 1, 0], [0, 0.86, 1, 0.84], [0, 0.86, 0.16, 0], [0.76, 1, 0.9, 0.1]] };
  for (const s of [-1, 1]) ['S', 'T', 'A', 'D'].forEach((k, i) => { for (const [a0, a1, y1, y0] of bars[k]) { const z = (a) => -s * (-0.2 + i * 0.104 + a * 0.086); P.box(s * 0.014, s * 0.016, 0.93 + y0 * 0.14, 0.93 + y1 * 0.14, Math.min(z(a0), z(a1)), Math.max(z(a0), z(a1)), '#ffffff'); } });
}));
HOOK.site.push(() => { const { x, z, h, height } = WARDEN, k = height / 1.7, c = Math.cos(h), n = Math.sin(h), a = -0.335 * k, b = 0.27 * k; putX('stadSign', x + a * c + b * n, walkY(x, z) + 1.21 * k, z - a * n + b * c, h - Math.PI / 2); });
// everyone where they are now, as ordinary meshes for the downloadable model: plain colours, and faces, crests and seams as a thin layer over them
// The file for download gets the people outside, who give the building its scale; the 250 or so indoors would add 18 MB and only stand in the way there.
function peopleForFile() {
  const out = [], paint = new THREE.MeshLambertMaterial({ name: 'people', vertexColors: true }), ink = new THREE.MeshLambertMaterial({ name: 'people_details', map: FIG.map, transparent: true, depthWrite: false });
  for (const inside of [false]) {
    const F = PEOPLE.filter((p) => p.visible && p.indoor === inside).map((p) => bakeFigure(p, 1)), n = F.reduce((s, f) => s + f.n, 0); if (!n) continue;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Uint8Array(n * 4).fill(255), idx = [], P2 = [], N2 = [], U2 = [], I2 = []; let o = 0;
    for (const f of F) {
      pos.set(f.pos, o * 3); nor.set(f.nor, o * 3); for (let i = 0; i < f.n; i++) for (let c = 0; c < 3; c++) col[(o + i) * 4 + c] = Math.round(clamp(f.col[i * 3 + c], 0, 1) * 255);
      const map = new Map(); for (let t = 0; t < f.index.length; t += 3) {
        const T = [f.index[t], f.index[t + 1], f.index[t + 2]]; idx.push(o + T[0], o + T[1], o + T[2]); if (!T.every((v) => f.kind[v])) continue;
        for (const v of T) { if (!map.has(v)) { map.set(v, P2.length / 3); for (let c = 0; c < 3; c++) { P2.push(f.pos[v * 3 + c] + f.nor[v * 3 + c] * 0.0012); N2.push(f.nor[v * 3 + c]); } U2.push(f.uv[v * 2], f.uv[v * 2 + 1]); } I2.push(map.get(v)); }
      }
      o += f.n;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4, true)); g.setIndex(idx);
    const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); d.setAttribute('normal', new THREE.Float32BufferAttribute(N2, 3)); d.setAttribute('uv', new THREE.Float32BufferAttribute(U2, 2)); d.setIndex(I2);
    for (const [q, m, k] of [[g, paint, ''], [d, ink, '_details']]) { const M = new THREE.Mesh(q, m); M.name = (inside ? 'People_inside' : 'People_outside') + k; out.push(M); }
  }
  return out;
}

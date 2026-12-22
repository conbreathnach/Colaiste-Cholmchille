// ---------------------------------------------------------------------------
// The crowd: who is where; walking on keep-left tracks, standing in groups, sitting in class, playing
// ---------------------------------------------------------------------------
const PEOPLE = [];
const PM = {}; // the figure meshes: near, mid, far and their shade on the ground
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
  const closed = loop || back, C = closed ? [...line, line[0]] : line, cum = [0];
  for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const L = cum[cum.length - 1], m = Math.max(2, Math.round(L / TSTEP)), T = { L, m, closed, X: new Float32Array(m + 1), Z: new Float32Array(m + 1), Y: new Float32Array(m + 1), H: new Float32Array(m + 1), B: new Float32Array(m + 1) };
  for (let i = 0, k = 1; i <= m; i++) { const s = (i / m) * L; while (k < cum.length - 1 && cum[k] < s) k++; const t = (s - cum[k - 1]) / (cum[k] - cum[k - 1] || 1); T.X[i] = lerp(C[k - 1][0], C[k][0], t); T.Z[i] = lerp(C[k - 1][1], C[k][1], t); }
  for (let i = 0; i <= m; i++) { const a = closed ? (i - 1 + m) % m : Math.max(0, i - 1), b = closed ? (i + 1) % m : Math.min(m, i + 1); T.H[i] = Math.atan2(T.X[b] - T.X[a], T.Z[b] - T.Z[a]); T.Y[i] = y ?? walkY(T.X[i], T.Z[i]); }
  for (let i = 0; i <= m; i++) { const d = turnTo(T.H[closed ? (i + m - 2) % m : Math.max(0, i - 2)], T.H[closed ? (i + 2) % m : Math.min(m, i + 2)]); T.B[i] = clamp(1 - Math.abs(d) * 0.42, 0.5, 1); } // slower round tight bends
  return T;
}
const turnTo = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
function onTrack(p) { // put a walker where their distance along the track says
  const T = p.track, q = T.closed ? ((p.d % T.L) + T.L) % T.L : clamp(p.d, 0, T.L), f = (q / T.L) * T.m, i = Math.min(T.m - 1, Math.floor(f)), k = f - i;
  p.x = lerp(T.X[i], T.X[i + 1], k); p.z = lerp(T.Z[i], T.Z[i + 1], k); p.y = lerp(T.Y[i], T.Y[i + 1], k); p.h = T.H[i] + turnTo(T.H[i], T.H[i + 1]) * k; p.bend = T.B[i];
}

// ---- people ----------------------------------------------------------------------------------------------------------------
// kind: 'path' (track, d), 'idle' (stands; style), 'sit' (seat), 'play' (area), 'bus' (gets off the bus and walks in)
function addPerson(o) {
  const p = Object.assign({ x: 0, z: 0, y: 0, h: 0, kind: 'idle', speed: 1.3, phase: rnd() * 6, visible: true, held: 0, shade: 1, v: 0, turn: 0, lod: 2, due: 0 }, o);
  p.student = o.student ?? rnd() < 0.82;
  p.i = PEOPLE.length; PEOPLE.push(p);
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
// how fast a walker may go without treading on the heels of someone ahead or walking into someone who crosses
function clearAhead(p, vmax) {
  const sx = Math.sin(p.h), sz = Math.cos(p.h); let v = vmax;
  for (const q of WALKERS) {
    if (q === p || !q.visible || Math.abs(q.y - p.y) > 1) continue;
    const rx = q.x - p.x, rz = q.z - p.z, d2 = rx * rx + rz * rz; if (d2 > 12) continue;
    const ahead = rx * sx + rz * sz;
    if (q.track === p.track) { let g = q.d - p.d; if (p.track.closed) g = ((g % p.track.L) + p.track.L) % p.track.L; if (g > 0 && g < 2) v = Math.min(v, Math.max(0, (g - 0.85) * 1.6)); continue; }
    if (ahead < 0.05 || (q.i > p.i && q.v > 0.2)) continue; // behind, or the other one gives way
    const wx = q.v * Math.sin(q.h) - vmax * sx, wz = q.v * Math.cos(q.h) - vmax * sz, w2 = wx * wx + wz * wz, tc = w2 > 1e-4 ? clamp(-(rx * wx + rz * wz) / w2, 0, 2.4) : 0, mx = rx + wx * tc, mz = rz + wz * tc;
    if (mx * mx + mz * mz < 0.36) v = Math.min(v, tc > 1.3 ? vmax * 0.5 : 0);
  }
  if (MODE === 'walk' && Math.abs(walk.y - p.y) < 1) { const rx = walk.x - p.x, rz = walk.z - p.z, a = rx * sx + rz * sz; if (a > 0 && a < 1.5 && Math.abs(rx * sz - rz * sx) < 0.5) v = 0; }
  if (v < 0.1) { p.wait = (p.wait || 0) + 1; if (p.wait > 240) v = vmax * 0.5; } else if (p.wait > 0) p.wait -= p.wait > 240 ? 0.7 : 4; // nobody waits for ever
  return v;
}
function stepWalker(p, dt) {
  const want = clearAhead(p, p.speed * (p.bend ?? 1));
  p.v += clamp(want - p.v, -3.2 * dt, 1.8 * dt); p.d += p.v * dt; onTrack(p);
  p.turn += (p.v * dt) / (STRIDE.walk * p.s);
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
  p.x = clamp(p.x + p.vx * dt, a[0], a[1]); p.z = clamp(p.z + p.vz * dt, a[2], a[3]); p.v = Math.hypot(p.vx, p.vz);
  const to = p.v > 0.4 ? Math.atan2(p.vx, p.vz) : p.face ?? p.h; p.h += clamp(turnTo(p.h, to), -7 * dt, 7 * dt);
  p.y = p.floor ?? Y_PITCH + (a[0] > 80 ? walkY(p.x, p.z) - Y_PITCH : 0);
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
      if (p.trackOf !== p.path) { p.trackOf = p.path; p.track = makeTrack(p.path.pts, { off: p.off }); p.v = 0; }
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
  const r = n < 3 ? 0.6 : 0.62 + n * 0.055, a0 = rnd() * 6, G0 = [];
  for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 2 * Math.PI + rr(-0.12, 0.12), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, h = Math.atan2(x - px, z - pz) + rr(-0.2, 0.2); G0.push([px, pz, h]); }
  G0.forEach(([px, pz, h], i) => {
    const p = addPerson(Object.assign({ kind: 'idle', x: px, z: pz, h, style: pick(['talk', 'talk', 'relaxed', 'pockets', 'crossed', 'phone2', 'clasped']) }, o));
    p.with = G0.filter((_, k) => k !== i).map(([qx, qz]) => clamp((turnTo(h, Math.atan2(qx - px, qz - pz)) * 180) / Math.PI, -55, 55));
    if (p.hasBag && rnd() < 0.3) standPose(p, 'straps');
  });
}
function buildCrowd() {
  const few = (n) => (LOW_POWER ? Math.ceil(n * 0.6) : n), P = PEOPLE;
  makeFigures(LOW_POWER ? 400 : 560); makeClips();
  // walkers out of doors: footpath, plaza, ring, back of the school, path to the pitch
  const spread = (tracks, n, o) => { for (let i = 0; i < n; i++) { const T = tracks[i % tracks.length], k = Math.ceil(n / tracks.length); addPerson(Object.assign({ kind: 'path', track: T, d: ((Math.floor(i / tracks.length) + rr(0.1, 0.8)) / k) * T.L, speed: rr(1.08, 1.45) }, o)); } };
  const there = (pts, off, y) => [makeTrack(pts, { off, back: true, y })], round = (pts, off, y) => [makeTrack(pts, { off, loop: true, y }), makeTrack([...pts].reverse(), { off, loop: true, y })];
  for (const [tr, n] of CROWD_OUT(there, round)) spread(tr, few(n));
  for (const [x, z, n] of [[22, -3.5, 4], [29, 5.5, 3], [47, 4, 3], [66, -14, 3], [64.5, 9.3, 4], [78, 9.2, 2], [40, -48.8, 3], [88.5, -22, 2], [57, -24, 3], [12, -48.8, 2]]) group(x, z, n);
  addPerson({ kind: 'idle', style: 'warden', kit: 'warden', student: false, x: 72.75, z: 12.35, h: 0.1, height: 1.76 }); // at the crossing to the old gate
  // football on the pitch, basketball on the ballcourt
  const ball = PEOPLE.ball = { x: 40, z: -82, tx: 40, tz: -82 }, side = (n, area, o) => { const T = []; for (let i = 0; i < n; i++) { const p = addPerson(Object.assign({ kind: 'play', area, x: rr(area[0] + 1, area[1] - 1), z: rr(area[2] + 1, area[3] - 1), wait: rr(0, 2), team: T, student: true, noBag: true, kit: 'bib', top: BIBS[i % 2] }, o)); p.tx = rr(area[0], area[1]); p.tz = rr(area[2], area[3]); T.push(p); } };
  side(LOW_POWER ? 10 : 14, [8, 72, -97, -67], { ball, speed: 4 }); side(6, [81, 93.8, -89, -67], { speed: 3.1, kit: 'pe' });
  for (let i = 0; i < 12; i++) addPerson({ kind: 'bus', state: 'in', visible: false, speed: rr(1.2, 1.4), student: true });
  // indoors: classes in session, teachers in front of them, people in the corridors, PE in the hall
  const inClass = new Set(['R.019', 'R.017', 'R.008', 'R.005', 'R.006', 'R.127', 'R.128', 'R.113', 'R.114', 'R.112', 'R.205', 'R.206', 'R.207', 'R.203', 'R.203b', 'R.001', 'ER.111', 'ER.112', 'R.102', 'R.109', 'R.108', 'ER.S02', 'ER.101', 'ER.003', 'ER.009']);
  PEOPLE.firstIndoor = P.length; // everyone added from here on is indoors
  const fill = LOW_POWER ? 0.4 : 0.7, front = {}, year = {};
  for (const s of STANDS) front[s.room] = s;
  const taught = new Set(), free = new Set(['R.001', 'ER.003', 'R.203', 'R.203b']);
  for (const s of SEATS) {
    if (!inClass.has(s.room) || rnd() > fill) continue;
    const I = seatInfo(s); I.bench = s.bench; if (I.top < 0.25) continue;
    const staff = s.room === 'ER.003' || s.room === 'ER.009', T = front[s.room], q = rnd(); year[s.room] = year[s.room] || 1 + Math.floor(rnd() * 6);
    const style = I.screen ? 'keys' : !I.desk ? (q < 0.35 ? 'phone' : q < 0.7 ? 'talk' : 'lap') : free.has(s.room) || staff ? (q < 0.45 ? 'talk' : q < 0.7 ? 'listen' : q < 0.85 ? 'write' : 'chin') : q < 0.42 ? 'write' : q < 0.72 ? 'listen' : q < 0.84 ? 'chin' : q < 0.93 ? 'back' : 'talk';
    const p = addPerson({ kind: 'sit', seat: I, style, x: s.x, z: s.z, h: I.h, y: s.y, student: !staff, noBag: true, year: year[s.room] });
    if (T && !free.has(s.room)) { const a = (turnTo(I.h, Math.atan2(T.x - s.x, T.z - s.z)) * 180) / Math.PI; if (Math.abs(a) < 100) p.look = clamp(a, -58, 58); p.asks = style === 'listen' && rnd() < 0.3; }
    p.ey0 = p.o.R.ey; taught.add(s.room);
  }
  for (const s of STANDS) if (taught.has(s.room)) { const q = rnd(), p = addPerson({ kind: 'idle', style: q < 0.3 ? 'talk' : q < 0.5 ? 'point' : q < 0.68 ? 'behind' : q < 0.86 ? 'tablet' : 'relaxed', x: s.x, z: s.z, h: s.h + Math.PI / 2, y: s.y, student: false }); p.with = [-38, 12, 34, -16, 4]; }
  for (const [tr, n] of CROWD_IN(there, round)) spread(tr, LOW_POWER ? Math.ceil(n / 2) : n, { speed: rr(1.0, 1.25) });
  side(LOW_POWER ? 8 : 12, [15.4, 37.4, -27.2, -15.2], { floor: 0, y: 0, speed: 2.6, kit: 'pe' });
  const bm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 9), MAT.white); bm.castShadow = false; bm.name = 'Football'; G.actors.add(bm); PEOPLE.ballMesh = bm;
  for (const p of P) if (p.kind === 'path' || p.kind === 'bus') WALKERS.push(p);
}
// tracks for walkers: [tracks, how many people]
const CROWD_OUT = (there, round) => [
  [there([[5, 9.0], [20, 8.6], [45, 8.9], [70, 8.7], [95, 9.0]], 0.5), 10],
  [there([[9, 6.5], [16, 4.2], [24, 1.5], [31, -3.5], [37.6, -8.0]], 0.5), 6],
  [round([[15.5, -6.5], [36.5, -6.5], [36.5, 1.0], [15.5, 1.0]], 0.5), 8],
  [round(arcPts(61.5, -18.4, 7.4, 0, 360, 20).slice(0, 20), 0.5), 8],
  [round([[48.6, -14], [55, -13], [62, -11], [70, -12.5], [73, -20], [70, -27], [52, -27], [48.6, -22]], 0.5), 6],
  [there([[96.2, -13.5], [94, -6], [95, 1.2], [88, 5.5], [80.5, 7.9]], 0.45), 4],
  [there([[-2, -50.8], [30, -51.2], [60, -50.8], [84, -50.6]], 0.45), 6],
  [there([[87.8, -44], [88.2, -30], [88.4, -12], [88, -8.5]], 0.45), 3],
  [there([[20, -49.5], [21, -54], [25, -58.5], [31, -63]], 0.45), 4],
  [there([[-2.4, -46], [-2.5, -20], [-2.4, 0.2], [2, 6]], 0.45), 3],
];
const CROWD_IN = (there) => [
  [there([[40.5, -38.45], [66.4, -38.45]], 0.45, 0), 4], [there([[15.0, -39.1], [38.6, -39.1]], 0.45, 0), 3], [there([[9.2, -44.0], [9.2, -6.0]], 0.42, 0), 3], [there([[42.0, -13.2], [42.0, -7.9]], 0.42, 0), 2],
  [there([[40.6, -36], [46.2, -36], [46.2, -15.5], [40.6, -15.5]], 0.42, 0), 3], [there([[11.0, -39.1], [38.8, -39.1]], 0.45, 3.825), 3], [there([[40.5, -38.45], [66.2, -38.45]], 0.45, 3.825), 3],
  [there([[9.2, -46.0], [9.2, -6.0]], 0.42, 3.825), 2], [there([[44.3, -40.05], [66.6, -40.05]], 0.42, 7.65), 2], [there([[76.5, -27.5], [76.5, -17.0]], 0.4, 0), 1], [there([[46.0, 1.95], [74.0, 1.95]], 0.42, 0.6), 2],
];
function updateBall(dt) {
  const b = PEOPLE.ball; if (!b) return;
  let near = null, nd = 1e9; // the nearest player kicks it somewhere new
  for (const p of PEOPLE) if (p.ball) { const d = Math.hypot(p.x - b.x, p.z - b.z); if (d < nd) { nd = d; near = p; } if (rnd() < 0.004) { p.tx = b.x + rr(-2, 2); p.tz = b.z + rr(-2, 2); p.wait = 0; } }
  if (near && nd < 0.75) { b.tx = clamp(b.x + rr(-18, 18), 9, 71); b.tz = clamp(b.z + rr(-10, 10), -96, -68); }
  const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
  if (d > 0.05) { const v = Math.min(d, dt * Math.min(12, d * 1.5 + 1)); b.x += (dx / d) * v; b.z += (dz / d) * v; PEOPLE.ballMesh.rotation.x += v * 8 * Math.sign(dz || 1); }
  PEOPLE.ballMesh.position.set(b.x, Y_PITCH + 0.13, b.z);
}

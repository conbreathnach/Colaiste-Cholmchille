// ---------------------------------------------------------------------------
// The courtyard (landscape plan 1020, site layout plan 1010): the straight stone wall in front of the garden, three granite steps to sit on
// round a planter, and a standing stone in the garden. Outlines and levels: COURTYARD in 39-levels.js; the ramps beside the wing: courtRamps()
// ---------------------------------------------------------------------------
const COURT_STONE = [61.9, -9.6];
function buildCourt(S) { // at real heights
  const { R, a0, tread: T, pot, walls, wallTop } = COURTYARD, rad = Math.PI / 180, up = V3(0, 1, 0), low = -0.45, size = 1.3;
  const at = (r, a, y) => { const [x, z] = COURT_AT(r, a); return V3(x, y, z); }, out = (a, s = 1) => V3(Math.cos(a * rad) * s, 0, Math.sin(a * rad) * s);
  const level = (key, r0, r1, a, b, y) => { const m = ((r0 + r1) / 2) * rad; uvQuad(S, key, [at(r0, a, y), at(r0, b, y), at(r1, b, y), at(r1, a, y)], [[a * m, r0], [b * m, r0], [b * m, r1], [a * m, r1]], size, up); };
  const round = (key, r, a, b, y0, y1, s) => { const m = r * rad; uvQuad(S, key, [at(r, a, y0), at(r, b, y0), at(r, b, y1), at(r, a, y1)], [[a * m, y0], [b * m, y0], [b * m, y1], [a * m, y1]], size, out((a + b) / 2, s)); }; // s: -1 faces the planter
  const end = (key, a, r0, r1, y0, y1, s) => uvQuad(S, key, [at(r0, a, y0), at(r1, a, y0), at(r1, a, y1), at(r0, a, y1)], [[r0, y0], [r1, y0], [r1, y1], [r0, y1]], size, out(a + 90, s));
  // the walls: salvaged stone with a flat coping. The first two hold the garden and turn round the ends of the steps; the third stands beside the wing
  walls.forEach((w, i) => builtWall(S, w, 0.2, () => low, () => (i < 2 ? wallTop : 0.42), { a: 'granite', cope: 0.06 }));
  // the steps, in pieces of five degrees: each runs round the ends of the next, which begins one piece further in
  for (let k = 0; k < 36; k++) {
    const a = a0 + k * 5, b = a + 5, e = Math.min(k, 35 - k, 2), r = [...R.slice(0, e + 1), R[3]];
    for (let i = 0; i <= e; i++) { level('granite', r[i], r[i + 1], a, b, T[i]); round('granite', r[i], a, b, i ? T[i - 1] : low, T[i], -1); }
    if (e < 2) round('granite', R[3], a, b, T[e], wallTop - 0.06, -1); else round('granite', R[3], a, b, T[2] - 0.12, T[2], 1);
  }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) end('granite', s < 0 ? a0 + i * 5 : a0 + 180 - i * 5, R[i], R[3], i ? T[i - 1] : low, T[i], s);
  // a light strip along every edge, on top and in front
  for (let i = 0; i < 3; i++) {
    const a = a0 + i * 5, b = a0 + 180 - i * 5, L = [COURT_AT(R[3], a), ...COURT_ARC(R[i], a, b, 36 - 2 * i), COURT_AT(R[3], b)], f = lineAside(L, 0.004), q = lineAside(L, -0.055), y = T[i] + 0.004, P = (p, h) => V3(p[0], h, p[1]), Q = [[0, 0], [0, 0], [0, 0], [0, 0]];
    for (let k = 1; k < L.length; k++) { uvQuad(S, 'kerb', [P(f[k - 1], y), P(f[k], y), P(q[k], y), P(q[k - 1], y)], Q, 1, up); uvQuad(S, 'kerb', [P(f[k - 1], y - 0.05), P(f[k], y - 0.05), P(f[k], y), P(f[k - 1], y)], Q, 1, P(f[k], 0).sub(P(q[k], 0)).add(P(f[k - 1], 0).sub(P(q[k - 1], 0)))); }
  }
  // the planter: a stone ring at the height of a seat, its top one light slab; bark and three shrubs
  const top = 0.31, bed = 0.22;
  for (let a = 0; a < 360; a += 9) {
    round('granite', pot[0] - 0.03, a, a + 9, low, top - 0.06, 1); level('kerb', pot[1], pot[0], a, a + 9, top); round('kerb', pot[0], a, a + 9, top - 0.06, top, 1); level('concrete', pot[0] - 0.04, pot[0], a, a + 9, top - 0.06); round('kerb', pot[1], a, a + 9, bed - 0.06, top, -1);
    S.g('bark').face([at(0, 0, bed), at(pot[1], a, bed), at(pot[1], a + 9, bed)], undefined, at(0, 0, -9));
  }
  for (const [x, z, s] of [[61.7, -19.45, 0.4], [62.75, -18.3, 0.42], [60.95, -17.6, 0.38]]) { const t = tree(TREE_SITE, x, z, s, 'shrub'); if (t) t.y = bed; }
  for (let k = -5; k < 5; k++) { const w = Math.sqrt(6.5 - Math.min(k * k, (k + 1) * (k + 1)) * 0.26); COLLIDERS.push([61.86 - w, 61.86 + w, -18.38 + k * 0.51, -18.38 + (k + 1) * 0.51]); }
  // the standing stone
  const [x, z] = COURT_STONE, y = siteLevel(x, z), cut = (w, d, h, t) => [[-w, -d], [w * 0.8, -d * 1.15], [w, d * 0.7], [-w * 0.72, d]].map(([p, q]) => V3(x + p * Math.cos(t) - q * Math.sin(t), y + h, z + p * Math.sin(t) + q * Math.cos(t))), C = [cut(0.4, 0.21, -0.3, 0.15), cut(0.37, 0.2, 0.85, 0.2), cut(0.3, 0.16, 1.55, 0.26), cut(0.14, 0.09, 1.95, 0.32)], g = S.g('concrete');
  for (let i = 1; i < 4; i++) for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; g.face([C[i - 1][k], C[i - 1][m], C[i][m], C[i][k]], undefined, V3(x, y + 0.6, z)); }
  g.face(C[3], undefined, V3(x, y, z)); COLLIDERS.push([x - 0.36, x + 0.36, z - 0.2, z + 0.2]);
}
// students on the rim of the planter and on the steps
function courtPeople() {
  const sit = (r, a, top, y, s) => { const [x, z] = COURT_AT(r, a), h = Math.atan2(Math.cos(a * (Math.PI / 180)) * s, Math.sin(a * (Math.PI / 180)) * s); addPerson({ kind: 'sit', seat: { h: 0, top, desk: 0, edge: 0, ring: 0, free: 0.7, bench: true }, style: pick(['phone', 'talk', 'lap']), x, z, h, y, student: true, noBag: true }); };
  for (const a of [196, 214, 262]) { const [x, z] = COURT_AT(2.95, a), y = walkY(x, z); sit(COURTYARD.pot[0] - 0.16, a, 0.31 - y, y, 1); }
  for (const [a, i] of [[24, 1], [33, 1], [71, 2], [118, 1]]) sit(COURTYARD.R[i] + 0.17, a, COURTYARD.tread[i] - COURTYARD.tread[i - 1], COURTYARD.tread[i - 1], -1);
}

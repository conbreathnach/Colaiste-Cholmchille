// ---------------------------------------------------------------------------
// The retained special-needs wing: the rooms of both floors furnished where the approved floor plans draw each piece, the two
// 1:14 ramps of its corridor with rails and skirting, and the paved ramps from the court up to the link (landscape plan)
// ---------------------------------------------------------------------------
const WING_ROOMS = {};                                    // room code -> function that furnishes it
const RAIL_BLUE = '#1f4e8c', WING_TOP = '#e9e4d8';
HOOK.prefabs.push(() => {
  prefab('hexTable', 'prop', (P) => { // table for six, 1.22 m across the corners, corners along z
    const pt = (r, k) => [Math.sin((k * Math.PI) / 3) * r, Math.cos((k * Math.PI) / 3) * r], six = [0, 1, 2, 3, 4, 5];
    P.prism(six.map((k) => pt(0.61, k)), 0.692, 0.72, PC.beech);
    for (const k of six) { const [x, z] = pt(0.52, k), [u, v] = pt(0.52, k + 1); P.rod(x, 0, z, x, 0.692, z, 0.02, PC.frame); P.rod(x, 0.665, z, u, 0.665, v, 0.016, PC.frame); }
  });
  prefab('horseshoe', 'prop', (P) => { // the teacher sits inside (at the origin, looking along x), five pupils outside
    const n = 10, pt = (r, k) => { const a = 1.68 * ((2 * k) / n - 1); return [Math.cos(a) * r, Math.sin(a) * r]; }, S = [];
    for (let k = 0; k <= n; k++) { const [a, b] = pt(0.42, k), [c, d] = pt(0.96, k); S.push([[a, 0.692, b], [c, 0.692, d], [c, 0.72, d], [a, 0.72, b]]); }
    P.loft(S, PC.beech);
    for (const k of [0, 2.5, 5, 7.5, 10]) { const [x, z] = pt(0.86, k); P.rod(x, 0, z, x, 0.692, z, 0.02, PC.frame); }
    for (const k of [0, 10]) { const [x, z] = pt(0.52, k); P.rod(x, 0, z, x, 0.692, z, 0.02, PC.frame); }
  });
  prefab('worktopEnd', 'prop', (P) => { // rounded end of a run of base units, from z 0 to -0.43
    const q = (a, b) => [[0, 0], ...[0, 1, 2, 3, 4, 5, 6].map((k) => [Math.cos((k * Math.PI) / 12) * a, -Math.sin((k * Math.PI) / 12) * b])];
    P.prism(q(0.5, 0.35), 0, 0.1, PC.dark); P.prism(q(0.6, 0.41), 0.1, 0.88, PC.off); P.prism(q(0.62, 0.43), 0.88, 0.92, '#7d6a58');
  });
  prefab('therapySwing', 'prop', (P) => { // platform swing on four ropes under the therapy beam
    P.slab(-0.45, 0.45, 0.4, 0.46, -0.32, 0.32, 0.08, '#3d6fa8');
    for (const x of [-0.38, 0.38]) { for (const z of [-0.27, 0.27]) P.rod(x, 0.45, z, x, 2.2, 0, 0.009, PC.off); P.rod(x, 2.2, 0, x, 2.38, 0, 0.012, PC.chrome); }
  });
});
for (const n of ['hexTable', 'horseshoe', 'worktopEnd', 'roundTable']) SOLID.add(n);
// interactive panel at a with its lit screen, whiteboards beside it, the clock above it
function wingScreen(r, s, a, lesson, boards) {
  const p = atWall(r, s, a, 'ifpd', r.y + 0.95), [fx, fz] = facing(p.rot);
  signQuad(lessonCell(lesson), p.x + fx * 0.093, r.y + 1.45, p.z + fz * 0.093, p.rot, 1.66, 0.94, 'lit');
  for (const b of boards) atWall(r, s, b, 'wboard', r.y + 0.9);
  atWall(r, s, a, 'clock', r.y + 2.3);
}
const chairTo = (x, y, z, tx, tz, col, room) => chair(x, y, z, rotFacing(tx - x, tz - z), col, true, room);

WING_ROOMS['ER.025'] = (r) => { // general learning difficulties: one long group table, screen on the road-side wall
  const y = r.y, R = mulberry32(2501);
  table(74.775, y, -43.04, 1.6, 0.8, 0, WING_TOP);
  for (const x of [74.37, 75.18]) for (const z of [-41.63, -39.61]) table(x, y, z, 2.02, 0.8, Math.PI / 2, WING_TOP);
  for (const z of [-42.13, -41.13, -40.11, -39.1]) for (const s of [-1, 1]) {
    const x = 74.775 + s * 1.05, h = s < 0 ? 0 : Math.PI;
    chair(x, y, z, h, '#2f9c95', true, r.code); deskLife(R, x - s * 0.5, y, z, h, x, z);
  }
  chair(74.775, y, -43.7, -Math.PI / 2, '#2f9c95', true, r.code);
  wingScreen(r, 'z1', 74.3, 18, [72.72]);
  STANDS.push({ x: 73.0, y, z: -37.3, h: Math.PI / 2, room: r.code });
  for (const a of [-44.7, -43.6]) { // two screened places for work alone
    const S = side(r, 'x1'), [x, z] = S.at(a, 0.36), h = S.rot + Math.PI, [cx, cz] = lp(x, z, h, -0.62, 0);
    put('workstation', x, y, z, h); chair(cx, y, cz, h, '#e0a526', true, r.code);
  }
  for (const a of [-41.9, -40.88]) atWall(r, 'x1', a, 'lowCupboard', y);
  wallSign(r, 'x1', -41.4, y + 1.45, timetableCell(), 1.6, 0.62);
  atWall(r, 'x1', -39.3, 'pinboard', y + 0.9, '#2e6b4f'); wallSign(r, 'x1', -39.6, y + 1.55, posterCell(3), 0.42, 0.59, 'sign', 0.03); wallSign(r, 'x1', -39.0, y + 1.5, posterCell(9), 0.42, 0.59, 'sign', 0.03);
  atWall(r, 'x0', -37.7, 'kitchenRun', y); atWall(r, 'x0', -38.9, 'kitchenUnit', y);
  for (const a of [-44.9, -43.88]) atWall(r, 'x0', a, 'cupboard', y, '#dfe9e2');
  atWall(r, 'x0', -41.6, 'pinboard', y + 0.9, '#2c5e8a'); wallSign(r, 'x0', -41.9, y + 1.55, posterCell(5), 0.42, 0.59, 'sign', 0.03); wallSign(r, 'x0', -41.3, y + 1.5, posterCell(12), 0.42, 0.59, 'sign', 0.03);
};
WING_ROOMS['ER.S08'] = (r) => { // practical activities: worktop along the whole outside wall, table for six, therapy beam; 3.6 x 3.6 m of floor stay clear
  const y = r.y, top = ceilOf(r);
  [-44.88, -43.68, -42.48, -41.28, -40.08].forEach((a, k) => atWall(r, 'x1', a, k === 2 ? 'kitchenRun' : 'kitchenUnit', y));
  atWall(r, 'x1', -38.97, 'lowCupboard', y);
  put('hexTable', 80.6, y, -39.75, 0);
  for (const [x, z] of [[80.19, -40.49], [81.01, -40.49], [79.75, -39.75], [81.45, -39.75], [80.19, -39.01], [81.01, -39.01]]) chairTo(x, y, z, 80.6, -39.75, '#e0a526', r.code);
  fb(81.525, top - 0.1, -41.08, 6.63, 0.2, 0.16, 0, '#c9cfd2');
  put('therapySwing', 83.05, y, -41.08, 0);
  wingScreen(r, 'z1', 82.1, 7, [83.62]);
  STANDS.push({ x: 82.6, y, z: -39.3, h: Math.PI / 2, room: r.code });
  atWall(r, 'x0', -44.6, 'hooks', y + 1.35); atWall(r, 'x0', -43.5, 'hooks', y + 1.35);
  atWall(r, 'x0', -41.7, 'pinboard', y + 0.9, '#a0522d'); wallSign(r, 'x0', -42.0, y + 1.55, posterCell(7), 0.42, 0.59, 'sign', 0.03); wallSign(r, 'x0', -41.4, y + 1.5, posterCell(14), 0.42, 0.59, 'sign', 0.03);
};
WING_ROOMS['ER.S02'] = (r) => { // base class: worktop along the corridor wall, class table, horseshoe table, desk, safe space behind the low wall
  const y = r.y, R = mulberry32(202);
  [-17.25, -16.05, -14.85, -13.65, -12.45].forEach((a) => atWall(r, 'x0', a, a === -14.85 ? 'kitchenRun' : 'kitchenUnit', y, null, [0.9, 1, 1]));
  atWall(r, 'x0', -17.85, 'worktopEnd', y, null, [0.9, 1, 1]);
  fb(79.16, y + 0.004, -14.82, 1.2, 0.008, 1.8, 0, '#8d9aa0');     // non-slip floor in front of the sink
  atWall(r, 'z1', 79.05, 'pinboard', y + 0.9, '#6a5a8c'); wallSign(r, 'z1', 79.05, y + 1.5, timetableCell(), 1.1, 0.43, 'sign', 0.03);
  wingScreen(r, 'z1', 81.2, 11, [82.72]);
  STANDS.push({ x: 80.3, y, z: -12.6, h: Math.PI / 2, room: r.code });
  for (const x of [80.77, 81.96, 83.15]) {
    for (const z of [-14.92, -14.2]) table(x, y, z, 1.19, 0.72, 0, WING_TOP);
    for (const [z, h] of [[-15.52, -Math.PI / 2], [-13.6, Math.PI / 2]]) { chair(x, y, z, h, '#2f9c95', true, r.code); deskLife(R, x, y, z + (h < 0 ? 0.5 : -0.5), h, x, z); }
  }
  put('horseshoe', 81.97, y, -17.67, -Math.PI / 2, null);
  SEATS.push({ x: 81.97, y, z: -17.72, h: -Math.PI / 2, room: r.code }); put('swivel', 81.97, y, -17.72, -Math.PI / 2, '#2b3a4a');
  for (const [x, z] of [[80.7, -17.38], [81.05, -16.8], [81.97, -16.5], [82.89, -16.8], [83.24, -17.38]]) chairTo(x, y, z, 81.97, -17.67, '#e0a526', r.code);
  table(81.85, y, -18.84, 1.3, 0.6, 0, WING_TOP); pcAt(81.85, y + 0.73, -18.7, -Math.PI / 2);
  put('swivel', 81.85, y, -19.3, -Math.PI / 2, '#2b3a4a');
  put('softMat', 81.6, y, -21.25, 0, '#7ec4a1', [2.5, 0.5, 2.3]);
  put('beanbag', 81.57, y + 0.05, -20.6, 1.9, '#d1495b', 1.25);
  [[82.44, -20.4, '#2f9c95'], [81.22, -22.2, '#e0a526'], [80.86, -21.5, '#3d6fa8']].forEach(([x, z, c]) => fc(x, y + 0.24, z, 0.21, 0.38, c)); // round seats
  for (const a of [-20.12, -19.08]) atWall(r, 'x1', a, 'cupboard', y, '#dfe9e2');
};
WING_ROOMS['ER.S02e'] = () => {};                         // the way in, part of the room
// toilets for assisted use: pan on the outside wall next to the road-side wall; rails, basin and hinged rail as drawn
function wingToilet(r, pan, basin, bin, hookAt) {
  const y = r.y, top = ceilOf(r), X = r.rect[1], cx = X - 0.85, cz = pan - 0.6;
  atWall(r, 'x1', pan, 'wcUA', y);
  atWall(r, 'z1', X - 0.5, 'grabRail', y + 0.68, RAIL_BLUE); atWall(r, 'z1', X - 0.87, 'grabRailV', y + 1.05, RAIL_BLUE);
  atWall(r, 'x1', pan - 0.32, 'dropRail', y + 0.75, RAIL_BLUE, 1, 0.2); atWall(r, 'z1', X - 0.55, 'rollHolder', y + 0.5);
  put('pullCord', cx, y, cz, 0); if (top - y > 2.45) { put('pullCordTop', cx, top, cz, 0, null, [1, top - y - 2.4, 1]); put('ceilRose', cx, top, cz, 0); }
  const p = atWall(r, 'z1', basin, 'basinUA', y, null, [0.85, 1, 0.8]); put('unitMirror', p.x, y + 1.3, p.z, p.rot, null, [1, 0.7, 0.45]);
  atWall(r, 'z1', basin - 0.36, 'soapDisp', y + 1.05); atWall(r, 'z1', basin - 0.74, 'towelDisp', y + 1.15);
  put('wasteBin', bin, y, r.rect[3] - 0.19, 0, '#e9e9e4', 0.8);
  atWall(r, 'z1', hookAt, 'hooks', y + 1.35, null, [1, 1, 0.4]);
}
WING_ROOMS['ER.S05'] = (r) => wingToilet(r, -29.14, 83.65, 82.35, 81.9);
WING_ROOMS['ER.S04'] = (r) => { // with a level shower and seat opposite the basin, under a ceiling hoist
  wingToilet(r, -26.97, 83.65, 82.35, 82.0);
  atWall(r, 'z0', 84.0, 'levelShower', r.y, null, [0.8, 1, 1.3], 0.5);
  put('hoistTrack', 83.2, ceilOf(r), -27.45, 0, null, [1, 1, 0.66]);
};
WING_ROOMS['ER.S07'] = (r) => { // store and sluice: shelves along the back, sink and units on the road side, clear of the door
  for (const a of [80.6, 81.62, 82.64, 83.66]) atWall(r, 'z0', a, 'shelving', r.y);
  atWall(r, 'z1', 81.6, 'kitchenRun', r.y); atWall(r, 'z1', 82.8, 'kitchenUnit', r.y); atWall(r, 'z1', 84.1, 'cupboard', r.y, '#dfe9e2');
};
WING_ROOMS['ER.026'] = (r) => { // two floor-standing boilers under the chimney, hot water cylinder, pipes; the outside door stays free
  const y = r.y, top = ceilOf(r), COP = '#c27a42';
  for (const x of [80.5, 81.3]) {
    fb(x, y + 0.05, -31.35, 0.66, 0.1, 0.8, 0, '#8e9498'); fb(x, y + 0.72, -31.35, 0.6, 1.24, 0.72, 0, '#a8432f'); fb(x, y + 1.18, -31.72, 0.42, 0.2, 0.02, 0, '#263038');
    fc(x, (y + 1.34 + top) / 2, -31.25, 0.09, top - y - 1.34, '#c3c8cc');
    for (const [d, h] of [[-0.18, 2.16], [0.18, 2.3]]) fc(x + d, y + (1.34 + h) / 2, -31.04, 0.028, h - 1.34, COP);
  }
  for (const h of [2.16, 2.3]) { put('pipeRun', 82.35, y + h, -31.04, 0, COP, [4.1, 0.056, 0.056]); put('pipeRun', 84.4, y + h, -32.6, Math.PI / 2, COP, [3.1, 0.056, 0.056]); }
  fc(81.3, y + 0.04, -35.25, 0.36, 0.08, '#8e9498'); fc(81.3, y + 0.95, -35.25, 0.42, 1.74, '#dcdedf'); fc(81.3, y + 2.06, -35.25, 0.028, 0.48, COP);
  put('pipeRun', 81.3, y + 2.3, -33.14, Math.PI / 2, COP, [4.2, 0.056, 0.056]);
  fc(82.5, y + 0.62, -35.55, 0.24, 0.72, '#b3261e'); fc(82.5, y + 0.13, -35.55, 0.05, 0.26, '#5b6467');     // expansion vessel
  fb(80.09, y + 1.5, -33.5, 0.17, 0.95, 0.75, 0, '#9aa3a8');                                               // control panel
};
// ---- first floor of the wing, as the approved first floor plan draws each piece ----
// L-shaped desk: two tops [x0, x1, z0, z1] that meet, end panels, a front panel towards the class on one side of the first, drawers under a long second one
function wingDesk(y, M, W, front, col = C.oak) {
  const ends = ([a, b, c, d]) => (b - a > d - c ? [[a + 0.015, (c + d) / 2, 0.03, d - c - 0.05], [b - 0.015, (c + d) / 2, 0.03, d - c - 0.05]] : [[(a + b) / 2, c + 0.015, b - a - 0.05, 0.03], [(a + b) / 2, d - 0.015, b - a - 0.05, 0.03]]);
  const mx = (M[0] + M[1]) / 2, mz = (M[2] + M[3]) / 2, far = ends(W).sort((p, q) => Math.hypot(q[0] - mx, q[1] - mz) - Math.hypot(p[0] - mx, p[1] - mz))[0];
  for (const [a, b, c, d] of [M, W]) fb((a + b) / 2, y + 0.735, (c + d) / 2, b - a, 0.03, d - c, 0, col);
  for (const [x, z, sx, sz] of [...ends(M), far]) fb(x, y + 0.36, z, sx, 0.72, sz, 0, col);
  if (front) { const ax = front[0] === 'x', hi = front[1] === '1', q = hi ? (ax ? M[1] : M[3]) - 0.05 : (ax ? M[0] : M[2]) + 0.05; fb(ax ? q : mx, y + 0.47, ax ? mz : q, ax ? 0.02 : M[1] - M[0] - 0.06, 0.5, ax ? M[3] - M[2] - 0.06 : 0.02, 0, col); }
}
const roundSet = (r, R, x, z, chairs, col, rad = 0.5) => { // round table; chairs by their place beside it
  put('roundTable', x, r.y, z, 0, null, [rad / 0.6, 1, rad / 0.6]);
  for (const [dx, dz] of chairs) { chairTo(x + dx, r.y, z + dz, x, z, col, r.code); if (R) { const l = Math.hypot(dx, dz); deskLife(R, x + (dx / l) * 0.24, r.y, z + (dz / l) * 0.24, rotFacing(-dx, -dz), x + dx, z + dz); } }
};
const DIAG = [[-0.63, -0.63], [0.63, -0.63], [-0.63, 0.63], [0.63, 0.63]];
WING_ROOMS['ER.111'] = WING_ROOMS['ER.112'] = (r) => { // 30 places at round tables on the window side, desk and board at the wall between the two rooms
  const y = r.y, k = r.code === 'ER.111' ? 1 : -1, wx = k > 0 ? r.rect[1] : r.rect[0], X = (d) => wx - k * d, R = mulberry32(k > 0 ? 1111 : 1112), col = k > 0 ? '#3d6fa8' : '#2f9c95', b = k > 0 ? 'x1' : 'x0', dz = k > 0 ? 0 : 0.06;
  for (const x of k > 0 ? [73.08, 74.97] : [81.63, 83.52]) {
    for (const z of [-44.59, -42.36, -39.7]) roundSet(r, R, x, z + dz, DIAG, col);
    roundSet(r, R, x, -37.44 + dz, [[0, -0.755], [-0.72 * k, 0], [0, 0.755]], col);
  }
  const e = k > 0 ? 0 : 0.22, rect = (a, c, z0, z1) => [Math.min(X(a + e), X(c + e)), Math.max(X(a + e), X(c + e)), z0, z1];
  wingDesk(y, rect(1.18, 2.02, -44.72, -42.69), rect(0.79, 1.18, -44.72, -44.1), k > 0 ? 'x0' : 'x1');
  pcAt(X(1.62 + e), y + 0.75, -44.27, k > 0 ? 2.45 : Math.PI - 2.45);
  put('swivel', X(0.62 + e * 0.6), y, -43.24, k > 0 ? Math.PI : 0, '#2b3a4a');
  wingScreen(r, b, -41.55, k > 0 ? 3 : 12, [-43.15, -39.95]);
  STANDS.push({ x: X(0.95), y, z: -41.0, h: k > 0 ? Math.PI : 0, room: r.code });
  for (const a of [-45.13, -38.34]) atWall(r, b, a, 'cupboard', y, '#dcc49c', [1, 1, 0.9]);
  const o = k > 0 ? 'x0' : 'x1'; noticeBoard(r, o, -43.4, '#2c5e8a', k > 0 ? [2, 8] : [4, 13]); noticeBoard(r, o, -38.6, '#2e6b4f', k > 0 ? [11, 6] : [0, 9]);
  atWall(r, b, -37.05, 'bins3', y);
};
WING_ROOMS['ER.102'] = (r) => { // small classroom: four round tables, the board on the wall to the multimedia room
  const y = r.y, R = mulberry32(1102), col = '#e0a526';
  for (const [x, z] of [[78.5, -25.14], [80.72, -25.14], [83.36, -25.18], [79.69, -23.02]]) roundSet(r, R, x, z, DIAG, col);
  wingDesk(y, [82.63, 84.66, -23.69, -22.88], [84.06, 84.66, -22.88, -22.47], 'z0');
  pcAt(84.18, y + 0.75, -23.17, 0.72); put('swivel', 83.42, y, -22.4, Math.PI / 2, '#2b3a4a');
  wingScreen(r, 'z1', 80.78, 14, [79.18, 82.38]);
  STANDS.push({ x: 80.9, y, z: -21.3, h: Math.PI / 2, room: r.code });
  atWall(r, 'z1', 77.6, 'cupboard', y, '#dcc49c', [1, 1, 0.9]); atWall(r, 'z1', 84.32, 'cupboard', y, '#dcc49c', [1, 1, 0.9]);
  noticeBoard(r, 'z0', 79.6, '#6a5a8c', [5, 12]); noticeBoard(r, 'x0', -24.6, '#8a2c3b', [1, 15]);
};
WING_ROOMS['ER.101'] = (r) => { // multimedia room: 30 computers back to back along two screens and on one side of a third, printers at the end wall
  const y = r.y, z0 = -18.13, z1 = -13.5, zc = (z0 + z1) / 2, R = mulberry32(1101);
  for (const [x, a, b] of [[77.47, 0.67, 0.67], [80.5, 0.67, 0.67], [82.7, 0.02, 0.67]]) {
    fb(x + (b - a) / 2, y + 0.715, zc, a + b, 0.03, z1 - z0, 0, '#f4f2ec'); fb(x, y + 0.93, zc, 0.04, 0.4, z1 - z0, 0, '#7f9cab');
    for (const z of [z0 + 0.03, -16.62, -15.02, z1 - 0.03]) fb(x + (b - a) / 2, y + 0.35, z, a + b - 0.08, 0.7, 0.03, 0, C.grey);
    for (const z of [-17.8, -17.02, -16.24, -15.44, -14.64, -13.84]) for (const s of [-1, 1]) {
      if (s < 0 ? a < 0.5 : b < 0.5) continue;
      const h = s < 0 ? 0 : Math.PI, cx = x + s * 0.86;
      pcAt(x + s * 0.25, y + 0.73, z, h, R() < 0.35 ? 'cad' : 'desktop'); put('swivel', cx, y, z, h, '#2b3a4a'); SEATS.push({ x: cx, y, z, h, room: r.code });
    }
  }
  wingDesk(y, [83.0, 84.98, -19.33, -18.53], [84.4, 84.98, -20.12, -19.33], 'z1');
  pcAt(84.5, y + 0.75, -19.02, -0.75); put('swivel', 83.6, y, -19.72, -Math.PI / 2, '#2b3a4a');
  wingScreen(r, 'z0', 79.9, 15, [78.3, 81.5]);
  STANDS.push({ x: 81.4, y, z: -19.4, h: -Math.PI / 2, room: r.code });
  table(76.84, y, -12.15, 3.5, 0.56, 0, WING_TOP); for (const x of [75.4, 76.36, 77.32, 78.28]) put('printer', x, y + 0.72, -12.17, Math.PI / 2);
  noticeBoard(r, 'z1', 76.2, '#2c5e8a', [7, 10]); noticeBoard(r, 'z1', 77.5, '#a0522d', [3, 14]);
};
// offices: PC on an L-shaped desk, filing cabinet (K on the plan), bookcase (B), cupboards over the desk
const wallCase = (x, y, z, len, rot) => shelf(x, y + 1.3, z, len, 0.34, 0.76, rot, WING_TOP);
WING_ROOMS['ER.108'] = (r) => {
  const y = r.y;
  wingDesk(y, [78.04, 79.83, -31.7, -30.92], [79.23, 79.83, -32.95, -31.7]);
  atWall(r, 'z1', 77.79, 'filing', y);
  pcAt(78.55, y + 0.75, -31.22, -Math.PI / 2); put('phone', 78.98, y + 0.75, -31.2, -1.9); put('swivel', 78.55, y, -32.05, -Math.PI / 2, '#2b3a4a'); SEATS.push({ x: 78.55, y, z: -32.05, h: -Math.PI / 2, room: r.code });
  wallCase(79.66, y, -32.0, 1.7, Math.PI / 2);
  shelf(79.65, y, -33.18, 0.45, 0.36, 1.85, Math.PI / 2, WING_TOP); atWall(r, 'x1', -33.79, 'cupboard', y, '#dcc49c', [1, 1, 0.7]);
  wallSign(r, 'x0', -33.55, y + 1.5, posterCell(17), 0.42, 0.59, 'sign', 0.02);
};
WING_ROOMS['ER.109'] = (r) => { // resource room round the chimney breast of the boiler room
  const y = r.y;
  roundSet(r, null, 82.25, -33.0, [[-0.22, -0.76], [-0.72, 0.2], [0.72, -0.26]], '#3a8f9a', 0.45);
  wingDesk(y, [84.07, 84.88, -32.74, -30.92], [82.86, 84.07, -31.53, -30.92]);
  atWall(r, 'x1', -32.98, 'filing', y);
  pcAt(84.6, y + 0.75, -32.1, 0); put('phone', 84.55, y + 0.75, -31.5, 0.4); put('swivel', 83.68, y, -32.1, 0, '#2b3a4a'); SEATS.push({ x: 83.68, y, z: -32.1, h: 0, room: r.code });
  wallCase(83.75, y, -31.09, 1.78, 0); shelf(82.62, y, -31.1, 0.45, 0.36, 1.85, 0, WING_TOP);
  atWall(r, 'z0', 83.45, 'wboard', y + 0.9, null, [1, 1, 1.5]);
};
WING_ROOMS['ER.106'] = (r) => { // guidance office
  const y = r.y;
  wingDesk(y, [81.07, 84.27, -30.38, -29.64], [84.27, 84.88, -30.38, -29.27]);
  fb(84.58, y + 0.36, -28.83, 0.58, 0.72, 0.84, 0, WING_TOP);
  atWall(r, 'z0', 80.83, 'filing', y);
  pcAt(83.45, y + 0.75, -30.08, Math.PI / 2); put('phone', 84.05, y + 0.75, -30.05, 1.2); put('swivel', 83.45, y, -29.24, Math.PI / 2, '#2b3a4a'); SEATS.push({ x: 83.45, y, z: -29.24, h: Math.PI / 2, room: r.code });
  wallCase(81.97, y, -30.21, 1.76, Math.PI);
  roundSet(r, null, 83.3, -27.08, [[-0.2, -0.76], [0.74, -0.22], [-0.74, 0.21]], '#3a8f9a', 0.46);
  shelf(84.63, y, -26.65, 0.48, 0.36, 1.85, 0, WING_TOP);
  atWall(r, 'z1', 82.6, 'pinboard', y + 1.05, '#2e6b4f', [1, 1, 1.45]); [16, 18, 17, 2].forEach((q, k) => wallSign(r, 'z1', 82.0 + k * 0.4, y + 1.5 + [0.04, -0.03, 0.02, -0.02][k], posterCell(q), 0.297, 0.42, 'sign', 0.02));
};
// 1955 school: parts of a room that its main part furnishes, and the waiting area of the plan (two armchairs, a round table)
for (const c of ['ER.012b', 'ER.003b', 'ER.011b', 'ER.014s', 'ER.014o', 'ER.014p']) WING_ROOMS[c] = () => {};
WING_ROOMS['ER.012'] = (r) => { // existing plant: a boiler in front of the chimney breast, hot water cylinder, pipes along the back wall; the doors to the court open inwards
  const y = r.y, top = ceilOf(r), COP = '#c27a42', x = 46.88, z = -2.42;
  fb(x, y + 0.05, z, 0.86, 0.1, 0.72, 0, '#8e9498'); fb(x, y + 0.72, z, 0.78, 1.24, 0.62, 0, '#a8432f'); fb(x - 0.392, y + 1.14, z, 0.012, 0.24, 0.42, 0, '#263038');
  fc(x + 0.12, y + 1.6, z, 0.09, 0.52, '#c3c8cc'); put('pipeRun', x + 0.29, y + 1.86, z, 0, '#c3c8cc', [0.52, 0.18, 0.18]);
  for (const [d, h] of [[-0.2, 2.2], [0.2, 2.36]]) { fc(x + d, y + (1.34 + h) / 2, z + 0.2, 0.028, h - 1.34, COP); put('pipeRun', x + d, y + h, (z + 0.2 - 1.68) / 2, Math.PI / 2, COP, [-1.68 - z - 0.2, 0.056, 0.056]); put('pipeRun', (45.2 + x + d) / 2, y + h, -1.68, 0, COP, [x + d - 45.2, 0.056, 0.056]); }
  fc(45.42, y + 0.04, -2.2, 0.32, 0.08, '#8e9498'); fc(45.42, y + 0.92, -2.2, 0.3, 1.68, '#dcdedf'); fc(45.42, y + 2.03, -2.2, 0.028, 0.54, COP); put('pipeRun', 45.42, y + 2.3, -1.95, Math.PI / 2, COP, [0.54, 0.056, 0.056]);
  fc(45.26, y + 0.62, -3.1, 0.22, 0.72, '#b3261e'); fc(45.26, y + 0.13, -3.1, 0.05, 0.26, '#5b6467'); fb(45.06, y + 1.5, -4.1, 0.12, 0.9, 0.7, 0, '#9aa3a8');
  fc(47.72, y + 0.85, -3.6, 0.2, 1.5, '#5d6d7a'); fc(47.72, y + 0.05, -3.6, 0.22, 0.1, '#8e9498'); fc(47.72, (y + 1.6 + top) / 2, -3.6, 0.03, top - y - 1.6, COP);     // cold water vessel in the alcove
};
WING_ROOMS['ER.011'] = (r) => { // a way through between its two doors: the machines stand along the south side
  put('copier', 47.05, r.y, -1.1, -Math.PI / 2); put('copier', 48.75, r.y, -0.95, -Math.PI / 2); atWall(r, 'z0', 49.95, 'pigeonholes', r.y);
};
WING_ROOMS['ER.005'] = (r) => { // lockers left and right of the way to the staff room
  for (const z of [-5.4, -5.1, -4.8, -3.25, -2.95, -2.65, -2.35]) atWall(r, 'x1', z, 'staffLocker', r.y);
  atWall(r, 'z0', 63.65, 'hooks', r.y + 1.6); atWall(r, 'x0', -4.7, 'hooks', r.y + 1.6);
};
WING_ROOMS['ER.010b'] = (r) => {
  put('armchair', 52.9, r.y, -0.84, Math.PI + 0.7, '#8a6d5a'); put('armchair', 52.9, r.y, 0.38, Math.PI - 0.7, '#8a6d5a'); fc(53.1, r.y + 0.43, -0.24, 0.2, 0.03, C.beech); fc(53.1, r.y + 0.21, -0.24, 0.03, 0.42, C.grey); fc(53.1, r.y + 0.012, -0.24, 0.15, 0.024, C.grey);
};
WING_ROOMS['ER.021'] = (r) => { // corridor before the ramps
  atWall(r, 'x1', -22.75, 'radiator', r.y, null, [1, 1, 1.2]);
  atWall(r, 'x1', -24.35, 'pinboard', r.y + 0.9, '#2c5e8a'); wallSign(r, 'x1', -24.65, r.y + 1.55, posterCell(1), 0.42, 0.59, 'sign', 0.03); wallSign(r, 'x1', -24.05, r.y + 1.5, posterCell(10), 0.42, 0.59, 'sign', 0.03);
};

// ---- corridor ER.021: two ramps 1:14, 286 mm each, with a landing between them ----
const WING_RAMP = [[-20.95, 0], [-16.95, 0.286], [-15.4, 0.286], [-11.35, 0.572]];   // z and height of the floor where the slope changes
function wingRampY(z) {
  if (z <= WING_RAMP[0][0]) return 0;
  for (let k = 1; k < WING_RAMP.length; k++) { const [a, ya] = WING_RAMP[k - 1], [b, yb] = WING_RAMP[k]; if (z <= b) return ya + ((yb - ya) * (z - a)) / (b - a); }
  return 0.572;
}
const wingRampStops = (a, b) => [a, ...WING_RAMP.map((q) => q[0]).filter((z) => z > a + 0.05 && z < b - 0.05), b];
function rampSkirting(L, dir, line, a0, a1, ivs) { // the skirting of the corridor follows the slope
  const s = dir === 'W' ? 1 : -1, mid = (a0 + a1) / 2;
  if (L.id !== 'G' || (dir !== 'W' && dir !== 'E') || line < 75 || line > 77.7 || mid < -20.95 || mid > -11.35) return;
  const g = spart('G', line, mid).g('skirting'), x = line + s * 0.012, zs = wingRampStops(Math.max(a0, -20.95), Math.min(a1, -11.35));
  for (let k = 0; k + 1 < zs.length; k++) {
    const [za, zb] = [zs[k], zs[k + 1]], ya = wingRampY(za), yb = wingRampY(zb);
    if (!ivs.some(([y0, y1]) => y0 <= Math.min(ya, yb) + 0.02 && y1 >= Math.max(ya, yb) + 0.11)) continue;
    g.face([V3(x, ya, za), V3(x, yb, zb), V3(x, yb + 0.1, zb), V3(x, ya + 0.1, za)], undefined, V3(line - s, ya, (za + zb) / 2));
    g.face([V3(line, ya + 0.1, za), V3(line, yb + 0.1, zb), V3(x, yb + 0.1, zb), V3(x, ya + 0.1, za)], undefined, V3(line, -9, (za + zb) / 2));
  }
}
function rampFittings() {
  const P = spart('G', 76.4, -16), g = P.g('rail'), W = 77.65, x = W - 0.07, zs = wingRampStops(-21.25, -11.95), on = (q, z, h) => V3(q, wingRampY(z) + h, z);
  for (const h of [0.95, 0.65]) { // west side: on brackets, the ends turned into the wall
    for (let k = 0; k + 1 < zs.length; k++) tube(g, on(x, zs[k], h), on(x, zs[k + 1], h), 0.021, 8);
    for (const z of [zs[0], zs[zs.length - 1]]) tube(g, on(x, z, h), on(W, z, h), 0.021, 8);
    for (let z = -20.8; z < -12.2; z += 1.07) { tube(g, on(x, z, h - 0.06), on(W, z, h - 0.06), 0.009, 6); tube(g, on(x, z, h - 0.066), on(x, z, h - 0.015), 0.009, 6); }
  }
  handrail(g, wingRampStops(-21.25, -15.0).map((z) => [75.19, wingRampY(z), z]), [0.95, 0.65]);   // window side: on posts, up to the court door
  // the sloping floor beside the level sill of the second court door
  const zm = -15.4 + (0.42 - 0.286) * (4.05 / 0.286), t = gbFor(P, 'p:white'), q = (y, z) => V3(75.1, y, z);
  t.face([q(wingRampY(-14.95), -14.95), q(0.42, -14.95), q(0.42, zm)], undefined, V3(75, 0.4, -14.2)); t.face([q(0.42, zm), q(0.42, -12.25), q(wingRampY(-12.25), -12.25)], undefined, V3(75.2, 0.4, -13));
  addFace(gbFor(spart('G', 77.5, -11.3), 'p:white'), 'N', -11.35, 75.25, 79.9, 2.91, 3.17);        // between the lower ceiling of the wing and the ceiling of the link
}

// ---- court: the paved ramps through the green to the east door of the link (ground floor plan and landscape plan 1020): a landing at
// 28.41 m OD and one at 28.79 m in front of the door; the bank between them and the wing rises with them to the second court door ----
function courtRamps() {
  const P = spart('G', 71, -15), pave = P.g('paving'), con = P.g('concrete'), rail = P.g('rail'), green = P.g('grass'), Y0 = Y_PAVE + 0.012, Y1 = 0.21, Y2 = 0.56, YD = 0.405, WX = 74.62;
  const A = [[68.45, -23.47], [71.76, -19.23], [72.11, -17.77], [70.63, -11.69], [70.23, -9.86], [74.95, -8.02]], B = [[69.61, -24.44], [72.95, -20.16], [73.89, -18.98], [73.52, -17.47], [72.11, -11.32]];
  const slope = (p, q, r, s, ya, yb) => { // the plane that rises from the line p-q to the line r-s
    const ax = (p[0] + q[0]) / 2, az = (p[1] + q[1]) / 2, dx = (r[0] + s[0]) / 2 - ax, dz = (r[1] + s[1]) / 2 - az;
    return (x, z) => ya + (yb - ya) * clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
  };
  const h1 = slope(A[0], B[0], A[1], B[1], Y0, Y1), h2 = slope(A[2], B[3], A[3], B[4], Y1, Y2), level = (y) => () => y;
  const patch = (g, poly, h) => { // drawn and walked on
    const n = poly.length, cx = poly.reduce((s, p) => s + p[0], 0) / n, cz = poly.reduce((s, p) => s + p[1], 0) / n, xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    g.face(poly.map(([x, z]) => V3(x, h(x, z), z)), undefined, V3(cx, -9, cz));
    SCHOOL.surfaces.push({ poly, h, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y: Math.max(0.13, h(cx, cz)), kind: 'landing' });
  };
  const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], strip = (p, q, r, s, h, n) => { for (let k = 0; k < n; k++) patch(pave, [mix(p, r, k / n), mix(q, s, k / n), mix(q, s, (k + 1) / n), mix(p, r, (k + 1) / n)], h); };
  strip(A[0], B[0], A[1], B[1], h1, 5); patch(pave, [A[1], B[1], B[2], B[3], A[2]], level(Y1));
  strip(A[2], B[3], A[3], B[4], h2, 6);
  patch(pave, [A[3], B[4], [72.11, -9.127], A[4]], level(Y2)); patch(pave, [B[4], [74.95, -11.35], [74.95, -8.02], [72.11, -9.127]], level(Y2));
  // in front of the second court door: level at the sill, running into the slope of the ramp
  const xe = (z) => 73.52 - 0.22927 * (z + 17.47), z0 = -14.95, z1 = -12.25, XF = 73.4, hd = (x, z) => { const t = clamp((x - xe(z)) / (XF - xe(z)), 0, 1); return h2(x, z) * (1 - t) + YD * t; };
  for (let k = 0; k < 6; k++) { const a = z0 + (k * (z1 - z0)) / 6, b = a + (z1 - z0) / 6; patch(pave, [[xe(a), a], [XF, a], [XF, b], [xe(b), b]], hd); }
  patch(pave, [[XF, z0], [WX, z0], [WX, z1], [XF, z1]], level(YD));
  patch(green, [B[1], [WX, -20.9], [WX, -18.98], B[2]], (x, z) => Y0 + (Y1 - Y0) * clamp((z + 20.9) / 1.92, 0, 1)); patch(green, [B[2], [WX, -18.98], [WX, -17.47], B[3]], level(Y1));
  patch(green, [B[3], [WX, -17.47], [WX, z0], [xe(z0), z0]], h2); patch(green, [[xe(z1), z1], [WX, z1], [WX, -11.35], B[4]], h2);
  [[74.25, -17.0], [74.0, -16.1], [73.6, -15.5], [74.3, -15.4], [74.25, -18.4], [73.5, -11.8], [74.2, -11.75], [73.9, -19.7], [73.5, -20.2]].forEach(([x, z], k) => TUFTS.push([x, h2(x, z) - 0.02 - (z < -19 ? 0.05 : 0), z, 0.36 + (k % 3) * 0.06, k % 3 ? 'grass' : 'meadow', k % 2 ? '#ffffff' : '#e6efd8']));
  // upstands along the open edges, handrails on both sides of the slopes
  const shifted = (pts, d) => pts.map((p, k) => { // the line moved sideways, mitred at the corners
    const dir = (i) => { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const a = dir(Math.max(0, k - 1)), b = dir(Math.min(pts.length - 2, k)), m = [-(a[1] + b[1]), a[0] + b[0]], c = m[1] * a[0] - m[0] * a[1];
    return [p[0] + (m[0] * d) / c, p[1] + (m[1] * d) / c];
  });
  const kerb = (pts, ys, d, up = 0.075) => {
    const o = shifted(pts, d), q = (p, y) => V3(p[0], y, p[1]), n = pts.length - 1;
    for (let k = 0; k < n; k++) {
      const a = pts[k], b = pts[k + 1], c = o[k], e = o[k + 1], ya = ys[k] + up, yb = ys[k + 1] + up, m = V3((a[0] + b[0] + c[0] + e[0]) / 4, 0, (a[1] + b[1] + c[1] + e[1]) / 4);
      con.face([q(a, ya), q(b, yb), q(e, yb), q(c, ya)], undefined, m.clone().setY(-9)); con.face([q(c, -0.05), q(e, -0.05), q(e, yb), q(c, ya)], undefined, m); con.face([q(a, ys[k] - 0.03), q(b, ys[k + 1] - 0.03), q(b, yb), q(a, ya)], undefined, m);
    }
    for (const [k, j] of [[0, 1], [n, n - 1]]) con.face([q(pts[k], -0.05), q(o[k], -0.05), q(o[k], ys[k] + up), q(pts[k], ys[k] + up)], undefined, V3(pts[j][0], 0, pts[j][1]));
  };
  kerb(A, [Y0, Y1, Y1, Y2, Y2, Y2], 0.1); kerb(B.slice(0, 3), [Y0, Y1, Y1], -0.1);
  kerb([[xe(z0), z0], [WX, z0]], [h2(xe(z0), z0) - 0.03, YD - 0.03], -0.08, 0.04); kerb([[xe(z1), z1], [WX, z1]], [h2(xe(z1), z1) - 0.02, h2(WX, z1) - 0.02], 0.08, 0.04);
  const ends = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] - ((q[0] - p[0]) * 0.3) / l, p[1] - ((q[1] - p[1]) * 0.3) / l]; };
  const fence = (pts, h) => {
    handrail(rail, pts.map(([x, z], k) => [x, h[k], z]), [0.95, 0.65]);
    for (let k = 0; k + 1 < pts.length; k++) { const l = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]), n = Math.ceil(l / 0.45); for (let i = 0; i <= n; i++) { const [x, z] = mix(pts[k], pts[k + 1], i / n); COLLIDERS.push([x - 0.02, x + 0.02, z - 0.02, z + 0.02]); } }
  };
  const a = shifted(A, 0.05), b = shifted([...B.slice(0, 4), [xe(-15.05), -15.05]], -0.05), c = shifted([[xe(-12.12), -12.12], B[4]], -0.05); a[5] = mix(a[5], a[4], 0.02);
  fence([ends(a[0], a[1]), ...a], [Y0, Y0, Y1, Y1, Y2, Y2, Y2]); fence([ends(b[0], b[1]), ...b], [Y0, Y0, Y1, Y1, Y1, h2(xe(-15.05), -15.05)]); fence(c, [h2(xe(-12.12), -12.12), Y2]);
}
// the five steps from the entrance hall to the 1955 school (plan: three rails that run on 0.3 m beyond the first and the last riser) and the
// two shelves in front of the hatches of the reception, one of them low enough to sit at
function oldSchoolSteps() {
  const st = BLD.stairs.find((q) => q.id === 'OLD'), [x0, x1, z0, z1, , , y0, y1] = st.flights[0], P = spart('G', (x0 + x1) / 2, z0, ''), k = LVL.G.coll;
  for (const x of [x0 + 0.07, 40.79, x1 - 0.05]) { handrail(P.g('rail'), [[x, y0, z0 - 0.3], [x, y0, z0], [x, y1, z1], [x, y1, z1 + 0.3]], [0.95, 0.6]); if (x > x0 + 0.1) k.push([x - 0.02, x + 0.02, z0 - 0.3, z1 + 0.3]); }
  for (const l of st.landings) k.push(l.slice(0, 4));
  const L = BLD.lifts.find((q) => q.id === 'L4'); k.push([L.x0, L.x0 + 0.05, L.z0, L.z1], [L.x1 - 0.05, L.x1, L.z0 - 0.5, L.z1], [L.x0, L.x1, L.z1, L.z1 + 0.08]);
  const Q = spart('G', 40.5, -1.5, ''), y = y1;
  for (const [a, b, d, h] of [[-3.57, -1.77, 0.32, 1.05], [-1.77, 0.04, 0.55, 0.76]]) {
    gbFor(Q, 'p:white').box(40.66 - d, 40.68, y + h - 0.04, y + h, a, b);
    for (const z of [a + 0.03, b - 0.03]) gbFor(Q, 'p:white').box(40.66 - d + 0.08, 40.665, y + h - 0.22, y + h - 0.04, z - 0.015, z + 0.015);
    k.push([40.66 - d, 40.68, a, b]);
  }
}

// ---------------------------------------------------------------------------
// General classrooms as the approved plans draw them: round tables for four, an L-shaped teacher's desk beside the
// board, two presses on the teaching wall and a radiator under the window. Each room teaches one subject, so the
// panel, the displays and the small things agree. Also the display boards of the corridors.
// ---------------------------------------------------------------------------
// Measured on the floor plans (metres). wall, board: the teaching wall and the middle of the board on it. desk: middle of the long part, which end
// the return is on (+1 / -1 along the desk), the teacher's chair. press: middles along the teaching wall. rad: wall and middle of the 2.1 m radiator.
// idle: no class in it now, so the chairs are pushed in and nobody's things lie about. shaft: boxed boiler flues in the corner
// fold: sides closed by a movable wall (nothing but paper goes on those)
// tables: x, z, then the angles of the chairs where they are not the usual four on the diagonals (0 = +x, 90 = +z; the open side is for a wheelchair)
const CLASS_PLAN = {
  'R.006': { sub: 'gaeilge', wall: 'x0', board: -33.2, desk: [61.345, -30.25, 1, 60.3, -30.75], press: [-36.35, -29.65], rad: ['z1', 63.1],
    tables: [[61.32, -35.43, 0, 90, 270], [61.32, -33.24, 0, 270], [63.52, -35.42], [65.42, -35.41], [63.52, -33.23], [65.42, -33.22], [63.51, -30.51], [65.41, -30.51]] },
  'R.009': { sub: 'fraincis', idle: true, wall: 'x1', board: -43.3, desk: [52.805, -46.36, 1, 54.2, -46.1], press: [-47.05, -40.2], rad: ['z0', 52.05],
    tables: [[50.95, -46.07], [50.94, -43.39], [53.04, -42.33], [50.94, -41.18]] },
  'R.113': { sub: 'mata', wall: 'z1', board: 4.1, desk: [1.19, -10.19, -1, 1.65, -9.1], press: [0.53, 7.17], rad: ['x0', -12.05],
    tables: [[1.48, -14.31], [4.15, -14.31], [6.35, -14.31], [1.47, -12.37], [4.13, -12.38], [6.34, -12.38], [4.13, -10.15, 0, 270], [6.33, -10.15, 0, 180, 270]] },
  'R.114': { sub: 'stair', wall: 'z0', board: 4.1, desk: [1.165, -5.455, 1, 1.63, -6.55], press: [0.53, 7.17], rad: ['x0', -3.65],
    tables: [[4.11, -5.52, 0, 90], [6.31, -5.51, 0, 90, 180], [1.43, -3.27], [4.1, -3.27], [6.3, -3.27], [1.43, -1.39], [4.09, -1.39], [6.3, -1.39]] },
  'R.108': { sub: 'tireolaiocht', wall: 'x1', board: -45.0, desk: [31.825, -47.95, 1, 32.9, -47.45], press: [-48.62, -41.86], rad: ['z0', 29.95],
    tables: [[27.77, -47.67], [29.66, -47.67], [27.76, -45.0], [29.66, -45.0], [31.86, -45.0, 90, 180], [27.76, -42.76], [29.65, -42.76], [31.85, -42.76, 90, 180, 270]] },
  'R.107': { sub: 'creideamh', idle: true, shaft: [34.3, 35.15, -49.1, -48.35], wall: 'x0', board: -45.0, desk: [36.435, -47.965, -1, 35.35, -47.3], press: [-47.88, -41.86], rad: ['z0', 37.0],
    tables: [[38.3, -47.69], [38.3, -45.01], [36.2, -43.95], [38.29, -42.77]] },
  'R.205': { sub: 'triail', fold: ['x1'], wall: 'z0', board: 47.3, desk: [44.59, -35.94, 1, 45.05, -36.97], press: [44.0, 45.55], rad: ['z1', 47.25],
    tables: [[47.49, -36.0, 0, 90], [49.69, -36.0, 0, 90, 180], [44.84, -33.82], [47.04, -33.81], [49.69, -33.82], [44.84, -31.88], [47.04, -31.89], [49.68, -31.89]] },
  'R.206': { sub: 'gno', fold: ['x0', 'x1'], wall: 'z0', board: 55.1, desk: [52.43, -35.94, 1, 52.93, -36.97], press: [51.8, 53.42], rad: ['z1', 55.1],
    tables: [[55.34, -35.97, 0, 90], [57.55, -35.97, 0, 90, 180], [52.69, -33.81], [55.34, -33.79], [57.54, -33.79], [52.69, -31.88], [55.33, -31.86], [57.54, -31.86]] },
  'R.207': { sub: 'bearla', fold: ['x0'], wall: 'z0', board: 63.0, desk: [65.68, -35.885, -1, 65.2, -36.97], press: [64.75, 66.3], rad: ['z1', 62.9],
    tables: [[60.56, -35.96, 0, 90, 180], [62.76, -35.95, 90, 180], [60.55, -33.77], [62.75, -33.76], [65.41, -33.76], [60.55, -31.84], [62.75, -31.83], [65.41, -31.82]] },
  'ER.111': { sub: 'piotagaras', wall: 'x1', board: -41.5, desk: [76.36, -43.71, 1, 77.35, -43.22], press: [-45.15, -38.3], rad: ['z0', 74.75],
    tables: [[73.09, -44.57], [74.99, -44.57], [73.08, -42.34], [74.99, -42.34], [73.07, -39.7], [74.98, -39.7], [73.07, -37.45, 90, 180, 270], [74.97, -37.45, 90, 180, 270]] },
  'ER.112': { sub: 'litriocht', wall: 'x0', board: -41.5, desk: [80.06, -43.71, -1, 78.85, -43.2], press: [-45.15, -38.4], rad: ['z0', 81.45],
    tables: [[81.64, -44.52], [83.53, -44.52], [81.63, -42.29], [83.53, -42.28], [81.62, -39.65], [83.52, -39.64], [81.62, -37.41, 0, 90, 270], [83.51, -37.4, 0, 90, 270]] },
  'ER.102': { sub: 'follaine', idle: true, wall: 'z1', board: 80.8, desk: [83.66, -23.28, 1, 83.38, -20.95], press: [84.32, 77.6], rad: ['x1', -23.15],
    tables: [[78.52, -25.13], [80.72, -25.16], [83.37, -25.17], [79.69, -23.0]] },
};
// movable walls between the three classrooms of the second floor, closed: nine panels of 850 with edge profiles, a track above and a seal below
const FOLDS = [['S', 51.05, 51.3, -38.1, -30.45, 'R.205'], ['S', 58.95, 59.15, -38.1, -30.45, 'R.206']], FOLD_N = 9;
function foldingWalls() {
  for (const [id, x0, x1, z0, z1, code] of FOLDS) {
    const L = BLD.levels.find((q) => q.id === id), c = L.ceils.find((q) => q.room === code), P = spart(id, (x0 + x1) / 2, (z0 + z1) / 2), top = c ? c.y : L.y + 3, w = (z1 - z0) / FOLD_N, paint = P.g('p:paint'), col = new THREE.Color('#d6d2c6').toArray();
    for (const [xw, k] of [[x0, -1], [x1, 1]]) {
      const box = (g, d, y0, y1, a, b) => g.box(Math.min(xw, xw + k * d), Math.max(xw, xw + k * d), y0, y1, a, b);
      for (let i = 0; i < FOLD_N; i++) { paint.col = col; box(paint, 0.022, L.y + 0.025, top - 0.05, z0 + i * w + 0.006, z0 + (i + 1) * w - 0.006); }
      for (let i = 0; i <= FOLD_N; i++) box(P.g('rail'), i % FOLD_N ? 0.0235 : 0.03, L.y + 0.025, top - 0.05, z0 + i * w - (i ? 0.006 : 0), z0 + i * w + (i < FOLD_N ? 0.006 : 0));
      box(P.g('rail'), 0.035, top - 0.05, top, z0, z1); box(P.g('fascia'), 0.02, L.y, L.y + 0.025, z0, z1);
    }
  }
}
const JACKET_COLS = ['#2b3a55', '#1f1f23', '#3d4a3a', '#24375a', '#5a1f2b', '#2b3a55'];
const BAG_COLS = ['#1f2f4d', '#2b2b2b', '#7a2531', '#3e5c3a', '#24486b', '#4a4f57', '#b36b2a', '#2d6a6e', '#4d3f66'];

HOOK.prefabs.push(() => {
  prefab('jacket', 'small', (P) => { // school jacket hung over a chair back (the chair faces +x, its back rail is at x -0.23 and ends at 0.87)
    const drape = [[-0.176, 0.6, 0.185], [-0.186, 0.82, 0.19], [-0.236, 0.9, 0.17], [-0.284, 0.82, 0.215], [-0.312, 0.62, 0.2], [-0.318, 0.44, 0.235]];
    P.loft(drape.map(([x, y, w], i) => { const a = Math.PI * Math.min(1, i / 3.2), u = Math.cos(a) * 0.009, v = Math.sin(a) * 0.009; return [[x + u, y + v, -w], [x - u, y - v, -w], [x - u, y - v, w], [x + u, y + v, w]]; }), PC.white);
    for (const k of [-1, 1]) P.loft([[-0.255, 0.868, 0.185, 0.03], [-0.29, 0.79, 0.238, 0.042], [-0.31, 0.6, 0.262, 0.04], [-0.3, 0.41, 0.256, 0.03]].map(([x, y, z, h]) => [[x - h * 0.7, y, k * z - h], [x + h * 0.7, y, k * z - h], [x + h * 0.7, y, k * z + h], [x - h * 0.7, y, k * z + h]]), PC.white); // sleeves
    P.loft([[-0.246, 0.905, 0.1], [-0.262, 0.925, 0.085], [-0.29, 0.865, 0.1]].map(([x, y, w]) => [[x - 0.008, y - 0.004, -w], [x + 0.008, y + 0.004, -w], [x + 0.008, y + 0.004, w], [x - 0.008, y - 0.004, w]]), PC.cream);     // collar
  });
  prefab('rtable', 'prop', (P) => { // round table for four, 1000 across and 730 high: beech top, four tube legs under a ring rail (legs on the axes)
    P.cyl(0, 0, 0.5, 0.706, 0.73, PC.beech, 20);
    const at = (r, k) => [Math.cos((k * Math.PI) / 4) * r, Math.sin((k * Math.PI) / 4) * r], ring = [];
    for (let k = 0; k < 8; k += 2) { const [x, z] = at(0.41, k), [u, v] = at(0.44, k); P.rod(x, 0.706, z, u, 0, v, 0.017, PC.frame); }
    for (let k = 0; k <= 8; k += 2) { const [x, z] = at(0.405, k); ring.push([x, 0.675, z]); }
    P.pipe(ring, 0.012, PC.frame);
  });
  // L-shaped teacher's desk, 2050 x 820 with a return 620 wide that reaches 400 towards the teacher, who sits on the -x side at the other end;
  // ldeskA has the return at its +z end, ldeskB at its -z end
  for (const [name, k] of [['ldeskA', 1], ['ldeskB', -1]]) prefab(name, 'prop', (P) => {
    const top = [0.712, 0.74], box = (x0, x1, y0, y1, z0, z1, col) => P.box(x0, x1, y0, y1, Math.min(z0 * k, z1 * k), Math.max(z0 * k, z1 * k), col);
    box(-0.41, 0.41, ...top, -1.025, 1.025, PC.oak); box(-0.81, -0.41, ...top, 0.405, 1.025, PC.oak);
    const arc = [0, 1, 2, 3].map((i) => [-0.61 + 0.2 * Math.cos((i * Math.PI) / 6), (0.205 + 0.2 * Math.sin((i * Math.PI) / 6)) * k]);
    for (let i = 0; i < 3; i++) P.prism([[-0.41, 0.405 * k], arc[i], arc[i + 1]], ...top, PC.oak);   // the curved inner corner
    box(-0.38, 0.36, 0, 0.712, -1.0, -0.972, PC.oak); box(-0.79, 0.36, 0, 0.712, 0.985, 1.012, PC.oak);  // end panels
    box(0.31, 0.334, 0.22, 0.712, -0.972, 0.985, PC.oak);                                                // modesty panel towards the class
    box(-0.76, -0.2, 0.02, 0.68, 0.56, 0.98, PC.off);                                                    // drawer unit under the return
    for (const y of [0.05, 0.26, 0.47]) { box(-0.77, -0.76, y, y + 0.19, 0.575, 0.965, PC.grey); box(-0.785, -0.77, y + 0.13, y + 0.148, 0.69, 0.85, PC.chrome); }
  });
  for (const n of ['rtable', 'ldeskA', 'ldeskB']) SOLID.add(n);
  prefab('lightSwitch', 'small', (P) => { P.box(0, 0.01, -0.043, 0.043, -0.043, 0.043, PC.off); P.box(0.01, 0.014, -0.02, 0.02, -0.02, 0.02, PC.white); });
  prefab('socket2', 'small', (P) => { P.box(0, 0.012, -0.043, 0.043, -0.073, 0.073, PC.off); for (const z of [-0.036, 0.036]) P.box(0.012, 0.013, -0.02, 0.012, z - 0.014, z + 0.014, PC.grey); });
  prefab('books', 'small', (P) => { // a row of textbooks standing on a press or a sill, 0.5 long
    let z = -0.25, i = 0;
    for (const [w, h, c] of [[0.03, 0.27, '#2f5d7c'], [0.045, 0.24, '#8c2f39'], [0.025, 0.27, '#c49a3a'], [0.04, 0.25, '#3f6b45'], [0.035, 0.28, '#6b4f8a'], [0.05, 0.23, '#b8643a'], [0.03, 0.26, '#30343a'], [0.045, 0.27, '#46708f'], [0.03, 0.24, '#7a3b34'], [0.04, 0.26, '#e4dccb']]) { P.box(-0.1 + (i++ % 3) * 0.01, 0.1, 0, h, z, z + w, c); z += w + 0.002; }
  });
});

// things that lie or hang side by side never have the same colour: the first free one from place q (0 to 1) of the list
const freeColour = (A, q, taken) => { const i = Math.floor(q * A.length); return A.map((_, k) => A[(i + k) % A.length]).find((c) => !taken(c)) || A[i]; };
const JACKETS = [];
function chairJacket(R, x, y, z, rot) {
  if (R() >= 0.17) return;
  const c = freeColour(JACKET_COLS, R(), (c2) => JACKETS.some((j) => j[3] === c2 && Math.abs(j[1] - y) < 1 && Math.hypot(j[0] - x, j[2] - z) < 2.2));
  put('jacket', x, y, z, rot, c); JACKETS.push([x, y, z, c]);
}
// nearest place to `near` along a side for a piece w wide and d deep that is clear of the boxes in occ, of doors and (below `top`) of windows
function fitAlong(r, s, w, d, occ, near, top = 1.2, gap = 0.05) {
  let best = null, bd = 1e9;
  for (const [a0, a1] of freeRuns(r, s, { top, min: w, margin: 0.03 })) for (let a = a0 + w / 2; a <= a1 - w / 2 + 1e-6; a += 0.05) {
    const b = wallBox(r, s, a, w + gap * 2, d + gap), q = Math.abs(a - near);
    if (q < bd && !occ.some((o) => boxHit(o, b, 0))) { bd = q; best = a; }
  }
  return best;
}
// the floor a door needs: its width and its swing, inside room r
function doorZones(r) {
  const [x0, x1, z0, z1] = r.rect, out = [];
  for (const [x, z] of doorPts(r)) {
    const d = [[Math.abs(x - x0), x0, z - 0.75, x0 + 1.2, z + 0.75], [Math.abs(x - x1), x1 - 1.2, z - 0.75, x1, z + 0.75], [Math.abs(z - z0), x - 0.75, z0, x + 0.75, z0 + 1.2], [Math.abs(z - z1), x - 0.75, z1 - 1.2, x + 0.75, z1]].sort((p, q) => p[0] - q[0])[0];
    out.push([d[1], d[3], d[2], d[4]]);
  }
  return out;
}

function furnishClassroom(r) {
  const T = CLASS_PLAN[r.code]; if (!T) return;
  const y = r.y, R = mulberry32(Math.round(T.board * 100) + r.code.charCodeAt(r.code.length - 1) * 977), D = DISPLAYS[T.sub], S = side(r, T.wall), rot = S.rot;
  const along = ([x, z]) => (S.alongX ? x : z), clock = Math.min(y + 2.5, ceilOf(r) - 0.22), occ = doorZones(r);
  const box = (x, z, h, k = h) => occ.push([x - h, x + h, z - k, z + k]);
  if (T.shaft) occ.push(T.shaft);
  // ---- teaching wall: panel on the board line drawn, whiteboards beside it where there is room, clock above, the two presses ----
  const [bx, bz] = S.at(T.board), [fx, fz] = facing(rot), runs = freeRuns(r, S, { top: 2.2, min: 1.2 }), fits = (a, h) => runs.some(([p, q]) => a - h > p - 0.13 && a + h < q + 0.13);
  put('ifpd', bx, y + 0.95, bz, rot);
  signQuad(slideCell(T.sub), bx + fx * 0.093, y + 1.45, bz + fz * 0.093, rot, 1.66, 0.94, 'lit');
  for (const k of [-1, 1]) { const a = T.board + k * 1.6; if (fits(a, 0.62) && !T.press.some((p) => Math.abs(p - a) < 1.08)) atWall(r, T.wall, a, 'wboard', y + 0.9); }
  atWall(r, T.wall, T.board, 'clock', clock);
  T.press.forEach((a, i) => {
    const [px, pz] = S.at(a), [qx, qz] = S.at(a, 0.24);
    put('cupboard', px, y, pz, rot, i ? '#e6e2d8' : D.press || '#dcc49c', [0.9, 1, 0.9]); occ.push(wallBox(r, T.wall, a, 0.9, 0.45));
    if (ceilOf(r) - y > 2.45) { if (i === 0) put('books', qx, y + 2.0, qz, rot + (R() - 0.5) * 0.1); }
  });
  // ---- teacher's desk and chair where they are drawn ----
  const [dx, dz, end, ux, uz] = T.desk;
  put(end > 0 ? 'ldeskA' : 'ldeskB', dx, y, dz, rot);
  for (const [a0, a1, b0, b1] of [[-0.41, 0.41, -1.03, 1.03], [-0.81, 0, 0.4 * end, 1.03 * end]]) { const p = lp(dx, dz, rot, a0, b0), q = lp(dx, dz, rot, a1, b1); occ.push([Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1])]); }
  const [mx, mz] = lp(dx, dz, rot, 0.04, 0.44 * end), look = Math.atan2(-(mz - uz), mx - ux);
  pcAt(mx, y + 0.74, mz, look);
  put('swivel', ux, y, uz, look + (R() - 0.5) * 0.5, '#2b3a4a'); box(ux, uz, 0.34);
  const onDesk = (name, a, b, t, col = null) => { const [x, z] = lp(dx, dz, rot, a, b * end); put(name, x, y + 0.74, z, rot + t, col); };
  onDesk('copies', 0.08, -0.72, (R() - 0.5) * 0.6); onDesk('mug', 0.2, -0.12 - R() * 0.2, R() * 6, ['#c0392b', '#2f63a8', '#e0e0e0', '#2e8b57'][Math.floor(R() * 4)]); onDesk('phone', -0.1, 0.86, Math.PI * (end > 0 ? 0.5 : -0.5));
  if (D.desk) onDesk(D.desk, 0.22, 0.8, R() * 6);
  { const away = along([dx, dz]) > T.board ? -1 : 1, [x, z] = S.at(T.board + away * 1.25, 0.8); STANDS.push({ x, y, z, h: rot, room: r.code }); }
  // ---- round tables with their chairs, and what a class leaves on and beside them ----
  const col = D.chairs, bags = [];
  for (const [x, z, ...a] of T.tables) {
    const square = a.length > 0, lies = new Set(), fresh = (A, q) => { const c = freeColour(A, q, (c2) => lies.has(c2)); lies.add(c); return c; };
    put('rtable', x, y, z, square ? Math.PI / 4 : 0); box(x, z, 0.52);
    for (const deg of square ? a : [45, 135, 225, 315]) {
      const t = ((deg + (R() - 0.5) * 8) * Math.PI) / 180, away = T.idle ? 0.65 : 0.745 + R() * 0.05, cx = x + Math.cos(t) * away, cz = z + Math.sin(t) * away, cr = Math.atan2(Math.sin(t), -Math.cos(t)) + (R() - 0.5) * 0.12;
      chair(cx, y, cz, cr, col, true, r.code); box(cx, cz, 0.3);
      if (T.idle) { if (R() < 0.12) { const [px, pz] = lp(x, z, cr, -0.25, 0); put('copies', px, y + 0.73, pz, cr + (R() - 0.5) * 0.3); } continue; }
      chairJacket(R, cx, y, cz, cr);
      const on = (name, d, q, turn, c) => { const [px, pz] = lp(x, z, cr, -d, q); put(name, px, y + 0.73, pz, cr + turn, c); };
      if (R() < 0.78) on('copies', 0.25, -0.04 + R() * 0.03, (R() - 0.5) * 0.25, null);
      if (R() < 0.45) on('pencilCase', 0.09, 0.09 + R() * 0.05, 1.2 + R() * 0.8, fresh(['#c0392b', '#2f63a8', '#2e8b57', '#1d1f21', '#8e44ad'], R()));
      else if (R() < 0.4) on('bottle', 0.1, 0.12 + R() * 0.04, 0, fresh(['#4fc3f7', '#ff8a65', '#aed581', '#e0e0e0'], R()));
      if (R() < 0.6) { // the bag stands beside the chair, on the other side if that place is taken
        const q = R() < 0.5 ? -1 : 1, h = 0.17, at = [q, -q].map((k) => lp(cx, cz, cr, -0.02, 0.385 * k)).find(([px, pz]) => !occ.slice(0, -1).some((o) => boxHit(o, [px - h, px + h, pz - h, pz + h], 0.06)) && !bags.some((b) => Math.hypot(b[0] - px, b[1] - pz) < 0.37));
        if (at) { const turn = (R() - 0.5) * 0.9, c = freeColour(BAG_COLS, R(), (c2) => bags.some((b) => b[2] === c2 && Math.hypot(b[0] - at[0], b[1] - at[1]) < 2)); put('bag', at[0], y, at[1], cr + turn, c); bags.push([...at, c]); box(...at, h); }
      }
    }
  }
  // ---- radiator as drawn, or the nearest place under the window that is free ----
  { const [s, want] = T.rad, W = side(r, s), run = freeRuns(r, s, { top: 0.4, min: 1.0, margin: 0.05 }).map(([p, q]) => { const len = Math.min(2.1, q - p), a = clamp(want, p + len / 2, q - len / 2); return [Math.abs(a - want) + (2.1 - len), a, len]; }).sort((p, q) => p[0] - q[0])[0];
    if (run) {
      const sill = LEVEL_BY_ID[r.level].windows.reduce((m, w) => (w.room === r.code && Math.abs(w.plane - W.c) < 0.8 && w.a0 < run[1] + run[2] / 2 && w.a1 > run[1] - run[2] / 2 ? Math.min(m, w.sill - y) : m), 9);
      atWall(r, s, run[1], 'radiator', y, null, [1, Math.min(1, (sill - 0.04) / 0.77), run[2]]); occ.push(wallBox(r, s, run[1], run[2], 0.14));
    } else { // glass down to the floor: a low one on two feet stands in front of it, where the plan draws it
      atWall(r, s, want, 'radiator', y, null, [1, 0.62, 2.1]); occ.push(wallBox(r, s, want, 2.1, 0.17));
      for (const d of [-0.7, 0.7]) { const [fx, fz] = W.at(want + d, 0.09); fb(fx, y + 0.005, fz, 0.16, 0.01, 0.05, W.rot, PC.off); fb(fx, y + 0.06, fz, 0.03, 0.12, 0.03, W.rot, PC.off); }
    } }
  // ---- displays on the other walls, bins by the door, a plant in a free corner ----
  occ.push(wallBox(r, T.wall, T.board, 1.96, 0.9));
  const fold = T.fold || [], doors = doorPts(r), dS = doorSide(r), walls = [opposite(T.wall), ...['x0', 'x1', 'z0', 'z1'].filter((s) => s !== T.wall && s !== opposite(T.wall))].filter((s) => !fold.includes(s)); let n = 0, hung = false;
  fold.forEach((s, i) => { claim(r, s, -999, 999); const Q = side(r, s), w = (Q.a1 - Q.a0) / FOLD_N; (fold.length > 1 ? [[4, i], [6, 2 - i]] : [[3, 0], [4, 1], [6, 2]]).forEach(([k, how]) => panelDisplay(r, s, Q.a0 + (k + 0.5) * w, D, how)); });
  for (const s of walls) {
    const back = s === walls[0], free = freeRuns(r, s, { top: 2.0, min: 1.3, margin: 0.15 });
    const used = [];
    for (const a of slots(free, 1.25, back ? 0.25 : 1.4, back ? 2 : 1)) if (n < 3) { displayBoard(r, s, a, D, n++); used.push(a); }
    if (D.map && !hung) for (const [p, q] of freeRuns(r, s, { top: 2.1, min: 0.7, margin: 0.1 })) for (let a = p + 0.32; a <= q - 0.32 && !hung; a += 0.1) if (used.every((u) => Math.abs(u - a) > 0.98)) { wallSign(r, s, a, y + 1.56, mapCell(D.map), 0.594, 0.841, 'sign', 0.006); hung = true; }
  }
  if (doors.length) {
    const Q = side(r, dS), a = Q.alongX ? doors[0][0] : doors[0][1], stood = occ.length;
    const at = fitAlong(r, dS, 1.05, 0.36, occ, a, 1.0);
    if (at !== null) { atWall(r, dS, at, 'bins3', y, null, 1, 0.02); occ.push(wallBox(r, dS, at, 1.05, 0.4)); }
    else for (const s of [dS, ...walls]) { const W = side(r, s), b = fitAlong(r, s, 0.66, 0.32, occ, W.alongX ? doors[0][0] : doors[0][1], 0.5); if (b === null) continue; for (const k of [-1, 1]) atWall(r, s, b + k * 0.17, 'wasteBin', y, k > 0 ? '#2e7d32' : null, 0.85, 0.175); occ.push(wallBox(r, s, b, 0.66, 0.34)); break; }
    // light switch beside the door at 1.1 m, the fire notice above it; not in front of a glazed panel next to the door
    const lv = LEVEL_BY_ID[r.level].doors.find((d) => d.rooms && d.rooms.includes(r.code) && !d.ext), half = lv ? lv.w / 2 : 0.5, along = V3(Q.alongX ? 1 : 0, 0, Q.alongX ? 0 : 1);
    const lock = lv && lv.hi ? -1 : 1;      // on the side of the handle, not behind the open leaf
    const spot = [1, 1.6, 1.8, 2.1, -1, -1.6, -1.8, -2.1].map((k) => a + lock * Math.sign(k) * (half - 0.76 + Math.abs(k))).find((q) => q > Q.a0 + 0.1 && q < Q.a1 - 0.1 && sideIsWall(r, Q, q) && !overWindow(...Q.at(q, 0), along, 0.12, y + 1.6) && !occ.slice(doors.length, stood).some((o) => boxHit(o, wallBox(r, dS, q, 0.2, 0.1), 0)));   // above the bins there is room for it
    if (spot !== undefined) { atWall(r, dS, spot, 'lightSwitch', y + 1.1); wallSign(r, dS, spot, y + 1.62, fireNoticeCell(), 0.21, 0.297); }
  }
  for (const s of [T.wall, ...walls]) for (const [p, q] of freeRuns(r, s, { top: 0.6, min: 1.2, margin: 0.1 }).slice(0, 1)) atWall(r, s, p + (q - p) * (0.2 + R() * 0.6), 'socket2', y + 0.45);
  if (D.plant) cornerPlant(roomFrame(r), occ, doors, 0.8);
}

// ---- what hangs on the walls: posters, pupils' work and the slide on the panel, all with real content ----------------
const ink = (c, t, x, y, px, col = '#1f2d3a', wt = 500, max = 999, al = 'left') => { c.fillStyle = col; c.textAlign = al; fitFont(c, t, max, px, wt); c.fillText(t, x, y); c.textAlign = 'left'; };
const inkLines = (c, L, x, y, px, dy, col, wt = 500, max = 999, al = 'left') => { const s = Math.min(...L.map((t) => fitFont(c, t, max, px, wt))); L.forEach((t, i) => ink(c, t, x, y + i * dy, s, col, wt, 999, al)); }; // all lines in one size
const inkDot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const inkPath = (c, P, col, w = 1.5, fill = null, close = false) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (col) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } };
const inkBars = (c, V, x, y, w, h, top, cols) => V.forEach(([t, v], i) => { const bw = w / V.length, k = (v / top) * h; c.fillStyle = cols[i % cols.length]; c.fillRect(x + i * bw + bw * 0.14, y - k, bw * 0.72, k); ink(c, t, x + (i + 0.5) * bw, y + 9, 8, '#44515e', 500, bw - 1, 'center'); });
const HUES = ['#1f4e8c', '#2a9d8f', '#e0a526', '#c8553d', '#7b5ea7', '#5c9c4a'];
// outline of Ireland, longitude and latitude
const EIRE = [-7.37, 55.38, -6.95, 55.24, -6.15, 55.23, -5.85, 54.83, -5.92, 54.62, -5.5, 54.5, -5.55, 54.27, -5.9, 54.1, -6.3, 54.0, -6.2, 53.63, -6.1, 53.35, -6.0, 52.97, -6.2, 52.55, -6.35, 52.2, -6.95, 52.15, -7.6, 52.05, -8.1, 51.82, -8.55, 51.65, -9.4, 51.47, -9.82, 51.45, -9.6, 51.6, -10.1, 51.6, -9.85, 51.75, -10.35, 51.9, -10.0, 52.08, -10.45, 52.1, -10.0, 52.24, -9.75, 52.45, -9.4, 52.6, -9.9, 52.57, -9.45, 52.93, -9.3, 53.1, -9.0, 53.15, -8.95, 53.27, -9.4, 53.23, -9.65, 53.24, -9.95, 53.38, -10.15, 53.42, -10.1, 53.55, -9.85, 53.6, -9.9, 53.75, -9.6, 53.85, -10.1, 53.96, -9.9, 54.2, -10.05, 54.28, -9.3, 54.3, -8.75, 54.27, -8.5, 54.28, -8.2, 54.5, -8.15, 54.63, -8.75, 54.65, -8.45, 54.93, -8.3, 55.13, -7.8, 55.2, -7.55, 55.14];
function eireMap(c, x, y, h, fill) { const k = h / 4, P = []; for (let i = 0; i < EIRE.length; i += 2) P.push([x + (EIRE[i] + 10.45) * 0.6 * k, y + (55.4 - EIRE[i + 1]) * k]); inkPath(c, P, '#3c5a46', 1.2, fill, true); return (lon, lat) => [x + (lon + 10.45) * 0.6 * k, y + (55.4 - lat) * k]; }
const graphAxes = (c, x, y, w, h, n = 6) => { c.strokeStyle = '#d5dde3'; c.lineWidth = 0.7; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(x + (i * w) / n, y - h); c.lineTo(x + (i * w) / n, y); c.moveTo(x, y - (i * h) / n); c.lineTo(x + w, y - (i * h) / n); c.stroke(); } inkPath(c, [[x, y - h], [x, y], [x + w, y]], '#1f2d3a', 1.4); };
// the lower part of the posters in 57-signage.js (sheet 150 x 212, free from y 88 down), in the order of POSTERS
const POSTER_BODY = [
  (c, w) => inkLines(c, ['Cad is ainm duit?', 'Is as Indreabhán mé.', 'An bhfuil cead agam', 'dul amach?', 'Gabh mo leithscéal.', 'Go raibh maith agat!'], 10, 102, 12.5, 18, '#1f2d3a', 500, w - 18),
  (c) => { graphAxes(c, 20, 196, 112, 96); const X = (x) => 57 + x * 18, Y = (y) => 178 - y * 18; inkPath(c, Array.from({ length: 31 }, (_, i) => -1.05 + i * 0.137).map((x) => [X(x), Y((x - 1) * (x - 1))]).filter((p) => p[1] > 100), '#c8553d', 2.2); inkPath(c, [[X(0), 100], [X(0), 196]], '#1f2d3a', 1); inkPath(c, [[20, Y(0)], [132, Y(0)]], '#1f2d3a', 1); inkDot(c, X(1), Y(0), 3, '#1f4e8c'); ink(c, '(1, 0)', X(1) - 10, Y(0) + 13, 10, '#1f4e8c', 600); },
  (c) => { for (const a of [0, 1.05, 2.1]) { c.save(); c.translate(75, 136); c.rotate(a); c.strokeStyle = '#8f7bb8'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, 50, 17, 0, 0, 7); c.stroke(); inkDot(c, 50, 0, 3.4, '#1f4e8c'); c.restore(); } for (const [x, y, q] of [[-4, -3, 0], [4, -2, 1], [0, 5, 0], [-6, 4, 1], [6, 5, 0]]) inkDot(c, 75 + x, 136 + y, 4.6, q ? '#8a9299' : '#c8553d'); [['prótón', '#c8553d', 12], ['neodrón', '#8a9299', 54], ['leictreon', '#1f4e8c', 100]].forEach(([t, col, x]) => { inkDot(c, x, 200, 3, col); ink(c, t, x + 5, 203, 9, '#1f2d3a', 600, 40); }); },
  (c, w) => { inkPath(c, [[20, 96], [20, 204]], '#8c3a2e', 2.5); [['1916', 'Éirí Amach na Cásca'], ['1919', 'An Chéad Dáil'], ['1922', 'Saorstát Éireann'], ['1937', 'Bunreacht na hÉireann']].forEach(([y, t], i) => { inkDot(c, 20, 104 + i * 28, 4.5, '#8c3a2e'); ink(c, y, 31, 103 + i * 28, 12, '#8c3a2e', 700); ink(c, t, 31, 115 + i * 28, 10.5, '#1f2d3a', 500, w - 40); }); },
  (c, w) => { c.fillStyle = '#bcdcec'; c.fillRect(8, 90, w - 16, 114); const X = (l) => 12 + (l + 9.95) * 118, Y = (l) => 92 + (53.42 - l) * 190; // the bay with its islands
    inkPath(c, [[8, 90], [w - 8, 90], [w - 8, Y(53.24)], [X(-9.0), Y(53.27)], [X(-9.2), Y(53.245)], [X(-9.31), Y(53.24)], [X(-9.45), Y(53.235)], [X(-9.54), Y(53.24)], [X(-9.56), Y(53.3)], [X(-9.63), Y(53.25)], [X(-9.71), Y(53.25)], [X(-9.76), Y(53.31)], [8, Y(53.32)]], '#6d8f5a', 1, '#cfe0b8', true);
    inkPath(c, [[w - 8, Y(53.2)], [X(-9.0), Y(53.15)], [X(-9.15), Y(53.16)], [X(-9.27), Y(53.155)], [X(-9.36), Y(53.08)], [X(-9.42), Y(52.98)], [X(-9.46), Y(52.92)], [X(-9.46), 204], [w - 8, 204]], '#6d8f5a', 1, '#cfe0b8', true);
    for (const [l, m, a, b] of [[-9.73, 53.12, 12, 3.2], [-9.59, 53.085, 5, 2.8], [-9.525, 53.06, 3.4, 2.6]]) { c.fillStyle = '#cfe0b8'; c.strokeStyle = '#6d8f5a'; c.beginPath(); c.ellipse(X(l), Y(m), a, b, 0.5, 0, 7); c.fill(); c.stroke(); }
    ink(c, 'Conamara', 22, 105, 10, '#3c5a46', 600); ink(c, 'Gaillimh', w - 44, 110, 9, '#1f2d3a', 600); inkDot(c, X(-9.42), Y(53.24), 2.6, '#c8553d'); ink(c, 'Indreabhán', X(-9.42) - 20, Y(53.24) - 5, 9.5, '#c8553d', 700); ink(c, 'Árainn', X(-9.85), Y(53.05), 9.5, '#1f2d3a', 600); ink(c, 'An Clár', w - 46, 188, 10, '#3c5a46', 600); },
  (c, w) => [['Simile', 'as cold as stone'], ['Metaphor', 'the sea is a drum'], ['Alliteration', 'silent, slow, salty'], ['Personification', 'the wind sulks']].forEach(([a, b], i) => { ink(c, a, 10, 102 + i * 28, 12, '#8a5a1e', 700); ink(c, b, 10, 114 + i * 28, 10.5, '#1f2d3a', 500, w - 18); }),
  (c, w) => [['je suis', 'nous sommes'], ['tu es', 'vous êtes'], ['il / elle est', 'ils sont']].forEach(([a, b], i) => { if (!i) ink(c, 'être', 10, 106, 15, '#1e3f8c', 700); c.fillStyle = i % 2 ? '#ffffff' : '#e8edf7'; c.fillRect(8, 114 + i * 26, w - 16, 24); ink(c, a, 13, 130 + i * 26, 11, '#1f2d3a', 500, 60); ink(c, b, 76, 130 + i * 26, 11, '#1f2d3a', 500, 62); }),
  (c, w) => { c.strokeStyle = '#1f2d3a'; c.lineWidth = 0.9; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(10, 100 + i * 8); c.lineTo(w - 10, 100 + i * 8); c.stroke(); } [[24, 128], [42, 120], [58, 116], [76, 108], [94, 116], [112, 104], [130, 112]].forEach(([x, y]) => { inkDot(c, x, y, 4, '#1f2d3a'); inkPath(c, [[x + 3.6, y], [x + 3.6, y - 24]], '#1f2d3a', 1.3); }); inkLines(c, ['feadóg stáin · fidil', 'bosca ceoil · bodhrán', 'Seisiún: Aoine 1.10'], 10, 164, 11.5, 17, '#6b2e5e', 600, w - 18); },
  (c, w) => { c.fillStyle = '#5c9c4a'; c.fillRect(10, 90, w - 20, 74); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.strokeRect(14, 94, w - 28, 66); for (const x of [14 + 18, 75, w - 32]) inkPath(c, [[x, 94], [x, 160]], '#fff', 1.2); for (const s of [0, 1]) c.strokeRect(s ? w - 22 : 14, 118, 8, 18); inkLines(c, ['Traenáil: Dé Luain 3.45', 'Cluiche: Dé Céadaoin 2.30'], 10, 180, 11, 16, '#1f2d3a', 600, w - 18); },
  (c, w) => { [['Athchúrsáil', '#2e7d32'], ['Bia', '#6d4c41'], ['Eile', '#37474f']].forEach(([t, col], i) => { const x = 14 + i * 44; c.fillStyle = col; c.fillRect(x, 108, 34, 52); c.fillRect(x - 2, 101, 38, 8); c.fillStyle = '#fff'; c.fillRect(x + 7, 120, 20, 5); ink(c, t, x + 17, 173, 9.5, '#1f2d3a', 600, 42, 'center'); }); ink(c, 'Múch an solas. Dún an doras.', 10, 194, 11, '#3f8a3a', 700, w - 18); },
  (c, w) => { c.fillStyle = '#d0587e'; c.beginPath(); c.moveTo(75, 146); c.bezierCurveTo(28, 116, 50, 84, 75, 104); c.bezierCurveTo(100, 84, 122, 116, 75, 146); c.fill(); inkLines(c, ['Éist le do chara.', 'Labhair le múinteoir.', 'Stop an bhulaíocht.'], 75, 166, 12.5, 17, '#1f2d3a', 600, w - 14, 'center'); },
  (c, w) => [['Codladh', '8–10 n-uaire', '#5b6fb0'], ['Bia', 'glasraí agus torthaí', '#5c9c4a'], ['Aclaíocht', '60 nóiméad sa lá', '#e0a526'], ['Cairde', 'bí ag caint', '#c8553d']].forEach(([a, b, col], i) => { inkDot(c, 22, 104 + i * 28, 10, col); ink(c, a, 38, 103 + i * 28, 12, '#1f2d3a', 700); ink(c, b, 38, 115 + i * 28, 10, '#44515e', 500, w - 46); }),
  (c, w) => { ['Lu', 'Má', 'Cé', 'Dé', 'Ao'].forEach((t, i) => ink(c, t, 28 + i * 24, 98, 10, '#44515e', 700, 22, 'center')); for (let j = 0; j < 9; j++) { if (j === 4) { c.fillStyle = '#dfe4e8'; c.fillRect(17, 104 + j * 11, 118, 9); ink(c, 'Lón', 76, 112 + j * 11, 8, '#44515e', 600, 40, 'center'); continue; } for (let i = 0; i < 5; i++) { if (i === 2 && j > 5) continue; c.fillStyle = HUES[(i * 5 + j * 3 + ((i * j) % 4)) % 6]; c.globalAlpha = 0.75; c.fillRect(17 + i * 24, 104 + j * 11, 22, 9); c.globalAlpha = 1; } } void w; },
  (c, w) => ['Bí in am.', 'Labhair Gaeilge.', 'Bíodh meas agat ar chách.', 'Coinnigh an scoil glan.', 'Múch an fón.'].forEach((t, i) => { inkDot(c, 17, 100 + i * 23, 8, '#17324d'); ink(c, String(i + 1), 17, 104 + i * 23, 11, '#fff', 700, 14, 'center'); ink(c, t, 30, 104 + i * 23, 9.6, '#1f2d3a', 600, w - 34); }),
  (c, w) => [['Céilí Mór', 'Halla · Dé hAoine'], ['Tráth na gCeist', 'Ranganna 1–3'], ['Lá Glas', 'caith rud éigin glas'], ['Biongó', 'Bialann · am lóin']].forEach(([a, b], i) => { c.fillStyle = i % 2 ? '#fdf0e0' : '#e6f2e4'; c.fillRect(8, 90 + i * 29, w - 16, 26); ink(c, a, 14, 101 + i * 29, 12, '#c06a1a', 700); ink(c, b, 14, 112 + i * 29, 9.5, '#44515e', 500, w - 26); }),
  (c, w) => [['Cré na Cille', 'Máirtín Ó Cadhain'], ['An Triail', 'Máiréad Ní Ghráda'], ['Géibheann', 'Caitlín Maude'], ['An tEarrach Thiar', 'Máirtín Ó Direáin']].forEach(([a, b], i) => { c.fillStyle = HUES[(i * 2 + 3) % 6]; c.fillRect(10, 92 + i * 29, 15, 22); ink(c, a, 31, 101 + i * 29, 12, '#4b3b2a', 700, w - 38); ink(c, b, 31, 112 + i * 29, 10, '#44515e', 500, w - 38); }),
  (c, w) => [['Tuismitheoirí', 'Cruinniú: Déardaoin 4.15'], ['Drámaíocht', 'Dé Céadaoin 1.15, Halla'], ['Leabharlann', 'Oscailte ag am lóin'], ['Caillte', 'Cóta dubh, Bliain 2']].forEach(([a, b], i) => { c.fillStyle = ['#fff3b0', '#d8ecff', '#d9f2d9', '#ffd6d6'][i]; c.fillRect(8, 90 + i * 29, w - 16, 26); ink(c, a, 14, 101 + i * 29, 11.5, '#17324d', 700); ink(c, b, 14, 112 + i * 29, 9.5, '#44515e', 500, w - 26); }),
  (c, w) => inkLines(c, ['1  Fáilte', '2  Miontuairiscí', '3  Clár ama', '4  Scrúduithe', '5  Turas scoile', '6  Aon ghnó eile'], 12, 104, 12.5, 18, '#1f2d3a', 500, w - 20),
  (c, w) => [['14 Eanáir', 'Oíche eolais'], ['1 Feabhra', 'Spriocdháta an CAO'], ['Márta', 'Laethanta oscailte'], ['1 Iúil', 'Athrú intinne']].forEach(([a, b], i) => { ink(c, a, 10, 102 + i * 28, 12, '#2a5d8f', 700); ink(c, b, 10, 114 + i * 28, 10.5, '#1f2d3a', 500, w - 18); }),
];
// the slide on the panel: 256 x 146, subject and title across the top
function slideCell(sub) {
  const [title, draw] = SLIDES[sub], name = DISPLAYS[sub].name;
  return signCell('slide|' + sub, 256, 146, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#17324d'; c.fillRect(0, 0, w, 30);
    ink(c, title, 9, 20, 15, '#fff', 700, 176); ink(c, name, w - 8, 19, 10, '#9fd3c7', 600, 64, 'right');
    draw(c, w, h);
  });
}
const slideTable = (c, H, L, X) => { H.forEach((t, i) => ink(c, t, X[i], 45, 10.5, '#2a7f6f', 700, 90)); L.forEach((l, j) => { if (j % 2 === 0) { c.fillStyle = '#eef3f7'; c.fillRect(6, 51 + j * 22, 244, 21); } }); X.forEach((x, i) => { const m = (X[i + 1] || 252) - x - 5, s = Math.min(...L.map((l) => fitFont(c, l[i], m, 12.5, i ? 500 : 700))); L.forEach((l, j) => ink(c, l[i], x, 66 + j * 22, s, '#1f2d3a', i ? 500 : 700)); }); };
const SLIDES = {
  gaeilge: ['An Aimsir Chaite', (c) => slideTable(c, ['Briathar', 'Dearfach', 'Diúltach'], [['bris', 'bhris mé', 'níor bhris mé'], ['fan', 'd’fhan mé', 'níor fhan mé'], ['ól', 'd’ól mé', 'níor ól mé'], ['ceannaigh', 'cheannaigh mé', 'níor cheannaigh mé']], [12, 76, 154])],
  fraincis: ['Les saisons', (c) => slideTable(c, ['Français', 'Gaeilge', 'Il fait…'], [['le printemps', 'an t-earrach', 'du vent'], ['l’été', 'an samhradh', 'chaud'], ['l’automne', 'an fómhar', 'du brouillard'], ['l’hiver', 'an geimhreadh', 'froid']], [12, 92, 182])],
  mata: ['Cothromóidí líneacha', (c) => { graphAxes(c, 18, 134, 110, 96, 8); inkPath(c, [[24, 134], [84, 38]], '#c8553d', 2.4); ink(c, 'y = 2x + 3', 146, 62, 17, '#1f2d3a', 700, 104); inkLines(c, ['x = 0  →  y = 3', 'x = 1  →  y = 5', 'x = 2  →  y = 7', 'fána = 2'], 146, 84, 12, 16, '#44515e', 500, 104); }],
  stair: ['Éirí Amach na Cásca 1916', (c) => { inkPath(c, [[16, 44], [16, 136]], '#8c3a2e', 2.5); [['24 Aibreán', 'Léitear an Forógra ag Ard-Oifig an Phoist'], ['29 Aibreán', 'Géilleann an Piarsach'], ['3–12 Bealtaine', 'Cuirtear na ceannairí chun báis']].forEach(([a, b], i) => { inkDot(c, 16, 50 + i * 32, 5, '#8c3a2e'); ink(c, a, 30, 50 + i * 32, 12.5, '#8c3a2e', 700); ink(c, b, 30, 64 + i * 32, 11.5, '#1f2d3a', 500, 218); }); }],
  tireolaiocht: ['Timthriall an uisce', (c, w, h) => { c.fillStyle = '#d7ebf6'; c.fillRect(0, 30, w, h - 30); inkPath(c, [[120, h], [178, 78], [204, 98], [232, 66], [w, 92], [w, h]], null, 0, '#8aa873', true); c.fillStyle = '#3d79b5'; c.fillRect(0, 122, 136, 24); for (const [x, y] of [[58, 54], [196, 48]]) { for (const [a, b, r] of [[-13, 3, 9], [0, 0, 12], [13, 4, 8]]) inkDot(c, x + a, y + b, r, '#ffffff'); } for (const x of [40, 60]) inkPath(c, [[x, 116], [x, 82], [x - 4, 88], [x, 82], [x + 4, 88]], '#c8553d', 2); inkPath(c, [[84, 50], [160, 46], [152, 41], [160, 46], [153, 52]], '#44515e', 2); for (const x of [186, 196, 206]) inkPath(c, [[x, 64], [x - 5, 80]], '#1f4e8c', 2); ink(c, 'galú', 70, 104, 12.5, '#c8553d', 700); ink(c, 'comhdhlúthú', 86, 66, 12, '#44515e', 700, 84); ink(c, 'frasaíocht', 206, 62, 11.5, '#1f4e8c', 700, 48); ink(c, 'an fharraige', 30, 138, 12, '#fff', 600); }],
  creideamh: ['Reiligiúin an domhain', (c) => slideTable(c, ['Reiligiún', 'Leabhar naofa', 'Áit adhartha'], [['Críostaíocht', 'an Bíobla', 'eaglais'], ['Ioslam', 'an Córan', 'mosc'], ['Giúdachas', 'an Tóra', 'sionagóg']], [12, 96, 180])],
  triail: ['An Triail', (c) => { ink(c, 'Máiréad Ní Ghráda, 1964', 12, 48, 12, '#44515e', 600); [['Téamaí', 'grá · uaigneas · éagóir · fimíneacht'], ['Carachtair', 'Máire · Pádraig · Bean Uí Chathasaigh · Mailí'], ['Ceist', 'Cé atá ciontach, dar leat?']].forEach(([a, b], i) => { ink(c, a, 12, 70 + i * 28, 12, '#2e6b4f', 700); ink(c, b, 12, 83 + i * 28, 11.5, '#1f2d3a', 500, 232); }); }],
  gno: ['Buiséad an teaghlaigh', (c) => { inkBars(c, [['Morgáiste', 34], ['Bia', 22], ['Taisteal', 14], ['Teas', 9], ['Coigilteas', 12]], 10, 128, 160, 80, 36, HUES); inkLines(c, ['Ioncam', '€3,400', 'Caiteachas', '€2,990', 'Fuílleach', '€410'], 182, 48, 12, 16, '#1f2d3a', 600, 70); }],
  bearla: ['Poetry: Seamus Heaney', (c) => [['The Forge', 'craft and the unknown'], ['Bogland', 'landscape as memory'], ['Sunlight', 'love in small things'], ['Postscript', 'the wind, the light, the swans']].forEach(([a, b], i) => { inkDot(c, 16, 50 + i * 24, 4, HUES[(i * 2 + 1) % 6]); ink(c, a, 28, 54 + i * 24, 13, '#1f2d3a', 700); ink(c, b, 108, 54 + i * 24, 11.5, '#44515e', 500, 140); })],
  piotagaras: ['Teoirim Phíotagaráis', (c) => { inkPath(c, [[24, 130], [24, 62], [114, 130]], '#1f4e8c', 2.4, '#dce7f5', true); c.strokeStyle = '#1f4e8c'; c.strokeRect(24, 122, 8, 8); ink(c, 'a', 12, 100, 14, '#1f2d3a', 700); ink(c, 'b', 64, 143, 13, '#1f2d3a', 700); ink(c, 'c', 74, 92, 14, '#c8553d', 700); ink(c, 'a² + b² = c²', 134, 66, 18, '#1f2d3a', 700, 114); inkLines(c, ['3² + 4² = 9 + 16', '= 25 = 5²', 'Triail: 5, 12, 13'], 134, 90, 12.5, 18, '#44515e', 500, 114); }],
  litriocht: ['Géibheann – Caitlín Maude', (c) => { [['Íomhá', 'ainmhí allta i ngéibheann'], ['Codarsnacht', 'saoirse agus daoirse'], ['Téama', 'cailliúint na saoirse'], ['An file', 'Casla, Conamara, 1941–1982']].forEach(([a, b], i) => { ink(c, a, 12, 52 + i * 25, 12, '#2e6b4f', 700, 84); ink(c, b, 100, 52 + i * 25, 11.5, '#1f2d3a', 500, 150); }); }],
  follaine: ['Codladh maith', (c) => { inkBars(c, [['Lu', 7], ['Má', 6.5], ['Cé', 7.5], ['Dé', 7], ['Ao', 6], ['Sa', 9.5], ['Do', 9]], 10, 128, 130, 82, 10, ['#5b6fb0']); inkLines(c, ['8–10 n-uaire san oíche', 'Fág an fón lasmuigh', 'Am codlata rialta', 'Aer úr gach lá'], 152, 56, 12, 20, '#1f2d3a', 600, 98); }],
};
// slides of the special rooms, by the number the rooms ask for: [title, subject, drawing], same size
const lessonIcon = (c, x, y, k) => { // white on blue, as on the safety signs
  inkDot(c, x, y, 24, '#1f5fae'); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
  if (k === 'apron') { inkPath(c, [[x - 6, y - 14], [x + 6, y - 14], [x + 7, y - 4], [x + 13, y], [x + 11, y + 16], [x - 11, y + 16], [x - 13, y], [x - 7, y - 4]], null, 0, '#fff', true); inkPath(c, [[x - 6, y - 14], [x, y - 20], [x + 6, y - 14]], '#fff', 2); inkPath(c, [[x - 6, y + 5], [x + 6, y + 5]], '#1f5fae', 1.6); return; }
  c.beginPath(); c.arc(x, y + 1, 13, 0, 7); c.fill();
  if (k === 'eyes') { c.fillStyle = '#17324d'; roundRect(c, x - 12, y - 5, 11, 8, 3); c.fill(); roundRect(c, x + 1, y - 5, 11, 8, 3); c.fill(); c.fillRect(x - 13, y - 3, 26, 2.4); }
  if (k === 'ears') { c.strokeStyle = '#17324d'; c.beginPath(); c.arc(x, y, 15, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.fillStyle = '#17324d'; for (const q of [-1, 1]) { roundRect(c, x + q * 14 - 3.5, y - 5, 7, 13, 3); c.fill(); } }
  if (k === 'mask') { c.fillStyle = '#17324d'; for (const q of [-5, 5]) { c.beginPath(); c.arc(x + q, y - 3, 1.7, 0, 7); c.fill(); } inkPath(c, [[x - 13, y - 1], [x, y + 1], [x + 13, y - 1]], '#17324d', 1.4); inkPath(c, [[x - 8, y + 2], [x, y], [x + 8, y + 2], [x + 7, y + 11], [x, y + 14], [x - 7, y + 11]], '#17324d', 1, '#9fc3e8', true); }
};
const inkArrow = (c, x0, y0, x1, y1, col, w = 2.4) => { const L = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / L, v = (y1 - y0) / L; inkPath(c, [[x0, y0], [x1 - u * 6, y1 - v * 6]], col, w); inkPath(c, [[x1, y1], [x1 - u * 8 - v * 4.5, y1 - v * 8 + u * 4.5], [x1 - u * 8 + v * 4.5, y1 - v * 8 - u * 4.5]], null, 0, col, true); };
const LESSONS = {
  8: ['Fótaisintéis', 'Bitheolaíocht', (c, w) => {
    inkPath(c, [[126, 128], [124, 104], [116, 88]], '#5c9c4a', 4);
    c.fillStyle = '#6fae5c'; c.beginPath(); c.moveTo(78, 96); c.bezierCurveTo(84, 56, 124, 42, 164, 50); c.bezierCurveTo(158, 88, 122, 106, 78, 96); c.fill(); inkPath(c, [[78, 96], [118, 78], [164, 50]], '#3f7a38', 1.6);
    for (const [x, y] of [[100, 86], [120, 77], [140, 65]]) { inkPath(c, [[x, y], [x + 2, y - 15]], '#3f7a38', 1); inkPath(c, [[x, y], [x + 15, y + 2]], '#3f7a38', 1); }
    inkDot(c, 230, 54, 13, '#f2b632'); inkArrow(c, 213, 58, 170, 62, '#e0a526'); ink(c, 'solas', 190, 51, 11, '#8a6410', 700, 40, 'center');
    inkArrow(c, 42, 66, 80, 74, '#44515e'); ink(c, 'CO₂', 10, 66, 14, '#44515e', 700); ink(c, 'dé-ocsaíd charbóin', 10, 48, 9.5, '#44515e', 500, 78);
    inkArrow(c, 108, 122, 120, 100, '#2f78c4'); ink(c, 'H₂O · uisce', 96, 121, 11.5, '#2f78c4', 700, 80, 'right');
    inkArrow(c, 150, 84, 184, 94, '#c8553d'); ink(c, 'O₂ · ocsaigin', 188, 99, 11.5, '#c8553d', 700, 64);
    c.fillStyle = '#eaf3e6'; c.fillRect(0, 125, w, 21); ink(c, '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', w / 2, 140, 15, '#1f2d3a', 700, w - 16, 'center'); }],
  9: ['Imoibrithe ceimiceacha', 'Ceimic', (c) => {
    [['Dó', 'CH₄ + 2O₂ → CO₂ + 2H₂O', '#c8553d'], ['Neodrú', 'HCl + NaOH → NaCl + H₂O', '#1f4e8c'], ['Miotal agus aigéad', 'Mg + 2HCl → MgCl₂ + H₂', '#2a7f6f']].forEach(([a, b, col], i) => { c.fillStyle = col; c.fillRect(10, 38 + i * 35, 4, 29); ink(c, a, 20, 49 + i * 35, 11.5, col, 700, 150); ink(c, b, 20, 65 + i * 35, 13.5, '#1f2d3a', 600, 172); });
    inkPath(c, [[214, 98], [203, 126], [204, 131], [243, 131], [244, 126], [233, 98]], null, 0, '#bfe0f2', true); inkPath(c, [[216, 62], [216, 88], [200, 126], [203, 132], [244, 132], [247, 126], [231, 88], [231, 62]], '#44515e', 2); inkPath(c, [[212, 62], [235, 62]], '#44515e', 2.4);
    for (const [x, y, r] of [[220, 116, 3], [229, 108, 2.2], [224, 100, 1.8], [234, 121, 2.4]]) { c.strokeStyle = '#3d79b5'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }],
  10: ['Sábháilteacht sa cheardlann', 'Ceardlann', (c, w) => {
    [['eyes', 'Gloiní cosanta'], ['ears', 'Cosaint cluas'], ['mask', 'Masc deannaigh'], ['apron', 'Naprún']].forEach(([k, t], i) => { const x = 34 + i * 62.5; lessonIcon(c, x, 63, k); ink(c, t, x, 101, 8.5, '#17324d', 700, 62, 'center'); });
    c.fillStyle = '#fbe9e7'; c.fillRect(0, 111, w, 35); inkDot(c, 24, 128.5, 12, '#f2c230'); inkDot(c, 24, 128.5, 8, '#c62828'); ink(c, 'Stad éigeandála: an cnaipe dearg', 44, 126, 12, '#8c1d18', 700, 204); ink(c, 'Ná húsáid meaisín gan cead an mhúinteora', 44, 139, 10, '#44515e', 500, 204); }],
  11: ['Táthú agus prásáil', 'Innealtóireacht', (c) => {
    inkPath(c, [[128, 38], [128, 138]], '#d5dde3', 1);
    ink(c, 'Táthú', 12, 48, 14, '#c8553d', 700); ink(c, 'Prásáil', 138, 48, 14, '#a8761a', 700);
    inkPath(c, [[12, 72], [54, 72], [62, 92], [12, 92]], '#44515e', 1.2, '#aeb8c0', true); inkPath(c, [[116, 72], [74, 72], [66, 92], [116, 92]], '#44515e', 1.2, '#aeb8c0', true); // two plates and the bead that joins them
    c.fillStyle = '#e07b39'; c.beginPath(); c.moveTo(52, 72); c.quadraticCurveTo(64, 62, 76, 72); c.lineTo(67, 93); c.lineTo(61, 93); c.closePath(); c.fill();
    c.fillStyle = '#aeb8c0'; c.strokeStyle = '#44515e'; c.lineWidth = 1.2; c.fillRect(138, 66, 72, 11); c.strokeRect(138, 66, 72, 11); c.fillRect(178, 80, 68, 11); c.strokeRect(178, 80, 68, 11); c.fillStyle = '#d9a02b'; c.fillRect(178, 77, 32, 3); inkPath(c, [[178, 80], [172, 77], [178, 77]], null, 0, '#d9a02b', true); inkPath(c, [[210, 77], [216, 80], [210, 80]], null, 0, '#d9a02b', true); // lapped, a thin film between
    inkLines(c, ['Leáitear an dá phíosa', 'agus an miotal líonta', 'cruach: thart ar 1,500 °C'], 12, 108, 10.5, 14, '#1f2d3a', 600, 110); inkLines(c, ['Ní leáitear ach', 'an miotal líonta', 'os cionn 450 °C'], 138, 108, 10.5, 14, '#1f2d3a', 600, 110); }],
  12: ['Dath agus solas', 'Ealaín', (c) => {
    ['#f7e017', '#fbb917', '#f28c1e', '#ea5b22', '#d8262c', '#a8266f', '#6b2c86', '#40409a', '#1f63b0', '#16929a', '#2f9e4f', '#93c13d'].forEach((col, i) => { const a = -Math.PI / 2 + (i - 0.5) * Math.PI / 6, r = i % 4 ? 46 : 52; c.fillStyle = col; c.beginPath(); c.arc(64, 90, r, a, a + Math.PI / 6 + 0.01); c.arc(64, 90, 18, a + Math.PI / 6 + 0.01, a, true); c.fill(); }); // the painter's wheel, the three primaries stand out
    [['Príomhdhathanna', 'buí · dearg · gorm'], ['Dathanna tánaisteacha', 'oráiste · corcra · glas'], ['Dathanna comhlántacha', 'os comhair a chéile']].forEach(([a, b], i) => { ink(c, a, 130, 54 + i * 32, 11, '#17324d', 700, 122); ink(c, b, 130, 68 + i * 32, 11, '#44515e', 500, 120); }); }],
  13: ['Bia sláintiúil', 'Eacnamaíocht Bhaile', (c) => {
    [['Milseáin, criospaí', 'ní gach lá', '#c8553d'], ['Ola, im', 'beagán', '#e0a526'], ['Feoil, iasc, uibheacha', '2', '#b9744f'], ['Bainne, iógart, cáis', '5', '#7fb0d8'], ['Arán, prátaí, pasta', '3–5', '#d9b45a'], ['Glasraí agus torthaí', '5–7', '#6fae5c']].forEach(([t, n, col], i) => {
      const y = 35 + i * 16.4, a = 3 + i * 8.6, b = a + 7.8; inkPath(c, [[60 - a, y], [60 + a, y], [60 + b, y + 15], [60 - b, y + 15]], null, 0, col, true); ink(c, t, 118, y + 11.5, 9.5, '#1f2d3a', 600); ink(c, n, 249, y + 11.5, i < 2 ? 10 : 12.5, i < 2 ? '#8c3a2e' : '#2a7f6f', 700, 40, 'right'); });
    ink(c, 'Pirimid an bhia: riar sa lá, 13–18 bliana', 128, 143, 9, '#44515e', 500, 240, 'center'); }],
  14: ['Dearadh faisin', 'Teicstílí', (c) => {
    const figure = (x, col, sk, tr) => { // a quick fashion sketch: long legs, a loose line
      inkDot(c, x, 43, 4.6, '#d9b194'); inkPath(c, [[x - 5, 42], [x - 3, 37.5], [x + 3, 37.5], [x + 5, 42]], null, 0, '#4a3226', true); inkPath(c, [[x, 47], [x, 51]], '#d9b194', 2.4);
      inkPath(c, [[x - 9, 53], [x - 15, 72], [x - 9, 86]], '#d9b194', 2.2); inkPath(c, [[x + 9, 53], [x + 14, 70], [x + 17, 86]], '#d9b194', 2.2);
      if (tr) { inkPath(c, [[x - 7, 78], [x + 7, 78], [x + 12, 134], [x + 3, 134], [x, 92], [x - 4, 134], [x - 12, 134]], '#1f2d3a', 1, sk, true); inkPath(c, [[x - 9, 51], [x + 9, 51], [x + 11, 84], [x - 11, 84]], '#1f2d3a', 1, col, true); } else { inkPath(c, [[x - 4, 108], [x - 5, 134]], '#d9b194', 2.4); inkPath(c, [[x + 4, 108], [x + 6, 134]], '#d9b194', 2.4); inkPath(c, [[x - 8, 51], [x + 8, 51], [x + 6, 72], [x + 20, 112], [x - 20, 112], [x - 6, 72]], '#1f2d3a', 1, col, true); inkPath(c, [[x - 6, 72], [x + 6, 72]], sk, 3); } };
    figure(32, '#2f7f86', '#e0a526', false); figure(84, '#c8553d', '#2b3a4a', true);
    ['1  Taighde', '2  Sceitse', '3  Patrún', '4  Gearradh', '5  Fuáil'].forEach((t, i) => ink(c, t, 126, 52 + i * 19, 12.5, '#1f2d3a', 600, 66));
    [['#2f7f86', '#ffffff'], ['#c8553d', '#f6e3c5'], ['#e0a526', '#8a5a1e']].forEach(([p, q], i) => { const x = 204, y = 40 + i * 34; c.fillStyle = p; c.fillRect(x, y, 42, 29); c.fillStyle = q; for (let k = 0; k < 5; k++) { if (i === 0) c.fillRect(x + 3 + k * 8.4, y, 2, 29); else if (i === 1) { c.fillRect(x, y + 3 + k * 6, 42, 1.6); c.fillRect(x + 3 + k * 8.4, y, 1.6, 29); } else for (let m = 0; m < 3; m++) { c.beginPath(); c.arc(x + 5 + k * 8 + (m % 2) * 3, y + 6 + m * 9, 1.8, 0, 7); c.fill(); } } }); }],
  15: ['Peirspictíocht dhá phointe', 'Grafaic', (c) => {
    const L = [12, 62], R = [244, 62], to = (P, V, x) => [x, P[1] + ((V[1] - P[1]) * (x - P[0])) / (V[0] - P[0])], T = [112, 78], B = [112, 132], a = 66, b = 174, meet = (P, U, Q, V) => { const m = (U[1] - P[1]) / (U[0] - P[0]), n = (V[1] - Q[1]) / (V[0] - Q[0]), x = (Q[1] - P[1] + m * P[0] - n * Q[0]) / (m - n); return [x, P[1] + m * (x - P[0])]; };
    inkPath(c, [[6, 62], [250, 62]], '#7d8a96', 1); ink(c, 'léaslíne', 128, 57, 10.5, '#44515e', 600, 70, 'center');
    const la = to(T, L, a), lb = to(B, L, a), ra = to(T, R, b), rb = to(B, R, b), bk = meet(la, R, ra, L); c.setLineDash([3, 3]); for (const [P, V] of [[T, L], [B, L], [T, R], [B, R], [la, R], [ra, L]]) inkPath(c, [P, V], '#c8553d', 0.9); c.setLineDash([]);
    inkPath(c, [T, la, lb, B], '#17324d', 2, '#c4d4e6', true); inkPath(c, [T, ra, rb, B], '#17324d', 2, '#e4edf6', true); inkPath(c, [T, la, bk, ra], '#17324d', 2, '#f7fafc', true); inkDot(c, ...L, 3.6, '#c8553d'); inkDot(c, ...R, 3.6, '#c8553d'); }],
  16: ['Clár an chruinnithe', 'Bord Bainistíochta', (c) => ['Fáilte agus leithscéalta', 'Miontuairiscí', 'Tuairisc an phríomhoide', 'Airgeadas', 'Sláinte agus sábháilteacht', 'Aon ghnó eile'].forEach((t, i) => { ink(c, String(i + 1), 12, 51 + i * 17.4, 12.5, '#2a7f6f', 700); ink(c, t, 28, 51 + i * 17.4, 12.5, '#1f2d3a', 500, 216); })],
  17: ['Na nótaí ceoil', 'Ceol', (c) => {
    const y0 = 92, s = 8.5, G = y0 - s, P = (a, b) => [24 + a * s, G + b * s]; for (let i = 0; i < 5; i++) inkPath(c, [[10, y0 - i * s], [246, y0 - i * s]], '#1f2d3a', 1); inkPath(c, [[246, y0], [246, y0 - 4 * s]], '#1f2d3a', 1.6);
    c.strokeStyle = '#1f2d3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(...P(0, 0.55)); for (const q of [[-0.9, 0.5, -0.9, -0.9, 0.1, -0.95], [1.4, -1, 1.5, 0.95, 0.1, 1], [-1.7, 1.1, -2, -0.9, -0.9, -2], [0.3, -3.1, 1, -3.7, 0.7, -4.7], [0.4, -5.5, -0.5, -4.9, -0.35, -3.6]]) c.bezierCurveTo(...P(q[0], q[1]), ...P(q[2], q[3]), ...P(q[4], q[5])); c.lineTo(...P(0.5, 1.9)); c.bezierCurveTo(...P(0.55, 2.8), ...P(-0.7, 2.8), ...P(-0.7, 2.1)); c.stroke(); inkDot(c, ...P(-0.45, 2.05), 2, '#1f2d3a'); // the G clef
    ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'].forEach((n, i) => { const x = 58 + i * 24.5, y = y0 + s - i * s / 2; if (!i) inkPath(c, [[x - 8, y], [x + 8, y]], '#1f2d3a', 1); c.fillStyle = '#1f2d3a'; c.beginPath(); c.ellipse(x, y, 5, 3.7, -0.35, 0, 7); c.fill(); const up = i < 6; inkPath(c, up ? [[x + 4.4, y - 1], [x + 4.4, y - 27]] : [[x - 4.4, y + 1], [x - 4.4, y + 27]], '#1f2d3a', 1.5); ink(c, n, x, 123, 13, '#1f4e8c', 700, 20, 'center'); ink(c, ['d', 'r', 'm', 'f', 's', 'l', 't', 'd′'][i], x, 138, 12, '#c8553d', 600, 20, 'center'); }); }],
  18: ['An lá inniu', 'Fáilte!', (c) => {
    c.fillStyle = '#f3f5f7'; roundRect(c, 10, 38, 72, 62, 5); c.fill(); c.fillStyle = '#c8553d'; roundRect(c, 10, 38, 72, 17, 5); c.fill(); ink(c, 'Nollaig', 46, 50.5, 11.5, '#fff', 700, 64, 'center'); ink(c, '1', 46, 84, 28, '#1f2d3a', 700, 60, 'center'); ink(c, 'Dé Máirt', 46, 96, 10.5, '#44515e', 600, 64, 'center');
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; inkPath(c, [[24 + Math.cos(a) * 11, 122 + Math.sin(a) * 11], [24 + Math.cos(a) * 15, 122 + Math.sin(a) * 15]], '#e0a526', 2); } inkDot(c, 24, 122, 8, '#f2b632'); ink(c, 'grianach', 44, 126, 11.5, '#1f2d3a', 600, 46);
    [['9.00', 'Fáilte', '#e0a526'], ['9.30', 'Léamh', '#2a9d8f'], ['11.00', 'Sos', '#c8553d'], ['11.15', 'Ealaín', '#7b5ea7'], ['12.50', 'Lón', '#5c9c4a']].forEach(([h, t, col], i) => { const y = 38 + i * 20.6; c.fillStyle = i % 2 ? '#ffffff' : '#eef3f7'; c.fillRect(98, y, 150, 19.6); inkDot(c, 109, y + 9.8, 5.5, col); ink(c, h, 122, y + 14.4, 12, '#44515e', 600); ink(c, t, 164, y + 14.8, 13.5, '#1f2d3a', 700, 80); }); }],
};
function lessonCell(k) {
  if (!LESSONS[k]) return slideCell('fraincis');
  const [title, subject, draw] = LESSONS[k];
  return signCell('lesson|' + k, 256, 146, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#17324d'; c.fillRect(0, 0, w, 30);
    ink(c, title, 9, 20, 15, '#fff', 700, 168); ink(c, subject, w - 8, 19, 10, '#9fd3c7', 600, 72, 'right');
    c.lineJoin = 'round'; draw(c, w, h);
  });
}
// pupils' own work on A4 paper: [title, drawing]
const WORK = {
  ceantar: ['Mo Cheantar', (c) => inkLines(c, ['Tá mé i mo chónaí', 'in Indreabhán. Is áit', 'álainn í, cois farraige.', 'Bím ag snámh agus', 'ag imirt peile.'], 6, 34, 8.4, 13, '#22409a', 500, 72)],
  briathra: ['Neamhrialta', (c) => inkLines(c, ['abair   beir', 'bí        clois', 'déan    faigh', 'feic      ith', 'tabhair  tar', 'téigh'], 8, 34, 9, 13, '#1f2d3a', 500, 70)],
  famille: ['Ma famille', (c) => { for (const [x, y, t, k] of [[24, 40, 'papa', 0], [60, 40, 'maman', 3], [24, 82, 'moi', 1], [60, 82, 'ma sœur', 2]]) { inkDot(c, x, y, 9, HUES[k]); ink(c, t, x, y + 19, 7.5, '#1f2d3a', 500, 38, 'center'); } inkPath(c, [[33, 40], [51, 40]], '#44515e', 1.2); }],
  nombres: ['Les nombres', (c) => inkLines(c, ['un  deux  trois', 'quatre  cinq', 'six  sept  huit', 'neuf  dix', 'vingt  cent'], 8, 36, 9, 14, '#1e3f8c', 500, 70)],
  ciorcal: ['Ciorcal', (c) => { c.strokeStyle = '#1f4e8c'; c.lineWidth = 1.6; c.beginPath(); c.arc(42, 56, 25, 0, 7); c.stroke(); inkPath(c, [[42, 56], [67, 56]], '#c8553d', 1.4); ink(c, 'r', 52, 53, 9, '#c8553d', 700); ink(c, 'C = 2πr', 8, 98, 10, '#1f2d3a', 600); ink(c, 'A = πr²', 47, 98, 10, '#1f2d3a', 600); }],
  taisteal: ['Taisteal ar scoil', (c) => inkBars(c, [['Bus', 13], ['Carr', 8], ['Siúl', 5], ['Rothar', 3]], 6, 98, 74, 62, 14, HUES)],
  liamh: ['Líne ama', (c) => { inkPath(c, [[12, 30], [12, 110]], '#8c3a2e', 1.6); [['1798', 'Éirí Amach'], ['1845', 'An Gorta Mór'], ['1916', 'Éirí Amach'], ['1922', 'Saorstát']].forEach(([a, b], i) => { inkDot(c, 12, 36 + i * 21, 3, '#8c3a2e'); ink(c, a, 20, 36 + i * 21, 8.5, '#8c3a2e', 700); ink(c, b, 20, 45 + i * 21, 8, '#1f2d3a', 500, 60); }); }],
  daonra: ['Daonra na hÉireann', (c) => { inkBars(c, [['1841', 8.2], ['1851', 6.6], ['1861', 5.8]], 8, 94, 70, 60, 8.6, ['#8c3a2e', '#c8553d', '#e0a526']); ink(c, 'milliún duine', 43, 113, 8, '#44515e', 500, 70, 'center'); }],
  carraig: ['Carraigeacha', (c) => [['eibhear', 'Conamara', '#c79a8f'], ['aolchloch', 'Boirinn', '#a9b1b5'], ['marmar', 'Conamara', '#7fae8d']].forEach(([a, b, col], i) => { c.fillStyle = col; c.beginPath(); c.ellipse(20, 40 + i * 26, 12, 8, 0.2, 0, 7); c.fill(); ink(c, a, 37, 39 + i * 26, 9, '#1f2d3a', 700); ink(c, b, 37, 48 + i * 26, 8, '#44515e', 500); })],
  aeraid: ['Teocht, Gaillimh', (c) => { inkBars(c, [['E', 6], ['', 6], ['M', 7], ['', 9], ['B', 11], ['', 14], ['I', 15], ['', 15], ['M', 14], ['', 11], ['S', 8], ['', 7]], 5, 94, 76, 58, 17, ['#e0a526']); ink(c, '°C sa mhí', 43, 113, 8, '#44515e', 500, 70, 'center'); }],
  colmcille: ['Naomh Colm Cille', (c) => inkLines(c, ['521  Gartán', '546  Doire', '563  Oileán Í', '597  a bhás'], 8, 38, 9.5, 17, '#1f2d3a', 500, 70)],
  feilte: ['Féilte', (c) => [['Nollaig', 0], ['Cáisc', 1], ['Ramadan', 2], ['Diwali', 3], ['Hanukkah', 4]].forEach(([t, k], i) => { inkDot(c, 14, 36 + i * 17, 5, HUES[k]); ink(c, t, 25, 39 + i * 17, 9.5, '#1f2d3a', 500, 54); })],
  seanfhocail: ['Seanfhocail', (c) => inkLines(c, ['Ní neart go cur', 'le chéile.', 'Tús maith,', 'leath na hoibre.', 'Is maith an t-anlann', 'an t-ocras.'], 7, 34, 8.8, 13, '#2e6b4f', 600, 72)],
  carachtair: ['Máire', (c) => { inkDot(c, 42, 46, 13, '#e8c9ae'); inkPath(c, [[28, 48], [30, 32], [42, 29], [54, 32], [56, 48], [52, 38], [32, 38]], null, 0, '#5a3826', true); inkLines(c, ['ciúin · dílis', 'uaigneach', 'láidir sa deireadh'], 42, 78, 9, 13, '#1f2d3a', 500, 74, 'center'); }],
  swot: ['Anailís SWOT', (c) => [['Láidreachtaí', '#d9f2d9'], ['Laigí', '#ffd6d6'], ['Deiseanna', '#d8ecff'], ['Bagairtí', '#fff3b0']].forEach(([t, col], i) => { const x = 6 + (i % 2) * 38, y = 28 + Math.floor(i / 2) * 42; c.fillStyle = col; c.fillRect(x, y, 36, 40); ink(c, t, x + 3, y + 10, 7.5, '#1f2d3a', 700, 31); c.fillStyle = '#9aa1a6'; for (let k = 0; k < 3; k++) c.fillRect(x + 3, y + 17 + k * 7, 28 - ((k * 9 + i * 5) % 12), 1.6); })],
  brabus: ['Brabús', (c) => { inkLines(c, ['Ioncam       €480', 'Costais     − €310', 'Brabús        €170'], 7, 40, 9, 18, '#1f2d3a', 600, 72); inkPath(c, [[7, 64], [77, 64]], '#1f2d3a', 1); inkBars(c, [['', 48], ['', 31], ['', 17]], 12, 112, 60, 26, 50, ['#5c9c4a', '#c8553d', '#1f4e8c']); }],
  myplace: ['My Place', (c) => inkLines(c, ['Grey sea, green field,', 'the bus at ten to nine.', 'Rain comes in sideways', 'over the pier wall', 'and we run, laughing,', 'to the door.'], 6, 34, 8.4, 13, '#22409a', 500, 73)],
  review: ['Book review', (c) => { c.fillStyle = '#1f4e8c'; c.fillRect(24, 28, 36, 46); c.fillStyle = '#e0a526'; c.fillRect(29, 36, 26, 4); c.fillRect(29, 44, 18, 3); for (let i = 0; i < 5; i++) inkDot(c, 22 + i * 10, 86, 3.4, i < 4 ? '#e0a526' : '#d5dde3'); inkLines(c, ['A great read for', 'Second Years.'], 42, 100, 8.4, 11, '#1f2d3a', 500, 72, 'center'); }],
  pi: ['π', (c) => inkLines(c, ['3.1415926535', '8979323846', '2643383279', '5028841971', '6939937510', '5820974944'], 8, 36, 10, 14, '#1f4e8c', 600, 70)],
  triantain: ['Triantáin', (c) => [['comhshleasach', [[34, 41], [42, 27], [50, 41]]], ['comhchosach', [[36, 72], [42, 55], [48, 72]]], ['corrshleasach', [[28, 103], [50, 88], [56, 103]]]].forEach(([t, P], i) => { inkPath(c, P, HUES[i], 1.6, null, true); ink(c, t, 42, 49 + i * 31, 8, '#1f2d3a', 600, 74, 'center'); })],
  fili: ['Filí', (c) => [['Caitlín Maude', 'Géibheann'], ['Máirtín Ó Direáin', 'An tEarrach Thiar'], ['Nuala Ní Dhomhnaill', 'Mo Ghrá-sa']].forEach(([a, b], i) => { ink(c, a, 7, 38 + i * 26, 8.6, '#2e6b4f', 700, 72); ink(c, b, 7, 49 + i * 26, 8.6, '#1f2d3a', 500, 72); })],
  dialann: ['Dialann', (c) => inkLines(c, ['Dé hAoine', 'Bhí cluiche againn', 'inniu agus bhuamar!', 'Chuaigh muid abhaile', 'ar an mbus agus', 'muid ag canadh.'], 6, 34, 8.6, 13, '#22409a', 500, 73)],
  pirimid: ['Pirimid an bhia', (c) => ['ó am go ham', 'ola', 'feoil · iasc', 'bainne · cáis', 'arán · prátaí', 'glasraí · torthaí'].forEach((t, i) => { const y = 27 + i * 14, a = 6 + i * 6.2, b = a + 6; inkPath(c, [[42 - a, y], [42 + a, y], [42 + b, y + 13], [42 - b, y + 13]], null, 0, ['#c8553d', '#e0a526', '#c98f6b', '#7fb0d8', '#d9b45a', '#6fae5c'][i], true); ink(c, t, 42, y + 9.5, 7, '#1f2d3a', 600, 74, 'center'); })],
  cuig: ['5 rud gach lá', (c) => inkLines(c, ['1  Bí gníomhach', '2  Labhair le cara', '3  Tabhair aird', '4  Foghlaim rud nua', '5  Cuidigh le duine'], 7, 38, 8.8, 15, '#1f2d3a', 500, 72)],
};
function workCell(k) {
  const [title, draw] = WORK[k];
  return signCell('work|' + k, 84, 119, (c, w, h) => { c.fillStyle = '#fdfdfb'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d3d8dc'; c.lineWidth = 1; c.strokeRect(0.5, 0.5, w - 1, h - 1); ink(c, title, 6, 16, 11.5, '#1f2d3a', 700, w - 12); draw(c, w, h); });
}
// wall maps of Ireland, A1: the Gaeltacht areas, the provinces and cities, rivers and mountains
const mapText = (c, at, t, lon, lat, al, px, col = '#1f2d3a', wt = 600) => ink(c, t, ...at(lon, lat), px, col, wt, 90, al);
const MAPS = {
  gaeltacht: ['Na Gaeltachtaí', '#2e6b4f', (c, at) => [['Dún na nGall', -8.35, 54.95, 7], ['Maigh Eo', -9.75, 54.15, 5], ['Gaillimh', -9.5, 53.32, 7], ['Ciarraí', -10.2, 52.12, 5], ['Corcaigh', -9.15, 51.93, 4], ['Port Láirge', -7.6, 52.07, 3], ['An Mhí', -6.8, 53.66, 3]].forEach(([t, lon, lat, r]) => { const [x, y] = at(lon, lat); inkDot(c, x, y, r, '#2e6b4f'); ink(c, t, x + r + 2, y + 3, 8.5, '#1f2d3a', 700, 60); })],
  cuigi: ['Cúigí agus cathracha', '#8a2c3b', (c, at) => {
    for (const [t, lon, lat] of [['Ulaidh', -7.4, 54.36], ['Connacht', -8.85, 53.8], ['Laighin', -7.05, 52.86], ['Mumhain', -8.85, 52.2]]) mapText(c, at, t, lon, lat, 'center', 12, '#8a2c3b', 700);
    for (const [t, lon, lat, u, v, al] of [['Béal Feirste', -5.93, 54.6, -6.05, 54.66, 'right'], ['Doire', -7.32, 55, -7.2, 54.95, 'left'], ['Gaillimh', -9.05, 53.27, -9.15, 53.31, 'right'], ['Baile Átha Cliath', -6.26, 53.35, -6.38, 53.33, 'right'], ['Luimneach', -8.63, 52.66, -8.5, 52.6, 'left'], ['Port Láirge', -7.11, 52.26, -7.1, 51.95, 'left'], ['Corcaigh', -8.47, 51.9, -8.4, 51.72, 'left']]) { inkDot(c, ...at(lon, lat), 2.2, '#1f2d3a'); mapText(c, at, t, u, v, al, 8.5); } }],
  aibhneacha: ['Aibhneacha agus sléibhte', '#1f4e8c', (c, at) => {
    for (const P of [[-7.92, 54.23, -8.05, 53.95, -7.97, 53.5, -7.95, 53.25, -8.3, 52.92, -8.63, 52.66, -9.5, 52.6], [-6.95, 53.35, -6.68, 53.65, -6.25, 53.72], [-9.25, 51.93, -8.47, 51.9, -8.25, 51.85], [-6.2, 54.2, -6.42, 54.6, -6.65, 55.15]]) { const Q = []; for (let i = 0; i < P.length; i += 2) Q.push(at(P[i], P[i + 1])); inkPath(c, Q, '#2f78c4', 2); }
    inkDot(c, ...at(-6.42, 54.6), 4, '#2f78c4');
    for (const [t, m, lon, lat, u, v, al] of [['Corrán Tuathail', '1,038 m', -9.74, 52, -9.55, 52.3, 'left'], ['Log na Coille', '925 m', -6.46, 52.97, -6.65, 52.92, 'right'], ['An tEargail', '751 m', -8.11, 55.03, -8.35, 55.05, 'right']]) { const [x, y] = at(lon, lat); inkPath(c, [[x - 4.5, y + 4], [x, y - 5], [x + 4.5, y + 4]], null, 0, '#7a5a3a', true); mapText(c, at, t, u, v, al, 8.5); mapText(c, at, m, u, v - 0.2, al, 8); }
    for (const [t, u, v, al] of [['An tSionainn', -8.2, 53.42, 'right'], ['An Bhóinn', -6.3, 53.82, 'right'], ['An Laoi', -8.35, 51.66, 'left'], ['Loch nEathach', -6.65, 54.6, 'right']]) mapText(c, at, t, u, v, al, 8.5, '#1f4e8c', 700); }],
};
const mapCell = (k) => signCell('map|' + k, 150, 212, (c, w, h) => { const [t, col, draw] = MAPS[k]; c.fillStyle = '#dcebf3'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(0, 0, w, 23); ink(c, t, w / 2, 16.5, 13, '#fff', 700, w - 10, 'center'); draw(c, eireMap(c, 15, 28, 178, '#dbe6c6')); });
const bannerCell = (t) => signCell('banner|' + t, 156, 25, (c, w, h) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h); ink(c, t, w / 2, 18.5, 17, '#17324d', 700, w - 10, 'center'); });
const fireNoticeCell = () => signCell('fireNotice', 116, 164, (c, w, h) => { // what to do in a fire, by every classroom door
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3261e'; c.fillRect(0, 0, w, 30); ink(c, 'I gcás dóiteáin', w / 2, 20, 14, '#fff', 700, w - 10, 'center');
  ['Brúigh an t-aláram.', 'Fág an seomra go ciúin.', 'Dún an doras i do dhiaidh.', 'Téigh go dtí an pointe', 'cruinnithe.'].forEach((t, i) => { if (i < 4) { inkDot(c, 12, 46 + i * 23, 7, '#b3261e'); ink(c, String(i + 1), 12, 50 + i * 23, 10, '#fff', 700, 12, 'center'); } ink(c, t, 22, i < 4 ? 50 + i * 23 : 131, 7.6, '#1f2d3a', 600, w - 24); });
  ink(c, 'Ná húsáid an t-ardaitheoir.', w / 2, 154, 9.5, '#b3261e', 700, w - 8, 'center');
});
// what each room teaches: name over the boards, colour of the cloth, of the chairs and of the first press, posters (57-signage.js), pupils' work, a thing on the desk and on a press
const DISPLAYS = {
  gaeilge: { name: 'Gaeilge', cloth: '#2e6b4f', chairs: '#2f63a8', posters: [0, 14, 15], work: ['ceantar', 'briathra', 'seanfhocail'], map: 'gaeltacht', plant: true },
  fraincis: { name: 'Fraincis', cloth: '#2c5e8a', chairs: '#2e8b57', posters: [6, 10, 11], work: ['famille', 'nombres'], press: '#c9d3d8' },
  mata: { name: 'Matamaitic', cloth: '#2c5e8a', chairs: '#3a8f9a', posters: [1, 12, 13], work: ['ciorcal', 'taisteal'], plant: true },
  stair: { name: 'Stair', cloth: '#8a2c3b', chairs: '#2f63a8', posters: [3, 13, 10], work: ['liamh', 'daonra'], map: 'cuigi', press: '#c9b08a' },
  tireolaiocht: { name: 'Tíreolaíocht', cloth: '#2e6b4f', chairs: '#c0392b', posters: [4, 9, 12], work: ['carraig', 'aeraid'], map: 'aibhneacha', desk: 'globe' },
  creideamh: { name: 'Creideamh', cloth: '#6a5a8c', chairs: '#7b5ea7', posters: [10, 11, 13], work: ['colmcille', 'feilte'], plant: true },
  triail: { name: 'Gaeilge', cloth: '#a0522d', chairs: '#2e8b57', posters: [15, 0, 14], work: ['carachtair', 'seanfhocail'], press: '#c9d3d8' },
  gno: { name: 'Gnó', cloth: '#2c5e8a', chairs: '#2f63a8', posters: [18, 12, 13], work: ['swot', 'brabus'], plant: true },
  bearla: { name: 'Béarla', cloth: '#8a2c3b', chairs: '#3a8f9a', posters: [5, 10, 12], work: ['myplace', 'review'], plant: true },
  piotagaras: { name: 'Matamaitic', cloth: '#6a5a8c', chairs: '#c0392b', posters: [1, 9, 13], work: ['pi', 'triantain', 'ciorcal'] },
  litriocht: { name: 'Gaeilge', cloth: '#2e6b4f', chairs: '#2f63a8', posters: [15, 14, 0], work: ['fili', 'dialann', 'briathra'], press: '#c9b08a' },
  follaine: { name: 'OSPS', cloth: '#2f7f86', chairs: '#3a8f9a', posters: [11, 10, 8], work: ['pirimid', 'cuig'], plant: true },
};
// posters and work stuck on one panel of a movable wall; how: 0 name, poster and two pages, 1 six pages, 2 two posters
function panelDisplay(r, s, a, D, how) {
  const pin = (cell, u, y, w, h) => wallSign(r, s, a + u, r.y + y, cell, w, h, 'sign', 0.026), W = D.work;
  if (how === 0) { pin(bannerCell(D.name), 0, 1.93, 0.5, 0.08); pin(posterCell(D.posters[0]), 0, 1.64, 0.297, 0.42); W.slice(0, 2).forEach((k, i) => pin(workCell(k), i * 0.29 - 0.145, 1.23, 0.21, 0.297)); }
  else if (how === 1) for (let i = 0; i < 6; i++) pin(workCell(W[(i + (i >> 1)) % W.length]), (i % 2) * 0.29 - 0.145, 1.8 - (i >> 1) * 0.34 + ((i * 7) % 5 - 2) * 0.006, 0.21, 0.297);
  else D.posters.slice(1, 3).forEach((k, i) => pin(posterCell(k), 0, 1.74 - i * 0.5, 0.297, 0.42));
}
// notice board 1200 x 900 with its middle 1.5 m up: a name strip, then posters (A3) and pupils' work (A4); how: 0 poster between work, 1 three posters, 2 work alone
function displayBoard(r, s, a, D, how = 0) {
  atWall(r, s, a, 'pinboard', r.y + 1.05, D.cloth);
  const pin = (cell, u, y, w, h) => wallSign(r, s, a + u, r.y + y, cell, w, h, 'sign', 0.02), W = D.work;
  pin(bannerCell(D.name), 0, 1.885, 0.5, 0.08);
  if (how % 3 === 1) { D.posters.forEach((k, i) => pin(posterCell(k), (i - 1) * 0.38, 1.6 - (i % 2) * 0.04, 0.297, 0.42)); W.forEach((k, i) => pin(workCell(k), (i - (W.length - 1) / 2) * 0.4, 1.21, 0.21, 0.27)); return; }
  if (how % 3 === 0) pin(posterCell(D.posters[0]), 0, 1.5, 0.297, 0.42);
  for (let i = 0; i < 8; i++) { const u = [-0.485, -0.263, 0.263, 0.485][i % 4], row = i < 4 ? 1.65 : 1.29; if (how % 3 === 0 || i !== 5) pin(workCell(W[(i + Math.floor(i / 4)) % W.length]), u, row + ((i * 7) % 5 - 2) * 0.008, 0.2, 0.283); }
}

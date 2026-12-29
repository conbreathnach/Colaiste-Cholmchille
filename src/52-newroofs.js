// ---------------------------------------------------------------------------
// Roofs of the new building as drawn on the sections and elevations (sheets 2100 to 2102; table of the printed levels in
// docs/log/facades.md). Heights above the ground floor level 28.200 m
// ---------------------------------------------------------------------------
// mono-pitch wings: height at the high wall, overhangs [-x, +x, -z, +z]; the height at the eaves is that of the plan data
const WING = { mono_east: { hi: 10.76, o: [0.24, 0.21, 0.21, 0.47] }, mono_south: { hi: 10.77, o: [0.1, 0.1, 0.3, 0.2] } };
const rectAt = ([x0, x1, z0, z1], y) => [V3(x0, y, z0), V3(x1, y, z0), V3(x1, y, z1), V3(x0, y, z1)];
const growRect = ([x0, x1, z0, z1], d) => [x0 - d, x1 + d, z0 - d, z1 + d];
// four faces between two rectangles at their heights; face: the way they look ('up', 'down', 'out', 'in')
function roofRing(g, A, ya, B, yb, face) {
  const p = rectAt(A, ya), q = rectAt(B, yb), cx = (A[0] + A[1]) / 2, cz = (A[2] + A[3]) / 2;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, m = p[i].clone().add(p[j]).add(q[i]).add(q[j]).multiplyScalar(0.25), c = V3(cx, m.y, cz);
    g.face([p[i], p[j], q[j], q[i]], undefined, face === 'up' ? m.setY(m.y - 1) : face === 'down' ? m.setY(m.y + 1) : face === 'out' ? c : m.multiplyScalar(2).sub(c));
  }
}
// The hall: white hipped roof of 2 degrees, slim eaves with the gutter in their tip, and at the foot of the clerestory an upstand with its coping
function hallRoof(P, [x0, x1, z0, z1]) {
  const W = [x0, x1, z0, z1], E = [12.23, 40.37, -30.08, -12.18], lip = growRect(E, -0.1), slab = growRect(W, 0.06), w = P.g('frameWhite'), top = P.g('roofWhite');
  roofRing(w, W, 9.61, E, 9.77, 'down'); roofRing(w, E, 9.77, E, 10.0, 'out'); roofRing(w, E, 10.0, lip, 10.0, 'up'); roofRing(w, lip, 10.0, lip, 9.88, 'in');
  roofRing(P.g('fascia'), lip, 9.88, slab, 9.86, 'up'); roofRing(w, slab, 9.86, slab, 10.06, 'out');
  const a = rectAt(slab, 10.06), r0 = V3(21.0, 10.33, -21.04), r1 = V3(31.44, 10.33, -21.04), low = V3(26.3, 0, -21.04);
  for (const f of [[a[0], a[1], r1, r0], [a[2], a[3], r0, r1], [a[1], a[2], r1], [a[3], a[0], r0]]) top.face(f, undefined, low);
  for (const [p, q] of [[r0, r1], [a[0], r0], [a[3], r0], [a[1], r1], [a[2], r1]]) {     // cappings on the ridge and the four hips
    const s = q.clone().sub(p).setY(0).normalize().multiplyScalar(0.14), n = V3(-s.z, 0.012, s.x), m = V3(s.z, 0.012, -s.x), u = V3(0, 0.055, 0), at = (v, d) => v.clone().add(d);
    w.face([at(p, n), at(q, n), at(q, u), at(p, u)], undefined, low); w.face([at(p, m), at(q, m), at(q, u), at(p, u)], undefined, low);
  }
  const u = [12.72, 39.87, -29.52, -12.58], r = P.g('x:render'), c = P.g('fascia'), NT = { top: false }, t = 0.04;
  r.box(u[0], x0, 7.8, 8.17, u[2], -13.1, undefined, NT); r.box(u[0], x0, 7.5, 8.17, -13.1, u[3], undefined, NT);
  r.box(x1, u[1], 7.5, 8.17, u[2], u[3], undefined, NT); r.box(x0, x1, 7.8, 8.17, u[2], z0, undefined, NT); r.box(x0, x1, 7.5, 8.17, z1, u[3], undefined, NT);
  c.box(u[0] - t, x0, 8.17, 8.25, u[2] - t, u[3] + t, undefined, { bottom: true }); c.box(x1, u[1] + t, 8.17, 8.25, u[2] - t, u[3] + t, undefined, { bottom: true });
  c.box(x0, x1, 8.17, 8.25, u[2] - t, z0, undefined, { bottom: true }); c.box(x0, x1, 8.17, 8.25, z1, u[3] + t, undefined, { bottom: true });
}
// Second floor: two metal roofs that reach out over the terraces, carried by fins on their parapets, and fall to a gutter over the corridor
function upperRoof(P) {
  const m = P.g('metalRoof'), f = P.g('fascia'), T = 0.47, yO = 11.71, yN = 11.24, yS = 11.33;       // both fall 1 in 20 (section F-F and elevation C-C), the south one is shorter
  const plate = (x0, x1, zo, zi, zEnd, sides, yI) => {        // zo: eaves, zi: edge of the gutter (heights yO and yI), zEnd: where the plate stops
    const y = (z) => yO + (yI - yO) * (z - zo) / (zi - zo), mid = V3((x0 + x1) / 2, y((zo + zEnd) / 2) - T / 2, (zo + zEnd) / 2), up = mid.clone().setY(0), dn = mid.clone().setY(30);
    m.face([V3(x0, y(zo), zo), V3(x1, y(zo), zo), V3(x1, y(zEnd), zEnd), V3(x0, y(zEnd), zEnd)], undefined, up);
    f.face([V3(x0, y(zo) - T, zo), V3(x1, y(zo) - T, zo), V3(x1, y(zEnd) - T, zEnd), V3(x0, y(zEnd) - T, zEnd)], undefined, dn);
    for (const [s, za, zb] of sides) {
      const e = s === 'o' ? [[x0, zo], [x1, zo]] : s === 'i' ? [[x0, zEnd], [x1, zEnd]] : [[s === 'E' ? x0 : x1, za ?? zo], [s === 'E' ? x0 : x1, zb ?? zEnd]], foot = (z) => (s === 'i' ? 10.74 : y(z) - T);     // at the gutter the edge comes down to its floor
      f.face([...e.map(([x, z]) => V3(x, y(z), z)), ...e.slice().reverse().map(([x, z]) => V3(x, foot(z), z))], undefined, mid);
    }
  };
  const zs = -48.15, gs = -40.75, gn = -38.35, zn = -28.55;
  plate(43.0, 67.3, zs, gs, gs, [['o'], ['i'], ['E']], yS);
  plate(67.3, 69.14, zs, gs, -37.85, [['o'], ['i'], ['W'], ['E', gs, -37.85]], yS);
  plate(42.95, 67.3, zn, gn, gn, [['o'], ['i'], ['E'], ['W']], yN);
  quadUp(P.g('flatRoof'), 43.05, 67.3, gs, gn, 10.8);
  f.box(43.0, 43.08, 10.6, 11.26, gs, gn);
  for (const x of [45.26, 53.07, 57.04, 64.89]) skylightBox(P, x, -39.55, 1.5, 1.3, 10.8, 0.55);    // smoke vents over the corridor
  for (const x of [43.35, 47.3, 51.23, 55.16, 59.1, 63.03, 66.95]) f.box(x - 0.14, x + 0.14, 8.2, 11.23, -47.95, -47.45);
  for (const x of [43.35, 47.28, 51.22, 55.13, 59.09, 63.0, 66.94]) f.box(x - 0.14, x + 0.14, 8.2, 11.23, -29.33, -28.84);
}
const skylightBox = (P, x, z, w, d, y, h = 0.36) => { // kerb and glass of a rooflight or smoke vent
  P.g('frame').box(x - w / 2 - 0.08, x + w / 2 + 0.08, y, y + h, z - d / 2 - 0.08, z + d / 2 + 0.08);
  P.g('winGlass').box(x - w / 2, x + w / 2, y + h, y + h + 0.07, z - d / 2, z + d / 2);
};
// White band along the roof edge of the plaza side: fire stairs 1, the portico before the hall, and on over the entrance link
// along the courtyard side of the atrium; under it the blade columns
function bandRoofs() {
  const Y0 = 7.12, Y1 = 7.68, top = 7.58, xw = 47.96, zn = -9.5, t = 0.12, P = spart('G', 25, -11, 'Portico'), Q = spart('G', 47.8, -20, 'Portico'), F1 = spart('F', 12, -5, 'Roof');
  quadDown(P.g('c:slats'), 14.75, 39.6, -12.85, zn - t, Y0); quadDown(P.g('c:slats'), 39.6, xw - t, -14.0, zn - t, Y0); quadDown(Q.g('frameWhite'), 47.6, xw - t, -28.8, -14.0, Y0);
  quadUp(P.g('flatRoof'), 14.75, 39.6, -12.85, zn - t, top); quadUp(P.g('flatRoof'), 39.6, xw - t, -14.0, zn - t, top); quadUp(Q.g('flatRoof'), 47.6, xw - t, -28.8, -14.0, top);
  const band = (p, x0, x1, z0, z1, c) => { p.g('x:render').box(x0, x1, Y0, Y1, z0, z1, undefined, { top: false, bottom: true }); p.g('fascia').box(x0 - c[0], x1 + c[1], Y1, Y1 + 0.025, z0 - c[2], z1 + c[3], undefined, { bottom: true }); };
  Q.g('x:render').box(43.1, 47.2, 7.5, 8.21, -28.95, -28.8, undefined, { top: false });     // foot of the three-storey wing's wall over the atrium roof
  band(P, 14.75, xw, zn - t, zn, [0, 0.02, 0.02, 0.02]); band(Q, xw - t, xw, -28.8, zn - t, [0.02, 0.02, 0, -0.02]);
  band(F1, 8.12, 14.85, -4.2, -4.1, [0, 0.02, 0.1, 0.02]); band(F1, 14.75, 14.85, zn, -4.2, [0.1, 0.02, 0, -0.1]);
  const blade = (p, x0, x1, z0, z1) => { p.g('x:render').box(x0, x1, -0.6, Y0, z0, z1, undefined, { top: false }); LVL.G.coll.push([x0, x1, z0, z1]); };
  for (const x of [18.365, 22.30, 26.24, 30.18, 34.115, 38.05, 47.0]) blade(P, x - 0.09, x + 0.09, -10.06, -9.52);
  for (const z of [-13.98, -18.10, -22.28, -26.40]) blade(Q, 47.62, 47.94, z - 0.09, z + 0.09);
}
// Pitched roof of the entrance link: from the atrium, under the edge of its roof, into the south hip of the 1955 school
function linkRoof() {
  const R = RETAINED, P = spart('G', 42, -10, 'Roof'), g = P.g('slate'), xr = 42.075, yr = 7.01, wE = 38.95, wW = 45.2, yw = 4.30, k = (yr - yw) / (wW - xr), o = 0.12, ye = yw - k * o;
  const zs = -14.0, zh = -12.85, fall = (R.ridge - R.eave) / ((R.main[3] - R.main[2]) / 2), into = (y) => R.main[2] + (y - R.eave) / fall + 0.2, low = V3(xr, 0, -10);
  const side = (xe, y, za) => g.face([V3(xe, y, za), V3(xe, y, into(y)), V3(xr, yr, into(yr)), V3(xr, yr, za)], undefined, low);
  side(wE - o, ye, zh); side(wW + o, ye, zs);
  g.face([V3(39.6, yr - k * (xr - 39.6), zs), V3(39.6, yr - k * (xr - 39.6), zh), V3(xr, yr, zh), V3(xr, yr, zs)], undefined, low);     // beside the end of the hall
  const wall = gbFor(P, finishOf('lobby')[0]);                                                                                          // the walls of the entrance hall between the floor line of the first floor and its ceiling
  wall.face([V3(39.55, 3.8, -13.997), V3(44.75, 3.8, -13.997), V3(44.75, 4.2, -13.997), V3(39.55, 4.2, -13.997)], undefined, V3(42, 4, -15));
  wall.face([V3(39.553, 3.8, zs), V3(39.553, 3.8, zh), V3(39.553, 4.2, zh), V3(39.553, 4.2, zs)], undefined, V3(38, 4, -13.4));
  P.g('fascia').box(xr - 0.09, xr + 0.09, yr - 0.05, yr + 0.035, zs, into(yr));                                                          // ridge
  eavesKit(P, [], [{ ax: 'z', w: wE, e: wE - o, out: -1, s0: zh, s1: -7.1, w0: zh, w1: -7.1, ey: ye, side: true }, { ax: 'z', w: wW, e: wW + o, out: 1, s0: zs, s1: -7.1, w0: zs, w1: -7.1, ey: ye, side: true }]);
}
// What stands on the flat roofs, placed as on the roof plan
function roofPlant(P) {
  const top = (x, z) => { let y = 0; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y) y = f[4]; return y + 0.02; };
  const st = P.g('steel');
  for (const [z0, z1] of [[-38.26, -37.15], [-36.63, -35.48], [-35.04, -33.89]]) { // solar panels: three rows of nine, tilted to the south
    const xa = 17.8, xb = 33.2, y = top(25, z0), n = 9, w = (xb - xa) / n;
    for (let i = 0; i < n; i++) P.g('pv').face([V3(xa + i * w + 0.01, y + 0.16, z0), V3(xa + (i + 1) * w - 0.01, y + 0.16, z0), V3(xa + (i + 1) * w - 0.01, y + 0.52, z1), V3(xa + i * w + 0.01, y + 0.52, z1)], undefined, V3(25, 0, z1));
    st.box(xa, xb, y, y + 0.5, z1 - 0.05, z1 - 0.01); st.box(xa, xb, y, y + 0.15, z0 + 0.02, z0 + 0.06);
  }
  for (const [x, z] of [[12.15, -35.22], [12.15, -32.7], [16.56, -35.22], [16.56, -32.7], [11.76, -26.76], [33.56, -31.39], [36.96, -31.39]]) skylightBox(P, x, z, 0.74, 1.33, top(x, z), 0.25);
  { const y = top(25, -30.8), x0 = 19.63, x1 = 31.33, n = 18, w = (x1 - x0) / n; // rooflights of the fitness suite: a row of eighteen
    P.g('frame').box(x0 - 0.06, x1 + 0.06, y, y + 0.25, -31.46, -30.2);
    for (let i = 0; i < n; i++) P.g('winGlass').box(x0 + i * w + 0.03, x0 + (i + 1) * w - 0.03, y + 0.25, y + 0.31, -31.4, -30.26); }
  for (const [x0, x1] of [[18.4, 18.8], [32.2, 32.55]]) for (let i = 0; i < 4; i++) st.box(x0, x1, top(x0, -31.4), top(x0, -31.4) + 0.5, -33.44 + i * 1.01, -32.47 + i * 1.01);       // louvred vents
  for (const [x0, x1] of [[34.85, 36.07], [37.3, 38.6]]) { const y = top(x0, -36), xm = (x0 + x1) / 2; // extract units of the fume cupboards
    st.box(x0, x1, y + 0.12, y + 1.3, -37.67, -34.93); P.g('fascia').box(x0 + 0.05, x1 - 0.05, y, y + 0.12, -37.6, -35.0); st.cyl(xm, -35.5, 0.2, y + 1.3, y + 2.1, 12); st.cyl(xm, -35.5, 0.26, y + 2.1, y + 2.2, 12); }
  for (const z of [-24.89, -20.78, -16.67]) skylightBox(P, 43.33, z, 1.5, 1.3, top(43.33, z), 0.4);                       // smoke vents over the atrium
  for (const [x, z] of [[12.39, -45.23], [12.39, -10.76]]) skylightBox(P, x, z, 1.2, 1.2, top(x, z), 0.35);                   // smoke vents over fire stairs 2 and 1: the crossed squares of the roof plan
}

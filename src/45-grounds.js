// ---------------------------------------------------------------------------
// Grounds detail: crossings, bays and road markings, street furniture, signage, flags, the school garden and
// sensory garden, bin store and technology yard (SDG 02-03 section 11 and the school's landscape plan 1020).
// ---------------------------------------------------------------------------
function flagAt(x, z, top, cell, dirRot, R) { // a flag of six slightly waving strips, printed on both faces
  if (!cell) return;
  const w = 1.8, h = 0.9, n = 6, ax = Math.cos(dirRot), az = -Math.sin(dirRot);
  let px = x + ax * 0.05, pz = z + az * 0.05;
  for (let i = 0; i < n; i++) {
    const sub = { u0: cell.u0 + ((cell.u1 - cell.u0) * i) / n, u1: cell.u0 + ((cell.u1 - cell.u0) * (i + 1)) / n, v0: cell.v0, v1: cell.v1 };
    const twist = Math.sin(i * 1.3 + R() * 0.5) * 0.28, rr = dirRot + twist;
    const sx = Math.cos(rr) * (w / n), sz = -Math.sin(rr) * (w / n);
    const cx = px + sx / 2, cz = pz + sz / 2, y = top - h / 2 - 0.15 - i * 0.02;
    // a sign faces (cos r, -sin r) and reads to the viewer's right (fz, -fx): for the strip to run along s, face = s turned -90°
    const face = rr - Math.PI / 2;
    SIGN.quads.push({ cell: sub, x: cx, y, z: cz, rot: face, w: w / n, h, kind: 'sign', g: -1, flat: false });
    SIGN.quads.push({ cell: { u0: sub.u1, u1: sub.u0, v0: sub.v0, v1: sub.v1 }, x: cx, y, z: cz, rot: face + Math.PI, w: w / n, h, kind: 'sign', g: -1, flat: false });
    px += sx; pz += sz;
  }
}
function fingerArmCell(text, en, tipRight) {
  return signCell('arm|' + text + '|' + tipRight, 300, 64, (c, w, h) => {
    c.fillStyle = '#17324d'; c.beginPath();
    if (tipRight) { c.moveTo(0, 0); c.lineTo(w - 28, 0); c.lineTo(w, h / 2); c.lineTo(w - 28, h); c.lineTo(0, h); }
    else { c.moveTo(28, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(28, h); c.lineTo(0, h / 2); }
    c.closePath(); c.fill();
    const x0 = tipRight ? 12 : 36;
    c.fillStyle = '#fff'; fitFont(c, text, w - 54, 24, 600); c.fillText(text, x0, 30);
    c.fillStyle = '#b9cadb'; fitFont(c, en, w - 54, 15, 400); c.fillText(en, x0, 52);
  });
}
// wall faces of the building that face open air, at height y: [axis 'x'|'z', value, outward sign, from, to]
function outerFaces(y) {
  const lv = BLD.levels, out = [];
  for (const L of lv) {
    const nxt = lv.map((M) => M.y).filter((v) => v > L.y + 0.5), top = nxt.length ? Math.min(...nxt) : L.y + 3.6;
    if (y < L.y - 0.05 || y > top) continue;
    const free = (px, pz) => !insideFoot(px, pz) && !L.coll.some((w) => px > w[0] && px < w[1] && pz > w[2] && pz < w[3]);
    for (const w of L.coll) {
      const [x0, x1, z0, z1] = w, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      for (const sg of [-1, 1]) {
        const vx = sg < 0 ? x0 : x1, vz = sg < 0 ? z0 : z1;
        if (free(vx + sg * 0.3, mz) && (z1 - z0) > 0.5) out.push(['x', vx, sg, z0, z1]);
        if (free(mx, vz + sg * 0.3) && (x1 - x0) > 0.5) out.push(['z', vz, sg, x0, x1]);
      }
    }
  }
  return out;
}
// nearest free wall face to (x, z) at height y, optionally facing (nx, nz): { x, z, nx, nz } on the face, or null
function wallFaceNear(x, y, z, maxD, nx = 0, nz = 0, margin = 0) {
  let best = null, bd = maxD;
  for (const [ax, v, sg, a, b] of outerFaces(y)) {
    const nX = ax === 'x' ? sg : 0, nZ = ax === 'z' ? sg : 0;
    if ((nx || nz) && nX * nx + nZ * nz < 0.7) continue;
    const t = ax === 'x' ? z : x; if (t < a - 0.02 || t > b + 0.02) continue;
    const tt = Math.min(b - margin, Math.max(a + margin, t)), px = ax === 'x' ? v : tt, pz = ax === 'x' ? tt : v, d = Math.hypot(px - x, pz - z);
    if (d < bd) { bd = d; best = { x: px, z: pz, nx: nX, nz: nZ }; }
  }
  return best;
}
// the surface a thing stands on: paving on the plaza, grass on the verge islands, otherwise the drawn terrain
function standY(x, z) {
  if (PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p))) return Y_PAVE;
  if ([LANE_ENDS.eIslandPoly, LANE_ENDS.wIslandPoly].some((p) => inPoly(x, z, p)) || (z > LANE_ENDS.Z1 && z < LANE_ENDS.ZR && x > LANE_ENDS.eX && x < LANE_ENDS.wX)) return 0.04;
  return siteY(x, z) === Y_PAVE ? terrainY(x, z) : siteY(x, z);
}
function terraceZ(x) { // centre line of the south terrace
  const T = SOUTH_TERRACE; for (let i = 0; i < T.length - 1; i++) if (x <= T[i + 1][0]) return T[i][1] + ((T[i + 1][1] - T[i][1]) * (x - T[i][0])) / (T[i + 1][0] - T[i][0]);
  return T[T.length - 1][1];
}
function buildSiteDetail() {
  pruneTrees(TREE_SITE); pruneTrees(TREE_CTX); // the plan's outline is known now
  const R = mulberry32(4242);
  const S = new Part('Landscape_Detail', G.site);
  const yR = Y_ROAD + 0.013;

  // ---- zebra crossing at the pedestrian gate: stripes, zig-zags, Belisha beacons and tactile paving ----
  const zx0 = 54.4, zx1 = 57.6;
  for (let z = 11.0; z < 17.0; z += 1.0) lineMark(S, 'markings', zx0, z + 0.25, zx1, z + 0.25, 0.5, yR);
  for (const zl of [11.0, 16.9]) for (const [a, b] of [[44.5, zx0 - 1], [zx1 + 1, 59.4]]) for (let x = a; x < b - 0.5; x += 1.0) lineMark(S, 'markings', x, zl, x + 0.5, zl + (Math.round((x - a) / 1.0) % 2 ? -0.22 : 0.22), 0.1, yR);
  for (const [x, z] of [[zx0 - 0.4, 10.15], [zx1 + 0.4, 10.15], [zx0 - 0.4, 17.65], [zx1 + 0.4, 17.65]]) { putX('belisha', x, Y_PAVE, z, 0); putX('belishaGlobe', x, Y_PAVE, z, 0); }
  surf(S, 'tactile', rectP(zx0 - 0.2, zx1 + 0.2, 9.2, 10.43), Y_PAVE + 0.012);
  surf(S, 'tactile', rectP(zx0 - 0.2, zx1 + 0.2, 17.42, 18.3), 0.07); // behind the dropped kerb, not over it
  // kerb along the verge side of the lane, dropped at the crossing
  S.g('kerb').box(LANE_ENDS.eX, zx0 - 0.2, 0, 0.14, 17.2, 17.42); S.g('kerb').box(zx1 + 0.2, LANE_ENDS.wX, 0, 0.14, 17.2, 17.42);
  S.g('kerb').box(zx0 - 0.2, zx1 + 0.2, 0, 0.06, 17.2, 17.42); // dropped kerb: 2 cm proud of the verge so the two never share a plane

  // ---- accessible and EV bays (SDG 02-03 11.5: at least two accessible bays; dual EV charger serving an accessible bay) ----
  flatDecal(baySymbolCell('wc'), 98.6, yR + 0.002, -3.25, Math.PI / 2, 1.3, 1.3);
  flatDecal(baySymbolCell('ev'), 98.6, yR + 0.002, -5.75, Math.PI / 2, 1.3, 1.3);
  flatDecal(baySymbolCell('wc'), 98.6, yR + 0.002, -8.25, Math.PI / 2, 1.3, 1.3);
  for (const z of [-2.0, -4.5, -7.0, -9.5]) lineMark(S, 'yellowPaint', 96.6, z, 100.8, z, 0.12, yR + 0.001);
  // accessible set-down bay on the lane by the staff and SEN entrance
  lineMark(S, 'markings', 75.5, 11.0, 81.5, 11.0, 0.1, yR); lineMark(S, 'markings', 75.5, 13.3, 81.5, 13.3, 0.1, yR);
  for (const x of [75.5, 81.5]) lineMark(S, 'markings', x, 11.0, x, 13.3, 0.1, yR);
  flatDecal(baySymbolCell('wc'), 78.5, yR + 0.002, 12.15, -Math.PI / 2, 1.3, 1.3);
  // car park kerbs and a speed ramp on the aisle; wheel stops
  S.g('kerb').box(96.25, 96.5, 0, 0.14, -27.3, -1.7); S.g('kerb').box(112.9, 113.15, 0, 0.14, -26.4, -3.1);
  putX('speedRamp', 104.4, Y_ROAD, -1.0, Math.PI / 2, null, [1, 1, 1.15]); // across the car park road (traffic runs along z)
  putX('speedRamp', 4.5, Y_ROAD, 13.95, 0, null, [1, 1, 1.05]);           // across the set-down lane (traffic runs along x)

  // ---- R336 school zone: GO MALL / SCOIL road markings in Irish (Gaeltacht) on both approaches, yield at the exit ----
  flatDecal(roadTextCell('GO MALL'), -30, yR + 0.004, 22.5, -Math.PI / 2, 3.0, 2.0);
  flatDecal(roadTextCell('SCOIL'), -21, yR + 0.004, 22.5, -Math.PI / 2, 3.0, 2.0);
  flatDecal(roadTextCell('GO MALL'), 135, yR + 0.004, 26.3, Math.PI / 2, 3.0, 2.0);
  flatDecal(roadTextCell('SCOIL'), 126, yR + 0.004, 26.3, Math.PI / 2, 3.0, 2.0);
  { // exit from the west turning head (road layout 5003): STOP signs and line, NO ENTRY facing the R336 on the same posts
    const xAt = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; if ((az - z) * (bz - z) <= 0 && az !== bz) return ax + ((bx - ax) * (z - az)) / (bz - az); } return null; };
    const flare = LANE_ENDS.wRound.filter((p) => p[1] > 14), nose = LANE_ENDS.wIsland.filter((p) => p[0] > 106 && p[1] > 15);
    const zl = 19.7, xa = xAt(nose, zl), xb = xAt(flare, zl);
    lineMark(S, 'markings', xa + 0.25, zl, xb - 0.25, zl, 0.3, yR);
    flatDecal(roadTextCell('STOP'), (xa + xb) / 2 - 1.6, yR + 0.004, zl - 2.6, Math.PI, 2.4, 1.6);
    for (const [x, z] of [[xAt(flare, 18.9) + 1.05, 18.9], [xAt(nose, 18.9) - 1.1, 18.9]]) {
      const y0 = standY(x, z);
      putX('signpost', x, y0, z, 0, '#9aa1a6', [0.6, 0.85, 0.6]);
      signQuad(stopCell(), x, y0 + 2.05, z - 0.045, Math.PI / 2, 0.75, 0.75, 'decal', 0, true);
      signQuad(noEntryCell(), x, y0 + 2.05, z + 0.045, -Math.PI / 2, 0.75, 0.75, 'decal', 0, true);
    }
  }

  // ---- street furniture: benches, picnic tables, bins, bollards ----
  for (const [x, z, rot] of [[22.7, 2.3, Math.PI / 2], [22.7, 3.1, -Math.PI / 2], [31.4, 2.3, Math.PI / 2], [31.4, 3.1, -Math.PI / 2], [15.0, terraceZ(15) - 0.9, Math.PI / 2], [30.0, terraceZ(30) - 0.9, Math.PI / 2], [62.0, terraceZ(62) - 0.9, Math.PI / 2], [79.0, terraceZ(79) - 0.9, Math.PI / 2]]) putX('parkBench', x, siteY(x, z), z, rot);
  // courtyard benches facing the sculpture garden (outdoor learning)
  for (const [x, z] of [[50.6, -9.4], [72.6, -15.2], [66.8, -27.2]]) putX('parkBench', x, Y_PAVE, z, Math.atan2(-(-18.4 - z), 61.5 - x));
  for (const [x, z] of [[66.2, -9.6], [70.4, -13.8], [50.6, -15.8]]) putX('picnic', x, Y_PAVE, z, R() * 0.4);
  for (const [x, z] of [[38.6, 8.6], [14.9, 9.4], [60.0, 9.6], [24.2, terraceZ(24.2) - 1.0], [55.0, terraceZ(55) - 1.0], [99.4, 0.4], [49.2, -7.4], [86.5, -0.5]]) putX('litterBin', x, siteY(x, z), z, 0);
  [['#2e7d32', 0], ['#1565c0', 0.7], ['#6d4c41', 1.4]].forEach(([col, dx]) => putX('recycleBinX', 43.0 + dx, Y_PAVE, 9.4, -Math.PI / 2, col));
  for (let x = 15.4; x < 37.0; x += 2.4) if (Math.abs(x - 24.3) > 1.3 && Math.abs(x - 32.0) > 1.3) putX('bollard', x, Y_PAVE, 10.3, 0);
  for (const [x, z] of [[72.6, 7.4], [76.0, 7.4], [72.6, 9.6], [76.0, 9.6], [-4.15, -3], [-4.15, -22], [-4.15, -30], [-4.15, -38], [100.2, 1.2], [99.2, -28.2]]) { const yb = x < -3 ? 0.06 : Y_PAVE; putX('litBollard', x, yb, z, 0); putX('litBollardLamp', x, yb, z, 0); }
  putX('scooterRack', 7.0, Y_PAVE, 1.6, 0);

  // ---- flags at the entrance plaza: the national flag, the Green-Schools flag and the school flag ----
  [[38.3, 'ireland'], [40.1, 'green'], [41.9, 'school']].forEach(([x, k]) => { putX('flagpole', x, Y_PAVE, 9.35, 0); flagAt(x, 9.35, Y_PAVE + 8.0, flagCell(k), Math.PI + 0.35, R); });

  // ---- signs: school name at the road, assembly points, notice board, fingerpost, Slí na Sláinte, orienteering ----
  for (const x of [50.6, 93.2]) { putX('postSign', x, 0.04, 19.15, -Math.PI / 2, null, [1, 1, 2.67]); signQuad(schoolSignCell(), x, 1.65, 19.15 + 0.002, -Math.PI / 2, 2.36, 0.84, 'sign', 0, true); }
  for (const [x, y, z, rot] of [[26.8, Y_PAVE, 8.9, -Math.PI / 2], [40.0, Y_PITCH, -62.3, -Math.PI / 2]]) { putX('postSign', x, y, z, rot); signQuad(assemblyCell(), x, y + 1.65, z + 0.002, rot, 0.76, 0.87, 'sign', 0, true); }
  putX('noticeBoardX', 49.6, Y_PAVE, 9.7, -Math.PI / 2); signQuad(noticeCell(), 49.6, Y_PAVE + 1.5, 9.72, -Math.PI / 2, 1.14, 0.88, 'sign', 0, true);
  { // fingerpost pointing at the real destinations
    const px = 37.6, pz = 5.6; putX('signpost', px, Y_PAVE, pz, 0);
    const targets = [['Príomhbhealach Isteach', 'Main Entrance', 41.8, -6.6], ['Bealach Foirne agus RSO', 'Staff & SEN Entrance', 74.3, 4.6], ['Halla agus Páirc Imeartha', 'Hall & Playing Pitch', -2.0, -30], ['Carrchlós', 'Car Park', 104.0, -12.0]];
    targets.forEach(([ga, en, tx, tz], i) => {
      const dx = tx - px, dz = tz - pz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, rot = Math.atan2(-uz, ux), y = Y_PAVE + 2.55 - i * 0.3;
      putX('unitBox', px + ux * 0.55, y, pz + uz * 0.55, rot, '#17324d', [0.95, 0.2, 0.04]);
      const f = [-uz, ux];             // face whose reading direction runs towards the tip
      SIGN.quads.push({ cell: fingerArmCell(ga, en, true), x: px + ux * 0.55 + f[0] * 0.022, y, z: pz + uz * 0.55 + f[1] * 0.022, rot: Math.atan2(-f[1], f[0]), w: 0.95, h: 0.2, kind: 'sign', g: -1, flat: false });
      SIGN.quads.push({ cell: fingerArmCell(ga, en, false), x: px + ux * 0.55 - f[0] * 0.022, y, z: pz + uz * 0.55 - f[1] * 0.022, rot: Math.atan2(f[1], -f[0]), w: 0.95, h: 0.2, kind: 'sign', g: -1, flat: false });
    });
  }
  for (const [x, z, rot] of [[-4.2, -26, 0], [-4.2, -42, 0], [20, terraceZ(20) - 1.2, Math.PI / 2], [60, terraceZ(60) - 1.2, Math.PI / 2], [96.0, -52.0, Math.PI / 2]]) { const y0 = siteY(x, z); putX('unitBox', x, y0 + 0.6, z, rot, '#3a4046', [0.08, 1.2, 0.08]); signQuad(sliCell(), x + Math.cos(rot) * 0.045, y0 + 1.0, z - Math.sin(rot) * 0.045, rot, 0.26, 0.36, 'sign', 0, true); }
  for (const [x, z] of [[16.0, 1.0], [49.6, -27.6], [95.6, -12.0], [45.0, -52.4], [76.6, -66.5], [84.3, -6.4]]) putX('orienteer', x, (Math.abs(z + 66.5) < 1 ? Y_PITCH : siteY(x, z)), z, R() * 3);

  // ---- school garden by the wildflower meadow: raised beds, polytunnel, compost, water butt, shed; weather station and sundial ----
  const yG = Y_PITCH + 0.07;
  putX('polytunnel', 110.8, yG, -71.0, 0);
  for (const x of [100.0, 102.6, 105.2]) putX('raisedBed', x, yG, -70.4, 0);
  for (const x of [100.0, 102.6, 105.2]) putX('raisedBed', x, yG, -74.0, 0);
  putX('compost', 113.9, yG, -66.9, 0); putX('compost', 113.9, yG, -67.9, 0);
  putX('waterButt', 108.6, yG, -67.4, 0); putX('shed', 99.6, yG, -66.9, Math.PI / 2);
  putX('weatherStation', 107.5, yG, -78.2, 0.4); putX('sundial', 101.2, yG, -77.6, 0);
  putX('parkBench', 103.8, yG, -77.8, -Math.PI / 2);
  surf(S, 'pathConcrete', rectP(98.0, 114.5, -76.4, -75.4), yG + 0.01);

  // ---- sensory garden in the SEN secure play area (SDG 02-04 4.6): accessible planters, chimes, bird table, water feature, bench ----
  putX('planterX', 87.0, Y_PAVE + 0.06, -25.4, Math.PI / 2, null, [0.8, 1, 0.8]);
  putX('planterX', 87.0, Y_PAVE + 0.06, -18.2, Math.PI / 2, null, [0.8, 1, 0.7]);
  putX('birdTable', 89.9, Y_PAVE + 0.06, -22.3, 0); putX('waterFeature', 89.0, Y_PAVE + 0.06, -25.0, 0, null, 0.7);
  putX('parkBench', 87.0, Y_PAVE + 0.06, -21.0, 0, null, [0.9, 1, 0.75]);
  for (const [x, z] of [[88.4, -17.4], [90.6, -21.0]]) { // wind chimes hang from the arm of a timber post
    const yb = Y_PAVE + 0.06;
    putX('unitBox', x, yb + 1.0, z, 0, '#8b6b43', [0.08, 2.0, 0.08]); putX('unitBox', x - 0.25, yb + 2.12, z, 0, '#8b6b43', [0.55, 0.05, 0.05]);
    putX('windChime', x - 0.45, yb + 2.095, z, 0);
  }

  // ---- walled and covered bin store (SDG 02-03 11.6 c) with Eurobins ----
  { const g = S.g('render'), x0 = 96.6, x1 = 99.4, z0 = -44.3, z1 = -40.5, h = 1.9;
    g.box(x0, x1, Y_PAVE, Y_PAVE + h, z0, z0 + 0.2); g.box(x0, x1, Y_PAVE, Y_PAVE + h, z1 - 0.2, z1); g.box(x0, x0 + 0.2, Y_PAVE, Y_PAVE + h, z0, z1);
    S.g('steel').box(x0 - 0.1, x1 + 0.3, Y_PAVE + h + 0.25, Y_PAVE + h + 0.32, z0 - 0.1, z1 + 0.1);
    for (const z of [z0 + 0.1, z1 - 0.1]) S.g('steel').box(x1 + 0.1, x1 + 0.2, Y_PAVE, Y_PAVE + h + 0.25, z - 0.05, z + 0.05);
    S.g('timber').box(x1, x1 + 0.1, Y_PAVE + 0.1, Y_PAVE + 1.7, z0 + 0.15, z0 + 1.6); // hung on the post, open
    [['#2e7d32', -43.6], ['#1565c0', -42.4], ['#6d4c41', -41.2]].forEach(([col, z]) => putX('eurobin', 97.6, Y_PAVE, z, 0, col)); }

  // ---- construction studies yard (SDG 02-03 11.6): concrete bays, covered area, student block panels, mesh fence ----
  { const x0 = -4.3, x1 = -0.7, z0 = -19.5, z1 = -5.5;
    surf(S, 'concrete', rectP(x0, x1, z0, z1), 0.1);
    for (let z = z0 + 2; z < z1; z += 2) lineMark(S, 'kerb', x0, z, x1, z, 0.03, 0.105);
    fenceLine(S, [[x0 - 0.05, z0], [x0 - 0.05, z1]], 2.0, 2.5, false, 'steel');
    for (let z = z0; z < z1 - 0.1; z += 2.5) S.g('netting').face([V3(x0 - 0.05, 0.12, z), V3(x0 - 0.05, 0.12, z + 2.5), V3(x0 - 0.05, 2.0, z + 2.5), V3(x0 - 0.05, 2.0, z)], 1, V3(0, 1, z + 1.25));
    for (const [x, z] of [[x0 + 0.2, -12.0], [x0 + 0.2, -6.2]]) S.g('steel').box(x - 0.05, x + 0.05, 0.1, 2.7, z - 0.05, z + 0.05);
    S.g('steel').box(x0, x1 + 0.2, 2.7, 2.78, -12.2, -6.0);
    S.g('stone').box(-4.2, -4.0, 0.1, 0.9, -17.2, -16.0); S.g('stone').box(-4.0, -3.4, 0.1, 0.9, -16.2, -16.0); // block-laying practice L, against the fence
    S.g('render').box(-4.2, -4.0, 0.1, 0.7, -10.6, -9.4); } // rendering practice panel under the canopy

  // ---- paving round the feet of the south-facade steps: each flight stands across the 3 m terrace, so widen the terrace
  //      past their feet (x 0-15) and pave from the terrace down to the service road at the west flight (x 37.9) ----
  { const tz = (x) => -49.9 - x / 23, a = [], b = [];
    for (let x = 0.2; x <= 15.25; x += 1.0) a.push([x, tz(x) - 2.2]);
    groundStrip(S, 'paving', a, 3.0, 0.05, 3);
    for (let z = -50.9; z > -55.3; z -= 0.4) b.push([37.9, z]);
    b.push([37.9, -55.52]); // meets the service road edge (z -55.5)
    groundStrip(S, 'paving', b, 5.0, 0.05, 3); }

  // ---- MUGA ball-retaining fences at the ballcourt ends; ball-stop netting behind the pitch goals ----
  for (const z of [-91.2, -64.9]) { const g = S.g('steel'); for (let x = 79.1; x <= 95.8; x += 2.78) g.box(x - 0.04, x + 0.04, Y_PITCH, Y_PITCH + 3.0, z - 0.04, z + 0.04); S.g('netting').face([V3(79.1, Y_PITCH + 0.1, z), V3(95.8, Y_PITCH + 0.1, z), V3(95.8, Y_PITCH + 3.0, z), V3(79.1, Y_PITCH + 3.0, z)], 1, V3(87, 0, z + (z < -80 ? 1 : -1))); }
  for (const gx of [4.1 - 3.5, 4.1 + 71.6 + 3.5]) { const zc = -100.2 + 36.3 / 2; for (const z of [zc - 9, zc - 3, zc + 3, zc + 9]) S.g('steel').box(gx - 0.05, gx + 0.05, Y_PITCH, Y_PITCH + 5.5, z - 0.05, z + 0.05); S.g('netting').face([V3(gx, Y_PITCH + 0.5, zc - 9), V3(gx, Y_PITCH + 0.5, zc + 9), V3(gx, Y_PITCH + 5.5, zc + 9), V3(gx, Y_PITCH + 5.5, zc - 9)], 1, V3(gx + (gx < 20 ? -1 : 1), 0, zc)); }

  // ---- sliding gate at the west entrance (road layout drawing), shown open ----
  putX('slidingGate', 111.8, Y_ROAD, 1.0, Math.PI / 2); // across the car park road, slid open onto the grass beside it

  // ---- lights over external doors and CCTV on the building corners ----
  for (const door of SCHOOL.doors) {
    if (!door.ext) continue;
    const c = door.center, n = door.nrm, y = door.d.base;
    const inside = roomAt(c.x + n.x * 0.8, c.z + n.z * 0.8, y + 0.2);
    const s = inside ? -1 : 1, fx = n.x * s, fz = n.z * s, rot = Math.atan2(-fz, fx);
    const yl = door.d.head + 0.35, wf = wallFaceNear(c.x, yl, c.z, 0.9, fx, fz);
    const ox = wf ? wf.x : c.x + fx * 0.15, oz = wf ? wf.z : c.z + fz * 0.15;
    if (insideFoot(ox, oz)) continue;
    putX('wallLight', ox, yl, oz, rot); putX('wallLightLens', ox, yl, oz, rot);
  }
  for (const [x, y, z] of [[-0.6, 3.6, -0.6], [-0.6, 3.6, -47.8], [86.15, 2.7, -45.4], [86.15, 2.7, -12.0], [37.1, 3.4, -0.2]]) { // each on a wall face near a corner
    const wf = wallFaceNear(x, y, z, 3.0, 0, 0, 0.5); if (wf) putX('cctvCam', wf.x, y, wf.z, Math.atan2(-wf.nz, wf.nx));
  }

  // ---- specimen trees on timber stakes (landscape plan), grilles for trees in paving ----
  for (const t of TREE_SITE) {
    if (t.type !== 'broad' || t.s < 0.75) continue;
    const paved = PAVE_RECTS.some((r) => t.x > r[0] && t.x < r[1] && t.z > r[2] && t.z < r[3]) || PAVE_POLYS.some((p) => inPoly(t.x, t.z, p));
    if (paved) putX('treeGrate', t.x, Y_PAVE + 0.002, t.z, 0);
    else if (t.z > -66 && t.x < 116) putX('treeStake', t.x, standY(t.x, t.z), t.z, t.r);
  }
  // more varied native planting: birch and rowan in the plaza and courtyard, Scots pine and alder along the boundaries
  for (const [x, z, s, type] of [[12.0, -2.0, 0.8, 'birch'], [11.0, 6.5, 0.85, 'rowan'], [47.5, 0.5, 0.8, 'rowan'], [70.0, 0.8, 0.75, 'birch'], [92.0, 7.0, 0.9, 'birch'],
    [58.5, -8.6, 0.7, 'rowan'], [73.0, -22.0, 0.75, 'birch'], [49.0, -20.5, 0.7, 'rowan'], [-9.5, -55, 1.0, 'pine'], [-7.2, -78, 1.1, 'pine'], [-5.5, -92, 1.05, 'pine'],
    [117.5, -30, 0.9, 'alder'], [118.5, -45, 1.0, 'alder'], [118.0, -10, 0.95, 'alder'], [99.0, -60.5, 0.8, 'rowan'], [121.0, -57.5, 0.85, 'birch'], [-12.2, 18.9, 0.6, 'rowan'], [104.0, 18.6, 0.6, 'rowan']]) {
    if (!tree(TREE_SITE, x, z, s, type)) continue;
    if (z > -66 && x < 116 && type !== 'pine' && type !== 'alder') putX('treeStake', x, standY(x, z), z, R() * 3);
  }
  // shrub beds in bark mulch along the plaza edges and the courtyard (landscape plan: shrub planting in 100 mm bark mulch)
  for (const [x0, x1, z0, z1] of [[14.9, 37.2, 9.0, 9.9], [45.3, 52.0, 3.6, 4.4], [48.0, 52.4, -28.4, -26.4], [70.2, 74.2, -8.6, -6.9]]) {
    surf(S, 'bark', rectP(x0, x1, z0, z1), Y_PAVE + 0.03);
    for (let x = x0 + 0.5; x < x1 - 0.3; x += 1.1) {
      const px = x + R() * 0.4, pz = (z0 + z1) / 2 + (R() - 0.5) * (z1 - z0) * 0.5, sc = 0.32 + R() * 0.12;
      // nothing grows under a concrete landing, step or ramp
      if (SCHOOL.surfaces.some((f) => f.x0 !== undefined && f.y > 0.12 && f.y < 1.5 && px > f.x0 - 0.7 && px < f.x1 + 0.7 && pz > f.z0 - 0.7 && pz < f.z1 + 0.7)) continue;
      tree(TREE_SITE, px, pz, sc, 'shrub');
    }
  }
  foldInto(S.build({ cast: false }), [G.site, G.common]);
}

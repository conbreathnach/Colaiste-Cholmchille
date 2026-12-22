// ---------------------------------------------------------------------------
// Site works (from the site plan, landscape plan and road layout drawings)
// ---------------------------------------------------------------------------
const Y_PAVE = 0.1, Y_ROAD = 0.03, Y_PITCH = -1.45;
const PAVE_RECTS = [[14.75, 37.3, -12.85, 10.45], [37.3, 39.2, -12.85, -6.85], [8.1, 14.75, -4.2, 10.45], [37.3, 45.2, 4.5, 10.45],
  [45.2, 73.0, 3.46, 10.45], [73.0, 75.4, 6.9, 10.45], [75.4, 84.0, 6.9, 9.85], [82.3, 95, -9.6, 2.7], [95, 100.8, -2.75, 2.7], [47.9, 74.3, -28.6, -6.7], [86.2, 96.4, -44.5, -35], [96.4, 98.4, -44.6, -40.2], [73.3, 74.8, 17.2, 20.6]];
const rectP = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function polyCircle(cx, cz, r, seg = 40, zMax = Infinity) {
  const pts = [];
  for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; pts.push([cx + Math.cos(a) * r, Math.min(cz + Math.sin(a) * r, zMax)]); }
  return pts;
}
// ---- set-down lane ends: half roundabouts (road layout DOW-XX-XX-DR-CE-5003 and landscape plan 1020) ----
// Each end of the lane is a U-turn round a keyhole island that is joined to the verge along the R336, so only the
// outer leg of each end meets the main road: cars come in at the east end (x -10) and leave by the west end (x 106).
const bez3 = (p0, p1, p2, p3, n = 12) => {
  const o = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]); }
  return o;
};
const arcXZ = (cx, cz, rx, rz, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; o.push([cx + Math.cos(a) * rx, cz + Math.sin(a) * rz]); } return o; };
function joinPts(...runs) { const o = []; for (const r of runs) for (const p of r) { const q = o[o.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.03) o.push(p); } return o; }
function offsetPts(pts, d) { // shift an open polyline sideways by d along (dz, -dx) of its direction of travel
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    return [p[0] + dz * d, p[1] - dx * d];
  });
}
function inPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside; }
  return inside;
}
function tailFillet(hc, hr, rf, zLine, dir) { // circle of radius rf touching the island head and the lane edge z = zLine, on side dir (+1: +x)
  const fz = zLine - rf, dz = fz - hc[1], dx = dir * Math.sqrt((hr + rf) ** 2 - dz * dz);
  const a = (Math.atan2(dz, dx) * 180) / Math.PI;
  return { c: [hc[0] + dx, fz], r: rf, aHead: a, aFil: a + 180 };
}
const LANE_ENDS = (() => {
  const Z0 = 10.7, Z1 = 17.2, ZR = 20.6; // lane edge on the plaza side, lane edge on the verge side, R336 edge
  // east end (entry): outer edge flares out of the R336, runs round the bulb and bends into the plaza kerb
  const eh = { c: [-9.8, 14.6], r: 5.5 }, ef = tailFillet(eh.c, eh.r, 8, Z1, 1);
  const eOuter = joinPts(bez3([-27.5, ZR], [-24.5, ZR], [-22.31, 16.79], [-22.55, 14.3], 10), arcXZ(-10, 13.3, 12.6, 11.5, 175, 320, 44),
    bez3([-0.35, 5.91], [1.27, 7.68], [3.9, Z0], [6.5, Z0], 10));
  const eIsland = joinPts(bez3([-10.5, ZR], [-13.0, ZR], [-15.3, 17.1], [-15.3, 14.6], 10), arcXZ(eh.c[0], eh.c[1], eh.r, eh.r, 180, 360 + ef.aHead, 30),
    arcXZ(ef.c[0], ef.c[1], ef.r, ef.r, ef.aFil, 90, 14));
  const eX = ef.c[0];
  // west end (exit): plaza corner up to the car park road, round the bulb, flare out to the R336
  const wh = { c: [105.9, 15.3], r: 5.85 }, wf = tailFillet(wh.c, wh.r, 7, Z1, -1);
  const wBend = bez3([92, Z0], [96.5, Z0], [100.8, 7.0], [100.8, 3.0], 12);
  const wRound = joinPts(arcXZ(106, 15.5, 14.6, 13.4, -80, -5, 34), bez3([120.54, 14.33], [120.78, 16.82], [120.8, ZR], [122.4, ZR], 10));
  const wIsland = joinPts(arcXZ(wf.c[0], wf.c[1], wf.r, wf.r, 90, wf.aFil, 12), arcXZ(wh.c[0], wh.c[1], wh.r, wh.r, 360 + wf.aHead, 360, 26),
    bez3([111.75, 15.3], [111.75, 17.8], [110.0, ZR], [107.5, ZR], 10));
  const wX = wf.c[0];
  const L = {
    Z0, Z1, ZR, eX, wX, eHead: eh, wHead: wh, eOuter, eIsland, wBend, wRound, wIsland,
    eRoad: joinPts(eOuter, [[6.5, Z1]], eIsland.slice().reverse()),                  // asphalt: outer edge, lane joint, island edge
    wRoad: joinPts([[92, Z1]], wBend, [[100.8, 2.0], [108, 2.0]], wRound, wIsland.slice().reverse()),
    eIslandPoly: joinPts(eIsland, [[eX, ZR]]), wIslandPoly: joinPts(wIsland, [[wX, ZR]]),
    // paving round the outside of the east bulb (shared path to the R336) joined to the plaza corner
    ePave: joinPts(eOuter, [[8.1, Z0], [8.1, 0.2], [-3.0, 0.2]], arcXZ(-10, 13.3, 14.6, 13.5, 296, 175, 40), bez3([-24.54, 14.48], [-24.3, 16.97], [-27.5, ZR], [-30.5, ZR], 10)),
    wPave: joinPts([[85.1, 9.85], [84, 9.85], [84, 2.7], [98, 2.7], [98, -1.8], [100.8, -1.8], [100.8, 2.0]], wBend.slice().reverse(), [[86.5, Z0]]),
  };
  L.hard = [L.eRoad, L.wRoad, rectP(6.5, 92, Z0, Z1), L.ePave, L.wPave];
  return L;
})();
const PAVE_POLYS = [LANE_ENDS.ePave, LANE_ENDS.wPave];
const onHard = (x, z, m = 0) => LANE_ENDS.hard.some((p) => inPoly(x, z, p) || (m > 0 && [[m, 0], [-m, 0], [0, m], [0, -m]].some(([a, b]) => inPoly(x + a, z + b, p))));
function surf(part, key, poly, y) { part.g(key).prism(poly, y - 0.05, y, undefined, { sides: false }); }
function slab(part, key, poly, y0, y1) { part.g(key).prism(poly, y0, y1); }
// quad strip along a polyline (roads, paths, stream). yFn(x,z) gives height.
function strip(part, key, pts, width, yFn) {
  const g = part.g(key);
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = -dz * width / 2, nz = dx * width / 2;
    L.push(V3(p[0] + nx, yFn(p[0] + nx, p[1] + nz), p[1] + nz));
    R.push(V3(p[0] - nx, yFn(p[0] - nx, p[1] - nz), p[1] - nz));
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const q = [L[i], R[i], R[i + 1], L[i + 1]];
    const c = q.reduce((s, v) => s.add(v), V3(0, 0, 0)).multiplyScalar(0.25);
    g.face(q, undefined, c.clone().setY(c.y - 5));
  }
}
// a strip laid on the drawn terrain (terrainY + dy): the centre line is resampled about every metre and split into
// bands across, so the surface follows the ground instead of spanning it in long flat panels
function groundStrip(part, key, pts, width, dy, bands = 3) {
  const P = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
    for (let k = 0; k < n; k++) P.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  P.push(pts[pts.length - 1]);
  const rows = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)];
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, dx = (c[0] - a[0]) / l, dz = (c[1] - a[1]) / l;
    const row = [];
    for (let b = 0; b <= bands; b++) { const o = -width / 2 + (width * b) / bands, x = p[0] - dz * o, z = p[1] + dx * o; row.push(V3(x, terrainY(x, z) + dy, z)); }
    return row;
  });
  const g = part.g(key);
  for (let i = 0; i < rows.length - 1; i++) for (let b = 0; b < bands; b++) {
    const q = [rows[i][b + 1], rows[i][b], rows[i + 1][b], rows[i + 1][b + 1]];
    const c = q.reduce((s, v) => s.add(v), V3(0, 0, 0)).multiplyScalar(0.25);
    g.face(q, undefined, c.clone().setY(c.y - 5));
  }
}
// south of the building the outdoor surface falls with the ground: the terrace paving (terrain + 0.05) where it runs,
// grass elsewhere. siteY: the surface a piece of street furniture stands on (east footpath, south side, else paving)
const SOUTH_TERRACE = [[-3, -49.9], [20, -50.9], [40, -49.6], [72, -49.4], [85.6, -48.8]];
function southY(x, z) { return terrainY(x, z) + (distToPolyline(x, z, SOUTH_TERRACE) <= 1.5 || (x > -3 && x < 85.6 && z > -55.5 && z < -50) ? 0.05 : 0); }
function siteY(x, z) {
  if (x > -4.4 && x < -0.5 && z > -45.5 && z < 1.6) return 0.06; // east footpath (brushed concrete)
  if (z < -46.5) return southY(x, z);
  return Y_PAVE;
}
function lineMark(part, key, x0, z0, x1, z1, w, y) {
  const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
  // long lines go down in pieces of 6 m or less: a long thin sliver gets a wild depth slope on some GPUs, and the
  // paint's polygon offset then pulls it through hedges and walls in front of it
  if (l > 8) { const n = Math.ceil(l / 6); for (let k = 0; k < n; k++) lineMark(part, key, x0 + (dx * k) / n, z0 + (dz * k) / n, x0 + (dx * (k + 1)) / n, z0 + (dz * (k + 1)) / n, w, y); return; }
  const nx = (-dz / l) * w / 2, nz = (dx / l) * w / 2;
  part.g(key).face([V3(x0 + nx, y, z0 + nz), V3(x1 + nx, y, z1 + nz), V3(x1 - nx, y, z1 - nz), V3(x0 - nx, y, z0 - nz)], 1, V3(x0, y - 1, z0));
}
// kerb as one solid ribbon along a polyline, so curved kerbs have no overlapping boxes (and no flicker) at the joints
function kerbBand(part, pts, w, h, y0 = -0.12) { const a = offsetPts(pts, w / 2), b = offsetPts(pts, -w / 2); part.g('kerb').prism(a.concat(b.reverse()), y0, h); }
// low wall / hedge / fence along a polyline
function wallLine(part, key, pts, h, t, y0 = 0, followGround = false) {
  const g = part.g(key);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
    if (l < 0.05) continue;
    const U = V3(dx / l, 0, dz / l), N = V3(-dz / l, 0, dx / l);
    const segN = followGround ? Math.max(1, Math.ceil(l / 6)) : 1;
    for (let k = 0; k < segN; k++) {
      const t0 = (k / segN) * l, t1 = ((k + 1) / segN) * l, tm = (t0 + t1) / 2;
      const cx = ax + U.x * tm, cz = az + U.z * tm;
      const base = followGround ? groundHeight(cx, cz) : y0;
      g.obox(V3(cx, base + h / 2 - 0.2, cz), U, N, (t1 - t0) / 2 + 0.02, h / 2 + 0.2, t / 2);
    }
  }
}
function fenceLine(part, pts, h = 1.2, spacing = 3, followGround = true, key = 'steel') {
  const g = part.g(key);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const l = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.round(l / spacing));
    const U = V3((bx - ax) / l, 0, (bz - az) / l), N = V3(-U.z, 0, U.x);
    for (let k = 0; k <= n; k++) {
      const x = ax + (bx - ax) * (k / n), z = az + (bz - az) * (k / n);
      const y = followGround ? groundHeight(x, z) : 0;
      g.box(x - 0.04, x + 0.04, y, y + h, z - 0.04, z + 0.04);
    }
    for (const rail of [0.35, h - 0.05]) {
      for (let k = 0; k < n; k++) {
        const t0 = (k / n) * l, t1 = ((k + 1) / n) * l;
        const x0 = ax + U.x * t0, z0 = az + U.z * t0, x1 = ax + U.x * t1, z1 = az + U.z * t1;
        const y0 = (followGround ? groundHeight(x0, z0) : 0) + rail, y1 = (followGround ? groundHeight(x1, z1) : 0) + rail;
        const c = V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
        g.obox(c, U, N, (t1 - t0) / 2, 0.02, 0.02);
      }
    }
  }
}
function lampPost(part, x, z, h = 6, y0 = 0, dir = 0) {
  part.g('steel').cyl(x, z, 0.07, y0, y0 + h, 8);
  const hx = x + Math.cos(dir) * 0.45, hz = z + Math.sin(dir) * 0.45;
  part.g('steel').box(Math.min(x, hx) - 0.05, Math.max(x, hx) + 0.05, y0 + h - 0.05, y0 + h + 0.04, Math.min(z, hz) - 0.05, Math.max(z, hz) + 0.05);
  part.g('lamp').box(hx - 0.28, hx + 0.28, y0 + h - 0.16, y0 + h - 0.02, hz - 0.14, hz + 0.14);
  LAMPS.push(V3(hx, y0 + h - 0.2, hz));
}
const LAMPS = [];
// simple tree registry (instanced later)
const TREE_SITE = [], TREE_CTX = [], HOUSE_FOOT = [];
// crown radius (m) at scale 1, per species (see BLOBS in buildTrees)
const CROWN_R = { broad: 2.7, shrub: 1.4, willow: 1.2, birch: 1.4, rowan: 1.9, pine: 2.5, alder: 2.1 };
function treeBlocked(x, z) {
  if (WK.foot && insideFoot(x, z)) return true;
  for (const b of HOUSE_FOOT) if (x > b[0] - 0.4 && x < b[1] + 0.4 && z > b[2] - 0.4 && z < b[3] + 0.4) return true;
  return false;
}
// a crown that would reach into a building is made smaller to fit; a tree with no room for that is left out
function fitTree(t) {
  if (treeBlocked(t.x, t.z)) return false;
  const R0 = CROWN_R[t.type] || 2;
  const fits = (s) => { for (const f of [0.55, 1]) for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; if (treeBlocked(t.x + Math.cos(a) * R0 * s * f, t.z + Math.sin(a) * R0 * s * f)) return false; } return true; };
  for (let s = t.s; s >= Math.min(t.s, 0.38) - 1e-9; s -= 0.04) if (fits(s)) { t.s = s; return true; }
  return false;
}
function pruneTrees(list) { for (let i = list.length - 1; i >= 0; i--) { const s0 = list[i].s; if (!fitTree(list[i])) TREE_LOG.push(['drop', list.splice(i, 1)[0]]); else if (list[i].s < s0) TREE_LOG.push(['shrink', list[i], s0]); } }
const TREE_LOG = [];
function tree(list, x, z, s = 1, type = 'broad') {
  const t = { x, z, y: terrainY(x, z), s, type, r: rnd() * Math.PI * 2 };
  if (WK.foot) { const s0 = t.s; if (!fitTree(t)) { TREE_LOG.push(['drop', t]); return null; } if (t.s < s0) TREE_LOG.push(['shrink', t, s0]); }
  list.push(t); return t;
}

// ---------------------------------------------------------------------------
function buildCommon() {
  const P = new Part('R336_Road', G.common);
  // R336 carriageway, running east-west in front of the school
  surf(P, 'asphalt', rectP(-1500, 1600, 20.6, 28.2), Y_ROAD);
  // centre line (broken white), yellow edge lines
  for (let x = -1500; x < 1600; x += 9) lineMark(P, 'markings', x, 24.4, x + 3, 24.4, 0.12, Y_ROAD + 0.012);
  lineMark(P, 'yellowPaint', -1500, 21.0, 1600, 21.0, 0.12, Y_ROAD + 0.012);
  lineMark(P, 'yellowPaint', -1500, 27.8, 1600, 27.8, 0.12, Y_ROAD + 0.012);
  // grass verges each side
  surf(P, 'grass', rectP(-1500, 1600, 28.2, 30.2), 0.02);
  // stream culvert parapets
  P.g('concrete').box(124.0, 131.5, 0, 0.9, 19.6, 20.2);
  P.g('concrete').box(124.0, 131.5, 0, 0.9, 28.6, 29.2);
  P.build();

  // Grass playing pitch (retained) + goals
  const pitch = new Part('Playing_Pitch', G.common);
  const W = 71.6, H = 36.3, px0 = 4.1, pz0 = -100.2;
  MAT.pitch = new THREE.MeshLambertMaterial({ map: texPitch(W, H) });
  const pg = new THREE.PlaneGeometry(W + 6, H + 6); pg.rotateX(-Math.PI / 2);
  const pm = new THREE.Mesh(pg, MAT.pitch); pm.position.set(px0 + W / 2, Y_PITCH + 0.03, pz0 + H / 2);
  pm.receiveShadow = true; pm.name = 'Pitch_Surface'; G.common.add(pm);
  for (const gx of [px0, px0 + W]) {
    const dir = gx === px0 ? -1 : 1; const zc = pz0 + H / 2;
    const g = pitch.g('white');
    g.box(gx - 0.06, gx + 0.06, Y_PITCH, Y_PITCH + 2.44, zc - 3.72, zc - 3.6);
    g.box(gx - 0.06, gx + 0.06, Y_PITCH, Y_PITCH + 2.44, zc + 3.6, zc + 3.72);
    g.box(gx - 0.06, gx + 0.06, Y_PITCH + 2.32, Y_PITCH + 2.44, zc - 3.72, zc + 3.72);
    const back = gx + dir * 1.6;
    pitch.g('netting').face([V3(gx, Y_PITCH + 2.44, zc - 3.66), V3(back, Y_PITCH, zc - 3.66), V3(back, Y_PITCH, zc + 3.66), V3(gx, Y_PITCH + 2.44, zc + 3.66)], 1, V3(gx - dir, 0, zc));
  }
  pitch.build({ cast: true });
  // south boundary: post-and-wire fence and hedgerow
  const bnd = new Part('Boundaries', G.common);
  fenceLine(bnd, [[2.5, -104.5], [117, -104.5]], 1.3, 3);
  const EAST_FENCE = [[-32.0, 19.6], [-20.5, -8.5], [-8.5, -42.6], [-5.1, -54.1], [-2.5, -70], [2.5, -104.5]];
  fenceLine(bnd, EAST_FENCE, 1.3, 3);
  bnd.build();
  const fenceX = (z) => { for (let i = 0; i < EAST_FENCE.length - 1; i++) { const [ax, az] = EAST_FENCE[i], [bx, bz] = EAST_FENCE[i + 1]; if (z <= az && z >= bz) return ax + ((bx - ax) * (z - az)) / (bz - az); } return EAST_FENCE[EAST_FENCE.length - 1][0]; };
  for (let x = 6; x < 116; x += rr(5, 9)) tree(TREE_CTX, x, -106.5 + rr(-1, 1), rr(0.55, 0.9), 'shrub');
  for (let z = -100; z < 14; z += rr(7, 12)) tree(TREE_CTX, fenceX(z) - 3.6 + rr(-1, 1), z, rr(0.6, 1.0), z < -60 ? 'shrub' : 'broad'); // hedgerow beyond the boundary ditch

  // Aille stream (water surface in its channel) and the eastern drain
  const st = new Part('Aille_Stream', G.common);
  const sp = [];
  for (let i = 0; i < STREAM.length - 1; i++) {
    const [ax, az] = STREAM[i], [bx, bz] = STREAM[i + 1]; const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 4);
    for (let k = 0; k < n; k++) sp.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
  }
  sp.push(STREAM[STREAM.length - 1]);
  const north = sp.filter((p) => p[1] > 30), south = sp.filter((p) => p[1] < 19);
  for (const seg of [north, south]) strip(st, 'water', seg, 2.6, (x, z) => Math.max(groundHeight(x, z) + 0.45, SEA_LEVEL + 0.05));
  strip(st, 'water', [[-33.8, 19.2], [-22.3, -8.9], [-10.3, -43.1], [-6.9, -54.6], [-4.3, -70], [0.4, -104], [2, -140]], 1.0, (x, z) => groundHeight(x, z) + 0.06); // boundary ditch
  st.g('concrete').box(-34.6, -33.0, -0.35, 0.45, 19.25, 19.6); // its headwall where it goes under the R336
  st.build({ cast: false });
  for (let i = 0; i < sp.length; i += 2) {
    const [x, z] = sp[i]; if (Math.abs(z - 24.4) < 8 || z < -400) continue;
    if (rnd() < 0.55) tree(z > -110 && z < 25 ? TREE_SITE : TREE_CTX, x + rr(2.5, 5) * (rnd() < 0.5 ? -1 : 1), z + rr(-2, 2), rr(0.7, 1.25), rnd() < 0.3 ? 'shrub' : 'broad');
  }
}

// ---------------------------------------------------------------------------
function buildSiteWorks() {
  const S = new Part('Landscape_Hard', G.site);
  // Front plaza & paths (buff block paving)
  for (const r of PAVE_RECTS) surf(S, 'paving', rectP(...r), Y_PAVE);
  for (const p of PAVE_POLYS) surf(S, 'paving', p, Y_PAVE);           // plaza corners and the shared path round the east turning head
  groundStrip(S, 'paving', SOUTH_TERRACE, 3.0, 0.05); // south terrace, on the falling ground (was flat 20 m panels the ground poked through)
  // west service yard: drawn from PAVE_RECTS, which stops it at the car-park kerb
  surf(S, 'pathConcrete', rectP(-4.4, -0.5, -45.5, 1.6), 0.06);       // east footpath (brushed concrete), up to the path round the turning head
  const LE = LANE_ENDS;
  // set-down lane, its half-roundabout ends and the car park (asphalt)
  surf(S, 'asphalt', rectP(6.5, 92, LE.Z0, LE.Z1), Y_ROAD);
  surf(S, 'asphalt', LE.eRoad, Y_ROAD); surf(S, 'asphalt', LE.wRoad, Y_ROAD);
  surf(S, 'paving', rectP(14, 96, -60, -55.5), Y_PITCH + 0.03);      // the paved way along the pitch (site layout plan)
  { // paving from the terrace out to it, on the falling ground (the plan has no grass strip here)
    const g = S.g('paving'), T = SOUTH_TERRACE, edge = (x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; return T[i][1] + ((T[i + 1][1] - T[i][1]) * (x - T[i][0])) / (T[i + 1][0] - T[i][0]) - 1.5; };
    const P = (x, k) => { const z = -55.5 + ((edge(x) + 55.5) * k) / 5; return V3(x, terrainY(x, z) + 0.05, z); };
    for (let x = -3; x < 85.5; x += 1) { const x1 = Math.min(85.6, x + 1); for (let k = 0; k < 5; k++) g.face([P(x, k), P(x1, k), P(x1, k + 1), P(x, k + 1)], undefined, V3(x, -20, -53)); }
  }
  // keyhole islands joined to the verge, kerbed along the carriageway; kerbs round the outside of each bulb
  surf(S, 'grass', LE.eIslandPoly, 0.04); surf(S, 'grass', LE.wIslandPoly, 0.04);
  for (const [pts, d] of [[LE.eIsland, -0.1], [LE.wIsland, -0.1], [LE.eOuter, 0.1], [LE.wBend, 0.1], [LE.wRound, 0.1]]) kerbBand(S, offsetPts(pts, d), 0.2, 0.14);
  for (const list of [TREE_SITE, TREE_CTX]) for (let i = list.length - 1; i >= 0; i--) if (onHard(list[i].x, list[i].z, 1.2)) TREE_LOG.push(['drop', list.splice(i, 1)[0]]);
  for (const h of [LE.eHead, LE.wHead]) { tree(TREE_SITE, h.c[0] + 1.0, h.c[1] + 0.8, 1.25); tree(TREE_SITE, h.c[0] - 1.6, h.c[1] - 1.1, 0.9); }
  buildSetDown(S);
  for (let x = 2; x < 98; x += 14) { // one-way arrows pointing west (+x); one moved clear of the crossing
    const a = x === 72 ? 66.5 : x;
    lineMark(S, 'markings', a, 15.3, a + 3, 15.3, 0.18, Y_ROAD + 0.012);
    lineMark(S, 'markings', a + 3, 15.3, a + 2.2, 14.8, 0.15, Y_ROAD + 0.012);
    lineMark(S, 'markings', a + 3, 15.3, a + 2.2, 15.8, 0.15, Y_ROAD + 0.012);
  }
  buildCarPark(S);

  // verge between lane and R336: grass, hedge, granite boundary wall with the old gate piers
  surf(S, 'grass', rectP(LE.eX, LE.wX, LE.Z1, LE.ZR), 0.04);
  buildRoadWall(S);
  // New entrance railings and gates (grid 04-06)
  for (const [a, b] of [[16.7, 22.4], [26.2, 30.0], [33.9, 37.3]]) {
    fenceLine(S, [[a, 2.9], [b, 2.9]], 1.5, 0.15, false);
    S.g('steel').box(a - 0.05, b + 0.05, 1.42, 1.5, 2.86, 2.94);
  }
  for (const [x, dir] of [[22.4, 1], [26.2, -1], [30.0, 1], [33.9, -1]]) { // open gate leaves, swung inwards
    const g = S.g('steel');
    g.box(x - 0.05, x + 0.05, Y_PAVE, 1.6, 2.85, 2.95);
    for (let k = 0; k <= 12; k++) g.box(x - 0.025, x + 0.025, Y_PAVE + 0.05, 1.45, 2.9 - k * 0.15, 2.9 - k * 0.15 + 0.03);
    g.box(x - 0.04, x + 0.04, 1.38, 1.46, 1.0, 2.9);
  }

  // Courtyard: sculpture garden (stone ring, stepped granite seats, standing stone)
  const cx = 61.5, cz = -18.4;
  const ringPts = (r) => polyCircle(cx, cz, r, 40);
  surf(S, 'grass', ringPts(2.0), 0.5);
  for (let i = 0; i < 36; i++) { // stone ring wall
    const a = (i / 36) * Math.PI * 2, a2 = ((i + 1) / 36) * Math.PI * 2, am = (a + a2) / 2;
    S.g('granite').obox(V3(cx + Math.cos(am) * 2.15, 0.27 + Y_PAVE, cz + Math.sin(am) * 2.15), V3(-Math.sin(am), 0, Math.cos(am)), V3(Math.cos(am), 0, Math.sin(am)), 0.2, 0.27, 0.15);
  }
  S.g('granite').obox(V3(cx, 1.525, cz), V3(1, 0, 0.3).normalize(), V3(-0.3, 0, 1).normalize(), 0.32, 1.025, 0.2); // standing stone, set on the mound
  for (const [r, h] of [[3.6, 0.45], [4.6, 0.9], [5.6, 1.35]]) { // stepped seats on the north-west side
    for (let i = 0; i < 20; i++) {
      const a = Math.PI * 0.05 + (i / 20) * Math.PI * 0.95, a2 = Math.PI * 0.05 + ((i + 1) / 20) * Math.PI * 0.95, am = (a + a2) / 2;
      const mx = cx + Math.cos(am) * r, mz = cz + Math.sin(am) * r;
      S.g('granite').obox(V3(mx, h / 2 + Y_PAVE, mz), V3(-Math.sin(am), 0, Math.cos(am)), V3(Math.cos(am), 0, Math.sin(am)), (r * (a2 - a)) / 2 + 0.02, h / 2, 0.5);
    }
  }
  for (const [x, z, s] of [[56.5, -12.5, 0.8], [52.5, -24, 0.95], [69.8, -19.5, 0.9], [71.6, -25.2, 0.8], [71, -10.6, 0.75]]) tree(TREE_SITE, x, z, s);
  // plaza trees (two rows) + bus shelter
  for (const x of [18.1, 27.3, 35.6]) { tree(TREE_SITE, x, -1.6, 1.0); tree(TREE_SITE, x, 6.6, 1.05); }
  for (const x of [47.8, 52.2, 60.3, 76, 90]) tree(TREE_SITE, x, 7.2, rr(0.85, 1.05));
  { // glazed bus shelter at the bus set-down
    const g = S.g('steel'); const x0 = 63, x1 = 69, z0 = 8.4, z1 = 9.9;
    for (const x of [x0, x1]) for (const z of [z0, z1]) g.box(x - 0.05, x + 0.05, Y_PAVE, 2.6, z - 0.05, z + 0.05);
    g.box(x0 - 0.2, x1 + 0.2, 2.5, 2.62, z0 - 0.3, z1 + 0.2);
    S.g('shelterGlass').face([V3(x0, 0.2, z0), V3(x1, 0.2, z0), V3(x1, 2.4, z0), V3(x0, 2.4, z0)], 1, V3(66, 1, 12));
    S.g('door').box(x0 + 0.3, x1 - 0.3, 0.45, 0.5, z0 + 0.1, z0 + 0.5);
    for (const x of [x0 + 0.7, (x0 + x1) / 2, x1 - 0.7]) g.box(x - 0.03, x + 0.03, Y_PAVE, 0.48, z0 + 0.2, z0 + 0.4); // bench legs
  }
  // the two sheltered bike parks (site layout plan 1010): two rows of nine hoop stands each side of a central spine;
  // 36 stands hold 72 bikes, more than the 43 spaces the planning report asks for
  function bikeShelter(ax, az, bx, bz, seed) {
    const U = V3(bx - ax, 0, bz - az); const L = U.length(); U.normalize(); const N = V3(-U.z, 0, U.x);
    const g = S.g('steel'), R = mulberry32(seed), at = (t, o) => V3(ax, 0, az).addScaledVector(U, t).addScaledVector(N, o);
    for (const t of [0.02, 3, 6, L - 0.02]) { // posts on the spine, with the cantilever arm under the roof
      const p = at(t, 0); g.box(p.x - 0.05, p.x + 0.05, Y_PAVE, 2.32, p.z - 0.05, p.z + 0.05);
      g.obox(p.clone().setY(2.28), N, U, 1.5, 0.035, 0.035);
    }
    S.g('shelterGlass').obox(at(L / 2, 0).setY(2.35), U, N, L / 2 + 0.25, 0.035, 1.72);
    g.obox(at(L / 2, 0).setY(Y_PAVE + 0.03), U, N, L / 2, 0.03, 0.02); // ground rail
    for (let k = 0; k < 9; k++) for (const side of [-1, 1]) {
      const t = 0.5 + (k * (L - 1)) / 8, o = side * 0.83;
      for (const e of [-0.32, 0.32]) { const p = at(t, o + e); g.box(p.x - 0.022, p.x + 0.022, Y_PAVE, Y_PAVE + 0.75, p.z - 0.022, p.z + 0.022); }
      g.obox(at(t, o).setY(Y_PAVE + 0.75), N, U, 0.342, 0.022, 0.022);
      for (const b of [-0.24, 0.24]) if (R() < 0.3) { const p = at(t + b, o + (R() - 0.5) * 0.06); putX('bicycle', p.x, Y_PAVE, p.z, Math.atan2(-N.z * side, N.x * side), pick2(R, BIKE_COLS)); }
    }
  }
  bikeShelter(5.86, 9.17, 12.86, 3.46, 71); // by the main entrance, along the kerb of the turning head
  bikeShelter(83.9, -8.0, 83.9, 1.05, 72);  // by the staff and SEN entrance

  // lighting columns
  for (const x of [12.8, 37.4, 62.3, 87]) lampPost(S, x, 10.25, 6, Y_PAVE, Math.PI / 2);
  for (const [x, z, dir] of [[96.6, -21.4, 0], [113.6, -8, Math.PI], [116.2, -35, -2.87], [121.8, -58.8, -2.92]]) // verges beside the bays
    lampPost(S, x, z, 6, terrainY(x, z), dir);
  for (const x of [6, 38, 70]) lampPost(S, x, -61.3, 6, Y_PITCH, Math.PI / 2);

  // Ballcourt (new)
  const CW = 16, CH = 25.7, cx0 = 79.4, cz0 = -90.9;
  MAT.court = new THREE.MeshLambertMaterial({ map: texCourt(CW, CH) });
  const cg = new THREE.PlaneGeometry(CW, CH); cg.rotateX(-Math.PI / 2);
  const cm = new THREE.Mesh(cg, MAT.court); cm.position.set(cx0 + CW / 2, Y_PITCH + 0.06, cz0 + CH / 2);
  cm.receiveShadow = true; cm.name = 'Ballcourt_Surface'; G.site.add(cm);
  S.g('kerb').prism(rectP(cx0 - 0.3, cx0 + CW + 0.3, cz0 - 0.3, cz0 + CH + 0.3), Y_PITCH, Y_PITCH + 0.05, undefined, { top: false });
  for (const [zp, dir] of [[cz0 + 0.4, 1], [cz0 + CH - 0.4, -1]]) {
    const xm = cx0 + CW / 2;
    S.g('steel').box(xm - 0.08, xm + 0.08, Y_PITCH, Y_PITCH + 3.4, zp - 0.08, zp + 0.08);
    S.g('steel').box(xm - 0.06, xm + 0.06, Y_PITCH + 3.2, Y_PITCH + 3.32, zp, zp + dir * 1.1);
    S.g('white').box(xm - 0.9, xm + 0.9, Y_PITCH + 2.9, Y_PITCH + 3.95, zp + dir * 1.1 - 0.03, zp + dir * 1.1 + 0.03);
    S.g('door').box(xm - 0.23, xm + 0.23, Y_PITCH + 3.04, Y_PITCH + 3.07, zp + dir * 1.36 - 0.23, zp + dir * 1.36 + 0.23);
  }
  // Wastewater treatment: 4 tanks, kiosk, fence; sand polishing filter mound with willows; wildflower meadow
  for (const [x, z] of [[81.5, -98.8], [84.9, -98.8], [81.5, -95.4], [84.9, -95.4]]) S.g('concrete').cyl(x, z, 1.35, Y_PITCH - 0.2, Y_PITCH + 0.35, 20);
  S.g('tank').box(89.2, 90.8, Y_PITCH, Y_PITCH + 1.4, -98, -96.6);
  fenceLine(S, [[78.6, -101.2], [93.2, -101.2], [93.2, -93], [78.6, -93], [78.6, -101.2]], 1.8, 2.5, false, 'steel');
  { const g = S.g('grass'); const y0 = Y_PITCH - 0.6 - 0.04, y1 = Y_PITCH + 1.5; const [a0, a1, b0, b1] = [97.5, 115, -103, -89.5]; const i = 2.6;
    g.face([V3(a0 + i, y1, b1 - i), V3(a1 - i, y1, b1 - i), V3(a1 - i, y1, b0 + i), V3(a0 + i, y1, b0 + i)], undefined, V3(106, 0, -96));
    const top = [V3(a0 + i, y1, b0 + i), V3(a1 - i, y1, b0 + i), V3(a1 - i, y1, b1 - i), V3(a0 + i, y1, b1 - i)];
    const bot = [V3(a0, y0, b0), V3(a1, y0, b0), V3(a1, y0, b1), V3(a0, y0, b1)];
    for (let k = 0; k < 4; k++) g.face([bot[k], bot[(k + 1) % 4], top[(k + 1) % 4], top[k]], undefined, V3(106, y0 - 2, -96));
    for (let k = 0; k < 4; k++) { const A = bot[k], B = bot[(k + 1) % 4]; for (let t = 0.1; t < 1; t += 0.16) tree(TREE_SITE, lerp(A.x, B.x, t), lerp(A.z, B.z, t), rr(0.45, 0.65), 'willow'); }
  }
  surf(S, 'meadow', rectP(97.5, 115, -88.5, -66), Y_PITCH + 0.06);
  // ESB substation kiosk
  S.g('concrete').box(99.6, 102.8, Y_PITCH, Y_PITCH + 0.15, -55.6, -53.1);
  S.g('esbGreen').box(100, 102.4, Y_PITCH + 0.15, Y_PITCH + 2.45, -55.3, -53.4);
  // gas compound and caretaker's office
  surf(S, 'kerb', rectP(88.9, 96.4, -48.2, -42.9), Y_PAVE + 0.03);
  fenceLine(S, [[88.9, -48.2], [96.4, -48.2], [96.4, -42.9], [88.9, -42.9], [88.9, -48.2]], 2.2, 1.5, false);
  for (const z of [-47, -45.4, -43.9]) { // horizontal LPG tanks
    const g = S.g('tank'); const r = 0.55;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, a2 = ((i + 1) / 12) * Math.PI * 2;
      g.face([V3(90.3, 1.0 + Math.sin(a) * r, z + Math.cos(a) * r), V3(94.9, 1.0 + Math.sin(a) * r, z + Math.cos(a) * r), V3(94.9, 1.0 + Math.sin(a2) * r, z + Math.cos(a2) * r), V3(90.3, 1.0 + Math.sin(a2) * r, z + Math.cos(a2) * r)], 1, V3(92.6, 1.0, z));
      for (const [xe, xt] of [[90.3, 90.05], [94.9, 95.15]]) g.face([V3(xe, 1.0 + Math.sin(a) * r, z + Math.cos(a) * r), V3(xe, 1.0 + Math.sin(a2) * r, z + Math.cos(a2) * r), V3(xt, 1.0, z)], 1, V3(92.6, 1.0, z)); // shallow domed ends
    }
    for (const x of [91.0, 94.2]) { S.g('concrete').box(x - 0.15, x + 0.15, Y_PAVE + 0.03, 0.62, z - 0.42, z + 0.42); S.g('steel').box(x - 0.17, x + 0.17, 0.5, 0.59, z - 0.36, z + 0.36); } // saddles up to the tank
  }
  const co = new Part('Caretaker_Office', G.site);
  co.g('render').box(90.7, 96.4, 0, 3.0, -39.4, -37.0);
  flatRoof(co, 90.7, 96.4, -39.4, -37.0, 3.0);
  const cw = walls4(90.7, 96.4, -39.4, -37.0);
  door(co, cw.N, 0.6, 1.0, 2.2, false, Y_PAVE);
  win(co, cw.N, 2.4, 1.0, 2.2, 1.3, { mull: 1 });
  co.build();
  // Existing stone wall retained (west yard)
  wallLine(S, 'fieldStone', [[93.7, -22.7], [96.5, -27.5], [98.4, -31.7], [99.1, -35], [100.1, -39.2]], 1.0, 0.55, 0);
  // SEN play area: soft surfacing, low fence, play mounds
  slab(S, 'soft', [[86.3, -29.7], [92.3, -21.6], [86.3, -13.8]], -0.03, Y_PAVE + 0.06); // down into the grass
  fenceLine(S, [[86.3, -29.9], [92.5, -21.6], [86.3, -13.6]], 1.1, 1.2, false, 'white');
  const mound = (g, x, z, r, h, seg = 18, rings = 5) => { // low dome: a smooth play mound
    const P = (i, k) => { const a = (i / seg) * Math.PI * 2, t = k / rings; return V3(x + Math.cos(a) * r * Math.cos(t * Math.PI / 2), Y_PAVE + 0.06 + h * Math.sin(t * Math.PI / 2), z + Math.sin(a) * r * Math.cos(t * Math.PI / 2)); };
    for (let k = 0; k < rings; k++) for (let i = 0; i < seg; i++) g.face([P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)], 1, V3(x, Y_PAVE - 1, z));
  };
  mound(S.g('grass'), 87.7, -23.4, 1.5, 0.55);
  mound(S.g('soft'), 87.2, -26.6, 0.9, 0.3);
  for (const [k, hh] of [[0, 0.22], [1, 0.3], [2, 0.38], [3, 0.3], [4, 0.24], [5, 0.32]]) { // stepping logs in an arc
    const a = -0.9 + k * 0.36, x = 88.2 + Math.cos(a) * 1.3, z = -20.2 + Math.sin(a) * 1.3;
    S.g('timber').cyl(x, z, 0.16 + (k % 2) * 0.03, Y_PAVE + 0.06, Y_PAVE + 0.06 + hh, 9);
  }

  // School warning signs on the R336
  for (const [x, z, face] of [[-45, 19.4, 1], [150, 29.4, -1]]) {
    S.g('steel').box(x - 0.04, x + 0.04, 0, 2.4, z - 0.04, z + 0.04);
    S.g('yellowPaint').obox(V3(x, 2.3, z + 0.06 * face), V3(0.7071, 0.7071, 0), V3(0, 0, face), 0.42, 0.42, 0.02);
  }
  S.build();
}
const CAR_PARK_BAYS = [];
const BIKE_COLS = ['#c8332c', '#2a62b8', '#2f8a4a', '#d9a21b', '#d8d8d8', '#7a3fa0', '#10a0a8'];
const pick2 = (R, a) => a[(R() * a.length) | 0];

// ---- set-down lane (site layout plan 1010): 10 spaces along the school side, one accessible, one with a charger ----
const SET_DOWN = [10.25, 16.1, 21.9, 27.7, 33.5, 39.3, 45.1, 50.9, 56.7, 62.5]; // bay lines of the nine ordinary spaces (the last has the charger)
const CROSS_X = [73.3, 74.8]; // the path across the lane to the old pedestrian gate
function buildSetDown(S) {
  const yL = Y_ROAD + 0.012, line = (x0, z0, x1, z1) => lineMark(S, 'markings', x0, z0, x1, z1, 0.1, yL);
  for (const x of SET_DOWN) line(x, 10.72, x, 13.1);
  line(SET_DOWN[0], 13.1, SET_DOWN[9], 13.1);
  // kerb: straight along the bays, out to the lane edge as a build-out at the crossing, back in for the accessible space
  kerbBand(S, [[6.5, 10.575], [62.8, 10.575], [64.9, 12.975], [CROSS_X[0], 12.975]], 0.25, 0.16, 0);
  kerbBand(S, [[CROSS_X[0], 12.975], [CROSS_X[1], 12.975]], 0.25, 0.11, 0); // dropped at the crossing
  kerbBand(S, [[CROSS_X[1], 12.975], [75.4, 12.975], [77.7, 9.975], [85.1, 9.975], [86.5, 10.575], [92, 10.575]], 0.25, 0.16, 0);
  surf(S, 'paving', [[62.8, 10.45], [64.9, 12.86], [75.4, 12.86], [77.25, 10.45]], Y_PAVE);
  surf(S, 'asphalt', [[75.4, 10.72], [77.7, 10.05], [85.1, 10.05], [86.5, 10.72]], Y_ROAD);
  // accessible space with tactile kerb ramps at both ends
  line(78.1, 10.12, 78.1, 13.1); line(85.05, 10.12, 85.05, 13.1); line(78.1, 13.1, 85.05, 13.1);
  surf(S, 'tactile', [[75.6, 12.6], [77.55, 10.15], [78.0, 10.15], [76.3, 12.6]], Y_PAVE + 0.004);
  surf(S, 'tactile', rectP(85.2, 86.1, 9.0, 9.8), Y_PAVE + 0.012);
  // crossing: two dashed lines over the lane, blister paving each side
  for (const x of CROSS_X) for (let z = 13.25; z < 17.0; z += 0.8) line(x, z, x, z + 0.45);
  surf(S, 'tactile', rectP(CROSS_X[0], CROSS_X[1], 12.2, 12.82), Y_PAVE + 0.012);
  // symbols, the charger at the last ordinary space, and the signs on the kerb
  const wc = baySymbolCell('wc'), ev = baySymbolCell('ev');
  flatDecal(wc, 81.6, yL + 0.002, 11.7, -Math.PI / 2, 1.3, 1.3);
  flatDecal(ev, 59.6, yL + 0.002, 11.9, -Math.PI / 2, 1.3, 1.3);
  S.g('white').box(59.45, 59.75, Y_PAVE, 1.5, 9.95, 10.3);
  S.g('esbGreen').box(59.49, 59.71, 0.95, 1.35, 9.93, 10.32);
  S.g('steel').box(81.56, 81.64, Y_PAVE, 2.05, 9.5, 9.58);
  signQuad(wc, 81.6, 1.8, 9.585, -Math.PI / 2, 0.55, 0.55, 'sign', 0, true); signQuad(wc, 81.6, 1.8, 9.495, Math.PI / 2, 0.55, 0.55, 'sign', 0, true);
}
// ---- roadside boundary (front elevation 2000): low granite wall, a railed gate at the main entrance, the old pedestrian gate ----
function buildRoadWall(S) {
  surf(S, 'grass', rectP(LANE_ENDS.eX, LANE_ENDS.wX, LANE_ENDS.Z1, LANE_ENDS.ZR), 0.04); // verge between lane and R336
  wallLine(S, 'hedge', [[-5.0, 17.95], [CROSS_X[0] - 0.1, 17.95]], 1.0, 0.75, 0);
  wallLine(S, 'hedge', [[CROSS_X[1] + 0.1, 17.95], [101.5, 17.95]], 1.0, 0.75, 0);
  for (const [a, b] of [[21.7, 28.4], [34.2, 72.7], [75.4, 82.2]]) wallLine(S, 'granite', [[a, 19.15], [b, 19.15]], 0.9, 0.5, 0);
  const pier = (x0, x1, h) => { S.g('granite').box(x0, x1, 0, h, 18.82, 19.48); S.g('granite').box(x0 - 0.025, x1 + 0.025, h, h + 0.15, 18.795, 19.505); };
  pier(28.0, 28.66, 1.35); pier(33.94, 34.6, 1.35);
  { const g = S.g('steel'); for (let x = 28.75; x <= 33.9; x += 0.17) g.box(x - 0.015, x + 0.015, 0.1, 1.15, 19.13, 19.17); for (const y of [0.22, 1.05]) g.box(28.66, 33.94, y - 0.03, y + 0.03, 19.12, 19.18); g.box(31.27, 31.33, 0.05, 1.2, 19.11, 19.19); }
  pier(CROSS_X[0] - 0.66, CROSS_X[0], 1.9); pier(CROSS_X[1], CROSS_X[1] + 0.66, 1.9);
  { // wrought iron arch over the old pedestrian gate
    const g = S.g('steel'), xm = (CROSS_X[0] + CROSS_X[1]) / 2, r = (CROSS_X[1] - CROSS_X[0]) / 2 + 0.3;
    const P = (a, q, z) => V3(xm + Math.cos(a) * q, 2.06 + Math.sin(a) * (q - r + 0.7), z), A = 19.12, B = 19.18;
    for (let i = 0; i < 18; i++) { // a flat iron band: front, back, top and underside
      const a = Math.PI * (i / 18), b = Math.PI * ((i + 1) / 18), m = (a + b) / 2, ctr = P(m, r, 19.15);
      for (const q of [[P(a, r - 0.03, A), P(b, r - 0.03, A), P(b, r + 0.03, A), P(a, r + 0.03, A)], [P(a, r - 0.03, B), P(b, r - 0.03, B), P(b, r + 0.03, B), P(a, r + 0.03, B)],
        [P(a, r + 0.03, A), P(b, r + 0.03, A), P(b, r + 0.03, B), P(a, r + 0.03, B)], [P(a, r - 0.03, A), P(b, r - 0.03, A), P(b, r - 0.03, B), P(a, r - 0.03, B)]]) g.face(q, undefined, ctr);
    }
  }
  surf(S, 'paving', rectP(CROSS_X[0], CROSS_X[1], 17.2, 20.6), Y_PAVE);  // path through verge
}

// ---- staff car park (site layout plan 1010, landscape plan 1020): 35 spaces, two of them accessible ----
// Rows as drawn: `a` = first bay line at the aisle edge, `d` = along the row, `n` = into the bay; bays 4.8 deep.
const CAR_ROWS = [
  { a: [102.05, -11.6], d: [0, -1], n: [-1, 0], cnt: 6, w: 2.517 },                 // south end, east side
  { a: [108.1, -11.55], d: [0, -1], n: [1, 0], cnt: 6, w: 2.525 },                  // south end, west side
  { a: [108.1, -2.7], d: [0, -1], n: [1, 0], cnt: 3, w: 2.533 },                    // beyond the tree island
  { a: [103.9, -33.6], d: [0.268, -0.963], n: [-0.963, -0.268], cnt: 4, w: 2.518 }, // on the bend, east side
  { a: [109.05, -29.86], d: [0.274, -0.962], n: [0.962, 0.274], cnt: 5, w: 2.48 },  // on the bend, west side
  { a: [113.17, -44.3], d: [0.221, -0.975], n: [0.975, 0.221], cnt: 9, w: 2.528 },  // top row, down to the service road
];
const ACC_BAYS = [-9.075, -5.275]; // centres (z) of the two accessible bays, x 96..100.8, hatched zones beside and behind
// a four-sided piece of surfacing laid on the drawn terrain, `lift` above it
function groundQuad(part, key, p, lift) {
  const g = part.g(key), len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nu = Math.max(1, Math.ceil(Math.max(len(p[0], p[1]), len(p[3], p[2])) / 1.1)), nv = Math.max(1, Math.ceil(Math.max(len(p[0], p[3]), len(p[1], p[2])) / 1.1));
  const P = (i, k) => { const u = i / nu, v = k / nv, a = [lerp(p[0][0], p[1][0], u), lerp(p[0][1], p[1][1], u)], b = [lerp(p[3][0], p[2][0], u), lerp(p[3][1], p[2][1], u)], x = lerp(a[0], b[0], v), z = lerp(a[1], b[1], v); return V3(x, terrainY(x, z) + lift, z); };
  for (let i = 0; i < nu; i++) for (let k = 0; k < nv; k++) { const q = [P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)]; g.face(q, undefined, V3(q[0].x, -40, q[0].z)); }
}
// a painted line on that surface
function paintLine(part, key, a, b, w, lift = 0.06) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = (-dz / l) * w / 2, nz = (dx / l) * w / 2;
  groundQuad(part, key, [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], lift);
}
// kerb that follows the ground along a polyline
function groundKerb(part, pts, w = 0.15, h = 0.13, key = 'kerb') {
  const g = part.g(key);
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 1.5));
    const U = V3((bx - ax) / l, 0, (bz - az) / l), N = V3(-U.z, 0, U.x);
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t); g.obox(V3(x, terrainY(x, z) + h / 2 - 0.08, z), U, N, l / n / 2 + 0.01, h / 2 + 0.08, w / 2); }
  }
}
const xAtZ = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1]; if (z <= az && z >= bz) return ax + ((bx - ax) * (az - z)) / (az - bz || 1); } return pts[pts.length - 1][0]; };
function buildCarPark(S) {
  // aisle, from the gate at the west turning head to the service road (6 m wide)
  const E = [[100.8, 2.0], [101.6, -2.75], [102.05, -5], [102.05, -26.7], [103.9, -33.6], [106.6, -43.3], [108.4, -49], [109.6, -55.7], [112.2, -67]];
  const W = [[108.1, 2.0], [108.1, -26.7], [109.05, -29.86], [112.45, -41.8], [113.17, -44.3], [118.2, -66.5], [118.3, -67]];
  for (let z = 2.0; z > -67; z -= 1) {
    const z1 = Math.max(-67, z - 1);
    groundQuad(S, 'asphalt', [[xAtZ(E, z), z], [xAtZ(W, z), z], [xAtZ(W, z1), z1], [xAtZ(E, z1), z1]], 0.045);
  }
  // the mouth of the service road behind the building (its gates are at x 97)
  groundQuad(S, 'asphalt', [[96.9, -53.9], [109.4, -53.9], [108.4, -49], [96.9, -49]], 0.044);
  // the right of way carries on to the neighbouring field
  groundStrip(S, 'asphalt', [[115.2, -66.8], [117.4, -75], [119.3, -85], [120.6, -100]], 5.4, 0.045, 6);
  // bays
  for (const r of CAR_ROWS) {
    const at = (i, dep) => [r.a[0] + r.d[0] * r.w * i + r.n[0] * dep, r.a[1] + r.d[1] * r.w * i + r.n[1] * dep];
    groundQuad(S, 'asphalt', [at(0, -0.05), at(r.cnt, -0.05), at(r.cnt, 4.8), at(0, 4.8)], 0.043);
    for (let i = 0; i <= r.cnt; i++) paintLine(S, 'markings', at(i, 0), at(i, 4.75), 0.1);
    groundKerb(S, [at(0, 4.875), at(r.cnt, 4.875)]);
    for (let i = 0; i < r.cnt; i++) { const [x, z] = at(i + 0.5, 2.4); CAR_PARK_BAYS.push({ x, z, rot: Math.atan2(-r.n[1], r.n[0]) - Math.PI / 2 }); }
    groundKerb(S, [at(-0.03, 0.05), at(-0.03, 4.95)]); groundKerb(S, [at(r.cnt + 0.03, 0.05), at(r.cnt + 0.03, 4.95)]);
  }
  // the two accessible bays: hatched zones between them, at both ends and across the aisle end; dropped kerbs to the path
  groundQuad(S, 'asphalt', [[96, -11.6], [102.1, -11.6], [102.1, -2.75], [96, -2.75]], 0.0435);
  const zones = [[-11.6, -10.35], [-7.8, -6.55], [-4.0, -2.75]];
  for (const zc of ACC_BAYS) {
    for (const z of [zc - 1.25, zc + 1.25]) paintLine(S, 'markings', [96.05, z], [100.8, z], 0.1);
    for (const x of [96.05, 100.8]) paintLine(S, 'markings', [x, zc - 1.25], [x, zc + 1.25], 0.1);
    CAR_PARK_BAYS.push({ x: 98.4, z: zc, rot: -Math.PI / 2, acc: true });
  }
  const hatch = (x0, x1, z0, z1) => { // diagonal stripes clipped to the rectangle
    const h = z1 - z0;
    for (let s = x0 - h + 0.35; s < x1; s += 0.55) { const a = Math.max(x0, s), b = Math.min(x1, s + h); if (b - a > 0.15) paintLine(S, 'yellowPaint', [a, z1 - (a - s)], [b, z1 - (b - s)], 0.09); }
    for (const z of [z0, z1]) paintLine(S, 'yellowPaint', [x0, z], [x1, z], 0.08);
  };
  for (const [z0, z1] of zones) {
    hatch(96.05, 100.8, z0 + 0.06, z1 - 0.06);
    S.g('tactile').face([V3(95, Y_PAVE + 0.002, z0), V3(96.02, 0.046, z0), V3(96.02, 0.046, z1), V3(95, Y_PAVE + 0.002, z1)], 0.5, V3(95.5, -5, (z0 + z1) / 2));
  }
  hatch(100.86, 102.0, -11.55, -2.8);
  for (const [z0, z1] of [[-9.6, -2.75]]) { let z = z0; for (const [a, b] of zones.filter((q) => q[1] > z0)) { if (a > z) surf(S, 'paving', rectP(95, 96, z, a), Y_PAVE); z = b; } if (z < z1) surf(S, 'paving', rectP(95, 96, z, z1), Y_PAVE); }
  surf(S, 'paving', rectP(95, 96, -11.6, -9.6), 0.047);
  // tree island between the two western runs of bays
  groundQuad(S, 'bark', [[108.15, -11.5], [112.85, -11.5], [112.85, -10.35], [108.15, -10.35]], 0.08);
  // the paths either side of the bays, through the planting
  groundStrip(S, 'paving', [[101.7, -49], [100, -42.9], [98.6, -38.3], [96.9, -32.5], [95, -27.5], [93, -24.2], [92.7, -23], [96, -18.9], [96.2, -13.4]], 1.6, 0.05, 3);
  groundStrip(S, 'paving', [[108.9, -28.9], [114, -27], [117.4, -24], [118.1, -18], [116, -12], [115.2, -8], [116.7, -3.4], [116, -1.5], [113, -1.5]], 1.5, 0.05, 3);
  groundStrip(S, 'paving', [[113.4, -1.5], [108.2, -1.5]], 1.5, 0.05, 3);
  // low stone walls: round the head of the top row, beside the bend, and along the aisle and the ESB kiosk
  groundKerb(S, [[118.3, -66.9], [123.3, -65.8], [122.3, -61.6]], 0.45, 0.8, 'fieldStone');
  groundKerb(S, [[118.6, -39.9], [123.8, -39.6]], 0.5, 0.8, 'fieldStone');
  groundKerb(S, [[105.7, -54.1], [110.2, -69.4]], 0.45, 0.6, 'fieldStone');
  groundKerb(S, [[96.6, -54.1], [99.3, -54.1]], 0.45, 1.8, 'fieldStone'); groundKerb(S, [[103.1, -54.1], [105.9, -54.1]], 0.45, 1.8, 'fieldStone');
  // new site fencing west of the sliding gate
  fenceLine(S, [[108.4, 0.15], [119, 0.15], [119.2, 5.5], [121.5, 10]], 1.8, 2);
  // blue wheelchair signs on posts at the head of each accessible bay
  const sym = baySymbolCell('wc');
  for (const zc of ACC_BAYS) {
    flatDecal(sym, 98.4, 0.063, zc, -Math.PI / 2, 1.3, 1.3);
    S.g('steel').box(95.66, 95.74, 0, 2.05, zc - 0.04, zc + 0.04);
    signQuad(sym, 95.745, 1.75, zc, 0, 0.55, 0.55, 'sign', 0, true); signQuad(sym, 95.655, 1.75, zc, Math.PI, 0.55, 0.55, 'sign', 0, true);
  }
}

// ---------------------------------------------------------------------------
// Before works: the prefabs, 1950s sheds and 1959 metal workshop that the
// planning file lists for demolition, and the old open yard.
function buildBefore() {
  const B = new Part('Before_Works', G.before);
  surf(B, 'asphalt', rectP(-3, 97, -10, 17.2), Y_ROAD + 0.02);
  surf(B, 'grass', rectP(-3, 47, -50, -10), 0.03);
  surf(B, 'gravel', rectP(47, 85, -50, -10), 0.04);
  B.build();
  function prefab(x0, x1, z0, z1, y0 = 0, label = '') {
    const p = new Part('Prefab_' + label, G.before);
    p.g('concrete').box(x0 - 0.1, x1 + 0.1, y0 - 2, y0 + 0.35, z0 - 0.1, z1 + 0.1);
    p.g('prefab').box(x0, x1, y0 + 0.35, y0 + 3.1, z0, z1);
    flatRoof(p, x0, x1, z0, z1, y0 + 3.1, 'flatRoofLight', 0.15);
    const w = walls4(x0, x1, z0, z1);
    for (const side of ['N', 'S']) {
      const n = Math.max(1, Math.floor(w[side].len / 4));
      winRow(p, w[side], 0.5, w[side].len - 0.5, n, y0 + 1.2, 1.6, 1.1, { frame: 'frameWhite', mull: 1, sillKey: 'frameWhite' });
    }
    door(p, w.E, w.E.len / 2 - 0.5, 1.0, 2.1, false, y0 + 0.35);
    p.build();
  }
  prefab(48.5, 65.5, -40.3, -32.6, 0, 'A1');
  prefab(47.9, 58.8, -32.2, -24.4, 0, 'A2');
  prefab(41.8, 51.5, -23.6, -18.8, 0, 'B');
  prefab(41.8, 63.7, -18.1, -11.4, 0, 'C');
  prefab(32.3, 38.1, -24.2, -16.9, 0, 'D');
  prefab(73.2, 85.4, -61.1, -52.9, -1.4, 'SEN');
  // long ancillary sheds on the line of the 1955 boundary (building 1b)
  const sh = new Part('Ancillary_Sheds_1955', G.before);
  {
    const a = V3(26.4, 0, 9.05), b = V3(32.8, 0, -17.05); const U = b.clone().sub(a); const L = U.length(); U.normalize(); const N = V3(-U.z, 0, U.x);
    const c = a.clone().add(b).multiplyScalar(0.5);
    sh.g('stone').obox(c.clone().setY(1.25), U, N, L / 2, 1.25, 2.2);
    const lo = (s) => c.clone().addScaledVector(U, s * L / 2);
    const r0 = lo(-1).addScaledVector(N, -2.5).setY(2.4), r1 = lo(1).addScaledVector(N, -2.5).setY(2.4);
    const r2 = lo(1).addScaledVector(N, 2.5).setY(3.3), r3 = lo(-1).addScaledVector(N, 2.5).setY(3.3);
    sh.g('shed').face([r0, r1, r2, r3], undefined, c.clone().setY(0));
    for (let t = -L / 2 + 2; t < L / 2 - 1; t += 3.2) sh.g('door').obox(c.clone().addScaledVector(U, t).addScaledVector(N, 2.22).setY(1.0), U, N, 0.6, 1.0, 0.03);
  }
  // metal workshop 1959 (building 1c)
  {
    const c = V3(40.08, 0, -34.85); const U = V3(0.248, 0, -0.969); const N = V3(-U.z, 0, U.x);
    sh.g('granite').obox(c.clone().setY(0.6), U, N, 8.67, 0.6, 4.23);
    sh.g('shed').obox(c.clone().setY(2.5), U, N, 8.67, 1.3, 4.23);
    const e = (su, sn, y) => c.clone().addScaledVector(U, su * 8.9).addScaledVector(N, sn * 4.45).setY(y);
    sh.g('shed').face([e(-1, -1, 3.8), e(1, -1, 3.8), e(1, 0, 5.4), e(-1, 0, 5.4)], undefined, c.clone().setY(0));
    sh.g('shed').face([e(1, 1, 3.8), e(-1, 1, 3.8), e(-1, 0, 5.4), e(1, 0, 5.4)], undefined, c.clone().setY(0));
    for (const su of [-1, 1]) sh.g('shed').face([c.clone().addScaledVector(U, su * 8.67).addScaledVector(N, -4.23).setY(3.8), c.clone().addScaledVector(U, su * 8.67).addScaledVector(N, 4.23).setY(3.8), c.clone().addScaledVector(U, su * 8.67).setY(5.35)], undefined, c.clone().setY(4));
    sh.g('door').obox(c.clone().addScaledVector(U, -8.7).setY(1.7), N, U, 2, 1.7, 0.04);
  }
  sh.build();
}

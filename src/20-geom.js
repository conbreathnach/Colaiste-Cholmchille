// ---------------------------------------------------------------------------
// Architectural helpers: walls, windows, panels, roofs
// ---------------------------------------------------------------------------
const Y = new THREE.Vector3(0, 1, 0);

// The four faces of an axis-aligned block, each as {P,U,N,len}. P is the
// left end of the facade seen from outside; U runs left->right; N points out.
function walls4(x0, x1, z0, z1) {
  return {
    N: { P: V3(x0, 0, z1), U: V3(1, 0, 0), N: V3(0, 0, 1), len: x1 - x0 },
    S: { P: V3(x1, 0, z0), U: V3(-1, 0, 0), N: V3(0, 0, -1), len: x1 - x0 },
    E: { P: V3(x0, 0, z0), U: V3(0, 0, 1), N: V3(-1, 0, 0), len: z1 - z0 },
    W: { P: V3(x1, 0, z1), U: V3(0, 0, -1), N: V3(1, 0, 0), len: z1 - z0 },
  };
}
// facade along an arbitrary segment a->b given left-to-right as seen from
// outside; the outward normal is U x up (same convention as walls4)
function wallSeg(ax, az, bx, bz, outSign = 1) {
  const U = V3(bx - ax, 0, bz - az); const len = U.length(); U.normalize();
  const N = V3(-U.z, 0, U.x).multiplyScalar(outSign);
  return { P: V3(ax, 0, az), U, N, len };
}
const at = (w, t, y, off = 0) => w.P.clone().addScaledVector(w.U, t).addScaledVector(Y, y).addScaledVector(w.N, off);

// Window: glass pane + frame + optional mullions/transom + sill.
function win(part, w, t, y0, width, height, o = {}) {
  const fk = o.frame || 'frame';
  const ft = o.ft ?? 0.07;        // frame bar thickness
  const fd = o.fd ?? 0.09;        // frame depth (proud of wall)
  const g = part.g('glass'), f = part.g(fk);
  const A = at(w, t, y0, 0.025), B = at(w, t + width, y0, 0.025), C = at(w, t + width, y0 + height, 0.025), D = at(w, t, y0 + height, 0.025);
  g.face([A, B, C, D], 1, at(w, t + width / 2, y0 + height / 2, -1));
  const bar = (tc, yc, hu, hv) => f.obox(at(w, tc, yc, fd / 2), w.U, w.N, hu, hv, fd / 2);
  bar(t + ft / 2, y0 + height / 2, ft / 2, height / 2);
  bar(t + width - ft / 2, y0 + height / 2, ft / 2, height / 2);
  bar(t + width / 2, y0 + height - ft / 2, width / 2, ft / 2);
  bar(t + width / 2, y0 + ft / 2, width / 2, ft / 2);
  const m = o.mull ?? Math.max(0, Math.round(width / 1.25) - 1);
  for (let i = 1; i <= m; i++) bar(t + (width * i) / (m + 1), y0 + height / 2, ft * 0.4, height / 2);
  if (o.transom) bar(t + width / 2, y0 + o.transom, width / 2, ft * 0.4);
  if (o.bars) { // glazing bars (old sash windows)
    for (let i = 1; i < o.bars[0]; i++) bar(t + (width * i) / o.bars[0], y0 + height / 2, 0.018, height / 2);
    for (let j = 1; j < o.bars[1]; j++) bar(t + width / 2, y0 + (height * j) / o.bars[1], width / 2, 0.018);
  }
  if (o.sill !== false) part.g(o.sillKey || 'fascia').obox(at(w, t + width / 2, y0 - 0.03, 0.08), w.U, w.N, width / 2 + 0.05, 0.03, 0.09);
}
function simpleWin(part, w, t, y0, width, height) {
  const f = part.g('frameWhite'), g = part.g('glass');
  f.face([at(w, t - 0.08, y0 - 0.08, 0.02), at(w, t + width + 0.08, y0 - 0.08, 0.02), at(w, t + width + 0.08, y0 + height + 0.08, 0.02), at(w, t - 0.08, y0 + height + 0.08, 0.02)], 1, at(w, t, y0, -1));
  g.face([at(w, t, y0, 0.035), at(w, t + width, y0, 0.035), at(w, t + width, y0 + height, 0.035), at(w, t, y0 + height, 0.035)], 1, at(w, t, y0, -1));
}
// Row of evenly spaced windows between t0 and t1
function winRow(part, w, t0, t1, n, y0, width, height, o = {}) {
  const span = t1 - t0;
  const gap = (span - n * width) / n;
  for (let i = 0; i < n; i++) win(part, w, t0 + gap / 2 + i * (width + gap), y0, width, height, o);
}
// Continuous glazing (curtain wall / clerestory ribbon)
function ribbon(part, w, t0, t1, y0, y1, pitch = 1.5, o = {}) {
  const fk = o.frame || 'frame';
  const g = part.g(o.glass || 'winGlass'), f = part.g(fk);
  const off = o.off ?? 0.03;
  g.face([at(w, t0, y0, off), at(w, t1, y0, off), at(w, t1, y1, off), at(w, t0, y1, off)], 1, at(w, (t0 + t1) / 2, (y0 + y1) / 2, -1));
  const fd = o.fd ?? 0.12, ft = o.ft ?? 0.06;
  const n = Math.max(1, Math.round((t1 - t0) / pitch));
  for (let i = 0; i <= n; i++) {
    const tc = t0 + ((t1 - t0) * i) / n;
    f.obox(at(w, tc, (y0 + y1) / 2, fd / 2), w.U, w.N, ft / 2, (y1 - y0) / 2, fd / 2);
  }
  const rows = o.rows || [y0, y1];
  for (const yy of rows) f.obox(at(w, (t0 + t1) / 2, yy, fd / 2), w.U, w.N, (t1 - t0) / 2, ft / 2, fd / 2);
}
// Flat cladding / feature panel proud of the wall
function panel(part, key, w, t, y0, width, height, depth = 0.05) {
  part.g(key).obox(at(w, t + width / 2, y0 + height / 2, depth / 2), w.U, w.N, width / 2, height / 2, depth / 2);
}
// Door (dark panel or glazed)
function door(part, w, t, width, height = 2.3, glazed = true, y0 = 0) {
  if (glazed) win(part, w, t, y0 + 0.02, width, height, { mull: width > 1.4 ? 1 : 0, sill: false, transom: height - 0.35 });
  else panel(part, 'door', w, t, y0, width, height, 0.06);
}

// ---------------------------------------------------------------------------
// Roofs
// ---------------------------------------------------------------------------
function mapAC(axis) { // local (a,y,c) -> world vector
  return axis === 'x' ? (a, y, c) => V3(a, y, c) : (a, y, c) => V3(c, y, a);
}
// Duo-pitch roof with ridge along `axis`. ends: 'gable' | 'hip'
// o: one overhang for every side, or [ridge end A, ridge end B, eaves side C0, eaves side C1]. An 'open' end has
// no gable or hip (the roof carries on in another piece)
function roofPitched(gRoof, gGable, x0, x1, z0, z1, yE, yR, axis, endA = 'gable', endB = 'gable', o = 0.35) {
  const M = mapAC(axis);
  const [A0, A1, C0, C1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const half = (C1 - C0) / 2, Cm = (C0 + C1) / 2, Am = (A0 + A1) / 2;
  const k = (yR - yE) / half;
  const [oA0, oA1, oC0, oC1] = Array.isArray(o) ? o : [o, o, o, o];
  const ey0 = yE - oC0 * k, ey1 = yE - oC1 * k;
  const ra = endA === 'hip' ? A0 + half : A0 - oA0;
  const rb = endB === 'hip' ? A1 - half : A1 + oA1;
  const RA = M(ra, yR, Cm), RB = M(rb, yR, Cm);
  const E00 = M(A0 - oA0, ey0, C0 - oC0), E01 = M(A0 - oA0, ey1, C1 + oC1), E10 = M(A1 + oA1, ey0, C0 - oC0), E11 = M(A1 + oA1, ey1, C1 + oC1);
  const ins = M(Am, yE - 3, Cm);
  gRoof.face([E10, E00, RA, RB], undefined, ins);
  gRoof.face([E01, E11, RB, RA], undefined, ins);
  if (endA === 'hip') gRoof.face([E00, E01, RA], undefined, ins);
  if (endB === 'hip') gRoof.face([E11, E10, RB], undefined, ins);
  const insW = M(Am, yE, Cm);
  if (endA === 'gable' && gGable) gGable.face([M(A0, yE, C0), M(A0, yE, C1), M(A0, yR, Cm)], undefined, insW);
  if (endB === 'gable' && gGable) gGable.face([M(A1, yE, C1), M(A1, yE, C0), M(A1, yR, Cm)], undefined, insW);
  // thin fascia along the eaves
  return { ridgeA: RA, ridgeB: RB };
}
// Mono-pitch roof slab. lowSide: '-x' | '+x' | '-z' | '+z'. Adds the wall
// infill above yLow (end trapezoids + high wall) to gWall.
function roofMono(gRoof, gEdge, gWall, x0, x1, z0, z1, yLow, yHigh, lowSide, o = 0.3, thick = 0.3, exposed = null) {
  const axis = lowSide[1]; // slope runs along this axis
  const lowAtMin = lowSide[0] === '-';
  const span = axis === 'x' ? x1 - x0 : z1 - z0;
  const k = (yHigh - yLow) / span;
  const hAt = (x, z) => { // roof height at a point (unclamped)
    const s = axis === 'x' ? x - x0 : z - z0;
    return lowAtMin ? yLow + s * k : yHigh - s * k;
  };
  const [oX0, oX1, oZ0, oZ1] = Array.isArray(o) ? o : [o, o, o, o]; // overhang per side, or one for all
  // on a side with no overhang the slab stops 1 cm inside the wall line, so its faces never end on a wall's face
  const sh = (v) => (exposed && v < 0.01 ? 0.01 : 0);
  const X0 = x0 - oX0 + sh(oX0), X1 = x1 + oX1 - sh(oX1), Z0 = z0 - oZ0 + sh(oZ0), Z1 = z1 + oZ1 - sh(oZ1);
  const pts = [V3(X0, 0, Z1), V3(X1, 0, Z1), V3(X1, 0, Z0), V3(X0, 0, Z0)];
  for (const p of pts) p.y = hAt(p.x, p.z);
  const ctr = V3((x0 + x1) / 2, (yLow + yHigh) / 2 - 3, (z0 + z1) / 2);
  gRoof.face(pts, undefined, ctr, axis === 'x' ? [0, 0, 1] : null);     // the seams run up the slope
  // slab edges + soffit
  const low = pts.map((p) => p.clone().setY(p.y - thick));
  // edge faces only where they can be seen (not run into a taller block: exposed(x, z, y) tests a point just
  // outside the edge); an edge flush with the wall below stands 2 cm proud of it, capped, so the two never share a plane
  const oS = [oZ1, oX1, oZ0, oX0], outD = [V3(0, 0, 1), V3(1, 0, 0), V3(0, 0, -1), V3(-1, 0, 0)];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4], D = outD[i], off = exposed && oS[i] < 0.01 ? 0.03 : 0;
    const n = Math.max(1, Math.round(a.distanceTo(b) / 0.1)), ok = [];
    for (let k = 0; k < n; k++) { const m = a.clone().lerp(b, (k + 0.5) / n); ok.push(!exposed || exposed(m.x + D.x * 0.25, m.z + D.z * 0.25, m.y)); }
    for (let k = 0; k < n;) {
      if (!ok[k]) { k++; continue; }
      let e = k; while (e < n && ok[e]) e++;
      const A0 = a.clone().lerp(b, k / n), B0 = a.clone().lerp(b, e / n);
      const A = A0.clone().addScaledVector(D, off), B = B0.clone().addScaledVector(D, off);
      gEdge.face([A, B, B.clone().setY(B.y - thick), A.clone().setY(A.y - thick)], undefined, V3(ctr.x, (A.y + B.y) / 2 - thick / 2, ctr.z));
      if (off) gEdge.face([A0, B0, B, A], undefined, A0.clone().add(B0).multiplyScalar(0.5).setY((A0.y + B0.y) / 2 - 1));
      k = e;
    }
  }
  gEdge.face(low.slice().reverse(), undefined, V3(ctr.x, ctr.y + 10, ctr.z));
  // wall infill between yLow and the underside of the roof
  if (gWall) {
    const corners = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    const mid = V3((x0 + x1) / 2, yLow + 0.1, (z0 + z1) / 2);
    for (let i = 0; i < 4; i++) {
      const [ax, az] = corners[i], [bx, bz] = corners[(i + 1) % 4];
      const ha = hAt(ax, az) - thick, hb = hAt(bx, bz) - thick;
      if (ha <= yLow + 0.01 && hb <= yLow + 0.01) continue;
      const f = [V3(ax, yLow, az), V3(bx, yLow, bz)];
      if (hb > yLow + 0.01) f.push(V3(bx, hb, bz));
      if (ha > yLow + 0.01) f.push(V3(ax, ha, az));
      gWall.face(f, undefined, mid);
    }
  }
  return hAt;
}
// Parapet / fascia band around a rectangle (for flat roofs)
function parapet(g, x0, x1, z0, z1, y0, y1, t = 0.3) {
  g.box(x0, x1, y0, y1, z1 - t, z1);
  g.box(x0, x1, y0, y1, z0, z0 + t);
  g.box(x0, x0 + t, y0, y1, z0 + t, z1 - t);
  g.box(x1 - t, x1, y0, y1, z0 + t, z1 - t);
}
// Flat roof: membrane top + coping band
function flatRoof(part, x0, x1, z0, z1, y, key = 'flatRoof', coping = 0.35) {
  part.g(key).box(x0 + 0.05, x1 - 0.05, y - 0.05, y + 0.02, z0 + 0.05, z1 - 0.05, undefined, { sides: false });
  parapet(part.g('fascia'), x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.05, y - 0.15, y + coping);
}

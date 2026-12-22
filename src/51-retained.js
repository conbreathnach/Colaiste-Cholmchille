// ---------------------------------------------------------------------------
// The buildings that are kept: the 1955 school house (granite, slated) with its north corridor, west wing and visitor
// toilets, and the two-storey special needs wing. After the survey (0110, 0111, 0141) and the "proposed works"
// drawings (2400-2402). The openings come from trace/ext_old.py; wall planes and roof outlines are read from BLD, so
// the plan can be re-traced without touching this file. The sizes measured are listed in docs/log/ext1955.md.
// ---------------------------------------------------------------------------
// wall coordinates: a = along the wall, o = metres out from its face, y = up
function wallAxes(dir, plane) {
  const ns = dir === 'N' || dir === 'S', s = dir === 'N' || dir === 'W' ? 1 : -1;
  return {
    ns, s, dir, plane, p: (a, o, y) => (ns ? V3(a, y, plane + s * o) : V3(plane + s * o, y, a)),
    box(gb, a0, a1, y0, y1, o0, o1, opt) {
      const p0 = plane + s * o0, p1 = plane + s * o1;
      if (ns) gb.box(a0, a1, y0, y1, Math.min(p0, p1), Math.max(p0, p1), undefined, opt);
      else gb.box(Math.min(p0, p1), Math.max(p0, p1), y0, y1, a0, a1, undefined, opt && { top: opt.top, bottom: opt.bottom, nz: opt.nx, pz: opt.px, nx: opt.nz, px: opt.pz });
    },
    // a closed outline [[o, y], ...] carried along the wall, with its two ends
    sweep(gb, a0, a1, prof, ends = true) {
      const co = prof.reduce((t, q) => t + q[0], 0) / prof.length, cy = prof.reduce((t, q) => t + q[1], 0) / prof.length, ins = this.p((a0 + a1) / 2, co, cy);
      prof.forEach((q, i) => { const r = prof[(i + 1) % prof.length]; gb.face([this.p(a0, q[0], q[1]), this.p(a1, q[0], q[1]), this.p(a1, r[0], r[1]), this.p(a0, r[0], r[1])], undefined, ins); });
      if (ends) for (const a of [a0, a1]) gb.face(prof.map((q) => this.p(a, q[0], q[1])), undefined, ins);
    },
  };
}
// a round (or square, seg 4) bar between two points in any direction
function tube(gb, A, B, r, seg = 8) {
  const d = B.clone().sub(A).normalize(), u = (Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).cross(d).normalize(), v = d.clone().cross(u);
  const ring = (P) => Array.from({ length: seg }, (_, i) => { const t = ((i + 0.5) / seg) * Math.PI * 2; return P.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r); });
  const a = ring(A), b = ring(B), m = A.clone().add(B).multiplyScalar(0.5);
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg; gb.face([a[i], a[j], b[j], b[i]], undefined, m); }
  gb.face(a, undefined, m); gb.face(b, undefined, m);
}

// ---- what is where
const RETAINED = (() => {
  const old = LVL.G.foot.filter((f) => f[5] === 'old55');
  const wing = old.reduce((a, b) => (b[3] > a[3] ? b : a)), main = old.reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a));
  return {
    wing, main, eave: 4.36, ridge: 7.6, over: 0.2, verge: 0.1,         // slates: height at the wall face, ridge, overhangs
    gableW: main[1] + 0.6,                                              // stone gable at the west end, standing on the flat roof
    wallTop: main[4],
  };
})();
// the stone walls lean: vertical at the top, 0.15 to 0.2 m further out at the ground. [height where the lean starts, m per m]
function batter(x, z) {
  const R = RETAINED, on = (f) => x > f[0] - 0.3 && x < f[1] + 0.3 && z > f[2] - 0.3 && z < f[3] + 0.3;
  return on(R.wing) || (on(R.main) && z < 0) ? [R.wallTop, 0.04] : [2.85, 0.085];
}
const lean = (b, y) => Math.max(0, b[0] - Math.max(y, 0)) * b[1];
const isStone = (f) => BLD.mats[f[5]] === 'ext:stone';
// one piece of outside stone wall (replaces the flat face of buildWalls)
function stoneFace(P, L, dir, line, a0, a1, y0, y1) {
  const F = wallAxes(dir, line), ns = F.ns, m = (a0 + a1) / 2, B = batter(ns ? m : line, ns ? line : m);
  if (y0 > B[0] - 0.01) { addFace(P.g('x:stone'), dir, line, a0, a1, y0, y1); return; }
  const end = (a, sg) => { // what happens at this end: the wall goes on, turns an outer corner, or stops against something
    if (L.faces.some((f) => f[0] === dir && Math.abs(f[1] - line) < 0.01 && Math.abs((sg < 0 ? f[3] : f[2]) - a) < 0.01 && isStone(f))) return 0;
    const q = ns ? (sg < 0 ? 'E' : 'W') : (sg < 0 ? 'S' : 'N');
    return L.faces.some((f) => f[0] === q && isStone(f) && Math.abs(f[1] - a) < 0.01 && (F.s > 0 ? Math.abs(f[3] - line) : Math.abs(f[2] - line)) < 0.01) ? 1 : -1;
  };
  const e0 = end(a0, -1), e1 = end(a1, 1), t = Math.min(y1, B[0]);
  const o0 = lean(B, y0), o1 = lean(B, t), g = P.g('x:stone'), ins = F.p(m, -1, (y0 + t) / 2);
  const A = (y) => a0 - (e0 > 0 ? lean(B, y) : 0), Z = (y) => a1 + (e1 > 0 ? lean(B, y) : 0);
  const piece = (gb, ya, yb) => { if (yb > ya + 0.01) gb.face([F.p(A(ya), lean(B, ya), ya), F.p(Z(ya), lean(B, ya), ya), F.p(Z(yb), lean(B, yb), yb), F.p(A(yb), lean(B, yb), yb)], undefined, ins); };
  const yp = dir === 'W' && line > 80 ? 0.5 : -9;      // the west faces stand on a smooth base course
  piece(P.g('x:plinth'), Math.max(y0, 0), Math.min(t, yp)); piece(g, Math.max(y0, 0, yp), t); if (y0 < 0) piece(g, y0, 0);
  if (y1 > t + 0.01) addFace(g, dir, line, a0, a1, t, y1);
  for (const [a, e] of [[a0, e0], [a1, e1]]) if (e < 0) g.face([F.p(a, 0, y0), F.p(a, o0, y0), F.p(a, o1, t), F.p(a, 0, t)], undefined, F.p(m, 0, (y0 + t) / 2));
}
// stone returns of an opening, from the leaning wall face in to the frame, and the stone over it
function stoneReveal(P, F, B, a0, a1, y0, y1, set, bottom) {
  const g = P.g('x:dress'), e = 0.006, m = F.p((a0 + a1) / 2, -set / 2, (y0 + y1) / 2);
  for (const [a, sg] of [[a0, 1], [a1, -1]]) {
    const f = [F.p(a + sg * e, -set, y0), F.p(a + sg * e, lean(B, y0), y0), F.p(a + sg * e, lean(B, y1), y1), F.p(a + sg * e, -set, y1)];
    g.face(f, undefined, F.p(a - sg, -set / 2, (y0 + y1) / 2));
  }
  g.face([F.p(a0, -set, y1 - e), F.p(a1, -set, y1 - e), F.p(a1, lean(B, y1), y1 - e), F.p(a0, lean(B, y1), y1 - e)], undefined, m.clone().setY(y1 + 1));
  if (bottom) g.face([F.p(a0, -set, y0 + e), F.p(a1, -set, y0 + e), F.p(a1, lean(B, y0), y0 + e), F.p(a0, lean(B, y0), y0 + e)], undefined, m.clone().setY(y0 - 1));
}

// ---- sash windows and doors
// one light: frame, two sashes one behind the other, glazing bars. rows = panes above and below the meeting rail
function sashLight(P, F, b0, b1, y0, y1, set, cols, up, low, hb = 0.011) {
  const w = P.g('frameWhite'), gl = P.g('winGlass'), ft = 0.045, V = { top: false }, H = { bottom: true, px: false, nx: false };
  F.box(w, b0, b0 + ft, y0, y1, -set - 0.12, -set, V); F.box(w, b1 - ft, b1, y0, y1, -set - 0.12, -set, V);
  F.box(w, b0 + ft, b1 - ft, y1 - ft, y1, -set - 0.12, -set, H); F.box(w, b0 + ft, b1 - ft, y0, y0 + 0.055, -set - 0.13, -set + 0.015, H);
  const x0 = b0 + ft, x1 = b1 - ft, ya = y0 + 0.055, yb = y1 - ft, ym = low ? ya + (yb - ya) * (low / (up + low)) : ya;
  const sash = (s0, s1, o, rows, botRail) => {
    const st = 0.04;
    F.box(w, x0, x0 + st, s0, s1, o - 0.04, o, V); F.box(w, x1 - st, x1, s0, s1, o - 0.04, o, V);
    F.box(w, x0 + st, x1 - st, s1 - st, s1, o - 0.04, o, H); F.box(w, x0 + st, x1 - st, s0, s0 + botRail, o - 0.04, o, H);
    const g0 = x0 + st, g1 = x1 - st, h0 = s0 + botRail, h1 = s1 - st;
    gl.face([F.p(g0, o - 0.02, h0), F.p(g1, o - 0.02, h0), F.p(g1, o - 0.02, h1), F.p(g0, o - 0.02, h1)], undefined, F.p((g0 + g1) / 2, -9, (h0 + h1) / 2));
    for (let i = 1; i < cols; i++) { const c = g0 + (g1 - g0) * i / cols; F.box(w, c - hb, c + hb, h0, h1, o - 0.034, o - 0.006, V); }
    for (let j = 1; j < rows; j++) { const c = h0 + (h1 - h0) * j / rows; F.box(w, g0, g1, c - 0.011, c + 0.011, o - 0.032, o - 0.008, H); }
  };
  if (low) { sash(ym - 0.02, yb, -set - 0.02, up, 0.04); sash(ya, ym + 0.02, -set - 0.065, low, 0.07); } else sash(ya, yb, -set - 0.04, up, 0.045);
}
const SASH = { sash32: [3, 2, 2], sash33: [3, 3, 3], clere: [2, 1, 0], fan33: [3, 3, 0] };
const setBack = (depth) => clamp(depth - 0.3, 0.12, 0.42);        // the frames stand near the room side of the thick walls
function retainedWindow(L, W) {
  const F = wallAxes(W.dir, W.plane), mid = (W.a0 + W.a1) / 2, P = spart(L.id, F.ns ? mid : W.plane, F.ns ? W.plane : mid);
  const clere = W.pat === 'clere', B = clere ? [0, 0] : batter(F.ns ? mid : W.plane, F.ns ? W.plane : mid), set = clere ? 0.16 : setBack(W.depth);
  const [cols, up, low] = SASH[W.pat], d = P.g('x:dress');
  stoneReveal(P, F, B, W.a0, W.a1, W.sill, W.head, set);
  for (const [b0, b1] of W.lights) sashLight(P, F, b0, b1, W.sill + 0.04, W.head, set, cols, up, low, clere ? 0.028 : undefined);
  for (let i = 0; i + 1 < W.lights.length; i++) { // dressed mullions, plastered on the room side
    const a = W.lights[i][1], b = W.lights[i + 1][0];
    F.box(d, a, b, W.sill, W.head, -set - 0.12, -0.1 + lean(B, W.head), { top: false });
    F.box(P.g('x:reveal'), a - 0.01, b + 0.01, W.sill, W.head, -set - 0.16, -set - 0.121, { top: false });
  }
  // stone sill: weathered top, drip nose, built into the wall at both ends
  const so = lean(B, W.sill) + (clere ? 0.03 : 0.05), sh = clere ? 0.05 : W.pat === 'sash33' ? 0.11 : 0.08, ex = clere ? 0.05 : 0.09;
  F.sweep(d, W.a0 - ex, W.a1 + ex, [[so, W.sill - sh], [so, W.sill - 0.012], [0, W.sill + 0.008], [0, W.sill - sh]]);
  F.sweep(d, W.a0, W.a1, [[0.001, W.sill - 0.02], [0.001, W.sill + 0.008], [-set, W.sill + 0.045], [-set, W.sill - 0.02]], false);
  // window board inside
  F.box(P.g('frameWhite'), W.a0 + 0.002, W.a1 - 0.002, W.sill + 0.002, W.sill + 0.046, -W.depth - 0.03, -set - 0.12, { bottom: true });
  // plastered head on the room side
  P.g('x:reveal').face([F.p(W.a0, -W.depth, W.head - 0.006), F.p(W.a1, -W.depth, W.head - 0.006), F.p(W.a1, -set - 0.11, W.head - 0.006), F.p(W.a0, -set - 0.11, W.head - 0.006)], undefined, F.p(mid, -set, W.head + 1));
}
// colours and glazing of the outside doors: [frame material, leaf colour, glazed share of the leaf]
const DOOR_LOOK = { white: ['frameWhite', '#eef0ec', 0.8], sash: ['frameWhite', '#eef0ec', 0.8], plant: ['frameWhite', '#5b6467', 0], porch: ['frame', '#3a3330', 0.8] };
const doorSet = (d) => (!d.look ? 0.12 : d.look === 'sash' ? setBack(d.thick) + 0.06 : Math.min(0.3, d.thick * 0.45)); // leaf behind the wall face
function retainedDoors() { // stone returns, thresholds and the lights over the doors
  for (const L of BLD.levels) for (const d of L.doors) {
    if (!d.look || d.look.startsWith('sen')) continue;
    const ax = d.ax === 'x', dir = ax ? (d.out > 0 ? 'N' : 'S') : (d.out > 0 ? 'W' : 'E'), [x0, x1, z0, z1] = d.box;
    const F = wallAxes(dir, ax ? (d.out > 0 ? z1 : z0) : (d.out > 0 ? x1 : x0)), [a0, a1] = ax ? [x0, x1] : [z0, z1], m = (a0 + a1) / 2;
    const P = spart(L.id, ax ? m : F.plane, ax ? F.plane : m), B = batter(ax ? m : F.plane, ax ? F.plane : m), set = doorSet(d) - 0.06, top = d.top || d.head;
    stoneReveal(P, F, B, a0, a1, d.base - 0.6, top, set);
    // threshold: a stone step the full thickness of the reveal
    F.box(P.g('x:dress'), a0, a1, d.base - 0.6, d.base - 0.004, -set - 0.12, lean(B, d.base) + 0.02);
    if (d.top) { // lights carried on over the door: a transom, then sashes in line with the windows beside it
      const [n, pat] = d.over, [cols, up] = SASH[pat], w = P.g('frameWhite'), mu = 0.12, lw = (a1 - a0 - (n - 1) * mu) / n;
      F.box(w, a0, a1, d.head, d.head + 0.09, -set - 0.12, -set, { bottom: true });
      for (let k = 0; k < n; k++) sashLight(P, F, a0 + k * (lw + mu), a0 + k * (lw + mu) + lw, d.head + 0.09, d.top, set, cols, up, 0);
      for (let k = 1; k < n; k++) F.box(w, a0 + k * (lw + mu) - mu, a0 + k * (lw + mu), d.head + 0.09, d.top, -set - 0.12, -set, { top: false });
    }
  }
}

// ---- flat roofs: a slab edge that oversails the wall, on a smooth ring beam; no parapet
function retainedFlatEdge(L, dir, line, a0, a1, tp) {
  const F = wallAxes(dir, line), m = (a0 + a1) / 2, at = (a, o) => (F.ns ? [a, line + F.s * o] : [line + F.s * o, a]);
  if (!existingAt(L.id, ...at(m, -0.1)) || L.id !== 'G' || (F.ns ? line : m) < -8.9) return false;
  const thin = tp > 3.5, P = spart(L.id, ...at(m, -0.1)), over = thin ? 0.14 : 0.26, y0 = tp - (thin ? 0.13 : 0.28); // the west wing has a thinner edge and no ring beam
  const covered = (x, z, y) => L.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y);
  // an outer corner carries the edge round it; against a wall that rises past the roof it stops
  const e0 = covered(...at(a0 - 0.1, -0.1), tp - 0.1) || covered(...at(a0 - 0.1, 0.1), tp - 0.1) ? 0 : over, e1 = covered(...at(a1 + 0.1, -0.1), tp - 0.1) || covered(...at(a1 + 0.1, 0.1), tp - 0.1) ? 0 : over;
  F.box(P.g('fascia'), a0 - e0, a1 + e1, y0, tp + 0.03, 0.02, over, { bottom: true });
  F.box(P.g('x:cap'), a0 - e0, a1 + e1, tp + 0.03, tp + 0.055, -0.1, over + 0.015, { bottom: true });       // felt and drip
  if (!thin) F.box(P.g('x:dress'), a0, a1, y0 - 0.24, y0, -0.02, 0.012, { top: false, bottom: true });      // ring beam
  return true;
}

// a strip of felt under the joints between the pieces of one flat roof, so no light shows between them
function retainedSeams(L) {
  const rs = L.roofs.filter(([, x0, x1, z0, z1]) => existingAt(L.id, (x0 + x1) / 2, (z0 + z1) / 2));
  for (const a of rs) for (const b of rs) {
    if (a === b || Math.abs(a[0] - b[0]) > 0.01) continue;
    const y = a[0] + 0.018, x0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), z0 = Math.max(a[3], b[3]), z1 = Math.min(a[4], b[4]);
    const g = spart(L.id, (a[1] + a[2]) / 2, (a[3] + a[4]) / 2, 'Roof').g('flatRoof');
    if (Math.abs(a[2] - b[1]) < 0.01 && z1 > z0 + 0.05) g.box(a[2] - 0.05, a[2] + 0.05, y - 0.01, y, z0, z1, undefined, { sides: false });
    if (Math.abs(a[4] - b[3]) < 0.01 && x1 > x0 + 0.05) g.box(x0, x1, y - 0.01, y, a[4] - 0.05, a[4] + 0.05, undefined, { sides: false });
  }
}
// ceiling over a door in the kept buildings (the light over a corridor door stops there)
function retainedCeiling(L, x, z) {
  if (!existingAt(L.id, x, z)) return 99;
  return Math.min(99, ...L.ceils.filter((c) => c.rect && x > c.rect[0] - 0.1 && x < c.rect[1] + 0.1 && z > c.rect[2] - 0.1 && z < c.rect[3] + 0.1).map((c) => c.y));
}

// ---- slated roof of the school house: two ranges at one pitch, hipped at the south-east, stone gables north and west
function retainedSlates(P) {
  const R = RETAINED, [wx0, wx1, , wz1] = R.wing, [, , mz0, mz1] = R.main, o = R.over, yR = R.ridge, xr = (wx0 + wx1) / 2, zr = (mz0 + mz1) / 2;
  const fall = (yR - R.eave) / ((mz1 - mz0) / 2), ye = R.eave - o * fall, g = P.g('slate');
  const xE = wx0 - o, xV = wx1 + o, xW = R.gableW + R.verge, zS = mz0 - o, zN = wz1 + R.verge, zM = mz1 + o, low = V3((wx0 + 75) / 2, 0, zr);
  g.face([V3(xE, ye, zS), V3(xW, ye, zS), V3(xW, yR, zr), V3(xr, yR, zr)], undefined, low);     // south
  g.face([V3(xV, ye, zM), V3(xW, ye, zM), V3(xW, yR, zr), V3(xr, yR, zr)], undefined, low);     // north, main range
  g.face([V3(xE, ye, zS), V3(xr, yR, zr), V3(xr, yR, zN), V3(xE, ye, zN)], undefined, V3(xr, 0, 0));   // east
  g.face([V3(xr, yR, zr), V3(xV, ye, zM), V3(xV, ye, zN), V3(xr, yR, zN)], undefined, V3(xr, 0, 0));   // west slope of the cross wing
  // stone gables, from the top of the wall (or the flat roof) up to the underside of the slates
  const s = P.g('x:stone'), t = R.wallTop, u = 0.03;
  s.face([V3(wx0, t, wz1), V3(wx1, t, wz1), V3(wx1, R.eave - u, wz1), V3(xr, yR - u, wz1), V3(wx0, R.eave - u, wz1)], undefined, V3(xr, 5, 0));
  const flat = 3.4;
  s.face([V3(R.gableW, flat, mz0), V3(R.gableW, flat, mz1), V3(R.gableW, R.eave - u, mz1), V3(R.gableW, yR - u, zr), V3(R.gableW, R.eave - u, mz0)], undefined, V3(60, 5, zr));
  // above the flat roofs the plan has no wall of its own where a corridor passes underneath: close the outline down to the roof
  for (const [dir, line, a0, a1] of [['N', mz1, wx1, R.gableW], ['S', mz0, R.main[1] - 4, R.gableW], ['W', wx1, mz1, wz1]]) {
    const ns = dir !== 'W', has = (a) => LVL.G.faces.some((f) => f[0] === dir && Math.abs(f[1] - line) < 0.03 && isStone(f) && f[2] <= a && f[3] >= a && f[4].some((q) => q[1] > t - 0.1))
      || LVL.G.windows.some((w) => w.dir === dir && Math.abs(w.plane - line) < 0.03 && w.head > t - 0.3 && w.a0 <= a && w.a1 >= a);
    let from = null; const n = Math.round((a1 - a0) / 0.05);
    for (let k = 0; k <= n; k++) {
      const gap = k < n && !has(a0 + (k + 0.5) * 0.05);
      if (gap && from === null) from = a0 + k * 0.05;
      if (gap || from === null) continue;
      const to = a0 + k * 0.05, c = R.main[0] + 28.6, w0 = c - 0.49, w1 = c + 0.49;
      if (dir === 'N' && from < w0 && to > w1) { // the last window of the clerestory looks into the roof space over the porch
        addFace(s, dir, line, from, w0, flat, t); addFace(s, dir, line, w1, to, flat, t); addFace(s, dir, line, w0, w1, flat, 3.47); addFace(s, dir, line, w0, w1, 4.12, t);
        retainedWindow(LVL.G, { dir, plane: line, a0: w0, a1: w1, sill: 3.47, head: 4.12, depth: 0.45, pat: 'clere', lights: [[w0, w1]] });
        addFace(P.g('x:cap'), dir, line - 0.45, w0, w1, 3.4, 4.17);
      } else addFace(s, dir, line, from, to, flat, t);
      from = null;
    }
    const F = wallAxes(dir, line); F.box(P.g('x:cap'), a0, a1, t, R.eave, -0.05, -0.01, { top: false });
  }
  P.g('x:cap').box(wx0, R.gableW, t - 0.03, t - 0.01, mz0, mz1);                                         // attic floor: nothing shows through the eaves
  P.g('x:cap').box(wx0, wx1, t - 0.03, t - 0.01, mz1, wz1);
}
// stone stacks on the ridge: concrete cap, clay pot, lead apron at the slates. [x, width along the ridge, width across it]
const STACKS = [[47.75, 0.8, 0.8], [64.84, 0.82, 1.27]];
function retainedStacks(P) {
  const R = RETAINED, zr = (R.main[2] + R.main[3]) / 2, fall = (R.ridge - R.eave) / ((R.main[3] - R.main[2]) / 2);
  for (const [x, w, d] of STACKS) {
    const yb = R.ridge - (d / 2) * fall, hx = w / 2, hz = d / 2;
    P.g('x:stone').box(x - hx, x + hx, yb - 0.25, 8.2, zr - hz, zr + hz, undefined, { top: false });
    P.g('x:dress').box(x - hx - 0.09, x + hx + 0.09, 8.2, 8.31, zr - hz - 0.09, zr + hz + 0.09, undefined, { bottom: true });
    P.g('x:clay').cyl(x, zr, 0.14, 8.3, 8.58, 12); P.g('x:cap').cyl(x, zr, 0.11, 8.56, 8.585, 12);
    for (const s of [-1, 1]) { // lead: an apron down the slope and stepped flashing up both sides
      const y0 = yb + 0.012, a = [V3(x - hx - 0.12, y0, zr + s * hz), V3(x + hx + 0.12, y0, zr + s * hz), V3(x + hx + 0.12, y0 - 0.16 * fall, zr + s * (hz + 0.16)), V3(x - hx - 0.12, y0 - 0.16 * fall, zr + s * (hz + 0.16))];
      P.g('x:lead').face(a, undefined, V3(x, 0, zr));
      P.g('x:lead').face([V3(x - hx, y0 - 0.02, zr + s * (hz + 0.008)), V3(x + hx, y0 - 0.02, zr + s * (hz + 0.008)), V3(x + hx, y0 + 0.14, zr + s * (hz + 0.008)), V3(x - hx, y0 + 0.14, zr + s * (hz + 0.008))], undefined, V3(x, y0, zr));
      const n = Math.max(2, Math.round(d / 2 / 0.2));
      for (const q of [-1, 1]) for (let k = 0; k < n; k++) {
        const za = (hz * k) / n, zb = (hz * (k + 1)) / n, top = R.ridge - zb * fall + 0.17, xx = x + q * (hx + 0.008);
        P.g('x:lead').face([V3(xx, R.ridge - za * fall - 0.02, zr + s * za), V3(xx, R.ridge - zb * fall - 0.02, zr + s * zb), V3(xx, top, zr + s * zb), V3(xx, top, zr + s * za)], undefined, V3(x, top, zr));
      }
    }
  }
}
// eaves: dark painted board and soffit, and a half-round cast iron gutter on it
function retainedEaves(P) {
  const R = RETAINED, [wx0, wx1, , wz1] = R.wing, [, , mz0, mz1] = R.main, o = R.over, ye = R.eave - o * (R.ridge - R.eave) / ((mz1 - mz0) / 2), xW = R.gableW + R.verge, g = P.g('fascia');
  for (const [dir, line, a0, a1] of [['N', mz1, wx1, xW], ['S', mz0, wx0 - o, xW], ['E', wx0, mz0 - o, wz1 + R.verge], ['W', wx1, mz1 + o, wz1 + R.verge]]) {
    const F = wallAxes(dir, line);
    F.box(g, a0, a1, ye - 0.035, ye - 0.015, 0, o - 0.02, { bottom: true });                  // soffit
    F.box(g, a0, a1, ye - 0.15, ye - 0.012, o - 0.02, o, { bottom: true });                   // board
    const r = 0.058, c = [o + r + 0.004, ye - 0.035], half = Array.from({ length: 7 }, (_, i) => { const t = Math.PI * (1 + i / 6); return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; });
    F.sweep(g, a0 - 0.02, a1 + 0.02, half);
  }
}
// what the furnishing code needs to know: a window group seen from several rooms counts once in each of them
function windowParts(W) {
  if (!W.segs) return [W];
  return W.segs.map(([room, a0, a1]) => ({ ...W, room, a0, a1, lights: W.lights.filter(([b0, b1]) => b0 > a0 - 0.12 && b1 < a1 + 0.12) }));
}
function retainedMaterials() {
  TEX.dress = texRender(33);
  MAT['x:dress'] = sectionShade(mkMat({ color: 0x8d8577, map: TEX.dress, roughness: 0.95 }));
  MAT['x:clay'] = mkMat({ color: 0xa0674a, roughness: 0.9 }); MAT['x:lead'] = mkMat({ color: 0x7d8489, roughness: 0.75, side: THREE.DoubleSide });
  UVS['x:dress'] = 2;
}
// lamps over the outside doors: on the plain band over the corridor and toilet doors, on the stone above the plant door
function retainedDoorLight(door, fx, fz) {
  const d = door.d; if (!d.look) return null;
  const y = (d.top || d.head) + 0.14; if (y > RETAINED.wallTop - 0.3) return [0, null, 0];   // a light under the eaves: no room for a lamp
  const o = doorSet(d) + 0.012 + lean(batter(door.center.x, door.center.z), y);
  return [door.center.x + fx * o, y, door.center.z + fz * o];
}
// glazed outside doors: white (or dark) stiles and rails round real glass, instanced like the plain leaves
function glazedLeaves() {
  const doors = SCHOOL.doors.filter((d) => d.framed); let n = 0; for (const d of doors) for (const lf of d.leaves) lf.fi = n++;
  if (!n) return;
  const g = new GB(1), V = { bottom: true };
  g.box(0, 0.105, 0, 1, -0.5, 0.5, 1, V); g.box(0.895, 1, 0, 1, -0.5, 0.5, 1, V); g.box(0.105, 0.895, 0, 0.11, -0.5, 0.5, 1, V); g.box(0.105, 0.895, 0.952, 1, -0.5, 0.5, 1, V);
  const im = DOOR_IM.frame = new THREE.InstancedMesh(g.geometry(), MAT.doorLeaf, n), col = new THREE.Color();
  im.name = 'Doors_frame'; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.receiveShadow = true;
  for (const d of doors) for (const lf of d.leaves) im.setColorAt(lf.fi, col.set(d.color));
  G.existing.add(im);
}
// is there a window behind this spot on a room's wall? u = along the wall, half = half the width of the thing hung there
function overWindow(x, z, u, half, y) {
  return BLD.levels.some((L) => L.windows.some((W) => {
    const ns = W.dir === 'N' || W.dir === 'S'; if (ns !== Math.abs(u.x) > 0.7 || W.head < y - 0.4 || W.sill > y + 0.15) return false;
    const a = ns ? x : z, o = Math.abs((ns ? z : x) - W.plane); return o < (W.depth || 0.4) + 0.3 && a > W.a0 - half && a < W.a1 + half;
  }));
}

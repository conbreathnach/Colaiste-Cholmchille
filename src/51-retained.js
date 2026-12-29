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
      const n = inPieces(Math.abs(a1 - a0), Math.min(...prof.map((q, i) => { const r = prof[(i + 1) % prof.length]; return Math.hypot(r[0] - q[0], r[1] - q[1]); })));
      prof.forEach((q, i) => { const r = prof[(i + 1) % prof.length]; for (let k = 0; k < n; k++) { const s = a0 + ((a1 - a0) * k) / n, t = a0 + ((a1 - a0) * (k + 1)) / n; gb.face([this.p(s, q[0], q[1]), this.p(t, q[0], q[1]), this.p(t, r[0], r[1]), this.p(s, r[0], r[1])], undefined, ins); } });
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
  const lobby = x > R.main[1] - 0.1 && z < R.main[2] - 0.02;       // the low wall between the main range and the link leans like the rest of the west wing
  return on(R.wing) || (on(R.main) && z < 0 && !lobby) ? [R.wallTop, 0.04] : [2.85, 0.085];
}
const lean = (b, y) => Math.max(0, b[0] - Math.max(y, 0)) * b[1];
const isStone = (f) => BLD.mats[f[5]] === 'ext:stone';
// the ninth window of the clerestory: the plan has only a stump of wall there, so retainedSlates() draws that piece
const NINTH = [RETAINED.main[0] + 28.11, RETAINED.main[0] + 29.09];
const byNinth = (dir, line, a0, a1, y1) => dir === 'N' && Math.abs(line - RETAINED.main[3]) < 0.1 && a0 < NINTH[1] && a1 > NINTH[0] && y1 > RETAINED.wallTop - 0.1;
// one piece of outside stone wall (replaces the flat face of buildWalls)
function stoneFace(P, L, dir, line, a0, a1, y0, y1) {
  const F = wallAxes(dir, line), ns = F.ns, m = (a0 + a1) / 2, B = batter(ns ? m : line, ns ? line : m);
  if (y0 > 3.3 && byNinth(dir, line, a0, a1, y1)) return;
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
  const yp = (dir === 'W' && line > 80) || (dir === 'N' && line > 6 && a0 > 76.9) ? 0.5 : -9;      // the west faces stand on a smooth base course, which turns the corner of the toilets and runs to the steps
  piece(P.g('x:plinth'), Math.max(y0, 0), Math.min(t, yp)); piece(g, Math.max(y0, 0, yp), t); if (y0 < 0) piece(yp > 0 ? P.g('x:plinth') : g, y0, 0);
  if (y1 > t + 0.01) addFace(g, dir, line, a0, a1, t, y1);
  const side = [[0, y0], [o0, y0]]; if (y0 < 0 && t > 0) side.push([lean(B, 0), 0]); if (o1 > 0.001) side.push([o1, t]); side.push([0, t]);       // the open end follows the bend at the ground
  for (const [a, e] of [[a0, e0], [a1, e1]]) if (e < 0) g.face(side.map(([o, y]) => F.p(a, o, y)), undefined, F.p(m, 0, (y0 + t) / 2));
}
// stone returns of an opening, from the leaning wall face in to the frame, and the stone over it
function stoneReveal(P, F, B, a0, a1, y0, y1, set, bottom) {
  const g = P.g('x:dressDark'), e = 0.006, m = F.p((a0 + a1) / 2, -set / 2, (y0 + y1) / 2);
  for (const [a, sg] of [[a0, 1], [a1, -1]]) {
    const f = [F.p(a + sg * e, -set, y0), F.p(a + sg * e, lean(B, y0), y0), F.p(a + sg * e, lean(B, y1), y1), F.p(a + sg * e, -set, y1)];
    g.face(f, undefined, F.p(a - sg, -set / 2, (y0 + y1) / 2));
    const o0 = lean(B, y0), o1 = lean(B, y1), b = a + sg * e; // the edge of the dressed stone, flush with the wall: without it the lit room shows as a hairline
    g.face([F.p(a, o0, y0), F.p(b, o0, y0), F.p(b, o1, y1), F.p(a, o1, y1)], undefined, F.p(a, -1, (y0 + y1) / 2));
  }
  g.face([F.p(a0, -set, y1), F.p(a1, -set, y1), F.p(a1, lean(B, y1), y1), F.p(a0, lean(B, y1), y1)], undefined, m.clone().setY(y1 + 1));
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
const SASH = { sash32: [3, 2, 2], sash33: [3, 3, 3], sash42: [4, 2, 2], clere: [2, 1, 0], fan33: [3, 3, 0] };
const setBack = (depth) => clamp(depth - 0.3, 0.12, 0.42);        // the frames stand near the room side of the thick walls
function retainedWindow(L, W) {
  const F = wallAxes(W.dir, W.plane), mid = (W.a0 + W.a1) / 2, P = spart(L.id, F.ns ? mid : W.plane, F.ns ? W.plane : mid);
  if (W.pat.startsWith('sen:')) { casementWindow(P, F, W); return; }
  const clere = W.pat === 'clere', B = clere ? [0, 0] : batter(F.ns ? mid : W.plane, F.ns ? W.plane : mid), set = clere ? 0.16 : setBack(W.depth);
  const [cols, up, low] = SASH[W.pat], d = P.g('x:dressDark');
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
  plasterHead(P, F, W.a0, W.a1, W.head, set + 0.11, W.depth);
}
// plastered soffit of an opening on the room side, from the frame in to the face of the room
function plasterHead(P, F, a0, a1, y, o0, o1) {
  P.g('x:reveal').face([F.p(a0, -o1, y), F.p(a1, -o1, y), F.p(a1, -o0, y), F.p(a0, -o0, y)], undefined, F.p((a0 + a1) / 2, -o0, y + 1));     // flush with the wall face: gen.py leaves these openings out
}
// colours and glazing of the outside doors: [frame material, leaf colour, glazed share of the leaf]
const DOOR_LOOK = { sen: ['frameWhite', '#eef0ec', 0.8], senplant: ['frame', '#33383b', 0], white: ['frameWhite', '#eef0ec', 0.8], sash: ['frameWhite', '#eef0ec', 0.8], plant: ['frameWhite', '#5b6467', 0], porch: ['frame', '#3a3330', 0.8] };
const doorSet = (d) => d.set || (!d.look || d.look.startsWith('sen') ? 0.12 : d.look === 'sash' ? setBack(d.thick) + 0.06 : Math.min(0.3, d.thick * 0.45)); // leaf behind the wall face
function retainedDoors() { // stone returns, thresholds and the lights over the doors
  for (const L of BLD.levels) for (const d of L.doors) {
    if (!d.look) continue;
    if (d.look.startsWith('sen')) { senDoor(L, d); continue; }
    const ax = d.ax === 'x', dir = ax ? (d.out > 0 ? 'N' : 'S') : (d.out > 0 ? 'W' : 'E'), [x0, x1, z0, z1] = d.box;
    const F = wallAxes(dir, ax ? (d.out > 0 ? z1 : z0) : (d.out > 0 ? x1 : x0)), [a0, a1] = ax ? [x0, x1] : [z0, z1], m = (a0 + a1) / 2;
    const P = spart(L.id, ax ? m : F.plane, ax ? F.plane : m), B = batter(ax ? m : F.plane, ax ? F.plane : m), set = doorSet(d) - 0.06, top = d.top || d.head;
    stoneReveal(P, F, B, a0, a1, d.base - 0.6, top, set);
    plasterHead(P, F, a0, a1, top, set + 0.11, d.thick);
    // threshold: a stone step the full thickness of the reveal
    F.box(P.g('x:dress'), a0, a1, d.base - 0.6, d.base - 0.004, -set - 0.12, lean(B, d.base) + 0.02);
    if (d.side) doorPanels(P, F, d, a0, a1, set, top, P.g(DOOR_LOOK[d.look][0]));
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
  if (!existingAt(L.id, ...at(m, -0.1)) || L.id !== 'G' || (F.ns ? line : m) < -11.7) return false;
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
// the wall pieces of two floors end at different heights along an inner corner, and a hairline there would let the dark inside
// show: a bead of the same render, 1 to 2 cm wide, closes the corner
function cornerBeads() {
  const N = { N: 1, S: -1, W: 1, E: -1 }, fs = [];
  for (const L of BLD.levels) if (L.id === 'G' || L.id === 'E') for (const f of L.faces) if (BLD.mats[f[5]] === 'ext:sen') fs.push(f);
  for (const f of fs) if (f[0] === 'N' || f[0] === 'S') for (const g of fs) if (g[0] === 'W' || g[0] === 'E') {
    const nf = N[f[0]], ng = N[g[0]];
    if (Math.abs((ng > 0 ? f[2] : f[3]) - g[1]) > 0.01 || Math.abs((nf > 0 ? g[2] : g[3]) - f[1]) > 0.01) continue;
    for (const [p0, p1] of f[4]) for (const [q0, q1] of g[4]) {
      const y0 = Math.max(p0, q0, 0), y1 = Math.min(p1, q1), x = g[1] + ng * 0.005, z = f[1] + nf * 0.005, tx = ng * 0.012, tz = -nf * 0.012;
      if (y1 > y0 + 0.05) spart('G', g[1], f[1]).g('x:sen').face([V3(x - tx, y0, z - tz), V3(x + tx, y0, z + tz), V3(x + tx, y1, z + tz), V3(x - tx, y1, z - tz)], undefined, V3(x - ng, y0, z - nf));
    }
  }
}
// ceiling over a door (the light over a corridor door stops there)
function retainedCeiling(L, x, z) {
  return Math.min(99, ...L.ceils.filter((c) => c.rect && x > c.rect[0] - 0.1 && x < c.rect[1] + 0.1 && z > c.rect[2] - 0.1 && z < c.rect[3] + 0.1).map((c) => ceilAt(c, z)));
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
    const ns = dir !== 'W', has = (a) => LVL.G.faces.some((f) => f[0] === dir && !byNinth(f[0], f[1], f[2], f[3], t) && Math.abs(f[1] - line) < 0.03 && isStone(f) && f[2] <= a && f[3] >= a && f[4].some((q) => q[1] > t - 0.1))
      || LVL.G.windows.some((w) => w.dir === dir && Math.abs(w.plane - line) < 0.03 && w.head > t - 0.3 && w.a0 <= a && w.a1 >= a);
    let from = null; const n = Math.round((a1 - a0) / 0.05);
    for (let k = 0; k <= n; k++) {
      const gap = k < n && !has(a0 + (k + 0.5) * 0.05);
      if (gap && from === null) from = a0 + k * 0.05;
      if (gap || from === null) continue;
      const to = a0 + k * 0.05, [w0, w1] = NINTH;
      if (dir === 'N' && from < w0 && to > w1) { // the last window of the clerestory looks into the roof space over the porch
        addFace(s, dir, line, from, w0, flat, t); addFace(s, dir, line, w1, to, flat, t); addFace(s, dir, line, w0, w1, flat, 3.47); addFace(s, dir, line, w0, w1, 4.12, t);
        retainedWindow(LVL.G, { dir, plane: line, a0: w0, a1: w1, sill: 3.47, head: 4.12, depth: 0.45, pat: 'clere', lights: [[w0, w1]] });
        addFace(P.g('x:cap'), dir, line - 0.45, w0, w1, 3.4, 4.17);
      } else addFace(s, dir, line, from, to, flat, t);
      from = null;
    }
    const F = wallAxes(dir, line); F.box(P.g('x:cap'), a0, a1, t, R.eave, -0.05, -0.01, { top: false });
  }
  // attic floor over the ceilings, which lie higher than the outer walls: nothing shows through the eaves. It keeps clear of the slates
  const at = Math.max(t, ...LVL.G.ceils.filter((c) => c.room.startsWith('ER') && c.y > t).map((c) => c.y)) + 0.03, i = 0.3;
  P.g('x:cap').box(wx0 + i, R.gableW - 0.05, at, at + 0.02, mz0 + i, mz1 - i); P.g('x:cap').box(wx0 + i, wx1 - i, at, at + 0.02, mz1 - i, wz1 - 0.05);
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
  for (const [dir, line, a0, a1] of [['N', mz1, wx1, xW], ['S', mz0, wx0 - o, 38.83], ['S', mz0, 45.32, xW], ['E', wx0, mz0 - o, wz1 + R.verge], ['W', wx1, mz1 + o, wz1 + R.verge]]) {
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
// squared granite as on the photograph of the west wing: stones 0.25 to 0.6 m long in courses of 0.15 to 0.28 m, some split
// into two thin ones; mauve grey to brown, narrow joints that read as a shadow line. The picture covers 4 x 4 m
function texGranite() {
  const W = 1024, M = W / 4, R = mulberry32(47), [c, x] = mkCanvas(W, W);
  const pal = ['#877b74', '#7f746d', '#90847d', '#786d68', '#998d84', '#837368', '#8a7d78', '#7c716b', '#978c84', '#82777a', '#8b766a', '#79736f'];
  x.fillStyle = '#7d756b'; x.fillRect(0, 0, W, W); speckle(x, W, W, 9000, ['rgba(60,54,46,0.25)', 'rgba(235,226,208,0.18)'], 1, 2, 0.9, R);
  const stone = (x0, y0, w, h) => {
    const g = 1.5 + R() * 1.1, j = () => (R() - 0.5) * 2.6, q = [[x0 + g + j(), y0 + g + j()], [x0 + w - g + j(), y0 + g + j()], [x0 + w - g + j(), y0 + h - g + j()], [x0 + g + j(), y0 + h - g + j()]];
    const col = pal[Math.floor(R() * pal.length)], k = 0.93 + R() * 0.14, blots = Array.from({ length: 4 }, () => [R(), R(), 5 + R() * 18, R() < 0.5 ? '44,36,32' : '255,244,232']);
    for (const dx of x0 + w > W ? [0, -W] : [0]) {
      const path = (o) => { x.beginPath(); q.forEach(([a, b], i) => { const [a2, b2] = q[(i + 1) % 4], t = 0.1, u = 0.9, p = [a + (a2 - a) * t + dx, b + (b2 - b) * t + o], r = [a + (a2 - a) * u + dx, b + (b2 - b) * u + o]; if (i) x.lineTo(...p); else x.moveTo(...p); x.lineTo(...r); const [a3, b3] = q[(i + 2) % 4]; x.quadraticCurveTo(a2 + dx, b2 + o, a2 + (a3 - a2) * t + dx, b2 + (b3 - b2) * t + o); }); x.closePath(); };
      x.fillStyle = 'rgba(30,25,21,0.6)'; path(1.8); x.fill();                 // shadow in the joint under the stone
      x.fillStyle = hex(col, k); path(0); x.fill(); x.save(); path(0); x.clip();
      for (const [u, v, r, f] of blots) { const a = x0 + dx + u * w, b = y0 + v * h, gr = x.createRadialGradient(a, b, 0, a, b, r * 1.6); gr.addColorStop(0, `rgba(${f},0.17)`); gr.addColorStop(1, `rgba(${f},0)`); x.fillStyle = gr; x.fillRect(a - r * 1.6, b - r * 1.6, r * 3.2, r * 3.2); }
      x.strokeStyle = 'rgba(255,250,240,0.17)'; x.lineWidth = 2.4; path(1.3); x.stroke(); x.strokeStyle = 'rgba(20,15,12,0.22)'; x.lineWidth = 2.4; path(-1.3); x.stroke(); x.restore();
    }
  };
  const rows = []; for (let t = 0; t < W;) { const h = (0.15 + R() * 0.13) * M; rows.push(h); t += h; }
  const f = W / rows.reduce((a, b) => a + b, 0); let y = 0;
  for (const h0 of rows) {
    const h = h0 * f, ws = []; for (let t = 0; t < W;) { const w = (0.24 + R() * 0.24 + R() * R() * 0.16) * M; ws.push(w); t += w; }
    const g = W / ws.reduce((a, b) => a + b, 0); let xx = R() * 120;
    for (const w0 of ws) { const w = w0 * g, at = xx % W; if (h > 0.22 * M && R() < 0.3) { const s = h * (0.4 + R() * 0.2); stone(at, y, w, s); stone(at, y + s, w, h - s); } else stone(at, y, w, h); xx += w; }
    y += h;
  }
  speckle(x, W, W, 30000, ['rgba(26,22,20,0.24)', 'rgba(255,255,255,0.16)', 'rgba(150,104,84,0.2)'], 1, 1.6, 0.9, R);
  return toTex(c);
}
function retainedMaterials() {
  TEX.granite = texGranite(); MAT['x:stone'] = sectionShade(mkMat({ color: 0xffffff, map: TEX.granite, roughness: 0.95 })); UVS['x:stone'] = 4;
  TEX.dress = texRender(33);
  MAT['x:dress'] = sectionShade(mkMat({ color: 0x8d8577, map: TEX.dress, roughness: 0.95 }));
  MAT['x:clay'] = mkMat({ color: 0xa0674a, roughness: 0.9 }); MAT['x:lead'] = mkMat({ color: 0x7d8489, roughness: 0.75, side: THREE.DoubleSide });
  UVS['x:dress'] = 2; MAT['x:dressDark'] = sectionShade(mkMat({ color: 0x6b6a67, map: TEX.dress, roughness: 0.9 })); UVS['x:dressDark'] = 2;   // surrounds, mullions and sills are painted dark grey (photograph of the west wing)
  // special needs wing: dark painted base, brown fibre cement boards, grey panel at the floor edge
  MAT['x:plinthDark'] = sectionShade(mkMat({ color: 0x46433f, map: TEX.dress, roughness: 0.95 })); UVS['x:plinthDark'] = 2;
  MAT['x:fibre'] = sectionShade(mkMat({ color: 0x886854, map: TEX.dress, roughness: 0.85 })); UVS['x:fibre'] = 1.2;
  MAT['x:spandrel'] = mkMat({ color: 0x8b9298, roughness: 0.8 }); MAT['x:sheet'] = mkMat({ color: 0xc6c8cc, roughness: 0.8 });       // dark and light grey panels
  MAT['x:nosing'] = mkMat({ color: 0x9a6a48, roughness: 0.9 }); MAT['x:corduroy'] = mkMat({ color: 0xc6af82, roughness: 0.95 });   // step edges and warning ribs of the staff entrance
  MAT.ridgeTile = mkMat({ color: 0x4d4a49, roughness: 0.85 });
}
// lamps over the outside doors: on the plain band over the corridor and toilet doors, on the stone above the plant door
function retainedDoorLight(door, fx, fz) {
  const d = door.d; if (!d.look) return null;
  const f = fx > 0 && door.center.x > 84 && door.center.z > -26 ? 0.17 : 0.12;      // on the boards over the classroom doors, on the plain wall elsewhere; over the plant room door close to its frame (elevation 3)
  if (d.look.startsWith('sen')) return door.L === 'E' ? [0, null, 0] : [door.center.x + fx * f, (d.top || d.head) + (d.look === 'senplant' ? 0.1 : d.top ? 0.5 : 0.36), door.center.z + fz * f, [1, 0.72, 1.5]];     // 0.36 by 0.115, as drawn over the courtyard doors
  const y = (d.top || d.head) + 0.14; if (y > RETAINED.wallTop - 0.3) return [0, null, 0];   // a light under the eaves: no room for a lamp
  const o = doorSet(d) + 0.012 + lean(batter(door.center.x, door.center.z), y);
  return [door.center.x + fx * o, y, door.center.z + fz * o];
}
// glazed outside doors: white (or dark) stiles and rails round real glass, instanced like the plain leaves
function glazedLeaves() {
  if (!SCHOOL.doors.some((d) => d.framed)) return;
  const g = new GB(1), V = { bottom: true };
  g.box(0, 0.105, 0, 1, -0.5, 0.5, 1, V); g.box(0.895, 1, 0, 1, -0.5, 0.5, 1, V); g.box(0.105, 0.895, 0, 0.11, -0.5, 0.5, 1, V); g.box(0.105, 0.895, 0.952, 1, -0.5, 0.5, 1, V);
  const geo = g.geometry(), col = new THREE.Color();
  for (const [old, grp] of [[true, G.existing], [false, G.newBuild]]) {
    const list = SCHOOL.doors.filter((d) => d.framed && !!d.d.look === old).flatMap((d) => d.leaves.map((lf) => [d, lf])); if (!list.length) continue;
    const im = new THREE.InstancedMesh(geo, MAT.doorLeaf, list.length);
    im.name = 'Doors_frame'; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.receiveShadow = true;
    list.forEach(([d, lf], i) => { lf.fm = im; lf.fi = i; im.setColorAt(i, col.set(d.color)); });
    grp.add(im);
  }
}
// is there a window behind this spot on a room's wall? u = along the wall, half = half the width of the thing hung there
function overWindow(x, z, u, half, y) {
  return BLD.levels.some((L) => L.windows.some((W) => {
    const ns = W.dir === 'N' || W.dir === 'S'; if (ns !== Math.abs(u.x) > 0.7 || W.head < y - 0.4 || W.sill > y + 0.15) return false;
    const a = ns ? x : z, o = Math.abs((ns ? z : x) - W.plane); return o < (W.depth || 0.4) + 0.3 && a > W.a0 - half && a < W.a1 + half;
  }));
}

// ---------------------------------------------------------------- special needs wing
// lights of the casement windows: [transom as a share of the height (0 = none), top pane opens, bottom pane opens]
const CASE = { a: [0.39, 1, 1], b: [0.39, 0, 1], c: [0.63, 1, 1], d: [0.42, 0, 1], e: [0.42, 0, 0], f: [0.51, 1, 0], g: [0.51, 0, 1], h: [0, 1], k: [0.45, 0, 1], p: [0.54, 1, 0], q: [0.6, 1, 0] };
function casementWindow(P, F, W) {
  const w = P.g('frameWhite'), gl = P.g('winGlass'), set = 0.1, d = 0.07, ft = 0.05, V = { top: false }, H = { bottom: true, px: false, nx: false };
  const { a0, a1, sill, head } = W, y0 = sill + 0.015, y1 = head, code = W.pat.slice(4), mu = 0.032;
  F.box(w, a0, a0 + ft, y0, y1, -set - d, -set, V); F.box(w, a1 - ft, a1, y0, y1, -set - d, -set, V);
  F.box(w, a0 + ft, a1 - ft, y1 - ft, y1, -set - d, -set, H); F.box(w, a0 + ft, a1 - ft, y0, y0 + ft, -set - d, -set, H);
  W.lights.forEach(([b0, b1], i) => {
    const [t, top, bot] = CASE[code[i]], x0 = i ? b0 + mu : a0 + ft, x1 = i + 1 < W.lights.length ? b1 - mu : a1 - ft;
    if (i) F.box(w, b0 - mu, b0 + mu, y0 + ft, y1 - ft, -set - d, -set + 0.002, V);
    const yt = t ? sill + (head - sill) * t : 0;
    if (t) F.box(w, x0, x1, yt - 0.03, yt + 0.03, -set - d, -set, H);
    for (const [q0, q1, opens] of t ? [[y0 + ft, yt - 0.03, bot], [yt + 0.03, y1 - ft, top]] : [[y0 + ft, y1 - ft, top]]) {
      const e = opens ? 0.042 : 0, o = -set + (opens ? 0.016 : -0.03);
      if (opens) { // the sash of a top-hung pane, a little proud of the frame
        F.box(w, x0 - 0.008, x0 + e, q0 - 0.008, q1 + 0.008, -set - 0.05, o); F.box(w, x1 - e, x1 + 0.008, q0 - 0.008, q1 + 0.008, -set - 0.05, o);
        F.box(w, x0 + e, x1 - e, q0 - 0.008, q0 + e, -set - 0.05, o, H); F.box(w, x0 + e, x1 - e, q1 - e, q1 + 0.008, -set - 0.05, o, H);
      }
      gl.face([F.p(x0 + e, -set - 0.035, q0 + e), F.p(x1 - e, -set - 0.035, q0 + e), F.p(x1 - e, -set - 0.035, q1 - e), F.p(x0 + e, -set - 0.035, q1 - e)], undefined, F.p((x0 + x1) / 2, -9, (q0 + q1) / 2));
    }
  });
  if (code !== 'q') { // the upper part of the tall window stands on the panel
    F.sweep(P.g('x:sill'), a0 - 0.04, a1 + 0.04, [[0.05, sill - 0.05], [0.05, sill - 0.012], [0, sill - 0.002], [0, sill - 0.05]]);
    F.box(P.g('x:sill'), a0 + 0.002, a1 - 0.002, sill - 0.03, sill + 0.016, -set - 0.02, 0.001);
  }
  F.box(w, a0 + 0.002, a1 - 0.002, sill + 0.002, sill + 0.03, -W.depth - 0.02, -set - d, { bottom: true });   // window board
  plasterHead(P, F, a0, a1, head, set + d, W.depth); if (code !== 'p') plasterHead(P, F, a0, a1, head, 0, set);
}
// glazed panels beside and over the leaves, threshold
function doorPanels(P, F, d, a0, a1, set, top, w) { // glazed panels beside the leaves
  const gl = P.g('winGlass'), H = { bottom: true, px: false, nx: false }, o = -set - 0.06;
  for (const [b0, b1] of [[a0, a0 + d.side[0]], [a1 - d.side[1], a1]]) {
    if (b1 - b0 < 0.1) continue;
    const h = d.head - d.base, ys = [d.base + 0.05, top - 0.03, ...(d.rail === 2 ? [0.235, 0.465] : [0.42]).map((q) => d.base + h * q)]; if (top > d.head + 0.1) ys.push(d.head - 0.025);
    F.box(w, b0, b0 + 0.05, d.base, top, -set - 0.12, -set, { top: false }); F.box(w, b1 - 0.05, b1, d.base, top, -set - 0.12, -set, { top: false });
    for (const y of ys) F.box(w, b0 + 0.05, b1 - 0.05, y - 0.05, y + 0.03, -set - 0.12, -set, H);
    if (d.rail === 2) F.box(w, b0 + 0.05, b1 - 0.05, d.base + 0.08, d.base + h * 0.235 - 0.05, -set - 0.1, -set - 0.02);     // solid at the foot
    gl.face([F.p(b0 + 0.05, o, d.base + 0.05), F.p(b1 - 0.05, o, d.base + 0.05), F.p(b1 - 0.05, o, top - 0.05), F.p(b0 + 0.05, o, top - 0.05)], undefined, F.p((b0 + b1) / 2, -9, (d.base + top) / 2));
  }
}
function senDoor(L, d) {
  const ax = d.ax === 'x', dir = ax ? (d.out > 0 ? 'N' : 'S') : (d.out > 0 ? 'W' : 'E'), [x0, x1, z0, z1] = d.box;
  const F = wallAxes(dir, ax ? (d.out > 0 ? z1 : z0) : (d.out > 0 ? x1 : x0)), [a0, a1] = ax ? [x0, x1] : [z0, z1], m = (a0 + a1) / 2;
  const P = spart(L.id, ax ? m : F.plane, ax ? F.plane : m), w = P.g('frameWhite'), gl = P.g('winGlass'), set = doorSet(d) - 0.06, thick = ax ? z1 - z0 : x1 - x0;
  F.box(P.g('x:sill'), a0, a1, d.base - 0.35, d.base - 0.004, -Math.min(thick, 0.45), 0.02);
  const pane = (b0, b1, h0, h1) => gl.face([F.p(b0, -set - 0.06, h0), F.p(b1, -set - 0.06, h0), F.p(b1, -set - 0.06, h1), F.p(b0, -set - 0.06, h1)], undefined, F.p((b0 + b1) / 2, -9, (h0 + h1) / 2));
  const V = { top: false }, H = { bottom: true, px: false, nx: false }, top = d.top || d.head;
  plasterHead(P, F, a0, a1, top, set + 0.11, thick); plasterHead(P, F, a0, a1, top, 0, set);
  if (d.side) doorPanels(P, F, d, a0, a1, set, top, w);
  if (d.top) {
    const b0 = a0 + (d.side ? d.side[0] : 0), b1 = a1 - (d.side ? d.side[1] : 0), c = (b0 + b1) / 2;
    F.box(w, b0, b1, d.head, d.head + 0.03, -set - 0.12, -set, H); F.box(w, b0, b1, d.top - 0.05, d.top, -set - 0.12, -set, H);
    if (d.over[0] > 1) F.box(w, c - 0.03, c + 0.03, d.head + 0.03, d.top - 0.05, -set - 0.12, -set, V);
    pane(b0, b1, d.head + 0.03, d.top - 0.05);
  }
}
const LEAF_RAIL = new THREE.Matrix4().makeScale(0.79, 0.055, 1).setPosition(0.105, 0.4, 0), _dm3 = new THREE.Matrix4();
const LEAF_MID = new THREE.Matrix4().makeScale(0.79, 0.055, 1.36).setPosition(0.105, 0.433, 0), LEAF_KICK = new THREE.Matrix4().makeScale(0.79, 0.14, 1.36).setPosition(0.105, 0.105, 0);   // court doors: middle rail, solid panel at the foot
// towards the courtyard the wall is painted down to the ground (2402 and 2102, against the dark base on the other sides): only the line of the base shows, [out, height]
const plainFoot = (x, z) => x < 76 && z > -36.3, FOOT_BEAD = [[0, 0.07], [0.014, 0.056], [0, 0.032]];
function courtFoot() {
  for (const f of LVL.G.faces) {
    const ns = f[0] === 'N' || f[0] === 'S', m = (f[2] + f[3]) / 2, x = ns ? m : f[1], z = ns ? f[1] : m;
    if (BLD.mats[f[5]] !== 'ext:sen' || !plainFoot(x, z) || !f[4].some((q) => q[0] < 0 && q[1] > 0.1)) continue;
    const F = wallAxes(f[0], f[1]), g = spart('G', x, z).g('x:sen'), [a, b, c] = FOOT_BEAD, back = F.p(m, -1, b[1]);
    for (const [p, q] of [[a, b], [b, c]]) g.face([F.p(f[2], ...p), F.p(f[3], ...p), F.p(f[3], ...q), F.p(f[2], ...q)], undefined, back);
  }
  // the step before the first courtyard door, as wide as its frame (ground floor plan and 2402)
  spart('G', 74.4, -24.1).g('concrete').box(74.24, 74.61, -0.3, -0.006, -25.53, -22.77); SCHOOL.surfaces.push({ x0: 74.24, x1: 74.62, z0: -25.53, z1: -22.77, y: -0.006, kind: 'landing' });
}
// the stair tower ends in a coping slab 0.17 high that stands 0.08 out on both sides (survey 0141 and 2402, elevation 1), top at 34.09 m
const TOWER_COPE = { h: 0.26, t: 0.17, o: 0.08, e: 0, mat: 'x:cope' }, onTower = (x, z) => x > 68.5 && x < 74.7 && z > -33.9 && z < -30.3;
// height of the dark painted base on the other sides of the wing
const senPlinth = (dir, x, z) => (z < -11.3 && x > 74.9 && dir !== 'E' && !(dir === 'W' && x < 80) ? (dir === 'S' && z < -45 ? 0.62 : 0.74) : dir === 'S' && z < -45 ? 0.62 : 0.3);
// fibre cement boards with open joints on a dark ground; a plain grey panel at the floor edge between two windows
function fibrePanel(L, p) {
  const F = wallAxes(p.dir, p.plane), mid = (p.a0 + p.a1) / 2, P = spart(L.id, F.ns ? mid : p.plane, F.ns ? p.plane : mid), H = { bottom: true };
  if (p.mat !== 'fibre') { // light grey, in the frame that runs through both floors: no wall stands in front of it (inPanelBay)
    const w = P.g('frameWhite'), ft = 0.05, y1 = p.y1 + 0.016, V = { top: false };
    F.box(w, p.a0, p.a0 + ft, p.y0, y1, -0.17, -0.1, V); F.box(w, p.a1 - ft, p.a1, p.y0, y1, -0.17, -0.1, V); F.box(P.g('x:sheet'), p.a0 + ft, p.a1 - ft, p.y0, y1, -0.16, -0.125, V);
    for (const [a, s] of [[p.a0, -1], [p.a1, 1]]) P.g('x:reveal').face([F.p(a, 0, p.y0), F.p(a, -0.17, p.y0), F.p(a, -0.17, p.y1), F.p(a, 0, p.y1)], undefined, F.p(a + s, -0.1, p.y0));
    return;
  }
  const n = Math.max(1, Math.round((p.a1 - p.a0) / 0.32)), w = (p.a1 - p.a0) / n, g = P.g('x:fibre');
  F.box(P.g('fascia'), p.a0 + 0.004, p.a1 - 0.004, p.y0 + 0.004, p.y1 - 0.004, 0, 0.014);
  for (let k = 0; k < n; k++) F.box(g, p.a0 + k * w + (k ? 0.004 : 0), p.a0 + (k + 1) * w - (k + 1 < n ? 0.004 : 0), p.y0, p.y1, 0.014, 0.034, H);
}

const inPanelBay = (dir, line, a0, a1, y0, y1) => LVL.G.panels.some((p) => p.mat === 'spandrel' && p.dir === dir && Math.abs(p.plane - line) < 0.01 && a0 > p.a0 - 0.03 && a1 < p.a1 + 0.03 && y0 > p.y0 - 0.03 && y1 < p.y1 + 0.03);
// is there a building part standing at (x, z) that rises past y? `not` leaves out the roof's own footprints
const standsAt = (x, z, y, not) => BLD.levels.some((L) => L.y < y && L.foot.some((f) => !(not && not.includes(f)) && x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y));
// one line of eaves: boxed soffit and board, half-round gutter; it stops at whatever rises past it
function eavesRun(P, own, dir, line, a0, a1, over, yE, deep, endA = true, endB = true) {
  const F = wallAxes(dir, line), n = Math.max(1, Math.round((a1 - a0) / 0.05)), w = P.g('frameWhite'), g = P.g('fascia'), segs = []; let from = null;
  for (let k = 0; k <= n; k++) {
    const a = a0 + (a1 - a0) * (k + 0.5) / n, q = F.p(a, over * 0.6, 0), open = k < n && !standsAt(q.x, q.z, yE - deep * 0.5, own);
    if (open && from === null) from = a0 + (a1 - a0) * k / n;
    if (!open && from !== null) { segs.push([from, a0 + (a1 - a0) * k / n]); from = null; }
  }
  for (const [b0, b1] of segs) {
    if (b1 - b0 < 0.12) continue;
    F.box(w, b0, b1, yE - deep, yE - deep + 0.02, 0, over - 0.022, { bottom: true });
    F.box(w, b0, b1, yE - deep - 0.012, yE - 0.012, over - 0.022, over, { bottom: true });
    const r = 0.06, c = [over + r + 0.003, yE - 0.045], half = Array.from({ length: 7 }, (_, i) => { const t = Math.PI * (1 + i / 6); return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; });
    F.sweep(g, b0 - (endA && b0 < a0 + 0.02 ? 0.03 : 0), b1 + (endB && b1 > a1 - 0.02 ? 0.03 : 0), half);
  }
  return segs;
}
// a rainwater pipe from a gutter down the wall: outlet, swan neck, brackets, shoe
function rainPipe(P, F, a, yTop, yBot, over, r = 0.036, B = [0, 0]) {
  const g = P.g('fascia'), o = (y) => 0.02 + r + lean(B, y), y1 = yTop - (over > 0 ? 0.42 : 0), y2 = yBot + 0.1;
  if (over > 0) { tube(g, F.p(a, over, yTop + 0.02), F.p(a, over, yTop - 0.12), r); tube(g, F.p(a, over, yTop - 0.11), F.p(a, o(y1), y1), r); }
  if (B[1] && B[0] < y1 && B[0] > y2) { tube(g, F.p(a, o(y1), y1 + 0.02), F.p(a, o(B[0]), B[0]), r); tube(g, F.p(a, o(B[0]), B[0] + 0.01), F.p(a, o(y2), y2), r); } else tube(g, F.p(a, o(y1), y1 + 0.02), F.p(a, o(y2), y2), r);
  tube(g, F.p(a, o(y2), yBot + 0.12), F.p(a, o(y2) + 0.1, yBot + 0.03), r);
  for (let y = y1 - 0.15; y > yBot + 0.3; y -= 1.8) F.box(g, a - r - 0.022, a + r + 0.022, y - 0.02, y + 0.02, lean(B, y) - 0.01, o(y) + r * 0.7, { bottom: true });
}

// tiled roof: a north-south range hipped at its north end, meeting a cross range with a gable at each end; one ridge height
function senRoof(L, P) {
  const own = L.foot.filter((f) => f[5] === 'sen'), S = own.reduce((a, b) => (b[2] < a[2] ? b : a)), body = own.filter((f) => f !== S), N = [0, 1, 2, 3].map((k) => Math[k % 2 ? 'max' : 'min'](...body.map((f) => f[k])));     // N = the long body: its west wall steps back under the eaves
  const o = 0.35, yE = 5.5, yR = 7.9, t = S[4], tile = P.g('tile'), wall = P.g('x:sen'), flash = P.g('x:lead');
  const zr = (S[2] + S[3]) / 2, xr = (N[0] + N[1]) / 2, xa = N[0] - o, xb = N[1] + o, zs = S[2] - o, zn = S[3] + o, zN = N[3] + o, zh = zN - (xr - xa);
  const inner = standsAt(S[0] - 0.4, S[2] + 1, yE, own), xv0 = S[0] - (inner ? 0 : o), low = V3(xr, 0, (zs + zN) / 2);
  const kS = (yR - yE) / (zr - zs), kN = (yR - yE) / (xr - xa);
  const J = [xr, zr], hS = ([, z]) => yR - Math.abs(z - zr) * kS, hN = ([x]) => yR - Math.abs(x - xr) * kN, hH = ([, z]) => yR - (z - zh) * (yR - yE) / (zN - zh);
  const up = (poly, h, gb = tile) => { if (poly.length > 2) gb.face(poly.map((q) => V3(q[0], h(q), q[1])), undefined, low); };
  // the west gable stands back from the long west wall, so does its verge xc; the long eaves run on past the valley to zE
  const xc = S[1] + o, zv = zr + ((xc - xr) * kN) / kS, zE = zn - 0.45, zc = zh + ((xc - xr) * (zN - zh)) / (xb - xr);
  up([[xv0, zs], [xc, zs], [xc, zr], [xv0, zr]], hS);
  up([[xc, zr], J, [xc, zv]], hS); up([[xv0, zr], J, [xa, zn], [xv0, zn]], hS);
  up([J, [xc, zv], [xc, zc], [xr, zh]], hN); up([[xc, zE], [xb, zE], [xb, zN], [xc, zc]], hN); up([[xa, zN], [xb, zN], [xr, zh]], hH);
  // the courtyard slope stops behind the stair tower and the links that rise past the eaves
  const east = [J, [xa, zn], [xa, zN], [xr, zh]], cuts = [];
  for (const M of BLD.levels) for (const f of M.foot) if (!own.includes(f) && f[4] > yE && M.y < yE && f[1] > xa && f[1] < xr && f[3] > zn && f[2] < zN) cuts.push(f);
  cuts.sort((a, b) => a[2] - b[2]); let z = zn - 9;
  const strip = (z0, z1, x) => up(clipPoly(clipPoly(clipPoly(east, 0, -1, -z0), 0, 1, z1), -1, 0, -x), hN);
  for (const f of cuts) { const z0 = Math.max(z, f[2]); if (z0 > z) strip(z, z0, xa); if (f[3] > z0) { strip(z0, f[3], f[1]); z = f[3]; } }
  strip(z, zN + 1, xa);
  // gable ends and what closes the roof space
  for (const [x, vis] of [[S[1], true], [S[0], true]]) if (vis) wall.face([V3(x, t, S[2]), V3(x, t, S[3]), V3(x, hS([0, S[3]]) - 0.03, S[3]), V3(x, yR - 0.03, zr), V3(x, hS([0, S[2]]) - 0.03, S[2])], undefined, V3(xr, 6, zr));
  for (const x of [S[1] - 0.01, S[0] + 0.01]) wall.face([V3(x, t - 0.05, S[2] + 0.02), V3(x, t - 0.05, S[3] - 0.02), V3(x, t + 0.05, S[3] - 0.02), V3(x, t + 0.05, S[2] + 0.02)], undefined, V3(xr, 6, zr)); // behind the joint of wall and gable
  for (const f of own) P.g('x:cap').box(f[0] + 0.1, f[1] - 0.1, t - 0.04, t - 0.02, f[2] + 0.1, f[3] - 0.1);
  // eaves, gutters, bargeboards with a boxed foot
  const deep = 0.38, deepS = 0.46;     // down to the heads of the windows
  eavesRun(P, own, 'W', N[1], zE, zN, o, yE, deep, false); eavesRun(P, own, 'N', N[3], xa, xb, o, yE, deep); eavesRun(P, own, 'E', N[0], zn, zN, o, yE, deep, false);
  eavesRun(P, own, 'S', S[2], xv0, xc, o, yE, deepS); eavesRun(P, own, 'N', S[3], xv0, xa, o, yE, deep, true, false);
  for (const f of body) if (f[1] < N[1] - 0.05) wallAxes('W', N[1]).box(P.g('frameWhite'), zE, f[3], yE - deep, yE - deep + 0.02, f[1] - N[1] - 0.01, 0, { bottom: true });
  P.g('frameWhite').face([V3(S[1], yE - deep, zE), V3(xb, yE - deep, zE), V3(xb, yE - 0.01, zE), V3(S[1], hN([S[1]]) - 0.01, zE)], undefined, V3(xc, yE, zE + 1));     // end of the long eaves
  const w = P.g('frameWhite'), barge = (x, s) => { // s = side the gable looks to
    for (const [zf, q] of [[zs, -1], [zn, 1]]) {
      const p = (z, d, out) => V3(x + s * out, hS([0, z]) - d, z), A = [zf, zr], ins = V3(x + s * (o - 0.011), hS([0, (zf + zr) / 2]) - 0.12, (zf + zr) / 2);
      for (const [u0, u1, d0, d1] of [[o - 0.022, o - 0.022, 0.01, 0.25], [o, o, 0.01, 0.25]]) w.face([p(A[0], d0, u0), p(A[1], d0, u0), p(A[1], d1, u1), p(A[0], d1, u1)], undefined, ins);
      w.face([p(A[0], 0.25, o - 0.022), p(A[1], 0.25, o - 0.022), p(A[1], 0.25, o), p(A[0], 0.25, o)], undefined, ins);
      w.face([p(A[0], 0.2, 0), p(A[1], 0.2, 0), p(A[1], 0.2, o - 0.022), p(A[0], 0.2, o - 0.022)], undefined, ins.clone().setY(ins.y + 1));      // underside
      if (q > 0 && xb > x + s * o + 0.05) continue;
      const zw = q < 0 ? S[2] + 0.35 : S[3] - 0.35, yb = yE - (q < 0 ? deepS : deep) - 0.012, foot = [[zf, yb], [zw, yb], [zw, hS([0, zw]) - 0.2], [zf, yE - 0.012]], fi = V3(x + s * 0.17, yE - 0.1, (zf + zw) / 2), fx = (u) => ([z, y]) => V3(x + s * u, y, z);     // boxed foot
      w.face(foot.map(fx(o + 0.002)), undefined, fi); for (const k of [0, 1, 3]) { const [a, b] = [foot[k], foot[(k + 1) % 4]]; w.face([fx(0)(a), fx(0)(b), fx(o + 0.002)(b), fx(o + 0.002)(a)], undefined, fi); }
    }
  };
  barge(S[1], 1); if (!inner) barge(S[0], -1);
  if (inner) tileFlash(flash, S[0], zs, zn, zr, hS);
  // ridge, hips, valleys
  const cap = P.g('ridgeTile'), at = (q, h, d = 0) => V3(q[0], h(q) + d, q[1]);
  ridgeRun(cap, at([xv0, zr], hS), at([xc + 0.02, zr], hS)); ridgeRun(cap, at(J, hN), at([xr, zh], hN)); ridgeRun(cap, at([xr, zh], hN), at([xa, zN], hN)); ridgeRun(cap, at([xr, zh], hN), at([xb, zN], hN));
  for (const e of [[xa, zn], [xc, zv]]) {
    const d = V3(e[0] - J[0], 0, e[1] - J[1]).normalize(), n = V3(-d.z, 0, d.x), A = V3(J[0], 0, J[1]).addScaledVector(d, 0.12), B = V3(e[0], 0, e[1]);
    for (const s of [-1, 1]) { // each half lies on its own slope
      const onS = s * n.z < 0, q = [A.clone(), B.clone(), B.clone().addScaledVector(n, s * 0.15), A.clone().addScaledVector(n, s * 0.15)];
      for (const v of q) v.y = 0.013 + (onS ? yR - (v.z - zr) * kS : hN([v.x]));
      flash.face(q, undefined, low);
    }
  }
  // lead where the slates end over a lower flat roof (the link and the stair tower): an apron down to the felt and a strip up the slope
  for (const M of BLD.levels) for (const f of M.foot) {
    const y0 = f[4] + 0.03, y1 = yE + 0.014; if (own.includes(f) || M.y > yE || y0 > yE || y0 < yE - 0.5) continue;
    const run = (a, b, at, k) => { if (b < a + 0.05) return; flash.face([at(a, -0.008, y0), at(b, -0.008, y0), at(b, -0.008, y1), at(a, -0.008, y1)], undefined, at(a, 1, y0)); flash.face([at(a, -0.008, y1), at(b, -0.008, y1), at(b, 0.16, y1 + 0.16 * k), at(a, 0.16, y1 + 0.16 * k)], undefined, low); };
    if (f[2] < S[3] + 0.01 && f[3] > zn) run(Math.max(f[0], xv0), Math.min(f[1], xa), (q, d, y) => V3(q, y, zn - d), kS);
    if (f[0] < xa && f[1] > xa) run(Math.max(f[2], zn), Math.min(f[3], zN), (q, d, y) => V3(xa + d, y, q), kN);
  }
  // chimney of the boiler house: rendered, concrete cap, two flues
  const c0 = xr - 0.28, c1 = xr + 1.49, d0 = N[3] - 20.4, d1 = N[3] - 19.2, yb = hN([c1, 0]) - 0.2;
  P.g('x:sen').box(c0, c1, yb, 8.57, d0, d1, undefined, { top: false }); P.g('x:dress').box(c0 - 0.07, c1 + 0.07, 8.57, 8.68, d0 - 0.07, d1 + 0.07, undefined, { bottom: true });
  for (const x of [(c0 * 2 + c1) / 3, (c0 + c1 * 2) / 3]) P.g('fascia').box(x - 0.13, x + 0.13, 8.68, 8.7, (d0 + d1) / 2 - 0.13, (d0 + d1) / 2 + 0.13);
  for (const zz of [d0, d1]) { const s = zz === d0 ? -1 : 1; flash.face([V3(c0 - 0.1, hN([c0 - 0.1]) + 0.015, zz + s * 0.12), V3(xr, yR + 0.015, zz + s * 0.12), V3(xr, yR + 0.015, zz), V3(c0 - 0.1, hN([c0 - 0.1]) + 0.015, zz)], undefined, low); flash.face([V3(xr, yR + 0.015, zz + s * 0.12), V3(c1 + 0.12, hN([c1 + 0.12]) + 0.015, zz + s * 0.12), V3(c1 + 0.12, hN([c1 + 0.12]) + 0.015, zz), V3(xr, yR + 0.015, zz)], undefined, low); }
  flash.face([V3(c1, hN([c1]) + 0.015, d0), V3(c1 + 0.15, hN([c1 + 0.15]) + 0.015, d0), V3(c1 + 0.15, hN([c1 + 0.15]) + 0.015, d1), V3(c1, hN([c1]) + 0.015, d1)], undefined, low);
  // two square rooflights over the classrooms at the south end
  for (const x of [xr - 5.85, xr + 1.42]) skylight(P, x, S[2] + 8.13, 1.2, (q) => hS(q), kS);
  // rainwater pipes where the elevations show them
  const FW = wallAxes('W', N[1]), FE = wallAxes('E', N[0]), FN = wallAxes('N', N[3]), out = o + 0.06, on = 0.056, y0 = yE - 0.08, back = S[1] - N[1] + on;   // back = close to the wall where it stands back
  const down = (F, pts, y = groundByWall(F, pts[pts.length - 1][0])) => wallPipe(P, F, [[pts[0][0], out, y0], [pts[0][0], out, yE - deep - 0.05], ...pts.slice(1)], y);     // in front of the fascia, then under the soffit to the wall
  down(FW, [[-11.75], [-12.06, on, 4.7]]); down(FW, [[-25.6], [-25.9, on, 4.7]]);
  down(FW, [[-26.66], [-26.42, on, 4.7], [-26.42, on, 4.14], [-26.8, on, 3.66], [-26.84, back, 3.5]]);      // round the corner of the wall, clear of the window
  down(FW, [[-30.3], [-30.58, back, 4.7], [-30.58, back, 3.2], [-30.42, back, 2.98]]);
  down(FE, [[-26], [-25.71, on, 4.74]]); down(FN, [[N[0] + 0.13], [N[0] + 0.13, on, 4.7]]);        // the last one in the recess beside the link, down to its landing
  senStair(S[1], L.y); senBase(S); senMast(S[1]); P.g('metalLight').box(xb, xb + 0.14, 4.99, 5.6, -34.64, -34.38, undefined, { bottom: true });     // cable box on the fascia beside the mast
}
// a rainwater pipe along any line of points [along the wall, out from it, height], the last one repeated at the ground as a shoe
function wallPipe(P, F, pts, yBot, r = 0.036) {
  const g = P.g('fascia'), [a, o] = pts[pts.length - 1], q = [...pts, [a, o, yBot + 0.12]].map((p) => F.p(...p));
  for (let i = 0; i + 1 < q.length; i++) tube(g, q[i], q[i + 1].clone().addScaledVector(q[i + 1].clone().sub(q[i]).normalize(), i + 2 < q.length ? 0.012 : 0), r);
  tube(g, F.p(a, o, yBot + 0.13), F.p(a, o + 0.1, yBot + 0.03), r);
  const at = (b, y) => F.box(g, b - r - 0.022, b + r + 0.022, y - 0.02, y + 0.02, o - 0.066, o + r * 0.7, { bottom: true });
  for (let y = pts[pts.length - 1][2] - 0.15; y > yBot + 0.3; y -= 1.8) at(a, y);
}
// the dark base of the south front stands 0.24 m out from the wall and ends in a sill course under the windows (elevations 2 and 3)
function senBase(S) {
  const P = spart('G', (S[0] + S[1]) / 2, S[2]), z0 = S[2] - 0.24, F = wallAxes('S', S[2]);
  P.g('x:plinthDark').box(S[0], S[1], -1.7, 0.59, z0, S[2] + 0.01, undefined, { top: false });
  F.sweep(P.g('x:sill'), S[0], S[1] + 0.03, [[0.27, 0.575], [0.27, 0.625], [0, 0.665], [0, 0.575]]);
  COLLIDERS.push([S[0], S[1], z0, S[2]]);
}
// the mast at the north side of the stair's screen wall with its two dishes (elevations 2 and 3, also on 2100 and 2101)
function senMast(X) {
  const P = spart('E', X + 0.8, -34.3, 'Stair'), g = P.g('steel'), x = X + 0.79, z = -34.31;
  tube(g, V3(x, 3.33, z), V3(x, 6.45, z), 0.03, 10); for (const y of [3.55, 4.7]) P.g('fascia').box(x - 0.05, x + 0.05, y - 0.03, y + 0.03, -34.5, z + 0.035, undefined, { bottom: true });
  for (const [cx, y, cz, n, r] of [[X + 1.2, 6.05, -34.36, V3(0.84, 0.3, -0.45), 0.31], [X + 1.08, 5.42, -34.56, V3(-0.12, 0.34, -0.93), 0.32]]) dish(P, V3(cx, y, cz), n.normalize(), r, V3(x, y, z));
}
function dish(P, c, n, r, from) { // a shallow bowl that looks along n, its back plate on an arm from the mast, the receiver on a bow in front
  const u = V3(0, 1, 0).cross(n).normalize(), v = n.clone().cross(u), w = P.g('x:sheet'), N = 16, at = (k, s, d) => { const t = (k / N) * Math.PI * 2; return c.clone().addScaledVector(u, Math.cos(t) * r * s).addScaledVector(v, Math.sin(t) * r * s).addScaledVector(n, d * r); };
  for (let k = 0; k < N; k++) for (const [s0, d0, s1, d1] of [[0.55, 0.1, 1, 0.32]]) for (const [e, ins] of [[0, 3], [-0.03, -3]]) w.face([at(k, s0, d0 + e), at(k + 1, s0, d0 + e), at(k + 1, s1, d1 + e), at(k, s1, d1 + e)], undefined, c.clone().addScaledVector(n, -ins));
  for (const [e, ins] of [[0, 3], [-0.03, -3]]) w.face(Array.from({ length: N }, (_, k) => at(k, 0.55, 0.1 + e)), undefined, c.clone().addScaledVector(n, -ins));
  for (let k = 0; k < N; k++) w.face([at(k, 1, 0.32), at(k + 1, 1, 0.32), at(k + 1, 1, 0.29), at(k, 1, 0.29)], undefined, c);
  const b = c.clone().addScaledVector(n, 0.08 * r), f = c.clone().addScaledVector(n, r * 1.05).addScaledVector(v, -r * 0.35), s = P.g('steel');
  tube(s, from, b, 0.018, 6); tube(s, at(12, 1, 0.3), f, 0.009, 5); tube(P.g('fascia'), f, f.clone().addScaledVector(c.clone().addScaledVector(v, -r * 0.1).sub(f).normalize(), 0.09), 0.025, 8);
}
// a half-round ridge or hip tile course from A to B
function ridgeRun(gb, A, B, r = 0.1) {
  const d = B.clone().sub(A).normalize(), side = V3(d.z, 0, -d.x).normalize(), up = side.clone().cross(d).normalize(); if (up.y < 0) up.negate();
  const pr = [[-1.25, -0.42], [-0.72, 0.5], [0, 0.78], [0.72, 0.5], [1.25, -0.42]].map(([u, v]) => [u * r, v * r]);
  const q = (P, [u, v]) => P.clone().addScaledVector(side, u).addScaledVector(up, v), m = A.clone().add(B).multiplyScalar(0.5).addScaledVector(up, -0.3);
  for (let i = 0; i + 1 < pr.length; i++) gb.face([q(A, pr[i]), q(B, pr[i]), q(B, pr[i + 1]), q(A, pr[i + 1])], undefined, m);
  for (const P of [A, B]) gb.face(pr.map((p) => q(P, p)), undefined, m);
}
// keep the part of a plan polygon with nx * x + nz * z <= c
function clipPoly(poly, nx, nz, c) {
  const out = [], f = (p) => nx * p[0] + nz * p[1] - c;
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], a = f(p), b = f(q);
    if (a <= 1e-6) out.push(p);
    if ((a < -1e-6 && b > 1e-6) || (a > 1e-6 && b < -1e-6)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}
// lead along a slope that runs into a higher wall at x
function tileFlash(gb, x, z0, z1, zr, h) {
  for (const [a, b] of [[z0, zr], [zr, z1]]) {
    gb.face([V3(x, h([0, a]) + 0.012, a), V3(x, h([0, b]) + 0.012, b), V3(x + 0.15, h([0, b]) + 0.012, b), V3(x + 0.15, h([0, a]) + 0.012, a)], undefined, V3(x, 0, (a + b) / 2));
  }
}
// a flush square rooflight in a slope that falls along z
function skylight(P, x, z, s, h, k, len = s) {
  const c = Math.cos(Math.atan(k)), d = len / 2 * c, y = (zz, up) => h([x, zz]) + up, low = V3(x, 0, z), f = P.g('fascia');
  const q = (x0, x1, z0, z1, up, gb) => gb.face([V3(x0, y(z0, up), z0), V3(x1, y(z0, up), z0), V3(x1, y(z1, up), z1), V3(x0, y(z1, up), z1)], undefined, low);
  const X0 = x - s / 2, X1 = x + s / 2, Z0 = z - d, Z1 = z + d, e = 0.07;
  for (const [a, b, u, v] of [[X0, X1, Z0, Z0 + e], [X0, X1, Z1 - e, Z1], [X0, X0 + e, Z0 + e, Z1 - e], [X1 - e, X1, Z0 + e, Z1 - e]]) q(a, b, u, v, 0.07, f);
  q(X0 + e, X1 - e, Z0 + e, Z1 - e, 0.05, P.g('winGlass')); q(X0 + e, X1 - e, Z0 + e, Z1 - e, 0.02, P.g('x:cap'));
  const side = (A, B) => f.face([V3(A[0], y(A[1], 0), A[1]), V3(B[0], y(B[1], 0), B[1]), V3(B[0], y(B[1], 0.07), B[1]), V3(A[0], y(A[1], 0.07), A[1])], undefined, V3(x, y(z, 0), z));
  side([X0, Z0], [X1, Z0]); side([X0, Z1], [X1, Z1]); side([X0, Z0], [X0, Z1]); side([X1, Z0], [X1, Z1]);
}
// outside escape stair on the west side: landing at the first floor door over the plant room door, two flights going south
// between the wall and a solid parapet. X = wall face, y2 = landing. Low walls go to WK.low (75-walk.js): only in the way of people below them.
const LOW_COLL = [];
function senStair(X, y2) {
  const P = spart('E', X - 0.5, -38, 'Stair'), con = P.g('concrete'), dark = P.g('x:plinthDark'), wh = P.g('x:sen'), cop = P.g('x:sill'), rail = P.g('rail');
  // flights of 12 and 15 risers. zA..zB screen wall, zJ far side of the way to the plant room door below, zC..zD upper flight, zE..zF lower flight, zG end of the parapet
  const g = 0.2825, xi = X + 1.4, xo = xi + 0.23, zA = -34.5, zB = -34.78, zJ = -36.12, zC = -36.42, zD = zC - 11 * g, zE = -40.93, zF = zE - 14 * g, zG = -44.55;
  const y1 = 1.04, y0 = walkY(X + 0.7, -45.1), gr = -1.7, r1 = (y2 - y1) / 12, r2 = (y1 - y0) / 15, yo = 2.53, yp = [3.85, 2.035, 0.235], V = { px: false, nx: false };
  con.box(X, xi, y2 - 0.2, y2, zJ, zB, undefined, { bottom: true }); con.box(X, xi, gr, y2, zC, zJ, undefined, V);          // landing
  for (let k = 1; k < 12; k++) con.box(X, xi, gr, y2 - r1 * k, zC - k * g, zC - (k - 1) * g, undefined, V);
  con.box(X, xi, gr, y1, zE, zD, undefined, V);
  for (let k = 1; k < 14; k++) con.box(X, xi, gr, y1 - r2 * k, zE - k * g, zE - (k - 1) * g, undefined, V);
  { // the lowest step runs on in front of the parapet, its corner rounded
    const y = y0 + r2, q = [[X, zG + 0.02], [X, zF], ...Array.from({ length: 7 }, (_, k) => { const t = (k / 6) * Math.PI / 2; return [xo - 0.2 + Math.sin(t) * 0.2, zF + 0.2 - Math.cos(t) * 0.2]; }), [xo, zG + 0.02]], m = V3(X + 0.8, y - 1, zF + 0.15);
    con.face(q.map(([x, z]) => V3(x, y, z)), undefined, m); for (let k = 1; k + 1 < q.length; k++) con.face([V3(q[k][0], gr, q[k][1]), V3(q[k + 1][0], gr, q[k + 1][1]), V3(q[k + 1][0], y, q[k + 1][1]), V3(q[k][0], y, q[k][1])], undefined, m);
  }
  wh.face([V3(X, gr, zJ + 0.01), V3(xi, gr, zJ + 0.01), V3(xi, yo, zJ + 0.01), V3(X, yo, zJ + 0.01)], undefined, V3(X, 1, zJ - 1));      // under the landing
  wh.box(X, xi, yo, y2 - 0.2, zJ + 0.01, zB, undefined, { bottom: true, top: false, px: false, nx: false });
  // parapet: outside dark like the base of the building, inside white; open under the landing to the plant room door
  const top = [[zB, yp[0]], [-36.4, yp[0]], [-39.66, yp[1]], [-40.79, yp[1]], [-44.2, yp[2]], [zG, yp[2]]], at = (x) => ([z, y]) => V3(x, y, z), mid = V3((xi + xo) / 2, 0.5, -38), ct = 0.085;
  for (let i = 0; i + 1 < top.length; i++) {
    const [[za, ya], [zb, yb]] = [top[i], top[i + 1]];
    for (const [x, gb] of [[xo, dark], [xi, wh]]) {
      if (i === 0) { gb.face([[zJ, yo], [zB, yo], [zB, ya], [zJ, ya]].map(at(x)), undefined, mid); gb.face([[zb, gr], [zJ, gr], [zJ, ya], [zb, yb]].map(at(x)), undefined, mid); } else gb.face([[zb, gr], [za, gr], [za, ya], [zb, yb]].map(at(x)), undefined, mid);
    }
    // coping
    const u = 0.035, a = [za, ya], b = [zb, yb], q = (x, p, d) => V3(x, p[1] + d, p[0]), m = V3((xi + xo) / 2, (ya + yb) / 2 + 0.03, (za + zb) / 2);
    cop.face([q(xi - u, a, ct), q(xo + u, a, ct), q(xo + u, b, ct), q(xi - u, b, ct)], undefined, m); cop.face([q(xi - u, a, 0), q(xo + u, a, 0), q(xo + u, b, 0), q(xi - u, b, 0)], undefined, m);
    for (const x of [xi - u, xo + u]) cop.face([q(x, a, 0), q(x, b, 0), q(x, b, ct), q(x, a, ct)], undefined, m);
  }
  dark.box(xi, xo, yo, yo + 0.01, zJ, zB, undefined, { bottom: true, top: false }); wh.face([V3(xi, gr, zJ), V3(xo, gr, zJ), V3(xo, yo, zJ), V3(xi, yo, zJ)], undefined, V3(mid.x, 1, zJ - 1));
  wh.face([V3(xi, gr, zG), V3(xo, gr, zG), V3(xo, yp[2], zG), V3(xi, yp[2], zG)], undefined, V3(mid.x, 0.1, zG + 1)); cop.box(xi - 0.035, xo + 0.035, yp[2], yp[2] + ct, zG - 0.035, zG + 0.001, undefined, { bottom: true });
  // screen wall at the north end of the landing
  wh.box(X, xo, gr, 4.94, zB, zA, undefined, { top: false, px: false }); dark.box(xo - 0.002, xo, gr, 4.94, zB, zA, undefined, { top: false, nx: false, pz: false, nz: false }); cop.box(X, xo + 0.03, 4.94, 5.0, zB - 0.03, zA + 0.03, undefined, { bottom: true });
  // handrails on both sides, 0.9 above the nosings; the one on the wall runs on past the last step
  for (const x of [X + 0.09, xi - 0.09]) {
    const s = x < X + 0.5 ? -1 : 1, H = 0.9, low = [[zD, y1 + r1 + H], [zD - g, y1 + H], [zE, y1 + H]], yE = y0 + r2 + H;
    const pts = s < 0 ? [[zC + 0.02, y2 + H], [zC, y2 + H], ...low, [zF, yE], [zF - 0.25, yE - 0.02], [zF - 0.27, yE - 0.09]] : [[zB - 0.1, y2 + H], [zC, y2 + H], ...low, [zG + 0.12, y1 + H + (r2 / g) * (zG + 0.12 - zE)]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const A = V3(x, pts[i][1], pts[i][0]), B = V3(x, pts[i + 1][1], pts[i + 1][0]), len = A.distanceTo(B); if (len < 0.05) continue;
      tube(rail, A, B, 0.021); const n = len < 0.15 ? 0 : Math.max(1, Math.round(len / 1.2));
      for (let k = 0; k < n; k++) { const q = A.clone().lerp(B, (k + 0.5) / n); tube(rail, q.clone().setY(q.y - 0.02), V3(x + s * 0.09, q.y - 0.07, q.z), 0.008, 5); }
    }
  }
  // three lamps on the wall over the flights, in steel conduit from the box under the eaves
  const lamps = [[-36.33, 4.465], [-40.2, 3.1], [-43.43, 1.72]], pipe = [[-36.33, 4.74], [-36.33, 4.465], [-40.2, 4.465], [-40.2, 3.1], [-43.43, 3.1], [-43.43, 1.72]];
  for (let i = 0; i + 1 < pipe.length; i++) tube(P.g('steel'), V3(X + 0.02, pipe[i][1], pipe[i][0]), V3(X + 0.02, pipe[i + 1][1], pipe[i + 1][0]), 0.012, 6);
  for (const [z, y] of lamps) { P.g('fascia').box(X, X + 0.05, y - 0.06, y + 0.06, z - 0.18, z + 0.18, undefined, { bottom: true }); P.g('frameWhite').box(X + 0.05, X + 0.09, y - 0.045, y + 0.045, z - 0.16, z + 0.16, undefined, { bottom: true }); }
  // rail on the kerb of the landing outside the plant room door (47-southside.js): 1.06 above it
  const xr = 88.285, yl = -0.42; tube(rail, V3(xr, yl + 1.04, -34.79), V3(xr, yl + 1.04, -36.62), 0.024); for (const z of [-35.7, -36.6]) tube(rail, V3(xr, yl + 0.02, z), V3(xr, yl + 1.04, z), 0.024);
  // where people walk and what stops them
  const S = SCHOOL.surfaces, x0 = X, x1 = xi;
  S.push({ x0, x1, z0: zC, z1: zB, y: y2, kind: 'landing' }, { x0, x1, z0: zD, z1: zC, ramp: { ax: 'z', dir: 1, y0: y1, y1: y2 }, kind: 'flight' }, { x0, x1, z0: zE, z1: zD, y: y1, kind: 'landing' }, { x0, x1, z0: zF - 0.1, z1: zE, ramp: { ax: 'z', dir: 1, y0, y1 }, kind: 'flight' });
  LVL.E.coll.push([xi, xo, zG, zA], [X, xo, zB, zA]);
  LVL.G.coll.push([xi, xo, zG, zJ], [X, xo, zB, zA]);
  LOW_COLL.push([X, xi, -37.4, zJ]);
}

// ---- small parts of the outside: ridge, verge and valley, flashings, rainwater, vents, lamps, lettering
// outside wall of a kept building facing dir at position a and height y, looked for between two planes (null: no wall there)
function onWall(id, dir, a, y, lo, hi) {
  const plus = dir === 'N' || dir === 'W'; let best = null;
  for (const f of LVL[id].faces) if (f[0] === dir && f[1] > lo && f[1] < hi && f[2] <= a && f[3] >= a && BLD.mats[f[5]].startsWith('ext:') && f[4].some((q) => q[0] <= y && q[1] >= y) && (!best || (plus ? f[1] > best[1] : f[1] < best[1]))) best = f;
  if (!best) return null;
  const F = wallAxes(dir, best[1]), q = F.p(a, 0, y), B = isStone(best) ? batter(q.x, q.z) : [0, 0];
  return { F, P: spart(id, q.x, q.z), B, o: lean(B, y) };
}
const FIX = {
  vent(P, F, a, y, o, w = 0.27, h = w) { // louvred vent
    const g = P.g('frameWhite'), a0 = a - w / 2, a1 = a + w / 2, y0 = y - h / 2, y1 = y + h / 2, t = 0.022, n = Math.max(2, Math.round((h - 2 * t) / 0.055)), H = { bottom: true, px: false, nx: false };
    F.box(P.g('x:cap'), a0 + t, a1 - t, y0 + t, y1 - t, o - 0.02, o + 0.004);
    F.box(g, a0, a0 + t, y0, y1, o - 0.02, o + 0.024, { bottom: true }); F.box(g, a1 - t, a1, y0, y1, o - 0.02, o + 0.024, { bottom: true }); F.box(g, a0 + t, a1 - t, y0, y0 + t, o - 0.02, o + 0.024, H); F.box(g, a0 + t, a1 - t, y1 - t, y1, o - 0.02, o + 0.024, H);
    for (let i = 0; i < n; i++) { const yy = y0 + t + (i + 0.35) * (h - 2 * t) / n; F.box(g, a0 + t, a1 - t, yy, yy + 0.026, o, o + 0.017, H); }
  },
  brick(P, F, a, y, o) { // air brick
    F.box(P.g('x:clay'), a - 0.115, a + 0.115, y - 0.045, y + 0.045, o - 0.03, o + 0.01, { bottom: true });
    for (let i = 0; i < 4; i++) F.box(P.g('x:cap'), a - 0.1 + i * 0.053, a - 0.1 + i * 0.053 + 0.036, y - 0.028, y + 0.028, o + 0.009, o + 0.012);
  },
  box(P, F, a, y, o, w = 0.2, h = 0.14, d = 0.07, mat = 'frameWhite') { F.box(P.g(mat), a - w / 2, a + w / 2, y - h / 2, y + h / 2, o - 0.02, o + d, { bottom: true }); },
  lamp(P, F, a, y, o, w = 0.3, h = 0.11) { F.box(P.g('fascia'), a - w / 2, a + w / 2, y - h / 2, y + h / 2, o - 0.02, o + 0.05, { bottom: true }); F.box(P.g('frameWhite'), a - w / 2 + 0.02, a + w / 2 - 0.02, y - h / 2 + 0.015, y + h / 2 - 0.015, o + 0.05, o + 0.09, { bottom: true }); },
  bell(P, F, a, y, o) { // six-sided alarm box
    const g = P.g('frameWhite'), r = 0.17, c = Array.from({ length: 6 }, (_, i) => [a + Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r]), m = F.p(a, o, y);
    g.face(c.map(([u, v]) => F.p(u, o + 0.08, v)), undefined, m);
    c.forEach((p, i) => { const q = c[(i + 1) % 6]; g.face([F.p(p[0], o, p[1]), F.p(q[0], o, q[1]), F.p(q[0], o + 0.08, q[1]), F.p(p[0], o + 0.08, p[1])], undefined, m); });
  },
};
const groundByWall = (F, a, o = 0.45) => { const q = F.p(a, o, 0); return walkY(q.x, q.z); };
function retainedRoofTrim(P) { // ridge and hip tiles, lead valley, bargeboards with boxed ends, rooflight, flashings over the flat roofs
  const R = RETAINED, [wx0, wx1, , wz1] = R.wing, [, , mz0, mz1] = R.main, o = R.over, yR = R.ridge, xr = (wx0 + wx1) / 2, zr = (mz0 + mz1) / 2;
  const fall = (yR - R.eave) / ((mz1 - mz0) / 2), ye = R.eave - o * fall, tile = P.g('ridgeTile'), g = P.g('fascia'), lead = P.g('x:lead');
  ridgeRun(tile, V3(xr, yR, zr), V3(R.gableW + R.verge + 0.02, yR, zr)); ridgeRun(tile, V3(xr, yR, zr), V3(xr, yR, wz1 + R.verge + 0.02)); ridgeRun(tile, V3(wx0 - o, ye, mz0 - o), V3(xr, yR, zr), 0.09);
  const A = V3(wx1 + o, ye, mz1 + o), top = V3(xr, yR, zr), v = top.clone().sub(A).normalize(), C = top.clone().addScaledVector(v, -0.32);
  for (const [n, away] of [[V3(0, 1, fall).normalize(), V3(1, 0, 0)], [V3(fall, 1, 0).normalize(), V3(0, 0, 1)]]) {
    const t = n.clone().cross(v).normalize(); if (t.dot(away) < 0) t.negate();
    const q = (p, w) => p.clone().addScaledVector(t, w).addScaledVector(n, 0.012);
    lead.face([q(A, 0), q(C, 0), q(C, 0.13), q(A, 0.13)], undefined, V3(xr, 0, zr));
  }
  for (const [dir, line, e0, e1] of [['N', wz1, wx0, wx1], ['W', R.gableW, mz0, mz1]]) {
    const F = wallAxes(dir, line), m = (e0 + e1) / 2, f = R.verge + 0.014, dv = 0.17, back = F.p(m, -1, 5);
    for (const s of [-1, 1]) {
      const e = s < 0 ? e0 : e1, ae = e + s * o, ab = e - s * 0.3, yb = ye - 0.15, ys = ye + (o + 0.3) * fall - dv;
      g.face([F.p(ae, f, ye - 0.003), F.p(m, f, yR - 0.003), F.p(m, f, yR - dv), F.p(ae, f, ye - dv)], undefined, back);
      g.face([F.p(ae, f, ye - dv), F.p(m, f, yR - dv), F.p(m, -0.02, yR - dv), F.p(ae, -0.02, ye - dv)], undefined, F.p(m, f / 2, 20));
      g.face([F.p(ae, f, yb), F.p(ab, f, yb), F.p(ab, f, ys + 0.003), F.p(ae, f, ye - dv + 0.003)], undefined, back);
      g.face([F.p(ab, f, yb), F.p(ab, f, ys), F.p(ab, -0.02, ys), F.p(ab, -0.02, yb)], undefined, F.p(ae, f / 2, ye));
      g.face([F.p(ae, f, yb), F.p(ab, f, yb), F.p(ab, -0.02, yb), F.p(ae, -0.02, yb)], undefined, F.p((ae + ab) / 2, f / 2, 9));
    }
  }
  const h = ([, z]) => yR - Math.abs(z - zr) * fall;
  skylight(P, R.main[0] + 12.26, zr - (yR - 5.89) / fall, 0.67, h, fall, 0.83);
  // lead where the flat roofs meet the stone walls, a higher band at the foot of the west gable
  const roofAt = (x, z) => { let y = null; for (const f of LVL.G.foot) if (f[5] === 'flat' && x > f[0] && x < f[1] && z > f[2] && z < f[3]) y = Math.max(y || 0, f[4]); return y; };
  for (const [dir, line, a0, a1, up] of [['N', mz1, wx1, R.gableW, 0.15], ['W', wx1, mz1, 3.6, 0.15], ['W', R.gableW, mz0, mz1, 0.35], ['S', mz0, R.main[1] - 4, R.gableW, 0.15]]) {
    const F = wallAxes(dir, line), n = Math.round((a1 - a0) / 0.1); let from = null, y = null;
    for (let k = 0; k <= n; k++) {
      const a = a0 + (k + 0.5) * (a1 - a0) / n, q = F.p(a, 0.12, 0), now = k < n ? roofAt(q.x, q.z) : null;
      if (from !== null && now !== y) { const l = lean(batter(F.p(from, -0.1, 0).x, F.p(from, -0.1, 0).z), y); F.box(lead, from, a0 + k * (a1 - a0) / n, y, Math.min(y + up, 3.77), l - 0.02, l + 0.022); from = null; }
      if (now && from === null) from = a0 + k * (a1 - a0) / n;
      y = now;
    }
  }
  // segmental arch of dressed stone over the first entrance, showing in the wall above the porch roof on both sides of the window
  const F = wallAxes('N', mz1), cx = R.main[0] + 28.845, cy = 1.626, r0 = 2.2, r1 = 2.344, st = P.g('x:dress'), at = (r, t) => F.p(cx + r * Math.sin(t), 0.012, cy + r * Math.cos(t));
  for (const [t0, t1] of [[-0.68, Math.asin((NINTH[0] - 0.05 - cx) / r1)], [Math.asin((NINTH[1] + 0.05 - cx) / r0), 0.68]]) {
    const n = Math.max(2, Math.round((t1 - t0) * r1 / 0.3));
    for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n + 0.003, b = t0 + (t1 - t0) * (i + 1) / n - 0.003, m = (a + b) / 2; st.face([at(r0, a), at(r0, m), at(r0, b), at(r1, b), at(r1, m), at(r1, a)], undefined, F.p(cx, -5, cy)); }
  }
}
function retainedFittings() {
  const R = RETAINED, [wx0, , , wz1] = R.wing, [, , mz0, mz1] = R.main, o = R.over, ye = R.eave - o * (R.ridge - R.eave) / ((mz1 - mz0) / 2), P = spart('G', 60, (mz0 + mz1) / 2, 'Roof');
  retainedRoofTrim(P);
  // rainwater: slated roofs to the flat roof or the ground, flat roofs to the ground
  for (const x of [46.25, 75.0]) rainPipe(P, wallAxes('N', mz1), x, ye - 0.06, 3.43, o + 0.06);
  const down = (dir, a, yTop, lo, hi, over) => { const W = onWall('G', dir, a, yTop - 0.6, lo, hi); if (W) rainPipe(W.P, W.F, a, yTop, groundByWall(W.F, a), over, 0.036, W.B); };
  down('E', 3.57, ye - 0.06, wx0 - 0.5, wx0 + 0.5, o + 0.06); down('N', 52.9, 3.2, 3, 4, 0.14); down('N', 64.65, 3.2, 3, 4, 0.14); down('W', 6.46, 3.2, 83, 85, 0.14);
  const inner = LVL.G.faces.find((f) => f[0] === 'S' && f[1] > 0.5 && f[1] < 3.2 && f[3] > 82.6 && f[2] < 84 && isStone(f)), zc = inner ? inner[1] : 1.55;
  down('W', zc - 0.13, 3.2, 81, 83.2, 0.14); down('W', zc - 0.27, 3.2, 81, 83.2, 0.14);
  { const W = onWall('G', 'W', -7.49, 2.5, 80, 83.2), a = -7.49; // hopper on the west wing
    if (W) { const g = W.P.g('fascia'), y = 2.62, l = lean(W.B, y); W.F.box(g, a - 0.13, a + 0.13, y + 0.12, y + 0.3, l - 0.02, l + 0.2, { bottom: true }); W.F.box(g, a - 0.085, a + 0.085, y, y + 0.12, l - 0.02, l + 0.15, { bottom: true }); rainPipe(W.P, W.F, a, y + 0.02, groundByWall(W.F, a), 0, 0.036, W.B); } }
  // vents, lamps and boxes: [level, wall, position, height, between planes, kind, sizes]
  const put = [
    ...[-1.88, 0.16, 2.27].map((z) => ['G', 'E', z, 0.62, 36.6, 38.4, 'brick']), ['G', 'E', -5.08, 4.1, 36.6, 38.4, 'vent', 0.3, 0.17],
    ['G', 'W', -45, 2.49, 84.9, 86.6, 'vent'], ['E', 'W', -45.37, 4.8, 84.9, 86.6, 'box', 0.16, 0.24], ['E', 'W', -30.96, 4.99, 84.9, 86.6, 'box'],
    ['E', 'W', -36.33, 4.85, 84.9, 86.6, 'box', 0.26, 0.26, 0.1], ['G', 'W', -45.29, 0.32, 84.9, 86.6, 'vent', 0.25, 0.13], ['E', 'W', -12.26, 4.83, 84.9, 86.6, 'box', 0.16, 0.24], ['E', 'E', -30.3, 5.0, 73.9, 75.2, 'box', 0.15, 0.13], ['G', 'W', -35.38, 2.37, 84.9, 86.6, 'vent', 0.25],     // over the first lamp, by the foot of the stair, beside the first pipe, beside the tower, over the plant room door
    ['G', 'S', 'xW-1.03', 2.48, -46.6, -45.2, 'vent'], ['G', 'S', 78.4, 2.52, -46.6, -45.2, 'vent', 0.12], ['E', 'S', 71.7, 4.86, -46.6, -45.2, 'box', 0.19, 0.25], ['E', 'S', 71.48, 4.86, -46.6, -45.2, 'box', 0.17, 0.25],
    ['E', 'E', -26.08, 3.71, 73.9, 75.2, 'vent'], ['E', 'E', -11.88, 3.8, 73.9, 75.2, 'vent'], ['E', 'E', -13.74, 3.54, 73.9, 75.2, 'box', 0.15, 0.13], ['G', 'E', -22.385, 2.225, 73.9, 75.2, 'box', 0.66, 0.45, 0.14, 'metalLight'],
    ...[76.8, 79.4, 82.25].map((x) => ['E', 'N', x, 4.4, -12.2, -10.8, 'vent', 0.18]), ['E', 'N', 79.3, 3.8, -12.2, -10.8, 'vent', 0.33, 0.1], ['E', 'N', 82.1, 4.97, -12.2, -10.8, 'vent', 0.33, 0.1],
  ];
  const west = LVL.G.faces.reduce((m, f) => (f[0] === 'W' && f[1] > 84.9 && f[1] < 86.6 && f[2] < -40 && BLD.mats[f[5]] === 'ext:sen' ? Math.max(m, f[1]) : m), 0);
  for (const [id, dir, pos, y, lo, hi, kind, ...size] of put) {
    const a = pos === 'xW-1.03' ? west - 1.03 : pos, W = onWall(id, dir, a, y, lo, hi); if (!W) continue;
    FIX[kind](W.P, W.F, a, y, W.o, ...size);
  }
  { const F = wallAxes('N', wz1), Q = spart('G', 41.25, wz1); FIX.box(Q, F, 41.24, 6.115, 0, 0.36, 0.17, 0.08); FIX.lamp(Q, F, 41.615, 6.2, 0, 0.17, 0.2); } // on the gable
  for (const p of LVL.E.panels || []) if (p.mat && p.dir === 'E' && p.plane > 73.9 && p.plane < 75.2 && p.a0 < -18.6 && p.a1 > -18.4) { // alarm on the brown boards
    const F = wallAxes('E', p.plane), Q = spart('E', p.plane, -18.5); FIX.bell(Q, F, -18.9, 4.26, 0.03); FIX.box(Q, F, -18.1, 4.45, 0.03, 0.15, 0.15);
  }
}
function retainedLettering() { // names on the gable and over the windows of the visitor toilets: flat metal letters on the wall
  const put = (text, font, color, w, h, wide, x, y, wall, name, gap = 0) => { // gap: extra space between the letters, in canvas points of the font
    const [c, g] = mkCanvas(2048, Math.round(2048 * h / w)); g.font = font; g.textAlign = gap ? 'left' : 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
    const len = g.measureText(text).width + gap * (text.length - 1), s = (wide / w) * 2048 / len; g.save(); g.translate(1024, c.height / 2); g.scale(s, s); g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 3; g.shadowOffsetX = -2; g.shadowOffsetY = 3;
    if (gap) { let a = -len / 2; for (const c1 of text) { g.fillText(c1, a, 0); a += g.measureText(c1).width + gap; } } else g.fillText(text, 0, 0);
    g.restore();
    const m = new THREE.MeshStandardMaterial({ map: toTex(c, { repeat: false }), transparent: true, roughness: 0.5, metalness: 0.2, polygonOffset: true, polygonOffsetFactor: -2 }); MAT[name] = m;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), B = batter(x, wall), t = B[0] > y ? B[1] : 0;
    mesh.position.set(x, y, wall + lean(B, y) + 0.022); mesh.rotation.x = -Math.atan(t); mesh.name = name; G.existing.add(mesh);
  };
  put('Coláiste Cholmcille', '400 120px "Uncial Antiqua", "Iowan Old Style", Georgia, serif', '#dfe3e6', 4.6, 0.72, 4.1, 41.35, 3.78, RETAINED.wing[3], 'Sign_Colaiste_Cholmcille');
  const W = onWall('G', 'N', 79.1, 3.0, 5.6, 7.6); if (W) put('GAIRM SCOIL COILM CILLE', '400 110px Arial, Helvetica, sans-serif', '#1f2326', 4.6, 0.3, 4.37, 79.1, 2.997, W.F.p(79.1, 0, 0).z, 'Sign_Gairm_Scoil', 36);   // letters 0.155 m high in the middle of the concrete band (y 2.88 to 3.12)
}

// ---- staff entrance on the north side (plan 1110, elevation 2400): ramp along the corridor wall, three curved risers round the
// porch, four straight risers going west, handrails, warning ribs at the head and foot of the steps
function handrail(g, pts, hs = [1.0, 0.55]) { // pts: [x, height of the floor, z]; posts no more than 1.4 apart
  const at = (p, h) => V3(p[0], p[1] + h, p[2]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(len / 1.4)), free = (i === 0 || i === pts.length - 2) && len < 0.45;
    for (const h of hs) if (!free || h === hs[0]) tube(g, at(a, h), at(b, h), 0.021, 8);
    if (free) { const e = i === 0 ? a : b; tube(g, at(e, hs[0] + 0.021), at(e, hs[0] - 0.16), 0.021, 8); continue; }          // the end is turned down
    for (let k = i && Math.hypot(a[0] - pts[i - 1][0], a[2] - pts[i - 1][2]) >= 0.45 ? 1 : 0; k <= n; k++) { const t = k / n, p = a.map((v, j) => v + (b[j] - v) * t); tube(g, V3(p[0], p[1] - 0.04, p[2]), at(p, hs[0]), 0.019, 6); }
  }
}
function retainedEntrance(d) {
  const P = spart('G', 71.9, 7, 'Steps'), con = P.g('concrete'), nose = P.g('x:nosing'), rib = P.g('x:corduroy'), rail = P.g('rail');
  const wE = onWall('G', 'E', 5.2, 1.6, 71.5, 73.6), wN = onWall('G', 'N', 75.9, 1.6, 5.6, 7.6), wC = onWall('G', 'N', 65.5, 1.6, 3, 4);
  const xE = wE ? wE.F.plane : 73, zN = wN ? wN.F.plane : 6.9, zC = wC ? wC.F.plane : 3.46, Y0 = d.base, g0 = walkY(70, 10), gW = walkY(77.7, 7.7), gR = walkY(61.0, 4.4), rise = (Y0 - g0) / 3, Y = [Y0, Y0 - rise, Y0 - 2 * rise], low = Math.min(g0, gW, gR, Y_PAVE) - 0.4;   // ground at the foot of the curved steps, of the straight ones, of the ramp
  const cx = 71.9, cz = 6.95, R = [2.15, 2.6, 3.0], xR = 61.45, xT = 70.15, zU = 6.1, xW = 75.35, xS = [76.2, 76.47, 76.75, 77.1], zS = 8.5, zo = (x) => 5.2 + (x - xR) * 0.15 / (xT - xR), N = 12;
  const flat = (gb, pts, y) => gb.face(pts.map(([x, z]) => V3(x, typeof y === 'function' ? y(x, z) : y, z)), undefined, V3(pts[0][0], -5, pts[0][1]));
  const side = (gb, a, b, y0, y1, q) => gb.face([V3(a[0], y0, a[1]), V3(b[0], y0, b[1]), V3(b[0], y1, b[1]), V3(a[0], y1, a[1])], undefined, V3(q[0], (y0 + y1) / 2, q[1]));
  const arc = (r) => Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI / 2 * (1 + i / N); return [cx + r * Math.cos(t), cz + r * Math.sin(t)]; });
  // a band between two radii: along the porch, round the corner, along the front
  const band = (gb, r0, r1, y, zu = zU, xw = xW) => {
    const a = arc(r0), b = arc(r1); flat(gb, [[cx - r1, zu], [cx - r0, zu], [cx - r0, cz], [cx - r1, cz]], y); flat(gb, [[cx, cz + r0], [xw, cz + r0], [xw, cz + r1], [cx, cz + r1]], y);
    for (let i = 0; i < N; i++) flat(gb, [a[i], a[i + 1], b[i + 1], b[i]], y);
  };
  // landing
  flat(con, [[xT, zC], [xE, zC], [xE, zU], [xT, zU]], Y0); flat(con, [[cx - R[0], zU], [xE, zU], [xE, cz], [cx - R[0], cz]], Y0); flat(con, [[cx, cz], ...arc(R[0])], Y0);
  flat(con, [[cx, cz], [xW, cz], [xW, cz + R[0]], [cx, cz + R[0]]], Y0); if (zN < cz) flat(con, [[xE, zN - 0.15], [xW, zN - 0.15], [xW, cz], [xE, cz]], Y0); flat(con, [[xW, zN], [xS[0], zN], [xS[0], zS], [xW, zS]], Y0);
  side(con, [xT, zo(xT)], [xT, zU], low, Y0, [xE, 6]); side(con, [xW, zS], [xS[0], zS], low, Y0, [xW, 7]);
  // curved flight: treads, risers, ends, coloured edges
  band(con, R[0], R[1], Y[1]); band(con, R[1], R[2], Y[2]);
  R.forEach((r, k) => {
    const y1 = Y[k], y0 = k < 2 ? Y[k + 1] : low, a = arc(r), q = [cx + 0.5, cz - 0.5];
    side(con, [cx - r, zU], [cx - r, cz], y0, y1, q); side(con, [cx, cz + r], [xW, cz + r], y0, y1, q); for (let i = 0; i < N; i++) side(con, a[i], a[i + 1], y0, y1, q);
    side(con, [cx - r, zU], [k ? cx - R[k - 1] : xT, zU], low, y1, [cx - r, zU + 1]); side(con, [xW, cz + r], [xW, k ? cz + R[k - 1] : zS], low, y1, [xW - 1, cz + r]);
    band(nose, r - 0.055, r - 0.001, y1 + 0.003);
  });
  // straight flight going west
  for (let k = 0; k < 4; k++) {
    const y = Y0 - (Y0 - gW) * k / 4; flat(nose, [[xS[k] - 0.055, zN], [xS[k] - 0.001, zN], [xS[k] - 0.001, zS], [xS[k] - 0.055, zS]], y + 0.003);
    side(con, [xS[k], zN], [xS[k], zS], k < 3 ? Y0 - (Y0 - gW) * (k + 1) / 4 : low, y, [xS[k] - 1, 7]); if (!k) continue;
    flat(con, [[xS[k - 1], zN], [xS[k], zN], [xS[k], zS], [xS[k - 1], zS]], y); side(con, [xS[k - 1], zS], [xS[k], zS], low, y, [xS[k], 7]);
  }
  // ramp with a kerb on its open side
  const s0 = gR + 0.004, z0 = zo(xR), z1 = zo(xT), K = 0.1, slope = (pts) => con.face(pts, undefined, V3(66, -9, 4.5));
  slope([V3(xR, s0, zC), V3(xT, Y0, zC), V3(xT, Y0, z1 - K), V3(xR, s0, z0 - K)]); slope([V3(xR, s0 + K, z0 - K), V3(xT, Y0 + K, z1 - K), V3(xT, Y0 + K, z1), V3(xR, s0 + K, z0)]);
  con.face([V3(xR, low, z0), V3(xT, low, z1), V3(xT, Y0 + K, z1), V3(xR, s0 + K, z0)], undefined, V3(66, 0, 4)); con.face([V3(xR, s0, z0 - K), V3(xT, Y0, z1 - K), V3(xT, Y0 + K, z1 - K), V3(xR, s0 + K, z0 - K)], undefined, V3(66, 0.4, 6));
  side(con, [xR, z0 - K], [xR, z0], low, s0 + K, [xR + 1, 5]); side(con, [xT, z1 - K], [xT, z1], Y0, Y0 + K, [xT - 1, 5]);
  // handrails
  const h = (...p) => handrail(rail, p), zk = (x) => zo(x) - K / 2;
  h([xR - 0.3, gR, zk(xR)], [xR, gR, zk(xR)], [xT - 0.05, Y0, zk(xT)], [xT - 0.05, Y0, zU + 0.06], [cx - R[0], Y0, zU + 0.06], [cx - R[2], Y[2], zU + 0.06], [cx - R[2] - 0.28, Y[2], zU + 0.06]);
  h([xR - 0.3, gR, zC + 0.32], [xR, gR, zC + 0.32], [xT, Y0, zC + 0.32], [xT + 0.3, Y0, zC + 0.32]);
  for (const t of [159, 122]) { const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), p = (r, y) => [cx + r * c, y, cz + r * s]; h(p(R[0] - 0.35, Y0), p(R[0], Y0), p(R[2], Y[2]), p(R[2] + 0.28, Y[2])); for (const r of [1.9, 2.3, 2.7, 3.1]) COLLIDERS.push([cx + r * c - 0.02, cx + r * c + 0.02, cz + r * s - 0.02, cz + r * s + 0.02]); }
  for (const x of [72.1, 73.3, xW - 0.07]) { h([x, Y0, cz + R[0] - 0.35], [x, Y0, cz + R[0]], [x, Y[2], cz + R[2]], [x, Y[2], cz + R[2] + 0.28]); COLLIDERS.push([x - 0.02, x + 0.02, cz + R[0] - 0.3, cz + R[2] + 0.2]); }
  const yL = Y0 - (Y0 - gW) * 0.75;
  h([xS[0] - 0.3, Y0, 7.25], [xS[0], Y0, 7.25], [xS[3], yL, 7.25], [xS[3] + 0.28, yL, 7.25]); h([xW - 0.07, Y0, zS - 0.06], [xS[0], Y0, zS - 0.06], [xS[3], yL, zS - 0.06], [xS[3] + 0.28, yL, zS - 0.06]);
  // warning ribs
  for (let i = 0; i < 6; i++) { const r = 1.02 + i * 0.13; band(rib, r, r + 0.07, Y0 + 0.004, 5.5, 75.0); const q = 3.36 + i * 0.13; band(rib, q, q + 0.07, (x, z) => walkY(x, z) + 0.012, 5.75, xW); }
  // walking
  const S = SCHOOL.surfaces, land = (x0, x1, za, zb, y) => S.push({ x0, x1, z0: za, z1: zb, y, kind: 'landing' });
  land(xT, xE, zC, cz, Y0); land(cx - R[0], xT, zU, cz, Y0); land(cx, xW, cz - 0.1, cz + R[0], Y0); land(xW, xS[0], zN, zS, Y0);
  R.forEach((r, k) => { S.push({ circle: [cx, cz, r], y: Y[k], kind: 'landing' }); if (k) { land(cx - r, cx - R[k - 1], zU, cz, Y[k]); land(cx, xW, cz + R[k - 1], cz + r, Y[k]); } });
  S.push({ x0: xS[0], x1: xS[3] + 0.3, z0: zN, z1: zS, ramp: { ax: 'x', dir: -1, y0: gW, y1: Y0 }, kind: 'flight' }, { x0: xR, x1: xT, z0: zC, z1: 5.3, ramp: { ax: 'x', dir: 1, y0: gR, y1: Y0 }, kind: 'flight' });
  LVL.G.coll.push([xR - 0.3, xT, 5.1, 5.35], [xT - 0.15, xT, 5.1, zU + 0.12], [cx - R[2] - 0.25, xT, zU, zU + 0.12], [xR - 0.3, xT + 0.3, zC, zC + 0.35], [xW - 0.1, xS[3] + 0.28, zS - 0.1, zS], [xS[0] - 0.3, xS[3] + 0.28, 7.2, 7.3], [xW - 0.1, xW, zS, 9]);
}
// kerbed planting beds at the foot of the walls (plan 1110): round the gable of the cross wing, and west of the corridor door
function retainedBeds() {
  const P = spart('G', 48, 5, 'Beds'), k = P.g('kerb'), g = P.g('bark'), y = Y_PAVE, from = [k.p.length, g.p.length], [wx0, wx1, , wz1] = RETAINED.wing, zc = 3.46, w = 0.1, h = 0.1, soil = (x0, x1, z0, z1) => g.box(x0, x1, y, y + 0.055, z0, z1, undefined, { sides: false });
  const run = (x0, x1, z0, z1) => k.box(x0, x1, y - 0.05, y + h, z0, z1);
  soil(36.45, wx0 + 0.05, -2.9, wz1); soil(36.45, 48.1, wz1, 5.7); soil(wx1 - 0.05, 48.1, zc - 0.05, wz1); run(36.35, wx0, -3.0, -2.9); run(36.35, 36.45, -2.9, 5.7); run(36.35, 48.2, 5.7, 5.8); run(48.1, 48.2, zc, 5.7);
  soil(52.2, 59.6, zc - 0.05, 5.75); run(52.1, 52.2, zc, 5.75); run(52.1, 59.7, 5.75, 5.85); run(59.6, 59.7, zc, 5.75);
  liftGB(k, 0.012, from[0]); liftGB(g, 0.012, from[1]); // on the paving, which falls to the west
}

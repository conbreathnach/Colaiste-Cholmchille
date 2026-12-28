// ---------------------------------------------------------------------------
// New building: aluminium windows and glazed screens divided as on the elevations, and what is fixed on its walls. The measured
// openings stand in trace/ext_new.py; a window of this kind carries `pat` 'al:...'. Heights in metres above the ground floor
// ---------------------------------------------------------------------------
const AL = { set: 0.16, hd: 0.065, bar: 0.06 };        // glass behind the wall face, half the depth of a bar, its width
const cutsOf = (list, lo, hi) => [...new Set(list.filter((v) => v > lo - 1e-4 && v < hi + 1e-4))].sort((a, b) => a - b);
function newWindow(L, W) {
  const F = wallAxes(W.dir, W.plane), mid = (W.a0 + W.a1) / 2, P = spart(L.id, F.ns ? mid : W.plane, F.ns ? W.plane : mid);
  if (W.pat === 'al:screen') { glazedScreen(P, F, W); screenEdges(L, P, F, W); } else ribbonWindow(L, P, F, W);
}
// frame of an opening light, a little proud of the bars of a window and just behind those of a screen
function sashFrame(F, g, b0, b1, ya, yb, w = 0.045) {
  const p0 = -AL.set - 0.03, p1 = -AL.set + 0.054, V = { top: false }, H = { bottom: true, px: false, nx: false };
  F.box(g, b0, b0 + w, ya, yb, p0, p1, V); F.box(g, b1 - w, b1, ya, yb, p0, p1, V);
  F.box(g, b0 + w, b1 - w, yb - w, yb, p0, p1, H); F.box(g, b0 + w, b1 - w, ya, ya + w, p0, p1, H);
}
// Curtain wall: mullions and transoms where they are drawn. Doors stand in holes of it, opaque panels hide the floor edges
function glazedScreen(P, F, W) {
  const g = P.g('frame'), gl = P.g('winGlass'), h = AL.bar / 2, o0 = -AL.set - AL.hd, o1 = -AL.set + AL.hd, V = { top: false }, H = { bottom: true, px: false, nx: false };
  const y0 = W.sill, y1 = W.head, holes = W.holes, grey = W.grey, a0 = W.a0 + (W.post.includes('0') ? AL.set : 0), a1 = W.a1 - (W.post.includes('1') ? AL.set : 0);
  const over = (a) => Math.max(y0, ...holes.filter((q) => a > q[0] - 0.02 && a < q[1] + 0.02).map((q) => q[2]));     // over a door the bars start at its head
  const bar = (a, ya, yb) => { if (yb > ya + 0.01) F.box(g, a - h, a + h, ya, yb, o0, o1 + 0.012, V); };
  for (const [a, ya, yb] of W.mu) bar(a, ya, yb);
  for (const [a, s, c] of [[a0, 1, '0'], [a1, -1, '1']]) if (!W.post.includes(c)) bar(a + s * h, over(a + s * h), y1);
  for (const [y, b0, b1] of W.tr) F.box(g, Math.max(a0, b0), Math.min(a1, b1), y - h, y + h, o0, o1, H);
  if (!W.joint.includes('t')) F.box(g, a0, a1, y1 - AL.bar, y1, o0, o1, H);
  if (!W.joint.includes('b')) { const e = [a0, ...holes.flatMap((q) => [q[0], q[1]]), a1]; for (let i = 0; i < e.length; i += 2) if (e[i + 1] > e[i] + 0.02) F.box(g, e[i], e[i + 1], y0, y0 + AL.bar, o0, o1, H); }
  for (const [b0, b1, ya, yb, w] of W.vents || []) sashFrame(F, g, b0, b1, ya, yb, w);
  if (W.post && F.ns) for (const [c, a] of [['0', a0], ['1', a1]]) if (W.post.includes(c)) F.box(g, a - 0.075, a + 0.075, y0, y1, -AL.set - 0.075, -AL.set + 0.085, V);   // the corner post, drawn once
  const as = cutsOf([a0, a1, ...holes.flatMap((q) => [q[0], q[1]]), ...grey.flatMap((q) => [q[0], q[1]])], a0, a1), ys = cutsOf([y0, y1, ...holes.map((q) => q[2]), ...grey.flatMap((q) => [q[2], q[3]])], y0, y1);
  for (let i = 0; i + 1 < as.length; i++) {
    const b0 = as[i], b1 = as[i + 1], m = (b0 + b1) / 2, kind = (y) => (holes.some((q) => m > q[0] && m < q[1] && y < q[2]) ? 0 : (grey.find((q) => m > q[0] && m < q[1] && y > q[2] && y < q[3]) || [0, 0, 0, 0, 1])[4] || 'x:spandrel');
    for (let j = 0; j + 1 < ys.length; j++) {
      const k = kind((ys[j] + ys[j + 1]) / 2), ya = ys[j]; while (j + 2 < ys.length && kind((ys[j + 1] + ys[j + 2]) / 2) === k) j++;
      const yb = ys[j + 1];
      if (k === 1) gl.face([F.p(b0, -AL.set, ya), F.p(b1, -AL.set, ya), F.p(b1, -AL.set, yb), F.p(b0, -AL.set, yb)], 1, F.p(m, -AL.set - 1, (ya + yb) / 2));
      else if (k) F.box(P.g(k), b0 + 0.012, b1 - 0.012, ya, yb, -AL.set - 0.03, -AL.set + 0.03, { top: false });
    }
  }
}
// Floors and ceilings end at the room side of the wall: here they run on to the glass. Outside the screen stands on a stone sill
function screenEdges(L, P, F, W) {
  const o0 = -W.depth, o1 = -AL.set - AL.hd + 0.01, a0 = W.a0 + (W.post.includes('0') ? AL.set : 0), a1 = W.a1 - (W.post.includes('1') ? AL.set : 0);
  const spans = (q, h) => { // the room behind, along the wall; doors have a threshold of their own
    const r = q.rect; if (!r) return []; const t = F.p(0, o0 - 0.06, 0), [c0, c1, b0, b1] = F.ns ? [r[2], r[3], r[0], r[1]] : [r[0], r[1], r[2], r[3]], at = F.ns ? t.z : t.x;
    if (at < c0 || at > c1) return [];
    let s = [[Math.max(a0, b0 - 0.3), Math.min(a1, b1 + 0.3)]];
    if (h) for (const [h0, h1] of W.holes) s = s.flatMap(([p, q2]) => (h1 <= p || h0 >= q2 ? [[p, q2]] : [[p, h0], [h1, q2]]));
    return s.filter(([p, q2]) => q2 > p + 0.02);
  };
  const quad = (fn, g, p, q, y) => { const m = F.p(p, o0, y), n = F.p(q, o1, y); fn(g, Math.min(m.x, n.x), Math.max(m.x, n.x), Math.min(m.z, n.z), Math.max(m.z, n.z), y); };
  for (const f of L.floors) if (f.room !== 'door' && Math.abs(f.y - W.sill) < 0.02) for (const [p, q] of spans(f, true)) {
    quad(quadUp, P.g(finishOf(f.type)[1]), p, q, f.y + 0.004);
    if (f.y > 1) F.box(P.g('f:slab'), p, q, f.y - 0.3, f.y - 0.004, o0, o1, { top: false, bottom: true });
  }
  for (const c of L.ceils) if (c.y > W.sill + 2 && c.y < W.head + 0.1) for (const [p, q] of spans(c, false)) quad(quadDown, P.g(finishOf(c.type)[2]), p, q, c.y);
  landings(P, W, spans, o0, o1);
  if (L.id === 'G' && !W.joint.includes('b')) { const e = [a0, ...W.holes.flatMap((q) => [q[0], q[1]]), a1], y0 = W.sill; for (let i = 0; i < e.length; i += 2) if (e[i + 1] > e[i] + 0.02) { F.box(P.g('x:sill'), e[i], e[i + 1], y0 - (y0 > 1 ? 0.04 : 0.6), y0 + 0.012, o1, 0.02); if (Math.abs(y0) < 0.1) F.box(P.g('fascia'), e[i], e[i + 1], -0.6, 0.1, -0.02, 0.03); } }     // with a kerb up to the paving
}
// half landings of a staircase behind the glass reach it too
function landings(P, W, spans, o0, o1) {
  const F = wallAxes(W.dir, W.plane);
  for (const st of BLD.stairs) for (const l of st.landings) if (l[0] !== 'c' && l[4] > W.sill - 0.02 && l[4] < W.head) for (const [p, q] of spans({ rect: l }, false)) {
    if (l[4] < W.sill + 0.02 && W.holes.some((h) => h[0] < p + 0.1 && h[1] > q - 0.1)) continue;      // a door: it has a threshold of its own
    F.box(P.g('c:plaster'), p, q, l[4] - 0.25, l[4] - 0.006, o0, o1, { top: false, bottom: true }); F.box(P.g('tread'), p, q, l[4] - 0.006, l[4], o0, o1);
  }
}
// Classroom window: one letter per light from the low coordinate up. c: casement with a top-hung vent over it, v: fixed light over
// a bottom-hung vent, f: fixed, o: opening light of the full height, n: narrow light with a transom, on the second floor with a vent over it, p: grey panel, e: door leaf, d: door of the terrace with a fanlight (its leaf is drawn here)
function ribbonWindow(L, P, F, W) {
  const code = W.pat.slice(3), g = P.g('frame'), fw = 0.055, s0 = W.sill, s1 = W.head, o0 = -AL.set - 0.04, o1 = -AL.set + 0.04, V = { top: false }, H = { bottom: true, px: false, nx: false };
  const es = [W.a0, ...W.mu.map((q) => q[0]), W.a1], mid = (W.a0 + W.a1) / 2, h = 0.032;
  F.box(g, W.a0, W.a0 + fw, s0, s1, o0, o1, V); F.box(g, W.a1 - fw, W.a1, s0, s1, o0, o1, V);
  F.box(g, W.a0 + fw, W.a1 - fw, s1 - fw, s1, o0, o1, H); F.box(g, W.a0 + fw, W.a1 - fw, s0, s0 + fw, o0, o1, H);
  for (const a of es.slice(1, -1)) F.box(g, a - h, a + h, s0 + fw, s1 - fw, o0, o1, V);
  const sash = (...q) => sashFrame(F, g, ...q);
  [...code].forEach((c, i) => {
    const b0 = es[i] + (i ? h : fw), b1 = es[i + 1] - (i + 2 < es.length ? h : fw), yt = c === 'c' ? L.y + 2.42 : c === 'v' ? L.y + 1.575 : c === 'n' ? L.y + (L.id === 'S' ? 1.75 : 1.575) : c === 'd' ? L.y + 2.41 : 0;
    if (yt) F.box(g, b0, b1, yt - h, yt + h, o0, o1, H);
    if (c === 'p') F.box(P.g('x:spandrel'), b0, b1, s0 + fw, s1 - fw, -AL.set - 0.03, -AL.set + 0.03, V);
    if (c === 'o') sash(b0, b1, s0 + fw, s1 - fw);
    if (c === 'c') { sash(b0, b1, s0 + fw, yt - h); sash(b0, b1, yt + h, s1 - fw); }
    if (c === 'v') sash(b0, b1, s0 + fw, yt - h);
    if (c === 'n' && L.id === 'S') sash(b0, b1, yt + h, s1 - fw);
    if (c === 'd' || c === 'e') { // the hinges are at the end next to the wall
      const a = i || es.length < 3 ? b0 + 0.045 : b1 - 0.045, t = c === 'd' ? yt - h : s1 - fw; sash(b0, b1, s0 + 0.02, t, 0.09);
      for (const o of [o0 - 0.05, o1 + 0.02]) F.box(P.g('rail'), a - 0.012, a + 0.012, s0 + 0.95, s0 + 1.09, o, o + 0.025, { bottom: true });
    }
  });
  P.g('winGlass').face([F.p(W.a0, -AL.set, s0), F.p(W.a1, -AL.set, s0), F.p(W.a1, -AL.set, s1), F.p(W.a0, -AL.set, s1)], 1, F.p(mid, -AL.set - 1, (s0 + s1) / 2));
  if (s0 - L.y < 0.3 || code === 'd' || code === 'e') return;
  F.sweep(g, W.a0 - 0.08, W.a1 + 0.08, [[-0.11, s0 + 0.014], [0.05, s0 - 0.012], [0.05, s0 - 0.08], [0.0, s0 - 0.08]]);       // pressed sill with its drip edge
  F.box(P.g('frameWhite'), W.a0 - 0.04, W.a1 + 0.04, s0, s0 + 0.025, -W.depth - 0.05, o0, { bottom: true });                  // window board
}
// ---- on the walls. holes: door openings [from, to, head]
function wallPanel(L, p) {
  const F = wallAxes(p.dir, p.plane), mid = (p.a0 + p.a1) / 2, P = spart(L.id, F.ns ? mid : p.plane, F.ns ? p.plane : mid);
  WALL_PANEL[p.mat](P, F, p);
}
// pieces of a rectangle that are left beside and over the holes: [from, to, foot, top, joint at the low end, joint at the high end]
function besideHoles(a0, a1, y0, y1, holes) {
  let out = [[a0, a1, y0, y1, 1, 1]];
  for (const [h0, h1, hy] of holes) out = out.flatMap((q) => {
    if (h1 <= q[0] || h0 >= q[1] || hy <= q[2]) return [q];
    const r = [];
    if (h0 > q[0] + 0.01) r.push([q[0], h0, q[2], q[3], q[4], 0]);
    if (h1 < q[1] - 0.01) r.push([h1, q[1], q[2], q[3], 0, q[5]]);
    if (hy < q[3]) r.push([Math.max(h0, q[0]), Math.min(h1, q[1]), hy, q[3], h0 <= q[0] ? q[4] : 0, h1 >= q[1] ? q[5] : 0]);
    return r;
  });
  return out;
}
const WALL_PANEL = {
  // storey-high cladding sheets with open joints before a dark ground; dark metal lining round the doors
  clad(P, F, p) {
    const sheet = P.g(p.col || 'x:fibre'), back = P.g('fascia'), holes = p.holes || [], e = 0.006, g = P.g('frame'), as = [p.a0, ...cutsOf(p.mu, p.a0 + 0.1, p.a1 - 0.1), p.a1];
    for (const q of besideHoles(p.a0, p.a1, p.y0, p.y1, holes)) F.box(back, q[0], q[1], q[2], q[3], 0, 0.016, { bottom: true });
    for (let i = 0; i + 1 < as.length; i++) for (const q of besideHoles(as[i], as[i + 1], p.y0, p.y1, holes)) F.box(sheet, q[0] + e * q[4], q[1] - e * q[5], q[2] + (q[2] === p.y0 ? e : 0), q[3] - e, 0.016, 0.036, { bottom: true });
    if (p.col) F.box(g, p.a0, p.a1, p.y0 - 0.02, p.y0 + 0.012, -0.02, 0.055, { bottom: true });      // drip over the screen below
    for (const [h0, h1, hy] of holes) {
      for (const [b0, b1] of [[h0 - 0.06, h0 + 0.02], [h1 - 0.02, h1 + 0.06]]) F.box(g, b0, b1, 0, hy + 0.06, -0.1, 0.05, { top: false });
      F.box(g, h0 + 0.02, h1 - 0.02, hy - 0.02, hy + 0.06, -0.1, 0.05, { bottom: true });
    }
  },
  granite(P, F, p) { F.box(P.g('x:stone'), p.a0, p.a1, p.y0, p.y1, 0, 0.05); },
  // grey infill panels in the framing of the screen they carry on
  infill(P, F, p) {
    const g = P.g('frame'), h = AL.bar / 2;
    F.box(P.g('x:spandrel'), p.a0, p.a1, p.y0, p.y1, 0, 0.014);
    for (const a of [p.a0 + h, ...p.mu, p.a1 - h]) F.box(g, a - h, a + h, p.y0, p.y1, 0, 0.045);
    for (const y of [...p.tr, p.y1 - h]) F.box(g, p.a0, p.a1, y - h, y + h, 0, 0.035, { bottom: true });
  },
  // upright boards of the cladding between the windows, 0.2 m wide, on a dark ground, with a sill under them
  board(P, F, p) {
    const n = Math.round((p.a1 - p.a0) / 0.2), w = (p.a1 - p.a0) / n, g = P.g('x:fibre');
    F.box(P.g('fascia'), p.a0, p.a1, p.y0, p.y1, 0, 0.018, { bottom: true });
    for (let k = 0; k < n; k++) F.box(g, p.a0 + k * w + 0.005, p.a0 + (k + 1) * w - 0.005, p.y0 + 0.01, p.y1 - 0.01, 0.018, 0.038, { bottom: true });
    F.box(P.g('frame'), p.a0 - 0.02, p.a1 + 0.02, p.y0 - 0.03, p.y0, 0, 0.055, { bottom: true });
  },
  // downpipe from a hopper under the edge of the roof to a shoe over the ground; y0 is only a lower limit
  pipe(P, F, p) {
    const g = P.g('fascia'), m = (p.a0 + p.a1) / 2, h = (p.a1 - p.a0) / 2, o0 = 0.045, o1 = 0.045 + 2 * h * 0.8, e = F.p(m, 0.1, 0), y0 = Math.max(p.y0, groundHeight(e.x, e.z) + 0.05);
    F.box(g, p.a0, p.a1, y0 + 0.1, p.y1 - 0.2, o0, o1, { top: false });
    F.box(g, m - 0.13, m + 0.13, p.y1 - 0.24, p.y1, 0, 0.2, { bottom: true });                                              // hopper
    F.box(g, p.a0, p.a1, y0 + 0.03, y0 + 0.12, o0, o1 + 0.09, { bottom: true });                                            // shoe
    for (let y = y0 + 0.5; y < p.y1 - 0.4; y += 1.9) F.box(g, p.a0 - 0.02, p.a1 + 0.02, y, y + 0.045, 0, o1 + 0.008, { bottom: true });       // brackets
  },
  joint(P, F, p) { F.box(P.g('x:cap'), p.a0, p.a1, p.y0, p.y1, 0, 0.005, { bottom: true }); },
};
// top of the dark plinth of the rendered walls: on the south side the level of the ground floor, none at the porch there
const plinthTop = (dir, x, z) => (z > -47.2 ? 0.3 : x > 40.5 && x < 44 && z < -48.01 ? -1.05 : 0.03);
// metal leaf with louvres: the blades are more boxes in the mesh of the door leaves
const LOUVRES = 14;
function louvres(lf, out, M) { // a dark sheet behind the blades, in the frame of a glazed leaf. out: side of the leaf that looks outside
  const put = (i, y, z, h, d, tilt) => DOOR_IM.leaf.setMatrixAt(i, _dm4.multiplyMatrices(M, _dm3.makeRotationX(tilt).setPosition(0.1, y, z).scale(_ds.set(lf.width - 0.2, h, d))));
  put(lf.i, 0.1 * lf.h, -0.02 * out, 0.86 * lf.h, 0.008, 0);
  for (let k = 0; k < LOUVRES; k++) put(lf.lv + k, (0.12 + (0.83 * k) / LOUVRES) * lf.h, 0.032 * out, 0.09, 0.006, -0.55 * out);
}
const _dm4 = new THREE.Matrix4();
// downpipes from the eaves of the mono-pitch roofs, where the elevations draw them
const EAVES_PIPES = { E: [-47.3, -31.7, -15.85, -0.3], S: [14.5, 18.35, 26.2, 34.15, 39.35] };
// flat roof of the porch before the atrium stairs, and pressed copings on it and on its side walls
function porchRoof() {
  const P = spart('G', 42, -48.5), g = P.g('frame'), [x0, x1, z0, z1, y] = [40.6, 43.95, -48.85, -48.0, 1.75];
  P.g('flatRoof').box(x0 + 0.01, x1 - 0.01, 1.32, y + 0.012, z0 + 0.01, z1);
  g.box(x0 - 0.03, x1 + 0.03, y - 0.03, y + 0.05, z0 - 0.03, z0 + 0.1, undefined, { bottom: true });
  for (const [a, b, h] of [[x0 - 0.03, x0 + 0.1, z1], [x1 - 0.1, x1 + 0.03, z1]]) g.box(a, b, y - 0.03, y + 0.05, z0 + 0.1, h, undefined, { bottom: true });
  for (const a of [x0, x1 - 0.5]) g.box(a - 0.03, a + 0.53, y - 0.03, y + 0.05, -49.58, z0 - 0.03, undefined, { bottom: true });
}
// middle rail of a glazed leaf; v: where it lies, as a part of the height (1: as in the kept buildings)
const leafRail = (v) => (v === 1 ? LEAF_RAIL : v === 2 ? LEAF_MID : new THREE.Matrix4().makeScale(0.79, 0.04, 1).setPosition(0.105, v, 0));

// ---------------------------------------------------------------------------
// The school, built from the planning drawings. BLD is generated from traced
// plans of every floor (Galway Co. Co. planning file 22/302, drawings 1110-1140).
// ---------------------------------------------------------------------------
const BLD = /*__BLD__*/null;
const LVL = {}; for (const L of BLD.levels) LVL[L.id] = L;
const LEVEL_LABEL = { G: 'Ground floor', E: 'First floor', F: 'First floor', S: 'Second floor' };
const FLOOR_OF_LEVEL = { G: 0, E: 1, F: 1, S: 2 };
const FL = [0, 3.825, 7.65];

const SCHOOL = { doors: [], lifts: [], surfaces: [], rooms: [], lightCount: 0 };
function inBuildingFoot(x, z, pad = 0) {
  for (const f of LVL.G.foot) if (x > f[0] + pad && x < f[1] - pad && z > f[2] + pad && z < f[3] - pad) return true;
  for (const C of LVL.G.curved) if ((x - C.cx) ** 2 + (z - C.cz) ** 2 < (C.r1 - pad) ** 2) return true;
  return false;
}
// the kept special needs wing and its stair tower; the link beside them is new (as wing() in trace/gen.py)
const oldWing = (x, z) => z < -7.05 && (x > (z > -30.45 ? 74.0 : 74.55) || (x > 71.3 && z < -35.95) || (x > 68.9 && z > -33.73 && z < -30.45));
const existingAt = (lv, x, z) => (lv === 'G' && x > 36.9 && z > -7.3) || oldWing(x, z);
const SPARTS = {};
function spart(lv, x, z, tag = '') {
  const ex = existingAt(lv, x, z);
  const key = ex ? 'x' : 'n'; tag = '';
  if (!SPARTS[key]) SPARTS[key] = new Part((ex ? 'Existing_Buildings' : 'New_Building') + (tag ? '_' + tag : ''), ex ? G.existing : G.newBuild);
  return SPARTS[key];
}
const quadUp = (gb, x0, x1, z0, z1, y) => gb.face([V3(x0, y, z1), V3(x1, y, z1), V3(x1, y, z0), V3(x0, y, z0)], undefined, V3((x0 + x1) / 2, y - 1, (z0 + z1) / 2));
const quadDown = (gb, x0, x1, z0, z1, y, uvOff = null) => gb.face([V3(x0, y, z0), V3(x1, y, z0), V3(x1, y, z1), V3(x0, y, z1)], undefined, V3((x0 + x1) / 2, y + 1, (z0 + z1) / 2), uvOff);
// setting out of a 600 mm ceiling grid in a room, as a ceiling fixer does: a bar or a tile on the centre line, whichever
// leaves the wider cut tile at the walls (in a corridor always a tile, so the lights run down the middle)
const TILE_C = 0.6;
function gridLine(a0, a1) {
  const h = (a1 - a0) / 2, c = (a0 + a1) / 2;
  return h < 1.6 || (h + TILE_C / 2) % TILE_C > (h % TILE_C) + 0.01 ? c + TILE_C / 2 : c;
}
// height of a ceiling at z: the rooms of the second floor have theirs parallel to the roof
// The grid of one ceiling [x, z]. Where ceilings run on into each other with no wall between, the lines run on too: the longest corridor with
// one row of lights keeps its lights in the middle, the others follow it (each direction on its own: only lines that cross the joint matter)
const GRIDS = new Map();
function ceilGrid(c) {
  if (!GRIDS.size) {
    const C = BLD.levels.flatMap((L) => L.ceils.filter((q) => q.rect && !q.slope && finishOf(q.type)[2] === 'c:tile').map((q) => [q, L])), size = (q, k) => q.rect[k * 2 + 1] - q.rect[k * 2];
    const wall = (L, k, at, u, y) => L.faces.some((f) => (f[0] === 'N' || f[0] === 'S') === (k === 0) && Math.abs(f[1] - at) < 0.35 && f[2] < u && f[3] > u && f[4].some(([y0, y1]) => y0 < y - 0.1 && y1 > y - 0.1));
    const runsOn = ([p, L], [q, M], k) => Math.abs(p.y - q.y) < 0.01 && [0, 1].some((e) => {
      const n = 1 - k, at = p.rect[n * 2 + e], a = Math.max(p.rect[k * 2], q.rect[k * 2]), b = Math.min(p.rect[k * 2 + 1], q.rect[k * 2 + 1]);
      return Math.abs(at - q.rect[n * 2 + 1 - e]) < 0.03 && b - a > 0.3 && [0.2, 0.5, 0.8].some((t) => { const u = a + (b - a) * t; return !wall(L, k, at, u, p.y) && !wall(M, k, at, u, p.y); });
    });
    for (const [q] of C) GRIDS.set(q, [gridLine(q.rect[0], q.rect[1]), gridLine(q.rect[2], q.rect[3])]);
    for (const k of [0, 1]) {
      const first = ([q]) => (size(q, k) < 3.2 && size(q, 1 - k) >= size(q, k) ? 1000 + size(q, 1 - k) : size(q, 0) * size(q, 1)), done = new Set();
      for (const s of [...C].sort((p, q) => first(q) - first(p))) if (!done.has(s)) for (const Q = [s]; Q.length;) {
        const p = Q.shift(); done.add(p);
        for (const q of C) if (!done.has(q) && runsOn(p, q, k)) { GRIDS.get(q[0])[k] = GRIDS.get(p[0])[k]; done.add(q); Q.push(q); }
      }
    }
  }
  return GRIDS.get(c) || [gridLine(c.rect[0], c.rect[1]), gridLine(c.rect[2], c.rect[3])];
}
const ceilAt = (c, z) => (c.slope ? c.slope[0] + (c.slope[1] - c.slope[0]) * clamp((z - c.rect[2]) / (c.rect[3] - c.rect[2]), 0, 1) : c.y);
const onTile = (a, line) => line + TILE_C * (Math.floor((a - line) / TILE_C) + 0.5);
function addFace(gb, dir, line, a0, a1, y0, y1) {
  if (dir === 'N' || dir === 'S') {
    const zi = line + (dir === 'N' ? -0.4 : 0.4);
    gb.face([V3(a0, y0, line), V3(a1, y0, line), V3(a1, y1, line), V3(a0, y1, line)], undefined, V3((a0 + a1) / 2, (y0 + y1) / 2, zi));
  } else {
    const xi = line + (dir === 'W' ? -0.4 : 0.4);
    gb.face([V3(line, y0, a0), V3(line, y0, a1), V3(line, y1, a1), V3(line, y1, a0)], undefined, V3(xi, (y0 + y1) / 2, (a0 + a1) / 2));
  }
}
// half a disc towards -x: floor, half landing and roof in the round end of the stair tower
function halfDisc(gb, cx, cz, r, y, up = true, seg = 30) {
  const at = (k) => { const a = Math.PI * (0.5 + k / seg); return V3(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); };
  for (let k = 0; k < seg; k++) gb.face([V3(cx, y, cz), at(k), at(k + 1)], undefined, V3(cx, y + (up ? -1 : 1), cz));
}
function faceKey(mname) {
  if (mname.startsWith('ext:')) return 'x:' + mname.slice(4);
  if (mname === 'reveal') return 'x:reveal';
  return finishOf(mname.slice(4))[0];
}

const wayFinish = (L, d) => finishOf((L.rooms.find((r) => d.rooms.includes(r.code)) || { type: 'corridor' }).type)[0]; // paint of the room beside an open doorway
// ---------------------------------------------------------------- walls
const openWay = (L, x, z) => L.doors.find((d) => d.kind === 'open' && x > d.box[0] - 0.02 && x < d.box[1] + 0.02 && z > d.box[2] - 0.02 && z < d.box[3] + 0.02);
// height over which the side of a wall is outdoors: the top of the building next to it (99: the check does not apply, no building there)
function outsideFrom(dir, line, a0, a1) {
  const n = dir === 'N' || dir === 'W' ? 0.06 : -0.06, m = (a0 + a1) / 2, [x, z] = dir === 'N' || dir === 'S' ? [m, line + n] : [line + n, m];
  let top = -99; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > top) top = f[4];
  return top > 0 ? top : 99;
}
// top of a wall with the roof lying on it: never seen, and its edge came through the outside of the wall as a dotted line
const underRoof = (y, x, z) => BLD.levels.some((M) => M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y - 0.02 && f[4] < y + 0.4))
  && !BLD.levels.some((M) => M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y + 0.4));
function buildWalls() {
  // neighbouring pieces lap over each other by 2 mm: without it the dark behind the wall shows in the joints as dotted lines. Where a piece
  // ends under a floor of the storey above it stops a centimetre short of it, or its edge draws a light line across that floor
  const upper = BLD.levels.flatMap((L) => L.floors.filter((f) => f.rect && f.y > 2)), e = 0.002;
  const wallPiece = (gb, dir, line, a0, a1, y0, y1) => {
    const ns = dir === 'N' || dir === 'S', low = []; let rest = [[a0, a1]];
    for (const { y, rect: [x0, x1, z0, z1] } of upper) {
      if (Math.abs(y - y1) > 0.003 || !(ns ? line > z0 && line < z1 : line > x0 && line < x1)) continue;
      const s = Math.max(a0, ns ? x0 : z0), t = Math.min(a1, ns ? x1 : z1); if (t - s < 0.001) continue;
      low.push([s, t]); rest = rest.flatMap(([p, q]) => [[p, Math.min(q, s)], [Math.max(p, t), q]]).filter(([p, q]) => q - p > 0.001);
    }
    for (const [p, q] of low) addFace(gb, dir, line, p - e, q + e, y0, y1 - 0.01);
    for (const [p, q] of rest) addFace(gb, dir, line, p - e, q + e, y0, y1 + e);
  };
  for (const L of BLD.levels) {
    for (const [dir, line, a0, a1, ivs, mi] of L.faces) {
      const mx = dir === 'N' || dir === 'S' ? (a0 + a1) / 2 : line, mz = dir === 'N' || dir === 'S' ? line : (a0 + a1) / 2;
      const way = BLD.mats[mi] === 'reveal' && openWay(L, mx, mz); // an open doorway inside: painted like the room, not rendered
      const key = way ? wayFinish(L, way) : faceKey(BLD.mats[mi]);
      const P = spart(L.id, mx, mz);
      for (const [y0, y1] of ivs) {
        if (key === 'x:stone' && L.id === 'G') { stoneFace(P, L, dir, line, a0, a1, y0, y1); continue; }
        if (key === 'x:sen' && inPanelBay(dir, line, a0, a1, y0, y1)) continue;     // a panel stands in the frame of the window there
        const free = isInteriorKey(key) && a1 - a0 > 0.25 ? outsideFrom(dir, line, a0, a1) : 99;
        if (y1 > free + 0.3) { // it stands over the roof next to it: outdoors from there on
          if (free > y0 + 0.01) addFace(gbFor(P, key), dir, line, a0 - 0.002, a1 + 0.002, y0 - 0.002, free + 0.002);
          addFace(P.g('x:' + facadeStyle(L.id, mx, mz)), dir, line, a0 - 0.002, a1 + 0.002, Math.max(y0, free) - 0.002, y1 + 0.002); continue;
        }
        const plinth = L.id === 'G' && key.startsWith('x:') && key !== 'x:reveal' && y0 < 0.25 && !(key === 'x:sen' && plainFoot(mx, mz));
        const ptop = key === 'x:sen' ? senPlinth(dir, mx, mz) : key === 'x:stone' ? 0.45 : plinthTop(dir, mx, mz);
        if (plinth) {
          addFace(P.g(ptop > 0.5 ? 'x:plinthDark' : 'x:plinth'), dir, line, a0 - e, a1 + e, y0, Math.min(y1, ptop));
          if (y1 > ptop) wallPiece(gbFor(P, key), dir, line, a0, a1, ptop, y1);
        } else wallPiece(gbFor(P, key), dir, line, a0, a1, y0 - e, y1);
      }
    }
    // skirting along the foot of every painted interior wall (tiled rooms have a coved tile skirting already), returned round the wall ends of open passages
    const wayOf = ([dir, line, a0, a1, , mi]) => { const ns = dir === 'N' || dir === 'S', am = (a0 + a1) / 2; return BLD.mats[mi] === 'reveal' && openWay(L, ns ? am : line, ns ? line : am); };
    const skirted = (f) => { const m = BLD.mats[f[5]], type = m.slice(4), way = wayOf(f); return (way || m.startsWith('int:')) && f[3] - f[2] >= 0.03 && !['void', 'lift', 'plant'].includes(type) && (way ? wayFinish(L, way) : finishOf(type)[0]) !== 'p:tiles'; };
    const turn = new Set(), corner = (dir, x, z, s) => [dir, x.toFixed(2), z.toFixed(2), s].join('|'); // outer corners: there the skirting of the N or S face runs round the end of the other one
    for (const f of L.faces) if ((f[0] === 'W' || f[0] === 'E') && skirted(f)) { const s = f[0] === 'W' ? 1 : -1; turn.add(corner('S', f[1], f[2], s)); turn.add(corner('N', f[1], f[3], s)); }
    for (const F of L.faces) {
      const [dir, line, a0, a1, ivs] = F;
      if (!skirted(F)) continue;
      const ns = dir === 'N' || dir === 'S', nrm = dir === 'N' || dir === 'W' ? 1 : -1, way = wayOf(F);
      const am = (a0 + a1) / 2, px = ns ? am : line + nrm * 0.3, pz = ns ? line + nrm * 0.3 : am;
      const fl = L.floors.find((f) => f.rect && (f.room === 'door') === !!way && px >= f.rect[0] && px <= f.rect[1] && pz >= f.rect[2] && pz <= f.rect[3])
        || (L.id === 'G' && !way && L.curved.some((C) => px > C.cx && px < C.cx + 4.35 && Math.abs(pz - C.cz) < C.r0) && { y: 0 }); // the foot of the stair tower has no floor entry of its own
      if (!fl) { if (!way) rampSkirting(L, dir, line, a0, a1, ivs); continue; }
      const y = fl.y;
      if (!ivs.some(([y0, y1]) => y0 <= y + 0.02 && y1 >= y + 0.12)) continue;
      const P = spart(L.id, ns ? am : line, ns ? line : am), g = P.g('skirting'), t = 0.012, h = 0.1;
      if (ns) g.box(a0 - (turn.has(corner(dir, a0, line, -1)) ? t : 0), a1 + (turn.has(corner(dir, a1, line, 1)) ? t : 0), y, y + h, Math.min(line, line + nrm * t), Math.max(line, line + nrm * t), undefined, nrm > 0 ? { nz: false } : { pz: false });
      else g.box(Math.min(line, line + nrm * t), Math.max(line, line + nrm * t), y, y + h, a0, a1, undefined, nrm > 0 ? { nx: false } : { px: false });
    }
    for (const [kind, y, x0, x1, z0, z1] of L.caps) {
      const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2);
      if (kind === 'soffit') quadDown(P.g('x:reveal'), x0, x1, z0, z1, y);
      else if (kind === 'sill') quadUp(P.g('x:sill'), x0, x1, z0, z1, y);
      else if (!underRoof(y, (x0 + x1) / 2, (z0 + z1) / 2)) quadUp(P.g('x:cap'), x0, x1, z0, z1, y);
    }
    // the round end of the stair tower, smooth: a blank wall (plans and survey), at the top its parapet, coping and roof
    for (const C of L.curved) {
      const P = spart(L.id, C.cx - 1, C.cz), roof = !BLD.levels.some((M) => M.y > L.y + 0.3 && M.curved.length), cope = TOWER_COPE, rim = C.y1 + (roof ? cope.h : 0);
      // the round pieces lap 5 mm over the straight ones: light came through the joints as rows of dots
      const segs = C.segs.map(([s0, s1]) => [s0 - 0.2, s1 + 0.2]), disc = (key, r, y, up) => halfDisc(P.g(key), C.cx + 0.005, C.cz, r + 0.01, y, up);
      const ring = (g, ra, ya, rb, yb, inR, inY) => {
        for (const [s0, s1] of segs) for (let k = 0, n = Math.max(2, Math.round((s1 - s0) / 6)); k < n; k++) {
          const at = (q, r, y) => { const a = ((s0 + ((s1 - s0) * q) / n) * Math.PI) / 180; return V3(C.cx + Math.cos(a) * r, y, C.cz + Math.sin(a) * r); };
          g.face([at(k, ra, ya), at(k + 1, ra, ya), at(k + 1, rb, yb), at(k, rb, yb)], undefined, at(k + 0.5, inR, inY));
        }
      };
      const wall = (g, r, ya, yb, inR) => ring(g, r, ya, r, yb, inR, (ya + yb) / 2);
      wall(P.g('x:sen'), C.r1, C.y0, rim, 0);
      if (L.id === 'G') { const [[, ya], [o, yb], [, yc]] = FOOT_BEAD; ring(P.g('x:sen'), C.r1, ya, C.r1 + o, yb, 0, 0); ring(P.g('x:sen'), C.r1 + o, yb, C.r1, yc, 0, 9); }
      wall(gbFor(P, finishOf('stair')[0]), C.r0, C.y0, C.y1, 9);
      if (L.id === 'G') { const g = P.g('skirting'), r = C.r0 - 0.012; wall(g, r, 0, 0.1, 9); ring(g, r, 0.1, C.r0, 0.1, C.r0, 0); } // its skirting, seen under the half landing
      if (!roof) continue;
      const g = P.g(cope.mat), a = C.r1 + cope.o, b = C.r1 - 0.32 - cope.o;
      wall(P.g('x:sen'), C.r1 - 0.32, C.y1, rim, 9);
      wall(g, a, rim, rim + cope.t, 0); ring(g, a, rim + cope.t, b, rim + cope.t, C.r1, 0); wall(g, b, rim, rim + cope.t, 9); ring(g, a, rim, C.r1, rim, C.r1, 99);
      disc('flatRoof', C.r1 - 0.32, C.y1 + 0.03); disc(finishOf('stair')[2], C.r0, C.y1 - 0.35, false);
    }
  }
}
// walls that stop below the ceiling, along a line of points: painted sides, a capping on top
function buildLowWalls() {
  for (const L of BLD.levels) for (const [t, y0, y1, pts] of L.low || []) {
    const P = spart(L.id, pts[0][0], pts[0][1]), n = pts.length, dir = (k) => { const d = V3(pts[k + 1][0] - pts[k][0], 0, pts[k + 1][1] - pts[k][1]); return d.normalize(); };
    const off = (k, w) => { // the point k moved sideways by w, mitred at the corners
      const a = k > 0 ? dir(k - 1) : dir(k), b = k < n - 1 ? dir(k) : a, m = V3(-(a.z + b.z), 0, a.x + b.x).normalize(), c = m.x * -a.z + m.z * a.x;
      return V3(pts[k][0] + (m.x * w) / c, 0, pts[k][1] + (m.z * w) / c);
    };
    const band = (g, w, ya, yb) => {
      for (let k = 0; k < n - 1; k++) for (const sd of [-1, 1]) {
        const A = off(k, (sd * w) / 2), B = off(k + 1, (sd * w) / 2), m = V3((pts[k][0] + pts[k + 1][0]) / 2, (ya + yb) / 2, (pts[k][1] + pts[k + 1][1]) / 2);
        g.face([A.clone().setY(ya), B.clone().setY(ya), B.clone().setY(yb), A.clone().setY(yb)], undefined, m);
      }
      for (const k of [0, n - 1]) { const A = off(k, -w / 2), B = off(k, w / 2), d = dir(Math.min(k, n - 2)); g.face([A.clone().setY(ya), B.clone().setY(ya), B.clone().setY(yb), A.clone().setY(yb)], undefined, V3(pts[k][0], (ya + yb) / 2, pts[k][1]).addScaledVector(d, k ? -1 : 1)); }
    };
    const lid = (g, w, y, up) => { for (let k = 0; k < n - 1; k++) g.face([off(k, -w / 2), off(k + 1, -w / 2), off(k + 1, w / 2), off(k, w / 2)].map((q) => q.setY(y)), undefined, V3(pts[k][0], y + (up ? -1 : 1), pts[k][1])); };
    band(gbFor(P, 'p:white'), t, y0, y1 - 0.03);
    band(P.g('skirting'), t + 0.03, y1 - 0.03, y1); lid(P.g('skirting'), t + 0.03, y1, true); lid(P.g('skirting'), t + 0.03, y1 - 0.03, false);
  }
}

// ---------------------------------------------------------------- windows
const LEAF_RGB = new THREE.Color('#c09468').toArray(); // timber door leaves
const WIN_PITCH = { group: 1.25, curtain: 1.5, clerestory: 2.4, screen: 1.2, slot: 99, high: 99, old: 0.8, sen: 1.3, std: 0.9 };
function buildWindows() {
  for (const L of BLD.levels) {
    for (const W of L.windows) {
      if (W.pat) { (W.pat.startsWith('al:') ? newWindow : retainedWindow)(L, W); continue; }
      const ns = W.dir === 'N' || W.dir === 'S';
      const nrm = W.dir === 'N' ? V3(0, 0, 1) : W.dir === 'S' ? V3(0, 0, -1) : W.dir === 'W' ? V3(1, 0, 0) : V3(-1, 0, 0);
      const along = ns ? V3(1, 0, 0) : V3(0, 0, 1);
      const P = spart(L.id, ns ? (W.a0 + W.a1) / 2 : W.plane, ns ? W.plane : (W.a0 + W.a1) / 2);
      const view = W.kind === 'view', white = view || W.style === 'stone' || W.style === 'sen'; // view = glazed panel in an internal wall
      const fk = white ? 'frameWhite' : 'frame';
      const inset = view ? W.depth / 2 : W.style === 'stone' ? Math.min(0.2, W.depth * 0.35) : Math.min(0.14, W.depth * 0.4);
      const len = W.a1 - W.a0, h = W.head - W.sill, mid = (W.a0 + W.a1) / 2, ym = (W.sill + W.head) / 2;
      const pt = (a, y, off) => (ns ? V3(a, y, W.plane - nrm.z * off) : V3(W.plane - nrm.x * off, y, a));
      if (W.leaf) { // thin fixed panel beside a room door: made like the door leaf, with the same tall vision glass
        const bx = (key, a, y, hu, hv, hd) => P.g(key).obox(pt(a, y, inset), along, nrm, hu, hv, hd), fw = 0.05, gw = Math.max(0.1, len * 0.1);
        for (const a of [W.a0 + fw / 2, W.a1 - fw / 2]) bx(fk, a, ym, fw / 2, h / 2, W.depth / 2);
        bx(fk, mid, W.head - fw / 2, len / 2, fw / 2, W.depth / 2);
        P.g('p:paint').col = LEAF_RGB;
        const y0 = W.sill + 0.005, g0 = W.sill + 0.9, g1 = W.head - 0.35, hl = len / 2 - fw;
        bx('p:paint', mid, (y0 + g0) / 2, hl, (g0 - y0) / 2, 0.022); P.g('p:paint').col = LEAF_RGB;
        bx('p:paint', mid, (g1 + W.head - fw) / 2, hl, (W.head - fw - g1) / 2, 0.022);
        for (const sg of [-1, 1]) bx('p:paint', mid + sg * (gw + hl) / 2, (g0 + g1) / 2, (hl - gw) / 2, (g1 - g0) / 2, 0.022);
        P.g('doorGlass').face([pt(mid - gw, g0, inset), pt(mid + gw, g0, inset), pt(mid + gw, g1, inset), pt(mid - gw, g1, inset)], 1, pt(mid, ym, inset + 1));
        continue;
      }
      if (W.hatch) { // serving hatch: no glass, steel lining and worktop, the shutter rolled up in its box on the kitchen side
        const bx = (a, y, off, hu, hv, hd) => P.g('rail').obox(pt(a, y, off), along, nrm, hu, hv, hd), D = W.depth;
        for (const a of [W.a0 + 0.02, W.a1 - 0.02]) bx(a, ym, D / 2, 0.02, h / 2, D / 2 + 0.01);
        bx(mid, W.head - 0.02, D / 2, len / 2, 0.02, D / 2 + 0.01); bx(mid, W.sill + 0.015, D / 2, len / 2, 0.015, D / 2 + 0.02);
        bx(mid, W.head + 0.1, D + 0.12, len / 2 + 0.28, 0.13, 0.12);
        for (const a of [W.a0 - 0.03, W.a1 + 0.03]) bx(a, ym, D + 0.03, 0.03, h / 2, 0.03);
        continue;
      }
      P.g('winGlass').face([pt(W.a0, W.sill, inset), pt(W.a1, W.sill, inset), pt(W.a1, W.head, inset), pt(W.a0, W.head, inset)], 1, pt(mid, ym, inset + 1));
      const ft = W.kind === 'curtain' ? 0.07 : 0.06, fd = 0.07;
      const bar = (ac, yc, hu, hv, k = fk) => P.g(k).obox(pt(ac, yc, inset), along, nrm, hu, hv, fd);
      bar(W.a0 + ft / 2, ym, ft / 2, h / 2); bar(W.a1 - ft / 2, ym, ft / 2, h / 2);
      bar(mid, W.head - ft / 2, len / 2, ft / 2); bar(mid, W.sill + ft / 2, len / 2, ft / 2);
      const pitch = WIN_PITCH[W.kind] || 1.2;
      const nm = Math.max(0, Math.round(len / pitch) - 1);
      for (let i = 1; i <= nm; i++) bar(W.a0 + (len * i) / (nm + 1), ym, ft * 0.45, h / 2);
      if (W.kind === 'curtain' || W.kind === 'screen') {
        for (let ty = W.sill + 2.7; ty < W.head - 0.4; ty += 2.7) bar(mid, ty, len / 2, ft * 0.45);
      } else if (W.kind === 'group' || W.kind === 'sen' || W.kind === 'std') {
        bar(mid, W.sill + h * 0.74, len / 2, ft * 0.4);
      } else if (W.kind === 'old') {
        for (const f of [0.36, 0.5, 0.68]) bar(mid, W.sill + h * f, len / 2, f === 0.5 ? 0.04 : 0.016);
      } else if (W.kind === 'slot' && h > 2.4) {
        for (let ty = W.sill + 1.2; ty < W.head - 0.3; ty += 1.2) bar(mid, ty, len / 2, ft * 0.4);
      }
      // sills: external pressed-metal sill and internal window board
      const flo = W.sill - (L.id === 'G' ? 0 : L.y);
      if (view) P.g('frameWhite').obox(pt(mid, W.sill + 0.012, W.depth / 2), along, nrm, len / 2, 0.012, W.depth / 2 + 0.03);
      else if (flo > 0.3) {
        P.g('x:sill').obox(pt(mid, W.sill - 0.02, -0.03), along, nrm, len / 2 + 0.04, 0.02, 0.06);
        P.g('frameWhite').obox(pt(mid, W.sill + 0.012, W.depth - 0.04), along, nrm, len / 2 + 0.05, 0.012, 0.09);
      }
    }
  }
}

// timber cladding panels between window pairs (elevations 2100-2102)
function buildPanels() {
  for (const L of BLD.levels) for (const p of L.panels || []) {
    if (p.mat) { (WALL_PANEL[p.mat] ? wallPanel : fibrePanel)(L, p); continue; }
    const ns = p.dir === 'N' || p.dir === 'S';
    const nrm = p.dir === 'N' ? V3(0, 0, 1) : p.dir === 'S' ? V3(0, 0, -1) : p.dir === 'W' ? V3(1, 0, 0) : V3(-1, 0, 0);
    const along = ns ? V3(1, 0, 0) : V3(0, 0, 1);
    const mid = (p.a0 + p.a1) / 2, ym = (p.y0 + p.y1) / 2;
    const c = ns ? V3(mid, ym, p.plane + nrm.z * 0.035) : V3(p.plane + nrm.x * 0.035, ym, mid);
    // stop under the roof slab where a mono-pitch roof comes down low over this wall
    const [ix, iz] = ns ? [mid, p.plane - nrm.z * 0.2] : [p.plane - nrm.x * 0.2, mid];
    const f = L.foot.find((q) => ix > q[0] && ix < q[1] && iz > q[2] && iz < q[3]);
    const y1 = f ? Math.min(p.y1, f[4] - 0.36) : p.y1;
    if (y1 - p.y0 < 0.3) continue;
    const c2 = c.clone(); c2.y = (p.y0 + y1) / 2;
    const P = spart(L.id, ns ? mid : p.plane, ns ? p.plane : mid);
    P.g('timber').obox(c2, along, nrm, (p.a1 - p.a0) / 2, (y1 - p.y0) / 2, 0.035);
  }
}
// ---------------------------------------------------------------- doors
const DOOR_IM = { leaf: null, glass: null, handle: null };
// movable wall between the hall and the atrium, parked: stacked panels in their two bays, boxed-in track above, floor strip on the closing line
function buildMovableWalls() {
  foldingWalls();
  for (const L of BLD.levels) {
    const st = (L.inner || []).filter((q) => q[5] === 'panels'); if (!st.length) continue;
    const P = spart(L.id, st[0][0], st[0][2]), col = new THREE.Color('#d6d2c6').toArray(), top = st[0][4], n = 5;
    for (const [x0, x1, z0, z1] of st) for (let k = 0; k < n; k++) {
      const t = (z1 - z0) / n, za = z0 + k * t + 0.006, zb = za + t - 0.012;
      P.g('p:paint').col = col; P.g('p:paint').box(x0 + 0.02, x1 - 0.02, L.y + 0.02, top, za, zb);
      for (const xe of [x0, x1 - 0.02]) P.g('rail').box(xe, xe + 0.02, L.y + 0.02, top, za - 0.002, zb + 0.002);
    }
    const zs = st.flatMap((q) => [q[2], q[3]]), a = Math.min(...zs), b = Math.max(...zs), xw = st[0][0] - 0.02;
    P.g('c:plaster').box(xw, xw + 1.25, top, top + 0.4, a - 0.31, b + 0.31);
    P.g('rail').box(xw + 0.08, xw + 0.16, top - 0.015, top, a + 0.6, b - 0.6); P.g('rail').box(xw + 0.09, xw + 0.15, L.y, L.y + 0.006, a + 0.6, b - 0.6);
  }
}
function buildDoors() {
  const leaves = [];
  for (const L of BLD.levels) {
    for (const d of L.doors) {
      const [bx0, bx1, bz0, bz1] = d.box;
      const alongX = d.ax === 'x';
      const P = spart(L.id, (bx0 + bx1) / 2, (bz0 + bz1) / 2);
      const ext = d.ext, lift = d.kind === 'lift', open = d.kind === 'open';
      const [sd0, sd1] = d.side || [0, 0];                 // glazed panels beside the leaves
      const w = (alongX ? bx1 - bx0 : bz1 - bz0) - sd0 - sd1;          // opening width
      const depth = alongX ? bz1 - bz0 : bx1 - bx0;      // wall thickness
      const look = DOOR_LOOK[d.look];                      // doors of the kept buildings
      const fk = look ? look[0] : ext ? 'frame' : lift ? 'steel' : 'frameWhite';
      const u = alongX ? V3(1, 0, 0) : V3(0, 0, 1);
      const nrm = alongX ? V3(0, 0, 1) : V3(1, 0, 0);
      const c = V3((bx0 + bx1) / 2, 0, (bz0 + bz1) / 2).addScaledVector(u, (sd0 - sd1) / 2);
      const pos = (a, y, n) => c.clone().addScaledVector(u, a).addScaledVector(nrm, n).setY(y);
      const H = d.head - d.base;
      if (open) {
        // lined opening: thin linings on the jambs and head
        gbFor(P, wayFinish(L, d)).obox(pos(0, d.head - 0.01, 0), u, nrm, w / 2, 0.012, depth / 2);
        continue;
      }
      // frame / architrave: an external door gets a slim frame at its leaf, and the rest of its (often deep) reveal stays rendered like the wall
      const fw = 0.05;
      const leafN = ext ? (d.out || 1) * (depth / 2 - doorSet(d)) : 0;    // external doors sit near the outer face
      const frameN = d.screen || ext ? 0.06 : depth / 2, fN = ext ? leafN : 0;
      P.g(fk).obox(pos(-w / 2 + fw / 2, d.base + H / 2, fN), u, nrm, fw / 2, H / 2, frameN);
      P.g(fk).obox(pos(w / 2 - fw / 2, d.base + H / 2, fN), u, nrm, fw / 2, H / 2, frameN);
      P.g(fk).obox(pos(0, d.head - fw / 2, fN), u, nrm, w / 2, fw / 2, frameN);
      if (d.screen || (d.top && !ext)) { // glazed fanlight above corridor fire doors and in glazed screens
        const top = d.top || Math.min(d.base + 3.1, retainedCeiling(L, d.x, d.z));
        if (!d.top && top - d.head < 0.4 && !existingAt(L.id, d.x, d.z)) gbFor(P, finishOf('corridor')[0]).obox(pos(0, (d.head + top) / 2, 0), u, nrm, w / 2, (top - d.head) / 2, 0.055); // the wall over a corridor door set
        else {
        P.g('winGlass').face([pos(-w / 2, d.head, 0), pos(w / 2, d.head, 0), pos(w / 2, top, 0), pos(-w / 2, top, 0)], 1, pos(0, d.head + 0.3, 1));
        P.g(fk).obox(pos(0, top, 0), u, nrm, w / 2, 0.04, 0.06);
        P.g(fk).obox(pos(-w / 2 + fw / 2, (d.head + top) / 2, 0), u, nrm, fw / 2, (top - d.head) / 2, 0.06);
        P.g(fk).obox(pos(w / 2 - fw / 2, (d.head + top) / 2, 0), u, nrm, fw / 2, (top - d.head) / 2, 0.06);
        }
      }
      // leaves (instanced, animated)
      const lw = w - 2 * fw - 0.01, lh = H - fw - 0.01;
      const nLeaves = (d.kind === 'double' || d.kind === 'ext2' || lift) ? 2 : 1;
      const door = { L: L.id, d, leaves: [], angle: 0, target: 0, sign: 1, center: pos(0, d.base, leafN), u, nrm, lift, w: lw, ext, pinned: false };
      for (let k = 0; k < nLeaves; k++) {
        const lo = (k === 0) !== !!d.hi;
        const width = nLeaves === 2 && d.split ? lw * (lo ? d.split : 1 - d.split) : lw / nLeaves; // one and a half leaves
        door.leaves.push({ hinge: pos(lo ? -lw / 2 : lw / 2, d.base + 0.005, leafN), dirA: lo ? 1 : -1, width, h: lh });
      }
      door.color = look ? look[1] : ext ? '#3b4045' : lift ? '#aeb3b6' : d.screen ? '#b48a5d' : '#c09468';
      door.framed = look ? look[2] > 0 : !!(ext && d.set && !d.solid);      // d.set: aluminium door of the new building (trace/ext_new.py)
      const shut = !ext && L.rooms.some((q) => (q.type === 'wc' || q.type === 'changing') && (d.rooms || []).includes(q.code)); // toilets and changing rooms: no glass in the door
      door.glass = d.louvre || shut ? 0 : look ? look[2] : ext ? 0.8 : lift ? 0 : d.screen || d.kind === 'double' ? 0.55 : 0.18;
      SCHOOL.doors.push(door);
    }
  }
  // instanced meshes
  const nLeaves = SCHOOL.doors.reduce((s, d) => s + d.leaves.length, 0);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0);
  let nBox = nLeaves; for (const d of SCHOOL.doors) if (d.d.louvre) for (const lf of d.leaves) { lf.lv = nBox; nBox += LOUVRES; }     // louvred leaves: their blades stand at the end of the list
  for (const d of SCHOOL.doors) if (d.d.rail === 2) for (const lf of d.leaves) lf.kick = nBox++;     // leaves with a solid panel at the foot
  DOOR_IM.leaf = new THREE.InstancedMesh(box, MAT.doorLeaf, nBox);
  DOOR_IM.glass = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.doorGlass, nLeaves);
  DOOR_IM.handle = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.rail, nLeaves);
  glazedLeaves();
  for (const k of ['leaf', 'glass', 'handle']) { DOOR_IM[k].name = 'Doors_' + k; DOOR_IM[k].frustumCulled = false; DOOR_IM[k].instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  DOOR_IM.leaf.castShadow = false; DOOR_IM.leaf.receiveShadow = true;
  let i = 0; const col = new THREE.Color();
  for (const door of SCHOOL.doors) {
    for (const lf of door.leaves) { lf.i = i; col.set(door.color); DOOR_IM.leaf.setColorAt(i, col); i++; if (lf.kick) DOOR_IM.leaf.setColorAt(lf.kick, col); for (let k = 0; lf.lv && k < LOUVRES; k++) DOOR_IM.leaf.setColorAt(lf.lv + k, col.set('#565c62')); }
    writeDoor(door);
  }
  const grpN = new THREE.Group(); grpN.name = 'Door_Leaves';
  grpN.add(DOOR_IM.leaf, DOOR_IM.glass, DOOR_IM.handle);
  G.newBuild.add(grpN);
}
const _dm = new THREE.Matrix4(), _dm2 = new THREE.Matrix4(), _dq = new THREE.Quaternion(), _dv = new THREE.Vector3(), _ds = new THREE.Vector3();
function writeDoor(door) {
  for (const lf of door.leaves) {
    // leaf frame: x along the leaf width (away from the hinge), y up, z = door normal
    let base = Math.atan2(-(door.u.z * lf.dirA), door.u.x * lf.dirA);
    let px = lf.hinge.x, pz = lf.hinge.z, ang = 0;
    if (door.lift) { // sliding: move along u away from the centre
      const slide = door.angle / (Math.PI / 2) * lf.width * 0.95;
      px -= door.u.x * lf.dirA * slide; pz -= door.u.z * lf.dirA * slide;
    } else ang = door.angle * (door.swing || 1) * (lf.k || 1);
    _dq.setFromAxisAngle(Y, base + ang);
    _dm.compose(_dv.set(px, lf.hinge.y, pz), _dq, _ds.set(lf.width, lf.h, door.ext ? 0.06 : 0.045));
    DOOR_IM.leaf.setMatrixAt(lf.i, !door.framed ? _dm : door.d.rail ? _dm3.multiplyMatrices(_dm, leafRail(door.d.rail)) : ZERO_M4);
    if (door.framed) lf.fm.setMatrixAt(lf.fi, _dm);
    if (lf.kick) DOOR_IM.leaf.setMatrixAt(lf.kick, _dm3.multiplyMatrices(_dm, LEAF_KICK));
    // vision panel / glazing
    const frac = door.glass;
    if (frac > 0) {
      const gw = door.ext ? lf.width * 0.78 : Math.max(0.16, lf.width * (frac > 0.3 ? 0.42 : 0.2));
      const gh = door.ext ? lf.h * 0.85 : lf.h * (frac > 0.3 ? 0.62 : 0.4);
      const gx = door.ext ? lf.width / 2 : lf.width * 0.6, gy = door.framed ? lf.h * 0.531 : door.ext ? lf.h * 0.5 : lf.h * 0.62;
      _dm2.compose(_dv.set(gx, gy, 0), new THREE.Quaternion(), _ds.set(gw / lf.width, gh / lf.h, 1.25));
      _dm.compose(_dv.set(px, lf.hinge.y, pz), _dq, _ds.set(lf.width, lf.h, door.ext ? 0.06 : 0.045));
      const gm = new THREE.Matrix4().compose(_dv.set(px, lf.hinge.y, pz), _dq, new THREE.Vector3(1, 1, 1));
      gm.multiply(new THREE.Matrix4().compose(new THREE.Vector3(gx, gy, 0), new THREE.Quaternion(), new THREE.Vector3(gw, gh, (door.ext ? 0.06 : 0.045) * 1.25)));
      DOOR_IM.glass.setMatrixAt(lf.i, gm);
    } else DOOR_IM.glass.setMatrixAt(lf.i, ZERO_M4);
    // handle (both sides)
    if (!door.lift) {
      const hm = new THREE.Matrix4().compose(_dv.set(px, lf.hinge.y, pz), _dq, new THREE.Vector3(1, 1, 1));
      hm.multiply(new THREE.Matrix4().compose(new THREE.Vector3(lf.width - 0.09, 1.02, 0), new THREE.Quaternion(), new THREE.Vector3(0.14, 0.025, 0.14)));
      DOOR_IM.handle.setMatrixAt(lf.i, hm);
    } else DOOR_IM.handle.setMatrixAt(lf.i, ZERO_M4);
    if (lf.lv) louvres(lf, lf.dirA * door.d.out, new THREE.Matrix4().compose(_dv.set(px, lf.hinge.y, pz), _dq, new THREE.Vector3(1, 1, 1)));
  }
  DOOR_IM.leaf.instanceMatrix.needsUpdate = true; DOOR_IM.glass.instanceMatrix.needsUpdate = true; DOOR_IM.handle.instanceMatrix.needsUpdate = true;
  if (door.framed) door.leaves[0].fm.instanceMatrix.needsUpdate = true;
}
const ZERO_M4 = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------------------------------------------------------------- floors & ceilings
const LIGHTS = [];
const LOW_CEIL = []; // ceiling pieces of stairs and stepped ceilings [x0, x1, z0, z1, y]: the walk camera ducks under them
function buildFloorsCeilings() {
  // stairs, lifts and ramps have no room floor of their own: their ground level gets one under the landings
  // and flights (the bottom of the stairwell, the lift pit, the ground under a ramp)
  for (const r of LVL.G.rooms) {
    if (!['stair', 'lift', 'ramp'].includes(r.type) || !r.rect || LVL.G.floors.some((f) => f.room === r.code)) continue;
    const [x0, x1, z0, z1] = r.rect;
    let ylow = 0;
    for (const st of BLD.stairs) for (const l of st.landings) if (l[0] !== 'c' && l[4] < ylow && l[0] < x1 && l[1] > x0 && l[2] < z1 && l[3] > z0) ylow = l[4];
    quadUp(spart('G', (x0 + x1) / 2, (z0 + z1) / 2).g(finishOf(r.type === 'stair' ? 'stair' : 'corridor')[1]), x0, x1, z0, z1, ylow - 0.006);
  }
  for (const C of LVL.G.curved) halfDisc(spart('G', C.cx - 1, C.cz).g(finishOf('stair')[1]), C.cx, C.cz, C.r0, -0.006);
  for (const L of BLD.levels) {
    for (const f of L.floors) {
      const fin = f.type === 'threshold' ? ROOM_FINISH.threshold : finishOf(f.type);
      const cx = (f.rect[0] + f.rect[1]) / 2, cz = (f.rect[2] + f.rect[3]) / 2;
      const P = spart(L.id, cx, cz);
      if (f.room === 'R.032') { // sports hall floor with court markings
        const [x0, x1, z0, z1] = f.rect;
        const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(g, MAT['f:sports']); m.position.set(cx, f.y + 0.002, cz); m.receiveShadow = true; m.name = 'Hall_Floor'; m.layers.set(INTERIOR_LAYER);
        G.newBuild.add(m);
        P.g('f:slab').box(x0, x1, f.y - 0.3, f.y - 0.01, z0, z1, undefined, { top: false });
        continue;
      }
      const [x0, x1, z0, z1] = f.rect;
      // thresholds of free-standing (screen) doors lie on a corridor floor: lift them clear of it
      const lift = f.room === 'door' && L.floors.some((q) => q.room !== 'door' && Math.abs(q.y - f.y) < 0.01 && q.rect[0] < x1 && q.rect[1] > x0 && q.rect[2] < z1 && q.rect[3] > z0) ? 0.004 : 0;
      quadUp(P.g(fin[1]), x0, x1, z0, z1, f.y + lift);
      const e = 0.006;   // the slab stays behind the wall faces beside and below it
      P.g('f:slab').box(x0 + e, x1 - e, f.y - 0.3, f.y - 0.005, z0 + e, z1 - e, undefined, { top: false, bottom: f.y > 1.0 });
    }
    for (const c of L.ceils) {
      const fin = finishOf(c.type);
      const [x0, x1, z0, z1] = c.rect, P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2);
      if (!c.slope && (c.type === 'stair' || ceilCuts(L, c).length)) cutCeiling(L, P, fin, c);
      else {
        const n = LIGHTS.length, [ya, yb] = c.slope || [c.y, c.y]; if (!c.slope) CEILS.push({ x0, x1, z0, z1, y: c.y, P, wall: fin[0], L });
        P.g(fin[2]).face([V3(x0, ya, z0), V3(x1, ya, z0), V3(x1, yb, z1), V3(x0, yb, z1)], undefined, V3((x0 + x1) / 2, c.y + 1, (z0 + z1) / 2), fin[2] === 'c:tile' ? [-ceilGrid(c)[0] / UVS['c:tile'], ceilGrid(c)[1] / UVS['c:tile']] : null);
        addLights(c, x0, x1, z0, z1, fin[2] === 'c:tile');
        if (c.slope) for (const l of LIGHTS.slice(n)) { l[1] = ceilAt(c, l[2]) - 0.012; l[5] = Math.atan2(ya - yb, z1 - z0); }     // the fittings lie in the slope
        if (c.slope) for (const w of L.windows) if (w.room === c.room) { // a window that reaches higher: the ceiling runs on over its recess to the glass
          const ns = w.dir === 'N' || w.dir === 'S', o = w.dir === 'N' || w.dir === 'W' ? 1 : -1, p = w.plane - o * w.depth, q = w.plane - o * 0.14, [u0, u1, v0, v1] = ns ? [w.a0, w.a1, Math.min(p, q), Math.max(p, q)] : [Math.min(p, q), Math.max(p, q), w.a0, w.a1];
          if (w.head > Math.min(ceilAt(c, v0), ceilAt(c, v1))) P.g(fin[2]).face([V3(u0, ceilAt(c, v0), v0), V3(u1, ceilAt(c, v0), v0), V3(u1, ceilAt(c, v1), v1), V3(u0, ceilAt(c, v1), v1)], undefined, V3((u0 + u1) / 2, 99, (v0 + v1) / 2));
        }
      }
    }
    ceilingBeams(L);
  }
  closeCeilingSteps();
  // light fittings: one instanced mesh
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.lightPanel, LIGHTS.length);
  im.name = 'Light_Fittings'; im.layers.set(INTERIOR_LAYER);
  LIGHTS.forEach((l, i) => { _dm.compose(_dv.set(l[0], l[1], l[2]), _dq.setFromAxisAngle(V3(1, 0, 0), l[5] || 0), _ds.set(l[3], 0.02, l[4])); im.setMatrixAt(i, _dm); });
  G.newBuild.add(im);
  SCHOOL.lightCount = LIGHTS.length;
}
// Where two ceilings of different height meet with no wall between them: a plastered face from the lower one up to the higher one, less what a
// wall over the edge covers already. Without it one looks through the slot into the space above the ceilings.
const CEILS = [], BEAMS = [];   // BEAMS: the faces ceilingBeams has set there already, as in the lists of wall faces
function closeCeilingSteps() {
  const faces = [...BLD.levels.flatMap((L) => L.faces), ...BEAMS];
  for (const A of CEILS) for (const B of CEILS) {
    if (B.y - A.y < 0.003 || B.y - A.y > (A.L === B.L ? 7 : 1.2) || (A.cut && A.cut === B.cut)) continue;   // not across a floor; the steps inside one cut ceiling have their faces
    for (const [ax, at, there, dir, inA] of [['z', A.z1, B.z0, 'N', -1], ['z', A.z0, B.z1, 'S', 1], ['x', A.x1, B.x0, 'W', -1], ['x', A.x0, B.x1, 'E', 1]]) {
      if (Math.abs(at - there) > 0.03) continue;
      const s0 = ax === 'z' ? Math.max(A.x0, B.x0) : Math.max(A.z0, B.z0), s1 = ax === 'z' ? Math.min(A.x1, B.x1) : Math.min(A.z1, B.z1);
      if (s1 - s0 < 0.02) continue;
      const near = faces.filter((f) => f[0] === dir && Math.abs(f[1] - at) < 0.03 && f[2] < s1 && f[3] > s0);
      const cuts = [s0, s1, ...near.flatMap((f) => [f[2], f[3]]).filter((v) => v > s0 && v < s1)].sort((a, b) => a - b);
      for (let k = 0; k + 1 < cuts.length; k++) {
        const a = cuts[k], b = cuts[k + 1], m = (a + b) / 2; if (b - a < 0.005) continue;
        let open = [[A.y, B.y]];
        for (const f of near) if (f[2] < m && f[3] > m) for (const [y0, y1] of f[4]) open = open.flatMap(([p, q]) => [[p, Math.min(q, y0)], [Math.max(p, y1), q]].filter(([u, v]) => v - u > 0.002));
        const pt = (u, y) => (ax === 'x' ? V3(at, y, u) : V3(u, y, at));
        for (const [lo, hi] of open) gbFor(A.P, B.wall).face([pt(a, lo), pt(b, lo), pt(b, hi), pt(a, hi)], undefined, ax === 'x' ? V3(at + inA, (lo + hi) / 2, m) : V3(m, (lo + hi) / 2, at + inA));
      }
    }
  }
}
// light fittings: 600 x 600 panels that fill a tile of the grid, 1200 x 300 panels in slatted and plaster ceilings
function addLights(c, x0, x1, z0, z1, tiled = false) {
  if (c.type === 'hall') return; // lamps on rods: furnishHall
  const w = x1 - x0, d = z1 - z0, y = c.y - 0.012;
  if (tiled) {
    const [gx, gz] = ceilGrid(c), put = (x, z) => LIGHTS.push([onTile(x, gx), y, onTile(z, gz), 0.57, 0.57]);
    if (Math.min(w, d) < 3.2) { // corridors: one line, every 3 m
      const alongX = w >= d, len = alongX ? w : d, n = Math.max(1, Math.round(len / 3.0));
      for (let k = 0; k < n; k++) { const t = (k - (n - 1) / 2) * 3.0 + 1e-4; put((x0 + x1) / 2 + (alongX ? t : 1e-4), (z0 + z1) / 2 + (alongX ? 1e-4 : t)); }
      return;
    }
    const nx = Math.max(1, Math.round(w / 2.4)), nz = Math.max(1, Math.round(d / 2.4));
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const a = (i + 0.5) / nx - 0.5, b = (k + 0.5) / nz - 0.5, eps = 1e-4;     // the same rounding on both sides of the centre lines
      put((x0 + x1) / 2 + a * w - Math.sign(a) * eps, (z0 + z1) / 2 + b * d - Math.sign(b) * eps);
    }
    return;
  }
  if (['store', 'plant', 'lift', 'stair'].includes(c.type)) { LIGHTS.push([(x0 + x1) / 2, y, (z0 + z1) / 2, 0.6, 0.6]); return; }
  if (Math.min(w, d) < 3.2) { // narrow rooms: a line of fittings
    const alongX = w >= d, len = alongX ? w : d, n = Math.max(1, Math.round(len / 3.0));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      LIGHTS.push(alongX ? [x0 + w * t, y, (z0 + z1) / 2, 1.2, 0.3] : [(x0 + x1) / 2, y, z0 + d * t, 0.3, 1.2]);
    }
    return;
  }
  const big = c.y - (c.type === 'hall' ? 0 : 0) > 6;
  const sp = big ? 4.0 : 2.4;
  const nx = Math.max(1, Math.round(w / sp)), nz = Math.max(1, Math.round(d / sp));
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const px = x0 + (w * (i + 0.5)) / nx, pz = z0 + (d * (k + 0.5)) / nz;
    LIGHTS.push(big ? [px, y, pz, 1.2, 0.3] : [px, y, pz, 0.6, 0.6]);
  }
}

// Upper-level rooms a ceiling would pass through: the upper floor lies below the ceiling, or (stair under stair) the
// stair carries on up. The first get a lower ceiling under the upper slab; the second leave the shaft open.
function ceilCuts(L, c) {
  const cuts = [], [x0, x1, z0, z1] = c.rect;
  for (const M of BLD.levels) {
    if (M.y <= L.y + 0.3) continue;
    for (const r of M.rooms) {
      if (!r.rect || r.type === 'void') continue;
      const [a0, a1, b0, b1] = r.rect;
      if (!(a0 < x1 - 0.01 && a1 > x0 + 0.01 && b0 < z1 - 0.01 && b1 > z0 + 0.01)) continue;
      const open = c.type === 'stair' && r.type === 'stair';
      if (!open && r.y - 0.3 >= c.y - 0.01) continue;
      cuts.push({ rect: r.rect, top: r.y, open });
    }
  }
  return cuts;
}
// Where a ceiling ends in the open (beside a stair, or a room with a higher ceiling and no wall between) a plastered beam closes the
// space above it: up to the neighbour's ceiling, or under a stair hall or the high atrium up to the walls of the next floor
function ceilingBeams(L) {
  const next = Math.min(99, ...BLD.levels.filter((M) => M.y > L.y + 3.5).map((M) => M.y)) - 0.32, T = 0.3, same = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 0.01);
  for (const c of L.ceils) {
    if (!c.rect || c.slope || c.type === 'stair' || c.room.startsWith('ER')) continue;       // the kept buildings have their own
    for (const r of L.rooms) {
      if (!r.rect || r.type === 'lift' || same(r.rect, c.rect)) continue;
      const o = L.ceils.find((q) => q.room === r.code && q.rect && same(q.rect, r.rect)), y1 = o && o.y < c.y + 1.5 ? o.y : Math.min(next, c.y + 1.2);
      if (y1 < c.y + 0.03) continue;
      for (const k of [0, 2]) for (const e of [0, 1]) { // the edge of this ceiling on which the other room begins
        const at = c.rect[k + e], m = 2 - k, a = Math.max(c.rect[m], r.rect[m]), b = Math.min(c.rect[m + 1], r.rect[m + 1]);
        if (Math.abs(at - r.rect[k + 1 - e]) > 0.06 || b - a < 0.3) continue;
        const n0 = e ? at - T : at, n1 = e ? at : at + T, P = spart(L.id, k ? (a + b) / 2 : at, k ? at : (a + b) / 2);
        const top = o && o.slope ? Math.max(ceilAt(o, k ? at : a), ceilAt(o, k ? at : b)) : y1;
        gbFor(P, finishOf(r.type)[0]).box(k ? a : n0, k ? b : n1, c.y, top, k ? n0 : a, k ? n1 : b, undefined, { bottom: false });
        for (const M of BLD.levels) for (const f of M.floors) if (f.type === 'threshold' && Math.abs(f.y - 0.32 - top) < 0.01 && at > f.rect[k] - 0.03 && at < f.rect[k + 1] + 0.03) { // a doorway right above: the edge of its floor
          const u = Math.max(a, f.rect[2 - k]), v = Math.min(b, f.rect[3 - k]); if (v - u > 0.1) gbFor(P, finishOf(r.type)[0]).box(k ? u : n0, k ? v : n1, top, f.y - 0.004, k ? n0 : u, k ? n1 : v, undefined, { top: false, bottom: false });
        }
        BEAMS.push([k ? 'SN'[e] : 'EW'[e], at, a, b, [[c.y, top]]]);
      }
    }
  }
}
// Ceiling height cell by cell (5 cm): a stair's follows the roof of the block over it; under an upper level's
// room it drops below that room's slab (or, for a stair carrying on up, stays open); under an upper level's wall
// it is a beam at the slab soffit. Steps between heights get a bulkhead face, open shaft edges a downstand.
function cutCeiling(L, P, fin, c) {
  const [x0, x1, z0, z1] = c.rect, R = 0.05;
  const nx = Math.max(1, Math.round((x1 - x0) / R)), nz = Math.max(1, Math.round((z1 - z0) / R));
  const h = new Float32Array(nx * nz).fill(c.y), top = new Float32Array(nx * nz).fill(NaN), raised = new Uint8Array(nx * nz);
  const inR = (q, x, z) => x > q[0] && x < q[1] && z > q[2] && z < q[3];
  const ups = BLD.levels.filter((M) => M.y > L.y + 0.3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz, q = j * nx + i;
    let y = c.y;
    if (c.type === 'stair') { let t = -1e9; for (const f of L.foot) if (inR(f, x, z)) t = Math.max(t, f[4]); if (t > -1e9) y = t - 0.35; }
    for (const M of ups) {
      if (!M.foot.some((f) => inR(f, x, z))) continue;
      const r = M.rooms.find((rr) => rr.rect && rr.type !== 'void' && inR(rr.rect, x, z));
      if (r && r.type === 'stair' && c.type === 'stair') { y = NaN; top[q] = r.y; break; }
      if (r) { if (r.y - 0.3 < y) y = Math.min(y, r.y - 0.42); } else { const o = (M.over || []).find((q2) => inR(q2, x, z)); if (o) { y = o[4]; raised[q] = 1; } else if (M.y - 0.3 < y) y = M.y - 0.3; }     // over: this wall starts at the ceiling
    }
    h[q] = y;
  }
  const X = (i) => x0 + (x1 - x0) * i / nx, Z = (j) => z0 + (z1 - z0) * j / nz;
  const done = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = j * nx + i, y = h[q];
    if (done[q] || Number.isNaN(y)) continue;
    let w = 1; while (i + w < nx && !done[q + w] && h[q + w] === y) w++;
    let d = 1;
    grow: while (j + d < nz) { for (let t = 0; t < w; t++) { const qq = (j + d) * nx + i + t; if (done[qq] || h[qq] !== y) break grow; } d++; }
    for (let jj = j; jj < j + d; jj++) for (let t = 0; t < w; t++) done[jj * nx + i + t] = 1;
    quadDown(P.g(fin[2]), X(i), X(i + w), Z(j), Z(j + d), y); CEILS.push({ x0: X(i), x1: X(i + w), z0: Z(j), z1: Z(j + d), y, P, wall: fin[0], L, cut: c });
    LOW_CEIL.push([X(i), X(i + w), Z(j), Z(j + d), y]);
    if (Math.min(X(i + w) - X(i), Z(j + d) - Z(j)) > 0.8) addLights({ ...c, y }, X(i), X(i + w), Z(j), Z(j + d));
  }
  // where neighbouring cells differ: a bulkhead face at a ceiling step, a downstand beam round an open shaft
  const segs = new Map();
  const note = (ax, line, s, a, b) => {
    if (raised[a] || raised[b]) return;      // the wall over it has faces of its own there
    const key = [ax, line.toFixed(3), h[a], h[b], top[a], top[b]].join('|');
    const l = segs.get(key) || segs.set(key, { ax, line, a, b, runs: [] }).get(key);
    const last = l.runs[l.runs.length - 1];
    if (last && Math.abs(last[1] - s[0]) < 1e-6) last[1] = s[1]; else l.runs.push(s.slice());
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i + 1 < nx; i++) {
    const a = j * nx + i, b = a + 1;
    if (h[a] !== h[b] && !(Number.isNaN(h[a]) && Number.isNaN(h[b]))) note('x', X(i + 1), [Z(j), Z(j + 1)], a, b);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j + 1 < nz; j++) {
    const a = j * nx + i, b = a + nx;
    if (h[a] !== h[b] && !(Number.isNaN(h[a]) && Number.isNaN(h[b]))) note('z', Z(j + 1), [X(i), X(i + 1)], a, b);
  }
  const g = gbFor(P, finishOf(c.type)[0]);
  for (const { ax, line, a, b, runs } of segs.values()) {
    const ha = h[a], hb = h[b];
    for (const [s0, s1] of runs) {
      if (!Number.isNaN(ha) && !Number.isNaN(hb)) { // step between two ceiling heights: face the higher side
        const lo = Math.min(ha, hb), hi = Math.max(ha, hb), toA = ha > hb ? 1 : -1; // inside point on the lower side
        const pt = (u, y) => (ax === 'x' ? V3(line, y, u) : V3(u, y, line));
        const ins = ax === 'x' ? V3(line + toA, (lo + hi) / 2, (s0 + s1) / 2) : V3((s0 + s1) / 2, (lo + hi) / 2, line + toA);
        g.face([pt(s0, lo), pt(s1, lo), pt(s1, hi), pt(s0, hi)], undefined, ins);
      } else { // downstand on the ceiling side of an open shaft edge
        const y = Number.isNaN(ha) ? hb : ha, tp = Number.isNaN(ha) ? top[a] : top[b];
        const side = Number.isNaN(ha) ? 1 : -1, t = 0.12;
        const yl = Math.min(y, tp - 0.3), yh = Math.max(y, tp) - 0.005;
        const bx = ax === 'x' ? [Math.min(line, line + side * t), Math.max(line, line + side * t), s0, s1] : [s0, s1, Math.min(line, line + side * t), Math.max(line, line + side * t)];
        g.box(bx[0], bx[1], yl, yh, bx[2], bx[3], undefined, { top: false, bottom: y - yl > 0.01 }); // flush with the ceiling: no underside of its own
        LOW_CEIL.push([...bx, yl]);
      }
    }
  }
}

// ---------------------------------------------------------------- stairs, ramps and lifts
function buildStairs() {
  for (const st of BLD.stairs) {
    const any = st.flights[0] || st.landings[0];
    const sx = any[0] === 'c' ? any[1] : (any[0] + any[1]) / 2, sz = any[0] === 'c' ? any[2] : (any[2] + any[3]) / 2;
    const P = spart(st.id === 'TWR' ? 'E' : 'G', sx, sz, ''), own = typeof st.rails === 'string'; // rails 'bars' or 'glass': 51-stairrails.js
    for (const f of st.flights) {
      const [x0, x1, z0, z1, ax, dir, y0, y1, n, open] = f; // open: the side with the balustrade (-1 low, 1 high), the other one runs along a wall
      SCHOOL.surfaces.push({ x0, x1, z0, z1, ramp: { ax, dir, y0, y1 }, kind: 'flight', stair: st.id });
      const run = ax === 'z' ? z1 - z0 : x1 - x0;
      const sAt = (s) => (ax === 'z' ? (dir > 0 ? z0 + s : z1 - s) : (dir > 0 ? x0 + s : x1 - s));
      const wid = ax === 'z' ? [x0, x1] : [z0, z1];
      const boxAlong = (g, sa, sb, ya, yb) => {
        const a = sAt(sa), b = sAt(sb);
        if (ax === 'z') g.box(wid[0], wid[1], ya, yb, Math.min(a, b), Math.max(a, b));
        else g.box(Math.min(a, b), Math.max(a, b), ya, yb, wid[0], wid[1]);
      };
      if (st.ramp || !n) {
        // sloped slab
        const g = P.g('f:terrazzo');
        const p = (s, w, y) => (ax === 'z' ? V3(w, y, sAt(s)) : V3(sAt(s), y, w));
        g.face([p(0, wid[0], y0), p(0, wid[1], y0), p(run, wid[1], y1), p(run, wid[0], y1)], undefined, p(run / 2, (wid[0] + wid[1]) / 2, (y0 + y1) / 2 - 1));
        continue;
      }
      const rise = (y1 - y0) / n, tread = run / (n - 1);
      for (let k = 1; k < n; k++) {
        const ya = y0 + (k - 1) * rise - 0.16, yb = y0 + k * rise;
        boxAlong(P.g('tread'), (k - 1) * tread, k * tread, ya, yb);
        boxAlong(P.g('nosing'), (k - 1) * tread, (k - 1) * tread + 0.05, yb, yb + 0.006);
      }
      boxAlong(P.g('nosing'), run, run + 0.05, y1, y1 + 0.006);     // the edge of the landing is the last step
      boxAlong(P.g('tread'), run - 0.006, run, y1 - rise, y1 - 0.001);
      // handrails on both sides
      for (const [sd, wv] of st.rails === 0 || own ? [] : [[-1, wid[0] + 0.06], [1, wid[1] - 0.06]]) {
        const pA = ax === 'z' ? V3(wv, y0 + 0.9, sAt(0)) : V3(sAt(0), y0 + 0.9, wv);
        const pB = ax === 'z' ? V3(wv, y1 + 0.9, sAt(run)) : V3(sAt(run), y1 + 0.9, wv);
        const U = pB.clone().sub(pA); const len = U.length(); U.normalize();
        const Nn = ax === 'z' ? V3(1, 0, 0) : V3(0, 0, 1);
        P.g('rail').obox(pA.clone().add(pB).multiplyScalar(0.5), U, Nn, len / 2, 0.025, 0.025);
        if (open && sd !== open) {
          for (let s = 0.3; s < run; s += 0.9) { const y = y0 + 0.86 + (s / run) * (y1 - y0), w0 = Math.min(wv, wv + sd * 0.06), w1 = Math.max(wv, wv + sd * 0.06), a = sAt(s); if (ax === 'z') P.g('rail').box(w0, w1, y - 0.02, y, a - 0.01, a + 0.01); else P.g('rail').box(a - 0.01, a + 0.01, y - 0.02, y, w0, w1); }
          continue;
        }
        for (let s = 0.3; s < run; s += 1.1) {
          const y = y0 + (s / run) * (y1 - y0);
          const pp = ax === 'z' ? V3(wv, y + 0.45, sAt(s)) : V3(sAt(s), y + 0.45, wv);
          P.g('rail').box(pp.x - 0.02, pp.x + 0.02, y, y + 0.9, pp.z - 0.02, pp.z + 0.02);
        }
        if (st.glass || st.glassrail) {
          const q = (s, y) => (ax === 'z' ? V3(wv, y, sAt(s)) : V3(sAt(s), y, wv));
          P.g('railGlass').face([q(0, y0 + 0.05), q(run, y1 + 0.05), q(run, y1 + 0.88), q(0, y0 + 0.88)], 1, q(run / 2, (y0 + y1) / 2).add(Nn.clone().multiplyScalar(5)));
        }
      }
      // plastered soffit under the steps (through the back corner of every step, so no step pokes below it),
      // faces closing it up to the landing slabs at both ends, and a plastered string on each side up to the pitch line
      const ps = (s, w, y) => (ax === 'z' ? V3(w, y, sAt(s)) : V3(sAt(s), y, w));
      const sA = y0 - rise - 0.17, sB = y1 - 2 * rise - 0.17, wm = (wid[0] + wid[1]) / 2, sE = own ? run + 0.01 : run; // sE: soffit and strings reach the face that closes the top end
      const [we0, we1] = [-1, 1].map((sd, i) => wid[i] + (own && open !== 2 && open !== sd ? 0 : sd * 0.012));      // as far as the strings, or it leaves a dark slot beside them
      P.g('c:plaster').face([ps(0, we0, sA), ps(sE, we0, sB), ps(sE, we1, sB), ps(0, we1, sA)], undefined, ps(run / 2, wm, (y0 + y1) / 2 + 3));
      // at the top end, 1 cm proud of the last step's end so the two faces never share a plane
      P.g('c:plaster').face([ps(run + 0.01, wid[0], sB), ps(run + 0.01, wid[1], sB), ps(run + 0.01, wid[1], y1 - 0.25), ps(run + 0.01, wid[0], y1 - 0.25)], undefined, ps(run - 1, wm, y1 - 0.3));
      P.g('c:plaster').face([ps(0, wid[0], sA), ps(0, wid[1], sA), ps(0, wid[1], y0 - 0.25), ps(0, wid[0], y0 - 0.25)], undefined, ps(1, wm, y0 - 0.3));
      for (const [wv, out] of [[wid[0] - 0.012, -1], [wid[1] + 0.012, 1]]) { // 12 mm of plaster: clear of the step ends
        if (own && open !== 2 && open !== out) continue; // the wall
        P.g('c:plaster').face([ps(0, wv, sA), ps(sE, wv, sB), ps(sE, wv, y1 - 0.02), ps(0, wv, y0 + rise - 0.02)], undefined, ps(run / 2, wv - out, (y0 + y1) / 2));
        for (const [s, lo, hi, q] of [[0, sA, y0 + rise - 0.02, 1], [sE, sB, y1 - 0.02, run - 1]]) // the ends of the string: no slot beside the landing
          P.g('c:plaster').face([ps(s, wv, lo), ps(s, wv - out * 0.012, lo), ps(s, wv - out * 0.012, hi), ps(s, wv, hi)], undefined, ps(q, wv, (lo + hi) / 2));
      }
    }
    for (const l of st.landings) {
      if (l[0] === 'c') { // half landing in the round end
        const [, cx, cz, r, y] = l;
        halfDisc(P.g('tread'), cx, cz, r, y); halfDisc(P.g('c:plaster'), cx, cz, r, y - 0.25, false);
        SCHOOL.surfaces.push({ circle: [cx, cz, r], y, kind: 'landing' });
      } else {
        const [x0, x1, z0, z1, y, foot] = l;           // foot: a solid block standing on that floor
        let pieces = [[x0, x1, z0, z1]];
        for (const L of BLD.levels) for (const f of L.floors) {
          if (!f.rect || f.room === 'door' || Math.abs(f.y - y) > 0.02) continue;
          const [fx0, fx1, fz0, fz1] = f.rect, next = [];
          for (const [a0, a1, b0, b1] of pieces) {
            if (fx1 <= a0 || fx0 >= a1 || fz1 <= b0 || fz0 >= b1) { next.push([a0, a1, b0, b1]); continue; }
            if (fx0 > a0) next.push([a0, fx0, b0, b1]);
            if (fx1 < a1) next.push([fx1, a1, b0, b1]);
            const c0 = Math.max(a0, fx0), c1 = Math.min(a1, fx1);
            if (fz0 > b0) next.push([c0, c1, b0, fz0]);
            if (fz1 < b1) next.push([c0, c1, fz1, b1]);
          }
          pieces = next.filter((q) => q[1] - q[0] > 0.01 && q[3] - q[2] > 0.01);
        }
        const whole = pieces.length === 1 && pieces[0][0] === x0 && pieces[0][1] === x1 && pieces[0][2] === z0 && pieces[0][3] === z1;
        // a ground-floor landing above a sunken stair bottom stands on solid ground: carry it down to that floor
        const yBase = foot ?? Math.min(...st.landings.map((q) => q[4]));
        const solid = foot !== undefined || (y < 0.3 && y > yBase + 0.3);
        // terrazzo on top; the slab's edges and underside are plastered like the flights' soffits
        if (own && solid) { // the same where a room floor covers a part of it
          for (const [a0, a1, b0, b1] of pieces) quadUp(P.g('tread'), a0, a1, b0, b1, y + 0.003);
          gbFor(P, finishOf('stair')[0]).box(x0, x1, yBase, y - 0.006, z0, z1, undefined, { top: false, bottom: false });
        } else if (whole && solid) { // terrazzo top, painted sides
          P.g('tread').box(x0, x1, yBase, y, z0, z1, undefined, { bottom: false, sides: false });
          gbFor(P, finishOf('stair')[0]).box(x0, x1, yBase, y - 0.002, z0, z1, undefined, { top: false, bottom: false });
        }
        else if (pieces.length) {
          // where a room floor covers part of it, drop the coplanar top there
          const g0 = !own ? 0 : st.landings.some((m) => m !== l && m[4] === y && m[0] <= x0 && m[1] >= x1 && m[3] === z0) ? -1 : st.landings.some((m) => m !== l && m[4] === y && m[0] <= x0 && m[1] >= x1 && m[2] === z1) ? 1 : 0; // a strip beside a larger landing laps under it
          P.g('c:plaster').box(x0, x1, y - 0.25, y - 0.006, z0 - (g0 < 0 ? 0.02 : 0), z1 + (g0 > 0 ? 0.02 : 0), undefined, { top: false, bottom: true });
          for (const [a0, a1, b0, b1] of pieces) quadUp(P.g('tread'), a0, a1, b0, b1, y + 0.003); // over the tops of the wall faces below, which lap 2 mm
        } else if (y > 1) P.g('c:plaster').box(x0 - 0.005, x1 + 0.005, y - 0.306, y - 0.007, z0 - 0.005, z1 + 0.005, undefined, { top: false, bottom: true }); // a casing round the room floor's slab
        SCHOOL.surfaces.push({ x0, x1, z0, z1, y, kind: 'landing' });
      }
    }
    if (own) stairRails(P, st); else if (!st.ramp) landingSkirting(P.g('skirting'), st);
    else for (const [x0, z0, x1, z1, y] of st.guards || []) { // balustrade along the open edge of a landing: rail, posts and glass like the flights
      const A = V3(x0, y, z0), B = V3(x1, y, z1), U = B.clone().sub(A), len = U.length(); U.normalize();
      const Nn = V3(-U.z, 0, U.x), at = (s, h) => A.clone().addScaledVector(U, s).setY(y + h), n = Math.max(1, Math.round(len / 1.1));
      P.g('rail').obox(at(len / 2, 1.08), U, Nn, len / 2 + 0.025, 0.025, 0.025);
      for (let k = 0; k <= n; k++) { const p = at((len * k) / n, 0); P.g('rail').box(p.x - 0.02, p.x + 0.02, y, y + 1.08, p.z - 0.02, p.z + 0.02); }
      P.g('railGlass').face([at(0, 0.05), at(len, 0.05), at(len, 1.03), at(0, 1.03)], 1, at(len / 2, 0.5).add(Nn.clone().multiplyScalar(5)));
    }
    for (const [x0, x1, z0, z1, y0, ya, yb] of st.walls || []) { // plastered wall whose top follows the flight above or beside it
      const az = z1 - z0 > x1 - x0, mid = V3((x0 + x1) / 2, y0 + 0.01, (z0 + z1) / 2), gb = gbFor(P, 'p:stair'), t1 = az ? ya : yb, t2 = az ? yb : ya;
      const c = [V3(x0, ya, z0), V3(x1, t1, z0), V3(x1, yb, z1), V3(x0, t2, z1)], lo = (v) => v.clone().setY(y0);
      for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4]; gb.face([lo(p), lo(q), q, p], undefined, mid.clone().setY((y0 + (p.y + q.y) / 2) / 2)); }
      gb.face(c, undefined, mid.clone().setY(y0 - 5));
    }
    if (st.spine) {
      const [x0, x1, z0, z1, y0, y1] = st.spine;
      gbFor(P, 'p:stair').box(x0, x1, y0, y1, z0, z1);
    }
  }
}
// open platform lift between two floors less than a metre apart: platform with a flap, glazed sides, control post (it stands at the
// lower floor). up: on which side the upper floor lies (-1: -z, 1: +z; there with a gate on both landings)
function platformLift({ x0, x1, z0, z1, levels: [lo, hi], up = -1 }) {
  const P = spart(hi < 1 ? 'G' : 'E', (x0 + x1) / 2, (z0 + z1) / 2), st = P.g('steel'), y = lo + 0.07, top = up > 0 ? hi + 1.08 : y + 1.1;
  const m = up > 0 ? (z) => z0 + z1 - z : (z) => z, span = (a, b) => [Math.min(m(a), m(b)), Math.max(m(a), m(b))];
  st.box(x0 + 0.06, x1 - 0.06, lo + 0.005, y, ...span(z0 + 0.1, z1 - 0.16));
  quadUp(P.g('f:vinylGrey'), x0 + 0.09, x1 - 0.09, ...span(z0 + 0.13, z1 - 0.19), y + 0.006);
  st.face([V3(x0 + 0.1, y, m(z1 - 0.16)), V3(x1 - 0.1, y, m(z1 - 0.16)), V3(x1 - 0.1, lo + 0.004, m(z1 + 0.06)), V3(x0 + 0.1, lo + 0.004, m(z1 + 0.06))], undefined, V3((x0 + x1) / 2, lo - 1, m(z1)));
  for (const x of [x0 + 0.03, x1 - 0.03]) {
    for (const z of [z0 + 0.12, z1 - 0.18]) P.g('rail').box(x - 0.02, x + 0.02, lo, top, m(z) - 0.02, m(z) + 0.02);
    P.g('rail').box(x - 0.02, x + 0.02, top - 0.04, top, ...span(z0 + 0.12, z1 - 0.18));
    P.g('railGlass').face([V3(x, y + 0.08, m(z0 + 0.15)), V3(x, y + 0.08, m(z1 - 0.21)), V3(x, top - 0.07, m(z1 - 0.21)), V3(x, top - 0.07, m(z0 + 0.15))], 1, V3(x + 5, y, (z0 + z1) / 2));
  }
  st.box(x1 - 0.16, x1 - 0.05, lo, y + 1.12, ...span(z0 + 0.5, z0 + 0.76));                                           // control post
  P.g('fascia').box(x1 - 0.166, x1 - 0.16, y + 0.8, y + 1.06, ...span(z0 + 0.54, z0 + 0.72));
  P.g('fascia').box(x0, x1 + (up > 0 ? 0 : 0.2), lo, hi - 0.01, ...span(z0 - 0.045, z0 - 0.03));                       // panel under the edge of the upper floor
  if (up > 0) for (const [xa, za, xb, zb, f] of [[x0 + 0.04, z1 + 0.05, x1 - 0.04, z1 + 0.05, hi], [x1 - 0.03, z0 + 0.1, x1 - 0.5, z0 - 0.82, lo]]) { // gates: shut above, open below as on the plan
    const g = P.g('rail'), at = (k, h) => V3(xa + (xb - xa) * k, f + h, za + (zb - za) * k);
    for (const k of [0, 1]) tube(g, at(k, k || f === lo ? 0.08 : 0), at(k, 1.08), 0.02, 6);
    for (const h of [0.1, 1.08]) tube(g, at(0, h), at(1, h), 0.018, 6);
    P.g('railGlass').face([at(0.03, 0.14), at(0.97, 0.14), at(0.97, 1.04), at(0.03, 1.04)], 1, at(0.5, 0.5).add(V3(0, 0, 5)));
  }
  const [s0, s1] = span(z0 + 0.1, z1 - 0.16);
  SCHOOL.surfaces.push({ x0: x0 + 0.06, x1: x1 - 0.06, z0: s0, z1: s1, y, kind: 'landing' });
}
function buildLifts() {
  for (const lf of BLD.lifts) {
    if (lf.platform) { platformLift(lf); continue; }
    const grp = new THREE.Group(); grp.name = 'Lift_' + lf.id;
    const w = lf.x1 - lf.x0, d = lf.z1 - lf.z0;
    const car = new THREE.Group(); car.name = 'Lift_' + lf.id + '_car';
    const steel = MAT.steel, wall = MAT['p:white'];
    const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.name = car.name; me.position.set(x, y, z); me.castShadow = false; me.receiveShadow = true; car.add(me); return me; };
    add(new THREE.BoxGeometry(w - 0.1, 0.06, d - 0.1), MAT['f:vinylGrey'], 0, -0.03, 0);
    add(new THREE.BoxGeometry(w - 0.1, 0.05, d - 0.1), MAT.lightPanel, 0, 2.25, 0);
    // three car walls (door side open)
    const [dx, dz, dax, dsg] = lf.door;
    const doorOnX = dax === 'x'; // door wall runs along x
    const walls = [];
    if (doorOnX) { if (lf.rear === undefined) walls.push([0, 1.15, -dsg * (d / 2 - 0.08), w - 0.1, 0.04]); walls.push([-(w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); walls.push([(w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); }
    else { walls.push([-dsg * (w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); walls.push([0, 1.15, -(d / 2 - 0.08), w - 0.1, 0.04]); walls.push([0, 1.15, d / 2 - 0.08, w - 0.1, 0.04]); }
    for (const [x, y, z, ww, dd] of walls) add(new THREE.BoxGeometry(ww, 2.3, dd), steel, x, y, z);
    add(new THREE.BoxGeometry(doorOnX ? w - 0.3 : 0.03, 0.03, doorOnX ? 0.03 : d - 0.3), MAT.rail, doorOnX ? 0 : -dsg * (w / 2 - 0.12), 0.95, doorOnX ? -dsg * (d / 2 - 0.12) : 0);
    const y0 = lf.start ?? lf.levels[0];
    // through car: steel doors at the back, open only at the level that is entered from behind
    const rear = lf.rear === undefined ? null : add(new THREE.BoxGeometry(w - 0.1, 2.3, 0.04), steel, 0, 1.15, -dsg * (d / 2 - 0.08));
    car.position.set((lf.x0 + lf.x1) / 2, y0, (lf.z0 + lf.z1) / 2);
    car.traverse((o) => o.layers.set(INTERIOR_LAYER));
    grp.add(car);
    G.newBuild.add(grp);
    const L = { def: lf, car, rear, y: y0, target: y0, doorsOpen: 0, idle: 0 };
    SCHOOL.lifts.push(L);
    SCHOOL.surfaces.push({ x0: lf.x0, x1: lf.x1, z0: lf.z0, z1: lf.z1, liftRef: L, kind: 'lift' });
  }
}

// ---------------------------------------------------------------- roofs
// facade finish by level and position (mirrors the plan generator)
function facadeStyle(lv, x, z) {
  if (lv === 'S') return 'metal';
  if (lv === 'G' && ((x > 72.5 && x < 83 && z > (x < 77 ? -8.41 : -8.78)) || (x > 36.9 && z > -6.95))) return 'stone';
  if (oldWing(x, z)) return 'sen';
  return 'render';
}
// height of a mono-pitch roof's surface over a point, if one covers it
function monoAt(x, z) {
  for (const L of BLD.levels) for (const [rt, bb] of Object.entries(L.special)) {
    const [x0, x1, z0, z1] = bb, top = bb[4] + 0.05;
    if (!(x > x0 && x < x1 && z > z0 && z < z1)) continue;
    if (rt === 'mono_south') return top + (WING[rt].hi - top) * (z - z0) / (z1 - z0);
    if (rt === 'mono_east') return top + (WING[rt].hi - top) * (x - x0) / (x1 - x0);
  }
  return null;
}
const monoOver = (x, z, y) => { const h = monoAt(x, z); return h !== null && h > y; };
// a roof edge (top at y, 0.3 deep) is hidden where a block stands just outside it whose ceiling is above the edge's
// underside: the edge would only show inside that block, through its wall
const roofExposed = (x, z, y) => !BLD.levels.some((M) => M.y < y && M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y + 0.05));
function buildRoofs() {
  for (const L of BLD.levels) {
    // the surface stops inside a parapet: on the line of the wall its dark edge came through as a row of dots
    const inset = (dir, line, a0, a1) => (L.parapets.some((q) => q[0] === dir && Math.abs(q[1] - line) < 0.01 && q[2] < a0 + 0.02 && q[3] > a1 - 0.02) ? 0.08 : 0);
    for (const [tp, x0, x1, z0, z1] of L.roofs) {
      const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2, 'Roof');
      P.g('flatRoof').box(x0 + inset('E', x0, z0, z1), x1 - inset('W', x1, z0, z1), tp - 0.3, tp + 0.03, z0 + inset('S', z0, x0, x1), z1 - inset('N', z1, x0, x1), undefined, { sides: false });
    }
    retainedSeams(L);
    for (const [dir, line, pa0, pa1, tp, rt, drop] of L.parapets) {
      if (rt === 'flat' && retainedFlatEdge(L, dir, line, pa0, pa1, tp)) continue;
      if (pa1 - pa0 < 0.15 && (drop === undefined || drop > tp - 0.01)) continue;     // a left-over at a corner of the plan
      const ns = dir === 'N' || dir === 'S';
      const P = spart(L.id, ns ? (pa0 + pa1) / 2 : line, ns ? line : (pa0 + pa1) / 2, 'Roof');
      // coping: t its face, o and i its overhang outside and inside, e at the ends, up: its top above the upstand. On the new building as on the elevations and section F-F
      const tower = L.id === 'E' && rt === 'flat' && onTower(ns ? (pa0 + pa1) / 2 : line, ns ? line : (pa0 + pa1) / 2);
      const cope = tower ? { i: TOWER_COPE.o, up: TOWER_COPE.t, ...TOWER_COPE } : rt === 'edge' || tp > 8 ? { t: 0.15, o: 0.08, i: 0.03, e: 0.08, up: 0.05, mat: 'fascia' } : { t: 0.05, o: 0.03, i: 0.03, e: 0.02, up: 0.05, mat: 'fascia' };
      const h = cope.h || (rt === 'edge' ? 0.05 : tp > 8 ? 0.33 : 0.42), t = 0.32, top = tp + h + cope.up;     // the terraces' parapets end at 8.58 (printed 9850 above the lower yard)
      const inward = dir === 'N' || dir === 'W' ? -1 : 1;
      // same finish as the wall below it, starting where that wall stops (no overlapping band)
      const key = 'x:' + facadeStyle(L.id, ns ? (pa0 + pa1) / 2 : line + inward * 0.1, ns ? line + inward * 0.1 : (pa0 + pa1) / 2);
      // where the edge has no wall under it (a room opens onto a lower-roofed one) the upstand comes down to that roof
      if (drop !== undefined && drop < tp - 0.01) {
        const q = (a, y) => (ns ? V3(a, y, line) : V3(line, y, a)), m = (pa0 + pa1) / 2;
        P.g(key).face([q(pa0, drop), q(pa1, drop), q(pa1, tp), q(pa0, tp)], undefined, ns ? V3(m, (drop + tp) / 2, line + inward) : V3(line + inward, (drop + tp) / 2, m));
      }
      // a mono-pitch roof running over the parapet line takes its place there
      const mid = line + inward * t / 2, pieces = [];
      { let start = null; const n = Math.max(1, Math.round((pa1 - pa0) / 0.1));
        for (let k = 0; k <= n; k++) {
          const a = pa0 + (pa1 - pa0) * (k + 0.5) / n, over = k < n && monoOver(ns ? a : mid, ns ? mid : a, tp + 0.03);
          if (k < n && !over) { if (start === null) start = pa0 + (pa1 - pa0) * k / n; } else if (start !== null) { pieces.push([start, pa0 + (pa1 - pa0) * k / n]); start = null; }
        } }
      const goesOn = (a, k) => L.parapets.some((q) => q[0] === dir && q[1] === line && Math.abs(q[k] - a) < 0.01);
      for (const [a0, a1] of pieces) {
        const c0 = a0 - (tower || (a0 === pa0 && goesOn(a0, 3)) ? 0 : a0 !== pa0 ? 0.02 : cope.e), c1 = a1 + (tower || (a1 === pa1 && goesOn(a1, 2)) ? 0 : a1 !== pa1 ? 0.02 : cope.e);     // the coping closes the corners
        if (ns) {
          const zA = line - inward * 0.002, zB = line + inward * t;     // laps 5 cm over the wall, 2 mm proud: no seam at the joint
          P.g(key).box(a0, a1, tp - 0.05, tp + h, Math.min(zA, zB), Math.max(zA, zB), undefined, { top: false, bottom: false });
          P.g(cope.mat).box(c0, c1, top - cope.t, top, Math.min(zA, zB) - (inward > 0 ? cope.o : cope.i), Math.max(zA, zB) + (inward > 0 ? cope.i : cope.o), undefined, { bottom: tower });
        } else {
          const xA = line - inward * 0.002, xB = line + inward * t;
          P.g(key).box(Math.min(xA, xB), Math.max(xA, xB), tp - 0.05, tp + h, a0, a1, undefined, { top: false, bottom: false });
          P.g(cope.mat).box(Math.min(xA, xB) - (inward > 0 ? cope.o : cope.i), Math.max(xA, xB) + (inward > 0 ? cope.i : cope.o), top - cope.t, top, c0, c1, undefined, { bottom: tower });
        }
      }
    }
    for (const [rt, bb] of Object.entries(L.special)) buildSpecialRoof(L, rt, bb);
  }
  buildRoofExtras();
}
// Eaves boards and rainwater goods for a set of pitched roof pieces that meet one another: white uPVC fascia and
// soffit, anthracite gutters along each eaves that is left exposed (not under a neighbouring piece, not run into a
// taller block), and downpipes with an offset bend, clips and a shoe at the ends of each side, kept clear of
// windows and doors and stopping on a lower flat roof where there is one
function eavesKit(P, roofs, extra) {
  const gW = P.g('frameWhite'), gD = P.g('fascia'), gS = P.g('steel');
  const R = roofs.map(([x0, x1, z0, z1, yE, yR, axis, endA, endB, o]) => {
    const [oA0, oA1, oC0, oC1] = Array.isArray(o) ? o : [o, o, o, o];
    const [A0, A1, C0, C1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    const k = (yR - yE) / ((C1 - C0) / 2), ey0 = yE - oC0 * k, ey1 = yE - oC1 * k, oth = axis === 'x' ? 'z' : 'x';
    const runs = [];
    if (oC0 > 0) runs.push({ ax: axis, w: C0, e: C0 - oC0, out: -1, s0: A0 - oA0, s1: A1 + oA1, w0: A0, w1: A1, ey: ey0, side: true });
    if (oC1 > 0) runs.push({ ax: axis, w: C1, e: C1 + oC1, out: 1, s0: A0 - oA0, s1: A1 + oA1, w0: A0, w1: A1, ey: ey1, side: true });
    if (endA === 'hip' && oA0 > 0) runs.push({ ax: oth, w: A0, e: A0 - oA0, out: -1, s0: C0 - oC0, s1: C1 + oC1, w0: C0, w1: C1, ey: (ey0 + ey1) / 2 - 0.004 });
    if (endB === 'hip' && oA1 > 0) runs.push({ ax: oth, w: A1, e: A1 + oA1, out: 1, s0: C0 - oC0, s1: C1 + oC1, w0: C0, w1: C1, ey: (ey0 + ey1) / 2 - 0.004 });
    return { runs, fp: axis === 'x' ? [x0 - oA0, x1 + oA1, z0 - oC0, z1 + oC1] : [x0 - oC0, x1 + oC1, z0 - oA0, z1 + oA1] };
  });
  if (extra) R.push({ runs: extra, fp: [0, 0, 0, 0] }); // eaves of mono-pitch slabs: gutter and downpipes only
  const feet = (x, z) => { const out = []; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) out.push([M, f]); return out; };
  R.forEach((roof, i) => {
    for (const r of roof.runs) {
      const XZ = (s, c) => (r.ax === 'x' ? [s, c] : [c, s]);
      const box = (g, sa, sb, y0, y1, ca, cb) => {
        const [xa, za] = XZ(Math.min(sa, sb), Math.min(ca, cb)), [xb, zb] = XZ(Math.max(sa, sb), Math.max(ca, cb));
        g.box(xa, xb, y0, y1, za, zb);
      };
      const edgeOf = (fp) => (r.ax === 'x' ? (r.out < 0 ? fp[2] : fp[3]) : (r.out < 0 ? fp[0] : fp[1]));
      const exposed = (s) => {
        const [tx, tz] = XZ(s, r.e - r.out * 0.03);
        for (let j = 0; j < R.length; j++) {
          if (j === i) continue;
          const f = R[j].fp;
          if (tx > f[0] - 0.005 && tx < f[1] + 0.005 && tz > f[2] - 0.005 && tz < f[3] + 0.005) {
            if (Math.abs(edgeOf(f) - r.e) < 0.03) { if (j < i) return false; } else return false;
          }
        }
        const [bx, bz] = XZ(s, r.e + r.out * 0.1);
        return !feet(bx, bz).some(([M, f]) => M.y < r.ey && f[4] > r.ey - 0.3);
      };
      const step = 0.1, segs = [];
      let cur = null;
      for (let s = r.s0 + step / 2; s < r.s1; s += step) {
        if (exposed(s)) { if (!cur) cur = [Math.max(r.s0, s - step / 2), 0]; cur[1] = Math.min(r.s1, s + step / 2); } else if (cur) { segs.push(cur); cur = null; }
      }
      if (cur) segs.push(cur);
      for (const [a, b] of segs) {
        if (b - a < 0.3) continue;
        const atA = a <= r.s0 + 0.06, atB = b >= r.s1 - 0.06, ey = r.ey;
        // fascia board, proud of the roof edge, and the soffit back to the wall
        if (!r.slab) {
          box(gW, a - (atA ? 0.02 : 0), b + (atB ? 0.02 : 0), ey - 0.21, ey - 0.012, r.e, r.e + r.out * 0.02);
          const sa = r.side ? a : Math.max(a, r.w0), sb = r.side ? b : Math.min(b, r.w1);
          if (sb > sa + 0.05) box(gW, sa, sb, ey - 0.225, ey - 0.205, r.w, r.e);
        }
        // gutter with a rolled front lip
        box(gD, a - (atA ? 0.14 : 0), b + (atB ? 0.14 : 0), ey - 0.13, ey - 0.035, r.e + r.out * 0.02, r.e + r.out * 0.135);
        box(gD, a - (atA ? 0.14 : 0), b + (atB ? 0.14 : 0), ey - 0.045, ey - 0.02, r.e + r.out * 0.125, r.e + r.out * 0.15);
        if (!r.side) continue;
        // downpipes near each end of the wall below this stretch of gutter
        const lo = Math.max(a, r.w0) + 0.3, hi = Math.min(b, r.w1) - 0.3;
        if (hi - lo < -0.4) continue;
        const np = hi - lo < 1.2 ? 1 : Math.max(2, Math.round((hi - lo) / 11) + 1);
        const cands = r.pipes || (np === 1 ? [(lo + hi) / 2] : Array.from({ length: np }, (_, k) => lo + (hi - lo) * k / (np - 1))), hp = r.pipes ? 0.055 : 0.035;      // pipes: where the elevations draw them
        const cp = r.w + r.out * 0.065, placed = [];
        const clear = (s) => {
          for (const M of BLD.levels) {
            if (M.y > ey) continue;
            for (const wd of M.windows) {
              const ns = wd.dir === 'N' || wd.dir === 'S';
              if (ns !== (r.ax === 'x') || Math.abs(wd.plane - r.w) > 0.6) continue;
              if (s > wd.a0 - 0.14 && s < wd.a1 + 0.14) return false;
            }
            for (const d of M.doors) {
              const [x, z] = XZ(s, cp), bb = d.box;
              if (x > bb[0] - 0.25 && x < bb[1] + 0.25 && z > bb[2] - 0.25 && z < bb[3] + 0.25) return false;
            }
          }
          return true;
        };
        for (const c0 of cands) {
          let s = null;
          const okQ = (q) => q >= Math.max(a, r.w0) + 0.12 && q <= Math.min(b, r.w1) - 0.12 && clear(q);
          if (r.pipes) s = c0; else for (let t = 0; t <= 4.5 && s === null; t += 0.15) { if (okQ(c0 + t)) s = c0 + t; else if (okQ(c0 - t)) s = c0 - t; }
          if (s === null || placed.some((q) => Math.abs(q - s) < 2.5)) continue;
          placed.push(s);
          const [px, pz] = XZ(s, cp), under = feet(px, pz);
          if (under.some(([M, f]) => M.y < ey && f[4] > ey - 0.15)) continue;
          let bot = groundHeight(px, pz), ground = true;
          for (const [M, f] of under) if (M.y < ey && f[4] + 0.03 > bot) { bot = f[4] + 0.03; ground = false; }
          const topP = ey - 0.32;
          if (topP - bot < 0.3) continue;
          box(gD, s - hp, s + hp, topP, ey - 0.12, r.e + r.out * 0.045, r.e + r.out * 0.115);       // outlet drop
          box(gD, s - hp, s + hp, topP - 0.07, topP, r.w + r.out * 0.03, r.e + r.out * 0.115);      // offset bend
          box(gD, s - hp, s + hp, bot, topP - 0.07, cp - 0.035, cp + hp);                         // downpipe
          for (let y = bot + 0.6; y < topP - 0.3; y += 1.5) box(gD, s - hp - 0.015, s + hp + 0.015, y - 0.02, y + 0.02, r.w, cp + r.out * (hp + 0.007));
          if (ground) {
            box(gD, s - hp, s + hp, bot, bot + 0.07, cp, cp + r.out * 0.13);                         // shoe
            box(gS, s - 0.16, s + 0.16, bot - 0.02, bot + 0.012, r.w + r.out * 0.005, r.w + r.out * 0.32); // gully grate
          }
        }
      }
    }
  });
}
function buildSpecialRoof(L, rt, bb) {
  const [x0, x1, z0, z1] = bb, top = bb[4] + (WING[rt] ? 0.05 : 0);     // a mono-pitch roof's surface lies 5 cm over its low wall
  const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2, 'Roof');
  if (WING[rt]) { // the walls under it piece by piece: the south wing is a little wider in front of the staircases beside it
    const { hi, o } = WING[rt], east = rt === 'mono_east', k = (hi - top) / (east ? x1 - x0 : z1 - z0);
    const hAt = roofMono(P.g('metalRoof'), P.g('fascia'), null, x0, x1, z0, z1, top, hi, east ? '-x' : '-z', o, 0.3, roofExposed);
    for (const f of L.foot) if (f[5] === rt) monoInfill(L, P, f[0], f[1], f[2], f[3], hAt, bb[4], 0.3);
    if (east) P.g('x:render').box(x1, x1 + 0.1, 7.69, hi - 0.2, z0, z0 + 0.95, undefined, { nx: false });     // the thicker piece of its west wall beside stairs 2 goes on up to the roof
    eavesKit(P, [], [east ? { ax: 'z', w: x0, e: x0 - o[0], out: -1, s0: z0 - o[2], s1: z1 + o[3], w0: z0, w1: z1, ey: top - o[0] * k, side: true, slab: true, pipes: EAVES_PIPES.E }
      : { ax: 'x', w: z0, e: z0 - o[2], out: -1, s0: x0 - o[0], s1: x1 + o[1], w0: x0, w1: x1, ey: top - o[2] * k, side: true, slab: true, pipes: EAVES_PIPES.S }]);
  } else if (rt === 'hall') {
    hallRoof(P, bb);
  } else if (rt === 'butterfly') {
    upperRoof(P);
  } else if (rt === 'sen') {
    senRoof(L, P);
  } else if (rt === 'old55') {
    retainedSlates(P); retainedEaves(P); retainedStacks(P);
  }
}
// The walls of a mono-pitch block rise to the sloping roof. Above the plan's own wall faces this adds
// the rest: outdoors in render, and where a taller room adjoins, that room's paint up to its ceiling
// (no render band inside the room, and nothing coplanar with the plan's faces)
function monoInfill(L, P, x0, x1, z0, z1, hAt, yLow, thick) {
  const mid = V3((x0 + x1) / 2, yLow + 0.1, (z0 + z1) / 2);
  for (const [dn, line, ns, a0, a1] of [['N', z1, true, x0, x1], ['S', z0, true, x0, x1], ['W', x1, false, z0, z1], ['E', x0, false, z0, z1]]) {
    const own = L.faces.filter((f) => f[0] === dn && Math.abs(f[1] - line) < 0.03 && f[3] > a0 + 0.01 && f[2] < a1 - 0.01);
    const out = dn === 'N' || dn === 'W' ? 1 : -1;
    const rooms = L.ceils.filter((c) => c.rect && (ns ? c.rect[0] < a1 && c.rect[1] > a0 : c.rect[2] < a1 && c.rect[3] > a0) && (() => {
      const near = ns ? (out > 0 ? c.rect[2] : c.rect[3]) : (out > 0 ? c.rect[0] : c.rect[1]);
      return (near - line) * out > -0.02 && (near - line) * out < 0.45;
    })());
    const cuts = new Set([a0, a1]);
    for (const f of own) { cuts.add(Math.max(a0, f[2])); cuts.add(Math.min(a1, f[3])); }
    for (const c of rooms) for (const v of ns ? [c.rect[0], c.rect[1]] : [c.rect[2], c.rect[3]]) if (v > a0 && v < a1) cuts.add(v);
    const beside = L.roofs.filter((r) => { const o = line + out * 0.06; return ns ? o > r[3] && o < r[4] : o > r[1] && o < r[2]; });
    for (const r of beside) for (const v of ns ? [r[1], r[2]] : [r[3], r[4]]) if (v > a0 && v < a1) cuts.add(v);
    const ks = [...cuts].sort((a, b) => a - b);
    const pt = (s, y) => (ns ? V3(s, y, line) : V3(line, y, s));
    const h = (s) => (ns ? hAt(s, line) : hAt(line, s)) - thick;
    const band = (gb, p, q, yb, cap) => { // polygon between yb and min(cap, roof underside)
      const xs = [p, q];
      for (const lvl of [yb, cap]) { const hp = h(p), hq = h(q); if ((hp - lvl) * (hq - lvl) < 0) xs.push(p + ((lvl - hp) / (hq - hp)) * (q - p)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i++) {
        const u = xs[i], v = xs[i + 1];
        if (v - u < 0.005) continue;
        const tu = Math.min(cap, h(u)), tv = Math.min(cap, h(v));
        if (tu < yb + 0.005 && tv < yb + 0.005) continue;
        const f = [pt(u, yb), pt(v, yb)];
        if (tv > yb + 0.005) f.push(pt(v, tv));
        if (tu > yb + 0.005) f.push(pt(u, tu));
        if (f.length >= 3) gb.face(f, undefined, mid);
      }
    };
    for (let k = 0; k + 1 < ks.length; k++) {
      const p = ks[k], q = ks[k + 1];
      if (q - p < 0.01) continue;
      let from = yLow, grew = true;
      while (grew) {
        grew = false;
        for (const f of own) if (f[2] <= p + 0.01 && f[3] >= q - 0.01) for (const [y0, y1] of f[4]) if (y0 <= from + 0.02 && y1 > from + 0.001) { from = y1; grew = true; }
      }
      const m = (p + q) / 2;
      if (from === yLow) { const r = beside.find((r) => (ns ? m > r[1] && m < r[2] : m > r[3] && m < r[4])); if (r && r[0] < from) from = r[0]; }     // no wall of the plan on this line: from the flat roof beside it
      const room = rooms.find((c) => (ns ? c.rect[0] <= m && c.rect[1] >= m : c.rect[2] <= m && c.rect[3] >= m));
      if (room && room.y > from + 0.01) {
        band(gbFor(P, finishOf(room.type)[0]), p, q, from, room.y + 0.05);
        from = room.y + 0.05;
      }
      band(P.g('x:render'), p, q, from, 1e9);
    }
  }
}
function buildRoofExtras() {
  const P = spart('F', 25, -35, 'Roof');
  roofPlant(P); porchRoof();
  // roof furniture
  const topAt = (x, z) => { let t = null; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3] && (!t || f[4] > t.y)) t = { y: f[4], type: f[5], L: M }; return t; };
  const flatTop = (t) => t && ['flat', 'edge', 'band', 'none'].includes(t.type);
  const LF = BLD.levels.find((M) => M.id === 'F'), ms = LF && LF.special && LF.special.mono_south;
  if (ms) { // boiler flue terminals where the flues from the boiler room below come through the mono-pitch roof
    const [, , mz0, mz1, mt] = ms, hS = (z) => mt + (WING.mono_south.hi - mt) * (z - mz0) / (mz1 - mz0);
    for (const x of [34.43, 34.73]) {          // over the shaft in the corner of R.107
      const z = -48.83, h = hS(z);
      P.g('rail').cyl(x, z, 0.09, h - 0.1, h + 1.25, 12);
      P.g('rail').cyl(x, z, 0.17, h - 0.08, h + 0.1, 12);                  // weathering collar
      P.g('rail').cyl(x, z, 0.15, h + 1.3, h + 1.38, 12);                  // rain cap on its stays
      P.g('rail').cyl(x, z, 0.02, h + 1.25, h + 1.3, 4);
    }
  }
  // soil vent pipes and mushroom extract cowls above the toilets and changing rooms
  for (const L of BLD.levels) for (const r of L.rooms) {
    if (!(r.type === 'wc' || r.type === 'changing') || !r.rect) continue;
    const [x0, x1, z0, z1] = r.rect, t = topAt((x0 + x1) / 2, (z0 + z1) / 2);
    if (!flatTop(t)) continue;
    const y = t.y + 0.03, sx = x0 + 0.35, sz = z1 - 0.35;
    if (flatTop(topAt(sx, sz)) && Math.abs(topAt(sx, sz).y - t.y) < 0.01) {
      P.g('steel').cyl(sx, sz, 0.055, y - 0.02, y + 0.9, 8);
      P.g('steel').cyl(sx, sz, 0.075, y + 0.9, y + 1.0, 8);                 // terminal cage
      P.g('fascia').cyl(sx, sz, 0.12, y - 0.01, y + 0.08, 8);               // flashing boot
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (t.L !== L) continue; // rooms lower down share the extract of the room above
    const old = existingAt(L.id, cx, cz), k = old ? 0.55 : 1, g = P.g(old ? 'fascia' : 'rail');  // small dark ones on the kept toilets
    g.cyl(cx, cz, 0.15 * k, y - 0.02, y + 0.42 * k, 10);
    g.cyl(cx, cz, 0.3 * k, y + 0.42 * k, y + 0.5 * k, 10);
    g.cyl(cx, cz, 0.22 * k, y + 0.5 * k, y + 0.6 * k, 10);
  }
  bandRoofs();
  linkRoof();
  // name on the gable of the 1955 school house (north face of the cross wing)
  const signMat = new THREE.MeshStandardMaterial({ map: TEX.sign, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  MAT.sign = signMat;
  retainedLettering();
  // new school sign on the entrance link
  const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.65), signMat); sg2.position.set(42.0, 4.05, -14.43); sg2.rotation.y = Math.PI; sg2.name = 'Sign_Entrance';
  G.newBuild.add(sg2);
}

// ---------------------------------------------------------------- rooms & walk surfaces
function collectRooms() {
  for (const L of BLD.levels) {
    for (const r of L.rooms) {
      const area = (r.rect[1] - r.rect[0]) * (r.rect[3] - r.rect[2]);
      SCHOOL.rooms.push(Object.assign({ level: L.id, area }, r));
    }
    for (const f of L.floors) {
      SCHOOL.surfaces.push({ x0: f.rect[0], x1: f.rect[1], z0: f.rect[2], z1: f.rect[3], y: f.y, kind: 'floor', room: f.room });
    }
  }
}
function roomAt(x, z, y) {
  let best = null, bd = 1e9;
  for (const r of SCHOOL.rooms) {
    if (r.type === 'void') continue;
    const inside = x >= r.rect[0] && x <= r.rect[1] && z >= r.rect[2] && z <= r.rect[3];
    if (!inside) continue;
    const dy = Math.abs(y - r.y);
    const lvY = LVL[r.level].y;
    const dl = r.type === 'stair' ? Math.min(dy, Math.abs(y - lvY)) : dy;
    if (dl < bd) { bd = dl; best = r; }
  }
  return bd < 2.2 ? best : null;
}

// external steps wherever an outside door sits above the ground outside it
function buildExternalSteps() {
  const steps = [];
  for (const d of LVL.G.doors) {
    if (!d.ext || !d.out) continue;
    if (d.look === 'porch') { retainedEntrance(d); continue; }
    if ((d.x < 10.5 && d.z < -46) || (d.x > 85 && (d.z < -34 || d.z > -23))) continue; // these have a raised walk, a landing of their own (47-southside.js), the level play area (49-court.js)
    if (d.look === 'sen' && d.ax === 'z' && d.out < 0 && d.base > 0.3) continue;   // these two open onto the paved ramps of the court
    const [bx0, bx1, bz0, bz1] = d.box, alongX = d.ax === 'x', sgn = d.out;
    const edge = alongX ? (sgn < 0 ? bz0 : bz1) : (sgn < 0 ? bx0 : bx1);
    const c = alongX ? (bx0 + bx1) / 2 : (bz0 + bz1) / 2, w = (alongX ? bx1 - bx0 : bz1 - bz0) + 0.9;
    steps.push({ edge, c, w, alongX, sgn, base: d.base });
  }
  courtRamps();
  for (const s of steps) {
    const out = (t) => s.edge + s.sgn * t;
    const probe = s.alongX ? walkY(s.c, out(3.5)) : walkY(out(3.5), s.c);
    const drop = s.base - probe;
    const old = s.base > 0.2, deep = Math.min(probe, Y_PAVE) - 0.4;            // the 1955 school: one step is enough, risers of up to 0.17 as drawn; everything reaches well below the ground
    if (drop < (old ? 0.06 : 0.18)) continue;
    const n = old ? Math.max(1, Math.ceil((drop - 0.02) / 0.17)) : Math.ceil(drop / 0.16), rise = drop / n, run = 0.3, land = 1.2;
    const P = spart('G', s.alongX ? s.c : out(1), s.alongX ? out(1) : s.c, 'Steps');
    const box = (t0, t1, y0, y1, key) => {
      const a = out(t0), b = out(t1);
      if (s.alongX) P.g(key).box(s.c - s.w / 2, s.c + s.w / 2, y0, y1, Math.min(a, b), Math.max(a, b));
      else P.g(key).box(Math.min(a, b), Math.max(a, b), y0, y1, s.c - s.w / 2, s.c + s.w / 2);
    };
    box(0, land, deep, s.base, 'concrete');
    // n risers need only n - 1 treads above the landing: the last riser lands on the paving (a tread there would lie flush with it and flicker)
    for (let k = 1; k < n; k++) box(land + (k - 1) * run, land + k * run, deep, s.base - k * rise, 'concrete');
    // handrails
    for (const side of n < 2 ? [] : [-1, 1]) {
      const wv = s.c + side * (s.w / 2 - 0.05);
      const p0 = s.alongX ? V3(wv, s.base + 0.9, out(land)) : V3(out(land), s.base + 0.9, wv);
      const p1 = s.alongX ? V3(wv, probe + 0.9, out(land + n * run)) : V3(out(land + n * run), probe + 0.9, wv);
      const U = p1.clone().sub(p0); const len = U.length(); U.normalize();
      P.g('rail').obox(p0.clone().add(p1).multiplyScalar(0.5), U, s.alongX ? V3(1, 0, 0) : V3(0, 0, 1), len / 2, 0.025, 0.025);
      for (const p of [p0, p1]) P.g('rail').box(p.x - 0.025, p.x + 0.025, p.y - 0.9, p.y, p.z - 0.025, p.z + 0.025);
    }
    // walking surfaces: landing + a ramp over the treads
    const r0 = out(0), r1 = out(land), r2 = out(land + n * run);
    if (s.alongX) {
      SCHOOL.surfaces.push({ x0: s.c - s.w / 2, x1: s.c + s.w / 2, z0: Math.min(r0, r1), z1: Math.max(r0, r1), y: s.base, kind: 'landing' });
      SCHOOL.surfaces.push({ x0: s.c - s.w / 2, x1: s.c + s.w / 2, z0: Math.min(r1, r2), z1: Math.max(r1, r2), ramp: { ax: 'z', dir: s.sgn > 0 ? -1 : 1, y0: probe, y1: s.base }, kind: 'flight' });
    } else {
      SCHOOL.surfaces.push({ x0: Math.min(r0, r1), x1: Math.max(r0, r1), z0: s.c - s.w / 2, z1: s.c + s.w / 2, y: s.base, kind: 'landing' });
      SCHOOL.surfaces.push({ x0: Math.min(r1, r2), x1: Math.max(r1, r2), z0: s.c - s.w / 2, z1: s.c + s.w / 2, ramp: { ax: 'x', dir: s.sgn > 0 ? -1 : 1, y0: probe, y1: s.base }, kind: 'flight' });
    }
  }
}
function buildNewBuild() {
  buildSchoolMaterials();
  collectRooms();
  buildWalls();
  buildLowWalls();
  buildWindows();
  buildPanels();
  buildFloorsCeilings();
  buildStairs();
  rampFittings();
  oldSchoolSteps();
  buildMovableWalls();
  buildLifts();
  buildDoors();
  buildExternalSteps();
  buildRoofs();
}
function buildExisting() {
  retainedDoors();
  retainedFittings(); cornerBeads(); courtFoot();
  retainedBeds();
  for (const key of Object.keys(SPARTS)) SPARTS[key].build();
}

// ---------------------------------------------------------------------------
// Furniture and fittings, room by room, following the Department of Education room data sheets
// (SDG 02-03 post-primary, SDG 02-04 special needs, SDG 02-06 sanitary). Pieces are prefabs (52/53-*.js)
// baked into a few meshes per floor.
// ---------------------------------------------------------------------------
const SEATS = [];          // chairs people can sit on: {x,y,z,h, room}
const STANDS = [];         // teacher spots
// the older box / cylinder / glowing-panel helpers, now baked with everything else
const fb = (x, y, z, sx, sy, sz, rot, col) => put('unitBox', x, y, z, rot, col, [sx, sy, sz]);
const fc = (x, y, z, r, h, col) => put('unitCyl', x, y, z, 0, col, [r * 2, h, r * 2]);
const fg = (x, y, z, sx, sy, sz, rot, col) => put('unitGlow', x, y, z, rot, col, [sx, sy, sz]);
const C = {
  oak: '#b98b5c', beech: '#d2b48a', white: '#eeeeea', grey: '#8a8f93', dark: '#33373b', black: '#1d1f21', blue: '#3d6c9e', red: '#b2423b',
  green: '#4f8a63', teal: '#3f8a8a', yellow: '#d9b23c', board: '#f6f8f8', steel: '#b6bcc0', cork: '#b88a56',
  sofa: '#566b7c', plant: '#4c7a3f', pot: '#8b5a3c',
};
const CHAIR_COLS = ['#2f63a8', '#c0392b', '#2e8b57', '#e0a526', '#3a8f9a', '#7b5ea7'];
const LEVEL_BY_ID = {};
const CEIL = new Map(); // level|room -> ceiling height
const ceilOf = (r) => CEIL.get(r.level + '|' + r.code) ?? (r.y + 2.9);

// room-local frame: a along the long side (u), b across (v), origin at the room centre
function roomFrame(r) {
  const [x0, x1, z0, z1] = r.rect;
  const w = x1 - x0, d = z1 - z0;
  const alongX = w >= d;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const L = alongX ? w : d, W = alongX ? d : w;
  const toW = (a, b) => (alongX ? [cx + a, cz + b] : [cx + b, cz + a]);
  // local facing angle -> world rot (0 = facing +a; a piece with rot t faces world (cos t, -sin t))
  const rot = (ang) => (alongX ? ang : Math.atan2(-Math.cos(ang), -Math.sin(ang)));
  return { L, W, toW, rot, alongX, cx, cz, y: r.y };
}
// world position of a point given in a piece's own frame (piece at x,z turned by rot)
const P2 = (p, y) => [p[0], y, p[1]]; // [x, z] + height -> [x, y, z]
const lp = (x, z, rot, lx, lz) => [x + Math.cos(rot) * lx + Math.sin(rot) * lz, z - Math.sin(rot) * lx + Math.cos(rot) * lz];
const facing = (rot) => [Math.cos(rot), -Math.sin(rot)];
function doorPts(r) {
  const out = [];
  for (const d of SCHOOL.doors) if (d.L === r.level && d.d.rooms && d.d.rooms.includes(r.code)) out.push([d.center.x, d.center.z]);
  for (const d of (LEVEL_BY_ID[r.level] || { doors: [] }).doors) if (d.kind === 'open' && d.rooms && d.rooms.includes(r.code)) out.push([d.x, d.z]);
  return out;
}
// turn for shelf(): its back (local +z) towards the room's +b wall (sgn 1) or -b wall (sgn -1)
const backTo = (F, sgn) => (F.alongX ? Math.atan2(0, sgn) : Math.atan2(sgn, 0));
const nearDoor = (pts, x, z, rad = 1.3) => pts.some(([px, pz]) => Math.hypot(px - x, pz - z) < rad);

// ---- walls of a room: which stretches are solid, clear of doors and (for tall pieces) of windows ----
function side(r, s) {
  const [x0, x1, z0, z1] = r.rect, alongX = s[0] === 'z';
  const c = { x0, x1, z0, z1 }[s], out = s[1] === '0' ? -1 : 1;
  const rot = s === 'x0' ? 0 : s === 'x1' ? Math.PI : s === 'z0' ? -Math.PI / 2 : Math.PI / 2;
  return { s, alongX, c, out, a0: alongX ? x0 : z0, a1: alongX ? x1 : z1, rot, at: (a, off = 0) => (alongX ? [a, c - out * off] : [c - out * off, a]) };
}
function sideBlocks(r, S, top) {
  const out = [], L = LEVEL_BY_ID[r.level];
  const add = (box, ax) => {
    const [bx0, bx1, bz0, bz1] = box;
    if (S.alongX) { if (ax !== 'x' || Math.abs((bz0 + bz1) / 2 - S.c) > 0.6 || bx1 < S.a0 || bx0 > S.a1) return; out.push([bx0 - 0.35, bx1 + 0.35]); }
    else { if (ax !== 'z' || Math.abs((bx0 + bx1) / 2 - S.c) > 0.6 || bz1 < S.a0 || bz0 > S.a1) return; out.push([bz0 - 0.35, bz1 + 0.35]); }
  };
  for (const d of SCHOOL.doors) if (d.L === r.level) add(d.d.box, d.d.ax);
  for (const d of L.doors) if (d.kind === 'open' || d.kind === 'lift') add(d.box, d.ax);
  for (const W of L.windows) {
    const s = W.dir === 'N' ? 'z1' : W.dir === 'S' ? 'z0' : W.dir === 'W' ? 'x1' : 'x0';
    if ((W.kind === 'view' ? S.alongX !== (W.dir === 'N') : s !== S.s) || Math.abs(W.plane - S.c) > 0.8) continue;
    if (W.sill - r.y < top && W.a1 > S.a0 && W.a0 < S.a1) out.push([W.a0 - 0.05, W.a1 + 0.05]);
  }
  // wall pieces and small rooms standing in front of this side (wall stubs, ducts, hoist cupboard)
  const near = Math.min(S.c, S.c - S.out * 0.6), far = near + 0.6;
  for (const [x0, x1, z0, z1] of [...(L.inner || []), ...L.rooms.filter((q) => q.rect && q.code !== r.code).map((q) => q.rect)]) {
    const [c0, c1, a0, a1] = S.alongX ? [z0, z1, x0, x1] : [x0, x1, z0, z1];
    if (c0 < far - 0.02 && c1 > near + 0.02 && a1 > S.a0 + 0.02 && a0 < S.a1 - 0.02) out.push([a0 - 0.05, a1 + 0.05]);
  }
  for (const d of L.doors) if (d.screen && S.alongX !== (d.ax === 'x')) { // corridor doors stand open against the walls
    const p = S.alongX ? d.x : d.z, e = p + (d.sw || 1) * d.w / 2;
    if (Math.abs(S.c - (S.alongX ? d.z : d.x)) < d.w / 2 + 0.4) out.push([Math.min(p, e) - 0.15, Math.max(p, e) + 0.1]);
  }
  return out;
}
// a wall at (x, z) at the height of room r's fittings: wallAt also counts the floor below (its band reaches 3.9 m),
// so a ground-floor wall under an open first-floor landing read as a wall and lights went up on thin air
function wallBeside(x, z, r) {
  const i = Math.floor((x - WK.x0) / WK.cell), j = Math.floor((z - WK.z0) / WK.cell);
  if (i < 0 || j < 0 || i >= WK.nx || j >= WK.nz) return false;
  const k = j * WK.nx + i, b0 = r.y + 1.0, b1 = r.y + 1.9;
  for (const L of BLD.levels) {
    const g = WK.grids[L.id], sp = LEVEL_SPAN[L.id];
    if (!g || !sp || !g[k]) continue;
    if (L.id === r.level || (L.y >= r.y - 1.0 && b0 < sp[1] && b1 > sp[0])) return true;
  }
  return false;
}
function sideIsWall(r, S, a) { const [x, z] = S.at(a, -0.06); return wallBeside(x, z, r); }
function freeRuns(r, s, o = {}) {
  const S = typeof s === 'string' ? side(r, s) : s;
  const top = o.top ?? 2.1, margin = o.margin ?? 0.12, step = 0.1, min = o.min ?? 0.4;
  const blocks = sideBlocks(r, S, top), runs = [];
  let start = null, last = null;
  for (let a = S.a0 + margin; a <= S.a1 - margin + 1e-6; a += step) {
    const ok = !blocks.some(([b0, b1]) => a > b0 && a < b1) && (o.noWallCheck || sideIsWall(r, S, a));
    if (ok) { if (start === null) start = a; last = a; }
    if (!ok && start !== null) { if (last - start >= min) runs.push([start, last]); start = null; }
  }
  if (start !== null && last - start >= min) runs.push([start, last]);
  return runs;
}
// centres of n pieces of width w packed into the runs (centred in each run)
function slots(runs, w, gap = 0, max = Infinity) {
  const out = [];
  for (const [a0, a1] of runs) {
    const n = Math.min(max - out.length, Math.floor((a1 - a0 + gap + 1e-6) / (w + gap)));
    if (n <= 0) continue;
    let a = (a0 + a1) / 2 - (n * w + (n - 1) * gap) / 2 + w / 2;
    for (let k = 0; k < n; k++) { out.push(a); a += w + gap; }
  }
  return out;
}
// ---- keeping big pieces clear of each other within a room ----
// world box [x0, x1, z0, z1] of a wall piece w wide (along the wall) and d deep, its back off the wall
function wallBox(r, s, a, w, d, off = 0) {
  const S = side(r, s), p = S.c - S.out * off, q = S.c - S.out * (off + d);
  return S.alongX ? [a - w / 2, a + w / 2, Math.min(p, q), Math.max(p, q)] : [Math.min(p, q), Math.max(p, q), a - w / 2, a + w / 2];
}
// world box of an area centred at (a, b) in a room frame, la long (along a) and lb wide (along b)
function frameBox(F, a, b, la, lb) {
  const [x0, z0] = F.toW(a - la / 2, b - lb / 2), [x1, z1] = F.toW(a + la / 2, b + lb / 2);
  return [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)];
}
const boxHit = (A, B, m = 0.02) => A[0] < B[1] - m && A[1] > B[0] + m && A[2] < B[3] - m && A[3] > B[2] + m;
// runs with the given stretches cut out (each widened by gap); pieces shorter than min are dropped
function minusTaken(runs, taken, min = 0.4, gap = 0.03) {
  let out = runs;
  for (const [t0, t1] of taken) out = out.flatMap(([a0, a1]) => (t1 + gap <= a0 || t0 - gap >= a1 ? [[a0, a1]] : [[a0, t0 - gap], [t1 + gap, a1]]).filter(([p, q]) => q - p >= min - 1e-6));
  return out;
}
// stretches of side s blocked by boxes in occ that come within d of that wall
function takenOn(r, s, occ, d) {
  const S = side(r, s), lo = Math.min(S.c, S.c - S.out * d), hi = Math.max(S.c, S.c - S.out * d), out = [];
  for (const b of occ) { const [p, q] = S.alongX ? [b[2], b[3]] : [b[0], b[1]]; if (p < hi - 0.01 && q > lo + 0.01) out.push(S.alongX ? [b[0], b[1]] : [b[2], b[3]]); }
  return out;
}
// free runs of side s for pieces d deep, clear of everything already in occ
const runsClear = (r, s, o, occ, d) => minusTaken(freeRuns(r, s, o), takenOn(r, s, occ, d), o.min ?? 0.4);
// a pot plant in the first room corner that is clear of occ and of the doors
function cornerPlant(F, occ, doors, sc = 0.9) {
  for (const [sa, sb] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const a = sa * (F.L / 2 - 0.42), b = sb * (F.W / 2 - 0.42), bx = frameBox(F, a, b, 0.6, 0.6), [px, pz] = F.toW(a, b);
    if (occ.some((o) => boxHit(o, bx)) || nearDoor(doors, px, pz, 1.1)) continue;
    plant(px, F.y, pz, sc); occ.push(bx); return true;
  }
  return false;
}
// place a wall piece along a side at position a, back on the wall, facing into the room
function atWall(r, s, a, name, y = r.y, tint = null, scale = 1, off = 0) {
  const S = side(r, s), [x, z] = S.at(a, off);
  put(name, x, y, z, S.rot, tint, scale);
  return { x, z, rot: S.rot };
}
// printed sign / poster on a wall, centred at a, height yc
function wallSign(r, s, a, yc, cell, w, h, kind = 'sign', off = 0.016) {
  const S = side(r, s), [x, z] = S.at(a, off);
  signQuad(cell, x, yc, z, S.rot, w, h, kind);
}
function sidesBy(r, pred) { return ['x0', 'x1', 'z0', 'z1'].map((s) => side(r, s)).filter(pred); }
// the side of a room that holds most of its doors (usually the corridor wall)
function doorSide(r) {
  const doors = doorPts(r); if (!doors.length) return null;
  const [x0, x1, z0, z1] = r.rect, [dx, dz] = doors[0];
  const dist = { x0: Math.abs(dx - x0), x1: Math.abs(dx - x1), z0: Math.abs(dz - z0), z1: Math.abs(dz - z1) };
  return Object.keys(dist).sort((a, b) => dist[a] - dist[b])[0];
}
const opposite = (s) => ({ x0: 'x1', x1: 'x0', z0: 'z1', z1: 'z0' })[s];

// ---- pieces ---------------------------------------------------------------------
function chair(x, y, z, rot, col = CHAIR_COLS[0], sit = true, room = null) { put('chair', x, y, z, rot, col); if (sit) SEATS.push({ x, y, z, h: rot, room }); }
function stoolSeat(x, y, z, faceRot, room, col = '#3d4a56') { put('stool', x, y, z, faceRot, col); SEATS.push({ x, y, z, h: faceRot, room, stool: true }); }
function table(x, y, z, sx, sz, rot, col = C.beech, h = 0.72) {
  fb(x, y + h - 0.015, z, sx, 0.03, sz, rot, col);
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const k of [-1, 1]) fb(x + c * k * (sx / 2 - 0.05), y + (h - 0.03) / 2, z - s * k * (sx / 2 - 0.05), 0.04, h - 0.03, sz - 0.08, rot, C.grey);
}
function roundTable(x, y, z, r = 0.6, col = C.beech) { fc(x, y + 0.715, z, r, 0.03, col); fc(x, y + 0.36, z, 0.05, 0.7, C.grey); fc(x, y + 0.02, z, 0.28, 0.04, C.grey); }
function shelf(x, y, z, len, depth, h, rot, col = C.oak, books = true) {
  if (!books) { fb(x, y + h / 2, z, len, h, depth, rot, col); return; }
  const c = Math.cos(rot), s = Math.sin(rot);
  const at = (lx, lz) => [x + c * lx + s * lz, z - s * lx + c * lz];
  const [bkx, bkz] = at(0, depth / 2 - 0.01); fb(bkx, y + h / 2, bkz, len, h, 0.02, rot, col);
  for (const sd of [-1, 1]) { const [sx, sz] = at(sd * (len / 2 - 0.01), 0); fb(sx, y + h / 2, sz, 0.02, h, depth, rot, col); }
  fb(x, y + h - 0.01, z, len, 0.02, depth, rot, col);
  const R = mulberry32(Math.round(x * 13 + z * 7 + h * 3));
  const cols = ['#7a3b34', '#2f5d7c', '#c49a3a', '#3f6b45', '#6b4f8a', '#b8643a', '#e4dccb', '#30343a', '#8c2f39', '#46708f'];
  const n = Math.max(1, Math.round(h / 0.38));
  for (let k = 0; k < n; k++) {
    const yy = y + 0.06 + (k * (h - 0.1)) / n;
    fb(x, yy, z, len - 0.04, 0.02, depth - 0.02, rot, col);
    let a = -len / 2 + 0.04;
    while (a < len / 2 - 0.07) {
      const bw = 0.025 + R() * 0.035, bh = Math.min(0.32, (h - 0.1) / n - 0.05) * (0.7 + R() * 0.3);
      if (R() < 0.07) { a += 0.07 + R() * 0.08; continue; }
      const [bx2, bz2] = at(a + bw / 2, 0.02);
      fb(bx2, yy + 0.01 + bh / 2, bz2, bw, bh, depth * 0.72, rot, cols[Math.floor(R() * cols.length)]);
      a += bw + 0.003;
    }
  }
}
function plant(x, y, z, s = 1) { put('plantPot', x, y, z, x * 3.1, null, s); }
function screenOn(x, y, z, rot, w, h, cell) { const [fx, fz] = facing(rot); signQuad(cell, x + fx * 0.004, y, z + fz * 0.004, rot, w, h, 'lit'); }
// desk monitor + glowing screen, facing direction rot (the user sits on the -rot side)
function pcAt(x, y, z, rot, content = 'desktop') {
  put('monitor', x, y, z, rot + Math.PI);
  const [fx, fz] = facing(rot + Math.PI);
  signQuad(screenCell(content), x + fx * 0.006, y + 0.285, z + fz * 0.006, rot + Math.PI, 0.515, 0.29, 'lit');
}
// things on a student desk and a bag by the chair (walk-only detail)
function deskLife(R, x, y, z, rot, chairX, chairZ) {
  if (R() < 0.75) { const [px, pz] = lp(x, z, rot, (R() - 0.5) * 0.15, (R() - 0.5) * 0.3); put('copies', px, y + 0.73, pz, rot + (R() - 0.5) * 0.6, null); }
  if (R() < 0.5) { const [px, pz] = lp(x, z, rot, 0.12, (R() - 0.5) * 0.4); put('pencilCase', px, y + 0.73, pz, rot + 1.2, ['#c0392b', '#2f63a8', '#2e8b57', '#1d1f21', '#8e44ad'][Math.floor(R() * 5)]); }
  if (R() < 0.35) { const [px, pz] = lp(x, z, rot, 0.15, 0.25 * (R() < 0.5 ? -1 : 1)); put('bottle', px, y + 0.73, pz, 0, ['#4fc3f7', '#ff8a65', '#aed581', '#e0e0e0'][Math.floor(R() * 4)]); }
  if (chairX !== undefined && R() < 0.65) { const [bx, bz] = lp(chairX, chairZ, rot, 0.05, 0.38 * (R() < 0.5 ? -1 : 1)); put('bag', bx, y, bz, rot + (R() - 0.5) * 1.2, ['#1f2f4d', '#2b2b2b', '#7a2531', '#3e5c3a', '#24486b', '#b36b2a'][Math.floor(R() * 6)]); }
}

// ---- teaching wall: interactive panel between whiteboards, clock above (SDG 02-03 7.1) ----
function teachingWall(r, s, lesson = 0) {
  const S = side(r, s), mid = (S.a0 + S.a1) / 2;
  const runs = freeRuns(r, S, { top: 2.2, min: 1.9 });
  const run = runs.sort((p, q) => Math.abs((p[0] + p[1]) / 2 - mid) - Math.abs((q[0] + q[1]) / 2 - mid))[0];
  if (!run) return null;
  const c = Math.max(run[0] + 0.95, Math.min(run[1] - 0.95, mid));
  const [x, z] = S.at(c, 0);
  put('ifpd', x, r.y + 0.95, z, S.rot);
  const [fx, fz] = facing(S.rot);
  signQuad(lessonCell(lesson), x + fx * 0.093, r.y + 1.45, z + fz * 0.093, S.rot, 1.66, 0.94, 'lit');
  for (const k of [-1, 1]) { const a = c + k * 1.6; if (a - 0.6 > run[0] - 0.05 && a + 0.6 < run[1] + 0.05) atWall(r, s, a, 'wboard', r.y + 0.9); }
  atWall(r, s, c, 'clock', r.y + 2.45);
  return { x, z, rot: S.rot, a: c };
}
// notice board 1200 x 900, its middle 1.5 m above the floor, with A3 sheets pinned to it (a third one where only two are asked for)
function noticeBoard(r, s, a, col, kinds) {
  atWall(r, s, a, 'pinboard', r.y + 1.05, col);
  const k3 = kinds.length === 2 ? [kinds[0], (kinds[0] * 5 + kinds[1] + 3) % 16, kinds[1]] : kinds;
  k3.forEach((k, i) => wallSign(r, s, a + (i - (k3.length - 1) / 2) * 0.375, r.y + 1.5 + [0.05, -0.04, 0.02][i % 3], posterCell(k), 0.297, 0.42, 'sign', 0.02));
}
function postersOn(r, s, n, R, kinds = null) {
  const runs = freeRuns(r, s, { top: 2.2, min: 0.7 });
  const pos = slots(runs, 1.3, 0.5, n);
  for (const a of pos) {
    const col = ['#2c5e8a', '#8a2c3b', '#2e6b4f', '#6a5a8c', '#a0522d'][Math.floor(R() * 5)];
    noticeBoard(r, s, a, col, kinds || [Math.floor(R() * 16), Math.floor(R() * 16)]);
  }
  return pos.length;
}

// ---- room furnishers -------------------------------------------------------------
function furnishClassroom(r) {
  const F = roomFrame(r), doors = doorPts(r);
  const R = mulberry32(Math.round(F.cx * 100 + F.cz * 10));
  let front = 1;
  if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, Math.floor(R() * 8));
  // teacher's desk in the front corner away from the door, facing the class
  const dSide = doorSide(r);
  let bSign = 1;
  if (dSide && dSide !== tSide && dSide !== opposite(tSide)) { const S = side(r, dSide); const [dx, dz] = S.at((S.a0 + S.a1) / 2, 0); const b = F.alongX ? dz - F.cz : dx - F.cx; bSign = b > 0 ? -1 : 1; }
  const deskRot = F.rot(front > 0 ? Math.PI : 0);
  const [tx, tz] = F.toW(front * (F.L / 2 - 1.25), bSign * (F.W / 2 - 1.15));
  put('tdesk', tx, F.y, tz, deskRot);
  pcAt(...P2(lp(tx, tz, deskRot, 0.12, 0.15), F.y + 0.75), deskRot);
  { const [cx2, cz2] = lp(tx, tz, deskRot, -0.6, 0); put('swivel', cx2, F.y, cz2, deskRot, '#2b3a4a'); }
  { const [sx0, sz0] = F.toW(front * (F.L / 2 - 1.0), -bSign * 0.8); STANDS.push({ x: sx0, y: F.y, z: sz0, h: F.rot(front > 0 ? Math.PI : 0), room: r.code }); }
  // student desks: rows of double desks facing the front, or pods of four for group work (Junior Cycle)
  const pods = R() < 0.45 && F.W > 6;
  const col = CHAIR_COLS[Math.floor(R() * CHAIR_COLS.length)];
  const aFront = F.L / 2 - 2.35, aBack = -F.L / 2 + 1.0;
  if (pods) {
    for (let a = aFront - 0.95; a >= aBack + 0.9; a -= 2.35) for (let b = -F.W / 2 + 1.55; b <= F.W / 2 - 1.5; b += 2.15) {
      const [px, pz] = F.toW(front * a, b);
      if (nearDoor(doors, px, pz, 1.9)) continue;
      for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
        const rot = F.rot(sa * front > 0 ? Math.PI : 0); // desks face each other across the pod
        const [dx, dz] = F.toW(front * (a + sa * 0.25), b + sb * 0.35);
        put('desk1', dx, F.y, dz, rot);
        const [cx2, cz2] = F.toW(front * (a + sa * 0.72), b + sb * 0.35);
        chair(cx2, F.y, cz2, rot, col, true, r.code);
        deskLife(R, dx, F.y, dz, rot, cx2, cz2);
      }
    }
  } else {
    const nb = F.W > 6 ? 3 : 2;
    for (let a = aFront; a >= aBack + 0.4; a -= 1.3) for (let k = 0; k < nb; k++) {
      const b = (k - (nb - 1) / 2) * (F.W > 6 ? 2.05 : 2.0);
      const [dx, dz] = F.toW(front * a, b);
      if (nearDoor(doors, dx, dz, 1.4)) continue;
      const rot = F.rot(front > 0 ? 0 : Math.PI);
      put('desk2', dx, F.y, dz, rot);
      for (const sb of [-0.3, 0.3]) {
        const [cx2, cz2] = F.toW(front * (a - 0.52), b + sb);
        chair(cx2, F.y, cz2, rot, col, true, r.code);
        deskLife(R, ...P2(F.toW(front * a, b + sb), F.y), rot, cx2, cz2);
      }
    }
  }
  // back wall: storage press, bookcase and pinboards; corridor wall: display board; recycling bins by the door
  const bSide = opposite(tSide);
  const backRuns = freeRuns(r, bSide, { top: 2.2, min: 1.0 }), taken = []; // stretches of the back wall already used
  if (backRuns.length) {
    const [a0, a1] = backRuns[0];
    atWall(r, bSide, a0 + 0.5, 'cupboard', F.y, '#dcc49c'); taken.push([a0, a0 + 1.0]);
    const S = side(r, bSide);
    if (a1 - a0 > 2.8) { const [sx, sz] = S.at(a0 + 1.95, 0.18); shelf(sx, F.y, sz, 1.6, 0.35, 1.2, S.rot - Math.PI / 2); taken.push([a0 + 1.15, a0 + 2.75]); }
  }
  postersOn(r, bSide, 1, R, null, 1.55);
  if (dSide && dSide !== tSide) postersOn(r, dSide, 1, R);
  if (doors.length) { const [dx, dz] = doors[0]; const S = side(r, dSide || bSide); const a = S.alongX ? dx : dz; const runs = freeRuns(r, S, { top: 1.0, min: 1.1 }); const near = slots(runs, 1.05).filter((p) => S.s !== bSide || !taken.some(([t0, t1]) => p + 0.53 > t0 && p - 0.53 < t1)).sort((p, q) => Math.abs(p - a) - Math.abs(q - a))[0]; if (near !== undefined) atWall(r, S.s, near, 'bins3', F.y, null, 1, 0.02); }
}
function furnishLab(r) {
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 31 + F.cz * 7));
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 8 + Math.floor(R() * 2));
  // teacher's demonstration bench with sink
  const demoRot = F.rot(Math.PI / 2);
  const [qx, qz] = F.toW(front * (F.L / 2 - 1.55), 0);
  put('labIsland', qx, F.y, qz, demoRot); put('labSink', ...P2(lp(qx, qz, demoRot + Math.PI / 2, -0.3, 0.8), F.y), demoRot + Math.PI / 2);
  STANDS.push({ x: F.toW(front * (F.L / 2 - 0.75), 0.4)[0], y: F.y, z: F.toW(front * (F.L / 2 - 0.75), 0.4)[1], h: F.rot(front > 0 ? Math.PI : 0), room: r.code });
  // student island benches (24 places), long axis pointing at the teaching wall
  const islRot = F.rot(Math.PI / 2);
  for (const a of [F.L / 2 - 4.35, F.L / 2 - 7.5]) for (const b of [-1.55, 1.55]) {
    if (a < -F.L / 2 + 1.5) continue;
    const [x, z] = F.toW(front * a, b);
    if (nearDoor(doors, x, z, 1.8)) continue;
    put('labIsland', x, F.y, z, islRot);
    for (const s of [-1, 1]) for (const k of [-0.8, 0, 0.8]) {
      const [sx, sz] = lp(x, z, islRot, s * 0.88, k);
      stoolSeat(sx, F.y, sz, islRot + (s > 0 ? Math.PI : 0), r.code, '#2e4a62');
      if (R() < 0.4) { const [bx, bz] = lp(x, z, islRot, s * 0.4, k); put('copies', bx, F.y + 0.92, bz, islRot + 0.3, null); }
    }
  }
  // safety by the door first: eye-wash, gas shut-off and fire blanket on the wall, extinguishers on their own bit of floor
  const occ = [];
  let eye = null;
  if (doors.length) {
    const dS = doorSide(r), S = side(r, dS), [dx, dz] = doors[0], a = S.alongX ? dx : dz;
    const sl = slots(freeRuns(r, S, { top: 2.0, min: 0.8 }), 0.8).sort((p, q) => Math.abs(p - a) - Math.abs(q - a));
    if (sl[0] !== undefined) { atWall(r, dS, sl[0], 'eyewash', F.y + 1.2); atWall(r, dS, sl[0], 'gasStop', F.y + 1.55); atWall(r, dS, sl[0], 'fireBlanket', F.y + 1.75); wallSign(r, dS, sl[0], F.y + 2.18, safetyCell('eyewash'), 0.22, 0.22); eye = wallBox(r, dS, sl[0], 0.8, 0.3); }
    const ex = sl.slice(1).find((q) => { const [x, z] = S.at(q, 0.24); return !solidNear(x, z, F.y); });
    if (ex !== undefined) { atWall(r, dS, ex, 'extinguishers', F.y, null, 1, 0.02); occ.push(wallBox(r, dS, ex, 0.8, 0.5)); }
  }
  // tall glass cabinets on the back wall, then perimeter benching with sinks on what is left (windows allowed above the worktop)
  const back = opposite(tSide);
  slots(runsClear(r, back, { top: 2.2, min: 1.0 }, eye ? occ.concat([eye]) : occ, 0.45), 1.0, 0.1, 2).forEach((a) => { atWall(r, back, a, 'glassCab', F.y); occ.push(wallBox(r, back, a, 1.0, 0.45)); });
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    if (s === tSide) continue;
    slots(runsClear(r, s, { top: 0.95, min: 1.2 }, occ, 0.62), 1.2).forEach((a, i) => { const p = atWall(r, s, a, 'labBench', F.y); occ.push(wallBox(r, s, a, 1.2, 0.62)); if (i % 2 === 1) put('labSink', p.x, F.y, p.z, p.rot); });
  }
  const sideS = ['x0', 'x1', 'z0', 'z1'].find((s) => s !== tSide && s !== back && freeRuns(r, s, { top: 2.4, min: 1.2 }).length);
  if (sideS) { const run = freeRuns(r, sideS, { top: 2.4, min: 1.2 })[0]; wallSign(r, sideS, (run[0] + run[1]) / 2, F.y + 1.75, periodicCell(), 1.1, 0.68); }
}
function furnishPrep(r) {
  if (r.code === 'R.126b') { // plan: beside the chemical store tall cupboards and the fridge, opposite the wet bench
    for (const z of [-36.32, -35.27]) atWall(r, 'x0', z, 'cupboard', r.y, null, [0.72, 1, 1.04]);
    atWall(r, 'x0', -34.45, 'labFridge', r.y);
    for (const z of [-36.24, -35.04]) { const p = atWall(r, 'x1', z, 'labBench', r.y); put('labSink', p.x, r.y, p.z, p.rot); }
    return;
  }
  if (r.code === 'R.126') { // plan: cupboards along two walls, storage island ending at the fume cupboard, trolley table, low unit and acid cabinet beside the lab door
    const y = r.y, X = 40.02;
    for (const z of [-31.51, -30.43]) atWall(r, 'x0', z, 'cupboard', y, null, [0.78, 1, 1.06]);
    atWall(r, 'z1', 39.05, 'cupboard', y, null, [0.7, 1, 1]);
    for (const z of [-32.03, -31.3]) for (const rot of [0, Math.PI]) put('lowCupboard', X, y, z, rot, null, [0.8, 1, 0.73]);
    put('lowCupboard', X, y, -30.57, Math.PI, null, [0.8, 1, 0.73]); put('cupboard', X, y, -29.71, Math.PI, null, [0.8, 1, 0.98]);
    atWall(r, 'z1', 40.62, 'fumeCupboard', y, null, [0.8, 1, 0.67]);
    atWall(r, 'x1', -33.2, 'lowCupboard', y, null, [0.85, 1, 0.7]); atWall(r, 'z1', 42.88, 'coshh', y, null, [1, 1, 0.6]);
    table(41.9, y, -31.45, 1.5, 0.9, Math.PI / 2, '#30363b', 0.9);
    atWall(r, 'x0', -32.4, 'eyewash', y + 1.2); atWall(r, 'x0', -32.4, 'fireBlanket', y + 1.7);
    return;
  }
  const F = roomFrame(r), doors = doorPts(r);
  if (/Technology|Wood/i.test(r.name)) return furnishMachining(r);
  // science preparation room: fume cupboard (ducted above the roof), benching, sink, fridge, glassware (SDG 02-03 7.10)
  const sides = ['x0', 'x1', 'z0', 'z1'].sort((a, b) => freeRuns(r, b, { top: 2.4 }).reduce((s, q) => s + q[1] - q[0], 0) - freeRuns(r, a, { top: 2.4 }).reduce((s, q) => s + q[1] - q[0], 0));
  const fs = sides[0];
  const fr = freeRuns(r, fs, { top: 2.4, min: 1.6 })[0];
  if (fr) atWall(r, fs, fr[0] + 0.8, 'fumeCupboard', F.y);
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    const runs = freeRuns(r, s, { top: 0.95, min: 1.2 }).map(([a0, a1]) => (s === fs && fr ? [Math.max(a0, fr[0] + 1.7), a1] : [a0, a1])).filter(([a0, a1]) => a1 - a0 >= 1.2);
    slots(runs, 1.2).forEach((a, i) => { const p = atWall(r, s, a, 'labBench', F.y); if (i === 0) put('labSink', p.x, F.y, p.z, p.rot); });
  }
  const s2 = sides[1], r2 = freeRuns(r, s2, { top: 2.1, min: 0.7 });
  slots(r2, 0.65, 0.1, 1).forEach((a) => atWall(r, s2, a, 'labFridge', F.y, null, 1, 0.02));
  table(F.cx, F.y, F.cz, Math.min(2.4, F.L - 2.4), 1.0, F.rot(0), '#30363b', 0.9);
  if (doors.length) { const dS = doorSide(r); const run = freeRuns(r, dS, { top: 2.0, min: 0.5 })[0]; if (run) { atWall(r, dS, run[0] + 0.3, 'eyewash', F.y + 1.2); atWall(r, dS, run[0] + 0.3, 'fireBlanket', F.y + 1.7); } }
}
function furnishChemStore(r) {
  const F = roomFrame(r);
  if (r.code === 'R.127s') { // plan: open shelves round two walls, two cabinets opposite
    for (const z of [-36.05, -34.95]) atWall(r, 'x0', z, 'shelving', r.y, null, [0.6, 1, 1.07]);
    atWall(r, 'z0', 38.72, 'shelving', r.y, null, [0.54, 1, 1.07]);
    for (const z of [-36.27, -35.63]) atWall(r, 'x1', z, 'coshh', r.y, null, [0.77, 1, 0.7]);
    return;
  }
  const sides = ['x0', 'x1', 'z0', 'z1'];
  let placedCosh = false;
  for (const s of sides) {
    const runs = freeRuns(r, s, { top: 2.4, min: 1.0 });
    slots(runs, 1.0, 0.05).forEach((a) => { if (!placedCosh) { atWall(r, s, a, 'coshh', F.y); placedCosh = true; } else atWall(r, s, a, 'shelving', F.y); });
  }
}
function furnishWorkshop(r, kind) {
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 17 + F.cz * 3));
  const eng = /Engineer/i.test(r.name), constr = /Construction|Wood/i.test(r.name);
  if (kind === 'art') return furnishArt(r);
  if (kind === 'homeec') return furnishHomeEc(r);
  if (kind === 'textiles') return furnishTextiles(r);
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 10 + (eng ? 1 : 0));
  { const deskRot = F.rot(front > 0 ? Math.PI : 0); const [tx, tz] = F.toW(front * (F.L / 2 - 1.3), F.W / 2 - 1.0); put('tdesk', tx, F.y, tz, deskRot); pcAt(...P2(lp(tx, tz, deskRot, 0.1, 0.1), F.y + 0.75), deskRot); put('swivel', ...P2(lp(tx, tz, deskRot, -0.6, 0), F.y), deskRot, '#2b3a4a'); }
  STANDS.push({ x: F.toW(front * (F.L / 2 - 1.0), 0)[0], y: F.y, z: F.toW(front * (F.L / 2 - 1.0), 0)[1], h: F.rot(front > 0 ? Math.PI : 0), room: r.code });
  // six 2.4 m benches with vices (24 students), two columns down the room
  const bRot = F.rot(Math.PI / 2);
  for (let a = F.L / 2 - 3.6; a > -F.L / 2 + 2.4; a -= 3.2) for (const b of [-1.45, 1.45]) {
    const [x, z] = F.toW(front * a, b);
    if (nearDoor(doors, x, z, 1.9)) continue;
    put('workbench', x, F.y, z, bRot);
    for (const s of [-1, 1]) for (const k of [-0.6, 0.6]) if (R() < 0.6) { const [sx, sz] = lp(x, z, bRot, s * 0.95, k); stoolSeat(sx, F.y, sz, bRot + (s > 0 ? Math.PI : 0), r.code, '#4a5560'); }
    if (R() < 0.7) { const [px, pz] = lp(x, z, bRot, 0, (R() - 0.5) * 1.6); fb(px, F.y + 0.9, pz, 0.35, 0.04, 0.12, bRot + R(), constr ? '#d8b787' : '#9aa1a6'); }
  }
  // machines along the long walls with yellow safety zones, dust extraction ducts above (TGD-032)
  const machines = eng ? ['metalLathe', 'pillarDrill', 'metalLathe', 'bandsaw', 'sander'] : constr ? ['lathe', 'pillarDrill', 'bandsaw', 'sander', 'lathe'] : ['pillarDrill', 'bandsaw', 'sander', 'lathe'];
  const longSides = F.alongX ? ['z0', 'z1'] : ['x0', 'x1'];
  let mi = 0;
  const ceil = ceilOf(r);
  for (const s of longSides) {
    const S = side(r, s);
    const runs = freeRuns(r, S, { top: 1.0, min: 1.4 });
    const pos = slots(runs, 2.3, 0.2, 4);
    for (const a of pos) {
      const name = machines[mi++ % machines.length];
      const off = name.endsWith('athe') ? 0.55 : 0.5;
      const p = atWall(r, s, a, name, F.y, null, 1, off);
      const [fx, fz] = facing(S.rot);
      // yellow floor zone around the machine
      for (const [la, lb, w, d] of [[0, 1.3, 2.0, 0.06], [-1.0, 0.6, 0.06, 1.5], [1.0, 0.6, 0.06, 1.5]]) { const [zx, zz] = S.at(a + la, lb); fb(zx, F.y + 0.004, zz, S.alongX ? w : d, 0.008, S.alongX ? d : w, 0, '#f2c200'); }
      put('ductDrop', p.x - fx * 0.1, ceil - 0.35 - 1.2, p.z - fz * 0.1, 0, null, [1, 1.2, 1]);
      atWall(r, s, a + 0.9, 'eStop', F.y + 1.4);
      void fx; void fz;
    }
    if (pos.length) { const [dx, dz] = S.at((S.a0 + S.a1) / 2, 0.6); put('duct', dx, ceil - 0.35, dz, S.alongX ? 0 : Math.PI / 2, null, [S.a1 - S.a0 - 0.6, 1, 1]); ductHangers(S.at(S.a0 + 0.4, 0.6), S.at(S.a1 - 0.4, 0.6), ceil); }
    // tool boards on the upper wall where there are no windows
    const tb = slots(freeRuns(r, S, { top: 2.6, min: 1.9 }), 1.9, 0.4, 2);
    tb.forEach((a) => atWall(r, s, a, 'toolBoard', F.y + 1.3));
  }
  if (eng) { // hot-metal area: brazing hearth and welding screen at the back of the room
    const back = opposite(tSide), runs = freeRuns(r, back, { top: 2.2, min: 1.4 });
    const sl = slots(runs, 1.4, 0.6, 2);
    if (sl[0] !== undefined) atWall(r, back, sl[0], 'hearth', F.y, null, 1, 0.45);
    if (sl[1] !== undefined) atWall(r, back, sl[1], 'weldScreen', F.y, null, 1, 0.9);
  }
  if (constr) { const back = opposite(tSide), run = freeRuns(r, back, { top: 2.3, min: 2.5 })[0]; if (run) atWall(r, back, (run[0] + run[1]) / 2, 'timberRack', F.y); }
  if (doors.length) { const dS = doorSide(r), run = slots(freeRuns(r, dS, { top: 2.0, min: 0.8 }), 0.8, 0.2).filter((q) => { const [x, z] = side(r, dS).at(q, 0.24); return !solidNear(x, z, F.y); }); if (run[0] !== undefined) atWall(r, dS, run[0], 'extinguishers', F.y, null, 1, 0.02); if (run[1] !== undefined) { atWall(r, dS, run[1], 'firstAidBox', F.y + 1.45); wallSign(r, dS, run[1], F.y + 2.05, safetyCell('goggles'), 0.3, 0.3); } }
}
// drop rods every ~2 m from an extract duct (centre 0.35 m below the ceiling, radius 0.15) up to the ceiling
function ductHangers([xa, za], [xb, zb], ceil) {
  const n = Math.max(1, Math.round(Math.hypot(xb - xa, zb - za) / 2));
  for (let k = 0; k <= n; k++) fc(xa + (xb - xa) * k / n, ceil - 0.1, za + (zb - za) * k / n, 0.01, 0.2, '#8d969b');
}
function furnishMachining(r) { // wood machining and preparation room: dust collector, machines, timber (SDG 02-03 7.18)
  const F = roomFrame(r);
  const ceil = ceilOf(r);
  const ss = ['x0', 'x1', 'z0', 'z1'];
  let placed = 0;
  for (const s of ss) {
    const runs = freeRuns(r, s, { top: 2.6, min: 1.0 });
    for (const a of slots(runs, 2.0, 0.3)) {
      const name = ['dustUnit', 'bandsaw', 'timberRack', 'pillarDrill', 'sander'][placed++ % 5];
      atWall(r, s, a, name, F.y, null, 1, name === 'dustUnit' ? 0.5 : name === 'timberRack' ? 0 : 0.45);
    }
  }
  // panel saw / planer table in the middle with a duct overhead
  fb(F.cx, F.y + 0.45, F.cz, 1.0, 0.9, 2.2, F.rot(0), '#3f6f5f'); fb(F.cx, F.y + 0.92, F.cz, 1.3, 0.04, 2.6, F.rot(0), '#9aa1a6');
  put('duct', F.cx, ceil - 0.35, F.cz, F.alongX ? 0 : Math.PI / 2, null, [F.L - 1, 1, 1]);
  ductHangers(F.toW(-F.L / 2 + 0.6, 0), F.toW(F.L / 2 - 0.6, 0), ceil);
  put('ductDrop', F.cx, ceil - 1.55, F.cz, 0, null, [1, 1.2, 1]);
}
function furnishArt(r) { // art room: big tables, stools, easels, drying rack, plan chests, sinks, artwork on the walls (SDG 02-03 7.12)
  if (r.code.endsWith('k')) return furnishKiln(r); // the clay and kiln area at the end of the room
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 11 + F.cz * 5));
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  if (r.code === 'R.102') front = -1; // the other end is open to the clay area
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 12);
  for (let a = F.L / 2 - 3.2; a > -F.L / 2 + 2.0; a -= 3.0) for (const b of (F.W > 6 ? [-1.5, 1.5] : [0])) {
    const [x, z] = F.toW(front * a, b);
    if (nearDoor(doors, x, z, 1.9)) continue;
    const rot = F.rot(0);
    fb(x, F.y + 0.78, z, 2.4, 0.04, 1.2, rot, '#f1ece0'); // a top on a frame with six legs: one sees the floor under it
    for (const s of [-1, 1]) {
      const [rx, rz] = F.toW(front * a, b + s * 0.53); fb(rx, F.y + 0.72, rz, 2.2, 0.08, 0.04, rot, '#e8e2d4');
      for (const k of [-1.08, 0, 1.08]) { const [lx, lz] = F.toW(front * a + k, b + s * 0.53); fb(lx, F.y + 0.38, lz, 0.05, 0.76, 0.05, rot, '#e8e2d4'); }
    }
    for (const k of [-0.7, 0.7]) for (const s of [-1, 1]) { const [sx, sz] = F.toW(front * a + k, b + s * 0.85); stoolSeat(sx, F.y, sz, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), r.code, '#e0a526'); }
    for (let k = 0; k < 3; k++) { const [px, pz] = F.toW(front * a + (k - 1) * 0.7, b + (R() - 0.5) * 0.6); fb(px, F.y + 0.805, pz, 0.42, 0.01, 0.3, rot + R() * 0.4, ['#f8f4e8', '#d9e8f5', '#f5ddd9'][k]); }
  }
  // easels along the windows, drying rack, plan chests, sinks
  const winSide = ['x0', 'x1', 'z0', 'z1'].find((s) => sideBlocks(r, side(r, s), 1.2).length && s !== tSide) || opposite(tSide);
  const S = side(r, winSide);
  for (let a = S.a0 + 1.2; a < S.a1 - 1.0; a += 1.7) { const [x, z] = S.at(a, 1.1); put('easel', x, F.y, z, S.rot + Math.PI); }
  const back = opposite(tSide);
  const bs = slots(freeRuns(r, back, { top: 2.2, min: 0.9 }), 1.3, 0.2, 3);
  if (bs[0] !== undefined) atWall(r, back, bs[0], 'artSink', F.y);
  if (bs[1] !== undefined) atWall(r, back, bs[1], 'dryRack', F.y, null, 1, 0.35);
  if (bs[2] !== undefined) atWall(r, back, bs[2], 'planChest', F.y);
  // student artwork on the walls
  let k = 0;
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    if (s === tSide) continue;
    for (const a of slots(freeRuns(r, s, { top: 2.6, min: 0.9 }), 0.8, 0.35, 4)) wallSign(r, s, a, F.y + 1.9 + (k % 2) * 0.08, artCell(k++), 0.62, 0.46, 'sign', 0.02);
  }
}
function furnishKiln(r) {
  const F = roomFrame(r);
  const sides = ['x0', 'x1', 'z0', 'z1'].sort((a, b) => freeRuns(r, b, { top: 2.2 }).reduce((s, q) => s + q[1] - q[0], 0) - freeRuns(r, a, { top: 2.2 }).reduce((s, q) => s + q[1] - q[0], 0));
  const run = freeRuns(r, sides[0], { top: 2.2, min: 1.4 })[0];
  if (run) atWall(r, sides[0], run[0] + 0.75, 'kiln', F.y, null, 1, 0.7);
  const run2 = freeRuns(r, sides[1], { top: 2.2, min: 1.0 })[0];
  if (run2) atWall(r, sides[1], (run2[0] + run2[1]) / 2, 'shelving', F.y);
  if (/Ceramic/i.test(r.name)) { put('wheel', F.cx, F.y, F.cz, F.rot(0)); stoolSeat(...P2(lp(F.cx, F.cz, F.rot(0), -0.75, 0), F.y), F.rot(0), r.code, '#7b5ea7'); }
}
function furnishHomeEc(r) { // six kitchen bays, tables for 24, laundry, extract over every cooker (SDG 02-03 7.13)
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 7 + F.cz * 13));
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 13);
  const occ = [], back = opposite(tSide);
  const low = slots(freeRuns(r, back, { top: 1.95, min: 0.65 }), 0.65, 0.05, 4);
  ['fridge', 'washer', 'washer', 'dishwasher'].forEach((n, i) => { if (low[i] !== undefined) { atWall(r, back, low[i], n, F.y); occ.push(wallBox(r, back, low[i], 0.65, 0.68)); } });
  let bays = 0;
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    if (s === tSide) continue;
    for (const a of slots(runsClear(r, s, { top: 2.25, min: 2.4 }, occ, 0.62), 2.4, 0.1)) { if (bays >= 6) break; atWall(r, s, a, 'kitchenBay', F.y); occ.push(wallBox(r, s, a, 2.4, 0.62)); bays++; }
  }
  for (let a = F.L / 2 - 3.0; a > -F.L / 2 + 2.6; a -= 2.6) for (const b of [-1.1, 1.1]) {
    const [x, z] = F.toW(front * a, b);
    if (nearDoor(doors, x, z, 1.8)) continue;
    table(x, F.y, z, 1.4, 0.8, F.rot(0), '#e9e4d8');
    for (const k of [-0.35, 0.35]) for (const s of [-1, 1]) { const [cx2, cz2] = F.toW(front * a + k, b + s * 0.65); chair(cx2, F.y, cz2, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#3a8f9a', true, r.code); }
    if (R() < 0.6) { const [mx, mz] = F.toW(front * a, b); put('mug', mx + 0.2, F.y + 0.73, mz, 0, '#f2f2ee'); }
  }
  STANDS.push({ x: F.toW(front * (F.L / 2 - 1.2), 0)[0], y: F.y, z: F.toW(front * (F.L / 2 - 1.2), 0)[1], h: F.rot(front > 0 ? Math.PI : 0), room: r.code });
}
function furnishTextiles(r) {
  const F = roomFrame(r), doors = doorPts(r);
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 14);
  for (let a = F.L / 2 - 2.8; a > -F.L / 2 + 2.0; a -= 2.4) for (const b of [-1.4, 1.4]) {
    const [x, z] = F.toW(front * a, b);
    if (nearDoor(doors, x, z, 1.8)) continue;
    table(x, F.y, z, 1.6, 0.8, F.rot(0), '#e9e4d8');
    for (const k of [-0.45, 0.45]) { const [mx, mz] = F.toW(front * a + k, b); put('sewing', mx, F.y + 0.73, mz, F.rot(Math.PI / 2)); }
    for (const k of [-0.45, 0.45]) for (const s of [-1, 1]) { const [cx2, cz2] = F.toW(front * a + k, b + s * 0.65); chair(cx2, F.y, cz2, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#c0392b', true, r.code); }
  }
  const back = opposite(tSide);
  const sl = slots(freeRuns(r, back, { top: 2.2, min: 0.8 }), 0.9, 0.3, 4);
  sl.forEach((a, i) => { const [x, z] = side(r, back).at(a, 0.6); put(i < 2 ? 'dressForm' : 'ironBoard', x, F.y, z, side(r, back).rot + Math.PI / 2); });
}
function furnishComputers(r) { // DCG / multimedia: rows of PC desks facing the front (SDG 02-03 7.6, 7.7)
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 19 + F.cz));
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  teachingWall(r, tSide, 15);
  const rot = F.rot(front > 0 ? 0 : Math.PI);
  for (let a = F.L / 2 - 2.4; a > -F.L / 2 + 1.0; a -= 1.45) for (let b = -F.W / 2 + 1.2; b <= F.W / 2 - 1.1; b += 2.1) {
    const [x, z] = F.toW(front * a, b + 0.55);
    if (nearDoor(doors, x, z, 1.6)) continue;
    put('table', x, F.y, z, rot, '#f4f2ec', [0.75, 1, 1.6]);
    for (const k of [-0.4, 0.4]) {
      const [sx, sz] = F.toW(front * (a + 0.12), b + 0.55 + k);
      pcAt(sx, F.y + 0.73, sz, rot, R() < 0.5 ? 'cad' : 'desktop');
      const [cx2, cz2] = F.toW(front * (a - 0.55), b + 0.55 + k);
      put('swivel', cx2, F.y, cz2, rot, '#2b3a4a'); SEATS.push({ x: cx2, y: F.y, z: cz2, h: rot, room: r.code });
    }
  }
  const back = opposite(tSide);
  const sl = slots(freeRuns(r, back, { top: 2.2, min: 0.6 }), 0.6, 0.4, 1);
  if (sl[0] !== undefined) { const p = atWall(r, back, sl[0], 'lowCupboard', F.y, '#e8e4da'); put('printer', ...P2(lp(p.x, p.z, p.rot, 0.26, 0), F.y + 0.91), p.rot); }
}
function furnishLibrary(r) {
  const F = roomFrame(r), doors = doorPts(r);
  if (r.code === 'R.203') { // by the south windows: study tables, soft seats looking at the bay
    for (let a = -F.L / 2 + 1.6; a < F.L / 2 - 1.0; a += 2.4) {
      const [x, z] = F.toW(a, -0.1);
      table(x, F.y, z, 1.4, 0.7, F.rot(0), C.oak);
      for (const k of [-0.35, 0.35]) { const [cx2, cz2] = F.toW(a + k, 0.55); chair(cx2, F.y, cz2, F.rot(Math.PI / 2), '#3a8f9a', true, r.code); }
      const [lx, lz] = F.toW(a + 0.3, -0.1); if ((a * 7) % 2 > 1) put('laptop', lx, F.y + 0.73, lz, F.rot(-Math.PI / 2));
    }
    for (const a of [-F.L / 2 + 0.7, F.L / 2 - 0.7]) { const [px, pz] = F.toW(a, -F.W / 2 + 0.5); plant(px, F.y, pz, 1.2); }
    return;
  }
  if (r.code === 'R.203b') {
    for (let a = -F.L / 2 + 0.6; a < F.L / 2 - 0.5; a += 1.0) {
      const [x, z] = F.toW(a + 0.5, F.W / 2 - 0.2);
      if (nearDoor(doors, x, z, 1.4)) continue;
      shelf(x, F.y, z, 0.95, 0.32, 2.0, backTo(F, 1));
    }
    for (let a = -F.L / 2 + 1.5; a < F.L / 2 - 1.5; a += 2.8) { const [x, z] = F.toW(a, -0.1); shelf(x, F.y, z, 1.8, 0.45, 1.3, F.rot(0)); }
    { // issue desk across the end of the room, the librarian between it and the end wall
      const [x, z] = F.toW(-F.L / 2 + 1.3, 0); put('receptionDesk', x, F.y, z, F.rot(Math.PI), null, [0.9, 1, 0.6]);
      const [px, pz] = F.toW(-F.L / 2 + 1.12, -0.3); pcAt(px, F.y + 0.75, pz, F.rot(0));
      const [cx2, cz2] = F.toW(-F.L / 2 + 0.55, -0.3); put('swivel', cx2, F.y, cz2, F.rot(0), '#2b3a4a');
    }
    { const [x, z] = F.toW(F.L / 2 - 1.0, -0.8); put('displayStand', x, F.y, z, F.rot(0)); }
    { const [x, z] = F.toW(F.L / 2 - 2.2, -0.9); put('globe', x, F.y + 0.6, z, 0); fb(x, F.y + 0.3, z, 0.4, 0.6, 0.4, 0, C.oak); }
    return;
  }
  for (let a = -F.L / 2 + 0.8; a < F.L / 2 - 0.8; a += 1.0) { const [x, z] = F.toW(a + 0.5, -(F.W / 2 - 0.2)); if (!nearDoor(doors, x, z, 1.3)) shelf(x, F.y, z, 0.95, 0.32, 2.0, backTo(F, -1)); }
  for (let a = -F.L / 2 + 2.2; a < F.L / 2 - 2; a += 3.4) {
    const [x, z] = F.toW(a, 0.6);
    table(x, F.y, z, 1.8, 0.9, F.rot(0), C.oak);
    for (const k of [-0.45, 0.45]) for (const s of [-1, 1]) { const [cx2, cz2] = F.toW(a + k, 0.6 + s * 0.75); chair(cx2, F.y, cz2, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#3a8f9a', true, r.code); }
  }
  const [ax, az] = F.toW(F.L / 2 - 1.2, F.W / 2 - 1.0); put('sofa', ax, F.y, az, F.rot(Math.PI), '#566b7c');
  { const [qx, qz] = F.toW(-F.L / 2 + 0.5, F.W / 2 - 0.5); plant(qx, F.y, qz, 1.2); }
}
function furnishOffice(r) {
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 23 + F.cz * 29));
  const principal = /Principal/i.test(r.name) && !/Vice/i.test(r.name);
  if (/DCC/.test(r.name)) { for (const k of [-0.5, 0.5]) { const [x, z] = F.toW(k * 0.9, 0); put('serverRack', x, F.y, z, F.rot(0)); put('serverLeds', x, F.y, z, F.rot(0)); } return; }
  if (/First aid/i.test(r.name)) return furnishFirstAid(r);
  if (/control/i.test(r.name)) { // PE teacher's control room overlooking the hall
    const [x, z] = F.toW(0, 0); put('tdesk', x, F.y, z, F.rot(0)); pcAt(...P2(lp(x, z, F.rot(0), 0.12, 0), F.y + 0.75), F.rot(0)); put('swivel', ...P2(lp(x, z, F.rot(0), -0.6, 0), F.y), F.rot(0), '#2b3a4a');
    return;
  }
  if (/Parents/i.test(r.name)) { // parents' room: a sitting room, not an office (sofa, armchair, coffee table, leaflets)
    const occ = [frameBox(F, 0, 0, F.L, 1.9)];
    put('sofa', ...P2(F.toW(-F.L / 2 + 0.6, 0), F.y), F.rot(0), '#7c8a6a'); put('coffeeTable', ...P2(F.toW(0.0, 0), F.y), F.rot(0)); put('armchair', ...P2(F.toW(F.L / 2 - 0.7, 0), F.y), F.rot(Math.PI), '#9a7b5c');
    for (const s of ['x0', 'x1', 'z0', 'z1']) { const sl = slots(runsClear(r, s, { top: 1.0, min: 1.1 }, occ, 0.55), 1.0, 0, 1); if (sl.length) { atWall(r, s, sl[0], 'lowCupboard', F.y, '#dcc49c'); occ.push(wallBox(r, s, sl[0], 1.0, 0.55)); break; } }
    const pins = ['x0', 'x1', 'z0', 'z1'].find((s) => freeRuns(r, s, { top: 2.3, min: 1.3 }).length);
    if (pins) postersOn(r, pins, 1, R, [16 + Math.floor(R() * 3), 16 + Math.floor(R() * 3)]);
    cornerPlant(F, occ, doors);
    return;
  }
  // desk with PC, task chair, visitor chairs; filing and storage kept clear of it and of the way to an outside door
  const occ = [frameBox(F, F.L / 2 - 1.07, 0, 2.15, 1.65)];
  for (const d of SCHOOL.doors) if (d.ext && d.d.rooms.includes(r.code)) { const c = d.center, w = d.w / 2 + 0.1; occ.push(Math.abs(d.nrm.z) > 0.7 ? [c.x - w, c.x + w, c.z - 1.9, c.z + 1.9] : [c.x - 1.9, c.x + 1.9, c.z - w, c.z + w]); }
  if (/Resource|HSCL/i.test(r.name)) { // a small round table for meetings, if it fits clear of the desk
    const ta = -F.L / 2 + 1.15;
    if (ta + 1.1 < F.L / 2 - 2.15 && F.W >= 2.3) { const [x, z] = F.toW(ta, 0); roundTable(x, F.y, z, 0.6, '#e9e4d8'); for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; chair(x + Math.cos(a) * 0.85, F.y, z - Math.sin(a) * 0.85, Math.PI + a, '#3a8f9a', true, r.code); } occ.push(frameBox(F, ta, 0, 2.2, 2.2)); }
  }
  const dRot = F.rot(Math.PI);
  const [x, z] = F.toW(F.L / 2 - 1.0, 0);
  put('tdesk', x, F.y, z, dRot);
  pcAt(...P2(lp(x, z, dRot, 0.12, 0.2), F.y + 0.75), dRot);
  if (principal) pcAt(...P2(lp(x, z, dRot, 0.12, -0.45), F.y + 0.75), dRot + 0.25, 'cctv');
  { const [cx2, cz2] = lp(x, z, dRot, -0.62, 0); put('swivel', cx2, F.y, cz2, dRot, '#2b3a4a'); SEATS.push({ x: cx2, y: F.y, z: cz2, h: dRot, room: r.code }); }
  for (const k of [-0.45, 0.45]) { const [vx, vz] = lp(x, z, dRot, 0.85, k); chair(vx, F.y, vz, dRot + Math.PI, '#566b7c', false); }
  if (principal) { put('panicBtn', ...P2(lp(x, z, dRot, -0.1, 0.5), F.y + 0.68), dRot); }
  let k = 0;
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    for (const a of slots(runsClear(r, s, { top: 2.1, min: 0.6 }, occ, 0.66), 0.55, 0.1, 2)) { const n = k++ % 3; if (n === 2) atWall(r, s, a, 'cupboard', F.y, '#dcc49c', [1, 1, 0.55]); else atWall(r, s, a, 'filing', F.y); occ.push(wallBox(r, s, a, 0.55, 0.66)); }
    if (k >= 3) break;
  }
  const pins = ['x0', 'x1', 'z0', 'z1'].find((s) => freeRuns(r, s, { top: 2.3, min: 1.3 }).length);
  if (pins) postersOn(r, pins, 1, R, [16 + Math.floor(R() * 3), 16 + Math.floor(R() * 3)]);
  cornerPlant(F, occ, doors);
}
function furnishFirstAid(r) { // first aid / sick room: couch, sink with drinking water, lockable worktop, wheelchair (SDG 02-03 8.6)
  const F = roomFrame(r);
  const [x, z] = F.toW(0, F.W / 2 - 0.45); put('couch', x, F.y, z, F.rot(Math.PI / 2)); // long side along the wall
  const runs = freeRuns(r, F.alongX ? 'z0' : 'x0', { top: 0.95, min: 0.6 });
  const sl = slots(runs, 1.0, 0.05, 2);
  if (sl[0] !== undefined) { const p = atWall(r, F.alongX ? 'z0' : 'x0', sl[0], 'kitchenRun', F.y); atWall(r, F.alongX ? 'z0' : 'x0', sl[0] + 0.5, 'firstAidBox', F.y + 1.25); void p; }
  if (sl[1] !== undefined) atWall(r, F.alongX ? 'z0' : 'x0', sl[1], 'lowCupboard', F.y);
  { const [wx, wz] = F.toW(-F.L / 2 + 0.6, -0.3); put('wheelchair', wx, F.y, wz, F.rot(0.5)); }
  { const [cx2, cz2] = F.toW(F.L / 2 - 0.6, -0.4); chair(cx2, F.y, cz2, F.rot(Math.PI), '#3a8f9a', false); }
}
function furnishMeeting(r) {
  const F = roomFrame(r);
  table(F.cx, F.y, F.cz, Math.max(1.6, F.L - 2.2), 1.1, F.rot(0), C.oak);
  for (let a = -F.L / 2 + 1.4; a <= F.L / 2 - 1.4; a += 0.8) for (const s of [-1, 1]) { const [x, z] = F.toW(a, s * 0.85); chair(x, F.y, z, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#2b3a4a', true, r.code); }
  const tw = F.alongX ? 'x1' : 'z1';
  const run = freeRuns(r, tw, { top: 2.0, min: 1.8 })[0];
  if (run) { const p = atWall(r, tw, (run[0] + run[1]) / 2, 'ifpd', F.y + 0.95); const [fx, fz] = facing(p.rot); signQuad(lessonCell(16), p.x + fx * 0.093, F.y + 1.45, p.z + fz * 0.093, p.rot, 1.66, 0.94, 'lit'); }
  const [px, pz] = F.toW(-F.L / 2 + 0.45, F.W / 2 - 0.45); plant(px, F.y, pz, 1.0);
}
function furnishStaff(r) { // staff room: social and work areas about 2:1, pigeon-holes (SDG 02-03 8.4)
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(5);
  // social end: sofas and armchairs round coffee tables
  for (const [a, b] of [[-F.L / 2 + 1.9, -F.W / 4], [-F.L / 2 + 1.9, F.W / 4]]) {
    const [x, z] = F.toW(a, b);
    put('coffeeTable', x, F.y, z, F.rot(0));
    put('sofa', ...P2(F.toW(a - 1.05, b), F.y), F.rot(0), '#566b7c');
    put('armchair', ...P2(F.toW(a + 1.0, b), F.y), F.rot(Math.PI), '#8a6d5a');
    put('mug', x + 0.1, F.y + 0.42, z, 0, '#f2f2ee');
  }
  // dining / work tables
  for (let a = 0.4; a < F.L / 2 - 1.2; a += 2.3) {
    const [x, z] = F.toW(a, 0);
    if (nearDoor(doors, x, z, 1.5)) continue;
    table(x, F.y, z, 1.6, 0.8, F.rot(0), C.oak);
    for (const k of [-0.4, 0.4]) for (const s of [-1, 1]) { const [cx2, cz2] = F.toW(a + k, s * 0.65); chair(cx2, F.y, cz2, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#2e8b57', true, r.code); }
    if (R() < 0.8) put('laptop', x, F.y + 0.73, z, F.rot(Math.PI / 2));
  }
  // work desks with PCs along the end wall
  const ws = F.alongX ? 'x1' : 'z1';
  slots(freeRuns(r, ws, { top: 0.95, min: 1.2 }), 1.2, 0.05, 3).forEach((a) => {
    const S = side(r, ws), [x, z] = S.at(a, 0.4);
    put('table', x, F.y, z, S.rot, '#f4f2ec', [0.75, 1, 1.15]); pcAt(...P2(lp(x, z, S.rot, -0.1, 0), F.y + 0.73), S.rot + Math.PI);
    const [cx2, cz2] = lp(x, z, S.rot, 0.6, 0); put('swivel', cx2, F.y, cz2, S.rot + Math.PI, '#2b3a4a');
  });
  // pigeon-holes and notice board
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    if (s === ws) continue;
    const sl = slots(freeRuns(r, s, { top: 2.0, min: 1.3 }), 1.25, 0.3, 2);
    if (sl[0] !== undefined) { atWall(r, s, sl[0], 'pigeonholes', F.y); if (sl[1] !== undefined) postersOn(r, s, 1, R, [17, 18]); break; }
  }
}
function furnishKitchenette(r, maxRuns = 6) { // kitchens: staff kitchenette, GP servery kitchenette (cooker, boiler, fridge, dishwasher, sink)
  const F = roomFrame(r), occ = [];
  let n = 0;
  const servery = /Servery/i.test(r.name);
  if (r.code === 'R.002') { // plan: counter behind the serving hatch
    fb(38.94, F.y + 0.44, -32.85, 0.58, 0.88, 3.1, 0, '#d9d6cf'); fb(38.93, F.y + 0.9, -32.85, 0.62, 0.04, 3.14, 0, '#c8ced2'); occ.push([38.6, 39.25, -34.42, -31.25]);
  }
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    for (const a of slots(runsClear(r, s, { top: 1.4, min: 1.2 }, occ, 0.62), 1.2, 0.02)) {
      if (n >= maxRuns) break;
      const p = atWall(r, s, a, n === 0 ? 'kitchenRun' : n === 1 && servery ? 'kitchenBay' : 'kitchenUnit', F.y, null, n === 1 && servery ? [1, 1, 0.5] : 1);
      occ.push(wallBox(r, s, a, 1.2, 0.62));
      if (n === 0) { put('boiler', ...P2(lp(p.x, p.z, p.rot, 0.0, 0.3), F.y + 0.98), p.rot); put('kettle', ...P2(lp(p.x, p.z, p.rot, 0.33, 0.42), F.y + 0.92), p.rot); }
      if (n === 2) put('microwave', ...P2(lp(p.x, p.z, p.rot, 0.05, 0), F.y + 0.92), p.rot);
      n++;
    }
  }
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    const sl = slots(runsClear(r, s, { top: 2.0, min: 0.65 }, occ, 0.68), 0.65, 0.05, 2);
    if (!sl.length) continue;
    atWall(r, s, sl[0], 'fridge', F.y); occ.push(wallBox(r, s, sl[0], 0.65, 0.68));
    if (sl[1] !== undefined) { atWall(r, s, sl[1], 'dishwasher', F.y); occ.push(wallBox(r, s, sl[1], 0.65, 0.62)); }
    break;
  }
  return occ;
}
function furnishCloak(r) {
  const F = roomFrame(r);
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    slots(freeRuns(r, s, { top: 2.0, min: 0.9 }), 0.9, 0.05).forEach((a, i) => { if (i % 2) atWall(r, s, a, 'hooks', F.y + 1.6); else { atWall(r, s, a - 0.15, 'staffLocker', F.y); atWall(r, s, a + 0.15, 'staffLocker', F.y); } });
  }
}
function furnishCopy(r) {
  const F = roomFrame(r);
  const [x, z] = F.toW(0, 0); put('copier', x, F.y, z, F.rot(-Math.PI / 2));
  for (const s of ['x0', 'x1', 'z0', 'z1']) { const sl = slots(freeRuns(r, s, { top: 2.0, min: 1.0 }), 1.0, 0.1, 1); if (sl.length) { atWall(r, s, sl[0], 'shelving', F.y); break; } }
}

// ---- toilets, showers and changing (SDG 02-06 and Technical Note 02) ----
// student WC block: full-height solid cubicles (doors default open), concealed cisterns, an open supervised
// hand-wash zone with percussion taps, mirrors and paper towels. No urinals and no hand dryers.
function furnishWCBlock(r) {
  const F = roomFrame(r), doors = doorPts(r);
  const ceil = Math.min(ceilOf(r), r.y + 2.7);
  // hand-wash zone on the side nearest the entrance, cubicles along the opposite long side
  let entrB = 0;
  if (doors.length) { const [dx, dz] = doors[0]; entrB = F.alongX ? dz - F.cz : dx - F.cx; }
  const cubSign = entrB > 0 ? -1 : 1;                   // cubicles on the far long wall
  const depth = 1.5, n = Math.max(1, Math.floor((F.L - 0.3) / 0.9));
  const widths = [];
  for (let k = 0; k < n; k++) widths.push(k === 0 && n >= 2 ? 0.95 : 0.85);
  if (n >= 4) widths[n - 1] = 1.2;                      // enlarged cubicle
  let used = widths.reduce((s, w) => s + w, 0);
  while (used > F.L - 0.25 && widths.length > 1) { used -= widths.pop(); }
  const wallB = cubSign * F.W / 2, frontB = cubSign * (F.W / 2 - depth);
  let a = -used / 2;
  const partition = (pa, pb0, pb1) => { const [x, z] = F.toW(pa, (pb0 + pb1) / 2); put('cubWall', x, F.y, z, 0, '#7fa9a4', F.alongX ? [0.05, ceil - F.y, Math.abs(pb1 - pb0)] : [Math.abs(pb1 - pb0), ceil - F.y, 0.05]); };
  partition(a, wallB, frontB);
  widths.forEach((w, i) => {
    const a0 = a, a1 = a + w, am = (a0 + a1) / 2;
    partition(a1, wallB, frontB);
    // front wall with door opening (door 0.8 wide in the middle of the cubicle front)
    const dw = Math.min(0.8, w - 0.12), d0 = am - dw / 2, d1 = am + dw / 2;
    for (const [s0, s1] of [[a0, d0], [d1, a1]]) if (s1 - s0 > 0.02) { const [x, z] = F.toW((s0 + s1) / 2, frontB); put('cubWall', x, F.y, z, 0, '#7fa9a4', F.alongX ? [s1 - s0, ceil - F.y, 0.05] : [0.05, ceil - F.y, s1 - s0]); }
    { const [x, z] = F.toW(am, frontB); put('cubWall', x, F.y + 2.05, z, 0, '#7fa9a4', F.alongX ? [dw, ceil - F.y - 2.05, 0.05] : [0.05, ceil - F.y - 2.05, dw]); }
    // door leaf: hinged at d0 (closing along +a), resting about 30 degrees ajar into the cubicle so a free cubicle shows
    // at a glance; the leaf runs along its local +z, so turn that to the open direction
    const [hx, hz] = F.toW(d0, frontB);
    const ja = 0.52, la = Math.cos(ja), lb = Math.sin(ja) * cubSign; // leaf direction in (a, b): the cubicle lies on the cubSign side
    const [ldx, ldz] = F.alongX ? [la, lb] : [lb, la];
    put('cubDoor', hx, F.y + 0.12, hz, Math.atan2(ldx, ldz), '#5f8f8a', [1, 0.97, Math.min(1, dw / 0.8)]);
    // WC on the back wall, roll holder, sanitary bin, rails in the ambulant / enlarged cubicles
    const facingRot = F.rot(cubSign > 0 ? Math.PI / 2 : -Math.PI / 2); // away from the back wall (F.rot(π/2) faces -b)
    const [wx, wz] = F.toW(am, wallB);
    put('wc', wx, F.y, wz, facingRot);
    const [rx, rz] = F.toW(a1 - 0.03, wallB - cubSign * 0.75); put('rollHolder', rx, F.y + 0.75, rz, F.rot(Math.PI), null);
    const [bx, bz] = F.toW(a0 + 0.03, wallB - cubSign * 0.55); put('sanBin', bx, F.y, bz, F.rot(0));
    if (i === 0 || w > 1.0) { for (const s of [a0, a1]) { const [gx, gz] = F.toW(s + (s === a0 ? 0.02 : -0.02), wallB - cubSign * 0.7); put('grabRail', gx, F.y + 0.75, gz, F.rot(s === a0 ? 0 : Math.PI), '#1f4e8c'); } }
    a = a1;
  });
  // hand-wash zone: basins (2 per 3 WCs), mirror over them, paper towel dispensers and bins
  const nb = Math.max(1, Math.ceil(widths.length * 2 / 3));
  const basinB = -cubSign * F.W / 2;
  const bLen = nb * 0.62;
  const ab0 = Math.max(-F.L / 2 + 0.2, Math.min(F.L / 2 - 0.2 - bLen, -bLen / 2 + (doors.length ? 0.4 : 0)));
  const bRot = F.rot(cubSign > 0 ? -Math.PI / 2 : Math.PI / 2);
  for (let k = 0; k < nb; k++) {
    const [x, z] = F.toW(ab0 + 0.31 + k * 0.62, basinB);
    if (nearDoor(doors, x, z, 0.75)) continue;
    put('basin', x, F.y, z, bRot);
    if (k % 2 === 0) put('soapDisp', ...P2(lp(x, z, bRot, 0.0, 0.3), F.y + 1.05), bRot);
  }
  { const [mx, mz] = F.toW(ab0 + bLen / 2, basinB); put('unitMirror', mx, F.y + 1.5, mz, bRot, null, [1, 0.9, bLen]); }
  { const [tx, tz] = F.toW(ab0 + bLen + 0.3, basinB); put('towelDisp', tx, F.y + 1.2, tz, bRot); const [wbx, wbz] = lp(tx, tz, bRot, 0.25, 0); put('wasteBin', wbx, F.y, wbz, 0, '#e9e9e4'); }
}
// single WC (staff, visitors) or universal-access WC with rails, drop-down rail and pull cord (SDG 02-06 5.2)
function furnishWCSingle(r, accessible) {
  const F = roomFrame(r), doors = doorPts(r);
  const ds = doorSide(r);
  // WC against the end wall opposite the door if possible
  const endS = ds ? opposite(ds) : (F.alongX ? 'x1' : 'z1');
  const S = side(r, endS);
  // the UA WC sits with its centre 500 from the side wall at a0 (rails there, transfer space on the a1 side)
  const aWC = Math.min(S.a1 - 0.45, Math.max(S.a0 + 0.45, accessible ? S.a0 + 0.5 : (S.a0 + S.a1) / 2));
  const [wx, wz] = S.at(aWC, 0);
  put(accessible ? 'wcUA' : 'wc', wx, r.y, wz, S.rot);
  const [fx, fz] = facing(S.rot);
  const [ax, az] = S.alongX ? [1, 0] : [0, 1];           // along the end wall, towards a1
  const faceA = Math.atan2(-az, ax);                      // fixed to the side wall at a0, facing into the room
  const onSide = (d) => S.at(S.a0, d);                    // a point on that side wall, d out from the end wall
  if (accessible) {
    // horizontal rail 250-850 out on the side wall, a vertical rail beyond it, the hinged drop-down rail on the
    // transfer side 320 from the WC centre line, and an alarm pull cord reachable from the floor (SDG 02-06 5.2)
    put('grabRail', ...P2(onSide(0.55), r.y + 0.68), faceA, '#1f4e8c');
    put('grabRailV', ...P2(onSide(0.98), r.y + 1.05), faceA, '#1f4e8c');
    put('dropRail', ...P2(S.at(aWC + 0.32, 0.2), r.y + 0.75), S.rot, '#1f4e8c');
    const pcx = wx + fx * 0.55 + ax * 0.55, pcz = wz + fz * 0.55 + az * 0.55, pcTop = ceilOf(r);
    put('pullCord', pcx, r.y, pcz, 0);
    if (pcTop - r.y > 2.45) { put('pullCordTop', pcx, pcTop, pcz, 0, null, [1, pcTop - r.y - 2.4, 1]); put('ceilRose', pcx, pcTop, pcz, 0); } // cord runs from a ceiling rose
    put('rollHolder', ...P2(onSide(0.6), r.y + 0.55), faceA);
  } else if (aWC - S.a0 < 0.75) put('rollHolder', ...P2(onSide(0.6), r.y + 0.7), faceA);
  else put('rollHolder', ...P2(S.at(aWC - 0.38, 0.2), r.y + 0.75), S.rot);
  { const sg = aWC + 0.75 < S.a1 ? 1 : -1; put('wasteBin', ...P2(S.at(aWC + sg * 0.6, 0.3), r.y), 0, '#e9e9e4', 0.8); }
  // basin, mirror, towels near the door side
  const bs = ['x0', 'x1', 'z0', 'z1'].filter((s) => s !== endS);
  for (const s of bs) {
    const sl = slots(freeRuns(r, s, { top: 1.9, min: 0.6, margin: 0.2 }), 0.6, 0.1, 1);
    if (!sl.length) continue;
    const p = atWall(r, s, sl[0], accessible ? 'basinUA' : 'basin', r.y, null, accessible ? 1 : [0.85, 1, 0.85]);
    put('unitMirror', p.x, r.y + (accessible ? 1.25 : 1.4), p.z, p.rot, null, [1, 0.7, 0.5]);
    put('towelDisp', ...P2(lp(p.x, p.z, p.rot, 0, 0.55), r.y + 1.2), p.rot);
    put('soapDisp', ...P2(lp(p.x, p.z, p.rot, 0, -0.38), r.y + 1.05), p.rot);
    break;
  }
  if (accessible) { const hs = ds || bs[0]; const run = freeRuns(r, hs, { top: 2.0, min: 0.5 })[0]; if (run) atWall(r, hs, run[0] + 0.3, 'hooks', r.y + 1.4, null, [1, 1, 0.4]); }
  if (/shower/i.test(r.name) || /changing/i.test(r.name)) {
    // level-access shower in the far corner
    const sw = ['x0', 'x1', 'z0', 'z1'].find((s) => s !== endS && s !== ds && freeRuns(r, s, { top: 2.0, min: 1.2 }).length);
    if (sw) { const run = freeRuns(r, sw, { top: 2.0, min: 1.2 })[0]; atWall(r, sw, run[1] - 0.6, 'levelShower', r.y, null, 1, 0.6); }
    const bench = ['x0', 'x1', 'z0', 'z1'].find((s) => s !== endS && s !== sw && freeRuns(r, s, { top: 1.8, min: 1.0 }).length);
    if (bench) { const run = freeRuns(r, bench, { top: 1.8, min: 1.0 })[0]; atWall(r, bench, (run[0] + run[1]) / 2, 'changingBench', r.y, null, [1, 1, Math.min(1, (run[1] - run[0]) / 1.8)], 0.2); }
  }
}
// toilet / shower for assisted users: ceiling track hoist, height-adjustable changing bench, level shower (SDG 02-06 fig 5-7)
function furnishAssisted(r) {
  const F = roomFrame(r);
  furnishWCSingle(r, true);
  const s = F.alongX ? 'z1' : 'x1';
  const run = freeRuns(r, s, { top: 1.2, min: 1.6 })[0];
  if (run) atWall(r, s, run[0] + 0.85, 'changingTable', r.y, null, 1, 0.4);
  const s2 = F.alongX ? 'x1' : 'z1';
  const run2 = freeRuns(r, s2, { top: 2.0, min: 1.2 })[0];
  if (run2) atWall(r, s2, run2[1] - 0.6, 'levelShower', r.y, null, 1, 0.6);
  put('hoistTrack', F.cx, ceilOf(r), F.cz, F.rot(0), null, [Math.min(1, (F.L - 0.4) / 2.6), 1, Math.min(1, (F.W - 0.3) / 2.4)]);
}
function furnishChanging(r) { // plan: seats with hooks for 40 along both long walls, six showers behind the two wall ends at x 31 (R.031l: entrance part of suite 2)
  const [, x1, z0, z1] = r.rect, y = r.y, xs = 31.3, w = (x1 - xs) / 3, su1 = r.code === 'R.030';
  const benches = su1 ? [['z0', 25.6, 31.0], ['z1', 26.4, 31.0]] : r.code === 'R.031' ? [['z0', 26.4, 31.0], ['z1', 26.4, 31.0]] : [['z1', 24.35, 26.35]];
  for (const [s, a0, a1] of benches) {
    const n = Math.max(1, Math.round((a1 - a0) / 1.8)), l = (a1 - a0) / n;
    for (let k = 0; k < n; k++) atWall(r, s, a0 + (k + 0.5) * l, 'changingBench', y, null, [1, 1, (l - 0.02) / 1.8], 0.2);
  }
  if (r.code !== 'R.031l') for (let k = 0; k < 3; k++) for (const [z, rot] of [[z0 + 0.48, -Math.PI / 2], [z1 - 0.48, Math.PI / 2]]) put('showerKit', xs + (k + 0.5) * w, y, z, rot, null, [0.8, 1, w / 0.94]);
  // basin and mirror beside the entrance (the mirror does not look into the showers)
  const at = su1 ? ['x0', -34.9] : r.code === 'R.031l' ? ['z0', 25.0] : null;
  if (at) { const p = atWall(r, at[0], at[1], 'basin', y); put('unitMirror', p.x, y + 1.45, p.z, p.rot, null, [1, 0.6, 0.55]); put('towelDisp', ...P2(lp(p.x, p.z, p.rot, 0, 0.55), y + 1.2), p.rot); }
}
// Toilets with everything where the approved plans draw it. wall = the wall the pans stand on, front = line of the cubicle doors,
// cubs = [from, to, middle of the pan, hinge, closing edge of the door, 1 = opens outwards], t = partition; sink = [wall, basins, both ends of
// the worktop]; tow = [wall, towel dispensers]. null = part of a neighbour's layout, nothing of its own
const WC_G = [[10.55, 11.75, 11.35, 10.8, 11.55, 1], [11.75, 12.73, 12.18, 11.82, 12.57], [12.73, 13.72, 13.15, 12.8, 13.55]];
const DRAWN_WC = {
  'R.025': { wall: 'z0', front: -35.1, cubs: WC_G, sink: ['z1', [11.07, 12.1, 13.14], 10.55, 14.0], tow: ['z0', [14.29, 15.03]] },
  'R.024': { wall: 'z1', front: -31.0, cubs: WC_G, sink: ['z0', [11.07, 12.1, 13.14], 10.55, 14.0], tow: ['z1', [14.28, 15.02]] },
  'R.119': { wall: 'z1', front: -31.15, t: 0.1, cubs: [[10.55, 11.83, 11.36, 10.62, 11.38, 1], [11.83, 13.08, 12.28, 12.69, 11.93], [13.08, 14.3, 13.55, 13.94, 13.18]],
    sink: ['x0', [-36.07, -35.07, -34.12], -36.85, -33.3], tow: ['x1', [-36.05, -35.07, -34.12]] },
  'R.119b': null,
  'R.121': { wall: 'z1', front: -31.15, t: 0.1, cubs: [[14.5, 15.67, 15.25, 14.86, 15.6], [15.67, 16.92, 16.5, 16.1, 16.86], [16.92, 18.2, 17.42, 18.13, 17.41, 1]],
    sink: ['x1', [-36.07, -35.07, -34.12], -36.85, -33.3], tow: ['x0', [-36.05, -35.07, -34.12]] },
  'R.121b': null,
  'R.124': { sink: ['x1', [-31.85, -30.95], -32.35, -30.45], tow: ['z1', [34.25]] }, 'R.124l': null, 'R.124w': { pan: ['x1', -29.75, 'z1'] },
  'R.125': { sink: ['x0', [-31.85, -30.95], -32.4, -30.45], tow: ['z1', [36.45]] }, 'R.125w': { pan: ['x0', -29.75, 'z1'] },
};
function furnishDrawnWC(r, T) {
  const y = r.y, top = Math.min(ceilOf(r), y + 2.7), COL = '#7fa9a4', RAIL = '#1f4e8c', OFF = '#e9e9e4', bins = !/boys/i.test(r.name);
  const away = (dx, dz) => Math.atan2(-dz, dx); // turn of a piece fixed to a partition, facing (dx, dz)
  if (T.cubs) {
    const S = side(r, T.wall), [nx, nz] = facing(S.rot), ux = S.alongX ? 1 : 0, uz = 1 - ux, D = Math.abs(T.front - S.c), t = T.t || 0.05;
    const slab = (a0, a1, d, dd, y0, y1) => { if (a1 - a0 > 0.02) { const [x, z] = S.at((a0 + a1) / 2, d); put('cubWall', x, y0, z, 0, COL, S.alongX ? [a1 - a0, y1 - y0, dd] : [dd, y1 - y0, a1 - a0]); } };
    const first = T.cubs[0][0], last = T.cubs[T.cubs.length - 1][1];
    const duct = [first, ...T.cubs.flatMap((q) => [q[2] - 0.42, q[2] + 0.42]), last]; // duct panel between the pans (each pan brings its own piece)
    for (let k = 0; k < duct.length; k += 2) if (duct[k + 1] - duct[k] > 0.01) fb(...P2(S.at((duct[k] + duct[k + 1]) / 2, 0.1), y + 0.56), 0.2, 1.12, duct[k + 1] - duct[k], S.rot, OFF);
    for (const [A0, A1, pan, hinge, edge, out] of T.cubs) {
      const lo = Math.min(hinge, edge), hi = Math.max(hinge, edge), sg = Math.sign(edge - hinge), ja = out ? 0.3 : 0.55;
      if (A0 > first) slab(A0 - t / 2, A0 + t / 2, D / 2, D, y, top);
      slab(A0, lo, D, 0.05, y, top); slab(hi, A1, D, 0.05, y, top); fb(...P2(S.at((lo + hi) / 2, D), (y + 2.05 + top) / 2), 0.05, top - y - 2.05, hi - lo, S.rot, COL);
      const k = out ? 1 : -1, lx = ux * sg * Math.cos(ja) + k * nx * Math.sin(ja), lz = uz * sg * Math.cos(ja) + k * nz * Math.sin(ja);
      put('cubDoor', ...P2(S.at(hinge, D), y + 0.12), Math.atan2(lx, lz), '#5f8f8a', [1, 0.97, (hi - lo) / 0.8]);
      put('wc', ...P2(S.at(pan, 0), y), S.rot);
      const e0 = A0 > first ? A0 + t / 2 : A0, e1 = A1 < last ? A1 - t / 2 : A1, s1 = e1 - pan < pan - e0 ? 1 : -1; // s1: the nearer partition
      const on = (s) => (s > 0 ? e1 : e0), face = (s) => away(-s * ux, -s * uz);
      put('rollHolder', ...P2(S.at(on(s1), out ? 1.1 : 0.55), y + 0.7), face(s1));
      if (out) for (const s of [-1, 1]) put('grabRail', ...P2(S.at(on(s), 0.68), y + 0.7), face(s), RAIL); // rails on both sides of the ambulant cubicle
      else if (bins) put('sanBin', ...P2(S.at(pan - s1 * 0.4, 0.2), y), S.rot);
      put('hooks', ...P2(S.at(on(-s1), 1.05), y + 1.55), face(-s1), null, [1, 1, 0.22]);
    }
    slab(last - t / 2, last + t / 2, D / 2, D, y, top);
  }
  if (T.pan) { // staff cubicle: the room itself is the cubicle
    const [s, a, w] = T.pan, S = side(r, s), W = side(r, w), sg = Math.sign(W.c - a), rot = away(S.alongX ? -sg : 0, S.alongX ? 0 : -sg);
    for (const [q0, q1] of [[S.a0, a - 0.42], [a + 0.42, S.a1]]) if (q1 - q0 > 0.01) fb(...P2(S.at((q0 + q1) / 2, 0.1), y + 0.56), 0.2, 1.12, q1 - q0, S.rot, OFF); // duct panel beside the pan
    put('wc', ...P2(S.at(a, 0), y), S.rot);
    put('rollHolder', ...P2(S.at(W.c, 0.65), y + 0.7), rot); put('hooks', ...P2(S.at(W.c, 1.35), y + 1.6), rot, null, [1, 1, 0.3]);
    put('sanBin', ...P2(S.at(a - sg * 0.38, 0.2), y), S.rot);
  }
  if (T.sink) { // worktop with inset basins, one mirror over all of them
    const [s, at, c0, c1] = T.sink, S = side(r, s), g = [c0, ...at.flatMap((a) => [a - 0.3, a + 0.3]), c1];
    for (let k = 0; k < g.length; k += 2) if (g[k + 1] - g[k] > 0.02) {
      const a = (g[k] + g[k + 1]) / 2, w = g[k + 1] - g[k];
      fb(...P2(S.at(a, 0.275), y + 0.81), 0.55, 0.06, w, S.rot, PC.off); fb(...P2(S.at(a, 0.26), y + 0.665), 0.52, 0.23, w, S.rot, PC.off); fb(...P2(S.at(a, 0.0075), y + 0.89), 0.015, 0.1, w, S.rot, PC.off);
    }
    for (const a of at) put('basin', ...P2(S.at(a, 0), y), S.rot);
    for (let k = 0; k < at.length - 1; k++) put('soapDisp', ...P2(S.at((at[k] + at[k + 1]) / 2, 0), y + 1.0), S.rot);
    const m0 = Math.min(...at) - 0.35, m1 = Math.max(...at) + 0.35, q0 = Math.max(m0, Math.min(c0, c1) + 0.05), q1 = Math.min(m1, Math.max(c0, c1) - 0.05);
    put('unitMirror', ...P2(S.at((q0 + q1) / 2, 0), y + 1.68), S.rot, null, [1, 0.85, q1 - q0]);
  }
  if (T.tow) { const [s, at] = T.tow; at.forEach((a, k) => { const p = atWall(r, s, a, 'towelDisp', y + 1.15); if (k % 2 === 0) put('wasteBin', ...P2(lp(p.x, p.z, p.rot, 0.22, 0), y), 0, OFF); }); }
}
function furnishWC(r) {
  const name = r.name || '';
  if (r.code in DRAWN_WC) return DRAWN_WC[r.code] && furnishDrawnWC(r, DRAWN_WC[r.code]);
  if (/assisted/i.test(name)) return furnishAssisted(r);
  if (/toilets/i.test(name) && r.area > 6.5) return furnishWCBlock(r);
  const accessible = /Accessible|Visitor shower|Tutor shower|SEN accessible|WC \/ changing/i.test(name) || r.area > 4.2;
  furnishWCSingle(r, accessible);
}

// ---- multi-use / PE hall (SDG 02-03 10.1) ----
function furnishHall(r) {
  const [x0, x1, z0, z1] = r.rect, y = r.y, cz = (z0 + z1) / 2, cx = (x0 + x1) / 2;
  const ceil = ceilOf(r); // the slatted ceiling (9.53 m)
  for (const x of [16.0, 20.6, 23.85, 28.6, 31.85, 36.35]) for (const z of [-26.4, -21.1, -15.8]) put('highBay', x, ceil, z, 0);
  // brackets of the roof beams on the grid lines, before the clerestory (sections B-B): deep at the ceiling, slim below
  const bracket = (x, z, ns, s) => { for (const [ya, yb, d] of [[7.75, 8.35, 0.12], [8.35, 8.95, 0.2], [8.95, ceil, 0.3]]) fb(ns ? x : x + s * d / 2, (ya + yb) / 2, ns ? z + s * d / 2 : z, ns ? 0.12 : d, yb - ya, ns ? d : 0.12, 0, '#e4e6e6'); };
  for (const x of [18.35, 26.2, 34.1]) { bracket(x, z0, true, 1); bracket(x, z1, true, -1); }
  for (const z of [-25.1, -21.1, -17.1]) { bracket(x0, z, false, 1); bracket(x1, z, false, -1); }
  // ceiling-mounted, electrically operated basketball goals with transparent backboards, scoreboard, two shot clocks:
  // the goal stands on the floor datum (rim 3.05 m; it was lifted 0.7 m to reach a 7.6 m ceiling) and its mast carries on
  // up to the ceiling
  for (const [x, dir] of [[x0 + 0.05, 1], [x1 - 0.05, -1]]) {
    put('bballGoal', x + dir * 0.45, y, cz, dir > 0 ? 0 : Math.PI);
    if (ceil - y > 6.95) fb(x + dir * 0.45, (y + 6.9 + ceil) / 2, cz, 0.1, ceil - y - 6.9, 0.1, 0, '#4a5560');
    put('shotClock', x + dir * 0.06, y + 4.6, cz + 2.0, dir > 0 ? 0 : Math.PI);
    signQuad(scoreCell('24'), x + dir * 0.215, y + 4.6, cz + 2.0, dir > 0 ? 0 : Math.PI, 0.46, 0.4, 'lit');
  }
  fg(cx, y + 6.0, z1 - 0.06, 2.4, 1.0, 0.06, 0, '#1b2330');
  signQuad(scoreCell('board'), cx, y + 6.0, z1 - 0.1, Math.PI / 2, 2.3, 0.92, 'lit');
  // divisional net, raised, across the centre; short-throw projectors either side
  put('netRoll', cx, ceil - 0.45, cz, 0, null, [1, 1, z1 - z0 - 0.8]);
  for (let zz = z0 + 0.6; zz <= z1 - 0.5; zz += (z1 - z0 - 1.2) / 4) fc(cx, ceil - 0.165, zz, 0.012, 0.33, '#6b7479'); // drop rods to the ceiling
  for (const [px, s] of [[cx - 5.5, 1], [cx + 5.5, 1]]) { put('stProjector', px, y + 4.0, z0 + 0.02, -Math.PI / 2); void s; }
  // the same on both long walls: nothing stands before a door or the tutor's window; what would is left out or goes to the nearest clear stretch
  const near = (runs, x, w) => runs.filter(([a, b]) => b - a >= w).map(([a, b]) => clamp(x, a + w / 2, b - w / 2)).sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0];
  const cut = (runs, a0, a1) => runs.flatMap(([a, b]) => (a1 <= a || a0 >= b ? [[a, b]] : [[a, a0], [a1, b]].filter(([p, q]) => q > p)));
  let wallN = freeRuns(r, 'z1', { top: 2.5 }), wallS = freeRuns(r, 'z0', { top: 2.5 }), foot = freeRuns(r, 'z0', { top: 0.5 });
  for (let x = x0 + 6; x < x0 + 14; x += 1.0) if (wallN.some(([a, b]) => x - 0.45 > a && x + 0.45 < b)) { fb(x, y + 1.25, z1 - 0.1, 0.9, 2.5, 0.08, 0, C.oak); wallN = cut(wallN, x - 0.5, x + 0.5); } // wall bars
  for (let k = 0; k < 6; k++) { // six magnetic whiteboards
    const onN = k < 3, x = near(onN ? wallN : wallS, x0 + 4 + (k % 3) * 8.6, 1.9); if (x === undefined) continue;
    put('wboard', x, y + 1.2, onN ? z1 : z0, onN ? Math.PI / 2 : -Math.PI / 2, null, [1, 1, 1.5]);
    if (onN) wallN = cut(wallN, x - 1, x + 1); else wallS = cut(wallS, x - 1, x + 1);
  }
  for (let x = x0 + 4; x < x1 - 4; x += 4.2) { const a = near(foot, x, 3.6); if (a === undefined || Math.abs(a - x) > 1.5) continue; put('benchPE', a, y, z0 + 0.35, Math.PI / 2); foot = cut(foot, a - 1.9, a + 1.9); } // PE benches
  // wire-guarded clock, speakers
  put('clock', cx + 4, y + 4.8, z1, Math.PI / 2, null, 1.5);
}
function furnishPEStore(r) { // PE equipment store: shelving, mat trolley, ball cages, hurley rack (SDG 02-03 10.2)
  const F = roomFrame(r), occ = [], sides = ['x0', 'x1', 'z0', 'z1'];
  // the big pieces first, each at the start of the first stretch of wall it fits: [name, width along the wall, origin off the wall, depth, extra turn]
  for (const [n, w, off, d, turn] of [['matTrolley', 1.8, 0.64, 1.25, 0], ['tableTennis', 1.5, 0.33, 0.65, Math.PI / 2], ['hurleyRack', 1.8, 0.02, 0.4, 0]]) {
    const spot = sides.flatMap((s) => runsClear(r, s, { top: 2.4, min: w + 0.1 }, occ, d).map((run) => [s, run]))[0];
    if (!spot) continue;
    const [s, [a0]] = spot, a = a0 + 0.05 + w / 2, S = side(r, s), [x, z] = S.at(a, off);
    put(n, x, F.y, z, S.rot + turn); occ.push(wallBox(r, s, a, w, d));
  }
  // then ball cages and shelving along what is left
  const fill = [['ballCage', 0.8, 0.43, 0.85], ['shelving', 1.02, 0.02, 0.47]];
  let k = 0;
  for (const s of sides) {
    const S = side(r, s);
    for (const [a0, a1] of runsClear(r, s, { top: 2.4, min: 0.85 }, occ, 0.47)) {
      let a = a0 + 0.05;
      while (a < a1) {
        let pick = -1;
        for (let t = 0; t < fill.length; t++) { const q = (k + t) % fill.length, [, w, , d] = fill[q]; if (a + w <= a1 + 1e-6 && !occ.some((o) => boxHit(o, wallBox(r, s, a + w / 2, w, d)))) { pick = q; break; } }
        if (pick < 0) { a += 0.1; continue; }
        const [n, w, off, d] = fill[pick], [x, z] = S.at(a + w / 2, off);
        put(n, x, F.y, z, S.rot); occ.push(wallBox(r, s, a + w / 2, w, d)); k = pick + 1; a += w + 0.12;
      }
    }
  }
}
function furnishFitness(r) { // PE lab / fitness suite: machines with safe operation zones, mirror wall (SDG 02-03 10.4)
  const F = roomFrame(r);
  const doors = doorPts(r);
  // cardio machines in rows along the +b side, long axis along the room: [name, half length]; 0.9 m clear between machines, 1 m between rows
  const kinds = [['treadmill', 0.9], ['exBike', 0.55], ['rower', 1.28], ['crossTrainer', 0.88]];
  let k = 0;
  for (const b of [F.W / 2 - 1.0, F.W / 2 - 2.9]) {
    if (b - 0.45 < -F.W / 2 + 2.7) break; // keep the mirror side free for mats and weights
    for (let a = -F.L / 2 + 1.0; ; k++) {
      const [n, h] = kinds[k % kinds.length];
      if (a + 2 * h > F.L / 2 - 1.0) break;
      const [x, z] = F.toW(a + h, b);
      if (!nearDoor(doors, x, z, 1.6)) put(n, x, F.y, z, F.rot(-Math.PI / 2));
      a += 2 * h + 0.9;
    }
  }
  // mirror wall with dumbbell and kettlebell racks; a stretching mat, Swiss balls and weight benches in front of it
  const s = F.alongX ? 'z0' : 'x0';
  const run = freeRuns(r, s, { top: 2.0, min: 2.0 })[0];
  if (run) {
    atWall(r, s, (run[0] + run[1]) / 2, 'unitMirror', F.y + 1.2, null, [1, 2.0, Math.min(6, run[1] - run[0] - 0.4)]);
    atWall(r, s, run[0] + 0.6, 'dumbbells', F.y, null, 1, 0.3);
    if (run[1] - run[0] > 3.2) atWall(r, s, run[0] + 1.9, 'kettlebells', F.y);
  }
  const [mx, mz] = F.toW(-0.4, -F.W / 2 + 1.6); put('softMat', mx, F.y, mz, F.rot(0), '#3f5566', [3.6, 0.2, 1.8]);
  for (const a of [F.L / 2 - 1.5, F.L / 2 - 2.7]) { const [x, z] = F.toW(a, -F.W / 2 + 1.5); if (!nearDoor(doors, x, z, 1.4)) put('weightBench', x, F.y, z, F.rot(0)); }
  for (let j = 0; j < 3; j++) { const [x, z] = F.toW(-2.75, -F.W / 2 + 0.95 + j * 0.72); if (!nearDoor(doors, x, z, 1.2)) put('swissBall', x, F.y, z, j, ['#3f7fbf', '#5fa36a', '#c9573c'][j]); }
}
function furnishMusic(r) { // music room for 30: chairs in arcs with stands, piano, keyboards, drums, guitars (SDG 02-03 7.11)
  const F = roomFrame(r), R = mulberry32(77);
  const [cx, cz] = F.toW(-0.5, 0);
  for (let k = 0; k < 13; k++) {
    const ang = -Math.PI / 2 + (k / 12) * Math.PI;
    for (const rad of [2.4, 3.6]) {
      const x = cx + Math.cos(ang) * rad * (F.alongX ? 1 : 0.8), z = cz + Math.sin(ang) * rad * (F.alongX ? 0.8 : 1);
      const rot = Math.atan2(-(cz - z), cx - x);
      chair(x, F.y, z, rot, '#b2423b', true, r.code);
      if (rad < 3 && k % 2 === 0) put('musicStand', x + Math.cos(rot) * 0.55, F.y, z - Math.sin(rot) * 0.55, rot + Math.PI);
    }
  }
  const tw = F.alongX ? 'x0' : 'z0';
  teachingWall(r, tw, 17);
  const ss = ['x0', 'x1', 'z0', 'z1'].filter((s) => s !== tw);
  let placed = 0;
  for (const s of ss) {
    for (const a of slots(freeRuns(r, s, { top: 1.3, min: 1.2 }), 1.5, 0.3, 3)) {
      const n = ['piano', 'keyboard', 'keyboard', 'drumkit', 'keyboard', 'amp'][placed++];
      if (!n) break;
      atWall(r, s, a, n, F.y, null, 1, n === 'piano' ? 0.3 : n === 'drumkit' ? 0.9 : n === 'keyboard' ? 0.5 : 0.2);
    }
  }
  for (let k = 0; k < 3; k++) { const [gx, gz] = F.toW(F.L / 2 - 0.6 - k * 0.45, -F.W / 2 + 0.6); put('guitar', gx, F.y, gz, F.rot(Math.PI / 2 + (R() - 0.5) * 0.4)); }
}
function furnishSEN(r) {
  const F = roomFrame(r), doors = doorPts(r), R = mulberry32(Math.round(F.cx * 3 + F.cz * 5));
  if (r.type === 'sensory') { // multi-sensory room: bubble tube, fibre optics, soft floor and walls, mirror, sensory panel (SDG 02-04 6.5)
    const [x, z] = F.toW(F.L / 2 - 0.7, F.W / 2 - 0.6);
    put('bubbleBase', x, F.y, z, 0); put('bubbleTube', x, F.y, z, 0);
    const [fx, fz] = F.toW(-F.L / 2 + 0.8, F.W / 2 - 0.8); put('fibreOptic', fx, F.y + Math.min(ceilOf(r) - F.y - 2.65, 0.1), fz, 0);
    const [mx, mz] = F.toW(0, 0); put('softMat', mx, F.y, mz, F.rot(0), '#7e9fd6', [F.L - 1.2, 1, F.W - 0.8]);
    for (const s of ['x0', 'x1', 'z0', 'z1']) for (const a of slots(freeRuns(r, s, { top: 1.0, min: 1.0 }), 1.0, 0.02)) atWall(r, s, a, 'wallPad', F.y + 0.1, ['#f2a65a', '#7ec4a1', '#9fb5e8'][Math.floor(R() * 3)]);
    const ms = F.alongX ? 'z0' : 'x0', run = freeRuns(r, ms, { top: 2.0, min: 1.2 })[0];
    if (run) { atWall(r, ms, (run[0] + run[1]) / 2, 'unitMirror', F.y + 1.1, null, [1, 1.1, Math.min(2.0, run[1] - run[0] - 0.2)], 0.06); atWall(r, ms, run[0] + 0.5, 'sensoryPanel', F.y, null, 1, 0.06); }
    put('beanbag', ...P2(F.toW(-0.6, -0.3), F.y + 0.1), 0.5, '#d1495b'); put('beanbag', ...P2(F.toW(0.5, -0.4), F.y + 0.1), 2.2, '#2f9c95');
    return;
  }
  if (/Practical/i.test(r.name)) { // daily living skills: kitchen, laundry, table (SDG 02-04 6.10)
    const occ = furnishKitchenette(r, 5);
    const [x, z] = F.toW(0, 0); table(x, F.y, z, 1.4, 0.8, F.rot(0), '#e9e4d8');
    for (const k of [-0.35, 0.35]) for (const s of [-1, 1]) { const [cx2, cz2] = F.toW(k, s * 0.65); chair(cx2, F.y, cz2, F.rot(s > 0 ? Math.PI / 2 : -Math.PI / 2), '#e0a526', true, r.code); }
    occ.push(frameBox(F, 0, 0, 1.6, 1.9));
    for (const s of [F.alongX ? 'z0' : 'x0', F.alongX ? 'z1' : 'x1', F.alongX ? 'x0' : 'z0', F.alongX ? 'x1' : 'z1']) {
      const ws = slots(runsClear(r, s, { top: 1.0, min: 0.65 }, occ, 0.64), 0.65, 0.05, 2);
      if (ws.length < 2) continue;
      ws.forEach((a) => { atWall(r, s, a, 'washer', F.y); occ.push(wallBox(r, s, a, 0.65, 0.64)); });
      break;
    }
    for (const [ia, ib] of [[-F.L / 2 + 1.0, -F.W / 2 + 1.2], [F.L / 2 - 1.0, -F.W / 2 + 1.2], [-F.L / 2 + 1.0, F.W / 2 - 1.2], [F.L / 2 - 1.0, F.W / 2 - 1.2]]) {
      const bx = frameBox(F, ia, ib, 1.3, 1.3), [ix, iz] = F.toW(ia, ib);
      if (occ.some((o) => boxHit(o, bx)) || nearDoor(doors, ix, iz, 1.2)) continue;
      put('ironBoard', ix, F.y, iz, F.rot(0.3)); break;
    }
    return;
  }
  // classroom base: group tables, individual workstations, a quiet space, soft area and visual timetable (SDG 02-04 6.2-6.4)
  let front = 1; if (doors.length) { const [dx, dz] = doors[0]; const a = F.alongX ? dx - F.cx : dz - F.cz; front = a > 0 ? -1 : 1; }
  const tSide = F.alongX ? (front > 0 ? 'x1' : 'x0') : (front > 0 ? 'z1' : 'z0');
  const tw = teachingWall(r, tSide, 18);
  if (tw) { const S = side(r, tSide); const run = freeRuns(r, S, { top: 2.2, min: 1.2 }).find(([a0, a1]) => a1 < tw.a - 1.0 || a0 > tw.a + 1.0); if (run) wallSign(r, tSide, (run[0] + run[1]) / 2, F.y + 1.4, timetableCell(), Math.min(1.6, run[1] - run[0] - 0.1), 0.62); }
  // quiet space in the back corner and a soft play mat first; group tables, workstations and storage keep clear of them
  const occ = [];
  const [qx, qz] = F.toW(-front * (F.L / 2 - 1.0), F.W / 2 - 1.0); put('quietDen', qx, F.y, qz, 0.7); occ.push([qx - 0.82, qx + 0.82, qz - 0.82, qz + 0.82]);
  const [mx, mz] = F.toW(-front * (F.L / 2 - 2.6), -F.W / 2 + 1.5); put('softMat', mx, F.y, mz, F.rot(0), '#7ec4a1', [2.0, 0.6, 2.0]); occ.push(frameBox(F, -front * (F.L / 2 - 2.6), -F.W / 2 + 1.5, 2.1, 2.1));
  put('beanbag', mx + 0.3, F.y + 0.06, mz + 0.2, 1.0, '#d1495b');
  for (let a = F.L / 2 - 2.6; a > -F.L / 2 + 2.4; a -= 2.6) {
    const [x, z] = F.toW(front * a, -0.6);
    if (nearDoor(doors, x, z, 1.8) || occ.some((o) => boxHit(o, [x - 1.0, x + 1.0, z - 1.0, z + 1.0]))) continue;
    roundTable(x, F.y, z, 0.55, '#f1ece0'); occ.push([x - 1.0, x + 1.0, z - 1.0, z + 1.0]);
    for (let k = 0; k < 3; k++) { const ang = (k * 2 * Math.PI) / 3; chair(x + Math.cos(ang) * 0.78, F.y, z - Math.sin(ang) * 0.78, Math.PI + ang, '#e0a526', true, r.code); }
  }
  const ws = F.alongX ? 'z1' : 'x1';
  slots(runsClear(r, ws, { top: 1.3, min: 0.95 }, occ, 1.25), 0.95, 0.1, 3).forEach((a) => { const S = side(r, ws), [x, z] = S.at(a, 0.36); put('workstation', x, F.y, z, S.rot + Math.PI); const [cx2, cz2] = lp(x, z, S.rot + Math.PI, -0.62, 0); chair(cx2, F.y, cz2, S.rot + Math.PI, '#2f9c95', true, r.code); occ.push(wallBox(r, ws, a, 0.95, 1.25)); });
  // storage press, then padded wall pads, on the back wall
  const back = opposite(tSide);
  const st = slots(runsClear(r, back, { top: 2.2, min: 1.0 }, occ, 0.52), 1.0, 0.1, 1);
  if (st[0] !== undefined) { atWall(r, back, st[0], 'cupboard', F.y, '#dfe9e2'); occ.push(wallBox(r, back, st[0], 1.0, 0.52)); }
  slots(runsClear(r, back, { top: 1.2, min: 1.0 }, occ, 0.1), 1.0, 0.02, 3).forEach((a) => atWall(r, back, a, 'wallPad', F.y + 0.1, '#9fb5e8'));
  // height-adjustable sink unit in the class base
  for (const s of ['x0', 'x1', 'z0', 'z1']) {
    if (s === tSide || s === back) continue;
    const sl = slots(runsClear(r, s, { top: 1.4, min: 1.2 }, occ, 0.62), 1.2, 0, 1);
    if (sl.length) { atWall(r, s, sl[0], 'kitchenRun', F.y); occ.push(wallBox(r, s, sl[0], 1.2, 0.62)); break; }
  }
}
function furnishStore(r) {
  const F = roomFrame(r);
  if (/PE equipment/i.test(r.name)) return furnishPEStore(r);
  if (/Chemical/i.test(r.name)) return furnishChemStore(r);
  if (/kiln/i.test(r.name)) return furnishKiln(r);
  if (/Cloak/i.test(r.name)) return furnishCloak(r);
  if (/Photocopy/i.test(r.name)) return furnishCopy(r);
  if (/Hoist/i.test(r.name)) { // goods hoist between the floors: guide rails and platform
    for (const s of [-1, 1]) fb(F.cx + 0.3, r.y + 1.3, F.cz + s * 0.35, 0.06, 2.6, 0.08, 0, C.grey);
    fb(F.cx, r.y + 0.06, F.cz, 0.62, 0.12, 1.1, 0, C.steel); return;
  }
  const occ = [], doors = doorPts(r);
  if (/GP room store|General storage/i.test(r.name)) { // stacked exam desks and chairs
    for (let k = 0; k < 5 && -F.L / 2 + 0.6 + k * 0.7 < F.L / 2 - 1.4; k++) { const a = -F.L / 2 + 0.6 + k * 0.7, [x, z] = F.toW(a, -F.W / 2 + 0.6); if (nearDoor(doors, x, z, 1.0)) continue; for (let j = 0; j < 6; j++) put('chair', x, F.y + j * 0.08, z, F.rot(0), CHAIR_COLS[k % 6]); occ.push(frameBox(F, a, -F.W / 2 + 0.6, 0.55, 0.5)); }
    for (let k = 0; k < 3 && -F.W / 2 + 0.7 + k * 0.8 + 0.45 < F.W / 2; k++) { const b = -F.W / 2 + 0.7 + k * 0.8, [x, z] = F.toW(F.L / 2 - 0.8, b); if (nearDoor(doors, x, z, 1.0)) continue; for (let j = 0; j < 4; j++) put('desk1', x, F.y + j * 0.04, z, F.rot(0.02 * j)); occ.push(frameBox(F, F.L / 2 - 0.8, b, 0.6, 0.78)); }
  }
  for (const s of ['x0', 'x1', 'z0', 'z1']) for (const a of slots(runsClear(r, s, { top: 2.3, min: 1.0 }, occ, 0.47), 1.02, 0.05)) { atWall(r, s, a, 'shelving', F.y); occ.push(wallBox(r, s, a, 1.02, 0.47)); }
}
function furnishPlant(r) {
  // plant rooms: the kit itself, its pipework and cable trays (no more plain boxes)
  const F = roomFrame(r), y = F.y, top = Math.min(ceilOf(r), y + 4.2);
  const run = (a0, a1, b, h, d, col) => { if (a1 - a0 < 0.2) return; const [x, z] = F.toW((a0 + a1) / 2, b); put('pipeRun', x, h, z, F.rot(0), col, [a1 - a0, d, d]); };
  const across = (a, b0, b1, h, d, col) => { if (b1 - b0 < 0.2) return; const [x, z] = F.toW(a, (b0 + b1) / 2); put('pipeRun', x, h, z, F.rot(Math.PI / 2), col, [b1 - b0, d, d]); };
  const rise = (a, b, h0, h1, d, col) => { if (h1 - h0 < 0.05) return; const [x, z] = F.toW(a, b); fc(x, (h0 + h1) / 2, z, d / 2, h1 - h0, col); };
  const box = (a, b, h0, la, hh, lb, col) => { const [x, z] = F.toW(a, b); fb(x, h0 + hh / 2, z, la, hh, lb, F.rot(0), col); };
  const A0 = -F.L / 2, A1 = F.L / 2, B0 = -F.W / 2, B1 = F.W / 2;
  const LAG = '#dcdedf', COP = '#c27a42', GAS = '#e3b21b', PANEL = '#9aa3a8';
  // cable tray at high level along one long wall, with a drop to the controls
  box(0, B1 - 0.25, top - 0.42, F.L - 0.4, 0.06, 0.3, '#a9b0b4');
  if (/Boiler/i.test(r.name)) {
    const n = Math.max(1, Math.min(3, Math.floor((F.L - 1.4) / 1.25)));
    for (let k = 0; k < n; k++) {
      const a = A0 + 1.0 + k * 1.25, b = B0 + 0.7;
      box(a, b, y, 0.95, 0.1, 0.85, '#8e9498');               // plinth
      box(a, b, y + 0.1, 0.78, 1.45, 0.66, '#ecebe6');        // condensing boiler casing
      box(a, b + 0.335, y + 1.2, 0.5, 0.22, 0.012, '#263038'); // controls
      rise(a, b - 0.08, y + 1.55, top, 0.2, '#c3c8cc');        // flue up through the roof
      rise(a + 0.24, b - 0.18, y + 1.55, y + 2.5, 0.06, COP);  // flow
      rise(a - 0.24, b - 0.18, y + 1.55, y + 2.3, 0.06, COP);  // return
      rise(a, b + 0.36, y + 0.12, y + 0.35, 0.05, '#e8e8e8');  // condensate trap
    }
    run(A0 + 0.3, A1 - 0.3, B0 + 0.52, y + 2.5, 0.11, LAG);    // insulated flow header
    run(A0 + 0.3, A1 - 0.3, B0 + 0.52, y + 2.3, 0.11, LAG);    // return header
    // pump set on the end wall: twin circulating pumps between valves, and the pressurisation unit + expansion vessel
    for (const db of [-0.35, 0.35]) { box(A1 - 0.35, db, y + 0.45, 0.25, 0.3, 0.22, '#2f6db0'); rise(A1 - 0.35, db, y + 0.75, y + 2.3, 0.07, COP); }
    rise(A1 - 0.55, B1 - 0.6, y + 0.15, y + 1.0, 0.55, '#c0392b');  // expansion vessel
    box(A1 - 0.55, B1 - 0.6, y, 0.6, 0.15, 0.6, '#8e9498');
    box(A1 - 1.3, B1 - 0.35, y, 0.55, 0.75, 0.4, '#d9dcde');       // pressurisation unit
    // gas supply in yellow at high level with an isolation valve near the door, dosing pot, boiler control panel
    run(A0 + 0.2, A1 - 0.2, B1 - 0.12, top - 0.7, 0.05, GAS);
    box(A0 + 0.5, B1 - 0.12, top - 0.78, 0.12, 0.16, 0.08, '#c0392b');
    rise(A0 + 0.45, B1 - 0.45, y, y + 0.7, 0.22, '#5d6d7a');
    box(0, B1 - 0.06, y + 1.1, 0.8, 1.0, 0.12, PANEL);
  } else if (/Switch/i.test(r.name)) {
    // main LV switchboard: a row of cubicles with a rubber safety mat in front
    const cells = Math.max(3, Math.min(6, Math.floor((F.L - 1.2) / 0.8)));
    for (let k = 0; k < cells; k++) {
      const a = A0 + 0.7 + k * 0.8;
      box(a, B1 - 0.3, y, 0.78, 2.1, 0.55, '#a7afb4');
      box(a, B1 - 0.57, y + 1.35, 0.5, 0.35, 0.01, '#8c959a');
      box(a, B1 - 0.575, y + 1.55, 0.12, 0.08, 0.01, '#20262b');
    }
    box(A0 + 0.7 + (cells - 1) * 0.4, B1 - 0.9, y, cells * 0.8, 0.012, 0.6, '#1d2023');
    box(0, B1 - 0.3, y + 2.1, cells * 0.8, top - y - 2.1 - 0.05, 0.25, '#8f989d'); // cable trunking up to the tray
    box(A1 - 0.6, B0 + 0.08, y + 1.2, 0.6, 0.8, 0.15, PANEL);                    // meter cabinet
  } else if (F.L * F.W < 3) {
    // plant cupboard: unvented cylinder in the corner furthest from the door, expansion vessel, risers, controls
    const doors = doorPts(r);
    const corners = [[A0, B0, 1, 1], [A1, B0, -1, 1], [A0, B1, 1, -1], [A1, B1, -1, -1]].map(([a, b, sa, sb]) => {
      const [x, z] = F.toW(a, b); return { a, b, sa, sb, d: doors.length ? Math.min(...doors.map(([px, pz]) => Math.hypot(px - x, pz - z))) : 0 };
    }).sort((p, q) => q.d - p.d);
    const { a, b, sa, sb } = corners[0], ca = a + sa * 0.33, cb = b + sb * 0.33;
    rise(ca, cb, y, y + 0.08, 0.56, '#8e9498');                          // base
    rise(ca, cb, y + 0.08, y + 1.55, 0.5, '#e4e2dc');                    // unvented hot-water cylinder
    rise(ca, cb, y + 1.55, y + 1.62, 0.3, '#cfcdc6');
    rise(ca + sa * 0.12, cb, y + 1.62, top - 0.08, 0.042, COP);           // flow up to the ceiling
    rise(ca + sa * 0.36, cb + sb * 0.02, y, top - 0.08, 0.042, COP);       // cold feed (up through the floor)
    rise(ca + sa * 0.36, cb + sb * 0.2, y, top - 0.08, 0.06, LAG);         // lagged heating riser
    const [vx, vz] = F.toW(a + sa * 0.145, b + sb * 0.86);
    fc(vx, y + 1.5, vz, 0.13, 0.42, '#f2f2ee');                           // potable expansion vessel, on a wall bracket
    box(a + sa * 0.008, b + sb * 0.86, y + 1.46, 0.016, 0.08, 0.12, '#6b7479');
    box(a + sa * 0.85, b + sb * 0.08, y + 1.15, 0.36, 0.42, 0.1, PANEL);  // controls on the wall
    box(a + sa * 0.85, b + sb * 0.135, y + 1.35, 0.12, 0.06, 0.01, '#20262b');
  } else {
    // water services and heating plant: storage tank, hot-water cylinder, booster pumps and controls
    const big = F.L * F.W > 8;
    if (big) {
      box(A0 + 1.1, B0 + 0.9, y, 1.9, 0.12, 1.5, '#8e9498');
      box(A0 + 1.1, B0 + 0.9, y + 0.12, 1.8, 1.4, 1.4, '#c9d3cf');                // sectional cold-water tank
      for (let k = -1; k <= 1; k++) box(A0 + 1.1 + k * 0.6, B0 + 0.19, y + 0.12, 0.02, 1.4, 0.02, '#aab6b1');
      box(A0 + 1.1, B0 + 0.9, y + 1.52, 1.84, 0.03, 1.44, '#b9c4c0');                // lid
      box(A0 + 0.75, B0 + 0.8, y + 1.55, 0.6, 0.04, 0.6, '#aeb9b5');                 // bolted access hatch
      box(A0 + 0.75, B0 + 0.8, y + 1.59, 0.16, 0.03, 0.05, '#6b7479');               // hatch handle
      rise(A0 + 1.6, B0 + 1.2, y + 1.55, y + 1.7, 0.18, '#d0d6d3');                  // vent/filter cowl
      rise(A0 + 1.8, B0 + 0.4, y + 1.55, top - 0.2, 0.05, COP);                       // mains feed to float valve
      run(A0 + 0.2, A0 + 1.95, B0 + 1.63, y + 1.2, 0.06, '#7d8a90');                   // overflow / warning pipe, off the tank side
      run(A0 + 0.2, A1 - 0.3, B0 + 0.05, y + 1.85, 0.08, LAG);                        // on wall clips
    }
    rise(A1 - 0.55, B0 + 0.55, y, y + 1.7, 0.6, '#e4e2dc');                       // hot-water cylinder
    rise(A1 - 0.55, B0 + 0.55, y + 1.7, top - 0.1, 0.06, COP);
    box(A1 - 0.5, B1 - 0.45, y, 0.7, 0.45, 0.5, '#2f6db0');                       // booster set
    rise(A1 - 0.5, B1 - 0.45, y + 0.45, top - 0.35, 0.06, COP);
    run(A0 + 0.2, A1 - 0.2, B1 - 0.15, top - 0.35, 0.07, LAG);
    box(0, B1 - 0.06, y + 1.1, 0.6, 0.8, 0.12, PANEL);
  }
}
function furnishMeditation(r) { // yoga / dance / meditation: full mirror wall, mats, sound system, dimmable lights (SDG 02-03 7.20)
  const F = roomFrame(r);
  for (let a = -F.L / 2 + 1.2; a < F.L / 2 - 1; a += 1.4) for (const b of [-1, 1]) { const [x, z] = F.toW(a, b); fb(x, F.y + 0.015, z, 0.7, 0.03, 1.6, F.rot(0), '#7c9a8c'); fc(x, F.y + 0.08, z, 0.2, 0.12, '#c9b48a'); }
  const ms = F.alongX ? 'z1' : 'x1';
  const run = freeRuns(r, ms, { top: 2.8, min: 2.0 })[0];
  const mh = Math.min(2.4, ceilOf(r) - F.y - 0.2);      // the mirror is placed by its centre
  if (run) atWall(r, ms, (run[0] + run[1]) / 2, 'unitMirror', F.y + 0.05 + mh / 2, null, [1, mh, run[1] - run[0] - 0.1]);
  for (const k of [-1, 1]) { const [px, pz] = F.toW(k * (F.L / 2 - 0.5), -F.W / 2 + 0.5); plant(px, F.y, pz, 1.3); }
  const ss = F.alongX ? 'x0' : 'z0';
  const sl = slots(freeRuns(r, ss, { top: 2.2, min: 1.2 }), 0.6, 1.4, 2);
  sl.forEach((a) => atWall(r, ss, a, 'amp', F.y + 1.9, null, 0.6, 0.11)); // the amp body is centred: half its depth off the wall
}
function furnishLobby(r) {
  if (r.code === 'R.037') { // entrance hall: welcome sign, trophy cabinet, AED, seating, entrance matting
    // clear of both pairs of outside doors (z -12.35 to -9.95): bench beside the east pair, cabinet south of it, screen over the way into the atrium
    put('beam3', 44.45, r.y, -13.0, Math.PI, null, [1, 1, 0.85]);
    plant(39.98, r.y, -9.2, 1.0); plant(40.2, r.y, -7.5, 1.3);
    fg(42.17, r.y + 3.55, -13.98, 1.4, 0.76, 0.04, 0, '#2a3f5a');
    signQuad(screenCell('welcome'), 42.17, r.y + 3.55, -13.955, -Math.PI / 2, 1.35, 0.72, 'lit');
    put('trophyCab', 44.74, r.y, -8.95, Math.PI);
    put('aed', 39.7, r.y + 1.0, -13.35, 0); // on the thick end of the wall to the hall
    signQuad(safetyCell('aed'), 39.72, r.y + 1.75, -13.35, 0, 0.3, 0.3);
    put('matting', 42.1, r.y, -7.6, 0, null, [3.2, 1, 1.6]);
  }
  if (r.code === 'ER.013') { // reception / general office: counter with hatches, desk, CCTV and door-entry (SDG 02-03 8.2)
    put('receptionDesk', 41.4, r.y, -1.8, 0, null, [1, 1, 1.4]);       // visitors on the lobby (west) side, staff to the east
    pcAt(41.6, r.y + 0.75, -1.2, Math.PI); pcAt(41.6, r.y + 0.75, -2.6, Math.PI + 0.15, 'cctv');
    SEATS.push({ x: 42.3, y: r.y, z: -1.2, h: Math.PI, room: r.code }); put('swivel', 42.3, r.y, -1.2, Math.PI, '#2b3a4a');
    put('filing', 44.58, r.y, -3.6, Math.PI); put('pigeonholes', 44.58, r.y, -0.8, Math.PI);
    put('panicBtn', 41.6, r.y + 0.68, -2.0, 0);
  }
  if (r.code === 'ER.014') { put('beam3', 38.25, r.y, -1.5, 0); put('leaflets', 37.82, r.y + 0.9, 1.6, 0); plant(38.4, r.y, 3.4, 1.1); put('matting', 39.2, r.y, 2.9, 0, null, [2.6, 1, 1.6]); }
  if (r.code === 'ER.001') put('matting', 74.3, r.y, 5.3, 0, null, [2.0, 1, 1.6]);
}
function furnishAtrium(r) {
  const [x0, x1, z0, z1] = r.rect, y = r.y, doors = doorPts(r);
  if (r.code === 'R.001a') { // plan: counter along the servery wall below the hatch, queue rail, two rows of dining tables
    put('servery', x0, y, -33.05, 0);
    fb(39.9, y + 0.45, -36.0, 0.56, 0.9, 2.2, 0, '#d9d6cf'); fb(39.9, y + 0.92, -36.0, 0.64, 0.04, 2.24, 0, '#c8ced2');
    for (let z = -36.2; z < -31.5; z += 1.4) { fb(41.35, y + 0.95, z, 0.05, 0.05, 1.2, 0, '#c8ced2'); fc(41.35, y + 0.48, z - 0.6, 0.025, 0.96, '#c8ced2'); }
    put('drinksFridgeBody', 39.62, y, -29.3, 0); put('drinksFridge', 39.62, y, -29.3, 0);
    for (const x of [43.13, 45.68]) for (const z of [-36.1, -33.3, -30.35]) {
      put('diner', x, y, z);
      for (const s of [-1, 1]) for (const k of [-0.5, 0.5]) SEATS.push({ x: x + s * 0.6, y, z: z + k, h: s > 0 ? Math.PI : 0, room: r.code, bench: true });
    }
    put('bins3', 47.13, y, -29.6, Math.PI);
    return;
  }
  // dining / social: long tables with benches, social benches, plants, water point, recycling
  for (const x of [43.13, 45.68]) for (const z of [-27.42, -23.82, -21.02, -18.28]) { // table positions of the plan
    put('diner', x, y, z);
    for (const s of [-1, 1]) for (const k of [-0.5, 0.5]) SEATS.push({ x: x + s * 0.6, y, z: z + k, h: s > 0 ? Math.PI : 0, room: r.code, bench: true });
  }
  for (const [x, z] of [[40.05, z0 + 0.4], [46.6, z1 - 0.6]]) plant(x, y, z, 1.4);
}

// ---- dispatch ----------------------------------------------------------------------
function furnishAll() {
  for (const L of BLD.levels) LEVEL_BY_ID[L.id] = L;
  for (const L of BLD.levels) for (const c of L.ceils || []) { const k = L.id + '|' + c.room; CEIL.set(k, Math.max(CEIL.get(k) ?? -1e9, c.y)); }
  for (const r of SCHOOL.rooms) {
    if (!r.rect) continue;
    const t = r.type;
    CUR_FY = r.y;
    try {
      if (WING_ROOMS[r.code]) WING_ROOMS[r.code](r);           // 56-wing-rooms.js
      else if (t === 'classroom') furnishClassroom(r);
      else if (t === 'lab') furnishLab(r);
      else if (t === 'prep') furnishPrep(r);
      else if (t === 'workshop') furnishWorkshop(r, 'workshop');
      else if (t === 'art') furnishWorkshop(r, 'art');
      else if (t === 'homeec') furnishWorkshop(r, 'homeec');
      else if (t === 'textiles') furnishWorkshop(r, 'textiles');
      else if (t === 'graphics' || t === 'media') furnishComputers(r);
      else if (t === 'library') furnishLibrary(r);
      else if (t === 'office') (r.code === 'ER.009' ? furnishMeeting : r.code === 'ER.013' ? furnishLobby : furnishOffice)(r);
      else if (t === 'staff') furnishStaff(r);
      else if (t === 'wc') furnishWC(r);
      else if (t === 'changing') furnishChanging(r);
      else if (t === 'hall') furnishHall(r);
      else if (t === 'atrium') furnishAtrium(r);
      else if (t === 'music') furnishMusic(r);
      else if (t === 'sen' || t === 'sensory') furnishSEN(r);
      else if (t === 'fitness') furnishFitness(r);
      else if (t === 'store') furnishStore(r);
      else if (t === 'plant') furnishPlant(r);
      else if (t === 'kitchen') furnishKitchenette(r);
      else if (t === 'meditation') furnishMeditation(r);
      else if (t === 'lobby') furnishLobby(r);
    } catch (e) { console.warn('furnish failed', r.code, e); }
  }
  CUR_FY = null;
  buildFittings();   // lockers, safety, services, blinds, radiators, signage (58-fittings.js)
  dropClashingDecor();
}
// ---- footprints of placed pieces (for keeping later pieces clear, and for the last tidy-up pass) ----
const SOLID = new Set(['crossTrainer', 'weightBench', 'kettlebells', 'kitchenUnit', 'cupboard', 'lowCupboard', 'filing', 'locker', 'locker2', 'diner', 'staffLocker', 'shelving', 'piano', 'couch', 'sofa', 'armchair', 'fridge', 'washer', 'dishwasher', 'kitchenRun', 'kitchenBay', 'labBench', 'labIsland', 'workbench', 'tdesk', 'receptionDesk', 'trophyCab', 'glassCab', 'planChest', 'kiln', 'drinksFridgeBody', 'copier', 'servery', 'serverRack', 'pigeonholes', 'matTrolley', 'ballCage', 'hurleyRack', 'tableTennis', 'extinguishers', 'fountain', 'wc', 'wcUA', 'fumeCupboard', 'lathe', 'metalLathe', 'pillarDrill', 'bandsaw', 'sander', 'dustUnit', 'timberRack', 'treadmill', 'exBike', 'rower', 'displayStand', 'quietDen', 'desk1', 'desk2', 'workstation', 'sanitiser', 'changingBench', 'benchIn', 'drumkit', 'printer', 'eurobin', 'wheelchair', 'ironBoard', 'dressForm', 'easel']);
const DECOR_RANK = { plantPot: 0, globe: 1, beanbag: 2, wasteBin: 3, coffeeTable: 4, bins3: 5 };
const _obb = new WeakMap();
// 2D oriented box of a placed piece (centre, unit axes, half sizes) plus its height range
function obbOf(it) {
  if (_obb.has(it)) return _obb.get(it);
  let o = null;
  const d = PROP.defs[it.name];
  if (d) {
    const g = d.geo; if (!g.boundingBox) g.computeBoundingBox();
    const bb = g.boundingBox, s = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], c = Math.cos(it.rot), sn = Math.sin(it.rot);
    const ax0 = bb.min.x * s[0], ax1 = bb.max.x * s[0], az0 = bb.min.z * s[2], az1 = bb.max.z * s[2], mx = (ax0 + ax1) / 2, mz = (az0 + az1) / 2;
    o = { it, c: [it.x + c * mx + sn * mz, it.z - sn * mx + c * mz], u: [[c, -sn], [sn, c]], h: [Math.abs(ax1 - ax0) / 2, Math.abs(az1 - az0) / 2], y0: it.y + Math.min(bb.min.y * s[1], bb.max.y * s[1]), y1: it.y + Math.max(bb.min.y * s[1], bb.max.y * s[1]) };
  }
  _obb.set(it, o);
  return o;
}
// do two oriented boxes overlap by more than m (separating axes)?
function obbHit(A, B, m = 0.03) {
  const dx = B.c[0] - A.c[0], dz = B.c[1] - A.c[1];
  for (const u of [A.u[0], A.u[1], B.u[0], B.u[1]]) {
    const ra = A.h[0] * Math.abs(A.u[0][0] * u[0] + A.u[0][1] * u[1]) + A.h[1] * Math.abs(A.u[1][0] * u[0] + A.u[1][1] * u[1]);
    const rb = B.h[0] * Math.abs(B.u[0][0] * u[0] + B.u[0][1] * u[1]) + B.h[1] * Math.abs(B.u[1][0] * u[0] + B.u[1][1] * u[1]);
    if (Math.abs(dx * u[0] + dz * u[1]) > ra + rb - m) return false;
  }
  return true;
}
// is any big floor piece standing in the square of half size h centred at (x, z), on the floor at y?
const solidBlock = (it) => it.name === 'unitBox' && Array.isArray(it.s) && it.s[1] > 0.5 && it.s[0] * it.s[2] > 0.1;
function solidNear(x, z, y, h = 0.38) {
  const Q = { c: [x, z], u: [[1, 0], [0, 1]], h: [h, h], y0: y + 0.05, y1: y + 1.2 };
  for (const it of PROP.items) {
    if (Math.abs(it.x - x) > 3 || Math.abs(it.z - z) > 3 || Math.abs(it.y - y) > 2 || !(SOLID.has(it.name) || solidBlock(it))) continue;
    const B = obbOf(it); if (B && Math.min(Q.y1, B.y1) - Math.max(Q.y0, B.y0) > 0.1 && obbHit(Q, B, 0.02)) return true;
  }
  return false;
}
function dropClashingDecor() {
  const list = [], cell = 2, grid = new Map(), key = (i, j) => i * 100003 + j;
  for (const it of PROP.items) if (it.g >= 0 && (SOLID.has(it.name) || solidBlock(it) || it.name in DECOR_RANK)) { const o = obbOf(it); if (o) list.push(o); }
  list.forEach((o, k) => { const kk = key(Math.floor(o.it.x / cell), Math.floor(o.it.z / cell)); (grid.get(kk) || grid.set(kk, []).get(kk)).push(k); });
  const drop = new Set();
  list.forEach((A, ka) => {
    const ra = DECOR_RANK[A.it.name]; if (ra === undefined) return;
    const i = Math.floor(A.it.x / cell), j = Math.floor(A.it.z / cell);
    for (let di = -1; di <= 1 && !drop.has(A.it); di++) for (let dj = -1; dj <= 1 && !drop.has(A.it); dj++) for (const kb of grid.get(key(i + di, j + dj)) || []) {
      const B = list[kb];
      if (kb === ka || drop.has(B.it) || B.it.g !== A.it.g || Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0) < 0.1) continue;
      const rb = DECOR_RANK[B.it.name];
      if (rb !== undefined && (rb < ra || (rb === ra && kb < ka))) continue; // the other one gives way
      if (obbHit(A, B, 0.05)) { drop.add(A.it); break; }
    }
  });
  if (drop.size) { PROP.items = PROP.items.filter((it) => !drop.has(it)); console.info('decor left out where it met other furniture:', drop.size); }
}

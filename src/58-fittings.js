// ---------------------------------------------------------------------------
// Building-wide fittings: lockers, blinds and radiators, ceiling services, fire safety, drinking water,
// door plates and wayfinding. Runs after the rooms are furnished.
// ---------------------------------------------------------------------------
const CLAIMS = new Map(); // room|side -> [[a0, a1]] stretches already used by lockers, boards etc.
const roomKey = (r) => r.level + '|' + r.code;
const ROOM_BY = new Map();
const CIRC = new Set(['corridor', 'lobby', 'atrium', 'stair', 'ramp', 'porch']);
function claim(r, s, a0, a1) { const k = roomKey(r) + '|' + s; (CLAIMS.get(k) || CLAIMS.set(k, []).get(k)).push([a0, a1]); }
function runsFree(r, s, o = {}) { // freeRuns minus anything already claimed
  const cl = CLAIMS.get(roomKey(r) + '|' + s) || [];
  let runs = freeRuns(r, s, o);
  for (const [c0, c1] of cl) runs = runs.flatMap(([a0, a1]) => (c1 <= a0 || c0 >= a1 ? [[a0, a1]] : [[a0, c0 - 0.05], [c1 + 0.05, a1]]).filter(([p, q]) => q - p >= (o.min ?? 0.4)));
  return runs;
}
const rotFacing = (fx, fz) => Math.atan2(-fz, fx);

function buildFittings() {
  for (const r of SCHOOL.rooms) if (r.rect) ROOM_BY.set(roomKey(r), r);
  const R = mulberry32(2027);
  try { lockersPass(); } catch (e) { console.warn('lockers', e); }
  try { windowsPass(R); } catch (e) { console.warn('windows', e); }
  try { safetyPass(); } catch (e) { console.warn('safety', e); }
  try { doorSignsPass(); } catch (e) { console.warn('door signs', e); }
  try { furnishCorridors(); } catch (e) { console.warn('corridors', e); }
  try { corridorExtras(R); } catch (e) { console.warn('old corridors', e); }
  try { ceilingPass(); } catch (e) { console.warn('ceilings', e); }
}

// ---- student lockers: the seven rows drawn on the approved plans, all on the south side of the two wide corridors (3.9 m, so 2.4 m
// stay clear in front of the pupils at their lockers, SDG 02-03 9.5): [first edge x, number of 300 mm units, depth]: the last four are shallow, the cupboard door beside them opens along their front. No other corridor has any ----
const LOCKER_ROWS = { 'R.034b': [[14.58, 13], [20.8, 30], [32.14, 6]], 'R.131': [[14.59, 26], [24.72, 22], [33.5, 4], [36.9, 4, 0.5]] };
function lockersPass() {
  let n = 0;
  for (const [code, rows] of Object.entries(LOCKER_ROWS)) {
    const r = SCHOOL.rooms.find((q) => q.code === code && q.rect); if (!r) continue;
    CUR_FY = r.y;
    for (const [a0, k, deep = 1] of rows) {
      for (let i = 0; i < k; i++) atWall(r, 'z0', a0 + 0.15 + i * 0.3, r.y > 1 ? 'locker2' : 'locker', r.y, null, [deep, 1, 1]); // blue on the ground floor, green upstairs
      claim(r, 'z0', a0, a0 + k * 0.3); n += k;
    }
    CUR_FY = null;
  }
  PROP.lockers = n;
}

// ---- windows: translucent roller blinds (SDG 02-03 6.3 f), radiators under the sills ----
function windowsPass(R) {
  const noBlind = new Set(['hall', 'stair', 'void', 'plant', 'store', 'porch', 'ramp', 'lift', 'wc', 'changing', 'corridor', 'lobby', 'atrium']);
  const noRad = new Set(['hall', 'stair', 'void', 'plant', 'store', 'porch', 'ramp', 'lift', 'changing', 'wc', 'kitchen']);
  for (const L of BLD.levels) for (const W of L.windows.flatMap(windowParts)) {
    const r = ROOM_BY.get(L.id + '|' + W.room); if (!r) continue;
    const ns = W.dir === 'N' || W.dir === 'S';
    let nx = W.dir === 'W' ? 1 : W.dir === 'E' ? -1 : 0, nz = W.dir === 'N' ? 1 : W.dir === 'S' ? -1 : 0;
    if (r.rect) { // -n must point into the room
      const rc = ns ? (r.rect[2] + r.rect[3]) / 2 : (r.rect[0] + r.rect[1]) / 2, sg = Math.sign(rc - W.plane);
      if (sg) { if (ns) nz = -sg; else nx = -sg; }
    }
    const rot = rotFacing(-nx, -nz);
    const len = W.a1 - W.a0, mid = (W.a0 + W.a1) / 2, own = r.rect ? Math.abs(W.plane - r.rect[ns ? (nz > 0 ? 3 : 2) : nx > 0 ? 1 : 0]) : 0, dep = W.depth || 0.35;
    const d = own > dep && own < dep + 0.1 ? own : dep; // a window across two rooms: each has its own wall face
    const at = (a) => (ns ? [a, W.plane - nz * d] : [W.plane - nx * d, a]);
    const [x, z] = at(mid);
    CUR_FY = r.y;
    if (!noBlind.has(r.type) && W.kind !== 'clerestory' && W.head - W.sill < 3.2 && !(W.holes && W.holes.length)) { // none before a glazed door
      const lab = r.type === 'lab' || r.type === 'sensory', calm = r.type === 'meditation';
      // most blinds are up on a school day, some half down; the fabric is wider than the opening and hangs in front of it, so no light shows beside it
      const h = W.head - W.sill, k = R(), drop = calm ? h * 0.3 : k < 0.72 ? 0.12 + k * 0.14 : h * (0.25 + (k - 0.72) * 1.1);
      const col = lab ? '#41474e' : calm ? '#cfc6b3' : { G: '#d3c4a2', E: '#d3c4a2', F: '#9fb3a6', S: '#93a9ba' }[L.id] || '#d3c4a2';
      const [lo, hi] = r.rect ? (ns ? [r.rect[0], r.rect[1]] : [r.rect[2], r.rect[3]]) : [-1e9, 1e9], up = L.ceils.find((c) => c.slope && c.room === r.code), top = Math.min(W.head + 0.05, (up ? ceilAt(up, z) : ceilOf(r)) - 0.01); // under a sloping ceiling: as high as it is at the window
      const row = L.windows.filter((V) => V.dir === W.dir && Math.abs(V.plane - W.plane) < 0.05 && V.sill < W.head && V.head > W.sill).flatMap((V) => V.lights || [[V.a0, V.a1]]);
      for (const [p0, p1] of W.lights || [[W.a0, W.a1]]) {   // one blind to each light of a mullioned group, two neighbours meet at the mullion
        const e = W.lights ? 0.03 : 0.05, meets = (v, k) => row.some((q) => Math.abs(q[k] - v) < 0.05), b0 = Math.max(p0 - (meets(p0, 1) ? -0.004 : e), lo + 0.01), b1 = Math.min(p1 + (meets(p1, 0) ? -0.004 : e), hi - 0.01), [bx, bz] = at((b0 + b1) / 2), [cx, cz] = at(b1 - 0.03);
        put('blindBox', bx, top, bz, rot, null, [1, 1, b1 - b0]);
        put('blindFabric', bx, top - 0.09, bz, rot, col, [1, drop, b1 - b0 - 0.02]);
        put('blindBar', bx, top - 0.09 - drop, bz, rot, null, [1, 1, b1 - b0 - 0.02]);
        put('blindChain', cx, top - 0.09, cz, rot, null, [1, Math.max(0.3, Math.min(1.5, top - r.y - 1.0)), 1]);
      }
    }
    if (!noRad.has(r.type) && !CLASS_PLAN[r.code] && !SPECIAL_ROOMS[r.level + r.code] && r.code !== 'ER.021' && W.kind !== 'clerestory' && W.sill - r.y >= 0.6 && len >= 0.6) underWindow(r, W, ns, at, rot);
    CUR_FY = null;
  }
}

// a radiator under a window, in the longest stretch where no cupboard stands at the wall; a worktop over it makes it lower
function underWindow(r, W, ns, at, rot) {
  const len = W.a1 - W.a0, mid = (W.a0 + W.a1) / 2, k = ns ? 0 : 1, wall = at(mid)[1 - k], near = [];
  for (const it of PROP.items) {
    if (it.g < 0 || Math.abs(it.y - r.y) > 2 || Math.hypot(it.x - at(mid)[0], it.z - at(mid)[1]) > len + 3 || !(SOLID.has(it.name) || it.name === 'unitBox')) continue;
    const o = obbOf(it), ext = (j) => o.h[0] * Math.abs(o.u[0][j]) + o.h[1] * Math.abs(o.u[1][j]);
    if (Math.abs(o.c[1 - k] - wall) - ext(1 - k) < 0.12 && o.y1 > r.y + 0.16 && o.y0 < r.y + 0.76) near.push([o.c[k] - ext(k), o.c[k] + ext(k), o.y0 - r.y]);
  }
  const runs = minusTaken([[W.a0, W.a1]], near.filter((n) => n[2] < 0.55), 0.6, 0.03).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); if (!runs.length) return;
  const [q0, q1] = runs[0], L = Math.min(2.0, len * 0.85, q1 - q0), a = clamp(mid, q0 + L / 2, q1 - L / 2), [x, z] = at(a);
  const top = Math.min(0.77, ...near.filter((n) => n[2] >= 0.55 && n[0] < a + L / 2 && n[1] > a - L / 2).map((n) => n[2] - 0.02));
  put('radiator', x, r.y, z, rot, null, [1, top / 0.77, L]);
}

// ---- fire safety, drinking water, hygiene ----
function doorInfo(door) { // which side of a door is which room, and the facing angles
  const c = door.center, n = door.nrm, y = door.d.base;
  const ra = roomAt(c.x + n.x * 0.8, c.z + n.z * 0.8, y + 0.2), rb = roomAt(c.x - n.x * 0.8, c.z - n.z * 0.8, y + 0.2);
  return { ra, rb, y, c, n, u: door.u, w: door.w + 0.1 };
}
// how far the wall face of `room` lies from a door's centre line, measured along f (pointing into that room); the
// door centre sits mid-wall, and external and old stone walls are up to 0.8 m thick
function faceDist(room, c, fx, fz) {
  if (!room || !room.rect) return 0.1;
  const [x0, x1, z0, z1] = room.rect;
  let d = 0.1;
  if (Math.abs(fx) > 0.7) d = ((fx > 0 ? x0 : x1) - c.x) * Math.sign(fx);
  else if (Math.abs(fz) > 0.7) d = ((fz > 0 ? z0 : z1) - c.z) * Math.sign(fz);
  return clamp(d, 0, 1.0);
}
// a spot at hand height on a glazed panel or side panel of an inner wall: nothing is screwed onto those
const onPanel = ([x, z], y) => BLD.levels.some((L) => L.windows.some((W) => {
  if (W.kind !== 'view' || y + 1.4 < W.sill || y + 0.3 > W.head) return false;
  const [a, c] = W.dir === 'N' ? [x, z] : [z, x];
  return a > W.a0 - 0.12 && a < W.a1 + 0.12 && c > W.plane - W.depth - 0.1 && c < W.plane + 0.1;
}));
function safetyPass() {
  const usedExt = new Set();
  for (const door of SCHOOL.doors) {
    if (door.lift) continue;
    const I = doorInfo(door);
    const toStair = (I.ra && I.ra.type === 'stair') || (I.rb && I.rb.type === 'stair');
    if (!door.ext && !toStair) continue;
    // the side we fit things on: inside for external doors, the corridor side for stair doors
    let s = 1;
    if (door.ext) s = I.ra ? 1 : -1;
    else s = I.ra && I.ra.type !== 'stair' ? 1 : -1;
    const inRoom = s > 0 ? I.ra : I.rb;
    if (!inRoom) continue;
    const fx = I.n.x * s, fz = I.n.z * s, rot = rotFacing(fx, fz);
    const d0 = Math.max(faceDist(inRoom, I.c, fx, fz), I.ra === I.rb && door.d.box ? (door.d.ax === 'x' ? door.d.box[3] - door.d.box[2] : door.d.box[1] - door.d.box[0]) / 2 : 0); // a door in a screen inside a room
    CUR_FY = inRoom.y;
    // illuminated exit sign above the door, on the room-side face of the wall
    const lv = BLD.levels.find((q) => q.id === door.L), clg = retainedCeiling(lv, I.c.x + fx * (d0 + 0.3), I.c.z + fz * (d0 + 0.3)), over = door.d.top && existingAt(door.L, I.c.x, I.c.z) && clg > door.d.top + 0.34;
    const de = door.d.top && !over ? 0.07 : d0;   // under a light carried on over the door the sign sits on the transom, or on the wall above where there is room
    const ex = I.c.x + fx * (de + 0.02), ez = I.c.z + fz * (de + 0.02), ey = Math.min(clg - 0.1, over ? door.d.top + 0.2 : door.d.top && !door.ext && clg - door.d.top < 0.4 ? clg : door.d.head + (door.d.top ? 0.1 : 0.2));     // never above the ceiling
    put('exitBox', ex, ey, ez, rot);
    signQuad(exitCell('none'), ex + fx * 0.031, ey, ez + fz * 0.031, rot, 0.335, 0.125, 'lit');
    // manual call point beside the door, extinguishers further along the wall
    const side = (k) => [I.c.x + I.u.x * k + fx * (d0 + 0.02), I.c.z + I.u.z * k + fz * (d0 + 0.02)];
    const inside = ([px, pz]) => !inRoom.rect || (px > inRoom.rect[0] + 0.05 && px < inRoom.rect[1] - 0.05 && pz > inRoom.rect[2] - 0.05 && pz < inRoom.rect[3] + 0.05 && (Math.abs(fx) > 0.7 ? pz > inRoom.rect[2] + 0.05 && pz < inRoom.rect[3] - 0.05 : px > inRoom.rect[0] + 0.05 && px < inRoom.rect[1] - 0.05));
    // beside the doors with a window next to them these stand on the first solid piece of wall
    const solid = ([px, pz], half) => !overWindow(px, pz, I.u, half, I.y + 1.75), steps = door.d.look || door.d.top ? [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3, 3.3, 3.6] : [0];
    const kSide = [1, -1].find((k) => inside(side(k * (I.w / 2 + 0.3))) && !onPanel(side(k * (I.w / 2 + 0.3)), I.y)) ?? 0;
    const sd = door.d.side || [0, 0], clear = (a) => Math.abs(a) > I.w / 2 + sd[a * (I.u.x + I.u.z) < 0 ? 0 : 1] + 0.05; // not in front of a side light of the door
    if (kSide) { const at = (d) => [kSide, -kSide].map((k) => k * (I.w / 2 + d)).filter(clear).map(side), cp = steps.flatMap((t) => at(0.3 + t)).find((p) => inside(p) && solid(p, 0.09)) || at(0.14).find((p) => inside(p) && solid(p, 0.07)) || side(kSide * (I.w / 2 + 0.3)); put('callPoint', cp[0], I.y + 1.4, cp[1], rot); }
    const key = Math.round(I.c.x) + '|' + Math.round(I.c.z) + '|' + inRoom.level;
    if (!usedExt.has(key) && (toStair || door.d.kind === 'ext2' || door.d.kind === 'double')) {
      usedExt.add(key);
      const clear = ([px, pz]) => [-0.4, -0.27, -0.13, 0, 0.13, 0.27, 0.4].every((t) => [0.08, 0.25, 0.42].every((d) => !wallAt(px + I.u.x * t + fx * d, pz + I.u.z * t + fz * d, I.y))) && !solidNear(px + fx * 0.24, pz + fz * 0.24, I.y);
      const ke = steps.flatMap((t) => [-(kSide || 1), kSide || 1].map((k) => side(k * (I.w / 2 + 0.75 + t)))).find((p) => inside(p) && clear(p) && solid(p, 0.2) && !onPanel(p, I.y) && !SCHOOL.doors.some((q) => q !== door && q.L === door.L && Math.hypot(q.center.x - p[0], q.center.z - p[1]) < q.w / 2 + 0.25)); // not in front of the next door either
      const [px, pz] = ke || [NaN, NaN];
      if (ke && !wallAt(px + fx * 0.3, pz + fz * 0.3, I.y)) { // on the floor the door opens onto (stair rooms span two levels)
        put('extinguishers', px, I.y, pz, rot);
        signQuad(safetyCell('extinguisher'), px + fx * 0.012, I.y + 1.75, pz + fz * 0.012, rot, 0.2, 0.24);
      }
    }
    CUR_FY = null;
  }
  // drinking-water points with bottle filling, spread around the school, the PE foyer and changing rooms (SDG 02-03 9.7 g, 10.6 b)
  for (const code of ['R.035h', 'ER.022', 'R.001']) { // those of the corridors: 54-corridors.js
    const r = SCHOOL.rooms.find((q) => q.code === code && q.rect); if (!r) continue;
    CUR_FY = r.y;
    for (const s of ['z0', 'z1', 'x0', 'x1']) {
      const run = runsFree(r, s, { top: 1.6, min: 0.7, margin: 0.4 })[0];
      if (!run) continue;
      const a = run[0] + 0.35;
      atWall(r, s, a, 'fountain', r.y);
      wallSign(r, s, a, r.y + 1.62, safetyCell('water'), 0.16, 0.19);
      claim(r, s, a - 0.35, a + 0.35);
      break;
    }
    CUR_FY = null;
  }
  // hand sanitiser stations at the entrances
  for (const [code, x, z] of [['R.037', 40.7, -13.7], ['ER.014', 38.5, -3.6], ['ER.002b', 75.5, 3.9], ['R.035p', 9.8, -45.4]]) {
    const r = SCHOOL.rooms.find((q) => q.code === code && q.rect); if (!r) continue;
    // on the nearest wall, facing into the room
    const [x0, x1, z0, z1] = r.rect, dd = [[x - x0, 'x0'], [x1 - x, 'x1'], [z - z0, 'z0'], [z1 - z, 'z1']].sort((p, q) => p[0] - q[0]);
    const S = side(r, dd[0][1]), a = S.alongX ? x : z, [sx, sz] = S.at(a, 0.2); // a floor stand, clear of the wall
    CUR_FY = r.y; put('sanitiser', sx, r.y, sz, S.rot); CUR_FY = null;
  }
  // refuge area of the special-needs wing: sign and emergency voice communication outstation (the others: 54-corridors.js)
  for (const code of ['ER.107']) {
    const r = SCHOOL.rooms.find((q) => q.code === code && q.rect && q.y > 1); if (!r) continue;
    CUR_FY = r.y;
    for (const s of ['x0', 'x1', 'z0', 'z1']) {
      const run = runsFree(r, s, { top: 2.2, min: 0.5, margin: 0.3 })[0]; if (!run) continue;
      const a = run[1] - 0.3;
      atWall(r, s, a, 'evc', r.y + 1.3);
      wallSign(r, s, a, r.y + 1.85, safetyCell('refuge'), 0.2, 0.24);
      claim(r, s, a - 0.3, a + 0.3);
      break;
    }
    CUR_FY = null;
  }
  // AED and first aid sign at the PE hall lobby too
  { const r = SCHOOL.rooms.find((q) => q.code === 'R.035h' && q.rect); if (r) { CUR_FY = r.y; const run = runsFree(r, 'x1', { top: 2.0, min: 0.5 })[0] || runsFree(r, 'z0', { top: 2.0, min: 0.5 })[0]; if (run) { const s = runsFree(r, 'x1', { top: 2.0, min: 0.5 })[0] ? 'x1' : 'z0'; atWall(r, s, run[0] + 0.3, 'aed', r.y + 1.0); wallSign(r, s, run[0] + 0.3, r.y + 1.75, safetyCell('aed'), 0.2, 0.24); claim(r, s, run[0], run[0] + 0.6); } CUR_FY = null; } }
}

// ---- door plates in Irish and English on the corridor side, floor signs and directories ----
function doorSignsPass() {
  const done = new Set();
  for (const door of SCHOOL.doors) {
    if (door.ext || door.lift || !door.d.rooms) continue;
    const I = doorInfo(door);
    if (!I.ra || !I.rb) continue;
    const aCirc = CIRC.has(I.ra.type), bCirc = CIRC.has(I.rb.type);
    if (aCirc === bCirc) continue;
    const room = aCirc ? I.rb : I.ra, circ = aCirc ? I.ra : I.rb;
    if (room.type === 'stair' || room.type === 'void') continue;
    const [b0, b1, c0, c1] = circ.rect && door.d.box ? (door.d.ax === 'x' ? [door.d.box[2], door.d.box[3], circ.rect[2], circ.rect[3]] : [door.d.box[0], door.d.box[1], circ.rect[0], circ.rect[1]]) : [0, 0, 0, 0];
    if (Math.min(Math.abs(b0 - c1), Math.abs(b1 - c0)) > 0.06) continue; // a cupboard door behind the wall of this corridor, not a door of it
    const key = room.level + room.code;
    if (done.has(key)) continue;
    const nm = gaName(room); if (!nm) continue;
    done.add(key);
    const s = aCirc ? 1 : -1, fx = I.n.x * s, fz = I.n.z * s, rot = rotFacing(fx, fz);
    const d0 = faceDist(circ, I.c, fx, fz);
    // beside the door on the handle side, clear of the frame; not in front of a glazed panel next to it and not behind lockers
    const taken = CLAIMS.get(roomKey(circ) + '|' + (Math.abs(fz) > 0.7 ? (fz > 0 ? 'z0' : 'z1') : fx > 0 ? 'x0' : 'x1')) || [];
    const plate = (px, pz, y = I.y + 1.5) => { CUR_FY = circ.y; signQuad(plateCell(nm[0], nm[1], room.code, room.type === 'wc' ? 'wc' : 'room'), px, y, pz, rot, 0.2, 0.15); CUR_FY = null; };
    let hung = false;
    for (const k of [1, -1, 0.88, -0.88, 1.45, -1.45, 1.75, -1.75, 2.05, -2.05]) {
      const off = Math.sign(k) * (I.w / 2 - 0.78 + Math.abs(k));
      const px = I.c.x + I.u.x * off + fx * d0, pz = I.c.z + I.u.z * off + fz * d0;
      if (!wallAt(px - fx * 0.08, pz - fz * 0.08, circ.y) || overWindow(px, pz, I.u, 0.11, I.y + 1.5) || taken.some(([p, q]) => (I.u.x ? px : pz) + 0.1 > p && (I.u.x ? px : pz) - 0.1 < q)) continue;
      // the whole plate on the wall, not round a corner and not behind a corridor door that stands open
      if ([-1, 1].map((q) => q * (Math.abs(k) < 1 ? 0.07 : 0.1)).some((e) => !wallAt(px + I.u.x * e - fx * 0.08, pz + I.u.z * e - fz * 0.08, circ.y) || wallAt(px + I.u.x * e + fx * 0.07, pz + I.u.z * e + fz * 0.07, circ.y)) || behindSet(door.L, px, pz, I.u)) continue;
      if (Math.abs(k) > 1 && !(circ.rect && (I.u.x ? px > circ.rect[0] + 0.12 && px < circ.rect[1] - 0.12 : pz > circ.rect[2] + 0.12 && pz < circ.rect[3] - 0.12))) continue;
      plate(px + fx * 0.012, pz + fz * 0.012); hung = true;
      break;
    }
    // no free wall at all: on the timber of the fixed panel, beside its glass
    const W = !hung && LEVEL_BY_ID[door.L].windows.find((w) => w.leaf && w.a1 - w.a0 > 0.9 && (w.dir === 'N') === (door.d.ax === 'x') && Math.abs((w.dir === 'N' ? I.c.z : I.c.x) - w.plane) < 0.5 && Math.abs((w.a0 + w.a1) / 2 - (w.dir === 'N' ? I.c.x : I.c.z)) < 1.3);
    if (W) { const a = W.a0 + 0.225, t = 0.025; plate(I.u.x ? a : I.c.x + fx * t, I.u.x ? I.c.z + fz * t : a); }
    else if (!hung) plate(I.c.x + fx * (d0 + 0.012), I.c.z + fz * (d0 + 0.012), door.d.head + 0.17); // doors in a corner: over the door
  }
  // pupils' toilets have an open entrance without a door: their sign hangs on the wall beside it
  for (const L of BLD.levels) for (const d of L.doors) {
    if (d.kind !== 'open' || !d.rooms) continue;
    const two = d.rooms.map((c) => ROOM_BY.get(L.id + '|' + c)), room = two.find((q) => q && q.type === 'wc'), circ = two.find((q) => q && CIRC.has(q.type));
    const nm = room && circ && !done.has(room.level + room.code) && gaName(room); if (!nm) continue;
    const X = d.ax === 'x', [a0, a1, c0, c1] = X ? d.box : [d.box[2], d.box[3], d.box[0], d.box[1]];
    const s = (X ? circ.rect[2] + circ.rect[3] : circ.rect[0] + circ.rect[1]) > c0 + c1 ? 1 : -1, face = s > 0 ? c1 : c0, at = (a, n) => (X ? [a, face + s * n] : [face + s * n, a]);
    const a = [a0 - 0.2, a1 + 0.2].find((q) => [-0.12, 0.12].every((e) => wallAt(...at(q + e, -0.06), circ.y))); if (a === undefined) continue;
    const [x, z] = at(a, 0.012); done.add(room.level + room.code);
    CUR_FY = circ.y; signQuad(plateCell(nm[0], nm[1], room.code, 'wc'), x, circ.y + 1.5, z, X ? rotFacing(0, s) : rotFacing(s, 0), 0.2, 0.15); CUR_FY = null;
  }
  // floor numbers at every stair and lift lobby
  for (const r of SCHOOL.rooms) {
    if (!r.rect || CORRIDORS[roomKey(r)] || !(/Stair lobby|Lift lobby|Landing/i.test(r.name) || (r.name === 'Lobby' && SCHOOL.doors.some((d) => d.L === r.level && (d.d.rooms || []).includes(r.code) && d.d.rooms.some((c) => ['stair', 'lift'].includes((ROOM_BY.get(r.level + '|' + c) || {}).type)))))) continue;
    const lv = r.y < -0.5 ? 3 : r.y < 1.6 ? 0 : r.y < 6.2 ? 1 : 2;
    CUR_FY = r.y;
    for (const s of ['x0', 'x1', 'z0', 'z1']) { const run = runsFree(r, s, { top: 2.2, min: 0.7, margin: 0.25 })[0]; if (!run) continue; wallSign(r, s, (run[0] + run[1]) / 2, r.y + 1.75, floorCell(lv), 0.42, 0.158); claim(r, s, (run[0] + run[1]) / 2 - 0.25, (run[0] + run[1]) / 2 + 0.25); break; }
    CUR_FY = null;
  }
  // directories at the entrance and on the main landings
  const dirs = [
    ['R.037', 'entrance', [['0', 'Fáiltiú · Oifig', 'Reception · Office'], ['0', 'Bialann · Halla', 'Dining · Hall'], ['1', 'Saotharlanna · Ealaín', 'Labs · Art'], ['2', 'Leabharlann', 'Library']]],
    ['R.130e', 'first', [['1', 'Saotharlanna Eolaíochta', 'Science Labs'], ['1', 'Ealaín · Eacnamaíocht Bhaile', 'Art · Home Economics'], ['2', 'Leabharlann · Machnamh', 'Library · Meditation']]],
    ['R.204l', 'second', [['2', 'Leabharlann', 'Library'], ['2', 'Seomra Machnaimh', 'Meditation Room'], ['2', 'Seomraí Ranga', 'Classrooms']]],
  ];
  for (const [code, id, lines] of dirs) {
    const r = SCHOOL.rooms.find((q) => q.code === code && q.rect); if (!r) continue;
    CUR_FY = r.y;
    for (const s of ['x0', 'x1', 'z0', 'z1']) { const run = runsFree(r, s, { top: 2.3, min: 0.9, margin: 0.2 })[0]; if (!run) continue; const a = (run[0] + run[1]) / 2; wallSign(r, s, a, r.y + 1.65, wayCell(id, lines), 0.6, (40 + lines.length * 34) / 500); claim(r, s, a - 0.35, a + 0.35); break; }
    CUR_FY = null;
  }
}

// ---- corridors: notice boards, display, benches, emergency lighting, sounders ----
function corridorExtras(R) {
  for (const r of SCHOOL.rooms) {
    if (!r.rect || (r.type !== 'corridor' && r.type !== 'atrium') || CORRIDORS[roomKey(r)]) continue; // the kept buildings and the atrium
    const F = roomFrame(r);
    if (F.L < 6) continue;
    CUR_FY = r.y;
    const sides = F.alongX ? ['z0', 'z1'] : ['x0', 'x1'];
    for (const s of sides) {
      // notice boards with posters every few metres
      const boards = slots(runsFree(r, s, { top: 2.2, min: 1.4, margin: 0.3 }), 1.25, 3.2, Math.max(1, Math.floor(F.L / 9)));
      for (const a of boards) { noticeBoard(r, s, a, ['#2c5e8a', '#8a2c3b', '#2e6b4f', '#6a5a8c'][Math.floor(R() * 4)], [Math.floor(R() * 16), Math.floor(R() * 16)]); claim(r, s, a - 0.65, a + 0.65); }
      // emergency lighting and alarm sounders high on the wall
      for (let a = side(r, s).a0 + 3; a < side(r, s).a1 - 2; a += 9) { const [x, z] = side(r, s).at(a, 0); if (sideIsWall(r, side(r, s), a)) { put('emLight', x, Math.min(r.y + 2.45, ceilOf(r) - 0.06), z, side(r, s).rot); if (((a * 7) | 0) % 2) put('sounder', x, Math.min(r.y + 2.3, ceilOf(r) - 0.16), z, side(r, s).rot); } }
    }
    CUR_FY = null;
  }
}

// ---- ceilings: smoke detectors, PA speakers, Wi-Fi (SDG 02-03 6.2: Wi-Fi throughout), CCTV in circulation ----
function ceilingPass() {
  const skip = new Set(['void', 'lift', 'hall']);
  // ceiling pieces per room: a device only goes where a ceiling at that height is actually built (not over a stair void)
  const CPC = new Map();
  for (const L of BLD.levels) for (const c of L.ceils || []) { const k = L.id + '|' + c.room; if (!CPC.has(k)) CPC.set(k, []); CPC.get(k).push(c); }
  const taken = LIGHTS.map((l) => [l[0], l[2], l[1], l[3] / 2, l[4] / 2]);
  // the free place nearest to (x, z) on the ceiling of a room: the middle of a tile of the 600 mm grid where there is one, clear of the lights
  // and of what already hangs there (h: half the size of the device)
  const spot = (key, x, z, cy, h = 0.12) => {
    let best = null, bd = 1.7;
    for (const c of CPC.get(key) || []) {
      if (Math.abs(c.y - cy) > 0.05 || !c.rect) continue;
      const [x0, x1, z0, z1] = c.rect, grid = finishOf(c.type)[2] === 'c:tile', [gx, gz] = ceilGrid(c);
      for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) {
        const px = grid ? onTile(x + i * TILE_C, gx) : x + i * 0.4, pz = grid ? onTile(z + k * TILE_C, gz) : z + k * 0.4, d = Math.hypot(px - x, pz - z);
        if (d >= bd || px < x0 + h + 0.05 || px > x1 - h - 0.05 || pz < z0 + h + 0.05 || pz > z1 - h - 0.05) continue;
        if (taken.some((t) => Math.abs(t[2] - ceilAt(c, pz)) < 0.3 && Math.abs(t[0] - px) < t[3] + h && Math.abs(t[1] - pz) < t[4] + h)) continue;
        bd = d; best = [px, pz, ceilAt(c, pz)];
      }
    }
    if (best) taken.push([...best, h, h]);
    return best;
  };
  for (const r of SCHOOL.rooms) {
    if (!r.rect || skip.has(r.type)) continue;
    const key = roomKey(r);
    if (!CEIL.has(key)) continue;
    const cy = CEIL.get(key), F = roomFrame(r);
    CUR_FY = r.y;
    const circ = r.type === 'corridor' || r.type === 'atrium' || r.type === 'lobby';
    const step = circ ? 7.5 : 6.5;
    const n = Math.max(1, Math.round(F.L / step));
    for (let k = 0; k < n; k++) {
      const a = -F.L / 2 + (k + 0.5) * (F.L / n);
      const hang = (name, a, b, h) => { const [x, z] = F.toW(a, b), q = spot(key, x, z, cy, h); if (q && !(name !== 'smoke' && wallAt(q[0], q[1], r.y))) put(name, q[0], q[2], q[1], 0); };
      hang('smoke', a, 0, 0.06);
      if ((circ && k % 2 === 1) || (!circ && k === 0 && r.area > 20 && r.type !== 'stair')) hang('speaker', a + 1.2, F.W / 4, 0.15);
      if ((circ && k % 2 === 0) || (!circ && k === n - 1 && r.area > 25 && r.type !== 'stair')) hang('wifi', a - 1.0, -F.W / 4, 0.12);
    }
    if (circ && F.L > 12) for (const e of [-1, 1]) { const [x, z] = F.toW(e * (F.L / 2 - 0.6), F.W / 2 - 0.35), q = spot(key, x, z, cy, 0.08); if (q) put('cctvDome', q[0], cy, q[1], 0); }
    CUR_FY = null;
  }
}

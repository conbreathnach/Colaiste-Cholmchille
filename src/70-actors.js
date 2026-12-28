// ---------------------------------------------------------------------------
// Paths and vehicles (instanced, animated)
// ---------------------------------------------------------------------------
function walkY(x, z) {
  let y = groundHeight(x, z);
  if (PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p))) y = LEVELS.flat ? Math.max(y, Y_PAVE) : y + Y_PAVE;
  else if (x < -0.4 && x > -9.2 && inPoly(x, z, EAST_YARD)) y += LEVEL_OFF.c;
  else y += groundLift(x, z);
  return y;
}
class Path {
  constructor(pts, loop = false) {
    this.pts = loop ? [...pts, pts[0]] : pts; this.loop = loop;
    this.cum = [0];
    for (let i = 1; i < this.pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(this.pts[i][0] - this.pts[i - 1][0], this.pts[i][1] - this.pts[i - 1][1]));
    this.length = this.cum[this.cum.length - 1];
  }
  at(s, out) {
    s = clamp(s, 0, this.length);
    let i = 1, e = this.cum.length - 1; while (i < e) { const m = (i + e) >> 1; if (this.cum[m] < s) i = m + 1; else e = m; }
    const a = this.pts[i - 1], b = this.pts[i]; const seg = this.cum[i] - this.cum[i - 1] || 1;
    const t = (s - this.cum[i - 1]) / seg;
    out.x = a[0] + (b[0] - a[0]) * t; out.z = a[1] + (b[1] - a[1]) * t;
    out.dx = (b[0] - a[0]) / seg; out.dz = (b[1] - a[1]) / seg;
    return out;
  }
}
const arcPts = (cx, cz, r, a0, a1, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; };

// (the people are in 68-people.js, 69-poses.js and 71-crowd.js)
const _pt = { x: 0, z: 0, dx: 0, dz: 0 };

// ---- vehicles: where they stand and how they move (their shapes are in 69-vehicles.js) ----
const VEH = [];
const LANE_W = 22.6, LANE_E = 26.2, ROUTE_END = 1500;    // vehicles run this far along the R336 (distance along the road, the same as x on the straight)
let SCHOOL_ROUTE = null, BUS_STOP_S = 0, GIVE_WAY_S = 0, SETDOWN_S = [];
function buildRoutes() {
  // in by the outer leg of the east half roundabout, round its island, along the lane, round the west island and out
  const eh = LANE_ENDS.eHead.c, X = 122; // the way out is a bend of 8 m on to the R336
  const way = new Path([[-ROUTE_END, LANE_W], [-60, LANE_W], [-36, LANE_W], [-29.5, 22.6], [-25.6, 22.1], [-22.2, 20.3], [-19.9, 17.6], [-19.1, 15.2],
    ...arcPts(eh[0], eh[1], 9.15, 180, 325, 16), [2.2, 13.2], [6, 15.1], [60, 15.1], [84, 15.1],
    [88, 15.05], [91, 14.6], [93.6, 13.4], [95.7, 11.5], [97.4, 9.3], [99.6, 7.4], [102.3, 6.3], [105, 6], [107.8, 6.5], [110.3, 7.9], [112.3, 10.1], [113.5, 12.5], ...arcPts(X, LANE_W - 8, 8, 180, 90, 12), [X + 8, LANE_W], [ROUTE_END, LANE_W]]);
  // a line a vehicle can steer: near the school a point every half metre, each the mean of the four metres round it, twice over
  const from = ROUTE_END - 62, to = way.length - ROUTE_END + X + 12; let pts = []; for (let d = from; d <= to; d += 0.5) { way.at(d, _pt); pts.push([_pt.x, _pt.z]); }
  for (let k = 0; k < 2; k++) pts = pts.map((q, i) => { const w = Math.min(4, i, pts.length - 1 - i); let x = 0, z = 0; for (let e = -w; e <= w; e++) { x += pts[i + e][0]; z += pts[i + e][1]; } return [x / (2 * w + 1), z / (2 * w + 1)]; });
  SCHOOL_ROUTE = new Path([[-ROUTE_END, LANE_W], ...pts, [ROUTE_END, LANE_W]]);
  const sAtX = (x) => { // distance along route where it passes x inside the lane
    let best = 0, bd = 1e9; for (let s = 520; s < SCHOOL_ROUTE.length - 400; s += 0.5) { SCHOOL_ROUTE.at(s, _pt); if (Math.abs(_pt.z - 15.1) < 1 && Math.abs(_pt.x - x) < bd) { bd = Math.abs(_pt.x - x); best = s; } } return best;
  };
  BUS_STOP_S = sAtX(62.5);
  SETDOWN_S = [sAtX(13.2), sAtX(36.4)];
  for (GIVE_WAY_S = BUS_STOP_S; GIVE_WAY_S < SCHOOL_ROUTE.length; GIVE_WAY_S += 0.25) { SCHOOL_ROUTE.at(GIVE_WAY_S, _pt); if (_pt.x > 110 && _pt.z > 19.6) break; }
}
function addVehicle(o) {
  const v = Object.assign({ x: 0, z: 0, h: 0, speed: 0, vmax: 14, s: 0, wait: 0 }, o); // makeVehicles() adds its length, colour and place
  VEH.push(v); return v;
}
const _v = { x: 0, z: 0, dx: 0, dz: 0 }, inBay = (v) => v.wait > 0 && !v.isBus && v.pullS != null;
function vehicleAhead(v) {
  // bumper-to-bumper gap to the nearest vehicle ahead in the same lane / route
  let best = 1e9;
  const onR336 = v.kind === 'road' || Math.abs(v.z - LANE_W) < 1.0;
  for (const o of VEH) {
    if (o === v || o.parked || o.hidden) continue;
    let d = 1e9;
    if (v.kind === 'route' && o.kind === 'route' && !(inBay(o) && v.stopAt !== o.pullS)) d = o.s - v.s; // past a car that stands in its set-down space
    if (onR336 && (o.kind === 'road' ? Math.abs(o.z - v.z) < 1.2 : v.z < 24.4 && Math.abs(o.z - LANE_W) < 1 + o.len * 0.35)) { // the tail of one that turns off is still in the way
      const dir = v.kind === 'road' ? v.dir : 1;
      const dx = (o.x - v.x) * dir; if (dx > 0) d = Math.min(d, dx);
    }
    if (d > 0 && d < 1e8) { d -= (o.len + v.len) / 2; if (d < best) best = d; }
  }
  return best;
}
function roadBusy() { // traffic on the main road that would reach the end of the lane too soon to pull out in front of it
  SCHOOL_ROUTE.at(GIVE_WAY_S, _pt); const x = _pt.x; return VEH.some((o) => o.kind === 'road' && o.dir > 0 && o.x > x - 24 - o.speed * 3.6 && o.x < x + 9);
}
function visitorAhead(v) { // free road between this vehicle and a visitor on foot in its way
  if (MODE !== 'walk') return 1e9;
  const e = v.m.elements, T = VT[v.type], dx = walk.x - e[12], dz = walk.z - e[14], near = T.B / 2 + 0.7; if (dx * dx + dz * dz > 3600 || Math.abs(walk.y - e[13]) > 2.5) return 1e9;
  if (v.kind === 'route') { for (let d = T.L / 2; d < 24; d += 0.8) { SCHOOL_ROUTE.at(v.s + d, _pt); if (Math.hypot(_pt.x - walk.x, laneZ(v, v.s + d, _pt.z) - walk.z) < near) return d - T.L / 2 + 0.6; } return 1e9; } // along its own line, round the bends
  const a = dx * e[0] + dz * e[2] - T.L / 2; return a > -0.2 && Math.abs(dx * e[8] + dz * e[10]) < near ? Math.max(0, a) + 1 : 1e9;
}
let BUS_STATE = { stopTimer: 0, unloaded: false, nextRun: 6 };
function updateVehicles(dt) {
  for (const v of VEH) {
    if (v.parked) continue;
    if (v.isBus && v.hidden) { BUS_STATE.nextRun -= dt; if (BUS_STATE.nextRun <= 0) { v.hidden = false; v.s = ROUTE_END - 560; v.speed = 12; BUS_STATE.unloaded = false; } else continue; }
    let target = v.vmax;
    if (v.kind === 'road') {
      const zone = v.x > -120 && v.x < 180;
      target = zone ? Math.min(v.vmax, 13.9) : v.vmax;
    } else {
      SCHOOL_ROUTE.at(v.s, _v);
      const inSite = _v.z < 21.5 && _v.x > -30 && _v.x < 125;
      if (inSite) target = 5.5;
      else if (_v.x > -90 && _v.x < 140) target = 10;
      // stops
      if (v.stopAt != null && !v.stopped) {
        const dist = v.stopAt - v.s;
        if (dist > 0 && dist < 16) target = Math.min(target, Math.max(0.6, dist * 0.45));
        if (dist <= 0.3 && dist > -1) { v.stopped = true; v.wait = v.isBus ? 13 : rr(4, 8); v.speed = 0; }
      }
      const line = GIVE_WAY_S - v.len / 2 - v.s; if (line > -0.6 && line < 16 && roadBusy()) target = Math.min(target, Math.max(0, line * 0.5)); // give way at the end of the lane
      if (v.wait > 0) {
        v.wait -= dt; target = 0;
        if (v.isBus && !BUS_STATE.unloaded && v.wait < 11) { BUS_STATE.unloaded = true; unloadBus(v); }
        if (v.wait <= 0) { if (!v.isBus && VEH.some((o) => o !== v && o.kind === 'route' && !o.hidden && o.speed > 0.5 && o.s < v.s + 3 && o.s > v.s - 16)) v.wait = 0.3; else v.stopAt = null; } // lets the others pass first
      }
    }
    const gap = Math.min(vehicleAhead(v), visitorAhead(v));
    if (gap < 45) target = Math.min(target, Math.max(0, (gap - 3.5) * 0.55));
    const acc = target > v.speed ? 3 : 7;
    v.speed += clamp(target - v.speed, -acc * dt, acc * dt);
    if (v.kind === 'road') {
      v.x += v.dir * v.speed * dt;
      if (v.x * v.dir > ROUTE_END) { v.x = -ROUTE_END * v.dir; v.speed = v.vmax; }
    } else {
      v.s += v.speed * dt;
      if (v.s >= SCHOOL_ROUTE.length) {
        if (v.isBus) { v.hidden = true; BUS_STATE.nextRun = rr(50, 80); v.stopped = false; v.stopAt = BUS_STOP_S; continue; }
        v.s = 0; v.pullS = null; v.stopped = false; v.stopAt = rnd() < 0.85 ? pick(SETDOWN_S) : null; v.speed = 12;
      }
      SCHOOL_ROUTE.at(v.s, _v);
      if (v.stopAt != null) v.pullS = v.stopAt;
      v.x = _v.x; v.z = laneZ(v, v.s, _v.z);
    }
    poseVehicle(v);
  }
  camera.updateMatrixWorld(); _fr.setFromProjectionMatrix(_fpm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  drawVehicles(VEH, camera, _fr, carGone);
  _p.copy(sun.position).sub(sun.target.position); const h = Math.hypot(_p.x, _p.z) || 1, u = CARS.shade.material.userData; // where the shadows fall
  u.sun.value.set(-_p.x / h, -_p.z / h, Math.min(3.2, h / Math.max(_p.y, 1)), 0.5 * clamp(sun.intensity / 2.2, 0, 1)); u.night.value = NIGHT;
}
const _p = V3(), _fa = { x: 0, y: 0, z: 0, h: 0, p: 0 }, _ba = { x: 0, y: 0, z: 0, h: 0, p: 0 };
const carGone = (v) => v.hidden || (BEFORE && v.kind !== 'road'); // before the works there was no lane and no car park
const laneZ = (v, s, z) => (v.isBus || v.pullS == null ? z : lerp(11.9, z, smoothstep(1.8, 12, Math.abs(s - v.pullS)))); // sideways in to a set-down space and out again
function poseVehicle(v) { // the points of the road under its two axles give its place, its heading and its slope
  const ax = VT[v.type].ax;
  for (let i = 0; i < 2; i++) {
    const o = i ? _ba : _fa; if (v.kind === 'road') { r336At(v.x + v.dir * ax[i], v.z, o); continue; }
    SCHOOL_ROUTE.at(v.s + ax[i], _v); r336At(_v.x, laneZ(v, v.s + ax[i], _v.z), o);
    if (_v.z < 18) o.y += 0.06 * (1 - smoothstep(0.3, 0.48, Math.abs(_v.x - 4.5))); // over the speed ramp
  }
  placeVehicle(v, _fa, _ba);
}
const parkY = (x, z) => (x > 95 && z < 2.15 ? terrainY(x, z) + 0.044 : siteLevel(x, z) + Y_ROAD); // the car park is laid on the drawn ground
function parkVehicle(v) { // on its four wheels, whichever way the ground leans
  const T = VT[v.type], c = Math.cos(v.h), n = -Math.sin(v.h), t = (T.B - T.tw) / 2, at = (a) => { const x = v.x + c * a, z = v.z + n * a, l = parkY(x + n * t, z - c * t), r = parkY(x - n * t, z + c * t); return { x, y: (l + r) / 2, z, roll: (r - l) / (2 * t) }; }, A = at(T.ax[0]), B = at(T.ax[1]);
  const m = Math.abs(A.roll - B.roll) * t / 2; A.y -= m; B.y -= m; placeVehicle(v, A, B, (A.roll + B.roll) / 2); return m; // on twisted ground a tyre rather sinks in a little than floats
}
const inCar = (v, x, z) => { const e = v.m.elements, T = VT[v.type], dx = x - e[12], dz = z - e[14]; return Math.abs(dx * e[0] + dz * e[2]) < T.L / 2 + 0.22 && Math.abs(dx * e[8] + dz * e[10]) < T.B / 2 + 0.22; };
let TRAFFIC_ON = true, PEOPLE_ON = true;
const STREET_PEOPLE = [];
function buildTraffic() {
  const R = rnd, nThrough = LOW_POWER ? 14 : 26, nRoute = LOW_POWER ? 5 : 8; let k = 0, q = 0;
  buildRoutes();
  const kind = () => KIND_MIX[k++ % KIND_MIX.length], add = (type, o) => { addVehicle(Object.assign({ type, paint: type === 'van' ? ['white', 'silver', 'white', 'grey'][q % 4] : PAINT_MIX[q % PAINT_MIX.length] }, o)); q++; };
  for (let i = 0; i < nThrough; i++) {
    const dir = i % 2 ? 1 : -1;
    add(R() < 0.15 ? 'van' : kind(), { kind: 'road', dir, z: dir > 0 ? LANE_W : LANE_E, x: -ROUTE_END + 40 + (i * (ROUTE_END * 2 - 80)) / nThrough + rr(-30, 30), vmax: rr(15, 22), speed: 14 });
  }
  for (let i = 0; i < nRoute; i++) add(kind(), { kind: 'route', s: 130 + i * (ROUTE_END * 2 / nRoute), vmax: 16, speed: 10, stopAt: pick(SETDOWN_S) });
  addVehicle({ type: 'coach', paint: 'white', kind: 'route', isBus: true, s: ROUTE_END - 560, vmax: 13, speed: 12, stopAt: BUS_STOP_S, hidden: false });
  const park = (type, x, z, h, o) => add(type, Object.assign({ parked: true, x, z, h }, o));
  for (const b of CAR_PARK_BAYS) { // nose in, every third one backed in; never quite in the middle. One of the two accessible bays is taken, by a car with a badge
    const mine = b.acc && b.z < -7; if (b.acc ? !mine : R() >= 0.72) continue;
    const type = mine ? 'hatch' : kind(), h = b.rot + Math.PI / 2, a = (2.35 - VT[type].L / 2) * rr(-0.9, 0.9), l = rr(-0.13, 0.13), c = Math.cos(h), n = -Math.sin(h);
    park(type, b.x + c * a - n * l, b.z + n * a + c * l, h + (mine || R() < 0.34 ? Math.PI : 0) + rr(-0.014, 0.014), { badge: mine }); // the badge faces the footpath
  }
  park('suv', 24.6, 11.85, 0.008, { paint: 'blue' }); park('van', 53.8, 11.86, 0, { paint: 'white' }); park('hatch', 59.6, 11.9, 0, { paint: 'silver', plate: 5, lead: true }); // in set-down spaces no moving car uses; the last one is charging
  const g = makeVehicles(VEH);
  for (const v of VEH) if (v.parked) v.hidden = parkVehicle(v) > 0.018; else poseVehicle(v); // a bay on twisted ground stays empty
  WALK_BLOCK.push((x, z) => TRAFFIC_ON && VEH.some((v) => !carGone(v) && inCar(v, x, z) && !(MODE === 'walk' && inCar(v, walk.x, walk.z)))); // a visitor cannot walk into a car, but always out of one
  G.actors.add(g);
}

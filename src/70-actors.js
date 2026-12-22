// ---------------------------------------------------------------------------
// Paths and vehicles (instanced, animated)
// ---------------------------------------------------------------------------
function walkY(x, z) {
  let y = groundHeight(x, z);
  if (PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p))) y = Math.max(y, Y_PAVE);
  else if (z < -46 && z > -52.5 && x > -3 && x < 99.5) y += 0.05;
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
    let i = 1; while (i < this.cum.length - 1 && this.cum[i] < s) i++;
    const a = this.pts[i - 1], b = this.pts[i]; const seg = this.cum[i] - this.cum[i - 1] || 1;
    const t = (s - this.cum[i - 1]) / seg;
    out.x = a[0] + (b[0] - a[0]) * t; out.z = a[1] + (b[1] - a[1]) * t;
    out.dx = (b[0] - a[0]) / seg; out.dz = (b[1] - a[1]) / seg;
    return out;
  }
}
const arcPts = (cx, cz, r, a0, a1, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const a = ((a0 + (a1 - a0) * (i / n)) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; };

// (the people are in 68-people.js, 69-poses.js and 71-crowd.js)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _r = { x: 0, y: 0, z: 0, h: 0, p: 0 }, _q2 = new THREE.Quaternion(), ZAX = V3(0, 0, 1);
const _pt = { x: 0, z: 0, dx: 0, dz: 0 };

// ---- vehicles --------------------------------------------------------------
const VEH = [];
let CARM = null, CARL = null, BUS = null;
const CAR_COLS = ['#c9ccd1', '#f2f2ef', '#1d1f22', '#55595f', '#8a1f22', '#23406e', '#2f4f3b', '#9aa0a6', '#6d1d27', '#d8d4c8', '#33485e'];
function carGeometry() {
  const parts = [];
  const add = (g, c) => { const n = g.attributes.position.count; const col = new Float32Array(n * 3); const cc = new THREE.Color(c); for (let i = 0; i < n; i++) { col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g); };
  add(new THREE.BoxGeometry(4.3, 0.62, 1.78).translate(0, 0.66, 0), '#ffffff');
  // cabin: tapered
  const cab = new THREE.BoxGeometry(2.4, 0.56, 1.64); const cp = cab.attributes.position;
  for (let i = 0; i < cp.count; i++) { if (cp.getY(i) > 0) { cp.setX(i, cp.getX(i) * 0.74 - 0.05); cp.setZ(i, cp.getZ(i) * 0.88); } }
  cab.translate(-0.25, 1.25, 0); add(cab, '#1f272e');
  add(new THREE.BoxGeometry(1.72, 0.06, 1.42).translate(-0.33, 1.55, 0), '#ffffff');
  for (const [x, z] of [[1.35, 0.8], [1.35, -0.8], [-1.35, 0.8], [-1.35, -0.8]]) add(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 12).rotateX(Math.PI / 2).translate(x, 0.33, z), '#141414');
  for (const z of [-0.6, 0.6]) add(new THREE.BoxGeometry(0.05, 0.12, 0.32).translate(2.15, 0.78, z), '#d9dde0');
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  g.computeVertexNormals();
  return g;
}
function lightsGeometry() {
  const parts = [];
  const add = (g, c) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count; const col = new Float32Array(n * 3); const cc = new THREE.Color(c); for (let i = 0; i < n; i++) col.set([cc.r, cc.g, cc.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); parts.push(g); };
  for (const z of [-0.62, 0.62]) { add(new THREE.BoxGeometry(0.06, 0.1, 0.3).translate(2.17, 0.8, z), '#fff6dc'); add(new THREE.BoxGeometry(0.06, 0.12, 0.34).translate(-2.17, 0.84, z), '#ff2a1a'); }
  return mergeGeometries(parts);
}
function busMesh() {
  const grp = new THREE.Group(); grp.name = 'School_Bus';
  const body = new THREE.MeshLambertMaterial({ color: 0xf4f1e8 });
  const yellow = new THREE.MeshLambertMaterial({ color: 0xf0c22e });
  const dark = MAT.glass;
  const B = (w, h, d, x, y, z, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = false; grp.add(me); return me; };
  B(11.6, 2.5, 2.5, 0, 1.75, 0, body);
  B(10.4, 0.95, 2.52, -0.3, 2.25, 0, dark);
  B(0.05, 1.3, 2.2, 5.81, 2.05, 0, dark);
  B(11.6, 0.35, 2.52, 0, 0.62, 0, yellow);
  const [c, x] = mkCanvas(512, 128); x.fillStyle = '#f0c22e'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#111'; x.font = 'bold 64px "IBM Plex Sans", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BUS SCOILE', 256, 66);
  const plate = new THREE.MeshBasicMaterial({ map: toTex(c, { repeat: false }) });
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), plate); pf.position.set(5.83, 2.95, 0); pf.rotation.y = Math.PI / 2; grp.add(pf);
  const pb = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), plate); pb.position.set(-5.83, 2.95, 0); pb.rotation.y = -Math.PI / 2; grp.add(pb);
  const wheel = new THREE.MeshLambertMaterial({ color: 0x151515 });
  for (const [wx, wz] of [[3.9, 1.15], [3.9, -1.15], [-3.4, 1.15], [-3.4, -1.15]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 14), wheel); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.5, wz); grp.add(w); }
  G.actors.add(grp);
  return grp;
}
const LANE_W = 22.6, LANE_E = 26.2, ROUTE_END = 1500;    // vehicles run this far along the R336 (distance along the road, the same as x on the straight)
let SCHOOL_ROUTE = null, BUS_STOP_S = 0, SETDOWN_S = [];
function buildRoutes() {
  // in by the outer leg of the east half roundabout, round its island, along the lane, round the west island and out
  const eh = LANE_ENDS.eHead.c, wh = LANE_ENDS.wHead.c, a1 = 215 * Math.PI / 180, p1 = [wh[0] + Math.cos(a1) * 9.6, wh[1] + Math.sin(a1) * 9.6];
  const pts = [[-ROUTE_END, LANE_W], [-60, LANE_W], [-36, LANE_W], [-29.5, 22.4], [-25.6, 21.4], [-22.4, 19.6], [-20.0, 17.2], [-19.1, 15.2],
    ...arcPts(eh[0], eh[1], 9.15, 180, 330, 16), [3, 12.6], [12, 15.1], [60, 15.1], [80, 15.1],
    ...bez3([86, 15.0], [90, 15.0], [p1[0] + 3 * Math.sin(a1), p1[1] - 3 * Math.cos(a1)], p1, 8),
    ...arcPts(wh[0], wh[1], 9.6, 215, 360, 18).slice(1), [115.6, 17.6], [116.0, 19.4], [116.9, 21.0], [118.6, 22.1], [121.5, 22.55], [126, LANE_W], [ROUTE_END, LANE_W]];
  SCHOOL_ROUTE = new Path(pts);
  const sAtX = (x) => { // distance along route where it passes x inside the lane
    let best = 0, bd = 1e9; for (let s = 520; s < SCHOOL_ROUTE.length - 400; s += 0.5) { SCHOOL_ROUTE.at(s, _pt); if (Math.abs(_pt.z - 15.1) < 1 && Math.abs(_pt.x - x) < bd) { bd = Math.abs(_pt.x - x); best = s; } } return best;
  };
  BUS_STOP_S = sAtX(62.5);
  SETDOWN_S = [sAtX(13.2), sAtX(36.4)];
}
function addVehicle(o) {
  const v = Object.assign({ x: 0, z: 0, h: 0, speed: 0, vmax: 14, len: 4.4, s: 0, wait: 0, i: VEH.length, scale: [1, 1, 1] }, o);
  VEH.push(v); return v;
}
const _v = { x: 0, z: 0, dx: 0, dz: 0 };
function vehicleAhead(v) {
  // bumper-to-bumper gap to the nearest vehicle ahead in the same lane / route
  let best = 1e9;
  const onR336 = v.kind === 'road' || Math.abs(v.z - LANE_W) < 1.0;
  for (const o of VEH) {
    if (o === v || o.parked || o.hidden) continue;
    let d = 1e9;
    if (v.kind === 'route' && o.kind === 'route') d = o.s - v.s;
    if (onR336 && Math.abs(o.z - v.z) < 1.2 && (o.kind === 'road' || Math.abs(o.z - LANE_W) < 1.0)) {
      const dir = v.kind === 'road' ? v.dir : 1;
      const dx = (o.x - v.x) * dir; if (dx > 0) d = Math.min(d, dx);
    }
    if (d > 0 && d < 1e8) { d -= (o.len + v.len) / 2; if (d < best) best = d; }
  }
  return best;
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
      if (v.wait > 0) {
        v.wait -= dt; target = 0;
        if (v.isBus && !BUS_STATE.unloaded && v.wait < 11) { BUS_STATE.unloaded = true; unloadBus(v); }
        if (v.wait <= 0) v.stopAt = null;
      }
    }
    const gap = vehicleAhead(v);
    if (gap < 45) target = Math.min(target, Math.max(0, (gap - 3.5) * 0.55));
    const acc = target > v.speed ? 3 : 7;
    v.speed += clamp(target - v.speed, -acc * dt, acc * dt);
    if (v.kind === 'road') {
      v.x += v.dir * v.speed * dt;
      if (v.x * v.dir > ROUTE_END) { v.x = -ROUTE_END * v.dir; v.speed = v.vmax; }
      v.h = v.dir > 0 ? 0 : Math.PI;
    } else {
      v.s += v.speed * dt;
      if (v.s >= SCHOOL_ROUTE.length) {
        if (v.isBus) { v.hidden = true; BUS_STATE.nextRun = rr(50, 80); v.stopped = false; v.stopAt = BUS_STOP_S; continue; }
        v.s = 0; v.pullS = null; v.stopped = false; v.stopAt = rnd() < 0.85 ? pick(SETDOWN_S) : null; v.speed = 12;
      }
      SCHOOL_ROUTE.at(v.s, _v);
      v.x = _v.x; v.z = _v.z;
      if (v.stopAt != null) v.pullS = v.stopAt;
      if (!v.isBus && v.pullS != null) v.z -= 3.1 * (1 - smoothstep(1.5, 6, Math.abs(v.s - v.pullS))); // in to a set-down space and out again
      const th = Math.atan2(-_v.dz, _v.dx);
      let dh = th - v.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2;
      v.h += dh * Math.min(1, dt * 8);
    }
  }
  writeVehicles();
}
function writeVehicles() {
  for (const v of VEH) {
    if (v.isBus) {
      BUS.visible = !v.hidden && TRAFFIC_ON;
      r336At(v.x, v.z, _r); BUS.position.set(_r.x, _r.y, _r.z); BUS.rotation.set(0, v.h + _r.h, Math.cos(v.h) > 0 ? _r.p : -_r.p);
      continue;
    }
    const y = v.parked && v.z < -27.5 ? terrainY(v.x, v.z) + 0.04 : Y_ROAD; // bays beside the access road follow the slope
    if (!v.parked && (v.x < OWN_ROAD[0] || v.x > OWN_ROAD[1])) { // out on the R336: follow its bends and hills
      r336At(v.x, v.z, _r); _q.setFromAxisAngle(Y, v.h + _r.h); _m.compose(_p.set(_r.x, _r.y, _r.z), _q.multiply(_q2.setFromAxisAngle(ZAX, Math.cos(v.h) > 0 ? _r.p : -_r.p)), _s.set(v.scale[0], v.scale[1], v.scale[2]));
      CARM.setMatrixAt(v.ci, _m); CARL.setMatrixAt(v.ci, _m); continue;
    }
    _q.setFromAxisAngle(Y, v.h);
    if (y !== Y_ROAD) { // lean with the ground under the wheels (worked out once per parked car)
      if (!v.lean) { const gx = (terrainY(v.x + 1.2, v.z) - terrainY(v.x - 1.2, v.z)) / 2.4, gz = (terrainY(v.x, v.z + 1.2) - terrainY(v.x, v.z - 1.2)) / 2.4; v.lean = new THREE.Quaternion().setFromUnitVectors(Y, V3(-gx, 1, -gz).normalize()); }
      _q.premultiply(v.lean);
    }
    _m.compose(_p.set(v.x, y, v.z), _q, _s.set(v.scale[0], v.scale[1], v.scale[2]));
    CARM.setMatrixAt(v.ci, _m); CARL.setMatrixAt(v.ci, _m);
  }
  CARM.instanceMatrix.needsUpdate = true; CARL.instanceMatrix.needsUpdate = true;
}
let TRAFFIC_ON = true, PEOPLE_ON = true;
const STREET_PEOPLE = [];
function unloadBus(bus) {
  const doorX = bus.x + 3.6, doorZ = bus.z - 1.6;
  const pathPts = [[doorX, doorZ], [doorX - 3, 9.2], [56, 5.0], [46, 0.6], [40.6, -3.6], [38.2, -8.0]];
  const P = new Path(pathPts);
  let k = 0;
  for (const p of PEOPLE) {
    if (p.kind !== 'bus') continue;
    p.state = 'walk'; p.visible = true; p.path = P; p.d = -k * 0.9; p.off = ((k % 3) - 1) * 0.55; k++;
  }
}

function buildActors() {
  const R = rnd;
  buildCrowd();

  // vehicles
  buildRoutes();
  const carG = carGeometry(), lightG = lightsGeometry();
  const carMat = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x444444 });
  carMat.userData.pbr = { roughness: 0.35, metalness: 0.45 };
  MAT.carLights = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.2 });
  const nThrough = LOW_POWER ? 14 : 26, nRoute = LOW_POWER ? 5 : 8;
  for (let i = 0; i < nThrough; i++) {
    const dir = i % 2 ? 1 : -1;
    addVehicle({ kind: 'road', dir, z: dir > 0 ? LANE_W : LANE_E, x: -ROUTE_END + 40 + (i * (ROUTE_END * 2 - 80)) / nThrough + rr(-30, 30), vmax: rr(15, 22), speed: 14, scale: R() < 0.15 ? [1.15, 1.35, 1.06] : [1, 1, 1] });
  }
  for (let i = 0; i < nRoute; i++) addVehicle({ kind: 'route', s: 130 + i * (ROUTE_END * 2 / nRoute), vmax: 16, speed: 10, stopAt: pick(SETDOWN_S) });
  for (const b of CAR_PARK_BAYS) if (R() < 0.72 && !(b.acc && b.z > -7)) addVehicle({ parked: true, x: b.x, z: b.z, h: b.rot + Math.PI / 2 });
  for (const x of [24.8, 53.8, 59.6]) addVehicle({ parked: true, x, z: 11.9, h: 0 }); // waiting in set-down spaces no moving car uses
  const cars = VEH.filter((v) => !v.isBus);
  cars.forEach((v, k) => { v.ci = k; });
  CARM = new THREE.InstancedMesh(carG, carMat, cars.length); CARM.name = 'Cars'; CARM.castShadow = false; CARM.frustumCulled = false;
  CARL = new THREE.InstancedMesh(lightG, MAT.carLights, cars.length); CARL.name = 'Car_Lights'; CARL.frustumCulled = false;
  CARM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); CARL.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const col = new THREE.Color();
  cars.forEach((v) => { col.set(pick(CAR_COLS)); CARM.setColorAt(v.ci, col); });
  G.actors.add(CARM); G.actors.add(CARL);
  BUS = busMesh();
  addVehicle({ kind: 'route', isBus: true, s: ROUTE_END - 560, vmax: 13, speed: 12, stopAt: BUS_STOP_S, hidden: false, len: 11.6 });
  writeVehicles();
}

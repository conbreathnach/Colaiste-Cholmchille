// ---------------------------------------------------------------------------
// Walking inside and around the school: floors, stairs, ramps, lifts, doors
// ---------------------------------------------------------------------------
const WK = { cell: 0.1, x0: -3, z0: -52, nx: 930, nz: 610, grids: {}, foot: null, idx: new Map(), B: 2 };
const LEVEL_SPAN = { low: [-1.45, 1.5], G: [-1.45, 3.2],   // G: up to the knees of someone on the old building's first floor (2.91): its walls and doors stand elsewhere
  E: [2.6, 6.05], F: [3.5, 7.8], S: [7.35, 11.1] };
function buildWalkData() {
  const { cell, x0, z0, nx, nz } = WK;
  const fill = (g, r, v = 1) => {
    const i0 = Math.max(0, Math.floor((r[0] - x0) / cell + 1e-6)), i1 = Math.min(nx, Math.ceil((r[1] - x0) / cell - 1e-6));
    const j0 = Math.max(0, Math.floor((r[2] - z0) / cell + 1e-6)), j1 = Math.min(nz, Math.ceil((r[3] - z0) / cell - 1e-6));
    for (let j = j0; j < j1; j++) g.fill(v, j * nx + i0, j * nx + i1);
  };
  for (const L of BLD.levels) {
    const g = new Uint8Array(nx * nz);
    for (const r of L.coll) fill(g, r);
    WK.grids[L.id] = g;
  }
  for (const st of BLD.stairs) for (const [ax, az, bx, bz, y] of st.guards || []) { // balustrades round stair wells
    (WK.guards ||= []).push([Math.min(ax, bx) - 0.04, Math.max(ax, bx) + 0.04, Math.min(az, bz) - 0.04, Math.max(az, bz) + 0.04, y, y + 1.1]); // only in the way at their own height, not on the floor below
  }
  for (const L of BLD.levels) for (const [t, , , pts] of L.low || []) for (let k = 0; k < pts.length - 1; k++) { // low walls
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.05)), h = Math.max(0.03, t / 2 - 0.05);
    for (let q = 0; q <= n; q++) { const x = ax + (bx - ax) * q / n, z = az + (bz - az) * q / n; fill(WK.grids[L.id], [x - h, x + h, z - h, z + h]); }
  }
  { const g = WK.grids.low = new Uint8Array(nx * nz); for (const r of [...LOW_COLL, ...LVL.G.collLow || []]) fill(g, r); } // under stairs: only in the way of people at the bottom
  for (const r of LVL.G.inner || []) if (r[5] === 'panels') fill(WK.grids.G, r); // parked panels of the movable wall
  for (const st of BLD.stairs) for (const w of st.walls || []) if (w[1] - w[0] < 0.2) fill(WK.grids.G, w); else (WK.guards ||= []).push([w[0], w[1], w[2] - 0.04, w[3] + 0.04, w[4], Math.max(w[5], w[6])]); // walls beside the flights, and across below them
  const f = new Uint8Array(nx * nz);
  for (const p of LVL.G.foot) fill(f, p);
  for (const C of LVL.G.curved) {
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell;
      if ((x - C.cx) ** 2 + (z - C.cz) ** 2 <= C.r1 * C.r1) f[j * nx + i] = 1;
    }
  }
  WK.foot = f;
  // spatial index of walkable surfaces
  SCHOOL.surfaces.forEach((s, k) => {
    const bb = s.circle ? [s.circle[0] - s.circle[2], s.circle[0] + s.circle[2], s.circle[1] - s.circle[2], s.circle[1] + s.circle[2]] : [s.x0, s.x1, s.z0, s.z1];
    for (let bi = Math.floor(bb[0] / WK.B); bi <= Math.floor(bb[1] / WK.B); bi++) for (let bj = Math.floor(bb[2] / WK.B); bj <= Math.floor(bb[3] / WK.B); bj++) {
      const key = bi * 10007 + bj;
      if (!WK.idx.has(key)) WK.idx.set(key, []);
      WK.idx.get(key).push(k);
    }
  });
}
function insideFoot(x, z) {
  const i = Math.floor((x - WK.x0) / WK.cell), j = Math.floor((z - WK.z0) / WK.cell);
  if (i < 0 || j < 0 || i >= WK.nx || j >= WK.nz) return false;
  return WK.foot[j * WK.nx + i] === 1;
}
function wallAt(x, z, y) {
  const i = Math.floor((x - WK.x0) / WK.cell), j = Math.floor((z - WK.z0) / WK.cell);
  if (i < 0 || j < 0 || i >= WK.nx || j >= WK.nz) return false;
  const k = j * WK.nx + i, b0 = y + 0.35, b1 = y + 1.6;
  for (const id in WK.grids) {
    const [lo, hi] = LEVEL_SPAN[id];
    if (b0 < hi && b1 > lo && WK.grids[id][k]) return true;
  }
  for (const q of WK.guards || []) if (x > q[0] && x < q[1] && z > q[2] && z < q[3] && b0 < q[5] && b1 > q[4]) return true;
  return false;
}
function siteBlocked(x, z) {
  for (const b of COLLIDERS) if (x > b[0] - 0.3 && x < b[1] + 0.3 && z > b[2] - 0.3 && z < b[3] + 0.3) return true;
  if (BEFORE) for (const b of BUILD_COLLIDERS.before) if (x > b[0] - 0.3 && x < b[1] + 0.3 && z > b[2] - 0.3 && z < b[3] + 0.3) return true;
  return false;
}
const inSurf = (s, x, z) => (s.poly ? inPoly(x, z, s.poly) : s.circle ? x <= s.circle[0] && (x - s.circle[0]) ** 2 + (z - s.circle[1]) ** 2 <= s.circle[2] * s.circle[2] : x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1);
function surfH(s, x, z) {
  if (s.liftRef) return s.liftRef.y;
  if (s.h) return s.h(x, z);
  if (s.ramp) {
    const { ax, dir, y0, y1 } = s.ramp;
    let t = ax === 'z' ? (z - s.z0) / (s.z1 - s.z0) : (x - s.x0) / (s.x1 - s.x0);
    if (dir < 0) t = 1 - t;
    return y0 + (y1 - y0) * clamp(t, 0, 1);
  }
  return s.y;
}
function heightAt(x, z, y) {
  const h0 = heightAt1(x, z, y);
  if (h0 !== null) return h0;
  // bridge hairline seams between neighbouring floor pieces
  let best = null;
  for (const [ox, oz] of [[0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]]) {
    const h = heightAt1(x + ox, z + oz, y);
    if (h !== null && (best === null || Math.abs(h - y) < Math.abs(best - y))) best = h;
  }
  return best;
}
function heightAt1(x, z, y) {
  let best = -Infinity, found = false;
  const list = WK.idx.get(Math.floor(x / WK.B) * 10007 + Math.floor(z / WK.B));
  if (list) for (const k of list) {
    const s = SCHOOL.surfaces[k];
    if (!inSurf(s, x, z)) continue;
    const h = surfH(s, x, z);
    if (h <= y + 0.62 && h >= y - 1.3 && h > best) { best = h; found = true; }
  }
  if (!found && !insideFoot(x, z)) {
    const h = walkGround(x, z);
    if (h <= y + 0.75 && h >= y - 2.0) { best = h; found = true; }
  }
  return found ? best : null;
}
// ---- open country: the whole detailed square (NEAR) can be walked --------------------------------------------------
// terrH: the land surface anywhere (shared function worldY when the landscape is loaded, else the design ground in NEAR
// and the elevation model outside it). Always a finite number.
function terrH(x, z) {
  if (typeof worldY === 'function') { const v = worldY(x, z); if (Number.isFinite(v)) return v; }
  if (inNear(x, z)) return groundHeight(x, z);
  const d = demY(x, z);
  return Number.isFinite(d) ? d : SEA_Y;
}
const SITE_BOX = [-40, 140, -130, 60]; // the school grounds: the design surface (paving, kerbs) rules here
const WALK_EDGE = 25;                   // walking stops this far inside the edge of NEAR
const WALK_BLOCK = [];                  // more obstacles: functions (x, z) => true where nobody can stand (houses, walls)
const WALK_WET = -2.5;                  // metres out from the shore: wading depth, no further into sea or lakes
// REGION: the real landscape is part of the build. Without it the walk, the drone and the orbit view stay near the school.
const REGION = typeof worldY === 'function' || typeof farFrame === 'function', SCHOOL_AREA = [-400, 500, -380, 400]; // x0, x1, z0, z1
function walkInBounds(x, z) {
  if (!REGION) return x >= SCHOOL_AREA[0] && x <= SCHOOL_AREA[1] && z >= SCHOOL_AREA[2] && z <= SCHOOL_AREA[3];
  return Math.abs(x - NEAR.cx) <= NEAR.h - WALK_EDGE && Math.abs(z - NEAR.cz) <= NEAR.h - WALK_EDGE;
}
const inSiteBox = (x, z) => x > SITE_BOX[0] && x < SITE_BOX[1] && z > SITE_BOX[2] && z < SITE_BOX[3];
function waterAt(x, z) { // signed distance to the water's edge (negative in water); big on land and where there is no data
  const g = WGRID.near_water;
  if (g && g.has(x, z)) return g.at(x, z);
  return !inSiteBox(x, z) && terrH(x, z) <= SEA_Y + 0.2 ? -10 : 99;
}
function walkGround(x, z) { // the surface under foot: the school's own near the buildings, the landscape further out
  const h = walkY(x, z);
  if (typeof worldY !== 'function') return h;
  const dx = Math.max(SITE_BOX[0] - x, 0, x - SITE_BOX[1]), dz = Math.max(SITE_BOX[2] - z, 0, z - SITE_BOX[3]);
  const k = smoothstep(0, 60, Math.hypot(dx, dz));
  if (k <= 0) return h;
  const w = terrH(x, z);
  return h + k * (w - groundHeight(x, z));
}
function canStand(x, z, y, dry = true) {
  if (!walkInBounds(x, z)) return false;
  if (dry && waterAt(x, z) < WALK_WET) return false;
  for (let i = 0; i < WALK_BLOCK.length; i++) if (WALK_BLOCK[i](x, z)) return false;
  const r = 0.26;
  if (wallAt(x, z, y)) return false;
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; if (wallAt(x + Math.cos(a) * r, z + Math.sin(a) * r, y)) return false; }
  if (!insideFoot(x, z) && siteBlocked(x, z)) return false;
  return true;
}

// ---- doors ---------------------------------------------------------------------
function prepDoors() {
  for (const d of SCHOOL.doors) {
    d.swing = 1;
    for (const lf of d.leaves) {
      const base = Math.atan2(-(d.u.z * lf.dirA), d.u.x * lf.dirA);
      const sn = -Math.sin(base) * d.nrm.x - Math.cos(base) * d.nrm.z;
      lf.k = sn >= 0 ? 1 : -1;
    }
    if (d.lift) {
      let best = null, bd = 1e9;
      for (const L of SCHOOL.lifts) { const cx = (L.def.x0 + L.def.x1) / 2, cz = (L.def.z0 + L.def.z1) / 2; const dd = Math.hypot(cx - d.center.x, cz - d.center.z); if (dd < bd) { bd = dd; best = L; } }
      d.liftRef = bd < 3 ? best : null;
    }
  }
}
function updateDoors(dt, px, pz, py, active) {
  for (const d of SCHOOL.doors) {
    let want = d.d.screen ? Math.PI * 0.5 : 0;
    if (d.d.screen && d.angle === 0) d.swing = d.d.sw || 1;
    if (active && !d.d.screen) {
      const dx = px - d.center.x, dz = pz - d.center.z;
      const along = dx * d.u.x + dz * d.u.z, perp = dx * d.nrm.x + dz * d.nrm.z;
      if (Math.abs(along) < d.w / 2 + 0.7 && Math.abs(perp) < (perp * (d.d.sw || 0) > 0 ? 2.6 : 2.0) && py > d.d.base - 1.2 && py < d.d.base + 1.2) {
        want = Math.PI * 0.5;
        if (d.angle < 0.02 && !d.lift) { d.swing = d.d.sw || (perp >= 0 ? -1 : 1); } // as drawn on the plan, else away from the walker
      }
    }
    if (d.lift) {
      const L = d.liftRef;
      const here = L && Math.abs(L.y - d.d.base) < 0.04 && !L.moving && Math.abs(L.target - L.y) < 0.001;
      want = here && (want > 0 || L.hold > 0) ? Math.PI * 0.5 : 0;
    }
    if (Math.abs(want - d.angle) > 1e-3) {
      d.angle += clamp(want - d.angle, -dt * 2.4, dt * 2.4);
      writeDoor(d);
    }
  }
}
// ---- lifts ---------------------------------------------------------------------
function updateLifts(dt) {
  for (const L of SCHOOL.lifts) {
    if (L.hold > 0) L.hold -= dt;
    if (Math.abs(L.target - L.y) > 0.001) {
      const doorsShut = SCHOOL.doors.every((d) => d.liftRef !== L || d.angle < 0.02);
      if (!doorsShut) { L.moving = false; continue; }
      L.moving = true;
      const v = 1.15 * dt;
      L.y += clamp(L.target - L.y, -v, v);
      if (Math.abs(L.target - L.y) <= 0.001) { L.y = L.target; L.moving = false; L.hold = 5; }
    } else L.moving = false;
    L.car.position.y = L.y;
    if (L.rear) L.rear.visible = Math.abs(L.y - L.def.rear) > 0.04;
  }
}
function liftContaining(x, z, y) {
  for (const L of SCHOOL.lifts) {
    const d = L.def;
    if (x > d.x0 && x < d.x1 && z > d.z0 && z < d.z1 && Math.abs(y - L.y) < 0.5) return L;
  }
  return null;
}
function callLiftsNear(x, z, y) {
  for (const d of SCHOOL.doors) {
    if (!d.lift || !d.liftRef) continue;
    const L = d.liftRef;
    if (Math.abs(y - d.d.base) > 0.5) continue;
    if (Math.hypot(x - d.center.x, z - d.center.z) < 1.7 && Math.abs(L.target - d.d.base) > 0.04 && !L.moving && liftContaining(x, z, y) === null) {
      L.target = d.d.base;
    }
    if (Math.hypot(x - d.center.x, z - d.center.z) < 1.7 && Math.abs(L.y - d.d.base) < 0.04) L.hold = Math.max(L.hold, 1.5);
  }
}

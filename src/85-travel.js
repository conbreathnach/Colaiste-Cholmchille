// ---------------------------------------------------------------------------
// Travel: the Drone (free flight over the whole region), flights to real places, place names in the landscape
// ---------------------------------------------------------------------------
// Shared with other files: terrH(x, z) and WALK_BLOCK (75-walk.js), MODE/walk/controls/flight (80-ui.js).
// Place names come from the `places` lists of the map data (near_vec, far_vec).
const TRAVEL_RECT = REGION ? { x0: -38000, x1: 58000, z0: -50000, z1: 54000 } : { x0: SCHOOL_AREA[0], x1: SCHOOL_AREA[1], z0: SCHOOL_AREA[2], z1: SCHOOL_AREA[3] }; // the data rectangle
const FLY_MAX_Y = REGION ? 4000 : 320;
const SCHOOL_AT = { x: 50, z: -20 };
const CAM_RANGE = REGION ? { orbit: [0.25, 40000], walk: [0.08, 9000], fly: [0.3, 90000], tour: [0.25, 40000] } : { orbit: [0.25, 9000], walk: [0.08, 5200], fly: [0.3, 9000], tour: [0.25, 9000] };
document.querySelectorAll(REGION ? '[data-no-region]' : '[data-region]').forEach((e) => { e.hidden = true; e.style.display = 'none'; }); // the Travel button and the text about the landscape
function setCameraRange(m) { const r = CAM_RANGE[m] || CAM_RANGE.orbit; camera.near = r[0]; camera.far = r[1]; camera.updateProjectionMatrix(); }
function walkCameraRange() { // inside and beside the school a very close near plane; out in the country a normal one
  const want = inSiteBox(walk.x, walk.z) ? 0.08 : 0.3;
  if (MODE === 'walk' && camera.near !== want) { camera.near = want; camera.updateProjectionMatrix(); }
}

// ---- coordinates: latitude and longitude -> Irish Transverse Mercator -> model axes ----
function llToITM(latDeg, lonDeg) {
  const a = 6378137, f = 1 / 298.257222101, e2 = f * (2 - f), ep2 = e2 / (1 - e2), k0 = 0.99982;
  const rad = Math.PI / 180, phi = latDeg * rad, lam = lonDeg * rad, phi0 = 53.5 * rad, lam0 = -8 * rad;
  const M = (p) => a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 * e2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p));
  const sn = Math.sin(phi), cs = Math.cos(phi), N = a / Math.sqrt(1 - e2 * sn * sn), T = (sn / cs) ** 2, C = ep2 * cs * cs, A = (lam - lam0) * cs;
  const E = 600000 + k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5 / 120);
  const Nn = 750000 + k0 * (M(phi) - M(phi0) + N * (sn / cs) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6 / 720));
  return [E, Nn];
}
function llToModel(lat, lon) { const [E, N] = llToITM(lat, lon); return GEO.fromITM(E, N); }
// distance and true bearing (and compass name) of a model position from the school
function fromSchool(x, z) {
  const dx = x - SCHOOL_AT.x, dz = z - SCHOOL_AT.z;
  let b = GEO.bearingZ + Math.atan2(-dx, dz) * 180 / Math.PI; b = ((b % 360) + 360) % 360;
  return { d: Math.hypot(dx, dz), b, name: compassName(b) };
}
function fmtDist(m) { return m < 100 ? `${Math.round(m / 5) * 5} m` : m < 950 ? `${Math.round(m / 10) * 10} m` : m < 9950 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 1000)} km`; }
const fmtLL = (lat, lon) => `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(4)}° ${lon >= 0 ? 'E' : 'W'}`;

// ---- the places you can travel to ----
// lat/lon: the place itself, each checked against two sources (the map data and elevation model in world/data, and published
// positions). view: where the camera goes, as a true bearing from the place to the camera (az), the distance (dist, m) and
// height above the place's ground (alt, m); look: a different point to look at (bearing and distance from the place).
const TRAVEL = [
  { ga: 'An Cladach, Na hAille', en: 'The shore at Na hAille', lat: 53.2361, lon: -9.3893, walk: true,
    text: 'The shore of Cuan na Gaillimhe (Galway Bay), about a kilometre south of the school. On a clear day the hills of the Burren in Clare lie across the water.',
    view: { az: 0, dist: 110, alt: 30, look: { az: 150, dist: 14000, up: 100 } } },
  { ga: 'An Spidéal', en: 'Spiddal', lat: 53.2442, lon: -9.3058,
    text: 'A Gaeltacht village on the coast road between Na hAille and Galway, with a pier and a craft village.',
    view: { az: 185, dist: 900, alt: 170 } },
  { ga: 'Ros an Mhíl', en: 'Rossaveal harbour', lat: 53.2660, lon: -9.5641,
    text: 'The harbour from which the ferries leave for the Aran Islands, and a busy fishing port.',
    view: { az: 200, dist: 1100, alt: 190 } },
  { ga: 'An Cheathrú Rua', en: 'Carraroe', lat: 53.2634, lon: -9.5997,
    text: 'A Gaeltacht village on a peninsula of small fields and stone walls, between the bays of south Connemara.',
    view: { az: 180, dist: 1100, alt: 200 } },
  { ga: 'Aerfort Chonamara', en: 'Connemara Airport, Minna', lat: 53.2312, lon: -9.4690,
    text: 'The small airport at Minna, near Indreabhán, from which planes fly to the Aran Islands.',
    view: { az: 330, dist: 1100, alt: 190 } },
  { ga: 'Inis Oírr', en: 'Inisheer', lat: 53.0600, lon: -9.5200,
    text: 'The smallest of the three Aran Islands and the nearest to Clare, with a lighthouse, a church half buried in sand and the wreck of the Plassey on the shore.',
    view: { az: 15, dist: 3600, alt: 650 } },
  { ga: 'Inis Meáin', en: 'Inishmaan', lat: 53.0855, lon: -9.5890,
    text: 'The middle Aran island, a patchwork of dry-stone walls, with the stone ring fort of Dún Chonchúir on its high ground.',
    view: { az: 20, dist: 3800, alt: 700 } },
  { ga: 'Inis Mór: Dún Aonghasa', en: 'Inishmore: Dún Aonghasa', lat: 53.1255, lon: -9.7670,
    text: 'On the largest Aran island, the stone fort of Dún Aonghasa stands on the very edge of a cliff about 100 metres above the Atlantic.',
    view: { az: 205, dist: 750, alt: 180 } },
  { ga: 'Aillte an Mhothair', en: 'Cliffs of Moher', lat: 52.9730, lon: -9.4305,
    text: 'Sea cliffs in County Clare that run for about 14 km and rise to 214 m. O’Brien’s Tower stands near the highest part.',
    view: { az: 275, dist: 2100, alt: 300 } },
  { ga: 'Ceann Boirne, an Bhoireann', en: 'Black Head and the Burren', lat: 53.1541, lon: -9.2645,
    text: 'Black Head, where the grey limestone terraces of the Burren come down to Galway Bay.',
    view: { az: 330, dist: 4200, alt: 800 } },
  { ga: 'Páirc Náisiúnta Chonamara', en: 'Connemara National Park, Leitir Fraic', lat: 53.5535, lon: -9.9483,
    text: 'Mountain, bog and heath beside Leitir Fraic (Letterfrack), with Binn Ghuaire (Diamond Hill, 442 m) above the village.',
    view: { az: 290, dist: 1800, alt: 450, look: { az: 104, dist: 2300 } } },
  { ga: 'Na Beanna Beola', en: 'The Twelve Bens', lat: 53.5212, lon: -9.8315,
    text: 'A cluster of rugged quartzite peaks in the heart of Connemara. Binn Bhán (Benbaun, 729 m) is the highest.',
    view: { az: 355, dist: 6500, alt: 500 } },
  { ga: 'Mainistir na Coille Móire', en: 'Kylemore Abbey', lat: 53.5617, lon: -9.8890,
    text: 'A castle built in the 1860s beside a lake in Connemara, home to Benedictine nuns since 1920.',
    view: { az: 175, dist: 1400, alt: 260 } },
  { ga: 'Gaillimh', en: 'Galway city', lat: 53.2745, lon: -9.0490,
    text: 'The city at the head of Galway Bay, where the River Corrib meets the sea.',
    view: { az: 200, dist: 4500, alt: 800 } },
  { ga: 'Ar ais go dtí an scoil', en: 'Back to the school', back: true,
    text: 'Back to the new Coláiste Cholmcille and its overview.' },
];
for (const p of TRAVEL) {
  if (p.lat === undefined) { p.x = SCHOOL_AT.x; p.z = SCHOOL_AT.z; p.rel = { d: 0, b: 0, name: '' }; continue; }
  [p.x, p.z] = llToModel(p.lat, p.lon);
  p.rel = fromSchool(p.x, p.z);
}

// ---- place names in the landscape (from the map data's `places`) ----
const NAMED = []; // { x, z, ga, en, rank, max, kind, y }
function kindInfo(k) {
  k = String(k || '').toLowerCase();
  if (/city/.test(k)) return { rank: 100, max: 70000, cls: 'city' };
  if (/island|isle|islet/.test(k)) return { rank: 92, max: 55000, cls: 'island' };
  if (/peak|mount|summit|hill|ben\b/.test(k)) return { rank: 88, max: 45000, cls: 'peak' };
  if (/town/.test(k)) return { rank: 86, max: 40000, cls: 'town' };
  if (/bay|lough|lake|sea|strait|sound|harbour|cape|head|point|cliff|strand|beach/.test(k)) return { rank: 60, max: 25000, cls: 'water' };
  if (/village/.test(k)) return { rank: 70, max: 14000, cls: 'village' };
  if (/hamlet|locality|townland|suburb|neigh/.test(k)) return { rank: 40, max: 5500, cls: 'hamlet' };
  return { rank: 30, max: 4000, cls: 'other' };
}
function addWorldPlaces(list) {
  if (!Array.isArray(list)) return;
  for (const p of list) {
    if (!p || !(p.ga || p.en) || !Number.isFinite(p.x) || !Number.isFinite(p.z)) continue;
    const ki = kindInfo(p.k);
    NAMED.push({ x: p.x, z: p.z, ga: p.ga || '', en: p.en || '', rank: ki.rank + (ki.cls === 'peak' ? Math.min(Math.max(+p.y || 0, 0), 900) / 90 : 0), max: ki.max, cls: ki.cls, slot: -1, vis: false });
  }
}
// read the height and water grids and the place lists first (walking, flying and labels need them, whether or not the
// landscape that draws them is there) and leave the blocks in the page for the landscape code
HOOK.world.unshift(async () => {
  for (const name of ['near_dem', 'near_water', 'far_dem', 'far_water']) {
    try { if (!WGRID[name]) { const b = await worldBlob(name, true); if (b && !WGRID[name]) WGRID[name] = readGrid(b); } } catch (e) { console.error(e); }
  }
  for (const name of ['far_vec', 'near_vec']) {
    try { const b = await worldBlob(name, true); if (b) addWorldPlaces(JSON.parse(new TextDecoder().decode(b)).places); } catch (e) { console.error(e); }
  }
});
function placeLine(p) { return p.ga && p.en && p.ga.toLowerCase() !== p.en.toLowerCase() ? `${p.ga} (${p.en})` : p.ga || p.en; }
let _nearT = 0, _nearP = null;
function nearestNamed(x, z) { // the closest named place of some size, for the readouts
  let best = null, bd = 1e18;
  for (const p of NAMED) {
    if (p.rank < 40) continue;
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < bd * (p.rank >= 85 ? 1 : 1.6)) { bd = d; best = p; } // a hill or a town counts for a little more than a hamlet
  }
  for (const p of TRAVEL) { if (p.back) continue; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = p; } }
  return best;
}

// ---- drone ----
const fly = { x: 0, y: 100, z: 0, yaw: 0, pitch: -0.2, vx: 0, vy: 0, vz: 0, mul: 1, pad: 0, cine: null, hudT: 0, hudKey: '' };
const minClear = (x, z) => (inNear(x, z) ? 2 : 25);
// the drone cannot enter the school: it slides along the walls and stays above the roofs
const ROOF_RISE = { old55: 3.8, mono_east: 2.8, mono_south: 2.8, sen: 2.8, hall: 0.8 }; // ridge above the eaves, by roof type (m)
const DRONE_BOX = BLD.levels.flatMap((L) => L.foot.map((f) => [f[0] - 1.2, f[1] + 1.2, f[2] - 1.2, f[3] + 1.2, f[4] + (ROOF_RISE[f[5]] ?? 0.6) + 1]));
function roofOver(x, z) { let t = -1e9; for (const b of DRONE_BOX) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && b[4] > t) t = b[4]; return t; }
function flySpeed(h) { return 8 + 1492 * Math.pow(clamp(h / 3000, 0, 1), 1.5); } // m/s: 8 near the ground, 1500 at 3000 m
function enterFlyState(prev) {
  const p = camera.position; fly.x = p.x; fly.y = p.y; fly.z = p.z; fly.vx = fly.vy = fly.vz = 0; fly.pad = 0; fly.mul = 1;
  if (prev === 'walk') {
    fly.yaw = walk.yaw; fly.pitch = walk.pitch; fly.y += 3;
    const roof = roofOver(fly.x, fly.z); if (fly.y < roof) { fly.y = roof + 9; fly.pitch = -0.45; } // from indoors: up above the roof
  } else {
    camera.getWorldDirection(_dir);
    fly.yaw = Math.atan2(-_dir.x, -_dir.z); fly.pitch = Math.asin(clamp(_dir.y, -1, 1));
  }
  cancelFlight(); controls.autoRotate = false;
  flyClamp(); applyFlyCamera();
}
function leaveFlyState(next) { // the camera stays where it is; the orbit target goes a little way ahead of it
  fly.cine = null; fly.pad = 0; fly.vx = fly.vy = fly.vz = 0; walk.keys = {};
  if (next === 'orbit') {
    camera.getWorldDirection(_dir);
    const d = clamp(fly.y - terrH(fly.x, fly.z), 60, 900);
    controls.target.set(fly.x + _dir.x * d, 0, fly.z + _dir.z * d);
    controls.target.y = terrH(controls.target.x, controls.target.z);
  }
}
function flyClamp() {
  fly.x = clamp(fly.x, TRAVEL_RECT.x0, TRAVEL_RECT.x1); fly.z = clamp(fly.z, TRAVEL_RECT.z0, TRAVEL_RECT.z1);
  const lo = Math.max(terrH(fly.x, fly.z) + minClear(fly.x, fly.z), roofOver(fly.x, fly.z));
  if (fly.y < lo) { fly.y = lo; if (fly.vy < 0) fly.vy = 0; }
  if (fly.y > FLY_MAX_Y) { fly.y = FLY_MAX_Y; if (fly.vy > 0) fly.vy = 0; }
  if (!(Number.isFinite(fly.x) && Number.isFinite(fly.y) && Number.isFinite(fly.z))) { fly.x = SCHOOL_AT.x; fly.z = SCHOOL_AT.z; fly.y = 80; fly.vx = fly.vy = fly.vz = 0; }
}
function applyFlyCamera() {
  camera.position.set(fly.x, fly.y, fly.z);
  camera.rotation.set(fly.pitch, fly.yaw, 0, 'YXZ');
}
function cancelCine() { if (fly.cine) { fly.cine = null; fly.vx = fly.vy = fly.vz = 0; } }
const wrapPi = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));
function stepFly(dt) {
  const k = walk.keys;
  const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + walk.jy;
  const s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + walk.jx;
  const u = (k.Space || k.KeyE ? 1 : 0) - (k.KeyC || k.KeyQ ? 1 : 0) + fly.pad;
  const input = Math.abs(f) + Math.abs(s) + Math.abs(u) > 0.05;
  if (fly.cine && input) cancelCine();
  if (fly.cine) stepCine(dt);
  else {
    const gnd = terrH(fly.x, fly.z), h = Math.max(fly.y - gnd, 0);
    const boost = k.ShiftLeft || k.ShiftRight || walk.boost ? 3 : 1;
    const base = flySpeed(h) * fly.mul * boost;
    const cp = Math.cos(fly.pitch), fx = -Math.sin(fly.yaw) * cp, fy = Math.sin(fly.pitch), fz = -Math.cos(fly.yaw) * cp, rx = Math.cos(fly.yaw), rz = -Math.sin(fly.yaw);
    let mx = fx * f + rx * s, my = fy * f + u, mz = fz * f + rz * s;
    const mag = Math.hypot(mx, my, mz); if (mag > 1) { mx /= mag; my /= mag; mz /= mag; }
    const a = 1 - Math.exp(-dt * (input ? 2.6 : 4.5));
    fly.vx += (mx * base - fly.vx) * a; fly.vy += (my * base - fly.vy) * a; fly.vz += (mz * base - fly.vz) * a;
    const L = Math.hypot(fly.vx, fly.vy, fly.vz) * dt, n = Math.max(1, Math.ceil(L / 25));
    for (let i = 0; i < n; i++) {
      const nx = fly.x + fly.vx * dt / n, nz = fly.z + fly.vz * dt / n;
      if (fly.y < roofOver(nx, fly.z)) fly.vx = 0; else fly.x = nx;
      if (fly.y < roofOver(fly.x, nz)) fly.vz = 0; else fly.z = nz;
      fly.y += fly.vy * dt / n; flyClamp();
    }
  }
  flyClamp(); applyFlyCamera();
  // the near plane grows with height so distant land does not flicker
  const wantNear = clamp(0.3 + Math.max(fly.y - terrH(fly.x, fly.z), 0) * 0.004, 0.3, 16);
  if (Math.abs(wantNear - camera.near) > camera.near * 0.2) { camera.near = wantNear; camera.updateProjectionMatrix(); }
  fly.hudT -= dt; if (fly.hudT <= 0) { fly.hudT = 0.25; updateFlyHud(); }
}
function updateFlyHud() {
  const asl = fly.y - SEA_Y + GEO.drop(fly.x, fly.z), r = fromSchool(fly.x, fly.z);
  const np = nearestNamed(fly.x, fly.z);
  const main = r.d < 250 ? 'Above the school' : np && Math.hypot(np.x - fly.x, np.z - fly.z) < 20000 ? 'Near ' + (np.ga || np.en) + (np.ga && np.en && np.ga !== np.en ? ` (${np.en})` : '') : 'Over Galway Bay and Connemara';
  const sub = `${Math.round(asl)} m above sea level · ${r.d < 250 ? 'Coláiste Cholmcille' : `${fmtDist(r.d)} ${r.name} of the school`}${fly.mul !== 1 ? ` · speed ×${fly.mul < 1 ? fly.mul.toFixed(2) : fly.mul.toFixed(1)}` : ''}`;
  const key = main + '|' + sub;
  if (key !== fly.hudKey) { fly.hudKey = key; $('flyMain').textContent = main; $('flySub').textContent = sub; }
}
function flySpeedWheel(dy) { // the wheel sets the speed (a factor on the speed that goes with the height)
  fly.mul = clamp(fly.mul * (dy > 0 ? 0.85 : 1 / 0.85), 0.1, 8);
  if (Math.abs(fly.mul - 1) < 0.07) fly.mul = 1;
  fly.hudT = 0;
}

// ---- cinematic flights: short hops arc smoothly, long ones rise, cross and descend in 3 to 6 seconds ----
function startCine(pose) {
  const d = Math.hypot(pose.x - fly.x, pose.z - fly.z), d3 = Math.hypot(d, pose.y - fly.y);
  fly.vx = fly.vy = fly.vz = 0;
  if (REDUCED_MOTION) { Object.assign(fly, { x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, pitch: pose.pitch, cine: null }); flyClamp(); applyFlyCamera(); return; }
  const dur = d3 < 1500 ? clamp(1.8 + d3 / 1500 * 1.4, 1.8, 3.2) : clamp(3 + Math.log2(d3 / 1500) * 0.55, 3, 6);
  const arc = d3 < 1500 ? Math.min(80, d3 * 0.08) : Math.min(d3 * 0.3, 3200);
  fly.cine = { t: 0, dur, arc, x0: fly.x, y0: fly.y, z0: fly.z, yaw0: fly.yaw, pitch0: fly.pitch, dyaw: wrapPi(pose.yaw - fly.yaw), pose };
}
function stepCine(dt) {
  const c = fly.cine; c.t += dt;
  const k = clamp(c.t / c.dur, 0, 1), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, P = c.pose;
  fly.x = lerp(c.x0, P.x, e); fly.z = lerp(c.z0, P.z, e);
  fly.y = lerp(c.y0, P.y, e) + Math.sin(Math.PI * e) * c.arc;
  fly.yaw = c.yaw0 + c.dyaw * e; fly.pitch = lerp(c.pitch0, P.pitch, e);
  if (k >= 1) { fly.cine = null; fly.x = P.x; fly.y = P.y; fly.z = P.z; fly.yaw = P.yaw; fly.pitch = P.pitch; }
}
// where the camera stands for a place, and where it looks
function viewPose(p) {
  const s = p, g = terrH(s.x, s.z), v = p.view;
  const d = GEO.dir(v.az);
  let cx = clamp(s.x + d[0] * v.dist, TRAVEL_RECT.x0, TRAVEL_RECT.x1), cz = clamp(s.z + d[1] * v.dist, TRAVEL_RECT.z0, TRAVEL_RECT.z1);
  const cy = clamp(Math.max(g + v.alt, terrH(cx, cz) + minClear(cx, cz) + 8), -20, FLY_MAX_Y);
  let lx = s.x, lz = s.z, ly = g + (v.up || 0);
  if (v.look) { const l = GEO.dir(v.look.az); lx = s.x + l[0] * v.look.dist; lz = s.z + l[1] * v.look.dist; ly = terrH(lx, lz) + (v.look.up || 0); }
  const dx = lx - cx, dz = lz - cz;
  return { x: cx, y: cy, z: cz, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(ly - cy, Math.hypot(dx, dz)) };
}
function travelTo(i) {
  const p = TRAVEL[i]; if (!p) return;
  closePanels();
  if (p.back) { $('placeCard').hidden = true; if (MODE === 'fly') setMode('orbit', true); else selectPlace(0); return; }
  showTravelCard(i);
  if (MODE !== 'fly') setMode('fly', false);
  startCine(viewPose(p));
}
let travelNow = -1;
function showTravelCard(i) {
  const p = TRAVEL[i]; travelNow = i;
  const card = $('placeCard'); card.dataset.kind = 'travel';
  $('pcEyebrow').textContent = `Travel · ${fmtDist(p.rel.d)} ${p.rel.name} of the school`;
  $('pcTitle').textContent = p.ga; $('pcTitle').lang = 'ga';
  $('pcIrish').textContent = p.en; $('pcIrish').lang = 'en';
  $('pcText').textContent = p.text;
  const ul = $('pcList'); ul.replaceChildren();
  if (p.lat !== undefined) for (const f of [`${fmtDist(p.rel.d)} from the school, bearing ${Math.round(p.rel.b)}° (${p.rel.name})`, fmtLL(p.lat, p.lon)]) { const li = document.createElement('li'); li.textContent = f; ul.appendChild(li); }
  $('pcWalk').textContent = 'Walk here'; $('pcWalk').hidden = !(p.walk && inNear(p.x, p.z));
  card.hidden = false;
  PLACES.forEach((q) => q.btn && q.btn.removeAttribute('aria-current'));
  TRAVEL.forEach((q, k) => q.btn && q.btn.setAttribute('aria-current', String(k === i)));
}
function travelStep(d) { travelTo((travelNow + d + TRAVEL.length - 1) % (TRAVEL.length - 1)); } // the card cycles through the places, not "back"
function travelWalkHere() {
  const p = TRAVEL[travelNow]; if (!p) return;
  const yaw = Math.atan2(-(GEO.dir(p.view.look ? p.view.look.az : 0)[0]), -(GEO.dir(p.view.look ? p.view.look.az : 0)[1]));
  startWalk(p.x, p.z, yaw);
}
function buildTravelList() {
  const ul = $('travelList');
  TRAVEL.forEach((p, i) => {
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button';
    const ref = document.createElement('span'); ref.className = 'ref'; ref.textContent = p.back ? '★' : String(i + 1);
    const nm = document.createElement('span'); nm.className = 'nm'; nm.lang = 'ga'; nm.textContent = p.ga;
    const en = document.createElement('span'); en.className = 'ga'; en.lang = 'en'; en.textContent = p.back ? p.en : `${p.en} · ${fmtDist(p.rel.d)} ${p.rel.name}`;
    b.append(ref, nm, en);
    b.addEventListener('click', () => travelTo(i));
    li.appendChild(b); ul.appendChild(li); p.btn = b;
  });
}
buildTravelList();

// ---- orbit view: the target moves anywhere inside the detailed square, the camera stays above the land ----
function orbitLimits() {
  const t = controls.target, m = 40, p = camera.position;
  t.x = clamp(t.x, NEAR.cx - NEAR.h + m, NEAR.cx + NEAR.h - m); t.z = clamp(t.z, NEAR.cz - NEAR.h + m, NEAR.cz + NEAR.h - m);
  const g = terrH(t.x, t.z); t.y = clamp(t.y, Math.min(g, -3) - 3, Math.max(g, 40) + 60);
  if (p.y > FLY_MAX_Y) p.y = FLY_MAX_Y;
}

// ---- touch buttons ----
(() => {
  const hold = (btn, val) => {
    const on = (e) => { fly.pad = val; cancelCine(); btn.setPointerCapture && e.pointerId !== undefined && btn.setPointerCapture(e.pointerId); };
    const off = () => { if (fly.pad === val) fly.pad = 0; };
    btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointercancel', off); btn.addEventListener('lostpointercapture', off);
    btn.addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); fly.pad = val; cancelCine(); } });
    btn.addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'Enter') off(); });
    btn.addEventListener('blur', off);
  };
  hold($('padUp'), 1); hold($('padDown'), -1);
  $('btnBoost').addEventListener('click', () => { walk.boost = !walk.boost; $('btnBoost').setAttribute('aria-pressed', String(walk.boost)); });
  $('modeFly').addEventListener('click', () => { if (MODE === 'fly') setMode('orbit'); else setMode('fly'); });
  $('btnFlyLeave').addEventListener('click', () => setMode('orbit'));
})();

// ---- place names drawn over the view ----
const GEO_LABELS = { els: [], max: 22, frame: 0, rects: [], rectT: 0, cand: [], sel: [], any: false };
for (let i = 0; i < GEO_LABELS.max; i++) {
  const el = document.createElement('div'); el.className = 'geo-label'; el.hidden = true; el.setAttribute('aria-hidden', 'true');
  const a = document.createElement('span'), b = document.createElement('i'); el.append(a, b); $('labels').appendChild(el);
  GEO_LABELS.els.push({ el, a, b, owner: null, shown: false, op: -1 });
}
function obstacleRects() {
  const now = performance.now(), R = GEO_LABELS;
  if (now - R.rectT < 400) return R.rects;
  R.rectT = now; R.rects = [];
  for (const sel of ['.brand', '.actions', '.dock', '#compass', '#floorBar', '#walkHud', '#flyHud', '#liftPanel', '#tourCaption', '#joystick', '#touchPad', '.panel:not([hidden])', '#placeCard:not([hidden])', '#walkHint:not([hidden])']) {
    const el = document.querySelector(sel); if (!el || el.hidden || el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
    const r = el.getBoundingClientRect(); if (r.width && r.height) R.rects.push([r.left - 6, r.right + 6, r.top - 4, r.bottom + 4]);
  }
  return R.rects;
}
function geoLabelsWanted() {
  if (!REGION || !LABELS_ON || !NAMED.length || MODE === 'tour' || CUT.level !== 'all') return false;
  if (MODE === 'walk' && insideFoot(walk.x, walk.z)) return false; // off while you are inside the building
  return true;
}
const _gp = new THREE.Vector3(), _gray = new THREE.Ray(), _ghit = new THREE.Vector3();
function labelVisible(cx, cy, cz, x, y, z, d) { // is the point hidden behind the land? a few samples along the sight line
  // the school itself hides what is behind it
  _gray.origin.set(cx, cy, cz); _gray.direction.set(x - cx, y - cy, z - cz).normalize();
  if (_gray.intersectBox(IBOX, _ghit)) return false;
  if (d < 400) return true;
  const n = 12;
  for (let i = 1; i < n; i++) {
    const t = i / n, px = cx + (x - cx) * t, pz = cz + (z - cz) * t, py = cy + (y - cy) * t;
    if (terrH(px, pz) > py + 3 + d * 0.004) return false;
  }
  return true;
}
function selectGeoLabels() {
  const G = GEO_LABELS, w = window.innerWidth, h = window.innerHeight, cp = camera.position, cand = G.cand; cand.length = 0;
  const onFoot = MODE === 'walk'; // townland names would lie across the houses and hedges in front of them
  for (const p of NAMED) {
    if (onFoot && p.rank < 60 || onFoot && p.cls === 'village') continue;
    const dx = p.x - cp.x, dz = p.z - cp.z, d2 = dx * dx + dz * dz;
    if (d2 > p.max * p.max || d2 < 150 * 150) continue;
    const d = Math.sqrt(d2), g = terrH(p.x, p.z);
    p.wy = g + 8 + d * 0.01;
    _gp.set(p.x, p.wy, p.z).project(camera);
    if (_gp.z > 1 || _gp.z < -1) continue;
    const sx = (_gp.x * 0.5 + 0.5) * w, sy = (-_gp.y * 0.5 + 0.5) * h;
    if (sx < 30 || sx > w - 30 || sy < 40 || sy > h - 30) continue;
    p.sx = sx; p.sy = sy; p.d = d; cand.push(p);
  }
  cand.sort((a, b) => (b.rank - a.rank) || (a.d - b.d));
  const placed = obstacleRects().slice(), sel = G.sel; sel.length = 0;
  for (const L of labelEls) if (L.vis) placed.push([L.x - (L.w || 150) / 2 - 4, L.x + (L.w || 150) / 2 + 4, L.y - (L.h || 40) - 2, L.y + 2]);
  let tests = 0;
  for (const p of cand) {
    if (sel.length >= G.max || tests > 70) break;
    const two = p.ga && p.en && p.ga !== p.en, tw = Math.max(p.ga.length, p.en.length, 3) * 6.6 + 12, th = two ? 30 : 17;
    const r = [p.sx - tw / 2, p.sx + tw / 2, p.sy - th, p.sy];
    if (placed.some((q) => r[0] < q[1] && r[1] > q[0] && r[2] < q[3] && r[3] > q[2])) continue;
    tests++;
    if (!labelVisible(cp.x, cp.y, cp.z, p.x, p.wy, p.z, p.d)) continue;
    placed.push(r); sel.push(p);
  }
  // keep a label in its slot while it stays selected, so text does not flicker between elements
  for (const S of G.els) { if (S.owner && !sel.includes(S.owner)) { S.owner.slot = -1; S.owner = null; } }
  for (const p of sel) {
    if (p.slot >= 0 && G.els[p.slot].owner === p) continue;
    const S = G.els.find((q) => !q.owner); if (!S) break;
    S.owner = p; p.slot = G.els.indexOf(S);
    const two = p.ga && p.en && p.ga !== p.en;
    S.a.textContent = p.ga || p.en; S.b.textContent = two ? p.en : ''; S.b.hidden = !two;
    S.el.className = 'geo-label' + (p.cls === 'peak' ? ' is-peak' : p.cls === 'island' ? ' is-island' : '');
    if (p.ga) S.a.lang = 'ga'; else S.a.lang = 'en';
  }
}
function updateGeoLabels() {
  const G = GEO_LABELS;
  if (!geoLabelsWanted()) { if (G.any) { for (const S of G.els) { S.el.hidden = true; S.shown = false; if (S.owner) { S.owner.slot = -1; S.owner = null; } } G.any = false; } return; }
  G.any = true; camera.updateMatrixWorld(); G.frame++;
  if (G.frame % 4 === 1) selectGeoLabels();
  const w = window.innerWidth, h = window.innerHeight;
  for (const S of G.els) {
    const p = S.owner;
    if (!p) { if (S.shown) { S.el.hidden = true; S.shown = false; } continue; }
    _gp.set(p.x, p.wy, p.z).project(camera);
    const sx = (_gp.x * 0.5 + 0.5) * w, sy = (-_gp.y * 0.5 + 0.5) * h;
    if (_gp.z > 1 || sx < -50 || sx > w + 50 || sy < -30 || sy > h + 30) { if (S.shown) { S.el.hidden = true; S.shown = false; } continue; }
    S.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`;
    const op = (1 - 0.7 * smoothstep(0.25, 1, p.d / p.max)).toFixed(2);
    if (op !== S.op) { S.el.style.opacity = op; S.op = op; }
    if (!S.shown) { S.el.hidden = false; S.shown = true; }
  }
}
HOOK.frame.push(updateGeoLabels);


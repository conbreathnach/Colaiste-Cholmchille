// ---------------------------------------------------------------------------
// Start-up and render loop
// ---------------------------------------------------------------------------
let SKY = null;
const clock = new THREE.Clock();
let elapsed = 0, FRAME_NO = 0, lastEnvT = -1;

// Parts the school can do without: if one of them fails, the console says so and everything else carries on.
// The checks (tools/smoke.cjs, tools/devices.cjs) fail a build as soon as anything is in this list.
const BROKEN = window.__broken = [];
function optional(name, fn, a, b) {
  if (BROKEN.includes(name)) return;
  try { fn(a, b); } catch (e) { BROKEN.push(name); console.error('left out:', name, e); if (SCHOOL_PARTS[name]) try { SCHOOL_PARTS[name](); } catch (e2) { console.error(e2); } }
}
// what has to disappear when a part fails half-way
const SCHOOL_PARTS = {
  people: () => { for (const k in PM) PM[k].visible = false; if (PEOPLE.ballMesh) PEOPLE.ballMesh.visible = false; PEOPLE_ON = false; },
  traffic: () => { if (CARS.group) CARS.group.visible = false; TRAFFIC_ON = false; },
};

async function init() {
  try {
    progress('Mixing the materials…', 0.05); await nextFrame();
    buildMaterials();
    try { await Promise.race([Promise.all([document.fonts.load('400 80px "Uncial Antiqua"'), document.fonts.load('600 24px "IBM Plex Sans"'), document.fonts.load('400 16px "IBM Plex Sans"')]), new Promise((r) => setTimeout(r, 1800))]); } catch (e) { /* fallback font */ }
    definePrefabs(); for (const f of HOOK.prefabs) f();
    TEX.sign = texSign('Coláiste Cholmcille', '400 80px "Uncial Antiqua", "Iowan Old Style", Georgia, serif', '#17324d'); // on the white wall of the atrium
    progress('Shaping the land down to Galway Bay…', 0.14); await nextFrame();
    await loadNear(); buildTerrain(); buildLandMesh(); buildNearWater(); nearMaterial(); followViewer(true); buildHorizon(); SKY = buildSky();
    progress('Laying the R336, lane and plaza…', 0.3); await nextFrame();
    flatLevels(true); buildCommon(); buildSiteWorks(); LEVELS.old = true; buildBefore(); LEVELS.old = false; flatLevels(false); // built on the flat reference, lifted to the real levels (39-levels.js)
    progress('Raising the walls of all three floors…', 0.42); await nextFrame();
    buildNewBuild();
    progress('Fitting out the classrooms, labs and hall…', 0.56); await nextFrame();
    buildExisting();
    buildWalkData();
    progress('Fitting out every room: desks, lockers, toilets, labs…', 0.6); await nextFrame();
    optional('furniture', furnishAll);
    flatLevels(true); optional('site details', buildSiteDetail);
    optional('drains', buildDrainageDetail); flatLevels(false); HOOK.site.forEach((f, i) => optional('extra ' + i, f));
    buildProps(); optional('soft shading', buildContact);
    optional('doors', prepDoors);
    progress('Building the neighbours and stone walls…', 0.7); await nextFrame();
    progress('Planting trees…', 0.8); await nextFrame();
    optional('trees', buildTrees);
    progress('Filling the yard with students…', 0.88); await nextFrame();
    optional('people', buildCrowd); optional('traffic', buildTraffic);
    optional('people switch', applyActorVisibility);
    optional('labels', buildLabels); optional('place list', buildPlaceList); optional('room names', buildRoomTags);
    applyTime(15);
    optional('sky reflections', updateEnv, SKY);
    interiorBox();
    optional('views', ringMeshes); // the big meshes are drawn only as far as they are in view (88-ring.js)
    progress('Ready', 1);
    $('nDoors').textContent = SCHOOL.doors.length; $('nWindows').textContent = BLD.levels.reduce((n, L) => n + L.windows.length, 0); // the figures in the About panel
    // compile every shader up front (interiors included) so nothing stalls when it first appears
    camera.layers.enable(INTERIOR_LAYER);
    renderer.compile(scene, camera); renderer.compile(FAR.scene, FAR.camera);
    setInteriors(true); updateInteriors();
    await nextFrame();
    clock.start();
    renderer.setAnimationLoop(frame);
    await firstPicture();
    document.getElementById('loader').classList.add('done');
    setTimeout(() => { document.getElementById('loader').hidden = true; }, 700);
    window.__ready = true;
    try { for (const f of HOOK.world) await f(); } catch (e) { console.error(e); } // the school stays usable if the wider world fails
    window.__worldReady = true;
  } catch (err) {
    console.error(err); window.__bootError = window.__bootError || String((err && err.message) || err);
    const el = document.getElementById('loadError');
    el.hidden = false;
    el.textContent = `Something went wrong while building the model. Reload the page to try again. (${window.__bootError.slice(0, 120)})`; // the cause, so a picture of this page is enough to find it
  }
}

// two frames drawn and finished by the graphics card: the loading screen never uncovers an empty sky, however slow the computer
async function firstPicture() {
  const t = performance.now(), gl = renderer.getContext(); while (FRAME_NO < 2 && performance.now() - t < 30000) await nextFrame();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}
// a moving part that fails while the model runs is switched off instead of freezing the picture
function failed(name, e) { if (!BROKEN.includes(name)) { BROKEN.push(name); console.error('switched off:', name, e); if (SCHOOL_PARTS[name]) SCHOOL_PARTS[name](); } }
let FPSNOW = 0;
function frame() {
  const dt0 = clock.getDelta(); FPSNOW = FPSNOW * 0.9 + (1 / Math.max(dt0, 1e-3)) * 0.1;
  governResolution(dt0); // before anything is drawn: a new size empties the canvas, and after drawing that showed as a blank flash
  const dt = Math.min(dt0, 0.1);
  elapsed += dt; FRAME_NO++;
  if (MODE === 'walk') stepWalk(dt);
  else if (MODE === 'fly') stepFly(dt);
  else {
    stepFlight(dt);
    stepTour(dt);
    if (MODE === 'orbit' && !flight) controls.update(dt);
    // keep the orbit target and camera sensible: the target stays inside the detailed square, the camera above the land
    if (!flight) orbitLimits();
    const gy = terrH(camera.position.x, camera.position.z) + 1.2;
    if (camera.position.y < gy) camera.position.y = gy;
    camera.lookAt(controls.target);
  }
  updateInteriors(); // before the people update, so indoor people are posed before they are drawn
  try { updateDoors(dt, walk.x, walk.z, walk.y, MODE === 'walk'); updateLifts(dt); } catch (e) { failed('doors', e); }
  if (PEOPLE_ON && !BEFORE) try { updatePeople(dt, elapsed); updateBall(dt); } catch (e) { failed('people', e); }
  if (TRAFFIC_ON) try { updateVehicles(dt); } catch (e) { failed('traffic', e); }
  // water and sky
  TEX.waterN.offset.x = elapsed * 0.004; TEX.waterN.offset.y = elapsed * 0.0025;
  skyUniforms.uTime.value = elapsed;
  SKY.position.copy(camera.position);
  // the sky reflection map is rebuilt at most ~3 times a second while the time slider moves
  if (envDirty && elapsed - lastEnvT > 0.3) { updateEnv(SKY); lastEnvT = elapsed; }
  for (let i = 0; i < HOOK.frame.length; i++) if (HOOK.frame[i]) try { HOOK.frame[i](dt, elapsed); } catch (e) { failed('moving part ' + i, e); HOOK.frame[i] = null; }
  stepViewShift(dt);
  updateLabels();
  updateRoomTags();
  updateCompass();
  // shadows only move with the sun or when the scene changes, so the shadow map is redrawn on demand
  if (SHADOW_FRAMES > 0) { renderer.shadowMap.needsUpdate = true; SHADOW_FRAMES--; }
  renderWorld(); // the school and the wider world (31-far.js)
}

// ---- interiors: only drawn when you are inside, close by, or a floor is cut away ----
const IBOX = new THREE.Box3();
let INTERIOR_ON = true;
function interiorBox() { IBOX.makeEmpty(); for (const g of [G.newBuild, G.existing]) IBOX.expandByObject(g); }
function setInteriors(on) {
  INTERIOR_ON = on;
  if (on) camera.layers.enable(INTERIOR_LAYER); else camera.layers.disable(INTERIOR_LAYER);
  glassForInteriors();
}
function updateInteriors() {
  const want = MODE === 'walk' || CUT.level !== 'all' || IBOX.distanceToPoint(camera.position) < (INTERIOR_ON ? 46 : 34);
  if (want !== INTERIOR_ON) setInteriors(want);
  propVisibility();
}
// clear glass with rooms behind it; tinted glass, warmly lit after dusk, when the rooms are not drawn
function glassForInteriors() {
  const g = MAT.winGlass; if (!g) return;
  g.opacity = INTERIOR_ON ? 0.28 : 0.8;
  g.color.set(INTERIOR_ON ? 0x9fb6bd : 0x5b6e76);
  g.emissive.set(0xffd9a8);
  g.emissiveIntensity = INTERIOR_ON ? 0 : 0.55 * DUSK;
}

// ---- resolution governor: render fewer pixels when frames run slow, more when there is headroom ----
const QUALITY = { mode: 'auto', cap: PIXEL_RATIO_MAX, min: 0.6 };
const RES = { warm: 0, t: 0, n: 0, upBlock: 0, undo: 0, undoFps: 0, stuck: false };
function setRatio(r) { renderer.setPixelRatio(r); onResize(); }
function setQuality(mode, save = true) {
  const dpr = window.devicePixelRatio || 1;
  QUALITY.mode = mode;
  if (mode === 'smooth') Object.assign(QUALITY, { cap: Math.min(0.8, dpr), min: 0.5 });
  else if (mode === 'sharp') Object.assign(QUALITY, { cap: Math.min(dpr, 2), min: Math.min(dpr, 1) });
  else Object.assign(QUALITY, { cap: PIXEL_RATIO_MAX, min: 0.6 });
  Object.assign(RES, { warm: 0, t: 0, n: 0, upBlock: 0, undo: 0, stuck: false });
  setRatio(mode === 'sharp' ? QUALITY.cap : Math.min(QUALITY.cap, Math.max(QUALITY.min, renderer.getPixelRatio())));
  for (const [id, m] of [['qSmooth', 'smooth'], ['qAuto', 'auto'], ['qSharp', 'sharp']]) { const b = document.getElementById(id); if (b) b.setAttribute('aria-pressed', String(m === mode)); }
  if (save) { try { localStorage.setItem('cc-quality', mode); } catch (e) { /* storage unavailable */ } }
}
function governResolution(dt) {
  RES.warm += dt; if (RES.warm < 2.5) return; // ignore start-up hitches
  RES.t += dt; RES.n++;
  if (RES.t < 1.2 || document.hidden) return;
  const fps = RES.n / RES.t;
  RES.upBlock -= RES.t; RES.t = 0; RES.n = 0;
  const cur = renderer.getPixelRatio();
  // a cut that bought nothing (a capped frame rate, or a slow CPU rather than GPU): undo it and stop cutting
  if (RES.undo) { if (fps < RES.undoFps * 1.08) { RES.stuck = true; setRatio(RES.undo); RES.upBlock = 30; } RES.undo = 0; return; }
  if (fps < 45 && !RES.stuck && cur > QUALITY.min + 0.01) {
    RES.undo = cur; RES.undoFps = fps; RES.upBlock = 12;
    setRatio(Math.max(QUALITY.min, cur * (fps < 30 ? 0.75 : 0.87)));
  } else if (fps > 57 && RES.upBlock <= 0 && cur < QUALITY.cap - 0.01) {
    setRatio(Math.min(QUALITY.cap, cur * 1.12)); RES.upBlock = 4;
  }
}
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  setLens();
  renderer.setSize(w, h, false);
}
window.addEventListener('resize', onResize);
onResize();
{ const s = shotOf(PLACES[0]); camera.position.set(...s.cam); controls.target.set(...s.tgt); }
init();
for (const [id, m] of [['qSmooth', 'smooth'], ['qAuto', 'auto'], ['qSharp', 'sharp']]) { const b = document.getElementById(id); if (b) b.addEventListener('click', () => setQuality(m)); }
{ let q = null; try { q = localStorage.getItem('cc-quality'); } catch (e) { /* storage unavailable */ } setQuality(q === 'smooth' || q === 'sharp' ? q : 'auto', false); }
window.__scene = scene; window.__cam = camera; window.__renderer = renderer; window.__THREE = THREE; window.__PROP = PROP;
window.__renderInfo = () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geoms: renderer.info.memory.geometries, tex: renderer.info.memory.textures, dpr: renderer.getPixelRatio() });
window.__view = (cam, tgt, labels = false) => { setMode('orbit', false); cancelFlight(); controls.autoRotate = false; camera.position.set(...cam); controls.target.set(...tgt); controls.update(); LABELS_ON = labels; };
window.__dbg = { groundsName, bakeFigure, propTop, updatePeople, siteBlocked, WALKERS, FIG, MAT, TREE_SITE, TREE_CTX, TREE_LOG, PEOPLE, SEATS, zipFiles, wallAt, heightAt, canStand, insideFoot, walkY, groundHeight, terrainY, roomAt, SCHOOL, BLD, WK, fps: () => FPSNOW,
  fixRatio: (r) => { QUALITY.cap = QUALITY.min = r; RES.stuck = true; setRatio(r); } };
window.__app = { selectPlace, applyTime, setBefore, startWalk, setMode, closePanels, startTour, setHighlight, setCut, hideCard: () => { document.getElementById('placeCard').hidden = true; },
  walkState: () => ({ x: walk.x, z: walk.z, y: walk.y, room: (roomAt(walk.x, walk.z, walk.y) || {}).name }), press: (code, on) => { walk.keys[code] = on; },
  look: (yaw, pitch) => { walk.yaw = yaw; walk.pitch = pitch; },
  flyAt: (x, z, h, bearing, pitch) => { const [dx, dz] = GEO.dir(bearing); __app.flyPose({ x, z, y: terrH(x, z) + h, yaw: Math.atan2(-dx, -dz), pitch: pitch * Math.PI / 180 }); }, // true bearing, degrees
  flyPose: (p) => { setMode('fly', false); Object.assign(fly, p, { vx: 0, vy: 0, vz: 0, cine: null }); applyFlyCamera(); }, travelPose: (i) => __app.flyPose(viewPose(TRAVEL[i])),
  sim: (secs, key = 'KeyW') => { walk.keys[key] = true; const dt = 1 / 30; for (let t = 0; t < secs; t += dt) { stepWalk(dt); updateDoors(dt, walk.x, walk.z, walk.y, true); updateLifts(dt); } walk.keys[key] = false; return { x: walk.x, z: walk.z, y: walk.y }; }, stats: () => ({ doors: SCHOOL.doors.length, rooms: SCHOOL.rooms.length, surfaces: SCHOOL.surfaces.length, seats: SEATS.length, people: PEOPLE.length, props: PROP.items.length, propTris: PROP.tris, lockers: PROP.lockers, signs: SIGN.quads.length, lights: SCHOOL.lightCount }) };

Object.assign(window.__dbg, { WGRID, demY, farY, FAR, GEO, groundAt }); // the wider world
window.__perf = () => {
  const r = renderer;
  r.shadowMap.needsUpdate = true;
  const t0 = performance.now();
  if (typeof updatePeople === 'function') updatePeople(1 / 60, 10);
  const tPeople = performance.now() - t0;
  const t1 = performance.now();
  renderWorld();
  const tRender = performance.now() - t1;
  const info = { calls: r.info.render.calls, tris: r.info.render.triangles, programs: r.info.programs.length, geoms: r.info.memory.geometries, tex: r.info.memory.textures, dpr: r.getPixelRatio(), tPeopleMs: +tPeople.toFixed(2), tRenderCpuMs: +tRender.toFixed(1) };
  r.shadowMap.needsUpdate = false; renderWorld();
  info.mainCalls = r.info.render.calls; info.mainTris = r.info.render.triangles; info.farCalls = FAR.calls; info.farTris = FAR.tris;
  if (window.__perfList) { // which meshes the shadow pass draws
    const L = []; const lt = sun.shadow.camera; const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(lt.projectionMatrix, lt.matrixWorldInverse));
    scene.traverseVisible((o) => { if (o.isMesh && o.castShadow && o.layers.test(camera.layers) && (!o.frustumCulled || fr.intersectsObject(o))) L.push(o.name || (o.parent && o.parent.name) || '?'); });
    info.shadowList = L;
  }
  let meshes = 0, casters = 0; scene.traverse((o) => { if (o.isMesh && o.visible) { meshes++; if (o.castShadow) casters++; } });
  return Object.assign(info, { meshes, casters, people: PEOPLE.length, interiors: INTERIOR_ON, peopleDrawn: FIG.drawn });
};
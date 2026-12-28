// ---------------------------------------------------------------------------
// Places, labels, camera modes, settings, export
// ---------------------------------------------------------------------------
const PLACES = [
  { id: 'overview', name: 'Overview', ga: 'Radharc ón aer', cam: [-14, 30, 58], tgt: [45, 4, -20], tall: { cam: [-34, 40, 52], tgt: [38, -4, -22] },
    walk: { x: 27.5, z: 7.0, y: 0.1, yaw: 0 },
    text: 'The finished campus from above the R336, looking south towards Galway Bay. The new building sits behind the 1955 school house and wraps around the hall and a courtyard.',
    facts: ['4,368 m² extension over 3 levels', '1,184 m² of older buildings refurbished', 'Room for 250 students'] },
  { id: 'plaza', name: 'Entrance plaza', ga: 'Plás an phríomhbhealaigh isteach', isNew: true, anchor: [27, 2.6, -2], cam: [14, 6.5, 26], tgt: [30, 3.5, -8],
    walk: { x: 27.5, z: 7.0, y: 0.1, yaw: 0 },
    text: 'A large paved plaza links the 1955 school house to the new building and becomes the school’s new civic front door, behind new railings and gates.',
    facts: ['Main entrance in the glazed link beside the old school', 'Two rows of trees, new railings and gates (grid 04–06)', 'Sheltered bike parking at each side (43 spaces required)'] },
  { id: 'entrance', name: 'Main entrance & foyer', ga: 'An príomhbhealach isteach', isNew: true, anchor: [42.1, 5.4, -10.4], cam: [27, 8, 1], tgt: [41, 2, -10.5],
    walk: { x: 35.2, z: -11.0, y: 0.1, yaw: -Math.PI / 2 },
    text: 'The glazed entrance hall (R.037) sits between the hall portico and the 1955 school. Steps and a platform lift lead up into the old building’s reception.',
    facts: ['Doors on both sides: from the plaza and from the courtyard', 'Opens south into the atrium and dining space', 'Reception (ER.013) is just inside the old school'] },
  { id: 'hall', name: 'Multi-purpose hall', ga: 'Halla ilchuspóireach', isNew: true, anchor: [26, 12, -21], cam: [2, 13, 13], tgt: [26, 6, -17],
    walk: { x: 15.2, z: -21.0, y: 0, yaw: -Math.PI / 2 },
    text: 'The hall faces the plaza behind a tall colonnade. It is open to students, staff, parents and the wider community for school and non-school events.',
    facts: ['Room R.032: 406.7 m², clear height 9.53 m', 'Clerestory glazing all round, low hipped roof', 'Two changing suites (38 m² and 36 m²), PE stores, first-aid room'] },
  { id: 'atrium', name: 'Atrium & dining', ga: 'An t-atrium', isNew: true, anchor: [43.4, 9.6, -22], cam: [70, 22, -6], tgt: [44, 2, -22],
    walk: { x: 43.4, z: -15.4, y: 0, yaw: 0 },
    text: 'The double-height heart of the school: dining tables, the student social space and the servery, with a wall of glass onto the courtyard.',
    facts: ['General purpose / dining R.001: 112 m² (120 required)', 'Student social space 34 m², counter queuing 19 m²', 'Open to the first floor above, roof-lit'] },
  { id: 'floorG', name: 'Ground floor plan', ga: 'Plean an urláir talún', cut: 'G', cam: [30, 82, 30], tgt: [44, 0, -22],
    text: 'The ground floor cut open at head height. Tap any room name to walk straight into it.',
    facts: ['Workshops, hall, changing rooms, atrium and music room', 'Reception, offices and staff room in the 1955 building', 'Special needs base, sensory room and practical activities room'] },
  { id: 'floorF', name: 'First floor plan', ga: 'Plean an chéad urláir', cut: 'F', cam: [30, 86, 30], tgt: [44, 3.8, -24],
    text: 'The first floor: classrooms, art, home economics, textiles, two science labs and the fitness suite, with voids over the hall and atrium.',
    facts: ['FFL 32.025 m OD', 'Steps down 915 mm to the first floor of the SEN wing', 'Science labs R.127 and R.128 overlook the atrium'] },
  { id: 'floorS', name: 'Second floor plan', ga: 'Plean an dara urláir', cut: 'S', cam: [44, 64, 6], tgt: [56, 7.6, -39],
    text: 'The second floor of the three-storey wing: the library and meditation room face Galway Bay, with three classrooms behind.',
    facts: ['FFL 35.850 m OD', 'Library 58.5 m², meditation room 39.4 m²', 'Three general classrooms of 58.6 m²'] },
  { id: 'library', name: 'Three-storey wing & library', ga: 'An leabharlann', isNew: true, anchor: [56, 13.6, -38], cam: [34, 20, -86], tgt: [56, 6, -40],
    walk: { x: 49.4, z: -44.6, y: 7.65, yaw: -Math.PI / 2 },
    text: 'The only three-storey part, placed where the new building meets the old, with a strong southern aspect and views of Galway Bay.',
    facts: ['Second floor (FFL 35.850 m): library 58.5 m², meditation room 39.4 m², three classrooms', 'First floor: two science labs and a science prep room', 'Butterfly roof behind a metal-clad top band, 39.9 m OD'] },
  { id: 'labs', name: 'Science labs', ga: 'Saotharlanna eolaíochta', isNew: true, anchor: [55, 9, -33], cam: [70, 14, -13], tgt: [55, 4, -33],
    walk: { x: 44.6, z: -34.0, y: 3.825, yaw: -Math.PI / 2 },
    text: 'Two science labs and a prep room on the first floor of the three-storey wing, with benches, a fume cupboard and a chemical store off the prep room.',
    facts: ['Science lab R.127 and R.128', 'Science prep R.126 links to lab R.127', 'Reached by the atrium stairs or the lift'] },
  { id: 'east', name: 'East classroom wing', ga: 'Sciathán thoir', isNew: true, anchor: [3.8, 12.6, -24], cam: [-36, 14, -6], tgt: [3, 5, -26],
    walk: { x: 9.2, z: -6.5, y: 0, yaw: 0 },
    text: 'A long two-storey wing of practical rooms facing east, with a mono-pitch roof that rises over the corridor to bring in high light.',
    facts: ['Ground floor: engineering, technology prep, construction studies', 'First floor: art, home economics, two classrooms', 'Roof rises from 8.0 m at the eaves to 10.8 m'] },
  { id: 'south', name: 'Technology wing', ga: 'Sciathán na teicneolaíochta', isNew: true, anchor: [27, 11, -45], cam: [18, 12, -80], tgt: [27, 5, -46],
    walk: { x: 26.0, z: -39.1, y: 0, yaw: Math.PI / 2 },
    text: 'The south wing looks over the playing pitch. Its roof slopes down to the south, between 10.8 m and 8.0 m.',
    facts: ['Ground floor: technology room, boiler room, store', 'First floor: textiles, a classroom and a small classroom', 'Roof-mounted solar panels (53 m²) on the flat roof behind'] },
  { id: 'old', name: '1955 school house', ga: 'Foirgneamh 1955', isNew: false, anchor: [58, 9, -2.8], cam: [64, 5, 27], tgt: [56, 3.5, 0],
    walk: { x: 46.2, z: 1.95, y: 0.76, yaw: -Math.PI / 2 },
    text: 'The original school is kept and repaired. The planners describe it as an exemplary example of authentic 1950s local dry-stone walling, typical of the Irish Free State school type.',
    facts: ['Listed on the NIAH (reg. 30409201)', 'Becomes the front office: reception, principal, meeting and staff rooms', 'The wrought-iron sign and gate piers are kept'] },
  { id: 'court', name: 'Courtyard & sculpture garden', ga: 'An clós', isNew: true, anchor: [61.5, 3.6, -18.4], cam: [79, 16, -1], tgt: [60, 1.5, -19],
    walk: { x: 50.2, z: -21.4, y: -0.1, yaw: -1.82 },
    text: 'A new outdoor space between the old and new buildings. The student social space and dining area open straight onto it.',
    facts: ['Atrium and dining R.001: 112 m², student social space 34 m²', 'Stepped granite seating around a sculpture garden', 'Granite salvaged from the demolished 1950s outbuildings'] },
  { id: 'sen', name: 'Special needs unit', ga: 'Aonad riachtanas speisialta', isNew: false, anchor: [80, 10.2, -27], cam: [110, 12, -12], tgt: [82, 4, -26],
    walk: { x: 76.5, z: -26.5, y: 0, yaw: Math.PI },
    text: 'The 1990s and 2013 two-storey extension is refurbished with new windows and cladding panels to become the special education needs unit.',
    facts: ['SEN base class and safe space 80 m², multi-sensory room', 'General learning difficulties 55.6 m², practical activities 46 m²', 'Its own sensory play area and entrance'] },
  { id: 'lane', name: 'Set-down lane & bus stop', ga: 'Lána tuirlingthe', isNew: true, anchor: [40, 3, 14], cam: [28, 19, 50], tgt: [52, 0, 12],
    text: 'A one-way lane inside the site keeps school traffic and buses off the R336. Cars come in at the eastern end, loop round a planted half roundabout and drive west along the kerb; at the western end they loop round a second one and stop at the STOP line before rejoining the road.',
    facts: ['10 set-down spaces including one accessible, with a charger at the ninth', 'Footpath crossing at the old pedestrian gate', 'Bus set-down inside the site (was on the R336)', '3 m × 160 m sightlines at both junctions', 'Planted islands at both ends, joined to the roadside verge'] },
  { id: 'car', name: 'Staff car park', ga: 'Carrchlós na foirne', isNew: true, anchor: [106, 3, -18], cam: [134, 22, 8], tgt: [106, 0, -24],
    text: 'Staff parking runs south along the Aille stream on the west side, behind a sliding gate. The old stone wall here is kept.',
    facts: ['35 spaces, two of them accessible; 45 on site with the set-down lane', 'The right of way to the field to the south is kept', 'Gas compound, ESB kiosk and caretaker’s office nearby'] },
  { id: 'pitch', name: 'Pitch & ballcourt', ga: 'Páirc imeartha', isNew: false, anchor: [44, 2.6, -82], cam: [30, 30, -142], tgt: [52, -1, -80],
    text: 'The original grass pitch is kept, with a new ballcourt beside it. A new wastewater plant and a willow-planted sand filter sit in the south-west corner.',
    facts: ['New ballcourt about 16 m × 26 m', '150 PE treatment plant with a 360 m² sand polishing filter', 'Wildflower meadow along the western edge'] },
  { id: 'bay', name: 'View to Galway Bay', ga: 'Radharc ar Chuan na Gaillimhe', isNew: true, cam: [56.5, 9.5, -46.4], tgt: [58, 6, -320],
    walk: { x: 56.0, z: -45.6, y: 7.65, yaw: 0 },
    text: 'Standing at the second-floor windows of the library: the land falls away to the coast about a kilometre south, with the hills of the Burren across the bay.',
    facts: ['Floor level 35.850 m OD', 'Galway Bay about 1 km south of the site'] },
];
const WALK_SPAWN = { G: { x: 42.1, z: -12.2, y: 0, yaw: 0 }, F: { x: 53.0, z: -38.45, y: 3.825, yaw: -Math.PI / 2 }, S: { x: 50.0, z: -40.0, y: 7.65, yaw: -Math.PI / 2 } };
const BUILD_COLLIDERS = {
  before: [[48.5, 65.5, -40.3, -32.6], [47.9, 58.8, -32.2, -24.4], [41.8, 51.5, -23.6, -18.8], [41.8, 63.7, -18.1, -11.4], [32.3, 38.1, -24.2, -16.9], [73.2, 85.4, -61.1, -52.9], [34, 46.5, -44, -25.5]],
};

let BEFORE = false, LABELS_ON = true, MODE = 'orbit';
const $ = (id) => document.getElementById(id);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 5; controls.maxDistance = REGION ? 4500 : 900; controls.maxPolarAngle = Math.PI * 0.495;
controls.rotateSpeed = 0.55; controls.zoomSpeed = 1.1; controls.panSpeed = 0.9;
controls.screenSpacePanning = false;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
controls.target.set(...PLACES[0].tgt);
camera.position.set(...PLACES[0].cam);
controls.autoRotate = !REDUCED_MOTION; controls.autoRotateSpeed = 0.3;
controls.addEventListener('start', () => { controls.autoRotate = false; cancelFlight(); });

// ---- camera flights ----
let flight = null;
// pull the camera back on tall, narrow (portrait) screens so the same view fits
function fitCam(cam, tgt) {
  const k = camera.aspect < 0.95 ? Math.min(2.0, 1.08 / Math.sqrt(camera.aspect)) : 1;
  const c = V3(...cam), t = V3(...tgt);
  return t.clone().add(c.sub(t).multiplyScalar(k)).toArray();
}
// camera and target of a place on this screen; a place can have a shot of its own for tall screens, where pulling back would make the school tiny
function shotOf(pl) {
  if (camera.aspect < 0.95 && pl.tall) return pl.tall;
  return { cam: pl.id === 'bay' ? pl.cam : fitCam(pl.cam, pl.tgt), tgt: pl.tgt };
}
function flyToPlace(pl, dur) { const s = shotOf(pl); flyTo(s.cam, s.tgt, dur); }
function flyTo(cam, tgt, dur = 1.8) {
  const p1 = V3(...cam), far = camera.position.distanceTo(p1);
  if (far > 800) dur = Math.max(dur, clamp(2.4 + Math.log2(far / 800) * 0.55, 3, 6)); // long trips: rise, cross, descend
  if (REDUCED_MOTION) dur = 0.01;
  flight = { t: 0, dur, p0: camera.position.clone(), p1, t0: controls.target.clone(), t1: V3(...tgt), arc: far > 800 ? Math.min(far * 0.22, 2500) : Math.min(40, far * 0.18) };
  controls.autoRotate = false;
}
function cancelFlight() { flight = null; }
function stepFlight(dt) {
  if (!flight) return;
  flight.t += dt;
  const k = clamp(flight.t / flight.dur, 0, 1);
  const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const lift = Math.sin(Math.PI * k) * flight.arc;
  camera.position.lerpVectors(flight.p0, flight.p1, e); camera.position.y += lift;
  controls.target.lerpVectors(flight.t0, flight.t1, e);
  if (k >= 1) flight = null;
}

// ---- labels ----
const labelEls = [];
function buildLabels() {
  const layer = $('labels');
  PLACES.forEach((pl, i) => {
    if (!pl.anchor) return;
    const b = document.createElement('button');
    b.className = 'label ' + (pl.isNew ? 'is-new' : 'is-old');
    b.type = 'button';
    b.setAttribute('aria-label', `${pl.name}: fly there`);
    const tag = document.createElement('span'); tag.className = 'tag';
    const num = document.createElement('b'); num.textContent = String(i);
    const nm = document.createElement('span'); nm.textContent = pl.name;
    tag.append(num, nm);
    const stem = document.createElement('span'); stem.className = 'stem';
    const pin = document.createElement('span'); pin.className = 'pin';
    b.append(tag, stem, pin);
    b.addEventListener('click', () => selectPlace(i));
    layer.appendChild(b);
    b.hidden = true;
    labelEls.push({ el: b, pos: V3(...pl.anchor), place: pl, vis: false });
  });
}
const _proj = new THREE.Vector3();
const CTRL_RECTS = { t: 0, rects: [] };
// labels keep clear of the on-screen controls (measured a few times a second, not every frame)
function controlRects() {
  if (performance.now() - CTRL_RECTS.t > 400) {
    CTRL_RECTS.t = performance.now(); CTRL_RECTS.rects = [];
    for (const el of document.querySelectorAll('#floorBar, #compass, .brand, .icon-btn, .dock, #placeCard, #tourCaption')) {
      if (el.hidden || !el.getClientRects().length) continue;
      const r = el.getBoundingClientRect(); CTRL_RECTS.rects.push([r.left, r.right, r.top, r.bottom]);
    }
  }
  return CTRL_RECTS.rects.slice();
}
function updateLabels() {
  const show = LABELS_ON && MODE === 'orbit' && CUT.level === 'all';
  if (!show) { for (const L of labelEls) if (L.vis) { L.el.hidden = true; L.vis = false; } return; }
  const w = window.innerWidth, h = window.innerHeight;
  const cand = [];
  for (const L of labelEls) {
    L.ok = false;
    if (BEFORE && L.place.isNew) continue;
    _proj.copy(L.pos).project(camera);
    const dist = camera.position.distanceTo(L.pos);
    if (_proj.z > 1 || dist > 520) continue;
    const x = (_proj.x * 0.5 + 0.5) * w, y = (-_proj.y * 0.5 + 0.5) * h;
    if (x < -60 || x > w + 60 || y < 30 || y > h - 70) continue;
    L.ok = true; L.x = x; L.y = y; L.dist = dist; cand.push(L);
  }
  cand.sort((a, b) => a.dist - b.dist);
  const placed = controlRects();
  for (const L of cand) {
    const lw = L.w || 150, lh = L.h || 40;
    const r = [L.x - lw / 2, L.x + lw / 2, L.y - lh, L.y];
    if (r[0] < -lw * 0.12 || r[1] > w + lw * 0.12) { L.ok = false; continue; } // mostly off the screen
    if (placed.some((p) => r[0] < p[1] + 6 && r[1] > p[0] - 6 && r[2] < p[3] + 3 && r[3] > p[2] - 3)) { L.ok = false; continue; }
    placed.push(r);
  }
  for (const L of labelEls) {
    if (L.ok) {
      L.el.style.transform = `translate(${L.x.toFixed(1)}px, ${L.y.toFixed(1)}px) translate(-50%, -100%)`;
      L.el.style.opacity = String(clamp(1.45 - L.dist / 420, 0.45, 1));
      if (!L.vis) { L.el.hidden = false; L.vis = true; if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; } }
    } else if (L.vis) { L.el.hidden = true; L.vis = false; }
  }
}

// On a phone the card about a place covers the lower half of the screen: slide the picture up so that the place itself stays in sight above it.
const SHIFT = { y: 0, t: -1e9, want: 0, w: 0, h: 0 };
function stepViewShift(dt) {
  const w = window.innerWidth, h = window.innerHeight, now = performance.now();
  if (now - SHIFT.t > 200) {
    SHIFT.t = now; SHIFT.want = 0;
    if (w <= 720 && MODE !== 'walk') for (const el of [$('placeCard'), $('tourCaption')]) {
      if (el.hidden) continue;
      const r = el.getBoundingClientRect(); if (r.height && r.top > h * 0.2) SHIFT.want = Math.max(SHIFT.want, (h - r.top) / 2 - 30);
    }
  }
  if (Math.abs(SHIFT.want - SHIFT.y) < 0.5 && SHIFT.w === w && SHIFT.h === h) return;
  SHIFT.y = REDUCED_MOTION ? SHIFT.want : SHIFT.y + (SHIFT.want - SHIFT.y) * Math.min(1, dt * 5);
  if (Math.abs(SHIFT.want - SHIFT.y) < 0.5) SHIFT.y = SHIFT.want;
  SHIFT.w = w; SHIFT.h = h;
  if (SHIFT.y > 0) camera.setViewOffset(w, h, 0, SHIFT.y, w, h); else camera.clearViewOffset();
}

// ---- places list & card ----
let currentPlace = -1;
function buildPlaceList() {
  const ul = $('placeList');
  PLACES.forEach((pl, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button'); b.type = 'button';
    const ref = document.createElement('span'); ref.className = 'ref'; ref.textContent = i === 0 ? '★' : String(i);
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = pl.name;
    const ga = document.createElement('span'); ga.className = 'ga'; ga.lang = 'ga'; ga.textContent = pl.ga;
    b.append(ref, nm, ga);
    b.addEventListener('click', () => { selectPlace(i); if (window.innerWidth <= 720) closePanels(); });
    li.appendChild(b); ul.appendChild(li);
    pl.btn = b;
  });
}
function selectPlace(i, fly = true) {
  const pl = PLACES[i]; currentPlace = i;
  if (MODE !== 'orbit') setMode('orbit', false);
  setCut(pl.cut || 'all');
  if (fly) flyToPlace(pl, 2.0);
  $('pcEyebrow').textContent = i === 0 ? 'Site overview' : `Place ${i} of ${PLACES.length - 1}` + (pl.cut ? ' · floor plan' : pl.isNew === undefined ? '' : pl.isNew ? ' · new build' : ' · existing, refurbished');
  $('pcWalk').textContent = pl.walk && (pl.walk.y > 1 || ['entrance', 'hall', 'atrium', 'old', 'sen', 'east', 'south', 'labs', 'library', 'bay'].includes(pl.id)) ? 'Walk inside' : 'Walk here';
  $('pcWalk').hidden = !!pl.cut;
  $('pcTitle').textContent = pl.name;
  $('pcIrish').textContent = pl.ga; $('pcIrish').lang = 'ga';
  $('pcText').textContent = pl.text;
  const ul = $('pcList'); ul.replaceChildren();
  for (const f of pl.facts || []) { const li = document.createElement('li'); li.textContent = f; ul.appendChild(li); }
  if (window.innerWidth <= 720) closePanels();
  $('placeCard').hidden = false;
  PLACES.forEach((p, k) => p.btn && p.btn.setAttribute('aria-current', String(k === i)));
  $('placeCard').dataset.kind = ''; $('pcTitle').lang = '';
  TRAVEL.forEach((t) => t.btn && t.btn.removeAttribute('aria-current'));
}
$('pcClose').addEventListener('click', () => { $('placeCard').hidden = true; });
$('pcNext').addEventListener('click', () => { if ($('placeCard').dataset.kind === 'travel') travelStep(1); else selectPlace((currentPlace + 1) % PLACES.length); });
$('pcPrev').addEventListener('click', () => { if ($('placeCard').dataset.kind === 'travel') travelStep(-1); else selectPlace((currentPlace - 1 + PLACES.length) % PLACES.length); });
$('pcWalk').addEventListener('click', () => {
  if ($('placeCard').dataset.kind === 'travel') { travelWalkHere(); return; }
  const pl = PLACES[currentPlace] || PLACES[1];
  if (pl.walk) { startWalk(pl.walk.x, pl.walk.z, pl.walk.yaw, pl.walk.y); return; }
  const a = pl.anchor ? V3(...pl.anchor) : V3(...pl.tgt);
  const from = V3(...pl.cam); const dir = a.clone().sub(from).setY(0).normalize();
  const p = a.clone().addScaledVector(dir, -14);
  startWalk(p.x, p.z, Math.atan2(-dir.x, -dir.z));
});

// ---- panels ----
const panels = { btnPlaces: 'panelPlaces', btnTravel: 'panelTravel', btnAbout: 'panelAbout', btnSettings: 'panelSettings' };
function closePanels() { for (const [b, p] of Object.entries(panels)) { $(p).hidden = true; $(b).setAttribute('aria-expanded', 'false'); } }
for (const [b, p] of Object.entries(panels)) {
  $(b).addEventListener('click', () => {
    const open = $(p).hidden;
    closePanels();
    if (open) { $(p).hidden = false; $(b).setAttribute('aria-expanded', 'true'); if (window.innerWidth <= 720) $('placeCard').hidden = true; }
  });
}
document.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closePanels));

// on phones, keep the floors bar out of the way of open sheets
function syncSheets() {
  const panel = Object.values(panels).some((p) => !$(p).hidden);
  document.body.classList.toggle('panel-open', panel);
  document.body.classList.toggle('sheet-open', panel || !$('placeCard').hidden);
}
new MutationObserver(syncSheets).observe(document.getElementById('ui'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
let toastTimer = 0;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms); }

// ---- settings ----
function setBefore(b) {
  BEFORE = LEVELS.old = b;
  G.before.visible = b; G.newBuild.visible = !b; G.site.visible = !b;
  $('segBefore').setAttribute('aria-pressed', String(b)); $('segAfter').setAttribute('aria-pressed', String(!b));
  applyActorVisibility();
  requestShadowUpdate();
  toast(b ? 'Before the works: prefabs, 1950s sheds and the 1959 workshop are still on site.' : 'After the works: the new building, plaza, lane and car park.');
}
$('segBefore').addEventListener('click', () => setBefore(true));
$('segAfter').addEventListener('click', () => setBefore(false));
function fmtTime(h) { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; }
function applyTime(h) {
  const s = setTimeOfDay(h);
  $('timeOut').textContent = s.el > -0.8 ? `${fmtTime(h)} · sun ${Math.round(s.el)}° ${compassName(s.az)}` : `${fmtTime(h)} · after sunset`;
}
$('timeRange').addEventListener('input', (e) => applyTime(parseFloat(e.target.value)));
$('tglPeople').addEventListener('change', (e) => { PEOPLE_ON = e.target.checked; applyActorVisibility(); });
$('tglTraffic').addEventListener('change', (e) => { TRAFFIC_ON = e.target.checked; applyActorVisibility(); });
$('tglLabels').addEventListener('change', (e) => { LABELS_ON = e.target.checked; });
function applyActorVisibility() {
  for (const k in PM) PM[k].visible = PEOPLE_ON && !BEFORE;
  if (PEOPLE.ballMesh) PEOPLE.ballMesh.visible = PEOPLE_ON && !BEFORE;
  if (CARS.group) CARS.group.visible = TRAFFIC_ON;
}
// highlight new (green) vs existing (stone) by swapping materials
const HL = { on: false, new: new THREE.MeshLambertMaterial({ color: 0x5fa77d }), old: new THREE.MeshLambertMaterial({ color: 0xc9b99a }) };
function setHighlight(on) {
  HL.on = on;
  for (const [grp, mat] of [[G.newBuild, HL.new], [G.existing, HL.old]]) {
    grp.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.origMat === undefined) o.userData.origMat = o.material;
      const keep = o.userData.matKey === 'glass' || o.userData.matKey === 'frame' || o.userData.matKey === 'frameWhite' || o.material === MAT.sign;
      o.material = on && !keep ? mat : o.userData.origMat;
    });
  }
  toast(on ? 'Green: new build. Stone: existing buildings kept and refurbished.' : 'Showing real materials.');
}
$('tglHighlight').addEventListener('change', (e) => setHighlight(e.target.checked));

// ---- modes ----
const EYE = 1.56; // you see the school with the eyes of a student 1.67 m tall
const walk = { x: 25, z: 9, y: 0, eyeY: EYE, yaw: Math.PI, pitch: -0.05, keys: {}, jx: 0, jy: 0, hudT: 0, room: null, boost: false, wet: 99, edgeT: -1e9, edgeMsgT: -1e9, stuckT: 0 };
// The lens. On foot it is wide, about what you take in standing there: through a long lens you see one wall at a time and every room feels like a box.
// From the air a longer lens keeps the buildings in proportion.
function setLens() {
  const tall = window.innerWidth < window.innerHeight;
  camera.fov = MODE === 'walk' ? (tall ? 76 : 66) : MODE === 'fly' ? (tall ? 66 : 56) : tall ? 62 : 50;
  camera.updateProjectionMatrix();
}
function setMode(m, announce = true) {
  const prev = MODE;
  if (MODE === 'tour' && m !== 'tour') stopTour();
  if (prev === 'fly' && m !== 'fly') leaveFlyState(m);
  MODE = m; setLens();
  for (const [id, mode] of [['modeOrbit', 'orbit'], ['modeWalk', 'walk'], ['modeFly', 'fly'], ['modeTour', 'tour']]) $(id).setAttribute('aria-pressed', String(m === mode));
  controls.enabled = m === 'orbit';
  document.body.classList.toggle('walking', m === 'walk');
  document.body.classList.toggle('flying', m === 'fly');
  // a close near plane inside the building so walls never clip when you stand against them; far enough to see the whole region
  setCameraRange(m);
  const moving = m === 'walk' || m === 'fly';
  $('joystick').hidden = !(moving && IS_TOUCH);
  $('touchPad').hidden = !(moving && IS_TOUCH);
  $('padUpDown').hidden = m !== 'fly';
  $('btnBoost').setAttribute('aria-label', m === 'fly' ? 'Fly faster' : 'Run'); $('btnBoost').lastChild.textContent = m === 'fly' ? 'Fast' : 'Run';
  walk.boost = false; $('btnBoost').setAttribute('aria-pressed', 'false');
  $('walkHint').hidden = !moving;
  $('walkHud').hidden = m !== 'walk';
  $('flyHud').hidden = m !== 'fly';
  $('floorBar').hidden = moving;
  if (m !== 'walk') $('liftPanel').hidden = true;
  if (moving && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // keys now move you, they must not press a button
  if (m === 'walk') {
    $('walkHint').textContent = IS_TOUCH ? 'Joystick to walk · drag to look around · Run for speed' : 'W A S D or arrows to walk · drag to look · Shift to run · doors open as you reach them';
    clearTimeout(walk.hintTimer); walk.hintTimer = setTimeout(() => { $('walkHint').hidden = true; }, 6000);
    $('placeCard').hidden = true;
  }
  if (m === 'fly') {
    $('walkHint').textContent = IS_TOUCH ? 'Joystick to fly · drag to look · ▲ ▼ for height' : 'W A S D to fly · drag to look · Space / E up · C / Q down · Shift faster · wheel sets speed';
    clearTimeout(walk.hintTimer); walk.hintTimer = setTimeout(() => { $('walkHint').hidden = true; }, 7000);
    if (prev !== 'fly') enterFlyState(prev);
  }
  if (m === 'orbit' && announce) {
    const p = camera.position.clone();
    if (prev === 'fly' || (prev === 'walk' && Math.hypot(p.x - 50, p.z + 20) > 250)) {
      // from the drone, or from far out in the country: back to where you were if close to land, else to the school
      if (prev === 'fly') { flyToPlace(PLACES[0], 2.0); setCut('all'); }
      else { const g = terrH(p.x, p.z); flyTo([p.x - 40, g + 45, p.z + 55], [p.x, g, p.z], 1.4); }
    } else {
      const tgt = V3(clamp(p.x, -60, 150), 0, clamp(p.z, -110, 40));
      flyTo([tgt.x - 40, 45, tgt.z + 55], [tgt.x, 0, tgt.z], 1.4);
    }
  }
}
function startWalk(x, z, yaw = Math.PI, y = null) {
  closePanels();
  let yy = y ?? (insideFoot(x, z) ? 0 : walkGround(x, z));
  const h = heightAt(x, z, yy + 0.3); if (h !== null) yy = h;
  // nudge out of walls if the spawn point is blocked
  if (!canStand(x, z, yy)) {
    outer: for (let r = 0.3; r < 40; r += r < 3 ? 0.3 : 1.5) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r;
      const hh = heightAt(nx, nz, yy);
      if (hh !== null && canStand(nx, nz, hh)) { x = nx; z = nz; yy = hh; break outer; }
    }
  }
  walk.x = x; walk.z = z; walk.y = yy; walk.yaw = yaw; walk.pitch = -0.04; walk.eyeY = yy + EYE; walk.wet = waterAt(x, z); walk.stuckT = 0;
  cancelFlight(); setCut('all');
  setMode('walk');
  camera.position.set(x, walk.eyeY, z);
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
  walk.hudT = 0;
}
$('modeOrbit').addEventListener('click', () => setMode('orbit'));
$('modeWalk').addEventListener('click', () => { if (MODE !== 'walk') { const s = PLACES.find((p) => p.id === 'entrance').walk; startWalk(s.x, s.z, s.yaw, s.y); } });
$('modeTour').addEventListener('click', () => { if (MODE === 'tour') setMode('orbit'); else startTour(); });
$('btnHome').addEventListener('click', () => { setMode('orbit', false); selectPlace(0); $('placeCard').hidden = true; });
document.querySelectorAll('#walkHud [data-go]').forEach((b) => b.addEventListener('click', () => { const s = WALK_SPAWN[b.dataset.go]; startWalk(s.x, s.z, s.yaw, s.y); }));
$('btnLeave').addEventListener('click', () => { if (MODE === 'walk') { const s = PLACES.find((p) => p.id === 'plaza').walk; startWalk(s.x, s.z, Math.PI, s.y); } });

// keyboard
window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.target && e.target.closest && e.target.closest('.touch-pad')) return; // its buttons handle their own keys
  walk.keys[e.code] = true;
  if (MODE === 'tour' && e.code !== 'Tab') setMode('orbit', false);
  if ((MODE === 'walk' || MODE === 'fly') && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Escape') { closePanels(); if (MODE !== 'orbit') setMode('orbit'); }
});
window.addEventListener('keyup', (e) => { walk.keys[e.code] = false; });
window.addEventListener('blur', () => { walk.keys = {}; });
// look by dragging (walk mode)
let look = null;
canvas.addEventListener('pointerdown', (e) => {
  if (MODE === 'tour') { setMode('orbit', false); return; }
  if (MODE !== 'walk' && MODE !== 'fly') return;
  if (MODE === 'fly') cancelCine();
  look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!look || e.pointerId !== look.id) return;
  const k = IS_TOUCH ? 0.006 : 0.0042;
  const V = MODE === 'fly' ? fly : walk, lim = MODE === 'fly' ? 1.5 : 1.1;
  V.yaw -= (e.clientX - look.x) * k; V.pitch = clamp(V.pitch - (e.clientY - look.y) * k, MODE === 'fly' ? -lim : -1.2, lim);
  look.x = e.clientX; look.y = e.clientY;
});
const endLook = (e) => { if (look && e.pointerId === look.id) look = null; };
canvas.addEventListener('pointerup', endLook); canvas.addEventListener('pointercancel', endLook);
canvas.addEventListener('wheel', (e) => { if (MODE === 'tour') setMode('orbit', false); else if (MODE === 'fly') flySpeedWheel(e.deltaY); }, { passive: true });
// joystick
(() => {
  const js = $('joystick'), knob = js.querySelector('.knob');
  let id = null, cx = 0, cy = 0;
  js.addEventListener('pointerdown', (e) => { id = e.pointerId; const r = js.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; js.setPointerCapture(id); move(e); });
  const move = (e) => {
    if (e.pointerId !== id) return;
    let dx = e.clientX - cx, dy = e.clientY - cy; const R = 46; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    walk.jx = dx / R; walk.jy = -dy / R;
  };
  const end = (e) => { if (e.pointerId !== id) return; id = null; walk.jx = 0; walk.jy = 0; knob.style.transform = ''; };
  js.addEventListener('pointermove', move); js.addEventListener('pointerup', end); js.addEventListener('pointercancel', end);
})();
function tryStep(nx, nz) {
  if (!walkInBounds(nx, nz)) { walk.edgeT = performance.now(); return false; }
  if (!canStand(nx, nz, walk.y, false)) return false;
  const wet = waterAt(nx, nz);
  if (wet < WALK_WET && wet < walk.wet) return false; // no deeper into the sea or a lake (but you can always wade out)
  const h = heightAt(nx, nz, walk.y);
  if (h === null) return false;
  if (!canStand(nx, nz, h, false)) return false;
  if (!inSiteBox(nx, nz)) { // open country: steep cliffs stop you
    const slope = (h - walk.y) / (Math.hypot(nx - walk.x, nz - walk.z) || 1e-6);
    if (slope > 1.2 || slope < -2.2) return false;
  }
  walk.x = nx; walk.z = nz; walk.y = h; walk.wet = wet;
  return true;
}
// where you can walk: the school and its grounds at a stroll or a run, open country faster
function stepWalk(dt) {
  const k = walk.keys;
  let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + walk.jy;
  let s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + walk.jx;
  const mag = Math.hypot(f, s); if (mag > 1) { f /= mag; s /= mag; }
  const run = k.ShiftLeft || k.ShiftRight || walk.boost || Math.hypot(walk.jx, walk.jy) > 0.95;
  const open = !inSiteBox(walk.x, walk.z);
  const speed = run ? (open ? 7.5 : 3.9) : (open ? 2.1 : 1.5);
  const fx = -Math.sin(walk.yaw), fz = -Math.cos(walk.yaw), rx = Math.cos(walk.yaw), rz = -Math.sin(walk.yaw);
  let dx = (fx * f + rx * s) * speed * dt, dz = (fz * f + rz * s) * speed * dt;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1));
  dx /= n; dz /= n;
  const x0 = walk.x, z0 = walk.z;
  for (let i = 0; i < n; i++) {
    if (tryStep(walk.x + dx, walk.z + dz)) continue;
    if (Math.abs(dx) > 1e-5 && tryStep(walk.x + dx, walk.z)) continue;
    if (Math.abs(dz) > 1e-5 && tryStep(walk.x, walk.z + dz)) continue;
    // corner and doorway assist: glide sideways round corners and into openings
    const len = Math.hypot(dx, dz);
    if (len < 1e-6) break;
    const px = -dz / len, pz = dx / len;
    let ok = false;
    for (const s of [0.6, -0.6, 1.2, -1.2]) {
      if (tryStep(walk.x + dx * 0.3 + px * len * s, walk.z + dz * 0.3 + pz * len * s)) { ok = true; break; }
    }
    if (!ok) break;
  }
  // never stuck: pushing against something for a while moves you to the nearest free ground
  if (open && mag > 0.1 && Math.hypot(walk.x - x0, walk.z - z0) < speed * dt * 0.2 && performance.now() - walk.edgeT > 400) walk.stuckT += dt; else walk.stuckT = 0;
  if (walk.stuckT > 2.5) { walk.stuckT = 0; if (walkShutIn()) walkUnstick(); }
  if (performance.now() - walk.edgeT < 250 && performance.now() - walk.edgeMsgT > 12000) {
    walk.edgeMsgT = performance.now();
    toast(REGION ? `This is the edge of the walkable map, ${(NEAR.h / 1000).toFixed(1)} km from the school. Switch to Drone to see further.` : 'This is the edge of the walkable map.', 4200);
  }
  const hh = heightAt(walk.x, walk.z, walk.y); if (hh !== null) walk.y = hh;   // lifts carry you
  walk.eyeY += (Math.min(walk.y + EYE, headroomAt(walk.x, walk.z, walk.y)) - walk.eyeY) * Math.min(1, dt * 12);
  const bob = mag > 0.1 ? Math.sin(performance.now() / (run ? 110 : 170)) * 0.022 : 0;
  camera.position.set(walk.x, walk.eyeY + bob, walk.z);
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
  callLiftsNear(walk.x, walk.z, walk.y);
  walk.hudT -= dt;
  if (walk.hudT <= 0) { walk.hudT = 0.2; updateWalkHud(); walkCameraRange(); }
}
function walkShutIn() { // no step possible in any direction: not just leaning on a shore or a cliff foot
  const x = walk.x, z = walk.z, y = walk.y, w = walk.wet;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    if (tryStep(x + Math.cos(a) * 0.15, z + Math.sin(a) * 0.15)) { walk.x = x; walk.z = z; walk.y = y; walk.wet = w; return false; }
  }
  return true;
}
function walkUnstick() { // a spiral search for the nearest spot you can stand on
  for (let r = 1; r < 80; r += 1.5) for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, nx = walk.x + Math.cos(a) * r, nz = walk.z + Math.sin(a) * r;
    const h = heightAt(nx, nz, walk.y);
    if (h !== null && canStand(nx, nz, h) && (inSiteBox(nx, nz) || Math.abs(h - walk.y) < 6)) { walk.x = nx; walk.z = nz; walk.y = h; walk.wet = waterAt(nx, nz); toast('Moved to the nearest open ground.'); return; }
  }
}
// duck under a low beam or stair ceiling: keep the eye a little below it
function headroomAt(x, z, y) {
  let lim = Infinity;
  for (const q of LOW_CEIL) if (q[4] > y + 0.8 && q[4] < y + 1.9 && x > q[0] - 0.3 && x < q[1] + 0.3 && z > q[2] - 0.3 && z < q[3] + 0.3) lim = Math.min(lim, q[4] - 0.16);
  return lim;
}
// floor area of a room; a room drawn as several rectangles (R.001a, R.001b...) counts as one
const _areas = new Map();
function roomArea(r) {
  if (!_areas.size) for (const q of SCHOOL.rooms) { const k = q.level + q.code.replace(/[a-z]$/, ''); _areas.set(k, (_areas.get(k) || 0) + q.area); }
  return _areas.get(r.level + r.code.replace(/[a-z]$/, '')) || r.area;
}
function updateWalkHud() {
  const r = roomAt(walk.x, walk.z, walk.y);
  const inside = insideFoot(walk.x, walk.z);
  let name = 'Outside', sub = 'Coláiste Cholmcille grounds', more = '';
  if (r) {
    name = r.name; const code = /^[A-Z]+\./.test(r.code) && !r.code.endsWith('b') ? ' · ' + r.code.replace(/[a-z]$/, '') : '';
    const lvl = r.type === 'stair' ? (walk.y > 6 ? 'S' : walk.y > 2.5 ? 'F' : 'G') : r.level;
    sub = LEVEL_LABEL[lvl]; more = code + (r.type === 'stair' || r.type === 'lift' ? '' : ` · ${Math.round(roomArea(r))} m²`);
  } else if (inside) { name = 'Inside the school'; sub = walk.y > 6 ? 'Second floor' : walk.y > 2.5 ? 'First floor' : 'Ground floor'; }
  else if (walk.z > 20.6 && walk.z < 28.2 && walk.x > -62 && walk.x < 162) name = 'On the R336';
  else name = groundsName(walk.x, walk.z) || name; // 81-yards.js
  if (!inside && !r) { // off the grounds: the road you stand on or the nearest place, and how far from the school
    const d = fromSchool(walk.x, walk.z), grounds = walk.x > -62 && walk.x < 128 && walk.z > -128 && walk.z < 20.6;
    if (!grounds && (REGION || d.d > 250)) {
      const np = nearestNamed(walk.x, walk.z), rd = typeof roadNear === 'function' ? roadNear(walk.x, walk.z, 12) : null, on = rd && rd.d < rd.hw + 0.4 ? ROADS.chains[ROADS.C[rd.k]] : null;
      if (name === 'Outside') name = on && on.name ? on.name : on && on.c === RCLASS.regional ? 'On the R336' : np ? placeLine(np) : 'Open country';
      sub = `${fmtDist(d.d)} ${d.name} of the school`;
    }
  }
  const lv = $('btnLeave'); if (lv) lv.setAttribute('aria-label', Math.hypot(walk.x - 50, walk.z + 20) > 250 ? 'Back to the school plaza' : 'Go outside');
  $('hudRoom').textContent = name;
  // on a phone there is no room for the floor's name: the G 1 2 buttons beside it show the floor
  $('hudFloor').textContent = more && window.innerWidth < 560 ? more.slice(3) : sub + more;
  const lvlNow = walk.y > 6 ? 'S' : walk.y > 2.5 ? 'F' : 'G';
  document.querySelectorAll('#walkHud [data-go]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.go === lvlNow && inside)));
  // lift controls when standing in a lift car
  const L = liftContaining(walk.x, walk.z, walk.y);
  const lp = $('liftPanel');
  if (L) {
    if (lp.dataset.lift !== L.def.id) {
      lp.dataset.lift = L.def.id;
      const box = $('liftButtons'); box.replaceChildren();
      L.def.levels.forEach((lv, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'lift-btn';
        b.textContent = { 'Lower ground': 'LG', Ground: 'G', First: '1', Second: '2' }[L.def.names[i]]; b.setAttribute('aria-label', 'Go to ' + L.def.names[i] + ' floor');
        b.addEventListener('click', () => { L.target = lv; L.hold = 0; });
        box.appendChild(b);
      });
    }
    lp.hidden = false;
    [...$('liftButtons').children].forEach((b, i) => b.setAttribute('aria-pressed', String(Math.abs(L.def.levels[i] - L.target) < 0.01)));
  } else { lp.hidden = true; lp.dataset.lift = ''; }
}

// ---- floor cutaway (orbit view) ----
const CUT = { level: 'all', plane: new THREE.Plane(new THREE.Vector3(0, -1, 0), 1000), mats: null };
const CUT_H = { G: 2.4, F: 5.4, S: 9.9 }; // G sits under the old wing's 2.46 m ceilings
function setCut(level) {
  if (!CUT.mats) {
    const set = new Set();
    for (const grp of [G.newBuild, G.existing]) grp.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => set.add(m)); });
    set.add(MAT.people); set.add(MAT.peopleBlob); set.add(HL.new); set.add(HL.old);
    CUT.mats = [...set];
  }
  CUT.level = level;
  const on = level !== 'all';
  renderer.localClippingEnabled = on;
  CUT.plane.constant = on ? CUT_H[level] : 1000;
  for (const m of WALL_MATS) { m.side = on ? THREE.DoubleSide : THREE.FrontSide; m.needsUpdate = true; } // dark cut walls
  for (const m of CUT.mats) { const want = on ? [CUT.plane] : null; if (m.clippingPlanes !== want) { m.clippingPlanes = want; m.needsUpdate = true; } }
  document.querySelectorAll('#floorBar [data-floor]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.floor === level)));
  for (const T of roomTags) T.vis = false, T.el.hidden = true;
  requestShadowUpdate();
}
document.querySelectorAll('#floorBar [data-floor]').forEach((b) => b.addEventListener('click', () => {
  const lv = b.dataset.floor;
  if (MODE !== 'orbit') setMode('orbit', false);
  setCut(lv);
  const pl = PLACES.find((p) => p.cut === lv);
  if (pl) { flyToPlace(pl, 1.6); toast(lv === 'G' ? 'Ground floor: tap a room name to walk into it.' : lv === 'F' ? 'First floor: tap a room name to walk into it.' : 'Second floor: tap a room name to walk into it.'); }
}));
// room name tags for the floor being shown
const roomTags = [];
function buildRoomTags() {
  const layer = $('labels');
  const skip = new Set(['corridor', 'stair', 'void', 'lift', 'wc', 'store', 'plant', 'ramp', 'porch']);
  const seen = new Set();
  for (const r of SCHOOL.rooms) {
    if (!r.rect || skip.has(r.type) || r.area < 9) continue;
    const key = r.level + r.name + Math.round((r.rect[0] + r.rect[1]) / 8) + Math.round((r.rect[2] + r.rect[3]) / 8);
    if (seen.has(key)) continue; seen.add(key);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'room-tag'; b.hidden = true;
    b.textContent = r.name; b.setAttribute('aria-label', r.name + ': walk in');
    const cx = (r.rect[0] + r.rect[1]) / 2, cz = (r.rect[2] + r.rect[3]) / 2;
    b.addEventListener('click', () => startWalk(cx, cz, walkYawInto(r), r.y));
    layer.appendChild(b);
    roomTags.push({ el: b, pos: V3(cx, r.y + 1.0, cz), lv: r.level === 'E' ? 'F' : r.level, vis: false, room: r });
  }
}
function walkYawInto(r) { const w = r.rect[1] - r.rect[0], d = r.rect[3] - r.rect[2]; return w >= d ? -Math.PI / 2 : 0; }
function updateRoomTags() {
  if (CUT.level === 'all' || MODE !== 'orbit' || !LABELS_ON) { for (const T of roomTags) if (T.vis) { T.el.hidden = true; T.vis = false; } return; }
  const w = window.innerWidth, h = window.innerHeight, placed = controlRects();
  const cand = [];
  for (const T of roomTags) {
    T.ok = false;
    if (T.lv !== CUT.level || (BEFORE && !existingAt(T.room.level, T.pos.x, T.pos.z))) continue;
    _proj.copy(T.pos).project(camera);
    if (_proj.z > 1) continue;
    const x = (_proj.x * 0.5 + 0.5) * w, y = (-_proj.y * 0.5 + 0.5) * h;
    if (x < 10 || x > w - 10 || y < 60 || y > h - 80) continue;
    T.x = x; T.y = y; T.ok = true; cand.push(T);
  }
  cand.sort((a, b) => b.room.area - a.room.area);
  for (const T of cand) {
    const tw = T.w || 110, th = 22;
    const r = [T.x - tw / 2, T.x + tw / 2, T.y - th / 2, T.y + th / 2];
    if (placed.some((p) => r[0] < p[1] + 4 && r[1] > p[0] - 4 && r[2] < p[3] + 2 && r[3] > p[2] - 2)) { T.ok = false; continue; }
    placed.push(r);
  }
  for (const T of roomTags) {
    if (T.ok) { T.el.style.transform = `translate(${T.x.toFixed(1)}px, ${T.y.toFixed(1)}px) translate(-50%, -50%)`; if (!T.vis) { T.el.hidden = false; T.vis = true; if (!T.w) T.w = T.el.offsetWidth; } }
    else if (T.vis) { T.el.hidden = true; T.vis = false; }
  }
}

// ---- guided tour ----
const tour = { i: 0, t: 0, on: false, hold: 7.5 };
function startTour() {
  closePanels(); $('placeCard').hidden = true;
  setMode('tour'); tour.on = true; tour.i = 0; tour.t = 0;
  showTourShot(0);
}
function stopTour() { tour.on = false; $('tourCaption').hidden = true; setCut('all'); }
function showTourShot(i) {
  const pl = PLACES[i];
  setCut(pl.cut || 'all');
  flyToPlace(pl, i === 0 ? 1.6 : 2.6);
  $('tourTitle').textContent = `${i === 0 ? '' : i + ' · '}${pl.name}`;
  $('tourText').textContent = pl.text;
  $('tourCaption').hidden = false;
}
function stepTour(dt) {
  if (!tour.on) return;
  tour.t += dt;
  if (!flight && !REDUCED_MOTION) { // slow drift around the target while holding
    const off = camera.position.clone().sub(controls.target);
    off.applyAxisAngle(Y, dt * 0.035);
    camera.position.copy(controls.target).add(off);
  }
  if (tour.t > tour.hold + 2.6) { tour.t = 0; tour.i = (tour.i + 1) % PLACES.length; showTourShot(tour.i); }
}

// ---- compass ----
const rose = document.getElementById('compassRose');
const _dir = new THREE.Vector3();
let compassDeg = 1e9;
function updateCompass() {
  camera.getWorldDirection(_dir);
  const deg = (-Math.atan2(-_dir.x, _dir.z) * 180) / Math.PI - GEO.bearingZ; // minus the true bearing you look towards
  if (Math.abs(deg - compassDeg) < 0.25) return; // only touch the DOM when it turns
  compassDeg = deg;
  rose.setAttribute('transform', `rotate(${deg.toFixed(2)} 20 20)`);
}

// ---- export (GLB inside a ZIP) ----
function bakeInstanced(im, lowCrown = null) {
  const geo = lowCrown || im.geometry;
  const n = im.count;
  const parts = [];
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    im.getMatrixAt(i, m);
    if (Math.abs(m.determinant()) < 1e-9) continue;
    const g = geo.clone();
    g.applyMatrix4(m);
    const cnt = g.attributes.position.count;
    const col = new Float32Array(cnt * 3);
    if (im.instanceColor) im.getColorAt(i, c); else c.setRGB(1, 1, 1);
    const base = g.attributes.color;
    for (let k = 0; k < cnt; k++) {
      const br = base ? base.getX(k) : 1, bg = base ? base.getY(k) : 1, bb = base ? base.getZ(k) : 1;
      col[k * 3] = c.r * br; col[k * 3 + 1] = c.g * bg; col[k * 3 + 2] = c.b * bb;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    for (const key of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(key)) g.deleteAttribute(key);
    parts.push(g);
  }
  if (!parts.length) return null;
  const merged = mergeGeometries(parts);
  const mat = im.material.clone(); mat.vertexColors = true; mat.color.set(0xffffff);
  const mesh = new THREE.Mesh(merged, mat); mesh.name = im.name;
  return mesh;
}
// the website shades matte surfaces with cheap Lambert materials; the GLB gets proper PBR ones
function toPBR(m, cache) {
  if (!m || m.isMeshBasicMaterial || m.isShaderMaterial) return m;
  if (cache.has(m)) return cache.get(m);
  const std = m.isMeshStandardMaterial;
  const p = m.userData.pbr || { roughness: std ? m.roughness : 0.9, metalness: std ? m.metalness : 0 };
  const out = new THREE.MeshStandardMaterial({ name: m.name, color: m.color, map: m.map, vertexColors: m.vertexColors, transparent: m.transparent, opacity: m.opacity,
    side: m.side, depthWrite: m.depthWrite, roughness: std ? m.roughness : p.roughness, metalness: std ? m.metalness : p.metalness });
  if (std) { out.normalMap = m.normalMap; out.envMapIntensity = m.envMapIntensity; }
  // only light fittings and screens glow in the file; the night-time glow on walls, people and glass is a website effect
  if (m.userData.exportGlow > 0) { out.emissive.copy(m.emissive); out.emissiveIntensity = m.userData.exportGlow; }
  if (m.userData.isWinGlass) { out.opacity = 0.3; out.color.set(0x9fb6bd); }
  if (m.alphaTest) out.alphaTest = m.alphaTest;
  cache.set(m, out);
  return out;
}
// ---- the surroundings in the download ----
// The website draws the land, roads, houses, walls and trees round the school with two shaders and only as finely as the viewer
// needs. The file gets the same shapes as ordinary meshes: only the triangles in use, plain normals and one colour per surface.
const FLAT_TINT = { 11: [92, 108, 120], 15: [78, 80, 84], 16: [240, 240, 236], 17: [240, 240, 236], 18: [116, 116, 109], 19: [118, 118, 108], 20: [146, 136, 118] }; // layers whose colour is in the texture
function plainGeometry(g, uvOf) {
  if (g.userData.ring) g = wholeRing(g);
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.aC, X = g.attributes.aX, ix = g.index, all = ix ? ix.count : P.count, s = g.drawRange.start, n = Math.min(all - s, g.drawRange.count);
  if (N instanceof THREE.BufferAttribute && N.itemSize === 3 && N.array instanceof Float32Array && !s && n === all && !C) return g;
  const map = new Int32Array(P.count).fill(-1), idx = new Uint32Array(n), used = [];
  for (let i = 0; i < n; i++) { const k = ix ? ix.getX(s + i) : s + i; if (map[k] < 0) { map[k] = used.length; used.push(k); } idx[i] = map[k]; }
  const m = used.length, pos = new Float32Array(m * 3), nor = new Float32Array(m * 3), uv = uvOf || (U && !C) ? new Float32Array(m * 2) : null, col = C ? new Float32Array(m * 3) : null;
  used.forEach((k, i) => {
    const x = P.getX(k), z = P.getZ(k), nx = N.getX(k), ny = N.getY(k), nz = N.getZ(k), l = Math.hypot(nx, ny, nz);
    pos[i * 3] = x; pos[i * 3 + 1] = P.getY(k); pos[i * 3 + 2] = z; nor[i * 3] = l ? nx / l : 0; nor[i * 3 + 1] = l ? ny / l : 1; nor[i * 3 + 2] = l ? nz / l : 0;
    if (uvOf) { const q = uvOf(x, z); uv[i * 2] = q[0]; uv[i * 2 + 1] = q[1]; } else if (uv) { uv[i * 2] = U.getX(k); uv[i * 2 + 1] = U.getY(k); }
    if (col) { const t = FLAT_TINT[Math.round(X.getX(k))]; for (let c = 0; c < 3; c++) col[i * 3 + c] = Math.pow(t ? t[c] / 255 : [C.getX(k), C.getY(k), C.getZ(k)][c], 2.2); }
  });
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (uv) o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (col) o.setAttribute('color', new THREE.BufferAttribute(col, 3));
  o.setIndex(new THREE.BufferAttribute(m < 65536 ? Uint16Array.from(idx) : idx, 1)); return o;
}
// land and fine objects as they are drawn for someone standing at the school, wherever the viewer is now
function surroundingsForFile() {
  if (typeof LANDMESH === 'undefined' || !LANDMESH.mesh || !window.__worldReady) return [];
  const out = [], add = (m, mat, uvOf) => { const c = new THREE.Mesh(plainGeometry(m.geometry, uvOf), mat); c.name = m.name; c.applyMatrix4(m.matrixWorld); out.push(c); };
  const flat = new THREE.MeshStandardMaterial({ name: 'surroundings', vertexColors: true, roughness: 0.95, metalness: 0 }), land = new THREE.MeshStandardMaterial({ name: 'land', map: TEX.land, roughness: 1, metalness: 0 });
  LANDMESH.lvl.fill(9); drawLand(50, -20, (bi, bj) => Math.hypot(LAND.X0 + bi * 120 + 60 - 50, LAND.Z0 + bj * 120 + 60 + 20) < 420);
  add(LANDMESH.mesh, land, (x, z) => [(x - LAND.X0) / (NEAR.h * 2), (z - LAND.Z0) / (NEAR.h * 2)]);
  LANDMESH.lvl.fill(9); followViewer(true);
  for (let id = 0; id < TILES * TILES; id++) {
    if (tileDist(id, 50, -20) >= NEAR_R) continue;
    let m = TILEMAP.get(id) && TILEMAP.get(id).mesh;
    if (!m) { const mb = new MB(), t = { id, x0: LAND.X0 + (id % TILES) * TILE, z0: LAND.Z0 + Math.floor(id / TILES) * TILE }; for (const f of TILE_PARTS) f(mb, t); m = mb.mesh('Near_' + id); }
    if (m) add(m, flat);
  }
  if (ROADS.mesh) add(ROADS.mesh, flat);
  for (const c of HOUSES.chunks) { const g = c.m.geometry, n = g.drawRange.count; g.setDrawRange(0, hChunkDist(c.k, 50, -20) < 500 ? c.all : c.ni); add(c.m, flat); g.setDrawRange(0, n); }
  return out;
}
async function exportGLB(onStep = () => {}) {
  const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
  onStep('Collecting the model…');
  for (let i = 0; i < 300 && !window.__worldReady; i++) await new Promise((r) => setTimeout(r, 100)); // the surroundings are built during the first seconds
  const root = new THREE.Group(); root.name = 'Colaiste_Cholmcille_Indreabhan';
  const lowCrowns = {};
  for (const [k, blobs] of Object.entries({ broad: [[0, 3.9, 0, 2.0], [0.9, 4.6, 0.4, 1.5], [-0.8, 4.4, -0.5, 1.6]], shrub: [[0, 0.8, 0, 1.1], [0.6, 1.0, 0.3, 0.8]], willow: [[0, 1.6, 0, 1.0], [0.2, 2.4, 0.1, 0.8]] })) {
    lowCrowns[k] = mergeGeometries(blobs.map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, 0).translate(x, y, z)));
  }
  lowCrowns.Furniture_round = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  const groups = [G.terrain, G.common, G.site, G.newBuild, G.existing, G.context, G.trees];
  const prevVis = groups.map((g) => g.visible);
  const landMesh = typeof LANDMESH === 'undefined' ? null : LANDMESH.mesh;
  for (const src of groups) {
    const copy = new THREE.Group(); copy.name = src.name;
    src.traverse((o) => {
      if (o === src || o.userData.overlay || (o.isMesh && (o.material === MAT.near || o === landMesh))) return; // these come from surroundingsForFile()
      if (o.isInstancedMesh) {
        const type = Object.keys(lowCrowns).find((t) => o.name.endsWith('_' + t) || o.name === t);
        const baked = bakeInstanced(o, type ? lowCrowns[type] : null);
        if (baked) copy.add(baked);
      } else if (o.isMesh) {
        const c = new THREE.Mesh(plainGeometry(o.geometry), o.userData.origMat || o.material);
        c.name = o.name || o.parent.name; c.applyMatrix4(o.matrixWorld);
        copy.add(c);
      }
    });
    root.add(copy);
  }
  const around = new THREE.Group(); around.name = 'Surroundings'; for (const m of surroundingsForFile()) around.add(m); if (around.children.length) root.add(around);
  for (const m of peopleForFile()) root.add(m);
  if (CARS.group && CARS.group.parent) for (const m of vehiclesForFile(VEH)) root.add(m);
  // centre the school near the origin (metres, Y up)
  root.position.set(-48, 0, 22);
  root.updateMatrixWorld(true);
  const pbr = new Map();
  root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => toPBR(m, pbr)) : toPBR(o.material, pbr); });
  onStep('Writing the GLB file…');
  const exporter = new GLTFExporter();
  const glb = await exporter.parseAsync(root, { binary: true, onlyVisible: false, maxTextureSize: 1024 });
  groups.forEach((g, i) => { g.visible = prevVis[i]; });
  return glb;
}
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
// deflate with the browser's own CompressionStream (the GLB shrinks about 5x); null where it is not available
async function deflateRaw(u8) {
  if (typeof CompressionStream === 'undefined') return null;
  try { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { return null; }
}
async function zipFiles(files) {
  const enc = new TextEncoder(); const chunks = []; const central = []; let offset = 0;
  const d = new Date(); const dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1); const dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const name = enc.encode(f.name); const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data); const crc = crc32(data);
    const packed = await deflateRaw(data);
    const method = packed && packed.length < data.length ? 8 : 0, body = method ? packed : data;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, method, true);
    lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true); lh.setUint32(18, body.length, true); lh.setUint32(22, data.length, true);
    lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    chunks.push(new Uint8Array(lh.buffer), name, body);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, method, true);
    ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true); ch.setUint32(20, body.length, true); ch.setUint32(24, data.length, true);
    ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + body.length;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}
const README = `Coláiste Cholmcille, Indreabhán, Co. na Gaillimhe: 3D model of the planned extension and refurbishment
=====================================================================================================

File: colaiste-cholmcille.glb (glTF 2.0 binary). Opens in Blender (File > Import > glTF 2.0), Windows 3D Viewer,
macOS Preview/Reality Composer, SketchUp (glTF importer extension), and online viewers such as gltf-viewer.donmccurdy.com.

Units: metres, Y up. Ground floor level (FFL 28.200 m OD) is at Y = 0; first floor 3.825 (32.025 m OD); second floor
7.65 (35.850 m OD). +Z points 10.6 degrees west of true north: the R336 runs along the north of the site and Galway Bay lies to the south (-Z).

The building is modelled inside and out: every room on all three floors with its walls, floors, ceilings and lights,
door openings with door leaves, windows, stairs, lifts, and about 7,000 pieces of furniture, equipment and fittings laid
out to the Department of Education's design guides (SDG 02-03 post-primary, SDG 02-04 special needs, SDG 02-06 and
TN02 sanitary): desks and chairs, rows of two-compartment lockers, lab benches and fume cupboards, workshop machines,
toilets with full-height cubicles, accessible WCs with rails and pull cords, fire and first-aid equipment, and
bilingual Irish/English signage.

Main nodes: New_Build (New_Building_* shell and finishes, Fittings_G/F/S_* furniture and fittings by floor,
Signs_G/F/S_* signs, notices and screens, Doors_*, Light_Fittings, Lift_*_car), Existing_Buildings_Refurbished (the
1955 school house and the 1995/2013 wing), New_Site_Works (Landscape_Hard_* paving, paths and kerbs, Site_Fittings_*
benches, bins, bollards, flagpoles, bike racks and garden, Site_Signs_*, Trees_New_Landscaping_*), Common_Site (R336,
pitch, stream), Surroundings (land, roads and buildings within 2.4 km), Trees, Terrain, Cars.

Built from Galway County Council planning file 22/302 (Healy Partners Architects drawings: floor plans at 1:200, site plan
at 1:500, elevations, sections and landscape plan 1020), the eTenders notice for contract 20-043, the school's video
"An scoil nua", and the Department of Education's School Design Guides SDG 02-03, 02-04, 02-06 and Technical Note TN02.
The surroundings use map data (c) OpenStreetMap contributors (openstreetmap.org/copyright) and Microsoft, through the
Overture Maps Foundation, under the Open Database License; the Copernicus DEM (c) DLR/Airbus, provided under COPERNICUS by
the European Union and ESA; and modified Copernicus Sentinel data 2025.
This is an interpretation for visualisation, not a construction drawing: furniture, colours and landscaping are illustrative.
`;
let DL = null;
(async () => {
  try { DL = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { DL = null; }
  if (DL) { $('btnDownload').hidden = false; $('downloadNote').hidden = false; }
})();
$('btnDownload').addEventListener('click', async () => {
  const btn = $('btnDownload'); if (!DL) return;
  btn.disabled = true; const label = btn.lastChild.textContent;
  try {
    btn.lastChild.textContent = ' Building model…';
    const glb = await exportGLB((s) => { btn.lastChild.textContent = ' ' + s; });
    btn.lastChild.textContent = ' Compressing…';
    const zip = await zipFiles([{ name: 'colaiste-cholmcille.glb', data: new Uint8Array(glb) }, { name: 'README.txt', data: new TextEncoder().encode(README) }]);
    btn.lastChild.textContent = ' Saving…';
    const res = await DL.save({ filename: 'colaiste-cholmcille-3d-model.zip', data: zip });
    if (res && res.status === 'saved') toast('Model saved.');
  } catch (e) {
    const code = e && e.code;
    if (code === 'declined') toast('Download cancelled.');
    else if (code === 'host_unavailable') toast('This app can’t save files. Open the page in a browser to download the model.');
    else if (code === 'rate_limited') toast('A download is already waiting for your answer.');
    else { toast('The model could not be saved here.'); console.error(e); }
  } finally { btn.disabled = false; btn.lastChild.textContent = label; }
});
window.__exportGLB = exportGLB;

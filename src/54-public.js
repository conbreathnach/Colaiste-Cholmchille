// ---------------------------------------------------------------------------
// The shared rooms, each furnished where the approved floor plans draw the pieces: entrance hall, atrium and dining space, servery,
// hall. What the plans leave out (displays, signs, crockery) is kept modest and clear of every door, route and window.
// ---------------------------------------------------------------------------
const PUBLIC_ROOMS = {};                                  // room code -> function that furnishes it
const WALL_WHITE = '#f4f2ec';                            // as the painted walls
const UNIT = { oak: '#b88a5a', oakDark: '#7f5a34', white: '#eeeeea', front: '#e7ecee', sage: '#a9bcb4', steel: '#c3c9cc', dark: '#2b2f33', top: '#f1efe9' };

HOOK.prefabs.push(() => {
  // ---- fitted pieces for the runs along a wall ----
  prefab('fitDoor', 'prop', (P) => { P.box(0, 0.018, 0, 1, -0.5, 0.5, PC.white); P.box(0.018, 0.04, 0.9, 0.925, -0.2, 0.2, '#8f979c'); }); // door or drawer front with a bar handle (scaled to its size)
  prefab('sinkTwin', 'prop', (P) => { // two bowls and a drainer, 1.35 m, the drainer at -z; set into a worktop at y 0
    P.box(0.08, 0.56, -0.02, 0.006, -0.675, 0.675, '#b8bdbf');
    for (let k = 0; k < 6; k++) P.box(0.12, 0.52, 0.006, 0.009, -0.64 + k * 0.08, -0.62 + k * 0.08, '#d3d8da');
    for (const z of [0.05, 0.44]) { P.box(0.13, 0.5, 0.004, 0.008, z - 0.17, z + 0.17, '#6e7477'); P.cyl(0.31, z, 0.025, 0.008, 0.01, '#3c4144', 8); }
    P.cyl(0.05, 0.245, 0.018, 0, 0.24, PC.chrome, 6); P.rod(0.05, 0.24, 0.245, 0.27, 0.26, 0.245, 0.014, PC.chrome); P.rod(0.27, 0.26, 0.245, 0.29, 0.19, 0.245, 0.012, PC.chrome);
  });
  prefab('urn', 'small', (P) => { // counter-top water boiler with its tap and drip tray
    for (const z of [-0.16, 0.16]) P.box(0.05, 0.4, 0, 0.06, z - 0.015, z + 0.015, PC.dark);
    P.box(0.04, 0.4, 0.06, 0.48, -0.19, 0.19, PC.chrome); P.box(0.4, 0.405, 0.32, 0.42, -0.12, 0.12, PC.black); P.box(0.4, 0.46, 0.18, 0.22, -0.03, 0.03, PC.black); P.box(0.38, 0.5, 0, 0.02, -0.1, 0.1, PC.steel);
  });
  prefab('hotWell', 'small', (P) => { // four food pans set into the serving counter
    P.box(0.06, 0.46, 0, 0.012, -0.72, 0.72, '#b8bdbf');
    ['#c2702c', '#6f9a3f', '#efe4c8', '#8a5836'].forEach((c, k) => { const z = -0.525 + k * 0.35; P.box(0.1, 0.42, 0.012, 0.016, z - 0.15, z + 0.15, '#7d8488'); P.box(0.12, 0.4, 0.016, 0.022, z - 0.13, z + 0.13, c); });
    for (const z of [-0.3, 0.42]) { P.rod(0.3, 0.03, z, 0.05, 0.16, z + 0.02, 0.006, PC.chrome); }
  });
  prefab('plates', 'small', (P) => { for (const [z, n] of [[-0.26, 0.2], [0, 0.14], [0.26, 0.17]]) { P.cyl(0, z, 0.1, 0, n, PC.ceramic, 12, 0.115); } });
  // ---- dining space ----
  prefab('milkFridge', 'prop', (P) => { // glazed chiller: water on the upper shelves, milk cartons below (nothing else is sold in a school)
    P.box(0, 0.13, 0, 2.0, -0.32, 0.32, PC.off); for (const z of [-0.32, 0.28]) P.box(0.13, 0.6, 0, 2.0, z, z + 0.04, PC.off);
    P.box(0.13, 0.6, 1.82, 2.0, -0.28, 0.28, '#17324d'); P.box(0.13, 0.6, 0, 0.2, -0.28, 0.28, PC.dark);
    for (let k = 0; k < 5; k++) {
      const y = 0.225 + k * 0.32; P.box(0.14, 0.56, y, y + 0.015, -0.28, 0.28, PC.steel);
      for (let j = 0; j < 6; j++) {
        const z = -0.23 + j * 0.092;
        if (k > 2) { P.cyl(0.47, z, 0.031, y + 0.015, y + 0.19, '#a9d3ea', 6, 0.028); P.box(0.455, 0.485, y + 0.19, y + 0.215, z - 0.015, z + 0.015, '#1f5fae'); }
        else { P.box(0.43, 0.5, y + 0.015, y + 0.15, z - 0.035, z + 0.035, PC.white); P.box(0.43, 0.501, y + 0.15, y + 0.18, z - 0.035, z + 0.035, ['#1f5fae', '#2e8b57', '#1f5fae'][k]); }
      }
    }
    for (const z of [-0.285, 0.255]) P.box(0.58, 0.6, 0.2, 1.82, z, z + 0.03, PC.chrome); P.box(0.6, 0.625, 0.9, 1.3, 0.262, 0.278, PC.chrome); // door stiles and handle
  });
  prefab('trayStack', 'small', (P) => { for (let k = 0; k < 7; k++) P.box(-0.18, 0.18, k * 0.026, k * 0.026 + 0.018, -0.23, 0.23, k % 2 ? '#2e6f73' : '#3f8a8a'); });
  prefab('cutlery', 'small', (P) => { // tray with four pots of cutlery and a pile of napkins
    P.box(-0.13, 0.13, 0, 0.02, -0.3, 0.3, PC.steel); P.box(-0.09, 0.09, 0.02, 0.1, 0.15, 0.28, PC.white);
    for (let k = 0; k < 3; k++) { const z = -0.23 + k * 0.13; P.cyl(0, z, 0.045, 0.02, 0.14, PC.chrome, 8, 0.05); for (const [a, b] of [[-0.02, 0.01], [0.015, -0.015], [0.01, 0.022]]) P.rod(a, 0.1, z + b, a * 1.6, 0.21, z + b * 1.6, 0.006, '#e3e7e9'); }
  });
  prefab('fruitBowl', 'small', (P) => { // apples, oranges and bananas
    P.lathe(0, 0, [[0, 0], [0.08, 0], [0.17, 0.09], [0.16, 0.09], [0.07, 0.015]], PC.off, 10);
    for (const [x, y, z, c] of [[-0.08, 0.09, -0.04, '#b9302b'], [0.02, 0.09, -0.09, '#7fa838'], [0.09, 0.09, 0.0, '#e07f1f'], [0.02, 0.09, 0.08, '#b9302b'], [-0.07, 0.09, 0.06, '#e07f1f'], [0.0, 0.14, 0.0, '#7fa838']]) P.sph(x, y, z, 0.042, c, 1, 0.95, 1, 6, 4);
    P.pipe([[-0.04, 0.15, 0.1], [0.03, 0.18, 0.08], [0.1, 0.165, 0.05]], 0.017, '#e6c229');
  });
  prefab('saladCase', 'prop', (P) => { // low chilled display, 1.2 m, open to the pupils: salads and yoghurt below, sandwiches on the shelf
    P.box(0, 0.36, 0, 0.05, -0.6, 0.6, PC.steel); P.box(0, 0.02, 0.05, 0.42, -0.6, 0.6, '#e4ebee'); P.box(0, 0.3, 0.42, 0.445, -0.6, 0.6, PC.steel); P.box(0.02, 0.22, 0.235, 0.247, -0.59, 0.59, '#cfe0e6');
    for (const z of [-0.6, 0.585]) P.box(0, 0.3, 0.05, 0.42, z, z + 0.015, '#d6e6ec');
    ['#7fa838', '#b9302b', '#e6c229', '#5e8f3a'].forEach((c, k) => { const z = -0.46 + k * 0.19; P.cyl(0.21, z, 0.055, 0.05, 0.11, PC.ceramic, 8, 0.075); P.cyl(0.21, z, 0.07, 0.108, 0.122, c, 8, 0.05); });
    for (let k = 0; k < 5; k++) P.cyl(0.14 + (k % 2) * 0.1, 0.3 + k * 0.05, 0.028, 0.05, 0.11, k % 2 ? '#f4d7df' : PC.white, 6, 0.033);
    for (let k = 0; k < 7; k++) { const z = -0.5 + k * 0.155; P.prism([[0.06, 0.247], [0.18, 0.247], [0.06, 0.36]], z - 0.03, z + 0.03, k % 2 ? '#d9b87c' : '#c99b5c', 'z'); }
  });
  prefab('payPoint', 'small', (P) => { P.box(-0.07, 0.07, 0, 0.015, -0.09, 0.09, PC.black); P.rbox(0.0, 0.1, 0, 0.02, 0.19, 0.12, 0, PC.black, 0, 0.35); P.rbox(0.013, 0.105, 0, 0.004, 0.13, 0.1, 0, '#8ec5e8', 0, 0.35); }); // reader for the pupils' lunch cards
  prefab('queuePost', 'prop', (P) => { P.cyl(0, 0, 0.17, 0, 0.012, PC.dark, 12); P.cyl(0, 0, 0.15, 0.012, 0.03, PC.steel, 12, 0.05); P.cyl(0, 0, 0.028, 0.03, 0.94, PC.steel, 8); P.cyl(0, 0, 0.034, 0.84, 0.97, PC.dark, 8); }); // post of a belt barrier
  prefab('tableJug', 'small', (P) => { // water jug and three tumblers for the middle of a table
    P.lathe(0, 0, [[0, 0], [0.055, 0], [0.062, 0.12], [0.05, 0.2], [0.056, 0.22]], '#bfe0ee', 8); P.pipe([[-0.055, 0.18, 0], [-0.1, 0.16, 0], [-0.1, 0.07, 0], [-0.06, 0.05, 0]], 0.008, '#bfe0ee');
    for (const [x, z] of [[0.05, 0.13], [-0.05, 0.16], [0.02, -0.14]]) P.cyl(x, z, 0.028, 0, 0.09, '#d7ecf4', 6, 0.034);
  });
  // ---- entrance hall ----
  prefab('benchSoft', 'prop', (P) => { // low upholstered waiting bench, 1.2 m, its front along +x
    P.box(-0.2, 0.2, 0, 0.08, -0.52, 0.52, PC.dark); P.box(-0.25, 0.25, 0.08, 0.33, -0.6, 0.6, PC.oak);
    for (const s of [-1, 1]) P.slab(-0.25, 0.25, 0.33, 0.45, s * 0.008, s * 0.6, 0.035, '#2e6f73', 'z');
  });
  // ---- hall: basketball goal hung from the roof, braced towards the middle of the hall, nothing behind it. The front of the backboard is at x 0. ----
  prefab('hoop', 'prop', (P) => {
    const H = ((BLD.levels.find((L) => L.id === 'G').ceils || []).find((c) => c.room === 'R.032') || { y: 8.95 }).y, st = '#4a5560', yb = 4.35, ym = (yb + H) / 2;
    for (const s of [-1, 1]) { P.box(-0.13, -0.07, 2.95, H, s * 0.42 - 0.03, s * 0.42 + 0.03, st); P.rod(-0.1, yb, s * 0.42, 0.55 * (H - yb), H, s * 0.42, 0.028, st); P.rod(-0.1, yb, -s * 0.42, -0.1, ym, s * 0.42, 0.012, st); P.rod(-0.1, ym, -s * 0.42, -0.1, H, s * 0.42, 0.012, st); }
    for (const y of [3.0, 3.86, yb, ym, H - 0.04]) P.box(-0.12, -0.08, y - 0.025, y + 0.025, -0.42, 0.42, st);
    P.box(0.55 * (H - yb) - 0.05, 0.55 * (H - yb) + 0.05, H - 0.05, H, -0.5, 0.5, st);
    P.box(-0.07, -0.02, 2.98, 3.04, -0.2, 0.2, st); P.box(-0.07, -0.02, 3.82, 3.88, -0.42, 0.42, st);
    P.box(-0.02, 0, 2.9, 3.95, -0.9, 0.9, '#d9edf4');
    for (const y of [2.9, 3.9]) P.box(0, 0.002, y, y + 0.05, -0.9, 0.9, PC.white); for (const z of [-0.9, 0.85]) P.box(0, 0.002, 2.95, 3.9, z, z + 0.05, PC.white);
    for (const y of [3.05, 3.45]) P.box(0, 0.003, y, y + 0.05, -0.295, 0.295, PC.white); for (const z of [-0.295, 0.245]) P.box(0, 0.003, 3.1, 3.45, z, z + 0.05, PC.white);
    P.box(-0.06, 0.0, 2.86, 2.9, -0.9, 0.9, '#2f5f9a'); // padding along the lower edge
    P.box(0, 0.16, 3.02, 3.05, -0.05, 0.05, '#e8512a'); P.torus(0.375, 3.05, 0, 0.225, 0.011, '#e8512a', 18);
    for (let k = 0; k < 10; k++) for (const d of [-1, 1]) { const a = (k / 10) * Math.PI * 2, b = a + d * Math.PI / 5; P.rod(0.375 + Math.cos(a) * 0.22, 3.045, Math.sin(a) * 0.22, 0.375 + Math.cos(b) * 0.14, 2.64, Math.sin(b) * 0.14, 0.004, '#f4f4f4'); }
  });
  for (const n of ['milkFridge', 'benchSoft', 'queuePost']) SOLID.add(n);
});

// ---- runs along a wall, as the plans draw them: a0 to a1 along side s of the room, heights above its floor ----
function runBox(r, s, a0, a1, d0, d1, y0, y1, col) { // one box from d0 to d1 off the wall
  const S = side(r, s), [x, z] = S.at((a0 + a1) / 2, (d0 + d1) / 2);
  put('unitBox', x, r.y + (y0 + y1) / 2, z, S.rot, col, [d1 - d0, y1 - y0, a1 - a0]);
}
// base units d deep under one worktop: plinth, carcass, a front about every 0.6 m; gaps: stretches left out for an appliance under the worktop
function baseRun(r, s, a0, a1, o = {}) {
  const { d = 0.6, h = 0.9, gaps = [], front = UNIT.front, body = UNIT.white, top = UNIT.steel, up = true } = o;
  for (const [p, q] of minusTaken([[a0, a1]], gaps, 0.15, 0)) {
    runBox(r, s, p, q, 0, d - 0.06, 0, 0.1, UNIT.dark); runBox(r, s, p, q, 0, d - 0.03, 0.1, h - 0.04, body);
    const n = Math.max(1, Math.round((q - p) / 0.6)), w = (q - p) / n;
    for (let k = 0; k < n; k++) atWall(r, s, p + (k + 0.5) * w, 'fitDoor', r.y + 0.115, front, [1, h - 0.175, w - 0.012], d - 0.03);
  }
  runBox(r, s, a0, a1, 0, d, h - 0.04, h, top);
  if (up) runBox(r, s, a0, a1, 0, 0.016, h, h + 0.1, top);
}
function wallRun(r, s, a0, a1, o = {}) { // wall cupboards
  const { d = 0.32, y0 = 1.45, y1 = 2.15, front = UNIT.front, body = UNIT.white } = o, n = Math.max(1, Math.round((a1 - a0) / 0.6)), w = (a1 - a0) / n;
  runBox(r, s, a0, a1, 0, d - 0.018, y0, y1, body);
  for (let k = 0; k < n; k++) runBox(r, s, a0 + k * w + 0.004, a0 + (k + 1) * w - 0.004, d - 0.018, d, y0 + 0.004, y1 - 0.004, front);
}
function matWell(x, y, z, sx, sz) { // entrance matting set into the floor in its aluminium frame, the inserts across the way people walk (along x)
  fb(x, y + 0.003, z, sx, 0.006, sz, 0, '#a3a9ad'); fb(x, y + 0.006, z, sx - 0.06, 0.012, sz - 0.06, 0, '#4b5057');
  const n = Math.round(sx / 0.12); for (let k = 1; k < n; k++) fb(x - sx / 2 + (k * sx) / n, y + 0.0075, z, 0.012, 0.013, sz - 0.07, 0, '#7f868b');
}

// ---- printed panels ----
const MENU = [['Anraith glasraí agus arán donn', 'Vegetable soup and brown bread'], ['Curaí sicín agus rís', 'Chicken curry and rice'], ['Pasta le hanlann trátaí', 'Pasta with tomato sauce'],
  ['Sailéid agus ceapairí', 'Salads and sandwiches'], ['Torthaí úra agus iógart', 'Fresh fruit and yoghurt'], ['Bainne agus uisce', 'Milk and water']];
function menuCell() {
  return signCell('biachlar', 470, 240, (c, w, h) => {
    c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9c46a'; c.fillRect(16, 46, w - 32, 2);
    c.fillStyle = '#ffffff'; c.font = `700 26px ${SANS}`; c.fillText('Biachlár an Lae', 16, 34); c.fillStyle = '#b9cadb'; c.font = `400 14px ${SANS}`; c.textAlign = 'right'; c.fillText("Today's menu", w - 16, 34); c.textAlign = 'left';
    MENU.forEach(([ga, en], i) => { const y = 72 + i * 26; c.fillStyle = '#ffffff'; c.font = `600 16px ${SANS}`; c.fillText(ga, 16, y); c.fillStyle = '#9fb6cb'; c.font = `400 11px ${SANS}`; c.textAlign = 'right'; c.fillText(en, w - 16, y); c.textAlign = 'left'; });
    c.fillStyle = '#e9c46a'; c.font = `500 12px ${SANS}`; c.fillText('Ailléirginí? Fiafraigh den fhoireann.', 16, h - 9);
  });
}
function drinksCell() { return signCell('deochanna', 150, 40, (c, w, h) => { c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `600 19px ${SANS}`; c.fillText('Uisce · Bainne', w / 2, 27); c.textAlign = 'left'; }); }
function proverbCell() { // lettering for the tall wall of the atrium: a proverb about looking after each other
  return signCell('seanfhocal', 960, 236, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#17324d';
    fitFont(c, 'a mhaireann na daoine', w - 20, 92, 600); c.fillText('Is ar scáth a chéile', w / 2, 84); c.fillText('a mhaireann na daoine', w / 2, 178);
    c.fillStyle = '#2e6f73'; c.font = `500 28px ${SANS}`; c.fillText('People live in each other’s shelter', w / 2, 226); c.textAlign = 'left';
  });
}

// ---- entrance hall: matting inside both pairs of outside doors, the way to the steps and the platform lift left clear -------------
PUBLIC_ROOMS['R.037'] = (r) => {
  const y = r.y;
  matWell(40.52, y, -11.15, 1.8, 2.3); matWell(43.8, y, -11.0, 1.8, 1.94);
  // the solid wall between the court doors and the atrium: trophies and keepsakes under the name of the school, facing the visitors from the plaza
  atWall(r, 'x1', -13.02, 'trophyCab', y); wallSign(r, 'x1', -13.02, y + 2.55, schoolSignCell(), 1.6, 0.57); claim(r, 'x1', -14.0, -12.05);
  put('benchSoft', 44.44, y, -9.2, Math.PI);              // against the glass, looking across the hall
  // on the thick end of the hall wall (0.9 m wide): the day's screen, where to go, and the defibrillator below
  const face = 39.7, z = -13.3;
  fb(face + 0.03, y + 2.52, z, 0.06, 0.52, 0.88, 0, '#15181b'); signQuad(screenCell('welcome'), face + 0.061, y + 2.52, z, 0, 0.84, 0.467, 'lit');
  put('signPlate', face, y + 1.86, z, 0, UNIT.dark, [1, 0.52, 0.86]);
  signQuad(wayCell('entrance', [['0', 'Fáiltiú · Oifig', 'Reception · Office'], ['0', 'Bialann · Halla', 'Dining · Hall'], ['1', 'Saotharlanna · Ealaín', 'Labs · Art'], ['2', 'Leabharlann', 'Library']]), face + 0.014, y + 1.86, z, 0, 0.84, 0.5);
  put('aed', face, y + 0.95, z + 0.21, 0); signQuad(safetyCell('aed'), face + 0.012, y + 1.17, z - 0.23, 0, 0.32, 0.32);
  // the ceiling lies above the old eaves: the wall over the glazed screen goes up to it, and a boxed downstand covers the gutter
  const c = ceilOf(r); if (c > 4) { fb(42.15, (3.825 + c) / 2, -14.03, 5.2, c - 3.825, 0.06, 0, WALL_WHITE); fb(42.15, (3.92 + c) / 2, -7.0, 5.24, c - 3.92, 0.46, 0, WALL_WHITE); }
};

// ---- social and dining space: two rows of tables as drawn, wide aisles between them ----------------------------------------------
function dinerAt(r, x, z) {
  put('diner', x, r.y, z); put('tableJug', x, r.y + 0.73, z, x * 5 + z * 3);
  for (const s of [-1, 1]) for (const k of [-0.5, 0.5]) SEATS.push({ x: x + s * 0.6, y: r.y, z: z + k, h: s > 0 ? Math.PI : 0, room: r.code, bench: true });
}
PUBLIC_ROOMS['R.001'] = (r) => {
  const y = r.y, top = 3.4; // of the boxed-in track of the movable wall
  for (const x of [43.13, 45.68]) for (const z of [-27.42, -23.82, -21.02, -18.28]) dinerAt(r, x, z);
  const h = Math.min(1.6, ceilOf(r) - y - top - 0.7); signQuad(proverbCell(), 39.612, y + (top + ceilOf(r)) / 2, -21.07, 0, h * (960 / 236), h, 'decal');
  atWall(r, 'x0', -14.96, 'bins3', y); atWall(r, 'x1', -28.87, 'bins3', y); // by the way out to the entrance hall, and by the doors to the court
  atWall(r, 'x0', -28.36, 'fountain', y); wallSign(r, 'x0', -28.36, y + 1.62, safetyCell('water'), 0.16, 0.19);
  plant(46.72, y, -14.86, 1.4);
  claim(r, 'x0', -28.9, -27.9); claim(r, 'x0', -15.5, -14.4); claim(r, 'x1', -28.9, -26.3);
};
PUBLIC_ROOMS['R.001a'] = (r) => { // counter along the wall of the servery, 5.9 m long and 0.6 deep, passing below the hatch; pupils come from the corridor
  const y = r.y, a0 = -37.1, a1 = -31.2, s = 'x0';
  for (const x of [43.13, 45.68]) for (const z of [-36.1, -33.3, -30.35]) dinerAt(r, x, z);
  runBox(r, s, a0, a1, 0, 0.35, 0, 0.09, UNIT.dark); runBox(r, s, a0, a1, 0, 0.39, 0.09, 0.88, UNIT.oak);
  for (let k = 1; k < 10; k++) { const a = a0 + (k * (a1 - a0)) / 10; runBox(r, s, a - 0.004, a + 0.004, 0.39, 0.392, 0.1, 0.87, UNIT.oakDark); }
  runBox(r, s, a0, a1, 0, 0.42, 0.88, 0.92, UNIT.top);
  for (const d of [0.45, 0.515, 0.58]) runBox(r, s, a0 + 0.02, a1 - 0.02, d - 0.012, d + 0.012, 0.86, 0.884, UNIT.steel);         // rail for the trays
  for (let k = 0; k < 6; k++) { const a = a0 + 0.35 + (k * (a1 - a0 - 0.7)) / 5; runBox(r, s, a - 0.012, a + 0.012, 0.39, 0.592, 0.836, 0.86, UNIT.steel); }
  const on = (n, a, d = 0.21, rot = 0) => { const [x, z] = side(r, s).at(a, d); put(n, x, y + 0.92, z, rot); };
  on('trayStack', -36.78); on('cutlery', -36.2); on('fruitBowl', -35.62); atWall(r, s, -34.75, 'saladCase', y + 0.92, null, 1, 0.02); on('payPoint', -31.5, 0.25);
  atWall(r, s, -35.45, 'signPlate', y + 1.87, '#17324d', [1.5, 0.89, 1.7]); wallSign(r, s, -35.45, y + 1.87, menuCell(), 1.66, 0.848, 'sign', 0.021);
  const post = [-36.5, -34.9, -33.3, -31.7]; for (const z of post) put('queuePost', 41.46, y, z);                                  // lane of 1.25 m beside the counter
  for (let k = 0; k < 3; k++) fb(41.46, y + 0.905, (post[k] + post[k + 1]) / 2, 0.004, 0.05, 1.54, 0, '#17324d');
  atWall(r, s, -29.07, 'milkFridge', y); atWall(r, s, -29.07, 'drinksFridge', y); wallSign(r, s, -29.07, y + 1.91, drinksCell(), 0.54, 0.144, 'sign', 0.603);
  claim(r, s, a0, -28.9);
};

// ---- servery kitchen: worktops along two walls and behind the hatch, boiler, two sinks, dishwasher, fridge and freezer as drawn ----
PUBLIC_ROOMS['R.002'] = (r) => {
  const y = r.y, wt = y + 0.9;
  const front = UNIT.sage;
  baseRun(r, 'x0', -34.4, -29.2, { d: 0.65, front, gaps: [[-31.0, -30.38]] }); atWall(r, 'x0', -30.69, 'dishwasher', y, null, [1.03, 1, 1.02]);
  wallRun(r, 'x0', -34.4, -29.55, { front });
  atWall(r, 'x0', -33.5, 'urn', wt, null, 1, 0.06); atWall(r, 'x0', -32.22, 'sinkTwin', wt, null, 1, 0.02); atWall(r, 'x0', -30.2, 'microwave', wt, null, 1, 0.05);
  baseRun(r, 'z1', 34.9, 35.98, { d: 0.55, front }); baseRun(r, 'z1', 37.22, 39.2, { d: 0.55, front });
  for (const x of [36.3, 36.9]) atWall(r, 'z1', x, 'fridge', y, null, [0.92, 1, 0.98]);
  { const S = side(r, 'z1'), at = (n, a, d) => { const [x, z] = S.at(a, d); put(n, x, wt, z, S.rot); }; at('plates', 37.75, 0.24); at('trayStack', 38.7, 0.26); at('fruitBowl', 35.5, 0.28); }
  baseRun(r, 'x1', -34.4, -31.2, { d: 0.57, front, up: false }); atWall(r, 'x1', -32.95, 'hotWell', wt, null, 1, 0.03); atWall(r, 'x1', -33.98, 'plates', wt, null, 1, 0.3);
};

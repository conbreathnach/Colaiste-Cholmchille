// ---------------------------------------------------------------------------
// The shared rooms, each furnished where the approved floor plans draw the pieces: entrance hall, atrium and dining space, servery,
// hall, offices, fitness suite and the ground floor of the 1955 school. The plans show the library and the meditation room empty: these are laid out by use.
// What the plans leave out elsewhere (displays, signs, crockery) is kept modest and clear of every door, route and window.
// ---------------------------------------------------------------------------
const PUBLIC_ROOMS = {};                                  // room code -> function that furnishes it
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
  prefab('wallBars', 'prop', (P) => { // one bay of wall bars, 0.9 m wide and 2.5 m high, the top bar standing forward
    for (const z of [-0.43, 0.43]) P.box(0, 0.11, 0, 2.5, z - 0.02, z + 0.02, '#c99a5f');
    for (let k = 0; k < 14; k++) P.box(0.05, 0.085, 0.14 + k * 0.158, 0.165 + k * 0.158, -0.41, 0.41, '#d9b27c');
    P.box(0.085, 0.12, 2.4, 2.43, -0.41, 0.41, '#d9b27c');
  });
  // ---- PE stores: steel rack 1.17 m long and 0.55 deep, and what lies on a shelf of it (origin: back of the rack, on the shelf) ----
  prefab('peRack', 'prop', (P) => {
    for (const x of [0.02, 0.53]) for (const z of [-0.565, 0.565]) P.box(x - 0.018, x + 0.018, 0, 2.05, z - 0.018, z + 0.018, '#5d6d7a');
    for (const y of [0.18, 0.78, 1.38, 1.98]) P.box(0.01, 0.54, y, y + 0.025, -0.56, 0.56, '#c9ced1');
    for (const y of [0.18, 0.78, 1.38]) P.box(0.54, 0.552, y, y + 0.08, -0.56, 0.56, '#5d6d7a');
  });
  prefab('rowBalls', 'small', (P) => { ['#c8591f', '#f1f1ee', '#c8591f', '#e8d02c'].forEach((c, k) => P.sph(0.38, 0.115, -0.41 + k * 0.27, 0.115, c, 1, 1, 1, 11, 7)); });
  prefab('rowCrates', 'small', (P) => { for (const [z, c, d] of [[-0.28, '#2f6db0', '#e8d02c'], [0.27, '#2e8b57', '#e8602c']]) { P.box(0.1, 0.5, 0, 0.24, z - 0.24, z + 0.24, c); P.box(0.12, 0.48, 0.24, 0.28, z - 0.21, z + 0.21, d); P.box(0.5, 0.505, 0.15, 0.19, z - 0.06, z + 0.06, '#1b1d1f'); } });
  prefab('rowCones', 'small', (P) => {
    for (const z of [-0.42, -0.16, 0.1]) { P.box(0.24, 0.48, 0, 0.02, z - 0.12, z + 0.12, '#e8602c'); P.cyl(0.36, z, 0.09, 0.02, 0.34, '#e8602c', 10, 0.022); P.cyl(0.36, z, 0.07, 0.13, 0.2, '#f4f4f0', 10, 0.055); }
    P.cyl(0.36, 0.38, 0.11, 0, 0.1, '#e8d02c', 10); P.cyl(0.36, 0.38, 0.11, 0.1, 0.2, '#2f6db0', 10);
  });
  prefab('rowHelmets', 'small', (P) => { ['#17324d', '#f1f1ee', '#7a2531', '#17324d'].forEach((c, k) => { const z = -0.42 + k * 0.28; P.sph(0.34, 0.11, z, 0.125, c, 1.1, 0.95, 0.92, 8, 5); for (const y of [0.05, 0.09]) P.box(0.45, 0.475, y, y + 0.012, z - 0.075, z + 0.075, '#c9ced1'); }); });
  prefab('rowHurls', 'small', (P) => { // hurleys lying on the shelf, and a bucket of sliotars
    for (let k = 0; k < 6; k++) { const x = 0.12 + (k % 3) * 0.14, y = 0.012 + Math.floor(k / 3) * 0.026; P.box(x - 0.016, x + 0.016, y - 0.011, y + 0.011, -0.54, 0.12, '#d9b98a'); P.box(x - 0.03, x + 0.055, y - 0.008, y + 0.008, 0.12, 0.29, '#d2ae78'); }
    P.cyl(0.3, 0.43, 0.095, 0, 0.2, '#2f6db0', 10, 0.115); P.cyl(0.3, 0.43, 0.1, 0.2, 0.215, '#f4f4f0', 8);
  });
  for (const n of ['milkFridge', 'benchSoft', 'queuePost', 'peRack', 'wallBars']) SOLID.add(n);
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
  }, 0.8);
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
};

// ---- social and dining space: two rows of tables as drawn, wide aisles between them ----------------------------------------------
function dinerAt(r, x, z) {
  put('diner', x, r.y, z); put('tableJug', x, r.y + 0.73, z, x * 5 + z * 3);
  for (const s of [-1, 1]) for (const k of [-0.5, 0.5]) SEATS.push({ x: x + s * 0.6, y: r.y, z: z + k, h: s > 0 ? Math.PI : 0, room: r.code, bench: true });
}
PUBLIC_ROOMS['R.001'] = (r) => {
  const y = r.y, top = 3.4; // of the boxed-in track of the movable wall
  for (const x of [43.13, 45.68]) for (const z of [-27.42, -23.82, -21.02, -18.28]) dinerAt(r, x, z);
  const h = Math.min(1.6, ceilOf(r) - y - top - 0.7); signQuad(proverbCell(), 39.612, ceilOf(r) - 0.22 - h / 2, -21.07, 0, h * (960 / 236), h, 'decal');   // high up: from the entrance the bay of the parked panels stands before the lower part of the wall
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
  baseRun(r, 'x1', -34.4, -31.2, { d: 0.57, front, up: false }); atWall(r, 'x1', -32.86, 'hotWell', wt, null, 1, 0.03); atWall(r, 'x1', -33.99, 'plates', wt, null, 1, 0.3);
};

// ---- sports hall -----------------------------------------------------------------------------------------------------------------
// The walls as sections B-B and E-E draw them: painted blockwork between smooth piers and ring beams, and a band of timber slats
// against the echo, 3.5 m up on the long walls and 6.3 m up on the short ones.
// part of a printed cell, in fractions from its left edge and from its foot
const subCell = (c, f0, f1, g0, g1) => ({ u0: c.u0 + f0 * (c.u1 - c.u0), u1: c.u0 + f1 * (c.u1 - c.u0), v0: c.v0 + g0 * (c.v1 - c.v0), v1: c.v0 + g1 * (c.v1 - c.v0), w: c.w, h: c.h });
function slatCell() { // upright timber slats, 50 mm apart, 1.1 m of them; the pattern carries on into a margin, so that a neighbour in the atlas never shows at a joint
  const M = 24, W = 352, H = 40, R = mulberry32(243);
  return subCell(signCell('slats', W + 2 * M, H, (c, w, h) => {
    const col = Array.from({ length: 22 }, () => 0.9 + R() * 0.14);
    c.fillStyle = '#3f2f21'; c.fillRect(0, 0, w, h);
    for (let k = -2; k < 24; k++) { c.fillStyle = hex('#bb8d5e', col[(k + 22) % 22]); c.fillRect(M + k * 16 + 2, 0, 11, h); }
  }), M / (W + 2 * M), 1 - M / (W + 2 * M), 0.45, 0.55);
}
// a pattern of cells cw x ch metres over a1 - a0 by y1 - y0 of a wall, set out from the corner of the room and from height oy
function tileWall(r, s, a0, a1, y0, y1, cell, cw, ch, kind, off = 0, oy = 0) {
  const S = side(r, s), back = s === 'x0' || s === 'z1'; // there the reader's right-hand side is towards a0
  for (let A = S.a0 + Math.floor((a0 - S.a0) / cw + 1e-6) * cw; A < a1 - 0.01; A += cw) for (let B = oy + Math.floor((y0 - oy) / ch + 1e-6) * ch; B < y1 - 0.01; B += ch) {
    const p = Math.max(a0, A), q = Math.min(a1, A + cw), lo = Math.max(y0, B), hi = Math.min(y1, B + ch), f = [(p - A) / cw, (q - A) / cw], [x, z] = S.at((p + q) / 2, off);
    if (back) f.reverse();
    signQuad(subCell(cell, f[0], f[1], (lo - B) / ch, (hi - B) / ch), x, r.y + (lo + hi) / 2, z, S.rot, q - p, hi - lo, kind);
  }
}
// painted blockwork over a field of wall: the tile pattern of the wet rooms, drawn out to blocks of 450 x 225 mm and laid in half bond, one strip to a course
function blockwork(gb, r, s, a0, a1, y0, y1) {
  const S = side(r, s), n = S.alongX ? [0, 0, -S.out] : [-S.out, 0, 0];
  for (let k = Math.floor(y0 / 0.225 + 1e-6); k * 0.225 < y1 - 0.01; k++) {
    const lo = Math.max(y0, k * 0.225), hi = Math.min(y1, (k + 1) * 0.225), u = (a) => (a - S.a0) / 3.6 + (k % 2 ? 1 / 16 : 0) + ((k * 3) % 8) / 8, P = [[a0, lo], [a1, lo], [a1, hi], [a0, hi]];
    for (const i of S.alongX === S.out > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { const [a, y] = P[i], [x, z] = S.at(a, 0.006); gb.p.push(x, r.y + y, z); gb.n.push(...n); gb.u.push(u(a), y / 1.8); }
  }
}
function wallHoles(r, s) { // doors and windows in side s of a room with their frames: [from, to, foot, head], heights above its floor
  const S = side(r, s), out = [];
  for (const L of BLD.levels) {
    for (const d of L.doors) if ((d.ax === 'x') === S.alongX && Math.abs((S.alongX ? d.z : d.x) - S.c) < 0.6) out.push([(S.alongX ? d.box[0] : d.box[2]) - 0.09, (S.alongX ? d.box[1] : d.box[3]) + 0.09, d.base - r.y - 0.1, d.head - r.y + 0.09]);
    for (const w of L.windows) if ((w.dir === 'N' || w.dir === 'S') === S.alongX && Math.abs(w.plane - S.c) < 0.8) out.push([w.a0 - 0.07, w.a1 + 0.07, w.sill - r.y - 0.07, w.head - r.y + 0.07]);
  }
  return out;
}
// the parts of a field of wall [a0, a1, y0, y1] that the openings leave
const wallLeft = (field, holes) => holes.reduce((out, [p, q, lo, hi]) => out.flatMap(([a, b, c, d]) => (q <= a || p >= b || hi <= c || lo >= d ? [[a, b, c, d]]
  : [[a, p, c, d], [q, b, c, d], [Math.max(a, p), Math.min(b, q), c, lo], [Math.max(a, p), Math.min(b, q), hi, d]].filter(([i, j, k, l]) => j - i > 0.02 && l - k > 0.02))), [field]);
function wordsCell() { return signCell('neart', 960, 110, (c, w, h) => { c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#17324d'; fitFont(c, 'Ní neart go cur le chéile', w - 20, 92, 600); c.fillText('Ní neart go cur le chéile', w / 2, 80); c.textAlign = 'left'; }, 0.72); }
function hallWalls(r) {
  const B = new Part('Hall_Blockwork', G.newBuild), slat = slatCell(), long = [[13.7, 18.05], [18.65, 25.9], [26.5, 33.8], [34.4, 38.85]], short = [[-28.9, -21.43], [-20.77, -13.3]];
  for (const [s, bays, fields, b0, b1] of [['z0', long, [[0.1, 3.07], [4.64, 6.91]], 3.49, 4.64], ['z1', long, [[0.1, 3.07], [4.64, 6.91]], 3.49, 4.64], ['x0', short, [[0.1, 3.09], [3.86, 6.3]], 6.3, 7.45], ['x1', short, [[0.1, 3.09], [3.86, 6.3]], 6.3, 7.45]]) {
    const S = side(r, s), holes = wallHoles(r, s);
    for (const [a0, a1] of bays) for (const [y0, y1] of fields) for (const [p, q, lo, hi] of wallLeft([a0, a1, y0, y1], holes)) blockwork(B.g('p:tiles'), r, s, p, q, lo, hi);
    runBox(r, s, S.a0, S.a1, 0, 0.034, b0, b1, '#3f2f21'); for (const y of [b0 - 0.03, b1]) runBox(r, s, S.a0, S.a1, 0, 0.055, y, y + 0.03, UNIT.oak);
    tileWall(r, s, S.a0, S.a1, b0, b1, slat, 1.1, b1 - b0, 'sign', 0.034, b0);
  }
  foldInto(B.build({ cast: false }), [G.newBuild]);        // into the tiled walls: no draw call of its own
  for (const [a0, a1] of [[-27.02, -22.2], [-19.95, -17.05], [-14.8, -13.34]]) { // padding behind the east goal, between the doors
    const n = Math.round((a1 - a0) / 0.97), w = (a1 - a0) / n;
    for (let k = 0; k < n; k++) atWall(r, 'x0', a0 + (k + 0.5) * w, 'wallPad', r.y + 0.12, '#2f5f9a', [1, 1.9, w - 0.01]);
  }
  signQuad(wordsCell(), 30.15, r.y + 5.78, r.rect[2] + 0.008, -Math.PI / 2, 6.6, 6.6 * (110 / 960), 'decal');
}
PUBLIC_ROOMS['R.032'] = (r) => { furnishHall(r); hallWalls(r); };

// ---- PE stores: racks 0.55 m deep round three walls as drawn, the wheeled things in the middle, the doors free --------------------
function kitRack(r, s, a, rows) { // one rack and what lies on its shelves, from the lowest up
  atWall(r, s, a, 'peRack', r.y);
  rows.forEach((n, k) => { if (n) atWall(r, s, a, n, r.y + 0.205 + k * 0.6); });
}
const RACKS = [['rowBalls', 'rowBalls', 'rowCones'], ['rowCrates', 'rowHelmets', 'rowHurls'], ['rowCrates', 'rowBalls', 'rowCrates'], ['rowCones', 'rowCrates', 'rowHelmets'], ['rowBalls', 'rowHurls', 'rowCrates']];
PUBLIC_ROOMS['R.022'] = (r) => {
  [-21.85, -20.66, -19.47].forEach((z, k) => kitRack(r, 'x0', z, RACKS[k])); [11.15, 12.35].forEach((x, k) => { kitRack(r, 'z0', x, RACKS[4 - k]); kitRack(r, 'z1', x, RACKS[k * 3]); });
  put('matTrolley', 12.05, r.y, -19.56, Math.PI / 2); put('ballCage', 11.62, r.y, -21.95, 0);
};
PUBLIC_ROOMS['R.021'] = (r) => {
  [-16.86, -15.69, -14.52].forEach((z, k) => kitRack(r, 'x0', z, RACKS[4 - k])); [11.15, 12.35].forEach((x, k) => kitRack(r, 'z1', x, RACKS[2 + k]));
  atWall(r, 'z0', 12.05, 'hurleyRack', r.y, null, 1, 0.02); put('tableTennis', 12.05, r.y, -14.42, 0);
};

// ---- PE teachers' room: worktop under the window to the hall and round the glazed corner, tall cupboard, controls of the hall ------
PUBLIC_ROOMS['R.027'] = (r) => {
  const y = r.y, h = 0.73, o = { h, top: UNIT.oak, up: false };
  baseRun(r, 'x0', -31.45, -29.2, { ...o, d: 0.7, gaps: [[-30.5, -30.0]] }); baseRun(r, 'z1', 19.2, 21.92, { ...o, d: 0.56, gaps: [[19.2, 21.46]] });
  runBox(r, 'z1', 21.94, 22.33, 0, 0.55, 0, 2.0, UNIT.white); atWall(r, 'z1', 22.135, 'fitDoor', y + 0.06, UNIT.front, [1, 1.9, 0.37], 0.55);
  pcAt(20.62, y + h, -29.4, -Math.PI / 2); put('swivel', 20.62, y, -30.12, -Math.PI / 2, '#2b3a4a'); SEATS.push({ x: 20.62, y, z: -30.12, h: -Math.PI / 2, room: r.code });
  put('phone', 21.25, y + h, -29.45, Math.PI / 2); put('mug', 19.75, y + h, -29.5, 0.4, '#e8d02c'); put('copies', 19.95, y + h, -29.42, 1.4);
  // lights, goals, net and loudspeakers of the hall are worked from here
  runBox(r, 'x0', -29.6, -29.26, 0, 0.09, 1.2, 1.68, '#d9dcde'); for (let k = 0; k < 6; k++) runBox(r, 'x0', -29.54 + (k % 2) * 0.14, -29.45 + (k % 2) * 0.14, 0.09, 0.1, 1.27 + Math.floor(k / 2) * 0.13, 1.34 + Math.floor(k / 2) * 0.13, ['#2e8b57', '#c0392b', '#2b2f33', '#2b2f33', '#e6c229', '#2b2f33'][k]);
  atWall(r, 'z0', 20.76, 'firstAidBox', y + 1.35); atWall(r, 'x1', -30.1, 'wboard', y + 1.15, null, [1, 0.75, 0.5]);
};

// ---- library and meditation room: the plan draws their walls, glass and doors only. Shelves on the inside walls, tables at the south
//      glass, the issue desk facing the door, and 1.2 m of way between them ----------------------------------------------------------
HOOK.prefabs.push(() => {
  const COLS = ['#7a3b34', '#2f5d7c', '#c49a3a', '#3f6b45', '#6b4f8a', '#b8643a', '#e4dccb', '#30343a', '#8c2f39', '#46708f', '#d9d2c2', '#2a7f78'];
  const face = (P, pts, want, col) => { // one-sided rectangle turned to where it is wanted
    const [a, b, c] = pts, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const Q = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0 ? [pts[0], pts[3], pts[2], pts[1]] : pts, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(Q.flat()), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([...want, ...want, ...want, ...want]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); P._add(g, col);
  };
  // books on a shelf at height y from z a to b, their backs to x f, looking to dir (1 or -1): only the faces that can be seen
  const books = (P, R, dir, f, a, b, y, gap) => {
    let z = a; const end = b - gap;
    while (z < end - 0.05) {
      const h = 0.2 + R() * 0.095, d = 0.17 + R() * 0.05, x = f - dir * R() * 0.025, n = 2 + Math.floor(R() * 5), z0 = z, set = R() < 0.3 ? COLS[Math.floor(R() * COLS.length)] : null;
      for (let k = 0; k < n && z < end - 0.02; k++) { const w = 0.022 + R() * 0.03, q = Math.min(end, z + w); face(P, [[x, y, z], [x, y, q - 0.002], [x, y + h, q - 0.002], [x, y + h, z]], [dir, 0, 0], set || COLS[Math.floor(R() * COLS.length)]); z = q; }
      face(P, [[x, y + h, z0], [x, y + h, z], [x - dir * d, y + h, z], [x - dir * d, y + h, z0]], [0, 1, 0], '#e9e2d2');
      for (const [q, s] of [[z0, -1], [z, 1]]) face(P, [[x, y, q], [x, y + h, q], [x - dir * d, y + h, q], [x - dir * d, y, q]], [0, 0, s], set || '#5d6b74');
      if (set) face(P, [[x + dir * 0.001, y + h * 0.7, z0], [x + dir * 0.001, y + h * 0.7, z - 0.002], [x + dir * 0.001, y + h * 0.78, z - 0.002], [x + dir * 0.001, y + h * 0.78, z0]], [dir, 0, 0], '#efe6cf');
    }
    if (gap > 0.1) P.rbox(f - dir * 0.1, y + 0.112, end + 0.055, 0.17, 0.22, 0.026, 0, COLS[Math.floor(R() * COLS.length)], 0.3); // one leaning
  };
  for (const [n, seed] of [['bookBayA', 11], ['bookBayB', 23]]) prefab(n, 'prop', (P) => { // 1 m of shelves, 0.28 deep and 2.06 high (back on the wall), five rows of books
    const R = mulberry32(seed);
    for (const z of [-0.49, 0.49]) P.box(0, 0.28, 0, 2.06, z - 0.01, z + 0.01, PC.oak);
    P.box(0, 0.008, 0.08, 2.0, -0.48, 0.48, '#d8b184'); P.box(0.02, 0.25, 0, 0.084, -0.48, 0.48, PC.dark); P.box(0, 0.282, 1.93, 2.06, -0.5, 0.5, PC.oak);
    for (let k = 0; k < 5; k++) { const y = 0.084 + k * 0.37; P.box(0.008, 0.275, y, y + 0.02, -0.48, 0.48, PC.oak); books(P, R, 1, 0.255, -0.475, 0.475, y + 0.02, (k + seed) % 3 ? 0.02 : 0.16 + R() * 0.12); }
  });
  prefab('bookLow', 'prop', (P) => { // free-standing shelves for both sides, 1 m long, 0.52 deep and 1.2 high
    const R = mulberry32(37);
    for (const z of [-0.49, 0.49]) P.box(-0.26, 0.26, 0, 1.17, z - 0.01, z + 0.01, PC.oak);
    P.box(-0.004, 0.004, 0.08, 1.17, -0.48, 0.48, '#d8b184'); P.box(-0.22, 0.22, 0, 0.08, -0.48, 0.48, PC.dark); P.box(-0.27, 0.27, 1.17, 1.2, -0.5, 0.5, PC.oak);
    for (let k = 0; k < 3; k++) { const y = 0.08 + k * 0.365; P.box(-0.25, 0.25, y, y + 0.02, -0.48, 0.48, PC.oak); for (const d of [-1, 1]) books(P, R, d, d * 0.235, -0.475, 0.475, y + 0.02, (k + d) % 2 ? 0.02 : 0.2); }
  });
  for (const n of ['bookBayA', 'bookBayB', 'bookLow']) SOLID.add(n);
});
const SUBJECTS = ['Tagairt', 'Gaeilge', 'Béarla', 'Ficsean', 'Filíocht · Drámaíocht', 'Stair', 'Tíreolaíocht', 'Eolaíocht', 'Ealaín · Ceol', 'Spórt · Sláinte', 'Iasachtaí · Loans', 'Irisí · Magazines'];
const subjectCell = (k) => subCell(signCell('leabhair', 720, 96, (c, w, h) => { // twelve headings, three to a line
  c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center';
  SUBJECTS.forEach((t, i) => { fitFont(c, t, 224, 17, 600); c.fillText(t, (i % 3) * 240 + 120, Math.floor(i / 3) * 24 + 18); }); c.textAlign = 'left';
}), (k % 3) / 3, (k % 3 + 1) / 3, 1 - (Math.floor(k / 3) + 1) / 4, 1 - Math.floor(k / 3) / 4);
// first line of an old Irish poem written in the voice of Colm Cille, the scribe
const scribeCell = () => signCell('crob', 700, 92, (c, w, h) => { c.clearRect(0, 0, w, h); c.scale(w / 900, w / 900); c.textAlign = 'center'; c.fillStyle = '#17324d'; fitFont(c, 'Is scíth mo chrob ón scríbainn', 880, 62, 600, 'Georgia, "Times New Roman", serif'); c.fillText('Is scíth mo chrob ón scríbainn', 450, 60); fitFont(c, 'Dán a leagtar ar Cholm Cille · My hand is weary with writing', 880, 25, 500); c.fillText('Dán a leagtar ar Cholm Cille · My hand is weary with writing', 450, 100); c.textAlign = 'left'; });
PUBLIC_ROOMS['R.203b'] = (r) => { // the inner half: shelves, low shelves in the middle, issue desk
  const y = r.y, bay = (s, a, k) => { atWall(r, s, a, k % 2 ? 'bookBayB' : 'bookBayA', y); wallSign(r, s, a, y + 1.995, subjectCell(k), 0.96, 0.096, 'sign', 0.283); };
  for (let k = 0; k < 8; k++) bay('z1', 49.8 + k, k);                                                        // clear of the lift lobby door's leaf and of the way in
  bay('x1', -42.6, 8); bay('x1', -43.6, 9); claim(r, 'z1', 49.2, 57.4); claim(r, 'x1', -43, -42.0);
  wallSign(r, 'z1', 53.3, y + 2.56, scribeCell(), 4.6, 0.605, 'decal', 0.002);
  for (const x of [50.45, 51.45, 52.45]) put('bookLow', x, y, -42.92, Math.PI / 2);
  put('globe', 50.35, y + 1.2, -42.92, 0.6); put('books', 51.5, y + 1.2, -42.92, -Math.PI / 2); plant(52.7, y + 1.2, -42.92, 0.42);
  put('displayStand', 53.72, y, -42.92, Math.PI / 2);                                                        // magazines, on both sides
  put('receptionDesk', 55.95, y, -43.4, Math.PI, null, [1, 1, 0.64]); signQuad(subjectCell(10), 56.352, y + 0.86, -43.14, 0, 0.8, 0.08);
  pcAt(55.78, y + 0.75, -43.2, 0); put('swivel', 55.05, y, -43.2, 0, '#2b3a4a'); SEATS.push({ x: 55.05, y, z: -43.2, h: 0, room: r.code, staff: true });
  put('copies', 55.95, y + 0.77, -43.95, 0.4); put('phone', 55.8, y + 0.75, -42.75, 0.3);
};
PUBLIC_ROOMS['R.203'] = (r) => { // the half at the glass: computers on the end wall, two tables for six, two armchairs
  const y = r.y, R = mulberry32(203);
  runBox(r, 'x0', -46.09, -43.08, 0, 0.62, 0.7, 0.73, UNIT.oak); for (const z of [-46.07, -45.13, -44.11, -43.1]) runBox(r, 'x0', z - 0.015, z + 0.015, 0.02, 0.58, 0, 0.7, UNIT.white);
  for (const z of [-45.62, -44.62, -43.6]) { pcAt(47.79, y + 0.73, z, Math.PI); chair(48.52, y, z, Math.PI, '#3a8f9a', true, r.code); }
  noticeBoard(r, 'x0', -44.62, '#2c5e8a', [5, 14]);
  for (const x of [50.7, 53.2]) {
    table(x, y, -45.1, 1.92, 0.9, Math.PI / 2, C.oak);
    for (const dz of [-0.57, 0, 0.57]) for (const s of [-1, 1]) { const h = s < 0 ? 0 : Math.PI, cx = x + s * 0.72; chair(cx, y, -45.1 + dz, h, '#3a8f9a', true, r.code); if (R() < 0.6) put('copies', x + s * 0.24, y + 0.73, -45.1 + dz, h + (R() - 0.5) * 0.5); }
  }
  put('rug', 57.1, y, -45.15, 0, '#8fa7a3', [2.7, 1, 1.75]); for (const [x, h] of [[56.02, 0], [58.2, Math.PI]]) { put('armchair', x, y, -45.15, h, '#3f7f86'); SEATS.push({ x: x + (h ? -0.19 : 0.19), y, z: -45.15, h, room: r.code }); }
  put('coffeeTable', 57.1, y, -45.15, 0); put('copies', 57.1, y + 0.42, -44.95, 1.2); plant(58.42, y, -45.88, 1.05);
  wallSign(r, 'x1', -45.1, y + 1.62, artCell(2), 0.9, 0.67, 'sign', 0.02);
};
PUBLIC_ROOMS['R.202'] = (r) => { // meditation: mats and cushions towards the light, the way in and the mirror on the inside wall free
  const y = r.y;
  for (const [k, x] of [61.55, 62.85, 64.15, 65.45].entries()) for (const z of [-45.0, -42.9]) { fb(x, y + 0.015, z, 0.7, 0.03, 1.75, 0, k % 2 ? '#8aa79b' : '#7c9a8c'); fc(x, y + 0.095, z + 0.55, 0.2, 0.13, '#c9b48a'); }
  const run = freeRuns(r, 'z1', { top: 2.8, min: 2.0 })[0], mh = 2.0; if (run) { const a0 = Math.max(run[0], 60.9); atWall(r, 'z1', (a0 + run[1]) / 2, 'unitMirror', y + 0.12 + mh / 2, null, [1, mh, run[1] - a0 - 0.1]); }
  runBox(r, 'x0', -45.9, -44.3, 0, 0.4, 0, 0.45, UNIT.oak); for (const [k, z] of [-45.6, -45.1, -44.6].entries()) { fc(59.42, y + 0.515, z, 0.18, 0.13, ['#c9b48a', '#8aa79b', '#b88f6a'][k]); }
  plant(66.35, y, -45.75, 1.3); atWall(r, 'x0', -43.4, 'amp', y + 1.9, null, 0.6, 0.11); atWall(r, 'x1', -43.4, 'amp', y + 1.9, null, 0.6, 0.11);
  wallSign(r, 'x1', -44.6, y + 1.6, artCell(4), 1.1, 0.82, 'sign', 0.02);
};

// ---- offices of the new building and the fitness suite, each piece where the first floor plan draws it -----------------------------
// desk of a top, two end panels and a front panel on the visitors' side ('z1' or 'z0')
function planDesk(y, x0, x1, z0, z1, front, col = C.oak) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = front === 'z1' ? z1 - 0.06 : z0 + 0.06;
  fb(cx, y + 0.725, cz, x1 - x0, 0.03, z1 - z0, 0, col); for (const x of [x0 + 0.02, x1 - 0.02]) fb(x, y + 0.355, cz, 0.03, 0.71, z1 - z0 - 0.05, 0, col);
  fb(cx, y + 0.44, f, x1 - x0 - 0.07, 0.54, 0.02, 0, col);
}
PUBLIC_ROOMS['R.103'] = (r) => { // deputy principal: desk across the room before the window, two visitors facing it
  const y = r.y, h = rotFacing(0.6, 0.72);
  planDesk(y, 47.63, 49.78, -46.45, -45.73, 'z1'); pcAt(49.36, y + 0.74, -46.12, h); put('swivel', 48.68, y, -46.95, -Math.PI / 2, '#2b3a4a'); SEATS.push({ x: 48.68, y, z: -46.95, h: -Math.PI / 2, room: r.code });
  put('phone', 48.05, y + 0.74, -46.2, -Math.PI / 2); put('copies', 48.62, y + 0.74, -46.2, -1.4); put('mug', 48.28, y + 0.74, -45.95, 0, '#2e8b57');
  chairTo(48.05, y, -45.13, 48.4, -46.4, '#566b7c', r.code); chairTo(49.38, y, -45.13, 49.0, -46.4, '#566b7c', r.code);
  for (const z of [-47.0, -46.1]) shelf(50.88, y, z, 0.88, 0.32, 1.85, Math.PI / 2, C.oak); atWall(r, 'x1', -45.4, 'filing', y);
  noticeBoard(r, 'x0', -44.9, '#2e6b4f', [16, 12]); plant(47.75, y, -43.8, 1.0); put('wasteBin', 49.95, y, -46.7, 0, null, 0.85);
};
PUBLIC_ROOMS['R.118'] = (r) => { // pastoral office: desk in the far corner with shelves over it, a round table inside the door
  const y = r.y;
  visitorTable(r, 12.3, -27.83, 0.465, [[0.33, -0.66], [0.33, 0.72]]);
  wingDesk(y, [10.57, 11.15, -26.65, -24.67], [11.15, 12.12, -25.45, -24.67]); wingPlace(r, 11.0, -25.35, rotFacing(-0.7, 0.7), 0.9, 1, r.code);
  wallCase(10.74, y, -25.75, 1.7, -Math.PI / 2); atWall(r, 'z1', 12.36, 'filing', y); shelf(12.79, y, -24.85, 0.38, 0.34, 1.85, 0, WING_TOP);
  atWall(r, 'x1', -26.2, 'pinboard', y + 1.05, '#8a2c3b'); [10, 16, 13].forEach((q, k) => wallSign(r, 'x1', -26.55 + k * 0.36, y + 1.5 + [0.04, -0.03, 0.02][k], posterCell(q), 0.297, 0.42, 'sign', 0.02));
  put('wasteBin', 11.6, y, -24.95, 0, null, 0.85);
};
PUBLIC_ROOMS['R.122'] = (r) => { // fitness suite: machines and the long wall rig as drawn
  const y = r.y, up = 2.5, st = '#4a5560';
  put('exBike', 20.29, y, -32.87, -Math.PI / 2); for (const [x, z] of [[22.68, -32.75], [25.31, -32.12]]) put('treadmill', x, y, z, -Math.PI / 2);
  for (const x of [19.73, 20.96, 22.16]) put('rower', x, y, -30.5, 0); for (const x of [23.4, 24.67, 25.93]) put('exBike', x, y, -30.4, 0);
  for (const x of [27.87, 29.2, 30.53]) put('weightBench', x, y, -32.95, 0);
  const X = [21.4, 22.56, 24.49, 25.67, 27.57, 28.75, 30.65, 31.8]; // uprights of the rig, 1.5 m off the wall and at it
  for (const x of X) { for (const z of [-36.78, -35.3]) fb(x, y + up / 2, z, 0.07, up, 0.07, 0, st); fb(x, y + up, -36.04, 0.07, 0.07, 1.55, 0, st); }
  for (const z of [-36.78, -35.3]) fb((X[0] + X[7]) / 2, y + up, z, X[7] - X[0], 0.07, 0.07, 0, st);
  for (const x of X) fb(x, y + 1.215, -35.22, 0.05, 0.04, 0.11, 0, '#1b1d1f');                                // hooks for the bars
  for (const [a, b] of [[21.4, 22.56], [24.49, 25.67], [27.57, 28.75], [30.65, 31.8]]) { put('pipeRun', (a + b) / 2, y + 2.3, -35.3, 0, '#c3c8cc', [b - a, 0.034, 0.034]); put('pipeRun', (a + b) / 2, y + 1.25, -35.2, 0, '#c3c8cc', [b - a + 0.7, 0.03, 0.03]); for (const s of [a - 0.2, b + 0.2]) { put('pipeRun', s, y + 1.25, -35.2, 0, PC.black, [0.05, 0.42, 0.42]); } }
  for (let k = 0; k < 6; k++) fb(26.62, y + 0.35 + k * 0.38, -36.74, 1.83, 0.035, 0.035, 0, '#d9b27c');
  atWall(r, 'x1', -32.4, 'unitMirror', y + 1.15, null, [1, 1.9, 3.4]); noticeBoard(r, 'x0', -34.6, '#2e6b4f', [8, 11]);
  atWall(r, 'z1', 29.05, 'dumbbells', y, null, [1, 1, 1.9], 0.33); atWall(r, 'z1', 27.35, 'kettlebells', y); put('swissBall', 31.45, y, -29.75, 0, '#3f7fbf'); put('swissBall', 31.5, y, -30.5, 1, '#5fa36a');
  for (const [k, x] of [23.05, 29.35].entries()) for (let j = 0; j < 3; j++) fc(x + j * 0.17, y + 0.3, -36.7, 0.075, 0.6, ['#3f5566', '#7c9a8c', '#8a5a7a'][(j + k) % 3]);
  put('softMat', 23.5, y, -35.95, 0, '#3f5566', [1.6, 0.12, 1.1]); put('softMat', 29.7, y, -35.95, 0, '#3f5566', [1.6, 0.12, 1.1]);
};

// ---- stores: shelving about 1 m a piece, side by side from a0 to a1. R.003, R.116 and R.117 have the shelves the plans draw;
//      ER.105 and R.104 draw none, theirs keep clear of the door ----
function shelfRun(r, s, a0, a1, d) {
  const n = Math.ceil((a1 - a0) / 1.2), w = (a1 - a0) / n;
  for (let k = 0; k < n; k++) atWall(r, s, a0 + (k + 0.5) * w, 'shelving', r.y, null, [d / 0.45, 1, (w - 0.012) / 1.03]);
}
for (const [code, d, ...runs] of [['R.003', 0.55, ['x0', -36.83, -34.52]], ['R.116', 0.6, ['x1', -17.13, -13.27], ['z1', 10.57, 12.38]], ['R.117', 0.6, ['z0', 10.57, 12.98], ['x1', -23.73, -17.47]],
  ['ER.105', 0.45, ['z0', 78.57, 79.98], ['x0', -29.93, -28.45]], ['R.104', 0.45, ['x0', -43.13, -39.8], ['x1', -43.13, -41.2]]]) PUBLIC_ROOMS[code] = (r) => { for (const [s, a0, a1] of runs) shelfRun(r, s, a0, a1, d); };
PUBLIC_ROOMS['R.013'] = (r) => { // store beside the hall: chairs and exam desks stacked against the walls, the floor inside the doors free
  for (let k = 0; k < 5; k++) for (let j = 0; j < 6; j++) put('chair', 35.2 + k * 0.6, r.y + j * 0.08, -44.0, -Math.PI / 2, CHAIR_COLS[k]);
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) put('desk1', 38.95, r.y + j * 0.04, -43.6 + k * 0.8, 0.02 * j);
  shelfRun(r, 'x0', -44.28, -41.0, 0.45);
};
PUBLIC_ROOMS['R.023'] = (r) => { // first-aid office: worktop with the sink on the long wall, desk across the end, tall press in the corner, an easy chair for whoever is not well
  const y = r.y, wt = y + 0.9;
  atWall(r, 'x1', -26.53, 'cupboard', y, '#dfe6e4', [1.16, 1, 0.66]); baseRun(r, 'x1', -26.18, -24.09, { d: 0.58, front: '#a9bcb4' }); atWall(r, 'x1', -24.86, 'sinkTwin', wt, null, [0.92, 1, 0.72], 0.02);
  atWall(r, 'x1', -25.42, 'soapDisp', y + 1.12); atWall(r, 'x1', -24.27, 'towelDisp', y + 1.24); atWall(r, 'x1', -25.86, 'firstAidBox', y + 1.3);
  deskRun(r, 'z1', 10.57, 12.98, 0.72, [10.59, 12.36, 12.96], [11.1]); wingPlace(r, 11.87, -23.72, -Math.PI / 2, 0.7, -1);
  put('armchair', 10.95, y, -25.2, 0, '#6f9a8d', [0.72, 0.95, 0.72]); put('wasteBin', 12.62, y, -23.74, 0, '#e9e9e4', 0.8);
  noticeBoard(r, 'z1', 11.7, '#2e6f73', [10, 9]); wallSign(r, 'z0', 11.98, y + 1.5, posterCell(11), 0.42, 0.59, 'sign', 0.03);
};

// ---- 1955 school, ground floor: reception, lobby, offices, meeting, staff room and kitchenette, each piece as plan 1110 draws it ---
// office worktop along a wall: the top, panels that carry it (at a) and drawer units under it
function deskRun(r, s, a0, a1, d, panels, drawers = [], h = 0.74) {
  runBox(r, s, a0, a1, 0, d, h - 0.03, h, UNIT.oak); for (const a of panels) runBox(r, s, a - 0.014, a + 0.014, 0.02, d - 0.05, 0, h - 0.03, UNIT.white);
  for (const a of drawers) { runBox(r, s, a - 0.21, a + 0.21, 0.04, d - 0.06, 0.04, h - 0.04, UNIT.white); for (const k of [0, 1, 2]) runBox(r, s, a - 0.2, a + 0.2, d - 0.06, d - 0.045, 0.06 + k * 0.215, 0.26 + k * 0.215, UNIT.front); }
}
const HERITAGE = [['1955', 'Tógadh an scoil chloiche', 'The stone school is built'], ['1995', 'An chéad síneadh', 'First extension'], ['2013', 'An dara síneadh', 'Second extension'], ['Inniu', 'An foirgneamh nua', 'The new building']];
const heritageCell = () => signCell('seanscoil', 880, 142, (c, w, h) => { // the story of the building in four steps
  c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9c46a'; c.fillRect(24, 40, w - 48, 2);
  HERITAGE.forEach(([when, ga, en], i) => {
    const x = 24 + i * 214; c.beginPath(); c.arc(x + 6, 41, 6, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.font = `700 24px ${SANS}`; c.fillText(when, x, 29); fitFont(c, ga, 200, 16, 600); c.fillText(ga, x, 122); c.fillStyle = '#b9cadb'; fitFont(c, en, 200, 12, 400); c.fillText(en, x, 137);
    const y = 102, wall = i === 0 ? '#b9ab93' : i === 3 ? '#f0efea' : '#d9d3c4'; // a line drawing of the front, one part more at each step
    c.fillStyle = '#b9ab93'; c.fillRect(x, y - 24, 62, 24); c.fillStyle = '#6d7a86'; c.beginPath(); c.moveTo(x - 4, y - 24); c.lineTo(x + 6, y - 38); c.lineTo(x + 56, y - 38); c.lineTo(x + 66, y - 24); c.fill();
    if (i > 0) { c.fillStyle = '#d9d3c4'; c.fillRect(x + 66, y - 20, 30, 20); } if (i > 1) { c.fillStyle = '#e4dfd2'; c.fillRect(x + 98, y - 22, 26, 22); } if (i > 2) { c.fillStyle = wall; c.fillRect(x + 126, y - 46, 66, 46); }
    c.fillStyle = '#31506b'; for (let k = 0; k < 4; k++) c.fillRect(x + 6 + k * 14, y - 18, 8, 12); if (i > 2) for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) c.fillRect(x + 131 + b * 15, y - 42 + a * 14, 11, 9);
    c.fillStyle = '#e9c46a';
  });
});
PUBLIC_ROOMS['ER.014'] = (r) => { // lobby round the reception: mat inside the outside doors, seats under the window where the lobby is wide
  const y = r.y;
  matWell(39.25, y, -4.9, 1.7, 1.7); atWall(r, 'x0', -2.95, 'leaflets', y + 0.9); put('beam3', 38.72, y, 1.75, 0, '#3a8f9a'); plant(38.75, y, 3.4, 1.1);
  wallSign(r, 'x1', -1.77, y + 2.5, plateCell('Fáiltiú', 'Reception', 'ER.013'), 0.6, 0.45);                    // over the two hatches
};
PUBLIC_ROOMS['ER.014b'] = (r) => { atWall(r, 'z1', 43.35, 'trophyCab', r.y); wallSign(r, 'z1', 40.8, r.y + 1.6, heritageCell(), 2.9, 2.9 * (142 / 880), 'sign', 0.02); claim(r, 'z1', 40.7, 44.4); };
PUBLIC_ROOMS['ER.013'] = (r) => { // reception: worktop round three sides, below both hatches; one place at each end
  const y = r.y, t = y + 0.74;
  deskRun(r, 'x0', -4.25, 0.74, 0.57, [-3.4, -0.1], [-2.42, -1.07]); deskRun(r, 'z0', 41.47, 44.6, 0.8, [42.6, 44.58], [43.0]); deskRun(r, 'z1', 41.47, 42.76, 0.79, [42.74]);
  for (const [x, z, h, cz] of [[42.05, -3.85, Math.PI / 2, -3.1], [42.0, 0.34, -Math.PI / 2, -0.42]]) {
    pcAt(x, t, z, h); put('swivel', x + 0.08, y, cz, h, '#2b3a4a'); SEATS.push({ x: x + 0.08, y, z: cz, h, room: r.code, staff: true });
    put('phone', x - 0.55, t, z + (h > 0 ? 0.12 : -0.12), h - 0.4); put('copies', x + 0.42, t, z + (h > 0 ? 0.2 : -0.2), h + 0.2);
  }
  pcAt(42.75, t, -3.88, Math.PI / 2 - 0.35, 'cctv'); put('printer', 43.7, t, -3.88, -Math.PI / 2); put('printer', 41.2, t, -1.75, 0); put('panicBtn', 41.42, y + 0.69, -2.1, 0, null, 0.6); put('mug', 41.62, t, -3.55, 0.3, '#2f63a8');
  for (const z of [-2.74, -2.13, -1.53]) atWall(r, 'x1', z, 'cupboard', y, '#dcc49c', [1.08, 1, 0.6]); atWall(r, 'x1', 0.44, 'cupboard', y, '#dcc49c', [1.08, 0.62, 0.58]);
  noticeBoard(r, 'z0', 43.55, '#2c5e8a', [12, 16]); put('wasteBin', 44.35, y, -3.25, 0, null, 0.85);
};
PUBLIC_ROOMS['ER.010'] = (r) => { // principal: desk with a return along the wall, two visitors before it, a round table, low cupboards along the back
  const y = r.y;
  wingDesk(y, [48.28, 50.45, -3.9, -3.1], [48.28, 48.85, -5.92, -3.9], 'z1'); wingPlace(r, 48.75, -3.72, rotFacing(-0.62, 0.78), 0.85, -1, r.code); pcAt(48.58, y + 0.74, -5.1, Math.PI, 'cctv');
  wallCase(48.43, y, -4.85, 1.9, -Math.PI / 2); put('panicBtn', 49.75, y + 0.69, -3.84, Math.PI / 2, null, 0.6);
  for (const x of [49.25, 50.05]) chairTo(x, y, -2.68, x, -3.6, '#566b7c', r.code);
  visitorTable(r, 52.1, -4.05, 0.55, [[-0.05, -0.92], [0.5, 0.8]]);
  shelf(48.62, y, -1.63, 0.62, 0.34, 1.85, 0, C.oak); baseRun(r, 'z1', 48.97, 50.8, { d: 0.46, h: 0.8, top: UNIT.oak, up: false }); wallSign(r, 'z1', 49.9, y + 1.55, artCell(0), 0.95, 0.71, 'sign', 0.02);
  noticeBoard(r, 'x1', -2.9, '#2e6b4f', [12, 16]); plant(53.0, y, -1.85, 1.0); put('wasteBin', 50.75, y, -3.6, 0, null, 0.85);
};
PUBLIC_ROOMS['ER.009'] = (r) => { // meeting: two tables together with twelve chairs, worktop along the west wall, wider at the window
  const y = r.y;
  for (const z of [-3.56, -1.94]) { fb(55.3, y + 0.705, z, 1.5, 0.03, 1.6, 0, C.oak); for (const dz of [-0.35, 0.35]) { fb(55.3, y + 0.365, z + dz, 0.5, 0.65, 0.05, 0, C.grey); fb(55.3, y + 0.02, z + dz, 1.0, 0.04, 0.07, 0, C.grey); } } // feet in the middle: room for knees on all four sides
  for (const z of [-3.95, -3.18, -2.38, -1.6]) { chair(54.24, y, z, 0, '#2b3a4a', true, r.code); chair(56.36, y, z, Math.PI, '#2b3a4a', true, r.code); }
  for (const x of [54.93, 55.68]) { chair(x, y, -4.66, -Math.PI / 2, '#2b3a4a', true, r.code); chair(x, y, -0.84, Math.PI / 2, '#2b3a4a', true, r.code); }
  deskRun(r, 'x1', -5.98, -3.3, 0.85, [-5.96, -4.55, -3.32], [-4.1]); deskRun(r, 'x1', -3.3, 0.38, 0.55, [-2.1, -0.85, 0.36]);
  pcAt(57.5, y + 0.74, -5.3, 0); put('swivel', 56.74, y, -5.3, 0, '#2b3a4a'); put('printer', 57.5, y + 0.74, -3.95, Math.PI);
  { const p = atWall(r, 'x1', -2.0, 'ifpd', y + 1.0), [fx, fz] = facing(p.rot); signQuad(lessonCell(16), p.x + fx * 0.093, y + 1.5, p.z + fz * 0.093, p.rot, 1.66, 0.94, 'lit'); }
  put('tableJug', 55.3, y + 0.73, -2.75, 0.4); wallSign(r, 'x0', -3.4, y + 1.6, artCell(2), 1.1, 0.82, 'sign', 0.02); wallSign(r, 'x0', -1.9, y + 1.6, artCell(4), 1.1, 0.82, 'sign', 0.02); plant(54.02, y, -5.48, 1.0);
};
PUBLIC_ROOMS['ER.005'] = (r) => { // cloak room: lockers along the south wall and on both sides of the way to the staff room
  for (let k = 0; k < 6; k++) atWall(r, 'z0', 62.45 + k * 0.3, 'staffLocker', r.y, null, [1, 0.64, 1]); // below the sill of the window
  for (const z of [-5.36, -5.06, -4.76, -3.26, -2.96, -2.66, -2.36]) atWall(r, 'x1', z, 'staffLocker', r.y);
  for (const z of [-5.0, -4.05]) atWall(r, 'x0', z, 'hooks', r.y + 1.6);
};
PUBLIC_ROOMS['ER.004'] = (r) => { // kitchenette: worktop with dishwasher and fridge on the south side, sink and microwave on the east side
  const y = r.y, wt = y + 0.9, front = UNIT.sage;
  baseRun(r, 'z0', 62.25, 64.38, { d: 0.6, front, gaps: [[63.76, 64.38]] }); atWall(r, 'z0', 64.07, 'dishwasher', y, null, [1, 1, 1.02]); atWall(r, 'z0', 64.72, 'fridge', y, null, [0.94, 1, 1.05]);
  baseRun(r, 'x0', -1.46, 0.36, { d: 0.6, front }); atWall(r, 'x0', -0.85, 'sinkTwin', wt, null, [1, 1, 0.72], 0.02); atWall(r, 'x0', 0.05, 'microwave', wt, null, 1, 0.05);
  wallRun(r, 'z0', 62.62, 64.38, { front }); wallRun(r, 'x0', -1.46, 0.36, { front });
  put('kettle', 63.05, wt, -1.8, -0.6); atWall(r, 'z0', 63.45, 'urn', wt, null, 1, 0.04); put('plates', 62.62, wt, -1.75, 0); for (const k of [0, 1, 2]) put('mug', 63.8 + k * 0.13, wt, -1.78 + (k % 2) * 0.09, k, ['#c0392b', '#2f63a8', '#e8d02c'][k]);
};
PUBLIC_ROOMS['ER.003'] = (r) => { // staff room: two groups of easy chairs at low tables, two small tables, six places at a worktop along the road side
  const y = r.y, R = mulberry32(1955);
  for (const [z, col] of [[-4.5, '#8a6d5a'], [-2.42, '#566b7c']]) {
    fb(67.98, y + 0.4, z, 0.44, 0.04, 1.04, 0, C.oak); fc(67.98, y + 0.198, z, 0.04, 0.364, C.grey); fb(67.98, y + 0.008, z, 0.3, 0.016, 0.62, 0, C.grey); put('mug', 67.95, y + 0.42, z + 0.2, 0, '#f2f2ee'); put('copies', 68.0, y + 0.42, z - 0.15, 1.3);
    for (const dz of [-0.31, 0.31]) for (const [x, h] of [[67.16, 0], [68.8, Math.PI]]) { put('armchair', x, y, z + dz, h, col, [0.86, 1, 0.74]); SEATS.push({ x: x + (h ? -0.15 : 0.15), y, z: z + dz, h, room: r.code }); }
    table(70.15, y, z, 1.22, 0.7, Math.PI / 2, C.oak); for (const s of [-1, 1]) chair(70.15 + s * 0.68, y, z, s < 0 ? 0 : Math.PI, '#2e8b57', true, r.code);
  }
  deskRun(r, 'z1', 67.9, 73.3, 0.88, [67.92, 69.72, 71.5, 73.28]);
  for (const [k, x] of [68.38, 69.24, 70.17, 71.05, 71.94, 72.84].entries()) { if (k % 5) pcAt(x, y + 0.74, 0.0, -Math.PI / 2); else put('laptop', x, y + 0.74, -0.15, Math.PI / 2); put('swivel', x, y, -0.82, -Math.PI / 2 + (R() - 0.5) * 0.4, '#2b3a4a'); if (k % 3 === 1) SEATS.push({ x, y, z: -0.82, h: -Math.PI / 2, room: r.code }); }
  atWall(r, 'x0', -2.38, 'pigeonholes', y, null, [0.94, 1, 1.18]); noticeBoard(r, 'z1', 69.7, '#2c5e8a', [17, 12, 16]); noticeBoard(r, 'z1', 71.5, '#a0522d', [10, 9, 14]);
  plant(72.92, y, -5.5, 0.8); put('wasteBin', 67.4, y, 0.12, 0);
};
PUBLIC_ROOMS['ER.S01'] = (r) => { // special needs office: worktops on two sides, low cupboards under the window
  const y = r.y;
  deskRun(r, 'z0', 77.47, 80.98, 0.88, [77.49, 78.45, 79.75, 80.96], [78.15]); deskRun(r, 'x0', -5.7, -2.9, 0.6, [-5.68, -4.4, -2.92], [-5.2]);
  wingPlace(r, 79.1, -7.6, Math.PI / 2, 0.84, 1, r.code); pcAt(77.76, y + 0.74, -3.85, Math.PI); put('swivel', 78.6, y, -3.85, Math.PI, '#2b3a4a'); put('printer', 77.78, y + 0.74, -4.75, 0);
  baseRun(r, 'x1', -7.0, -4.66, { d: 0.58, h: 0.72, top: UNIT.oak, up: false }); noticeBoard(r, 'z1', 79.4, '#6a5a8c', [10, 12]); chairTo(80.1, y, -3.1, 79.0, -3.9, '#3a8f9a', r.code); plant(80.6, y, -1.5, 1.0);
};
PUBLIC_ROOMS['ER.019'] = (r) => { // parents' room: a round table with four chairs
  const y = r.y;
  visitorTable(r, 79.55, 0.65, 0.625, [[-0.72, -0.74], [0.72, -0.74], [-0.72, 0.74], [0.72, 0.74]]); put('tableJug', 79.55, y + 0.73, 0.65, 0.3);
  atWall(r, 'z0', 78.1, 'lowCupboard', y, '#dcc49c', [0.8, 1, 0.9]); atWall(r, 'z0', 79.1, 'leaflets', y + 0.75); wallSign(r, 'x0', 0.35, y + 1.45, artCell(0), 0.95, 0.71, 'sign', 0.02); plant(80.65, y, 1.9, 0.9);
};
// visitors' toilets at the porch, each fitting where the plan draws it: pan on wall s at a, the wall with the rail beside it, basin on [wall, a]
function visitorWC(r, s, a, near, [bs, ba], { bin, hook, towel, soap, mirror }) {
  const y = r.y, top = ceilOf(r), E = r.rect[(s[0] === 'x' ? 0 : 2) + +s[1]], out = s[1] === '1' ? -1 : 1, sg = near[1] === '1' ? -1 : 1, q = (d) => E + out * d; // d out from the wall behind the pan
  atWall(r, s, a, 'wcUA', y); atWall(r, near, q(0.55), 'grabRail', y + 0.68, RAIL_BLUE); atWall(r, near, q(0.62), 'rollHolder', y + 0.48); atWall(r, s, a + sg * 0.33, 'dropRail', y + 0.75, RAIL_BLUE, 1, 0.2);
  const [cx, cz] = s[0] === 'x' ? [q(0.9), a + sg * 0.62] : [a + sg * 0.62, q(0.9)];
  put('pullCord', cx, y, cz, 0, null, [1, Math.min(1, (top - y) / 2.4), 1]); if (top - y > 2.45) { put('pullCordTop', cx, top, cz, 0, null, [1, top - y - 2.4, 1]); put('ceilRose', cx, top, cz, 0); }
  atWall(r, bs, ba, 'basinUA', y, null, [0.8, 1, 0.72]); atWall(r, ...mirror, 'unitMirror', y + 1.3, null, [1, 0.7, 0.4]);
  atWall(r, soap[0], soap[1], 'soapDisp', y + soap[2]); atWall(r, towel[0], towel[1], 'towelDisp', y + 1.05); atWall(r, hook[0], hook[1], 'hooks', y + 1.35, null, [1, 1, 0.4]);
  put('wasteBin', bin[0], y, bin[1], 0, '#e9e9e4', 0.8);
}
PUBLIC_ROOMS['ER.015'] = (r) => visitorWC(r, 'x1', 4.75, 'z0', ['z0', 77.6], { mirror: ['z0', 77.6], soap: ['z0', 77.24, 1.05], towel: ['z0', 78.2], hook: ['x0', 5.6], bin: [76.2, 5.85] });
PUBLIC_ROOMS['ER.016'] = (r) => visitorWC(r, 'x1', 5.65, 'z1', ['z1', 80.28], { mirror: ['x0', 5.25], soap: ['z1', 79.93, 0.56], towel: ['x1', 4.85], hook: ['z0', 80.6], bin: [79.05, 5.85] }); // the basin stands below the window sill
PUBLIC_ROOMS['ER.017'] = (r) => visitorWC(r, 'z1', 82.0, 'x0', ['x0', 5.02], { mirror: ['x0', 5.02], soap: ['x0', 4.66, 1.05], towel: ['x0', 5.62], hook: ['z0', 82.75], bin: [81.72, 4.1] });
// shower rooms for visitors and for the PE staff, mirror images of each other (plan 1110): on wall s the shower with its fold-down seat and the basin, the pan between two drop-down rails
const hallShower = (s) => (r) => {
  const y = r.y, top = ceilOf(r), X = (d) => (s === 'x0' ? r.rect[0] + d : r.rect[1] - d), B = side(r, 'z0');
  atWall(r, 'z0', X(1.8), 'wcUA', y); for (const d of [1.47, 2.13]) atWall(r, 'z0', X(d), 'dropRail', y + 0.75, RAIL_BLUE, 1, 0.2); put('rollHolder', ...P2(B.at(X(2.3), 0), y + 0.62), B.rot);
  atWall(r, s, -36.1, 'levelShower', y, null, [0.8, 1, 1.28], 0.48); atWall(r, s, -34.5, 'basinUA', y, null, [0.9, 1, 1]);
  atWall(r, s, -34.5, 'unitMirror', y + 1.3, null, [1, 0.7, 0.45]); atWall(r, s, -34.95, 'soapDisp', y + 1.05); atWall(r, s, -33.95, 'towelDisp', y + 1.05); atWall(r, 'z1', X(0.75), 'hooks', y + 1.35, null, [1, 1, 0.5]);
  put('wasteBin', X(0.24), y, -33.92, 0, '#e9e9e4', 0.8);
  const px = X(1.2), pz = -36.55; put('pullCord', px, y, pz, 0, null, [1, Math.min(1, (top - y) / 2.4), 1]); if (top - y > 2.45) { put('pullCordTop', px, top, pz, 0, null, [1, top - y - 2.4, 1]); put('ceilRose', px, top, pz, 0); } // in reach of the pan and of the shower
};
PUBLIC_ROOMS['R.028'] = hallShower('x0'); PUBLIC_ROOMS['R.029'] = hallShower('x1');
PUBLIC_ROOMS['R.004'] = (r) => { // toilet and changing place of the servery staff
  visitorWC(r, 'x1', -36.35, 'z0', ['z0', 37.6], { mirror: ['z0', 37.6], soap: ['z0', 37.22, 1.05], towel: ['z0', 38.05], hook: ['x1', -35.3], bin: [38.05, -36.62] });
  atWall(r, 'z1', 38.45, 'changingBench', r.y, null, [0.95, 1, 0.72], 0.2);
};
PUBLIC_ROOMS['ER.001'] = (r) => matWell(74.2, r.y, 5.18, 2.1, 1.6);

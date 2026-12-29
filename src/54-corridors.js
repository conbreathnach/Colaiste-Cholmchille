// ---------------------------------------------------------------------------
// Corridors, lobbies and landings of the new building: what hangs on their walls and stands along them. Every piece has its place here (side,
// middle along it); it goes to the nearest free stretch of that wall (no door, glass, open door leaf or locker there) or is left out. Heights follow
// the ceiling and the doors. The corridors that are only 2.3 m wide get nothing that stands on the floor; the protected stairs only signs and lights.
// ---------------------------------------------------------------------------

// ---- more pages of pupils' work, for the subjects that only show in the corridors ----
Object.assign(WORK, {
  ciorcad: ['Ciorcad', (c) => { // a battery, a resistor and an LED
    for (const P of [[[14, 66], [14, 42], [31, 42]], [[53, 42], [70, 42], [70, 62]], [[70, 78], [70, 102], [14, 102], [14, 74]]]) inkPath(c, P, '#1f2d3a', 1.5);
    c.strokeStyle = '#1f2d3a'; c.lineWidth = 1.5; c.strokeRect(31, 37.5, 22, 9); inkPath(c, [[4, 66], [24, 66]], '#1f2d3a', 1.5); inkPath(c, [[9, 74], [19, 74]], '#1f2d3a', 3);
    inkPath(c, [[62, 62], [78, 62], [70, 76]], '#1f2d3a', 1, '#e0a526', true); inkPath(c, [[62, 77.5], [78, 77.5]], '#1f2d3a', 2); inkPath(c, [[80, 58], [83, 53]], '#c8553d', 1.2); inkPath(c, [[76, 56], [79, 51]], '#c8553d', 1.2);
    ink(c, '330 Ω', 42, 33, 8.5, '#1f2d3a', 600, 40, 'center'); ink(c, '9 V', 27, 73, 8.5, '#1f2d3a', 600); ink(c, 'LED', 58, 72, 8.5, '#1f2d3a', 600, 30, 'right'); }],
  teilgean: ['Teilgean', (c) => { // a stepped block: elevation, end view, plan
    inkPath(c, [[9, 58], [9, 32], [23, 32], [23, 45], [40, 45], [40, 58]], '#1f4e8c', 1.6, null, true); inkPath(c, [[52, 58], [52, 32], [74, 32], [74, 58]], '#1f4e8c', 1.6, null, true); inkPath(c, [[52, 45], [74, 45]], '#1f4e8c', 1.2);
    inkPath(c, [[9, 80], [40, 80], [40, 102], [9, 102]], '#1f4e8c', 1.6, null, true); inkPath(c, [[23, 80], [23, 102]], '#1f4e8c', 1.2); for (const x of [9, 40]) inkPath(c, [[x, 61], [x, 77]], '#aab6c0', 0.7);
    ink(c, 'ingearchló', 24, 69, 7.5, '#44515e', 500, 40, 'center'); ink(c, 'bonnchló', 24, 112, 7.5, '#44515e', 500, 40, 'center'); }],
  cill: ['Cill ainmhí', (c) => {
    c.fillStyle = '#f6e0d0'; c.strokeStyle = '#c8553d'; c.lineWidth = 2; c.beginPath(); c.ellipse(42, 54, 33, 24, 0.1, 0, 7); c.fill(); c.stroke(); inkDot(c, 48, 51, 9.5, '#b9a3d6'); inkDot(c, 49, 50, 3.4, '#5b3a8c');
    for (const [x, y, a] of [[24, 48, 0.6], [30, 66, -0.4], [60, 66, 0.9]]) { c.fillStyle = '#e0a526'; c.beginPath(); c.ellipse(x, y, 5.5, 2.8, a, 0, 7); c.fill(); }
    [['cillscannán', '#c8553d'], ['núicléas', '#5b3a8c'], ['miteacoindrian', '#e0a526']].forEach(([t, col], i) => { inkDot(c, 9, 89 + i * 11, 2.8, col); ink(c, t, 15, 92 + i * 11, 8.5, '#1f2d3a', 500, 64); }); }],
  eilimint: ['Eilimintí', (c) => [['1', 'H', 'Hidrigin'], ['2', 'He', 'Héiliam'], ['6', 'C', 'Carbón'], ['8', 'O', 'Ocsaigin']].forEach(([n, s, t], i) => { const x = 6 + (i % 2) * 37, y = 26 + (i >> 1) * 44; c.fillStyle = ['#d8ecff', '#fff3b0', '#d9f2d9', '#ffd6d6'][i]; c.fillRect(x, y, 34, 40); ink(c, n, x + 3, y + 9, 7.5, '#44515e', 600); ink(c, s, x + 17, y + 25, 17, '#1f2d3a', 700, 30, 'center'); ink(c, t, x + 17, y + 36, 7.5, '#1f2d3a', 500, 31, 'center'); })],
  scala: ['Scála', (c) => { // one octave on the stave with the solfa names under it
    for (let k = 0; k < 5; k++) inkPath(c, [[5, 44 + k * 5], [79, 44 + k * 5]], '#1f2d3a', 0.7);
    ['d', 'r', 'm', 'f', 's', 'l', 't', "d'"].forEach((t, i) => { const x = 11 + i * 9, y = 69 - i * 2.5, up = i < 6; if (!i) inkPath(c, [[x - 5, y], [x + 5, y]], '#1f2d3a', 0.7); c.fillStyle = '#1f2d3a'; c.beginPath(); c.ellipse(x, y, 3, 2.1, -0.35, 0, 7); c.fill(); inkPath(c, up ? [[x + 2.7, y - 0.6], [x + 2.7, y - 15]] : [[x - 2.7, y + 0.6], [x - 2.7, y + 15]], '#1f2d3a', 0.9); ink(c, t, x, 87, 9, '#6b2e5e', 700, 9, 'center'); });
    ink(c, 'doh  ré  mí  fá  só  lá  tí  doh', 42, 105, 7, '#44515e', 500, 76, 'center'); }],
  oideas: ['Arán donn', (c) => inkLines(c, ['450 g plúr caiscín', '150 g plúr bán', '1 tsp. sóid aráin', '½ tsp. salann', '450 ml bláthach', '200 °C · 45 nóim.'], 6, 36, 8.6, 13.5, '#1f2d3a', 500, 73)],
});

// ---- boards by theme: DISPLAYS of the classrooms, and these ----
const BOARDS = Object.assign({}, DISPLAYS, {
  fograi: { name: 'Fógraí', cloth: '#2c5e8a', posters: [16, 14, 12], work: ['cuig'] },
  sport: { name: 'Spórt', cloth: '#8a2c3b', posters: [8, 11, 16], work: ['pirimid', 'cuig'] },
  glas: { name: 'Scoileanna Glasa', cloth: '#2e6b4f', posters: [9, 4, 2], work: ['aeraid', 'carraig', 'taisteal'] },
  teic: { name: 'Teicneolaíocht', cloth: '#44515e', posters: [2, 1, 12], work: ['ciorcad', 'teilgean', 'triantain'] },
  grafaic: { name: 'Grafaic Dhearaidh', cloth: '#6a5a8c', posters: [1, 2, 13], work: ['teilgean', 'ciorcal', 'triantain'] },
  eolas: { name: 'Eolaíocht', cloth: '#2c5e8a', posters: [2, 9, 1], work: ['cill', 'eilimint', 'ciorcad'] },
  ceol: { name: 'Ceol', cloth: '#8a2c3b', posters: [7, 14, 10], work: ['scala', 'feilte'] },
  bia: { name: 'Eacnamaíocht Bhaile', cloth: '#2f7f86', posters: [11, 9, 10], work: ['oideas', 'pirimid'] },
  gairm: { name: 'Treoir Ghairme', cloth: '#44515e', posters: [18, 12, 5], work: ['swot', 'brabus'] },
  cineal: { name: 'Bí Cineálta', cloth: '#6a5a8c', posters: [10, 11, 13], work: ['cuig', 'feilte'] },
  comhar: { name: 'Comhairle na nDaltaí', cloth: '#6a5a8c', posters: [16, 10, 13], work: ['cuig', 'taisteal'] },
  leamh: { name: 'Léitheoireacht', cloth: '#8a2c3b', posters: [15, 5, 0], work: ['review', 'fili', 'myplace'] },
});

// ---- pictures, plans and signs drawn into the sign atlas ----
const SKINS = ['#e8c4a6', '#d9a982', '#f0d2ba', '#8a5a3c', '#e3b795', '#5f3d29'], HAIRS = ['#3a2a1e', '#6b4226', '#b5823e', '#1c1a1a', '#8c3b1f', '#d9b46a'];
function inkPeople(c, R, x0, x1, y, s, n, top) { // a row of people seen from the chest up; y: the line of the eyes, s: half the width of a head
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n + (R() - 0.5) * s * 0.4, dy = (R() - 0.5) * s * 0.5, long = R() < 0.45, hair = HAIRS[Math.floor(R() * 6)];
    if (long) { c.fillStyle = hair; c.fillRect(x - s * 1.08, y + dy - s * 0.3, s * 2.16, s * 2); }
    c.fillStyle = top; c.beginPath(); c.moveTo(x - s * 2, y + dy + s * 6); c.lineTo(x - s * 1.9, y + dy + s * 2.5); c.quadraticCurveTo(x - s * 1.5, y + dy + s * 1.7, x, y + dy + s * 1.6); c.quadraticCurveTo(x + s * 1.5, y + dy + s * 1.7, x + s * 1.9, y + dy + s * 2.5); c.lineTo(x + s * 2, y + dy + s * 6); c.fill();
    c.fillStyle = '#f6f6f2'; c.beginPath(); c.moveTo(x - s * 0.6, y + dy + s * 1.55); c.lineTo(x + s * 0.6, y + dy + s * 1.55); c.lineTo(x, y + dy + s * 2.6); c.fill();
    inkDot(c, x, y + dy - s * 0.12, s * 1.1, hair); c.fillStyle = SKINS[Math.floor(R() * 6)]; c.beginPath(); c.ellipse(x, y + dy + s * 0.22, s * 0.88, s * 1.08, 0, 0, 7); c.fill();
  }
}
const PHOTOS = { // caption, what it shows
  b23: ['An Ardteist 2023', 'bliain', 21], b24: ['An Ardteist 2024', 'bliain', 34], b25: ['An Ardteist 2025', 'bliain', 47], b26: ['An Ardteist 2026', 'bliain', 58],
  peil: ['Foireann Pheile 2026', 'foireann', 61], cam: ['Foireann Chamógaíochta 2026', 'foireann', 72], cor: ['Cór na Scoile 2026', 'cor', 83], idir: ['An Idirbhliain 2026', 'sliabh', 95],
};
function photoCell(k) {
  const [text, kind, seed] = PHOTOS[k];
  return signCell('photo|' + k, 176, 132, (c, w, h) => {
    const R = mulberry32(seed), H = h - 15;
    if (kind === 'bliain' || kind === 'cor') { c.fillStyle = kind === 'cor' ? '#5c4433' : '#dfe3e0'; c.fillRect(0, 0, w, H); if (kind === 'bliain') { c.fillStyle = '#5d6f7c'; for (let x = 6; x < w; x += 44) c.fillRect(x, 0, 32, 34); c.fillStyle = '#c4c9c3'; c.fillRect(0, 40, w, 4); } }
    else { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#a9c8e2'); g.addColorStop(0.55, '#e4ecee'); c.fillStyle = g; c.fillRect(0, 0, w, H); c.fillStyle = kind === 'sliabh' ? '#7f8f86' : '#8aa08c'; c.beginPath(); c.moveTo(0, 58); for (let x = 0; x <= w; x += 16) c.lineTo(x, 40 + R() * 16 - (kind === 'sliabh' ? 22 * Math.sin((x / w) * 3.1) : 0)); c.lineTo(w, H); c.lineTo(0, H); c.fill(); c.fillStyle = kind === 'sliabh' ? '#a88f5a' : '#6f9a4b'; c.fillRect(0, 62, w, H); }
    const navy = '#22304f', rows = { bliain: [[42, 4.4, 13, navy], [59, 4.7, 12, navy], [77, 5, 11, navy]], cor: [[36, 4.6, 12, navy], [55, 5, 11, navy], [76, 5.4, 10, navy]], foireann: [[52, 5, 9, '#7a1f33'], [74, 5.4, 8, '#7a1f33']], sliabh: [[60, 5.2, 8, '#2f7f86'], [78, 5.6, 7, '#c0562e']] }[kind];
    for (const [y, s, n, top] of rows) inkPeople(c, R, 12, w - 12, y, s, n, top);
    c.fillStyle = '#fbfaf6'; c.fillRect(0, H, w, 15); ink(c, text, w / 2, H + 11, 9.5, '#1f2d3a', 600, w - 12, 'center');
  });
}
// escape plan of a floor, from the rooms of the model: ways out green, stairs darker, a triangle at every final exit; as the plans, west to the right
const PLANS = { G: ['G', 'Urlár na Talún', [-0.6, 86.2, -49, 7.6], 3.4], E: ['FE', 'An Chéad Urlár', [-0.6, 86.2, -49, -0.4], 3.4], S: ['S', 'An Dara hUrlár', [41, 73.5, -48.6, -28.6], 9] };
PLANS.F = PLANS.E;
function planCell([ids, title, [X0, X1, Z0, Z1], k]) {
  return signCell('plan|' + ids, Math.round((X1 - X0) * k) + 12, Math.round((Z1 - Z0) * k) + 38, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#078a3e'; c.fillRect(0, 0, w, 20); ink(c, 'Plean Éalaithe · ' + title, 8, 14.5, 12, '#ffffff', 700, w - 16);
    const P = (x, z) => [6 + (x - X0) * k, 26 + (z - Z0) * k], WAY = new Set(['corridor', 'lobby', 'atrium', 'ramp', 'porch']);
    for (const L of BLD.levels) if (ids.includes(L.id)) {
      for (const r of L.rooms) if (r.rect && r.type !== 'void') { const [x, y] = P(r.rect[0], r.rect[2]), [u, v] = P(r.rect[1], r.rect[3]); c.fillStyle = r.type === 'stair' ? '#5fb37c' : WAY.has(r.type) ? '#c9ead2' : '#f3f3ef'; c.fillRect(x, y, u - x, v - y); c.strokeStyle = '#44515e'; c.lineWidth = 0.8; c.strokeRect(x, y, u - x, v - y); }
      for (const d of L.doors) if (d.ext) { const [x, y] = P(d.x, d.z), a = d.ax === 'x' ? [0, d.out || 1] : [d.out || 1, 0]; inkPath(c, [[x - a[1] * 3.4, y - a[0] * 3.4], [x + a[1] * 3.4, y + a[0] * 3.4], [x + a[0] * 5.5, y + a[1] * 5.5]], null, 0, '#078a3e', true); }
    }
    inkDot(c, 12, h - 7, 3, '#d71920'); ink(c, 'Tá tú anseo · You are here', 19, h - 4, 8, '#1f2d3a', 500);
  });
}
function muralCell() { // the pupils' picture of the coast: islands, two hookers under sail, stone walls, a cottage
  return signCell('mural', 350, 132, (c, w, h) => {
    const R = mulberry32(88), g = c.createLinearGradient(0, 0, 0, 66); g.addColorStop(0, '#7fb2dc'); g.addColorStop(1, '#f6dfae'); c.fillStyle = g; c.fillRect(0, 0, w, 66); inkDot(c, 268, 38, 11, '#f7e7a6');
    inkPath(c, [[0, 62], [34, 55], [76, 52], [112, 57], [134, 62]], null, 0, '#6d7fa3', true); inkPath(c, [[160, 62], [196, 53], [226, 56], [250, 62]], null, 0, '#7f8fb0', true);
    c.fillStyle = '#2f6f9f'; c.fillRect(0, 62, w, 40); c.strokeStyle = '#9cc7e0'; c.lineWidth = 1.2; for (let i = 0; i < 24; i++) { const x = R() * w, y = 66 + R() * 30; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y - 3, x + 13, y); c.stroke(); }
    for (const [x, y, k] of [[96, 88, 0.8], [206, 78, 0.55]]) { inkPath(c, [[x - 30 * k, y], [x + 34 * k, y], [x + 24 * k, y + 11 * k], [x - 22 * k, y + 11 * k]], null, 0, '#1c1a1a', true); inkPath(c, [[x, y], [x, y - 58 * k]], '#4b3b2a', 2 * k); inkPath(c, [[x + 1, y - 3], [x + 1, y - 46 * k], [x + 27 * k, y - 60 * k], [x + 33 * k, y - 3]], null, 0, '#8c2f1e', true); inkPath(c, [[x - 2, y - 3], [x - 2, y - 50 * k], [x - 32 * k, y - 3]], null, 0, '#a8402a', true); }
    inkPath(c, [[0, 106], [60, 99], [140, 102], [230, 96], [w, 100], [w, h], [0, h]], null, 0, '#7fae4e', true); inkPath(c, [[120, h], [170, 110], [250, 105], [w, 109], [w, h]], null, 0, '#94bd5c', true);
    for (let i = 0; i < 74; i++) { const t = i / 74, x = t * w; c.fillStyle = ['#8b8880', '#a5a29a', '#76736c'][i % 3]; c.beginPath(); c.ellipse(x, 117 + Math.sin(t * 7) * 4 - (i % 2) * 4, 4.4, 2.8, 0, 0, 7); c.fill(); }
    c.fillStyle = '#f7f5ee'; c.fillRect(292, 84, 38, 18); inkPath(c, [[288, 85], [311, 71], [334, 85]], null, 0, '#b9963f', true); c.fillStyle = '#8c2f1e'; c.fillRect(307, 90, 7, 12); c.fillStyle = '#4f7fa8'; c.fillRect(296, 89, 6, 6); c.fillRect(320, 89, 6, 6);
    ink(c, 'Tír gan teanga, tír gan anam', w / 2, 22, 19, '#ffffff', 700, w - 30, 'center'); ink(c, 'An Idirbhliain 2026', w - 6, h - 5, 8.5, '#ffffff', 600, 120, 'right');
  });
}
function hoseCell() { // fire hose reel, in the shape of the other safety signs
  return signCell('safety|hose', 140, 170, (c, w) => {
    c.fillStyle = '#d71920'; c.fillRect(0, 0, w, 170); c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); c.arc(w / 2 - 6, 60, 30, 0, 7); c.stroke(); c.beginPath(); c.arc(w / 2 - 6, 60, 15, 0, 7); c.stroke(); inkPath(c, [[w / 2 + 24, 60], [w / 2 + 34, 104], [w / 2 + 20, 108]], '#ffffff', 7);
    ink(c, 'Píobán Dóiteáin', w / 2, 136, 17, '#ffffff', 700, w - 14, 'center'); ink(c, 'Fire Hose Reel', w / 2, 157, 13, '#ffffff', 400, w - 14, 'center');
  });
}
function liftCell() { return signCell('safety|lift', 128, 72, (c, w, h) => { c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h); ink(c, 'Ardaitheoir', w / 2, 32, 21, '#ffffff', 700, w - 14, 'center'); ink(c, 'Lift', w / 2, 55, 15, '#b9cadb', 500, w - 14, 'center'); }); }

HOOK.prefabs.push(() => {
  prefab('picFrame', 'prop', (P) => { P.box(0, 0.02, -0.225, 0.225, -0.28, 0.28, PC.white); P.box(0.02, 0.022, -0.205, 0.205, -0.26, 0.26, '#fbfaf6'); }); // picture frame 560 x 450 (tinted) with a white mount
  prefab('hoseCab', 'prop', (P) => { // hose reel cabinet let into the wall: frame and red door 720 x 720 with a pull and hinges
    P.box(0, 0.018, -0.38, 0.38, -0.38, 0.38, '#b3161c'); P.box(0.018, 0.028, -0.36, 0.36, -0.36, 0.36, PC.red); P.box(0.028, 0.046, -0.06, 0.06, 0.29, 0.31, PC.chrome);
    for (const y of [-0.24, 0.24]) P.box(0.018, 0.034, y - 0.04, y + 0.04, -0.372, -0.356, PC.steel);
  });
  prefab('liftCall', 'small', (P) => { // lift call plate: two buttons and the light over them, its middle at the height of a wheelchair user's hand
    P.box(0, 0.008, -0.13, 0.13, -0.055, 0.055, PC.steel); P.box(0.008, 0.01, 0.045, 0.105, -0.035, 0.035, PC.black); P.box(0.01, 0.011, 0.06, 0.09, -0.012, 0.012, '#ffb43a');
    for (const y of [-0.075, -0.01]) { P.cylX(y, 0, 0.022, 0.008, 0.014, PC.chrome, 10); P.cylX(y, 0, 0.014, 0.014, 0.017, '#eef4f8', 8); }
  });
});

// ---- where things go ----
// middle of the free stretch `w` wide nearest to the wanted place on side s; claims it. null: no such stretch within reach
function hangSpot(r, s, want, w, { top = 2.0, gap = 0.08, reach = 1.5 } = {}) {
  let best = null, bd = reach + 1e-6;
  for (const [p, q] of runsFree(r, s, { top, min: w, margin: gap })) { const a = clamp(want, p + w / 2, q - w / 2), d = Math.abs(a - want); if (d < bd) { bd = d; best = a; } }
  if (best !== null) claim(r, s, best - w / 2, best + w / 2);
  return best;
}
const WOODS = { oak: '#b98d5c', black: '#2b2d30', grey: '#9aa3a8' };
function framed(r, s, a, cell, y = 1.55, sy = 1, sz = 1, col = WOODS.oak, w = 0.42, h = 0.315) { atWall(r, s, a, 'picFrame', r.y + y, col, [1, sy, sz]); wallSign(r, s, a, r.y + y, cell, w, h, 'sign', 0.0235); }
// kind: [width it needs, how it is hung, height that must be free of windows]
const HANG = {
  board: [1.26, (r, s, a, D, how = 0) => displayBoard(r, s, a, BOARDS[D], how)],
  pics: [(ids) => ids.length * 0.68 - 0.1, (r, s, a, ids) => ids.forEach((k, i) => framed(r, s, a + (i - (ids.length - 1) / 2) * 0.68 * viewOrder(s), typeof k === 'number' ? artCell(k) : photoCell(k), 1.55, 1, 1, typeof k === 'number' ? WOODS.oak : WOODS.black))],
  plan: [0.5, (r, s, a) => { // escape plan with a red dot where it hangs
    const T = PLANS[r.level], [, , [X0, , Z0], m] = T, cell = planCell(T), k = 0.44 / cell.w, h = cell.h * k, S = side(r, s), [x, z] = S.at(a, 0.026), [px, pz] = S.at(a, 0.3);
    const o = viewOrder(s) * k * (6 + (px - X0) * m - cell.w / 2), v = k * (cell.h / 2 - 26 - (pz - Z0) * m);
    framed(r, s, a, cell, 1.5, (h + 0.05) / 0.45, 0.49 / 0.56, WOODS.grey, 0.44, h);
    fb(S.alongX ? x + o : x, r.y + 1.5 + v, S.alongX ? z : z + o, 0.002, 0.013, 0.013, S.rot, '#d71920'); }],
  floor: [0.46, (r, s, a) => wallSign(r, s, a, r.y + 1.75, floorCell(r.y < -0.5 ? 3 : r.y < 1.6 ? 0 : r.y < 6.2 ? 1 : 2), 0.42, 0.158), 2.0],
  way: [0.62, (r, s, a, id) => wallSign(r, s, a, r.y + 1.62, wayCell('w' + id, WAYS[id]), 0.6, (40 + WAYS[id].length * 34) / 500)],
  hose: [0.8, (r, s, a) => { atWall(r, s, a, 'hoseCab', r.y + 1.12); wallSign(r, s, a, r.y + 1.14, hoseCell(), 0.24, 0.29, 'sign', 0.03); }],
  mural: [1.36, (r, s, a) => framed(r, s, a, muralCell(), 1.5, 0.565 / 0.45, 1.34 / 0.56, WOODS.oak, 1.25, 0.471)],
  ext: [0.7, (r, s, a) => { atWall(r, s, a, 'extinguishers', r.y, null, 1, 0.02); wallSign(r, s, a, r.y + 1.75, safetyCell('extinguisher'), 0.2, 0.24); }],
  map: [0.72, (r, s, a, id) => framed(r, s, a, mapCell(id), 1.5, 0.96 / 0.45, 0.7 / 0.56, WOODS.black, 0.594, 0.841)],
  clock: [0.4, (r, s, a) => atWall(r, s, a, 'clock', Math.min(r.y + 2.3, ceilOf(r) - 0.25)), 2.45],
  water: [0.5, (r, s, a) => { atWall(r, s, a, 'fountain', r.y); wallSign(r, s, a, r.y + 1.62, safetyCell('water'), 0.16, 0.19); }],
  refuge: [0.4, (r, s, a) => { atWall(r, s, a, 'evc', r.y + 1.15); wallSign(r, s, a, r.y + 1.6, safetyCell('refuge'), 0.2, 0.24); }],
  bench: [1.9, (r, s, a) => atWall(r, s, a, 'benchIn', r.y, null, 1, 0.23), 0.6],
  call: [0.16, (r, s, a) => atWall(r, s, a, 'callPoint', r.y + 1.4)],
  rad: [(l) => l + 0.1, (r, s, a, l) => atWall(r, s, a, 'radiator', r.y, null, [1, 1, l]), 0.8],
  bins: [1.1, (r, s, a) => atWall(r, s, a, 'bins3', r.y, null, 1, 0.02), 1.0],
  exit: [0.4, (r, s, a, dir) => exitSign(r, side(r, s), a, 0, dir), 2.6],
};
// +1 when a grows to the right of someone who looks at side s, else -1
const viewOrder = (s) => (s === 'x0' || s === 'z1' ? -1 : 1);
// lit exit sign with an arrow, just under the ceiling
function exitSign(r, S, a, off, dir) { const y = Math.min(r.y + 2.52, ceilOf(r) - 0.13), [x, z] = S.at(a, off + 0.03), [fx, fz] = facing(S.rot); put('exitBox', x, y, z, S.rot); signQuad(exitCell(dir), x + fx * 0.031, y, z + fz * 0.031, S.rot, 0.335, 0.125, 'lit'); }

// signs with arrows, for someone who stands before them
const WAYS = {
  talamh: [['←', 'Halla Ilfheidhme', 'Multi-use Hall'], ['←', 'Staidéar Foirgníochta', 'Construction Studies'], ['→', 'Innealtóireacht', 'Engineering']],
  thiar: [['←', 'Staighre', 'Stairs'], ['→', 'Ionad Tacaíochta', 'SEN Base'], ['→', 'Seomra Foirne', 'Staff Room']],
  chead: [['→', 'Seomra Ealaíne', 'Art Room'], ['←', 'Eacnamaíocht Bhaile', 'Home Economics'], ['←', 'Seomraí Ranga', 'Classrooms']],
  cheadthiar: [['←', 'Staighre', 'Stairs'], ['→', 'Seomraí Ranga', 'Classrooms'], ['→', 'Oifig Treorach', 'Guidance Office']],
};
// room -> pieces [side, wanted middle, kind, argument, board layout]; the first ones have the first choice of place
const CORRIDORS = {
  // ground floor
  'G|R.035': [['x0', -38.35, 'exit', 'right'], ['x0', -39.45, 'way', 'talamh'], ['x0', -41.4, 'board', 'teic', 0], ['x0', -30.3, 'board', 'teic', 1], ['x0', -27.6, 'pics', [0, 3, 6]], ['x0', -23.2, 'board', 'sport', 0], ['x0', -19.2, 'pics', ['peil', 'cam', 'idir']], ['x0', -11.6, 'board', 'grafaic', 1], ['x0', -8.0, 'pics', [8, 1, 4]],
    ['x1', -42.0, 'pics', [2, 5, 7]], ['x1', -33.0, 'board', 'fograi', 1], ['x1', -30.0, 'plan'], ['x1', -24.4, 'board', 'follaine', 0], ['x1', -21.4, 'pics', ['b23', 'b24', 'b25', 'b26']], ['x1', -17.4, 'board', 'cineal', 0], ['x1', -8.9, 'board', 'gaeilge', 1], ['x1', -5.9, 'plan']],
  'G|R.034': [['z1', 12.4, 'board', 'fograi', 1], ['z1', 13.9, 'plan'], ['z1', 11.0, 'clock']],
  'G|R.034b': [['z1', 15.2, 'hose'], ['z1', 19.0, 'board', 'sport', 0], ['z1', 21.7, 'pics', ['peil', 'cam', 'idir', 'cor']], ['z1', 21.7, 'rad', 1.6], ['z1', 27.0, 'board', 'teic', 0], ['z1', 29.6, 'pics', [3, 5, 9]], ['z1', 29.6, 'rad', 1.6], ['z1', 32.2, 'bins']],
  'G|R.034c': [['z1', 34.4, 'plan']],
  'G|R.026': [['x1', -34.2, 'board', 'sport', 1]],
  'G|R.026n': [['x0', -33.08, '!water']],
  'G|R.027l': [['z1', 25.0, 'board', 'follaine', 0]],
  'G|R.033': [['z0', 51.4, 'board', 'fraincis', 0], ['z0', 55.5, 'plan'], ['z0', 59.3, 'board', 'grafaic', 0], ['z0', 62.9, 'pics', ['b26', 'b25', 'b24', 'b23']], ['z1', 50.9, 'pics', [6, 'cor', 1]], ['z1', 54.3, 'board', 'ceol', 0], ['z1', 58.8, 'clock'], ['z1', 63.4, 'board', 'gaeilge', 0]],
  'G|R.033l': [['x1', -40.15, 'water'], ['x1', -40.95, 'floor']],
  'G|R.036': [['z0', 12.3, 'floor']],
  'G|R.106r': [['x1', -46.4, 'floor']],
  'G|R.038': [['x1', -38.7, 'exit', 'right'], ['x1', -38.66, 'mural'], ['x1', -37.55, 'way', 'thiar'], ['z0', 70.6, 'floor']],
  'G|R.038b': [['x0', -36.05, '!bench'], ['x0', -36.0, 'board', 'fograi', 1]],
  'G|R.038c': [['z0', 72.8, 'pics', [4, 7, 0, 5]]],
  // first floor
  'F|R.132': [['x0', -38.35, 'exit', 'right'], ['x0', -40.2, 'way', 'chead'], ['x0', -37.6, 'pics', [0, 1, 2, 3, 4]], ['x0', -26.6, 'board', 'bia', 0], ['x0', -23.2, 'pics', [8, 7, 6]], ['x0', -16.0, 'board', 'mata', 0], ['x0', -12.7, 'pics', ['b23', 'b24', 'b25']],
    ['x1', -42.55, 'ext'], ['x1', -43.05, 'call'], ['x1', -45.6, 'bench'], ['x1', -45.6, 'pics', [5, 9]], ['x1', -34.2, 'board', 'comhar', 0], ['x1', -25.4, 'board', 'cineal', 1], ['x1', -22.0, 'pics', ['peil', 'cor', 'cam']], ['x1', -14.4, 'plan'], ['x1', -8.2, 'board', 'stair', 0]],
  'F|R.131e': [['z0', 12.4, 'board', 'fograi', 1], ['z0', 11.0, 'plan']],
  'F|R.131': [['z1', 18.4, 'hose'], ['z1', 22.2, 'board', 'sport', 0], ['z1', 25.2, 'pics', ['idir', 'peil', 'cam']], ['z1', 25.2, 'rad', 1.6], ['z1', 28.2, 'board', 'tireolaiocht', 0], ['z1', 31.2, 'pics', [6, 4, 8]], ['z1', 31.2, 'rad', 1.6], ['z1', 33.0, 'water'], ['z1', 33.85, 'plan']],
  'F|R.125l': [['x0', -35.6, 'board', 'eolas', 1]],
  'F|R.130e': [['z1', 43.45, 'ext'], ['z1', 40.3, 'call'], ['z1', 41.6, 'floor'], ['z1', 44.4, 'clock']],
  'F|R.130l': [['x1', -40.5, 'floor']],
  'F|R.132l': [['z0', 12.4, 'floor'], ['z0', 13.9, 'call']],
  'F|R.130': [['z0', 57.4, 'pics', [9, 0, 7, 2, 5]], ['z0', 64.4, 'board', 'glas', 0], ['z1', 50.6, 'board', 'eolas', 0], ['z1', 54.9, 'plan'], ['z1', 59.0, 'board', 'glas', 1], ['z1', 62.0, 'clock']],
  'F|R.103l': [],
  // floor signs in the stairs: on the wall you walk towards when you come up or down
  'G|R.016': [['z1', 11.4, 'floor']], 'G|R.007': [['z1', 69.8, 'floor']], 'F|R.110': [['z1', 13.3, 'floor']], 'F|R.101': [['z1', 69.8, 'floor']], 'S|R.201': [['x1', -39.1, 'floor']],
  'F|R.133': [['x1', -38.7, 'exit', 'left'], ['x1', -38.8, 'map', 'gaeltacht'], ['x1', -37.7, 'way', 'cheadthiar'], ['z0', 70.6, 'floor']],
  // second floor
  'S|R.204l': [['x0', -42.38, '!floor'], ['x0', -42.38, '!call']],
  'S|R.208': [['z1', 44.2, 'water'], ['z1', 45.6, 'ext'], ['z0', 66.4, 'ext'], ['z0', 66.93, 'call'], ['z0', 50.4, 'board', 'leamh', 0], ['z0', 53.5, 'pics', [3, 8, 1, 6]], ['z0', 56.4, 'plan'], ['z0', 65.2, 'pics', ['b24', 'b25', 'b26']], ['z1', 53.0, 'board', 'gno', 0], ['z1', 56.2, 'pics', [2, 9]], ['z1', 64.6, 'board', 'bearla', 0]],
};
// refuge places drawn on the plans: a marked space for a wheelchair beside every stair, with the call point on the wall next to it
const REFUGES = [['G|R.016', 'x0', -40.4], ['G|R.007', 'x1', -40.2], ['F|R.101', 'x1', -40.2], ['F|R.110', 'x1', -40.3], ['F|R.130l', 'x1', -41.9], ['S|R.204l', 'x1', -41.08, '!refuge'], ['S|R.208', 'z0', 65.7]];
// entrance mats, let into the floor just inside the doors people come in by: room, x, z, size
const MATS = [['G|R.035p', 9.12, -45.62, 2.1, 2.7], ['G|R.035', 9.15, -5.55, 1.9, 1.3], ['G|R.038b', 68.43, -34.58, 1.9, 0.95]];
const roomOf = (key) => { const [lv, code] = key.split('|'); return SCHOOL.rooms.find((q) => q.level === lv && q.code === code && q.rect); };

// does the leaf of a corridor door that stands open cover the place (x, z), on a wall running along u?
function behindSet(L, x, z, u, half = 0.1) {
  return SCHOOL.doors.some((q) => {
    if (!q.d.screen || q.L !== L || (q.d.ax === 'x') === (Math.abs(u.x) > 0.7)) return false;
    const X = q.d.ax === 'z', p = X ? q.d.x : q.d.z, e = p + ((q.d.sw || 1) * q.d.w) / 2, a = X ? x : z, off = X ? z - q.d.z : x - q.d.x;
    return Math.abs(off) < q.d.w / 2 + 0.4 && a + half > Math.min(p, e) - 0.08 && a - half < Math.max(p, e) + 0.05;
  });
}
function hangPiece(r, [s, want, kind, arg, how]) {
  const K = HANG[kind.replace('!', '')]; if (kind[0] === '!') { K[1](r, s, want, arg, how); return; } // exactly here: in a niche or beside a door, where no free stretch is found
  const w = typeof K[0] === 'function' ? K[0](arg) : K[0], low = kind === 'rad' || kind === 'bench' || kind === 'exit' || kind === 'clock';
  // pieces low down or high up share a stretch with what hangs at eye level, so they only look at the wall itself
  const a = low ? nearFree(freeRuns(r, s, { top: K[2], min: w, margin: 0.08 }), want, w, 1.5) : hangSpot(r, s, want, w, { top: K[2] ?? 2.0 });
  if (a !== null) K[1](r, s, a, arg, how);
}
function nearFree(runs, want, w, reach) {
  let best = null, bd = reach + 1e-6;
  for (const [p, q] of runs) { const a = clamp(want, p + w / 2, q - w / 2), d = Math.abs(a - want); if (d < bd) { bd = d; best = a; } }
  return best;
}
// emergency lights about every 8 m and an alarm sounder every 16 m, high up, on one wall and then the other, never over a door or in front of glass
function corridorHigh(r) {
  const F = roomFrame(r), sides = F.alongX ? ['z0', 'z1'] : ['x0', 'x1'], S = side(r, sides[0]), y = Math.min(r.y + 2.45, ceilOf(r) - 0.12), n = Math.max(1, Math.round(F.L / 8));
  const runs = sides.map((s) => freeRuns(r, s, { top: 2.7, min: 0.5, margin: 0.2 }));
  const fix = (name, i, want, h) => { for (const j of [i, 1 - i]) { const a = nearFree(runs[j], want, 0.45, 2.4); if (a !== null) { atWall(r, sides[j], a, name, h); runs[j] = runs[j].flatMap(([p, q]) => [[p, Math.min(q, a - 0.3)], [Math.max(p, a + 0.3), q]]).filter(([p, q]) => q - p > 0.5); return; } } }; // the next piece keeps clear of this one
  for (let k = 0; k < n; k++) { const a = S.a0 + ((k + 0.5) * F.L) / n; fix('emLight', k % 2, a, y); if (k % 2 === (n > 1 ? 1 : 0) && F.L > 6) fix('sounder', 1 - (k % 2), a + 1.2, y - 0.02); }
}
// lit signs over both sides of the corridor doors: the way out goes on through them, to a stair or a door outside at either end
function screenSigns(door) {
  const I = doorInfo(door), top = door.d.head;
  for (const s of [1, -1]) {
    const r = s > 0 ? I.ra : I.rb; if (!r || !r.rect) continue;
    const fx = I.n.x * s, fz = I.n.z * s, y = Math.min(top + 0.145, ceilOf(r) - 0.1), rot = rotFacing(fx, fz);
    CUR_FY = r.y; put('exitBox', I.c.x + fx * 0.09, y, I.c.z + fz * 0.09, rot); signQuad(exitCell('up'), I.c.x + fx * 0.121, y, I.c.z + fz * 0.121, rot, 0.335, 0.125, 'lit'); CUR_FY = null;
  }
}
// call plate and sign beside every lift door, on the side of the landing
function liftFront(door) {
  const I = doorInfo(door), s = I.ra && I.ra.type !== 'lift' ? 1 : -1, r = s > 0 ? I.ra : I.rb; if (!r || !r.rect || r.type === 'lift') return;
  const fx = I.n.x * s, fz = I.n.z * s, rot = rotFacing(fx, fz), d = faceDist(r, I.c, fx, fz);
  for (const k of [1, -1]) {
    const e = k * (I.w / 2 + 0.2), x = I.c.x + I.u.x * e + fx * d, z = I.c.z + I.u.z * e + fz * d;
    if (!wallAt(x - fx * 0.06, z - fz * 0.06, r.y) || wallAt(x + fx * 0.15, z + fz * 0.15, r.y)) continue;
    CUR_FY = r.y; put('liftCall', x, r.y + 1.05, z, rot); signQuad(liftCell(), x + fx * 0.012, r.y + 1.55, z + fz * 0.012, rot, 0.16, 0.09); CUR_FY = null; return;
  }
}
function furnishCorridors() {
  for (const [key, s, a, kind = 'refuge'] of REFUGES) { const r = roomOf(key); if (r) { CUR_FY = r.y; hangPiece(r, [s, a, kind]); CUR_FY = null; } }
  for (const [key, list] of Object.entries(CORRIDORS)) { const r = roomOf(key); if (!r) continue; CUR_FY = r.y; for (const p of list) hangPiece(r, p); if (r.type === 'corridor' && roomFrame(r).L > 3.5) corridorHigh(r); CUR_FY = null; }
  for (const [key, x, z, sx, sz] of MATS) { const r = roomOf(key); if (r) { CUR_FY = r.y; matWell(x, r.y, z, sx, sz); CUR_FY = null; } }
  for (const door of SCHOOL.doors) { if (door.d.screen && door.L !== 'E' && !existingAt(door.L, door.center.x, door.center.z)) screenSigns(door); if (door.lift) liftFront(door); }
}

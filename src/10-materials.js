// ---------------------------------------------------------------------------
// Procedural textures (canvas) and the shared material library
// ---------------------------------------------------------------------------
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function toTex(c, { repeat = true, srgb = true, aniso = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (aniso) t.anisotropy = MAX_ANISO;
  t.needsUpdate = true;
  return t;
}
const hex = (h, k = 1) => { // shade a hex colour by factor k
  const c = new THREE.Color(h); c.multiplyScalar(k);
  return '#' + c.getHexString();
};
function speckle(ctx, w, h, n, colors, rmin, rmax, alpha = 1, R = rnd) {
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(R() * colors.length)];
    const r = rmin + R() * (rmax - rmin);
    ctx.fillRect(R() * w, R() * h, r, r);
  }
  ctx.globalAlpha = 1;
}

function texGrass(base = '#5f8c41', n = 9000) {
  const R = mulberry32(7);
  const [c, x] = mkCanvas(512, 512);
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { // soft blotches, wrapped
    const cx = R() * 512, cy = R() * 512, r = 20 + R() * 60;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const col = R() < 0.5 ? 'rgba(48,82,30,0.22)' : 'rgba(132,160,78,0.18)';
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) { x.save(); x.translate(ox, oy); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
  }
  speckle(x, 512, 512, n, ['#4c7634', '#6e9a4a', '#7fa955', '#456c2e', '#86a95c'], 1, 3, 0.55, R);
  return toTex(c);
}
function texStone(palette, mortar, courseH = [26, 64], w = 512, seed = 11) {
  // coursed rubble; texture spans 2 m
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(w, w);
  x.fillStyle = mortar; x.fillRect(0, 0, w, w);
  let y = 0;
  while (y < w) {
    const h = Math.min(courseH[0] + R() * (courseH[1] - courseH[0]), w - y);
    let xx = -R() * 60;
    while (xx < w) {
      const sw = 40 + R() * 100;
      const col = palette[Math.floor(R() * palette.length)];
      const k = 0.85 + R() * 0.3;
      x.fillStyle = hex(col, k);
      const gap = 3 + R() * 2;
      const rad = 6 + R() * 8;
      const sx = xx + gap / 2, sy = y + gap / 2, ww = sw - gap, hh = h - gap - R() * 4;
      x.beginPath();
      if (x.roundRect) x.roundRect(sx, sy, ww, hh, rad); else x.rect(sx, sy, ww, hh);
      x.fill();
      // lit top edge / shaded bottom edge for relief
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(sx + 3, sy + 1, ww - 6, 3);
      x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(sx + 3, sy + hh - 4, ww - 6, 3);
      // wrap horizontally
      if (sx + ww > w) { x.fillStyle = hex(col, k); x.fillRect(sx - w, sy, ww, hh); }
      xx += sw;
    }
    y += h;
  }
  speckle(x, w, w, 5000, ['rgba(0,0,0,0.25)', 'rgba(255,255,255,0.18)', 'rgba(60,50,40,0.25)'], 1, 2, 0.8, R);
  return toTex(c);
}
function texSlate(colors, line = '#23272b', rowPx = 512 / 10, slatePx = 64, seed = 5) { // 2 m: slates 250 mm wide, 200 mm of each row showing
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(512, 512);
  x.fillStyle = line; x.fillRect(0, 0, 512, 512);
  for (let row = 0, y = 0; y < 512; row++, y += rowPx) {
    let xx = (row % 2) * (slatePx / 2) - slatePx;
    while (xx < 512) {
      const col = colors[Math.floor(R() * colors.length)];
      x.fillStyle = hex(col, 0.9 + R() * 0.2);
      x.fillRect(xx + 0.7, y + 0.7, slatePx - 1.4, rowPx - 1.4);
      x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(xx + 1, y + 1, slatePx - 2, 5);
      x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(xx + 1, y + rowPx - 5, slatePx - 2, 4);
      xx += slatePx;
    }
  }
  speckle(x, 512, 512, 2500, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.15)'], 1, 2, 1, R);
  return toTex(c);
}
function texSeam() { // standing seam, grayscale; 2 m per tile, seam every 0.5 m
  const [c, x] = mkCanvas(256, 256);
  const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#d6d6d6'); g.addColorStop(0.5, '#e8e8e8'); g.addColorStop(1, '#d0d0d0');
  for (let i = 0; i < 4; i++) {
    x.save(); x.translate(i * 64, 0); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    x.fillStyle = '#f8f8f8'; x.fillRect(60, 0, 2, 256);
    x.fillStyle = '#9c9c9c'; x.fillRect(62, 0, 2, 256);
    x.restore();
  }
  return toTex(c);
}
function texTimber() { // vertical boards, 1.2 m per tile
  const R = mulberry32(21);
  const [c, x] = mkCanvas(256, 256);
  const cols = ['#8a5b3c', '#7c5036', '#966443', '#704830', '#83563a'];
  const bw = 256 / 12;
  for (let i = 0; i < 12; i++) {
    x.fillStyle = cols[Math.floor(R() * cols.length)];
    x.fillRect(i * bw, 0, bw, 256);
    for (let k = 0; k < 30; k++) { // grain
      x.fillStyle = `rgba(${R() < 0.5 ? '40,20,10' : '200,140,90'},0.08)`;
      x.fillRect(i * bw + R() * bw, R() * 256, 1, 20 + R() * 60);
    }
    x.fillStyle = 'rgba(30,15,8,0.55)'; x.fillRect(i * bw + bw - 1.5, 0, 1.5, 256);
  }
  return toTex(c);
}
function texRender(seed = 3) {
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#f1f1ee'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 6000, ['#e4e4e0', '#fafaf8', '#dcdcd7'], 1, 2, 0.6, R);
  return toTex(c);
}
function texPaving() { // Tobermore Artro "Heather" 250 x 55 blocks, double 90° herringbone (landscape plan 1020); 2 m per tile
  const R = mulberry32(31);
  const [c, x] = mkCanvas(512, 512);
  x.fillStyle = '#5e5257'; x.fillRect(0, 0, 512, 512);
  const cols = ['#8c7378', '#7d6670', '#9a8189', '#6f5d63', '#a48e8f', '#857075', '#93787a', '#7a6a6c', '#9d8a86'];
  const a = 32; // pair width 0.125 m; each herringbone "brick" is two slim pavers side by side (0.25 x 0.11)
  const block = (px, py, w, h) => { for (const ox of [0, -512, 512]) for (const oy of [0, -512, 512]) { x.fillStyle = cols[Math.floor(R() * cols.length)]; x.fillRect(px + ox + 1, py + oy + 1, w - 2, h - 2); } };
  for (let cy = 0; cy < 16; cy++) for (let cx = 0; cx < 16; cx++) {
    const s = (cx + cy) % 4;
    if (s === 0) { block(cx * a, cy * a, 2 * a, a / 2); block(cx * a, cy * a + a / 2, 2 * a, a / 2); }
    else if (s === 2) { block(cx * a, cy * a, a / 2, 2 * a); block(cx * a + a / 2, cy * a, a / 2, 2 * a); }
  }
  speckle(x, 512, 512, 6000, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.1)'], 0.8, 1.8, 1, R);
  return toTex(c);
}
function texBrushed() { // brushed concrete footpath: fine transverse brush marks, joints every 2 m; 2 m per tile
  const R = mulberry32(37);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#b9b6ae'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,58,54'},0.08)`; x.fillRect(R() * 256, R() * 256, 18 + R() * 40, 1); }
  speckle(x, 256, 256, 3000, ['rgba(0,0,0,0.1)', 'rgba(255,255,255,0.12)'], 0.6, 1.4, 1, R);
  x.fillStyle = 'rgba(50,48,45,0.55)'; x.fillRect(0, 0, 256, 2); x.fillRect(0, 0, 2, 256);
  return toTex(c);
}
function texTactile() { // buff blister paving (400 x 400 slabs) for crossings
  const [c, x] = mkCanvas(128, 128);
  x.fillStyle = '#c9a75e'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(70,55,25,0.5)'; x.fillRect(0, 0, 128, 2); x.fillRect(0, 0, 2, 128);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const px = 12 + i * 21, py = 12 + j * 21; x.fillStyle = 'rgba(80,60,25,0.45)'; x.beginPath(); x.arc(px + 1.5, py + 1.5, 6.5, 0, 7); x.fill(); x.fillStyle = '#dcbd78'; x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); }
  return toTex(c);
}
function texAsphalt() {
  const R = mulberry32(41);
  const [c, x] = mkCanvas(512, 512);
  x.fillStyle = '#45484b'; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 22000, ['#3a3d40', '#55585b', '#4d5053', '#2f3234', '#606366'], 1, 2.2, 0.8, R);
  for (let i = 0; i < 25; i++) { // tyre polish / patches
    x.fillStyle = `rgba(${R() < 0.5 ? '20,20,22' : '90,92,95'},0.06)`;
    x.beginPath(); x.ellipse(R() * 512, R() * 512, 30 + R() * 80, 10 + R() * 40, R() * 3, 0, 7); x.fill();
  }
  return toTex(c);
}
function texGravel() {
  const R = mulberry32(51);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#9c9890'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 9000, ['#b5b1a8', '#85817a', '#a8a399', '#77736c', '#c4c0b6'], 1, 3, 0.9, R);
  return toTex(c);
}
function texPitch(W, H, mx, mz) { // pitch drawn to scale: W x H metres and the mown margins round it; all lines from the site layout plan
  const PX = 14; // px per metre
  const [c, x] = mkCanvas(Math.round((W + 2 * mx) * PX), Math.round((H + 2 * mz) * PX));
  const R = mulberry32(61);
  for (let i = 0; i < (W + 2 * mx) / 5; i++) { // mowing stripes 5 m
    x.fillStyle = i % 2 ? '#5f9442' : '#6aa04b';
    x.fillRect(i * 5 * PX, 0, 5 * PX + 1, c.height);
  }
  speckle(x, c.width, c.height, 8000, ['rgba(40,70,25,0.25)', 'rgba(150,190,100,0.2)'], 1, 2, 1, R);
  x.strokeStyle = x.fillStyle = 'rgba(250,250,245,0.95)'; x.lineWidth = 0.13 * PX;
  const ox = mx * PX, oy = mz * PX, w = W * PX, h = H * PX, mid = oy + h / 2;
  const line = (a, b, e, f) => { x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); }, ring = (cx, r, a0 = 0, a1 = 7) => { x.beginPath(); x.arc(cx, mid, r * PX, a0, a1); };
  x.strokeRect(ox, oy, w, h);
  for (const at of [18.8, 36, 53.15]) line(ox + at * PX, oy, ox + at * PX, oy + h); // halfway line and the two lines either side of it
  ring(ox + 36 * PX, 5.1); x.stroke(); ring(ox + 36 * PX, 0.2); x.fill();
  for (const side of [0, 1]) {
    const gx = side ? ox + w : ox, dir = side ? -1 : 1, box = (d, b) => x.strokeRect(side ? gx - d * PX : gx, mid - (b / 2) * PX, d * PX, b * PX);
    box(9.1, 22.4); box(3.05, 10.3);
    const spot = gx + dir * 6.05 * PX; ring(spot, 0.18); x.fill();
    ring(spot, 5.1, (side ? Math.PI : 0) - 0.93, (side ? Math.PI : 0) + 0.93); x.stroke();
  }
  return toTex(c, { repeat: false });
}
function texCourt(W, H) { // tarmac ballcourt, W across (x), H long (z), with the three courts of the site layout plan on it
  const PX = 30;
  const [c, x] = mkCanvas(Math.round(W * PX), Math.round(H * PX));
  const R = mulberry32(71);
  x.fillStyle = '#5a5c5e'; x.fillRect(0, 0, c.width, c.height);
  speckle(x, c.width, c.height, 14000, ['rgba(0,0,0,0.16)', 'rgba(255,255,255,0.1)', 'rgba(150,140,125,0.16)'], 1, 3, 1, R);
  const cx = 8.55, cz = 15.05; // middle of the courts, metres from the corner of the slab
  const line = (...p) => { x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((cx + a) * PX, (cz + b) * PX)); x.stroke(); }, rect = (a, b) => line([-a, -b], [a, -b], [a, b], [-a, b], [-a, -b - 0.03]);
  const ink = (col) => { x.strokeStyle = col; x.lineWidth = 0.065 * PX; };
  ink('#86b7d8'); rect(4.5, 9.1); for (const b of [-3, 3]) line([-4.5, b], [4.5, b]);                                             // volleyball
  ink('#e3cf58'); rect(5.5, 12); for (const a of [-4.12, 4.12]) line([a, -12], [a, 12]); for (const b of [-6.4, 6.4]) line([-4.12, b], [4.12, b]); line([0, -6.4], [0, 6.4]); // tennis
  ink('#f2f2ea'); rect(7.55, 14.15); line([-7.55, 0], [7.55, 0]);                                                                  // basketball
  for (const b of [-7.1, 0, 7.1]) { x.beginPath(); x.arc(cx * PX, (cz + b) * PX, 2 * PX, 0, 7); x.stroke(); }
  for (const s of [-1, 1]) line([-2.7, 14.15 * s], [-2, 7.1 * s], [2, 7.1 * s], [2.7, 14.15 * s]);
  return toTex(c, { repeat: false });
}
function texPV() {
  const [c, x] = mkCanvas(128, 128);
  x.fillStyle = '#c9ced6'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) {
    x.fillStyle = '#1c2840'; x.fillRect(i * 32 + 1, j * 16 + 1, 30, 14);
    x.fillStyle = 'rgba(120,150,210,0.25)'; x.fillRect(i * 32 + 2, j * 16 + 2, 28, 3);
  }
  return toTex(c);
}
function texWaterNormal() {
  const S = 256;
  const [c, x] = mkCanvas(S, S);
  const img = x.createImageData(S, S);
  const hgt = (i, j) => fbm(i / 24, j / 24, 4) + 0.5 * fbm(i / 7 + 9, j / 7 + 3, 2);
  const H = new Float32Array(S * S), at = (i, j) => H[((j + S) % S) * S + ((i + S) % S)]; // the last pixels run over into the first ones, so that no line shows between two tiles
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = smoothstep(S - 40, S, i), v = smoothstep(S - 40, S, j), row = (q) => (u ? lerp(hgt(i, q), hgt(i - S, q), u) : hgt(i, q));
    H[j * S + i] = v ? lerp(row(j), row(j - S), v) : row(j);
  }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const hx = at(i + 1, j) - at(i - 1, j), hz = at(i, j + 1) - at(i, j - 1);
    const n = new THREE.Vector3(-hx * 2.2, -hz * 2.2, 1).normalize();
    const k = (j * S + i) * 4;
    img.data[k] = (n.x * 0.5 + 0.5) * 255; img.data[k + 1] = (n.y * 0.5 + 0.5) * 255; img.data[k + 2] = (n.z * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return toTex(c, { srgb: false });
}
function texMeadow() {
  const R = mulberry32(81);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#6f8f45'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 5000, ['#5d7c38', '#88a656', '#7b9849'], 1, 3, 0.8, R);
  speckle(x, 256, 256, 900, ['#e8d34a', '#f2f2f2', '#c46cc4', '#e2473b', '#8b7bd8'], 2, 3.5, 0.95, R);
  return toTex(c);
}
function texHedge() { // clipped hedge: dense small leaves in several greens, darker gaps
  const R = mulberry32(61);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#35552a'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 2600, ['#2b4721', '#4a7537', '#5d8b44', '#3a5d2d', '#6b9a4c'], 2, 5, 0.9, R);
  speckle(x, 256, 256, 700, ['#1c3115', '#223c1a'], 1, 3, 0.8, R);
  speckle(x, 256, 256, 260, ['#7fae5a', '#8bb864'], 1, 2, 0.7, R);
  return toTex(c);
}
function texSoftPlay() {
  const R = mulberry32(91);
  const [c, x] = mkCanvas(256, 256);
  x.fillStyle = '#b9756d'; x.fillRect(0, 0, 256, 256);
  speckle(x, 256, 256, 3000, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.1)'], 1, 2, 1, R);
  return toTex(c);
}
function texSign(text, font, color = '#efe9dc') {
  const [c, x] = mkCanvas(1024, 160);
  x.clearRect(0, 0, 1024, 160);
  x.fillStyle = color;
  x.font = font;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 3; x.shadowOffsetY = 2;
  x.fillText(text, 512, 84, 1000);
  const t = toTex(c, { repeat: false });
  return t;
}

// ---------------------------------------------------------------------------
const TEX = {};
const MAT = {};
MAT.plain = MAT.plainFlat = mkMat({ color: 0xffffff, vertexColors: true }); MAT.plain.shadowSide = THREE.DoubleSide;     // the shared mesh of the plain colours, see Part.build()
const NO_CAST = new Set(['plainFlat', 'markings', 'yellowPaint', 'paving', 'pathConcrete', 'tactile', 'bark', 'asphalt', 'grass', 'pitch', 'court', 'water', 'sea', 'soft', 'softOrange', 'softRed', 'softRose', 'meadow', 'gravel', 'sign', 'kerb']);

// welded mesh of a sports fence: upright wires every 50 mm, a pair of level wires every 200 mm. One picture is 200 mm; from afar it blends to a film
function texWeldMesh() {
  const N = 128, d = new Uint8Array(N * N * 4), wire = (v, at, w) => Math.max(0, Math.min(1, w / 2 + 0.5 - Math.abs(v - at)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let a = 0; for (let k = 0; k < 4; k++) a = Math.max(a, wire(x + 0.5, 16 + 32 * k, 4)); for (const q of [58, 70]) a = Math.max(a, wire(y + 0.5, q, 4));
    d.set([79, 86, 85, Math.round(a * 255)], (y * N + x) * 4);
  }
  const t = new THREE.DataTexture(d, N, N); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
function buildMaterials() {
  TEX.grass = texGrass();
  TEX.stone = texStone(['#7c7366', '#8f8576', '#6b655d', '#9b907f', '#5f5a53', '#857b6c'], '#3a3733', [26, 60], 512, 11);
  TEX.granite = texStone(['#a3a29d', '#b1afa8', '#959490', '#bdbab2', '#8a8985'], '#6e6d69', [30, 70], 512, 13);
  TEX.fieldStone = texStone(['#9a9993', '#8b8a84', '#a9a69e', '#7d7c77', '#b3b0a6'], '#55544f', [34, 80], 256, 17);
  TEX.slate = texSlate(['#3d434a', '#454b52', '#383e44', '#40464c']);
  TEX.tile = texSlate(['#5a5653', '#514e4b', '#615c58', '#4b4846'], '#2e2c2a', 512 / 6, 512 / 6, 9); // concrete roof tiles, 330 x 330 showing
  TEX.seam = texSeam();
  TEX.timber = texTimber();
  TEX.render = texRender();
  TEX.paving = texPaving();
  TEX.brushed = texBrushed();
  TEX.tactile = texTactile();
  TEX.asphalt = texAsphalt();
  TEX.gravel = texGravel();
  TEX.pv = texPV();
  TEX.waterN = texWaterNormal();
  TEX.meadow = texMeadow();
  TEX.soft = texSoftPlay();
  TEX.hedge = texHedge();

  const std = mkMat;
  // UV scale note: GB uses metres / s, textures span s metres, so repeat 1:1.
  MAT.render = std({ color: 0xf3f2ec, map: TEX.render, roughness: 0.92 });
  MAT.render2 = std({ color: 0xf0ece3, map: TEX.render, roughness: 0.92 });
  MAT.stone = std({ color: 0xffffff, map: TEX.stone, roughness: 0.95 });
  MAT.granite = std({ color: 0xffffff, map: TEX.granite, roughness: 0.93 });
  MAT.fieldStone = std({ color: 0xf4f4f0, map: TEX.fieldStone, roughness: 1 });
  MAT.slate = std({ color: 0xffffff, map: TEX.slate, roughness: 0.75, metalness: 0.05, side: THREE.DoubleSide });
  MAT.tile = std({ color: 0xffffff, map: TEX.tile, roughness: 0.85, side: THREE.DoubleSide });
  // coated metal of roofs, frames and trims: neutral greys as on the elevations and in the architects' views, no mirror of the sky (navy from the south, pale from the north-east)
  MAT.metalRoof = std({ color: 0x6e6e6f, map: TEX.seam, roughness: 0.65, side: THREE.DoubleSide });
  MAT.roofWhite = std({ color: 0xeceeec, map: TEX.seam, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide });
  MAT.metalLight = std({ color: 0xb7bcbf, map: TEX.seam, roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide });
  MAT.flatRoof = std({ color: 0x6e6f70, roughness: 0.95 });
  MAT.flatRoofLight = std({ color: 0x8c9094, roughness: 0.9 });
  MAT.flatRoof.shadowSide = MAT.flatRoofLight.shadowSide = THREE.DoubleSide;   // single planes that face up: drawn from both sides in the shadow picture, or the sun shines through them
  MAT.fascia = std({ color: 0x3b3c3e, roughness: 0.55, metalness: 0.1 });
  MAT.timber = std({ color: 0xffffff, map: TEX.timber, roughness: 0.75 });
  MAT.glass = std({ color: 0x6f8994, roughness: 0.06, metalness: 0.75, envMapIntensity: 1.3, emissive: 0xffd8a0, emissiveIntensity: 0 });
  MAT.shelterGlass = std({ color: 0x8aa3ad, roughness: 0.06, metalness: 0.7, envMapIntensity: 1.3 });
  MAT.frame = std({ color: 0x323435, roughness: 0.5, metalness: 0.1 });
  MAT.frameWhite = std({ color: 0xf2f2ee, roughness: 0.6 });
  MAT.door = std({ color: 0x2f4f5e, roughness: 0.6, metalness: 0.2 });
  MAT.concrete = std({ color: 0xb9b6ae, roughness: 0.95 });
  MAT.kerb = std({ color: 0xc8c5bc, roughness: 0.95 });
  MAT.paving = std({ color: 0xffffff, map: TEX.paving, roughness: 0.92 });
  MAT.pathConcrete = std({ color: 0xffffff, map: TEX.brushed, roughness: 0.95 });
  MAT.tactile = std({ color: 0xffffff, map: TEX.tactile, roughness: 0.9 });
  MAT.bark = std({ color: 0x5a3f2c, roughness: 1 });
  MAT.asphalt = std({ color: 0xffffff, map: TEX.asphalt, roughness: 0.95 });
  MAT.gravel = std({ color: 0xffffff, map: TEX.gravel, roughness: 1 });
  MAT.grass = std({ color: 0xffffff, map: TEX.grass, roughness: 1 });
  MAT.markings = std({ color: 0xf4f4ee, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MAT.yellowPaint = std({ color: 0xe8c140, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  MAT.water = std({ color: 0x3e5d62, roughness: 0.12, metalness: 0.15, normalMap: TEX.waterN, normalScale: new THREE.Vector2(0.35, 0.35) });
  MAT.sea = std({ color: 0x2f5a68, roughness: 0.16, metalness: 0.2, normalMap: TEX.waterN, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.1 });
  MAT.pv = std({ color: 0xffffff, map: TEX.pv, roughness: 0.28, metalness: 0.5 });
  MAT.steel = std({ color: 0x3b4044, roughness: 0.55, metalness: 0.6 });
  MAT.white = std({ color: 0xf5f5f2, roughness: 0.6 });
  MAT.esbGreen = std({ color: 0x3f6b4a, roughness: 0.7 });
  MAT.soft = std({ color: 0xffffff, map: TEX.soft, roughness: 0.9 });
  MAT.softOrange = std({ color: 0xcc8347, roughness: 0.9 }); MAT.softRed = std({ color: 0x9a5054, roughness: 0.9 }); MAT.softRose = std({ color: 0xd6a59c, roughness: 0.9 });
  MAT.meadow = std({ color: 0xffffff, map: TEX.meadow, roughness: 1 });
  MAT.hedge = std({ color: 0xffffff, map: TEX.hedge, roughness: 1 });
  MAT.houseWall = std({ color: 0xf2efe6, map: TEX.render, roughness: 0.95 });
  MAT.houseWall2 = std({ color: 0xe9e1cf, map: TEX.render, roughness: 0.95 });
  MAT.houseRoof = std({ color: 0xffffff, map: TEX.slate, roughness: 0.8, side: THREE.DoubleSide });
  MAT.houseRoof2 = std({ color: 0xb08e86, map: TEX.tile, roughness: 0.85, side: THREE.DoubleSide });
  MAT.industrial = std({ color: 0xd3d8da, map: TEX.seam, roughness: 0.6, metalness: 0.3 });
  MAT.industrialBlue = std({ color: 0x7fa6bd, map: TEX.seam, roughness: 0.55, metalness: 0.3 });
  MAT.industrialRoof = std({ color: 0xc4c8c8, map: TEX.seam, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide });
  MAT.prefab = std({ color: 0xd9d2bd, map: TEX.seam, roughness: 0.8 });
  MAT.shed = std({ color: 0x8e8c83, map: TEX.seam, roughness: 0.7, metalness: 0.35, side: THREE.DoubleSide });
  MAT.lamp = std({ color: 0xe9eef0, emissive: 0xfff1c9, emissiveIntensity: 0, roughness: 0.4 });
  MAT.rubber = std({ color: 0x1d1f21, roughness: 0.9 });
  MAT.fenceMesh = std({ color: 0xffffff, map: texWeldMesh(), roughness: 0.8, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  MAT.netting = std({ color: 0xf0f0f0, roughness: 0.8, transparent: true, opacity: 0.35, depthWrite: false });
  MAT.tank = std({ color: 0xd7d9d6, roughness: 0.5, metalness: 0.2 });
  MAT.sand = std({ color: 0xcdbb94, roughness: 1 });
  MAT.court = null; MAT.pitch = null; MAT.sign = null; // created later (need sizes / fonts)
}

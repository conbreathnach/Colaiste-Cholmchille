// ---------------------------------------------------------------------------
// Materials for the plan-driven school: wall paints, floors, ceilings, glass
// ---------------------------------------------------------------------------
function texTerrazzo() {
  const R = mulberry32(211);
  const [c, x] = mkCanvas(512, 512);
  x.fillStyle = '#d9d8d3'; x.fillRect(0, 0, 512, 512);
  // terrazzo tiles 600 x 600 with chips of 4 to 12 mm (texture = 2.4 m)
  for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,88,80'},${R() * 0.05})`; x.fillRect((i % 4) * 128, (i >> 2) * 128, 128, 128); }
  speckle(x, 512, 512, 24000, ['#c9c7c1', '#ecebe6', '#b0afa9', '#9b9a94', '#e2ddd2', '#b9b3a6'], 0.8, 2.4, 0.8, R);
  x.fillStyle = 'rgba(105,105,100,0.5)';
  for (let k = 0; k < 4; k++) { x.fillRect(k * 128, 0, 1, 512); x.fillRect(0, k * 128, 512, 1); }
  return toTex(c);
}
function texVinyl(base, flecks, seed, weld = 'rgba(60,66,72,0.4)', tile = false) {
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(512, 512); // sheet 2 m wide (texture = 2 m) with 3 to 6 mm flecks and a welded seam along one edge
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 13000, flecks, 0.8, 1.6, 0.6, R);
  x.fillStyle = weld; x.fillRect(0, 0, 1.4, 512); if (tile) x.fillRect(0, 0, 512, 1.4);
  return toTex(c);
}
function texTileGrid(base, line, n, seed) {
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(512, 512); // 1.2 m, joints of 3 mm
  x.fillStyle = line; x.fillRect(0, 0, 512, 512);
  const s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    x.fillStyle = hex(base, 0.96 + R() * 0.06);
    x.fillRect(i * s + 0.7, j * s + 0.7, s - 1.4, s - 1.4);
  }
  return toTex(c);
}
function texCarpet(base, seed) {
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(512, 512);
  const s = 128; // 0.5 m carpet tiles, texture spans 2 m
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    x.fillStyle = hex(base, 0.93 + R() * 0.12); x.fillRect(i * s, j * s, s, s);
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 1; x.strokeRect(i * s + 0.5, j * s + 0.5, s - 1, s - 1);
    for (let k = 0; k < 16; k++) { x.fillStyle = 'rgba(255,255,255,0.05)'; x.fillRect(i * s, j * s + k * 8 + (i % 2) * 3, s, 2); }
  }
  speckle(x, 512, 512, 16000, ['rgba(0,0,0,0.12)', 'rgba(255,255,255,0.08)'], 1, 1.6, 1, R);
  return toTex(c);
}
function texWoodFloor(seed = 221) {
  const R = mulberry32(seed);
  const [c, x] = mkCanvas(256, 256);
  const cols = ['#b88a5b', '#c4976a', '#ad7f52', '#c99d71', '#b48557'];
  const bw = 256 / 14; // 0.143 m boards, texture 2 m
  for (let i = 0; i < 14; i++) {
    let y = -R() * 200;
    while (y < 256) {
      const l = 90 + R() * 160;
      x.fillStyle = cols[Math.floor(R() * cols.length)];
      x.fillRect(i * bw, y, bw - 1, l - 1);
      for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(80,50,25,0.12)'; x.fillRect(i * bw + R() * bw, y + R() * l, 1, 10 + R() * 30); }
      y += l;
    }
  }
  return toTex(c);
}
function texCeiling() {
  const [c, x] = mkCanvas(512, 512); // 0.6 m grid in 24 mm bars, texture spans 2.4 m
  const R = mulberry32(231);
  x.fillStyle = '#f3f3f0'; x.fillRect(0, 0, 512, 512);
  speckle(x, 512, 512, 22000, ['#e4e4e0', '#dadad5'], 0.7, 1.4, 0.6, R);
  x.fillStyle = '#cdcfd0';
  for (let k = 0; k <= 4; k++) { x.fillRect(k * 128 - 2.5, 0, 5, 512); x.fillRect(0, k * 128 - 2.5, 512, 5); }
  return toTex(c);
}
function texSlats() {
  const [c, x] = mkCanvas(256, 256); // timber acoustic slats, texture 2 m
  x.fillStyle = '#4a3726'; x.fillRect(0, 0, 256, 256);
  const R = mulberry32(241);
  for (let i = 0; i < 32; i++) { x.fillStyle = hex('#b9895a', 0.9 + R() * 0.15); x.fillRect(i * 8 + 1, 0, 5, 256); }
  return toTex(c);
}
function texSportsFloor(W, H) {
  const PX = 64;
  const [c, x] = mkCanvas(Math.round(W * PX), Math.round(H * PX));
  const R = mulberry32(251), bh = 0.0645 * PX, shade = Array.from({ length: 9 }, (_, k) => hex('#d7b27b', 0.91 + k * 0.0125)); // beech staves 65 mm wide, 0.35 to 0.85 m long
  for (let i = 0; i * bh < c.height; i++) {
    let xx = -R() * 20;
    while (xx < c.width) { const l = (0.35 + R() * 0.5) * PX; x.fillStyle = shade[Math.floor(R() * 9)]; x.fillRect(xx, i * bh, l, bh); xx += l; }
    if (i % 2) { x.fillStyle = 'rgba(70,45,20,0.16)'; x.fillRect(0, i * bh, c.width, 0.6); }
  }
  const line = (col, w) => { x.strokeStyle = col; x.lineWidth = w * PX; };
  // basketball court 24 x 13 centred (scaled to fit the hall), badminton lines, centre circle
  const cw = Math.min(24, W - 1.6), ch = Math.min(13, H - 1.6);
  const ox = (W - cw) / 2 * PX, oy = (H - ch) / 2 * PX, w = cw * PX, h = ch * PX;
  line('#2b5d9c', 0.05); x.strokeRect(ox, oy, w, h);
  x.beginPath(); x.moveTo(ox + w / 2, oy); x.lineTo(ox + w / 2, oy + h); x.stroke();
  x.beginPath(); x.arc(ox + w / 2, oy + h / 2, 1.8 * PX, 0, 7); x.stroke();
  for (const side of [0, 1]) {
    const gx = side ? ox + w : ox, dir = side ? -1 : 1;
    const cy = oy + h / 2, at = (d) => gx + dir * d * PX, seg = (d0, e0, d1, e1) => { x.beginPath(); x.moveTo(at(d0), cy + e0 * PX); x.lineTo(at(d1), cy + e1 * PX); x.stroke(); };
    const half = (d, r, a) => { x.beginPath(); if (side) x.arc(at(d), cy, r * PX, Math.PI - a, Math.PI + a); else x.arc(at(d), cy, r * PX, -a, a); x.stroke(); };
    x.fillStyle = 'rgba(58,106,160,0.82)'; x.fillRect(Math.min(at(0), at(5.8)), cy - 2.45 * PX, 5.8 * PX, 4.9 * PX);
    for (const e of [-1, 1]) {
      seg(0, e * 2.45, 5.825, e * 2.45); for (const d of [1.75, 2.6, 3.0, 3.85, 4.7]) seg(d, e * 2.45, d, e * 2.57); // key with the places for the rebound
      const a3 = ch / 2 - 0.9; seg(0, e * a3, 1.575 + Math.sqrt(6.75 ** 2 - a3 ** 2), e * a3);                          // straight ends of the three-point line
      seg(1.2, e * 1.25, 1.575, e * 1.25);
    }
    seg(5.8, -2.45, 5.8, 2.45); half(5.8, 1.8, Math.PI / 2); half(1.575, 1.25, Math.PI / 2); half(1.575, 6.75, Math.asin((ch / 2 - 0.9) / 6.75));
  }
  line('#c43c3c', 0.04); // three badminton courts across the hall, 12.6 x 6.1 m, 1.85 m between them (SDG 02-03 10.1, hall of 406 m2)
  for (const k of [-1, 0, 1]) {
    const bw = 6.1, bl = Math.min(12.6, H - 1), cx = W / 2 + k * 7.95, cy = H / 2, seg = (x0, y0, x1, y1) => { x.beginPath(); x.moveTo((cx + x0) * PX, (cy + y0) * PX); x.lineTo((cx + x1) * PX, (cy + y1) * PX); x.stroke(); };
    x.strokeRect((cx - bw / 2) * PX, (cy - bl / 2) * PX, bw * PX, bl * PX);
    for (const e of [-1, 1]) { seg(e * 2.59, -bl / 2, e * 2.59, bl / 2); seg(-bw / 2, e * 1.98, bw / 2, e * 1.98); seg(-bw / 2, e * (bl / 2 - 0.76), bw / 2, e * (bl / 2 - 0.76)); seg(0, e * 1.98, 0, e * bl / 2); }
  }
  line('#e0c33a', 0.04); // volleyball court (yellow) 18 x 9
  x.strokeRect((W / 2 - 9) * PX, (H / 2 - 4.5) * PX, 18 * PX, 9 * PX);
  for (const e of [-3, 0, 3]) { x.beginPath(); x.moveTo((W / 2 + e) * PX, (H / 2 - 4.5) * PX); x.lineTo((W / 2 + e) * PX, (H / 2 + 4.5) * PX); x.stroke(); }
  const t = toTex(c, { repeat: false });
  return t;
}

const WALL_MATS = []; // materials that get the dark section colour on back faces
function sectionShade(mat, col = '0.20, 0.21, 0.22') {
  // the backs are only drawn while the building is cut open (setCut in 80-ui.js): faces lap 2 mm over each other, and at outer corners
  // that lap showed its dark back as a hair line
  mat.shadowSide = THREE.DoubleSide;
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>\n if (!gl_FrontFacing) gl_FragColor.rgb = vec3(${col});`);
  };
  mat.customProgramCacheKey = () => 'section-' + col;
  WALL_MATS.push(mat);
  return mat;
}
const INTERIOR_MATS = [];
const PAINT_RGB = {};
// fetch the geometry builder for a finish; wall paints share one vertex-coloured material
function gbFor(P, key) { if (key.startsWith('p:') && key !== 'p:tiles') { const gb = P.g('p:paint'); gb.col = PAINT_RGB[key] || PAINT_RGB['p:white']; return gb; } return P.g(key); }
function buildSchoolMaterials() {
  TEX.terrazzo = texTerrazzo();
  TEX.vinylBlue = texVinyl('#aab5bd', ['#9aa6af', '#bcc6cc', '#8d99a2'], 261);
  TEX.vinylWarm = texVinyl('#c7c0b2', ['#b8b0a1', '#d6d0c4', '#a99f8e'], 262);
  TEX.vinylGrey = texVinyl('#8d9091', ['#7d8081', '#a3a6a7', '#6f7273'], 263);
  TEX.vinylSoft = texVinyl('#b8b4c9', ['#a8a4bb', '#c9c6d7'], 264);
  TEX.rubber = texVinyl('#3a3d40', ['#2e3134', '#4a4e52', '#6d7176'], 265, 'rgba(15,16,18,0.7)', true); // tiles of 1 m
  TEX.tiles = texTileGrid('#e9ecec', '#a9aeaf', 4, 271);
  TEX.wallTiles = texTileGrid('#f3f4f4', '#c3c8c9', 8, 272);
  TEX.carpet = texCarpet('#5f6772', 281);
  TEX.carpetWarm = texCarpet('#7b6d63', 282);
  TEX.woodFloor = texWoodFloor();
  TEX.ceiling = texCeiling();
  TEX.slats = texSlats();
  TEX.sports = texSportsFloor(25.95, 15.6);

  const std = mkMat;
  // wall paints (interior): one material, colour per face
  for (const [k, c] of Object.entries({ 'p:white': 0xf2f0ea, 'p:corridor': 0xe5e9e2, 'p:accent': 0x5f8f86, 'p:stair': 0xe6e6e1, 'p:hall': 0xe9e7e0, 'p:sen': 0xdbe6ef,
    'p:sensory': 0xd9d2ea, 'p:music': 0xefdcca, 'p:meditation': 0xdfe6d6, 'p:library': 0xe2e8ee, 'p:plant': 0xb9bbb7 })) { const col = new THREE.Color(c); PAINT_RGB[k] = [col.r, col.g, col.b]; }
  MAT['p:paint'] = sectionShade(std({ color: 0xf5f5f2, vertexColors: true }));      // smooth paint: no pattern that could be seen from across a room
  emissiveByColor(MAT['p:paint']);
  INTERIOR_MATS.push(MAT['p:paint']);
  MAT['p:tiles'] = sectionShade(std({ color: 0xffffff, map: TEX.wallTiles, roughness: 0.45 })); INTERIOR_MATS.push(MAT['p:tiles']);
  // exterior
  MAT['x:render'] = sectionShade(std({ color: 0xf4f3ee, map: TEX.render, roughness: 0.92 }));
  MAT['x:stone'] = sectionShade(std({ color: 0xffffff, map: TEX.stone, roughness: 0.95 }));
  MAT['x:sen'] = sectionShade(std({ color: 0xeee7d8, map: TEX.render, roughness: 0.93 }));
  MAT['x:metal'] = sectionShade(std({ color: 0x6e6e6f, map: TEX.seam, roughness: 0.65 }));
  MAT['x:plinth'] = sectionShade(std({ color: 0x6b6d6c, map: TEX.render, roughness: 0.95 }));
  MAT['x:reveal'] = sectionShade(std({ color: 0xe9e8e3, map: TEX.render, roughness: 0.9 }));
  MAT['x:cap'] = std({ color: 0x55585a, roughness: 0.95 });
  MAT['x:sill'] = std({ color: 0xcfd1d0, roughness: 0.6, metalness: 0.2 });
  MAT['x:cope'] = std({ color: 0xcfd1d0, roughness: 0.6, metalness: 0.2 });     // the light coping of the stair tower: like the sills, but it throws a shadow
  // floors
  const fl = (o) => { const m = std(Object.assign({ roughness: 0.75 }, o)); INTERIOR_MATS.push(m); return m; };
  MAT['f:terrazzo'] = fl({ color: 0xffffff, map: TEX.terrazzo, roughness: 0.35 });
  MAT['f:vinylBlue'] = fl({ color: 0xffffff, map: TEX.vinylBlue, roughness: 0.55 });
  MAT['f:vinylWarm'] = fl({ color: 0xffffff, map: TEX.vinylWarm, roughness: 0.55 });
  MAT['f:vinylGrey'] = fl({ color: 0xffffff, map: TEX.vinylGrey, roughness: 0.6 });
  MAT['f:vinylSoft'] = fl({ color: 0xffffff, map: TEX.vinylSoft, roughness: 0.6 });
  MAT['f:rubber'] = fl({ color: 0xffffff, map: TEX.rubber, roughness: 0.9 });
  MAT['f:tiles'] = fl({ color: 0xffffff, map: TEX.tiles, roughness: 0.5 });
  MAT['f:carpet'] = fl({ color: 0xffffff, map: TEX.carpet, roughness: 1 });
  MAT['f:carpetWarm'] = fl({ color: 0xffffff, map: TEX.carpetWarm, roughness: 1 });
  MAT['f:wood'] = fl({ color: 0xffffff, map: TEX.woodFloor, roughness: 0.5 });
  MAT['f:sports'] = fl({ color: 0xffffff, map: TEX.sports, roughness: 0.35 });
  MAT['f:concrete'] = fl({ color: 0xa9a8a3, map: TEX.render, roughness: 0.9 });
  MAT['f:slab'] = std({ color: 0x9c9b96, roughness: 0.95 });
  // ceilings and lights
  MAT['c:tile'] = fl({ color: 0xffffff, map: TEX.ceiling, roughness: 0.95, side: THREE.DoubleSide });
  MAT['c:plaster'] = fl({ color: 0xe9e9e4, roughness: 0.95, side: THREE.DoubleSide });
  MAT['c:slats'] = fl({ color: 0xffffff, map: TEX.slats, roughness: 0.8, side: THREE.DoubleSide });
  MAT.lightPanel = std({ color: 0xf6f7f8, emissive: 0xfff6e8, emissiveIntensity: 0.55, roughness: 0.4 }); MAT.lightPanel.userData.exportGlow = 0.55;
  // windows, doors, stairs
  MAT.winGlass = std({ color: 0x9fb6bd, roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 });
  MAT.winGlass.userData.isWinGlass = true;
  MAT.doorLeaf = emissiveByColor(std({ color: 0xffffff, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0 }));
  MAT.doorGlass = std({ color: 0xb9cad0, roughness: 0.05, metalness: 0.5, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  MAT.tread = std({ color: 0x8f9396, map: TEX.terrazzo, roughness: 0.6 });
  MAT.nosing = std({ color: 0x2c2f31, roughness: 0.6 });
  MAT.rail = std({ color: 0xb7bcc0, roughness: 0.35, metalness: 0.7 });
  MAT.yellowRail = std({ color: 0xe0b52a, roughness: 0.55, metalness: 0.3 });
  MAT.railGlass = std({ color: 0xc9dbe0, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  MAT.bronze = std({ color: 0x7a5b3e, map: TEX.seam, roughness: 0.45, metalness: 0.6 });
  MAT.skirting = std({ color: 0x4f545a, roughness: 0.5 }); // coved vinyl skirting
  INTERIOR_MATS.push(MAT.tread, MAT.skirting);
  Object.assign(UVS, {
    'p:paint': 1.5, 'p:tiles': 1.2, 'x:render': 1, 'x:stone': 2, 'x:sen': 1, 'x:metal': 2, 'x:plinth': 1, 'x:reveal': 1,
    'f:terrazzo': 2.4, 'f:vinylBlue': 2, 'f:vinylWarm': 2, 'f:vinylGrey': 2, 'f:vinylSoft': 2, 'f:rubber': 1, 'f:tiles': 1.2, 'f:carpet': 2,
    'f:carpetWarm': 2, 'f:wood': 2, 'f:concrete': 1.5, 'c:tile': 2.4, 'c:plaster': 1.5, 'c:slats': 1.6, tread: 2.4, bronze: 2,
  });
  retainedMaterials();
  // the inner walls and the undersides of the floors do cast: the sun of an upper window must not reach the corridor below
  for (const k of [
    'x:cap', 'x:sill', 'nosing', 'skirting', 'rail', 'railGlass', 'winGlass', 'doorGlass', 'lightPanel', 'c:tile', 'c:plaster', 'c:slats']) NO_CAST.add(k);
}
// room type -> wall paint, floor and ceiling
const ROOM_FINISH = {
  classroom: ['p:white', 'f:vinylBlue', 'c:tile'], lab: ['p:white', 'f:vinylGrey', 'c:tile'], prep: ['p:white', 'f:vinylGrey', 'c:tile'],
  art: ['p:white', 'f:vinylWarm', 'c:tile'], textiles: ['p:white', 'f:vinylWarm', 'c:tile'], homeec: ['p:white', 'f:vinylWarm', 'c:tile'],
  graphics: ['p:white', 'f:vinylBlue', 'c:tile'], workshop: ['p:white', 'f:vinylGrey', 'c:tile'], music: ['p:music', 'f:wood', 'c:slats'],
  library: ['p:library', 'f:carpet', 'c:slats'], meditation: ['p:meditation', 'f:carpetWarm', 'c:slats'], media: ['p:white', 'f:carpet', 'c:tile'],
  office: ['p:white', 'f:carpet', 'c:tile'], staff: ['p:white', 'f:wood', 'c:tile'], sen: ['p:sen', 'f:vinylSoft', 'c:tile'],
  sensory: ['p:sensory', 'f:vinylSoft', 'c:plaster'], fitness: ['p:white', 'f:rubber', 'c:tile'], kitchen: ['p:tiles', 'f:tiles', 'c:plaster'],
  wc: ['p:tiles', 'f:tiles', 'c:plaster'], changing: ['p:tiles', 'f:tiles', 'c:plaster'], store: ['p:white', 'f:vinylGrey', 'c:plaster'],
  plant: ['p:plant', 'f:concrete', 'c:plaster'], corridor: ['p:corridor', 'f:terrazzo', 'c:tile'], lobby: ['p:white', 'f:terrazzo', 'c:slats'],
  atrium: ['p:white', 'f:terrazzo', 'c:slats'], porch: ['x:render', 'f:terrazzo', 'c:plaster'], ramp: ['p:corridor', 'f:terrazzo', 'c:tile'],
  stair: ['p:stair', 'f:terrazzo', 'c:plaster'], lift: ['p:white', 'f:vinylGrey', 'c:plaster'], hall: ['p:hall', 'f:sports', 'c:slats'],
  void: ['p:white', 'f:terrazzo', 'c:slats'], threshold: ['p:white', 'f:terrazzo', 'c:plaster'],
};
const finishOf = (type) => ROOM_FINISH[type] || ROOM_FINISH.classroom;

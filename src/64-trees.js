// ---------------------------------------------------------------------------
// Trees and shrubs of the school grounds: trunk, limbs and sprays of leaves
// ---------------------------------------------------------------------------
// Every tree is grown from the habit of its species with a seed of its own. Trees, grasses, wild flowers and the loose twigs of the
// clipped hedges share one picture and end up in one mesh, so all planting costs one draw call, and one more for its shadow.
const FOL = { S: 256, C: 4, R: 4, cell: { broad: 0, shrub: 1, birch: 2, rowan: 3, pine: 4, alder: 5, willow: 6, bark: 7, grass: 8, meadow: 9, buttercup: 10, knapweed: 11, daisy: 12, poppy: 13, clover: 14, meadowsweet: 15 }, time: { value: 0 } };
const TUFTS = [], HEDGE_TOPS = []; // [x, y, z, height, kind, tint]; [ax, az, bx, bz, foot, height, thickness]
// stem: height of the clear stem; c: middle of the crown; rx, ry: its half-axes; b boughs with n sprays of `size` metres; hang: sprays hang upright
const HABIT = {
  broad:  { stem: 1.8, c: 4.15, rx: 2.0, ry: 1.9, b: 11, n: 7, size: 1.25, w: 0.105, tint: ['#ffffff', '#eef6e0', '#f3f0d8', '#e2efdc'] },
  birch:  { stem: 1.7, c: 4.7, rx: 1.2, ry: 2.35, b: 13, n: 7, size: 1.02, w: 0.07, hang: 1, white: 1, tint: ['#ffffff', '#f4f6dc', '#eaf3da'] },
  rowan:  { stem: 1.5, c: 3.55, rx: 1.45, ry: 1.6, b: 9, n: 7, size: 1.05, w: 0.075, tint: ['#ffffff', '#edf5e2', '#f6efdc'] },
  pine:   { stem: 4.6, c: 7.2, rx: 1.9, ry: 1.35, b: 9, n: 7, size: 1.2, w: 0.14, tint: ['#ffffff', '#e4eee6'] },
  alder:  { stem: 1.3, c: 4.5, rx: 1.4, ry: 2.7, b: 12, n: 6, size: 1.1, w: 0.085, cone: 1, tint: ['#ffffff', '#e8f0de', '#f0efdf'] },
  willow: { stem: 0.35, c: 1.75, rx: 1.15, ry: 1.35, b: 7, n: 6, size: 0.95, w: 0.05, hang: 1, tint: ['#ffffff', '#eef2e4'] },
  shrub:  { stem: 0, c: 0.72, rx: 0.98, ry: 0.82, b: 5, n: 4, size: 0.85, w: 0, tint: ['#ffffff', '#f2f0d6', '#e6efda', '#f6f3e6'] },
};
function foliagePicture() {
  const { S, C, R: rows } = FOL, [cv, c] = mkCanvas(S * C, S * rows), R = mulberry32(4711), g = (a, b) => a + (b - a) * R();
  const leaf = (x, y, l, w, a, col, rib) => { // one leaf from its stalk outwards
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * 0.28, -w, l * 0.72, -w * 0.8, l, 0); c.bezierCurveTo(l * 0.72, w * 0.8, l * 0.28, w, 0, 0); c.fill();
    if (rib) { c.strokeStyle = rib; c.lineWidth = 0.9; c.beginPath(); c.moveTo(1, 0); c.lineTo(l * 0.88, 0); c.stroke(); } c.restore();
  };
  const twig = (x0, y0, x1, y1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + g(-8, 8), (y0 + y1) / 2 + g(-8, 8), x1, y1); c.stroke(); };
  // a round spray: dark leaves at the back, light ones in front, pointing away from the middle
  const spray = (k, n, layers, draw, wood = '#5a4a38') => {
    const cx = (k % C) * S + S / 2, cy = Math.floor(k / C) * S + S / 2, reach = S * 0.36;
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + g(-0.2, 0.2); twig(cx, cy, cx + Math.cos(a) * reach, cy + Math.sin(a) * reach, 2.2, wood); }
    layers.forEach((cols, q) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, r = reach * Math.sqrt(R()) * (0.78 + 0.3 * Math.sin(a * 3 + k * 1.7 + q)), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; draw(x, y, a + g(-0.9, 0.9), cols[Math.floor(R() * cols.length)]); } });
  };
  spray(0, 62, [['#39592a', '#33522a'], ['#4f7a35', '#577f38'], ['#6d9a47', '#7aa550', '#658f42']], (x, y, a, col) => leaf(x, y, g(22, 31), g(7, 10), a, col, 'rgba(210,225,160,0.35)'));
  spray(1, 120, [['#3d5629', '#445e2e'], ['#587639', '#617f3e'], ['#7d9a50', '#8ba65a']], (x, y, a, col) => leaf(x, y, g(13, 19), g(4.5, 6.5), a, col), '#4c4030');
  { // birch: small leaves on thin twigs that hang down
    const k = 2, cx = (k % C) * S + S / 2, y0 = Math.floor(k / C) * S;
    for (let i = 0; i < 17; i++) {
      const x0 = cx + g(-78, 78), top = y0 + g(16, 70), len = g(110, 170) * (1 - Math.abs(x0 - cx) / 190), bend = g(-14, 14); twig(cx + (x0 - cx) * 0.5, y0 + 20 + g(0, 26), x0, top + 8, 1.6, '#6b5a48'); twig(x0, top, x0 + bend, top + len, 1.1, '#6b5a48');
      for (let j = 0; j < len / 7; j++) { const t = (j * 7) / len, x = x0 + bend * t * t, y = top + len * t; leaf(x, y, g(13, 18), g(5, 6.5), Math.PI / 2 + (j % 2 ? 0.9 : -0.9) + g(-0.4, 0.4), R() < 0.33 ? '#6f8f43' : R() < 0.5 ? '#8fb159' : '#a3c268'); }
    }
  }
  spray(3, 13, [['#35582c', '#3c6231'], ['#4c7a3c', '#558443'], ['#6a994e', '#72a254']], (x, y, a, col) => { // rowan: feathered leaves
    for (let j = 1; j < 7; j++) for (const s of [-1, 1]) leaf(x + Math.cos(a) * j * 8.5, y + Math.sin(a) * j * 8.5, 17 - Math.abs(j - 3.5) * 1.6, 3.8, a + s * 1.05, col); leaf(x + Math.cos(a) * 58, y + Math.sin(a) * 58, 13, 3.6, a, col);
  });
  for (let i = 0; i < 5; i++) { const a = i * 1.31 + 0.4, x = 3 * S + S / 2 + Math.cos(a) * 58, y = S / 2 + Math.sin(a) * 58; for (let j = 0; j < 15; j++) { c.fillStyle = R() < 0.5 ? '#c43a1c' : '#d9552a'; c.beginPath(); c.arc(x + g(-11, 11), y + g(-9, 9), 3.1, 0, 7); c.fill(); } } // its berries
  spray(4, 15, [['#27402a', '#2d4830'], ['#3a5a38', '#416240'], ['#5a7d4c', '#668955']], (x, y, a, col) => { c.strokeStyle = col; c.lineWidth = 1.7; for (let j = 0; j < 30; j++) { const q = a + g(-1.9, 1.9), l = g(17, 27); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); c.stroke(); } }, '#7a5238');
  spray(5, 60, [['#2f4f29', '#34562d'], ['#436e38', '#4b773d'], ['#5e8c49', '#699650']], (x, y, a, col) => leaf(x, y, g(19, 25), g(9, 11.5), a, col, 'rgba(200,220,160,0.3)'));
  spray(6, 80, [['#5a7350', '#637c57'], ['#7d976c', '#88a276'], ['#a5bb90', '#b3c79d']], (x, y, a, col) => leaf(x, y, g(28, 38), g(3, 4), a, col), '#6d6150');
  { // bark: brown on the left half of the cell, birch on the right
    const x0 = 3 * S, y0 = S, h = S / 2; c.fillStyle = '#6a5b4b'; c.fillRect(x0, y0, h, S); c.fillStyle = '#dcd9ce'; c.fillRect(x0 + h, y0, h, S);
    for (let i = 0; i < 150; i++) { c.fillStyle = ['rgba(52,42,33,0.5)', 'rgba(140,122,102,0.45)', 'rgba(84,70,56,0.5)'][i % 3]; c.fillRect(x0 + g(0, h - 5), y0 + g(-20, S), g(2, 5), g(24, 70)); }
    for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? 'rgba(70,64,58,0.65)' : 'rgba(160,155,145,0.6)'; c.fillRect(x0 + h + g(0, h - 24), y0 + g(0, S - 4), g(9, 34), g(1.5, 4.5)); }
  }
  // upright clumps, foot at the lower edge of the cell: rough grass, meadow grass in seed, and six wild flowers of the native mixes
  const blade = (k, x, h, bend, w, col) => { const X = (k % C) * S + S / 2 + x, Y = Math.floor(k / C) * S + S - 7; c.fillStyle = col; c.beginPath(); c.moveTo(X - w, Y); c.quadraticCurveTo(X + bend * 0.25 - w * 0.7, Y - h * 0.6, X + bend, Y - h); c.quadraticCurveTo(X + bend * 0.25 + w * 0.7, Y - h * 0.6, X + w, Y); c.fill(); return [X + bend, Y - h]; };
  const tuft = (k, n, h0, h1, cols, w = 3.2) => { for (let i = 0; i < n; i++) { const x = g(-52, 52), f = i / n; blade(k, x, g(h0, h1) * (1 - 0.25 * f), x * g(0.35, 1.0) + g(-22, 22), w * g(0.7, 1.15), cols[Math.min(cols.length - 1, Math.floor(f * cols.length + g(-0.4, 0.4)))] || cols[0]); } };
  const stalk = (k, x, h, bend, col = '#5f7d3c') => { const X = (k % C) * S + S / 2 + x, Y = Math.floor(k / C) * S + S - 7; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + bend * 0.2, Y - h * 0.6, X + bend, Y - h); c.stroke(); return [X + bend, Y - h]; };
  const petals = (x, y, n, r, w, col, eye, er, flat = 0.6) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, ex = Math.cos(a) * r, ey = Math.sin(a) * r * flat; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + ex * 0.3, y + ey * 0.3); c.lineTo(x + ex, y + ey); c.stroke(); } c.fillStyle = eye; c.beginPath(); c.ellipse(x, y, er, er * flat, 0, 0, 7); c.fill(); c.lineCap = 'butt'; };
  const GREENS = ['#36512a', '#456833', '#5a8140', '#6f9849', '#85ab57'];
  tuft(8, 74, 95, 205, GREENS, 3.6);
  tuft(9, 44, 80, 165, ['#5b7340', '#6f8848', '#8a9a55'], 2.8);
  for (let i = 0; i < 30; i++) { const x = g(-46, 46), q = stalk(9, x, g(150, 228), x * 0.5 + g(-26, 26), ['#a39a5e', '#b3a566', '#8f9356'][i % 3]); c.strokeStyle = ['#b89f6a', '#a4895a', '#c7b382'][i % 3]; c.lineWidth = 3.4; c.beginPath(); c.moveTo(...q); c.lineTo(q[0] + g(-5, 5), q[1] + g(20, 34)); c.stroke(); }
  const flowers = (k, n, h0, h1, low, head) => { tuft(k, 40, low * 0.6, low, GREENS, 3.4); for (let i = 0; i < n; i++) { const x = -48 + (96 * (i + 0.5)) / n + g(-7, 7), q = stalk(k, x * 0.55, g(h0, h1), x * 0.75 + g(-10, 10)); head(q[0], q[1], i); } };
  flowers(10, 11, 120, 205, 120, (x, y) => petals(x, y, 5, 9, 10, '#f3cf1e', '#d9a90f', 4));
  flowers(11, 9, 130, 215, 125, (x, y) => { petals(x, y - 6, 17, 13, 2.6, '#a045b0', '#8a3a9c', 5, 0.75); c.fillStyle = '#4b5a34'; c.beginPath(); c.ellipse(x, y + 5, 6, 7, 0, 0, 7); c.fill(); });
  flowers(12, 9, 125, 210, 115, (x, y) => petals(x, y, 13, 15, 4.6, '#fbfaf3', '#efc22c', 6, 0.7));
  flowers(13, 7, 130, 215, 110, (x, y) => { for (const [a, r] of [[-7, 12], [7, 12], [0, 13]]) { c.fillStyle = a ? '#cf2f22' : '#e0402c'; c.beginPath(); c.ellipse(x + a, y - (a ? 0 : 3), r, r * 0.72, 0, 0, 7); c.fill(); } c.fillStyle = '#2a2422'; c.beginPath(); c.ellipse(x, y - 1, 4, 3, 0, 0, 7); c.fill(); });
  { const k = 14; tuft(k, 26, 40, 95, GREENS, 2.8); for (let i = 0; i < 34; i++) { const x = g(-74, 74), q = stalk(k, x * 0.8, g(34, 82), x * 0.25, '#5d8a3e'); for (let j = 0; j < 3; j++) leaf(q[0], q[1], 14, 7, -Math.PI / 2 + (j - 1) * 1.7, ['#4e7f36', '#5c9040', '#6ea04c'][i % 3]); } for (let i = 0; i < 9; i++) { const x = -66 + i * 16.5, q = stalk(k, x * 0.8, g(92, 128), x * 0.2, '#6b9048'); for (let j = 0; j < 40; j++) { const a = g(0, 6.283), r = 10 * Math.sqrt(R()); c.fillStyle = ['#f7f5ea', '#e9e2cf', '#efd9d9'][j % 3]; c.beginPath(); c.arc(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.9, 2.3, 0, 7); c.fill(); } } }
  flowers(15, 8, 140, 215, 135, (x, y) => { for (let j = 0; j < 95; j++) { const a = g(0, 6.283), r = Math.sqrt(R()); c.fillStyle = ['#f4edd2', '#e8dfbd', '#fbf6e2'][j % 3]; c.beginPath(); c.arc(x + Math.cos(a) * r * 17, y + 8 + Math.sin(a) * r * 14, 2.1, 0, 7); c.fill(); } });
  // the clear parts take the colour of the nearest leaves' cell, so no dark fringe shows round the leaves from a distance
  const W = S * C, H = S * rows, src = c.getImageData(0, 0, W, H).data, out = new Uint8Array(src.length), mean = [];
  for (let k = 0; k < C * rows; k++) { let r = 0, v = 0, b = 0, n = 0; for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { const i = ((Math.floor(k / C) * S + y) * W + (k % C) * S + x) * 4; if (src[i + 3] > 200) { r += src[i]; v += src[i + 1]; b += src[i + 2]; n++; } } mean.push([r / n, v / n, b / n]); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4, a = src[i + 3] / 255, m = mean[Math.floor(y / S) * C + Math.floor(x / S)];
    for (let q = 0; q < 3; q++) out[o + q] = a > 0.6 ? src[i + q] : src[i + q] * a + m[q] * (1 - a); out[o + 3] = src[i + 3];
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
function foliageMaterial() {
  const m = new THREE.MeshLambertMaterial({ map: foliagePicture(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }); m.name = 'Foliage'; m.userData.pbr = { roughness: 0.9, metalness: 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uWind = FOL.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uWind;')
      .replace('#include <begin_vertex>', `vec3 transformed = position; { float p = uWind * 1.1 + position.x * 0.35 + position.z * 0.27;
transformed.xz += aSway * vec2(sin(p) + 0.5 * sin(p * 2.7 + position.y * 2.0), 0.7 * cos(p * 0.9)); transformed.y += aSway * 0.35 * sin(p * 3.1 + position.x * 3.0); }`);
    // leaves are lit alike from both sides; and they keep their fullness in the distance, where the small pictures grow thin
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <alphatest_fragment>', `{ vec2 q = vMapUv * vec2(${(FOL.S * FOL.C).toFixed(1)}, ${(FOL.S * FOL.R).toFixed(1)}), dx = dFdx(q), dy = dFdy(q); diffuseColor.a *= 1.0 + 0.3 * max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy)))); }\n#include <alphatest_fragment>`);
  };
  m.customProgramCacheKey = () => 'foliage';
  return m;
}
// one tree with its foot at the origin, turned into triangles by the four lists in `o`
function growTree(o, type, seed, few) {
  const H = HABIT[type], R = mulberry32(seed), g = (a, b) => a + (b - a) * R(), { S, C, R: rows } = FOL, inset = 6 / S;
  const uvOf = (k, u, v) => [((k % C) + inset + u * (1 - 2 * inset)) / C, 1 - (Math.floor(k / C) + inset + v * (1 - 2 * inset)) / rows];
  const lean = [g(-0.12, 0.12), g(-0.12, 0.12)], mid = [lean[0] * H.c, H.c, lean[1] * H.c];
  // a round, tapering limb through a few points
  const limb = (pts, r0, r1, sides) => {
    const base = o.p.length / 3, n = pts.length;
    pts.forEach((q, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = V3(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u), r = lerp(r0, r1, i / (n - 1));
      for (let k = 0; k <= sides; k++) { const t = (k / sides) * 6.28319, x = Math.cos(t), y = Math.sin(t), nx = u.x * x + v.x * y, ny = u.y * x + v.y * y, nz = u.z * x + v.z * y; o.p.push(q[0] + nx * r, q[1] + ny * r, q[2] + nz * r); o.n.push(nx, ny, nz); o.u.push(...uvOf(7, (H.white ? 0.54 : 0.04) + 0.42 * (k / sides), i / (n - 1))); const s = q[1] > H.stem ? 0.72 : 1; o.c.push(s, s, s); o.s.push(0); }
    });
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = base + i * (sides + 1) + k, b = a + sides + 1; o.i.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  const col = new THREE.Color(H.tint[Math.floor(R() * H.tint.length)]);
  if (H.w) {
    const top = H.c + H.ry * 0.55, at = (t) => [mid[0] * t * (t * H.c > 0 ? 1 : 0) + Math.sin(t * 5 + seed) * 0.05 * t, t * top, mid[2] * t + Math.cos(t * 4 + seed) * 0.05 * t];
    limb([[0, -0.15, 0], [at(0.03)[0], 0.12, at(0.03)[2]], at(0.3), at(0.62), at(1)], H.w * 1.25, H.w * 0.3, 7);
  }
  const boughs = few ? Math.ceil(H.b * 0.75) : H.b, a0 = g(0, 6.283);
  for (let i = 0; i < boughs; i++) {
    const f = (i + 0.5) / boughs, h = 2 * f - 1, a = a0 + i * 2.39996 + g(-0.25, 0.25), wide = (H.cone ? 1.05 - 0.75 * f : Math.sqrt(Math.max(0.12, 1 - h * h * 0.85))) * g(0.6, 0.78);
    const c = [mid[0] + Math.cos(a) * H.rx * wide, H.c + h * H.ry * 0.74, mid[2] + Math.sin(a) * H.rx * wide], reach = Math.min(H.rx * (H.cone ? 0.42 : 0.44), H.size * 0.46); // no spray farther from its bough than it is wide: it would hang in the air
    if (H.w) { const y = lerp(H.stem, H.c + H.ry * 0.3, f * 0.85), s = [mid[0] * (y / H.c), y, mid[2] * (y / H.c)]; limb([s, [lerp(s[0], c[0], 0.55), lerp(s[1], c[1], 0.38) + 0.05, lerp(s[2], c[2], 0.55)], c], H.w * 0.42, H.w * 0.1, 4); }
    for (let j = 0; j < H.n; j++) {
      const q = g(0, 6.283), z = g(-0.75, 1), w = Math.sqrt(1 - z * z), d = [Math.cos(q) * w, z, Math.sin(q) * w], P = [c[0] + d[0] * reach, c[1] + d[1] * reach * 0.8, c[2] + d[2] * reach];
      const out = V3((P[0] - mid[0]) / H.rx, (P[1] - H.c) / H.ry, (P[2] - mid[2]) / H.rx), far = Math.min(1, out.length()), face = out.clone().multiplyScalar(0.9).add(V3(g(-0.6, 0.6), g(-0.35, 0.6), g(-0.6, 0.6))).normalize();
      if (H.hang) { face.y *= 0.25; face.normalize(); }
      const right = V3(0, 1, 0).cross(face).normalize(), up = face.clone().cross(right), roll = H.hang ? g(-0.18, 0.18) : g(0, 6.283), cr = Math.cos(roll), sr = Math.sin(roll), e = H.size * (few ? 1.16 : 1) * g(0.82, 1.18) * 0.5;
      const shade = (0.5 + 0.5 * far) * (0.86 + 0.16 * h) * g(0.9, 1.08), base = o.p.length / 3, k = FOL.cell[type];
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const X = (x * cr - y * sr) * e, Y = (x * sr + y * cr) * e, vx = P[0] + right.x * X + up.x * Y, vy = Math.max(0.02, P[1] + right.y * X + up.y * Y), vz = P[2] + right.z * X + up.z * Y;
        const N = V3((vx - mid[0]) / H.rx, (vy - H.c) / H.ry + 0.42, (vz - mid[2]) / H.rx).normalize();
        o.p.push(vx, vy, vz); o.n.push(N.x, N.y, N.z); o.u.push(...uvOf(k, (x + 1) / 2, (1 - y) / 2)); o.c.push(col.r * shade, col.g * shade, col.b * shade); o.s.push(0.02 + 0.035 * far);
      }
      o.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }
}
// all trees of one list in one mesh; a dozen grown shapes per species, turned and sized differently each time
function plantMesh(list, name, tufts = [], hedges = []) {
  if (!list.length && !tufts.length) return null;
  const shapes = {}, nth = {}, P = [], N = [], U = [], CO = [], SW = [], I = [];
  for (const t of list) {
    const i = nth[t.type] = (nth[t.type] ?? -1) + 1, v = i % 6, key = t.type + v;
    if (!shapes[key]) { const o = { p: [], n: [], u: [], c: [], s: [], i: [] }; growTree(o, t.type, 101 + v * 17 + FOL.cell[t.type] * 1000, LOW_POWER); shapes[key] = o; }
    const o = shapes[key], s = t.s * (0.85 + ((i * 37) % 30) / 100), sy = s * (0.94 + ((i * 13) % 14) / 100), c = Math.cos(t.r), k = Math.sin(t.r), base = P.length / 3;
    for (let q = 0; q < o.p.length; q += 3) { const x = o.p[q] * s, z = o.p[q + 2] * s, nx = o.n[q], nz = o.n[q + 2]; P.push(t.x + x * c + z * k, t.y - 0.04 + o.p[q + 1] * sy, t.z + z * c - x * k); N.push(nx * c + nz * k, o.n[q + 1], nz * c - nx * k); CO.push(o.c[q], o.c[q + 1], o.c[q + 2]); }
    for (const q of o.u) U.push(q); for (const q of o.s) SW.push(q * s); for (const q of o.i) I.push(base + q);
  }
  const { S, C, R: rows } = FOL, card = (k, pts, n, col, shade, sway) => { // a picture of cell k on four points: foot left, foot right, top right, top left
    const base = P.length / 3, m = 3 / S, u0 = ((k % C) + m) / C, u1 = ((k % C) + 1 - m) / C, v0 = 1 - (Math.floor(k / C) + 1 - m) / rows, v1 = 1 - (Math.floor(k / C) + m) / rows;
    pts.forEach((q, i) => { P.push(...q); N.push(...n); U.push(i === 0 || i === 3 ? u0 : u1, i < 2 ? v0 : v1); const s = i < 2 ? shade : 1; CO.push(col.r * s, col.g * s, col.b * s); SW.push(i < 2 ? 0 : sway); }); I.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  tufts.forEach(([x, y, z, h, kind, tint], i) => { // three pictures crossed over one foot, each leaning a little outwards
    const col = new THREE.Color(tint), a0 = (i * 2.39996) % 6.283, w = h * 0.52, few = LOW_POWER ? 2 : 3;
    for (let j = 0; j < few; j++) { const a = a0 + (j * Math.PI) / few, c = Math.cos(a) * w, s = Math.sin(a) * w, e = h * 0.1, lx = -Math.sin(a) * e, lz = Math.cos(a) * e; card(FOL.cell[kind], [[x - c, y - 0.02, z - s], [x + c, y - 0.02, z + s], [x + c + lx, y + h, z + s + lz], [x - c + lx, y + h, z - s + lz]], [lx, 1, lz], col, 0.62, h * 0.05); }
  });
  hedges.forEach(([ax, az, bx, bz, y, h, t], k) => { // twigs that stand out of a clipped hedge, so its edges are not cut from a box
    const R = mulberry32(900 + k), l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, col = new THREE.Color(), step = LOW_POWER ? 0.36 : 0.22;
    for (let d = 0.1; d < l - 0.1; d += step) for (const [side, up] of [[-1, 0.97], [1, 0.97], [0, 1.0], [-1, 0.45 + R() * 0.4], [1, 0.45 + R() * 0.4]]) {
      const q = d + R() * step, px = ax + ux * q - uz * side * t * 0.49, pz = az + uz * q + ux * side * t * 0.49, py = (y.call ? y(ax + ux * q, az + uz * q) : y) + h * up + (R() - 0.5) * 0.05, e = 0.1 + R() * 0.07, n = V3(-uz * side + (R() - 0.5) * 0.9, up > 0.9 ? 1 : 0.35, ux * side + (R() - 0.5) * 0.9).normalize(), r = V3(ux + (R() - 0.5) * 0.7, (R() - 0.5) * 0.5, uz + (R() - 0.5) * 0.7).normalize(), v = n.clone().cross(r).normalize(), g0 = 0.72 + R() * 0.34;
      col.setRGB(g0 * 0.92, g0, g0 * 0.8); const at = (a, b) => [px + (r.x * a + v.x * b) * e, py + (r.y * a + v.y * b) * e, pz + (r.z * a + v.z * b) * e];
      card(FOL.cell.shrub, [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], [n.x, n.y, n.z], col, 1, 0.006);
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(CO, (q) => Math.min(255, q * 255)), 3, true)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(SW, 1)); g.setIndex(I);
  const m = new THREE.Mesh(g, MAT.foliage || (MAT.foliage = foliageMaterial())); m.name = name; m.castShadow = true; m.receiveShadow = true;
  return m;
}
if (!REDUCED_MOTION) HOOK.frame.push((dt, t) => { FOL.time.value = t; });

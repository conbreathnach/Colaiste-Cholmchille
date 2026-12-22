// ---------------------------------------------------------------------------
// Tools for the surroundings: one material for everything hard, a fast mesh builder, tiles that follow the viewer
// ---------------------------------------------------------------------------
// MAT.near draws roads, houses, walls, hedges and trees of the surroundings in one draw call per tile. Every vertex carries
//   aC  the average colour of the surface (sRGB); the texture only varies it, its own mean is divided out
//   aX  texture layer (NL), depth bias (lifts coplanar layers over each other), night glow of a window, spare
const NL = { plain: 0, render: 1, slate: 2, tile: 3, seam: 4, dry: 5, stone: 6, asphalt: 7, gravel: 8, grass: 9, conc: 10, win: 11, door: 12, leaf: 13, wood: 14, r336: 15, sign: 16, sign2: 17, road: 18, lane: 19, track: 20 }, NLN = 21;
const NEARMAT = { u: { uArr: { value: null }, uGain: { value: Array.from({ length: NLN }, () => new THREE.Vector3(1, 1, 1)) }, uLit: { value: 0 }, uSkyC: { value: new THREE.Color('#b9cbd6') } }, S: IS_TOUCH ? 256 : 512, ready: false };
function nearMaterial() {
  const u = NEARMAT.u, t = new THREE.DataArrayTexture(new Uint8Array(4 * NLN).fill(200), 1, 1, NLN); t.needsUpdate = true; u.uArr.value = t;
  const m = MAT.near = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aC, aX; uniform vec3 uGain[ ${NLN} ]; varying vec3 vTint, vUvL, vLp, vLn; varying float vGlow;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vTint = pow( aC.rgb, vec3( 2.2 ) ) * uGain[ int( aX.x + 0.5 ) ]; vUvL = vec3( uv, aX.x ); vGlow = aX.z / 255.0; vLp = position / 1.5; vLn = normal;`).replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z -= aX.y * 1.0e-6 * gl_Position.w;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray uArr; uniform float uLit; uniform vec3 uSkyC; varying vec3 vTint, vUvL, vLp, vLn; varying float vGlow;').replace('#include <map_fragment>', `
      vec3 an = abs( vLn ), px = dFdx( vLp ), py = dFdy( vLp ); vec2 qx = dFdx( vUvL.xy ), qy = dFdy( vUvL.xy ), quv = vUvL.xy;
      if ( abs( vUvL.z - ${NL.leaf}.0 ) < 0.5 ) { if ( an.y > an.x && an.y > an.z ) { quv = vLp.xz; qx = px.xz; qy = py.xz; } else if ( an.x > an.z ) { quv = vLp.zy; qx = px.zy; qy = py.zy; } else { quv = vLp.xy; qx = px.xy; qy = py.xy; } } // leaves: laid on along the axis they face
      vec4 tx = textureGrad( uArr, vec3( quv, floor( vUvL.z + 0.5 ) ), qx, qy );
      diffuseColor.rgb = vTint * tx.rgb;
      float pane = vUvL.z > 10.5 && vUvL.z < 12.5 ? 1.0 - tx.a : 0.0;
      if ( pane > 0.0 ) { // glass: dark inside by day with some sky on it, warm light in some rooms after dusk
        float fr = 0.25 + 0.6 * pow( 1.0 - abs( dot( normalize( vViewPosition ), normalize( vNormal ) ) ), 3.0 );
        diffuseColor.rgb = mix( diffuseColor.rgb, uSkyC * fr, pane );
      }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += pane * uLit * vGlow * vec3( 1.0, 0.72, 0.38 );');
  };
  m.customProgramCacheKey = () => 'near';
}
// the texture layers, drawn after the first frame
function* nearTextures() {
  const S = NEARMAT.S, n = NLN, data = new Uint8Array(S * S * 4 * n), c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true }), R = mulberry32(404), k = S / 512, lin = (v) => Math.pow(v / 255, 2.2);
  const put = (layer, draw, glass) => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.save(); x.scale(k, k); draw(x); x.restore();
    const d = x.getImageData(0, 0, S, S).data; let r = 0, g = 0, b = 0, m = 0;
    for (let i = 0; i < d.length; i += 148) { r += lin(d[i]); g += lin(d[i + 1]); b += lin(d[i + 2]); m++; }
    if (glass) for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 40 && d[i] < 90) d[i + 3] = 0; // panes are drawn in a clear blue
    data.set(d, layer * S * S * 4);
    NEARMAT.u.uGain.value[layer].set(...(layer === 0 || glass || layer >= NL.r336 ? [1, 1, 1] : [m / r, m / g, m / b]));
  };
  const img = (t) => (g) => g.drawImage(t.image, 0, 0, 512, 512), wrap = (px, py, r, f) => { for (const ox of px < r ? [0, 512] : px > 512 - r ? [0, -512] : [0]) for (const oy of py < r ? [0, 512] : py > 512 - r ? [0, -512] : [0]) f(px + ox, py + oy); };
  put(NL.plain, () => {}); put(NL.render, img(TEX.render)); put(NL.slate, img(TEX.slate)); yield;
  put(NL.tile, img(TEX.tile)); put(NL.seam, img(TEX.seam)); put(NL.stone, img(TEX.stone)); yield;
  // dry-stone wall: flat and blocky granite laid without mortar, small stones wedged between the big ones, 2 m x 2 m
  put(NL.dry, (g) => {
    g.fillStyle = '#55534b'; g.fillRect(0, 0, 512, 512);
    const TONE = [[150, 148, 141], [134, 132, 126], [163, 159, 149], [121, 120, 115], [146, 140, 131], [156, 148, 137], [131, 134, 131]];
    const stone = (px, py, w, h, tilt) => {
      const c = TONE[Math.floor(R() * TONE.length)], k = 0.92 + R() * 0.16, col = (q) => `rgb(${c.map((v) => Math.round(v * k * q))})`, j = () => 1 - R() * 0.2, P = [[-w * j(), -h * 0.75], [-w * 0.72, -h * j()], [w * 0.7, -h * j()], [w * j(), -h * 0.7], [w * j(), h * 0.66], [w * 0.74, h * j()], [-w * 0.7, h * j()], [-w * j(), h * 0.7]].map(([a, b]) => [a - b * tilt, b + a * tilt]);
      const spots = Array.from({ length: 4 }, () => [(R() - 0.5) * w * 1.5, (R() - 0.5) * h * 1.5, 1.5 + R() * 5, R() < 0.5 ? 'rgba(206,206,194,0.4)' : R() < 0.4 ? 'rgba(168,152,84,0.32)' : 'rgba(78,78,70,0.3)']);
      wrap(px, py, Math.max(w, h) + 6, (cx, cy) => { g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(cx + a, cy + b) : g.moveTo(cx + a, cy + b))); g.closePath(); const q = g.createLinearGradient(0, cy - h, 0, cy + h); q.addColorStop(0, col(1.12)); q.addColorStop(0.35, col(1)); q.addColorStop(1, col(0.78)); g.fillStyle = q; g.fill(); g.save(); g.clip(); for (const [a, b, r, s] of spots) { g.fillStyle = s; g.beginPath(); g.ellipse(cx + a, cy + b, r * 1.4, r, 0, 0, 7); g.fill(); } g.restore(); });
    };
    const rows = [44, 34, 52, 30, 46, 38, 56, 32, 42, 50, 36, 52]; let y = 0; // 512 in all
    for (const h of rows) { let q = -R() * 50; while (q < 512) { const w = 34 + R() * R() * 96; if (w < 70 && R() < 0.4) { stone(q + w / 2, y + h * 0.27, w / 2 - 1.2, h * 0.25, (R() - 0.5) * 0.08); stone(q + w / 2, y + h * 0.77, w / 2 - 1.2, h * 0.24, (R() - 0.5) * 0.08); } else stone(q + w / 2, y + h / 2, w / 2 - 1, h / 2 - 0.5, (R() - 0.5) * 0.07); q += w; } y += h; }
  }); yield;
  put(NL.asphalt, img(TEX.asphalt)); put(NL.gravel, img(TEX.gravel)); put(NL.grass, img(TEX.grass)); yield;
  put(NL.conc, img(TEX.brushed)); put(NL.leaf, img(TEX.hedge)); put(NL.wood, img(TEX.timber)); yield;
  // four windows in one layer: casement pair, sash, wide window, glazed door; panes in blue become glass
  const G = '#2f4a78', pane = (g, a, b, w, h) => { g.fillStyle = G; g.fillRect(a, b, w, h); };
  put(NL.win, (g) => {
    g.fillStyle = '#f1f1ec'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#c3c5c2'; g.lineWidth = 3;
    pane(g, 18, 18, 100, 156); pane(g, 18, 186, 100, 52); pane(g, 138, 18, 100, 156); pane(g, 138, 186, 100, 52); g.strokeRect(8, 8, 240, 240); // casements (v from the bottom: flipped below)
    pane(g, 274, 18, 98, 104); pane(g, 384, 18, 98 + 10, 104); pane(g, 274, 134, 98, 104); pane(g, 384, 134, 108, 104); g.strokeRect(264, 8, 240, 240);
    pane(g, 16, 272, 64, 224); pane(g, 92, 272, 72, 224); pane(g, 176, 272, 64, 224); g.strokeRect(8, 264, 240, 240);
    pane(g, 276, 274, 100, 214); pane(g, 392, 274, 100, 214); g.strokeRect(264, 264, 240, 240);
  }, true);
  // four doors: panelled, half glazed, garage door, sheeted barn door
  put(NL.door, (g) => {
    g.fillStyle = '#e9e9e6'; g.fillRect(0, 0, 512, 512);
    const box = (a, b, w, h) => { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 4; g.strokeRect(a, b, w, h); g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 2; g.strokeRect(a + 4, b + 4, w - 8, h - 8); };
    for (const [a, b, w, h] of [[34, 30, 80, 88], [142, 30, 80, 88], [34, 138, 80, 88], [142, 138, 80, 88]]) box(a, b, w, h); g.fillStyle = '#caa94a'; g.fillRect(228, 124, 12, 20);
    pane(g, 296, 26, 176, 104); box(296, 150, 176, 84); g.fillStyle = '#caa94a'; g.fillRect(484, 134, 12, 20);
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 260 + i * 31, 256, 4); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, 264 + i * 31, 256, 3); }
    for (let i = 0; i < 13; i++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(260 + i * 20, 256, 5, 256); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(266 + i * 20, 256, 4, 256); }
  }, true); yield;
  // the R336 in cross-section (down the picture: 7.6 m) and 9 m long (across): edge lines at 0.4 m, a 3 m dash every 9 m
  put(NL.r336, (g) => {
    g.drawImage(TEX.asphalt.image, 0, 0, 512, 512); g.globalAlpha = 0.5; g.drawImage(TEX.asphalt.image, 256, 0, 256, 512, 0, 0, 512, 512); g.globalAlpha = 1;
    const px = 512 / 7.6, line = (z, w, a, b, col) => { g.fillStyle = col; g.fillRect(a, (z - w / 2) * px, b - a, w * px); };
    line(0.4, 0.12, 0, 512, '#e0ba40'); line(7.2, 0.12, 0, 512, '#e0ba40'); line(3.8, 0.12, 0, 512 / 3, '#ecece6');
    for (const z of [1.3, 2.7, 4.9, 6.3]) { const q = g.createLinearGradient(0, (z - 0.4) * px, 0, (z + 0.4) * px); q.addColorStop(0, 'rgba(110,112,114,0)'); q.addColorStop(0.5, 'rgba(110,112,114,0.16)'); q.addColorStop(1, 'rgba(110,112,114,0)'); g.fillStyle = q; g.fillRect(0, (z - 0.4) * px, 512, 0.8 * px); } // wheel tracks
  }); yield;
  // side roads in cross-section, 6 m long: worn wheel tracks and ragged edges; a lane with grass down the middle; a gravel track
  const strip = (base, wear, mid, rag, pale) => (g) => {
    g.drawImage(base.image, 0, 0, 512, 512); g.fillStyle = pale; g.fillRect(0, 0, 512, 512);
    for (const t of wear) { const q = g.createLinearGradient(0, (t - 0.09) * 512, 0, (t + 0.09) * 512); q.addColorStop(0, 'rgba(150,150,146,0)'); q.addColorStop(0.5, 'rgba(150,150,146,0.3)'); q.addColorStop(1, 'rgba(150,150,146,0)'); g.fillStyle = q; g.fillRect(0, (t - 0.09) * 512, 512, 0.18 * 512); }
    const tuft = (n, at, sp, r0, r1) => { for (let i = 0; i < n; i++) { const px = R() * 512, py = (at + (R() + R() - 1) * sp) * 512, r = r0 + R() * r1, v = R(); g.fillStyle = `rgba(${84 + v * 34},${104 + v * 30},${58 + v * 22},0.9)`; for (const ox of [0, px < r * 2 ? 512 : px > 512 - r * 2 ? -512 : 0]) { g.beginPath(); g.ellipse(px + ox, py, r * 1.7, r, 0, 0, 7); g.fill(); } } };
    if (mid) { tuft(620, 0.5, mid, 3, 9); }
    for (const e of [0, 1]) tuft(420, e, rag, 4, 11);
  };
  put(NL.road, strip(TEX.asphalt, [0.17, 0.4, 0.6, 0.83], 0, 0.045, 'rgba(158,158,150,0.62)')); put(NL.lane, strip(TEX.asphalt, [0.24, 0.76], 0.085, 0.07, 'rgba(160,160,151,0.62)')); put(NL.track, strip(TEX.gravel, [0.24, 0.76], 0.14, 0.11, 'rgba(150,142,126,0.25)')); yield;
  // name plates of the roads, Irish as on the map: 2 x 12 to a layer
  NEARMAT.names = new Map(); const names = [...new Set(ROADS.chains.map((q) => q.name).filter(Boolean))].slice(0, 48);
  for (const l of [0, 1]) put(NL.sign + l, (g) => {
    g.fillStyle = '#f7f7f3'; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
    names.slice(l * 24, l * 24 + 24).forEach((t, i) => { const a = (i % 2) * 256, b = Math.floor(i / 2) * 42.6; g.strokeStyle = '#1f2a24'; g.lineWidth = 2; g.strokeRect(a + 4, b + 4, 248, 35); g.fillStyle = '#17201b'; g.font = '600 22px "IBM Plex Sans", Arial, sans-serif'; g.fillText(t, a + 128, b + 23, 236); NEARMAT.names.set(t, [NL.sign + l, a / 512, b / 512, 0.5, 42.6 / 512]); });
  });
  const t = new THREE.DataArrayTexture(data, S, S, n);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(MAX_ANISO, IS_TOUCH ? 2 : 8); t.needsUpdate = true;
  t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; // the pixels are on the graphics card now
  NEARMAT.u.uArr.value.dispose(); NEARMAT.u.uArr.value = t; NEARMAT.ready = true;
}

// ---- mesh builder ---------------------------------------------------------------
const _hexC = new Map();
const rgbOf = (c) => { if (typeof c !== 'string') return c; let v = _hexC.get(c); if (!v) { const n = parseInt(c.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; _hexC.set(c, v); } return v; };
class MB {
  constructor(cap = 6000) { this.cap = cap; this.nv = 0; this.ni = 0; this.P = new Float32Array(cap * 3); this.N = new Int8Array(cap * 4); this.U = new Float32Array(cap * 2); this.C = new Uint8Array(cap * 4); this.X = new Uint8Array(cap * 4); this.I = new Uint32Array(cap * 2); this.r = this.g = this.b = 255; this.l = 0; this.bias = 0; this.glow = 0; this.casts = 1; this.K = new Uint8Array(cap); } // casts: whether what follows throws a shadow (one flag per triangle in K)
  room(v, i) {
    if (this.nv + v > this.cap) { this.cap = Math.max(this.cap * 2, this.nv + v); for (const [k, s, T] of [['P', 3, Float32Array], ['N', 4, Int8Array], ['U', 2, Float32Array], ['C', 4, Uint8Array], ['X', 4, Uint8Array]]) { const a = new T(this.cap * s); a.set(this[k]); this[k] = a; } }
    if (this.ni + i > this.I.length) { const a = new Uint32Array(Math.max(this.I.length * 2, this.ni + i)); a.set(this.I); this.I = a; }
    if (this.K.length < this.I.length / 3) { const a = new Uint8Array(Math.ceil(this.I.length / 3)); a.set(this.K); this.K = a; }
  }
  set(col, layer = 0, bias = 0, glow = 0) { const c = rgbOf(col); this.r = c[0]; this.g = c[1]; this.b = c[2]; this.l = layer; this.bias = bias; this.glow = glow; return this; }
  v(x, y, z, nx, ny, nz, u, w) {
    const k = this.nv++, a = k * 3, q = k * 4; if (k >= this.cap) { this.nv--; this.room(400, 0); this.nv++; }
    this.P[a] = x; this.P[a + 1] = y; this.P[a + 2] = z; this.N[q] = nx * 127; this.N[q + 1] = ny * 127; this.N[q + 2] = nz * 127; this.U[k * 2] = u; this.U[k * 2 + 1] = w;
    this.C[q] = this.r; this.C[q + 1] = this.g; this.C[q + 2] = this.b; this.C[q + 3] = 255; this.X[q] = this.l; this.X[q + 1] = this.bias; this.X[q + 2] = this.glow; return k;
  }
  tri(a, b, c) { if (this.ni + 3 > this.I.length) this.room(0, 3000); const I = this.I; this.K[this.ni / 3] = this.casts; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  // flat polygon from points [x, y, z] in order (seen from the front counter-clockwise); s: metres per texture tile
  face(pts, s = 2) {
    let nx = 0, ny = 0, nz = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[j], b = pts[i]; nx += (a[1] - b[1]) * (a[2] + b[2] - 2 * pts[0][2]); ny += (a[2] - b[2]) * (a[0] + b[0] - 2 * pts[0][0]); nz += (a[0] - b[0]) * (a[1] + b[1] - 2 * pts[0][1]); } const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; // over all edges: two points of a hip can fall together
    // texture axes: level along the face and up it
    const h = Math.hypot(nx, nz), tx = h > 0.05 ? nz / h : 1, tz = h > 0.05 ? -nx / h : 0, bx = ny * tz, by = nz * tx - nx * tz, bz = -ny * tx, v0 = this.nv;
    for (const p of pts) this.v(p[0], p[1], p[2], nx, ny, nz, (p[0] * tx + p[2] * tz) / s, (p[0] * bx + p[1] * by + p[2] * bz) / s);
    for (let i = 1; i < pts.length - 1; i++) this.tri(v0, v0 + i, v0 + i + 1);
  }
  // upright rectangle from (x0, z0) to (x1, z1), seen from its right-hand side; uv rectangle for windows and doors
  wall(x0, z0, x1, z1, y0, y1, s = 2, uv = null, off = 0) {
    const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l; x0 += nx * off; x1 += nx * off; z0 += nz * off; z1 += nz * off;
    const [ua, va, ub, vb] = uv || [0, y0 / s, l / s, y1 / s];
    const a = this.v(x0, y0, z0, nx, 0, nz, ua, va), b = this.v(x1, y0, z1, nx, 0, nz, ub, va), c = this.v(x1, y1, z1, nx, 0, nz, ub, vb), d = this.v(x0, y1, z0, nx, 0, nz, ua, vb); this.quad(a, b, c, d);
  }
  // box standing on y0 with its long side along (dx, dz) (unit), half length a, half width b
  box(cx, cz, dx, dz, a, b, y0, y1, s = 2, top = true) {
    const p = (u, w) => [cx + dx * u * a - dz * w * b, cz + dz * u * a + dx * w * b], A = p(-1, -1), B = p(1, -1), C = p(1, 1), D = p(-1, 1);
    this.wall(...B, ...A, y0, y1, s); this.wall(...C, ...B, y0, y1, s); this.wall(...D, ...C, y0, y1, s); this.wall(...A, ...D, y0, y1, s);
    if (top) this.face([[A[0], y1, A[1]], [D[0], y1, D[1]], [C[0], y1, C[1]], [B[0], y1, B[1]]], s);
  }
  mesh(name, cast = true) {
    if (!this.ni) return null; const g = new THREE.BufferGeometry(), n = this.nv, at = (A, s, norm) => new THREE.BufferAttribute(A.slice(0, n * s), s, norm);
    g.setAttribute('position', at(this.P, 3)); g.setAttribute('normal', at(this.N, 4, true)); g.setAttribute('uv', at(this.U, 2)); g.setAttribute('aC', at(this.C, 4, true)); g.setAttribute('aX', at(this.X, 4));
    const T = this.ni / 3; let nc = 0, flat = -1; for (let i = 0; i < T; i++) if (this.K[i]) { nc++; if (flat >= 0) flat = -2; } else if (flat === -1) flat = i;
    if (flat === -2) { const A = this.I.slice(0, this.ni); let a = 0, b = nc * 3; for (let i = 0; i < T; i++) { const o = this.K[i] ? a : b; this.I[o] = A[i * 3]; this.I[o + 1] = A[i * 3 + 1]; this.I[o + 2] = A[i * 3 + 2]; if (this.K[i]) a += 3; else b += 3; } } // what throws shadows comes first
    g.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(this.I.subarray(0, this.ni)) : this.I.slice(0, this.ni), 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.near); m.name = name; m.castShadow = cast && nc > 0; m.receiveShadow = true; if (nc < T) { const d = g.drawRange; let k = 0; m.onBeforeShadow = () => { k = d.count; d.count = Math.min(k, nc * 3); }; m.onAfterShadow = () => { d.count = k; }; } return m; // only the first part is drawn into the shadow map
  }
}
// colour of the ground at a place (without roads and walls), for verges and grassy banks
function groundTint(x, z, k = 1) { const n = 600, i = clamp(Math.floor((x - LAND.X0) / 8), 0, n - 1), j = clamp(Math.floor((LAND.Z1 - z) / 8), 0, n - 1), q = (j * n + i) * 4, D = LAND.tint; return [Math.min(255, D[q] * k), Math.min(255, D[q + 1] * k), Math.min(255, D[q + 2] * k)]; }

// ---- tiles round the viewer --------------------------------------------------------
// The square is cut into 240 m tiles. Those within NEAR_R of the viewer get their fine objects: every file adds its share with
// TILE_PARTS.push((mb, tile) => {...}); one part of one tile is built per time slice, the nearest tile first.
const TILE = 240, TILES = 20, TILE_PARTS = [], NEAR_JOBS = []; // NEAR_JOBS: generators that run after the first frame, before the tiles
const NEAR_R = IS_TOUCH ? 150 : 280;                   // metres round the viewer
const TILEMAP = new Map(), TILEQ = { list: [], cur: null, job: null, x: 1e9, z: 1e9, idle: false, done: null };
const tileOf = (x, z) => clamp(Math.floor((z - LAND.Z0) / TILE), 0, TILES - 1) * TILES + clamp(Math.floor((x - LAND.X0) / TILE), 0, TILES - 1);
const tileDist = (id, x, z) => { const x0 = LAND.X0 + (id % TILES) * TILE, z0 = LAND.Z0 + Math.floor(id / TILES) * TILE; return Math.hypot(Math.max(x0 - x, 0, x - x0 - TILE), Math.max(z0 - z, 0, z - z0 - TILE)); };
function binTiles(n, at) { const b = Array.from({ length: TILES * TILES }, () => []); for (let i = 0; i < n; i++) { const p = at(i); if (p) b[tileOf(p[0], p[1])].push(i); } return b; }
function followViewer(force) {
  const p = camera.position; if (!LANDMESH.mesh || (!force && Math.abs(p.x - TILEQ.x) + Math.abs(p.z - TILEQ.z) < 20)) return;
  TILEQ.x = p.x; TILEQ.z = p.z; const want = [];
  for (let id = 0; id < TILES * TILES; id++) { const d = tileDist(id, p.x, p.z), t = TILEMAP.get(id); if (d < NEAR_R) { if (!t) TILEMAP.set(id, { id, x0: LAND.X0 + (id % TILES) * TILE, z0: LAND.Z0 + Math.floor(id / TILES) * TILE, mb: null, part: 0, mesh: null, ready: false }); } else if (t && d > NEAR_R + 90) { if (t.mesh) { G.context.remove(t.mesh); t.mesh.geometry.dispose(); } TILEMAP.delete(id); } }
  for (const t of TILEMAP.values()) if (!t.ready) want.push(t);
  want.sort((a, b) => tileDist(a.id, p.x, p.z) - tileDist(b.id, p.x, p.z)); TILEQ.list = want;
  drawLand(p.x, p.z, (bi, bj) => TILEMAP.has((bj >> 1) * TILES + (bi >> 1))); houseLod();
}
function buildTiles(dt) { // a few milliseconds of building per frame, more when frames are slow anyway
  const end = performance.now() + clamp(dt * 1000 * 0.3, 4, 120);
  do {
    if (NEAR_JOBS.length) { if (!TILEQ.job) TILEQ.job = NEAR_JOBS[0](); if (TILEQ.job.next().done) { TILEQ.job = null; NEAR_JOBS.shift(); } continue; }
    const t = TILEQ.list[0]; if (!t) { if (TILEQ.done) { TILEQ.done(); TILEQ.done = null; } return; }
    if (!TILEMAP.has(t.id)) { TILEQ.list.shift(); continue; }
    if (!t.mb) t.mb = new MB();
    if (t.part < TILE_PARTS.length) { TILE_PARTS[t.part++](t.mb, t); continue; }
    t.mesh = t.mb.mesh('Near_' + t.id); t.mb = null; t.ready = true; TILEQ.list.shift();
    if (t.mesh) { G.context.add(t.mesh); if (Math.hypot(t.x0 + 120 - 48, t.z0 + 120 + 36) < 330) requestShadowUpdate(); }
  } while (performance.now() < end);
}
HOOK.frame.push((dt) => { followViewer(false); buildTiles(dt); NEARMAT.u.uLit.value = DUSK; if (scene.fog) NEARMAT.u.uSkyC.value.copy(scene.fog.color); });
HOOK.world.push(() => new Promise((r) => { if (!TILEQ.list.length && !NEAR_JOBS.length) r(); else TILEQ.done = r; })); // the world is ready when the first tiles are
NEAR_JOBS.push(nearTextures);

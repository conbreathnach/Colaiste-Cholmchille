import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------------------
// Coordinates: metres. Origin = structural grid 01/A of the new building.
// +X = west (towards An Spidéal is east, so -X), +Z = north (towards the R336),
// +Y = up. 0 = ground-floor level FFL 28.200 m OD.
// ---------------------------------------------------------------------------

const IS_TOUCH = window.matchMedia('(pointer: coarse)').matches;
// Extension points, so a new part of the model can live in its own file without editing the start-up code (90-main.js):
//   HOOK.prefabs.push(() => {...})        more prefab() definitions, run at the end of definePrefabs
//   HOOK.site.push(() => {...})           more objects on the site or in rooms, run after the furniture, before instancing
//   HOOK.world.push(async () => {...})    the wider world, run after the first frame is on screen
//   HOOK.frame.push((dt, elapsed) => {})  per-frame work (keep it cheap, allocate nothing)
const HOOK = { prefabs: [], site: [], world: [], frame: [] };
// matte surfaces use cheaper Lambert shading; only shiny ones (glass, metal, water) pay for PBR
// Matte surfaces use cheap Lambert shading on the website; glass, metal and polished surfaces keep full PBR.
// The PBR values are kept so the GLB download still gets proper materials.
function mkMat(o) {
  const shiny = (o.metalness ?? 0) >= 0.3 || (o.roughness ?? 1) < 0.3 || !!o.normalMap || o.envMapIntensity !== undefined;
  let m;
  if (shiny) m = new THREE.MeshStandardMaterial(o);
  else { const l = Object.assign({}, o); delete l.roughness; delete l.metalness; delete l.envMapIntensity; m = new THREE.MeshLambertMaterial(l); }
  m.userData.pbr = { roughness: o.roughness ?? 1, metalness: o.metalness ?? 0 };
  return m;
}
// Cheaper shadow filtering: three's PCF filter reads the shadow map 17 times per pixel. A bilinear 2x2 filter reads
// it 4 times and still gives smooth edges at this map's resolution (about 10 cm per texel).
{
  const src = THREE.ShaderChunk.shadowmap_pars_fragment;
  const a = src.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = src.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if (a > 0 && b > a) {
    THREE.ShaderChunk.shadowmap_pars_fragment = src.slice(0, a) + `#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			vec2 st = shadowCoord.xy * shadowMapSize - 0.5;
			vec2 f = fract( st );
			vec2 uv = ( floor( st ) + 0.5 ) * texelSize;
			shadow = mix(
				mix( texture2DCompare( shadowMap, uv, shadowCoord.z ), texture2DCompare( shadowMap, uv + vec2( texelSize.x, 0.0 ), shadowCoord.z ), f.x ),
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, texelSize.y ), shadowCoord.z ), texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ), f.x ),
				f.y );
		` + src.slice(b);
  }
}
// emissive light (the night-time room glow) takes each vertex's or instance's own colour
function emissiveByColor(m) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance *= vColor.rgb;\n#endif');
  };
  m.customProgramCacheKey = () => key + '|ecol';
  return m;
}
const SMALL_SCREEN = Math.min(window.screen.width || 1920, window.screen.height || 1080) < 600;   // a phone; a small window on a computer is not
const LOW_POWER = IS_TOUCH || SMALL_SCREEN || (navigator.hardwareConcurrency || 8) <= 4;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const loadStep = document.getElementById('loadStep');
const loadBar = document.getElementById('loadBar');
function progress(text, frac) {
  if (loadStep) loadStep.textContent = text;
  if (loadBar) loadBar.style.width = Math.round(frac * 100) + '%';
}
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

// ---- seeded random -------------------------------------------------------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(1955);
const rr = (a, b) => a + (b - a) * rnd();
const rint = (a, b) => Math.floor(rr(a, b + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length) % arr.length];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const smoothstep = (e0, e1, x) => smooth01((x - e0) / (e1 - e0));
const alongLine = (pts, z) => { let i = 1; while (i < pts.length - 1 && z < pts[i][1]) i++; const [a, za] = pts[i - 1], [b, zb] = pts[i]; return a + (b - a) * clamp((z - za) / (zb - za), 0, 1); }; // a value along a table [[value, z], ...] with falling z
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---- value noise ---------------------------------------------------------
const NOISE_P = (() => {
  const r = mulberry32(42);
  const p = new Uint8Array(512);
  const base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  return p;
})();
function hash2(ix, iz) { return NOISE_P[(NOISE_P[ix & 255] + iz) & 511] / 255; }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz) * 2 - 1;
}
function fbm(x, z, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; }
  return s;
}

// ---- renderer / scene ----------------------------------------------------
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_TOUCH && (window.devicePixelRatio || 1) < 1.5, powerPreference: 'high-performance', stencil: false });
} catch (e) {
  const el = document.getElementById('loadError');
  el.hidden = false;
  el.textContent = 'This device could not start 3D graphics (WebGL). Try a recent version of Chrome, Safari, Edge or Firefox.';
  throw e;
}
// The graphics card can drop everything it holds (a driver restart, another program that needs the memory). Part of the land is no
// longer in the page's own memory by then, so the page starts afresh once the card is back, but not over and over again.
canvas.addEventListener('webglcontextrestored', () => {
  let last = 0; try { last = +sessionStorage.getItem('cc-restart') || 0; sessionStorage.setItem('cc-restart', String(Date.now())); } catch (e) { last = Date.now(); }
  if (Date.now() - last > 60000) location.reload();
});
// resolution: start modest and let the frame-rate governor raise or lower it
let PIXEL_RATIO_MAX = Math.min(window.devicePixelRatio || 1, LOW_POWER ? 1.25 : 1.5);
renderer.setPixelRatio(Math.min(PIXEL_RATIO_MAX, 1.0));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;           // shadows are static: re-rendered only when something changes
let SHADOW_FRAMES = 2;
function requestShadowUpdate() { SHADOW_FRAMES = Math.max(SHADOW_FRAMES, 1); }
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.25, 9000);
camera.position.set(-60, 70, 105);

// Scene graph roots (also used for the GLB export)
const ROOT = new THREE.Group(); ROOT.name = 'Colaiste_Cholmcille_Model'; scene.add(ROOT);
const G = {
  terrain: new THREE.Group(),   // ground, fields, sea
  common: new THREE.Group(),    // R336, pitch, things that exist before and after
  site: new THREE.Group(),      // new site works (lane, plaza, car park, ballcourt...)
  newBuild: new THREE.Group(),  // the extension
  existing: new THREE.Group(),  // 1955 school + 1995/2013 extension (refurbished)
  before: new THREE.Group(),    // prefabs, sheds and old yard that are removed
  context: new THREE.Group(),   // neighbours, field walls, Inver Med
  trees: new THREE.Group(),
  actors: new THREE.Group(),    // people + vehicles (animated, not in the static export)
};
G.terrain.name = 'Terrain'; G.common.name = 'Common_Site'; G.site.name = 'New_Site_Works';
G.newBuild.name = 'New_Build'; G.existing.name = 'Existing_Buildings_Refurbished';
G.before.name = 'Before_Works_Removed'; G.context.name = 'Surroundings'; G.trees.name = 'Trees';
G.actors.name = 'People_And_Vehicles';
for (const k in G) ROOT.add(G[k]);
G.before.visible = false;

// ---------------------------------------------------------------------------
// Geometry builder: flat-shaded faces with world-space UVs so textures keep a
// consistent real-world scale on every wall and roof.
// ---------------------------------------------------------------------------
const _UP = new THREE.Vector3(0, 1, 0);
const _t = new THREE.Vector3(), _b = new THREE.Vector3(), _n = new THREE.Vector3();
const _e1 = new THREE.Vector3(), _e2 = new THREE.Vector3(), _c = new THREE.Vector3();

// texture tile size in metres for each material key (UV = metres / tile)
const UVS = {
  render: 1, render2: 1, stone: 2, granite: 2, fieldStone: 2, slate: 2, tile: 2, metalRoof: 2, metalLight: 2, roofWhite: 2,
  timber: 1.2, paving: 2, asphalt: 4, pathConcrete: 2, tactile: 0.4, bark: 2, gravel: 2, grass: 8, pv: 2, houseWall: 2, houseWall2: 2, houseRoof: 2,
  houseRoof2: 2, industrial: 2, industrialBlue: 2, industrialRoof: 2, prefab: 2, shed: 2, meadow: 4, soft: 4,
  water: 5, sea: 30,
};

// A strip many metres long and a few centimetres high gets a wrong depth on some graphics cards and shines through what stands before it as a
// row of dots. Such strips are laid in pieces: the number of pieces for a length and the smallest other measure
const inPieces = (len, thin) => (len > 9 && thin < 0.12 ? Math.ceil(len / 6) : 1);
class GB {
  constructor(s = 1) { this.s = s; this.p = []; this.n = []; this.u = []; this.c = null; this.col = null; }
  get empty() { return this.p.length === 0; }
  // add a convex polygon (array of Vector3). If `inside` is given the face is
  // flipped when its normal points towards that interior point.
  face(pts, s = this.s, inside = null, uvOff = null) {
    if (pts.length < 3) return this;
    if (pts.length === 4) for (const k of [0, 1]) {
      const [a, b, c, d] = k ? [pts[1], pts[2], pts[3], pts[0]] : pts, n = inPieces(a.distanceTo(b), Math.max(b.distanceTo(c), a.distanceTo(d)));
      if (n < 2) continue;
      for (let i = 0; i < n; i++) { const f = i / n, g = (i + 1) / n; this.face([a.clone().lerp(b, f), a.clone().lerp(b, g), d.clone().lerp(c, g), d.clone().lerp(c, f)], s, inside, uvOff); }
      return this;
    }
    _e1.subVectors(pts[1], pts[0]);
    _e2.subVectors(pts[2], pts[0]);
    _n.crossVectors(_e1, _e2);
    if (_n.lengthSq() < 1e-12) {
      // try another corner for degenerate leading triangle
      if (pts.length > 3) { _e2.subVectors(pts[3], pts[0]); _n.crossVectors(_e1, _e2); }
      if (_n.lengthSq() < 1e-12) return this;
    }
    _n.normalize();
    if (inside) {
      _c.set(0, 0, 0); for (const q of pts) _c.add(q); _c.multiplyScalar(1 / pts.length);
      if (_n.dot(_c.sub(inside)) < 0) { pts = pts.slice().reverse(); _n.negate(); }
    }
    // tangent frame for UVs
    if (Math.abs(_n.y) > 0.85) { if (uvOff && uvOff[2]) { _t.set(0, 0, 1); _b.set(1, 0, 0); } else { _t.set(1, 0, 0); _b.set(0, 0, -1); } }       // uvOff[2]: turned, so that lines run along x
    else { _t.crossVectors(_UP, _n).normalize(); _b.crossVectors(_n, _t).normalize(); }
    const ox = uvOff ? uvOff[0] : 0, oy = uvOff ? uvOff[1] : 0;
    for (let i = 1; i < pts.length - 1; i++) {
      for (const q of [pts[0], pts[i], pts[i + 1]]) {
        this.p.push(q.x, q.y, q.z);
        if (this.col) (this.c || (this.c = [])).push(this.col[0], this.col[1], this.col[2]);
        this.n.push(_n.x, _n.y, _n.z);
        this.u.push(q.dot(_t) / s + ox, q.dot(_b) / s + oy);
      }
    }
    return this;
  }
  quad(a, b, c, d, s = this.s, inside = null) { return this.face([a, b, c, d], s, inside); }
  // axis-aligned box
  box(x0, x1, y0, y1, z0, z1, s = this.s, opt = {}) {
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (z1 < z0) [z0, z1] = [z1, z0];
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, nx = inPieces(dx, Math.min(dy, dz)), nz = nx > 1 ? 1 : inPieces(dz, Math.min(dx, dy));
    if (nx > 1) { for (let i = 0; i < nx; i++) this.box(x0 + (dx * i) / nx, x0 + (dx * (i + 1)) / nx, y0, y1, z0, z1, s, { ...opt, nx: i ? false : opt.nx, px: i < nx - 1 ? false : opt.px }); return this; }
    if (nz > 1) { for (let i = 0; i < nz; i++) this.box(x0, x1, y0, y1, z0 + (dz * i) / nz, z0 + (dz * (i + 1)) / nz, s, { ...opt, nz: i ? false : opt.nz, pz: i < nz - 1 ? false : opt.pz }); return this; }
    const ins = V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    const P = (x, y, z) => V3(x, y, z);
    if (opt.top !== false) this.face([P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0)], s, ins);
    if (opt.bottom) this.face([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], s, ins);
    if (opt.sides !== false) {
      if (opt.px !== false) this.face([P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1)], s, ins);
      if (opt.nx !== false) this.face([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], s, ins);
      if (opt.pz !== false) this.face([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], s, ins);
      if (opt.nz !== false) this.face([P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0)], s, ins);
    }
    return this;
  }
  // oriented box: centre c, unit axes u (along), n (out), half sizes
  obox(c, u, n, hu, hv, hn, s = this.s) {
    const corners = [];
    for (const su of [-1, 1]) for (const sv of [-1, 1]) for (const sn of [-1, 1]) {
      corners.push(c.clone().addScaledVector(u, su * hu).addScaledVector(_UP, sv * hv).addScaledVector(n, sn * hn));
    }
    const k = (su, sv, sn) => corners[((su + 1) / 2) * 4 + ((sv + 1) / 2) * 2 + (sn + 1) / 2];
    const faces = [
      [k(-1, -1, 1), k(1, -1, 1), k(1, 1, 1), k(-1, 1, 1)],
      [k(1, -1, -1), k(-1, -1, -1), k(-1, 1, -1), k(1, 1, -1)],
      [k(1, -1, 1), k(1, -1, -1), k(1, 1, -1), k(1, 1, 1)],
      [k(-1, -1, -1), k(-1, -1, 1), k(-1, 1, 1), k(-1, 1, -1)],
      [k(-1, 1, 1), k(1, 1, 1), k(1, 1, -1), k(-1, 1, -1)],
      [k(-1, -1, -1), k(1, -1, -1), k(1, -1, 1), k(-1, -1, 1)],
    ];
    for (const f of faces) this.face(f, s, c);
    return this;
  }
  // vertical prism from a 2D polygon [[x,z],...] (any winding, may be concave)
  prism(poly, y0, y1, s = this.s, opt = {}) {
    const n = poly.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % n]; area += ax * bz - bx * az; }
    const ccw = area > 0; // in (x,z) math plane
    if (opt.sides !== false) {
      for (let i = 0; i < n; i++) {
        const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % n];
        // outward normal for this edge
        let nx = bz - az, nz = -(bx - ax);
        if (!ccw) { nx = -nx; nz = -nz; }
        const mid = V3((ax + bx) / 2 - nx * 0.01, (y0 + y1) / 2, (az + bz) / 2 - nz * 0.01);
        this.face([V3(ax, y0, az), V3(bx, y0, bz), V3(bx, y1, bz), V3(ax, y1, az)], s, mid);
      }
    }
    if (opt.top !== false || opt.bottom) {
      const contour = poly.map(([x, z]) => new THREE.Vector2(x, z));
      const tris = THREE.ShapeUtils.triangulateShape(contour, []);
      for (const [i, j, k] of tris) {
        if (opt.top !== false) {
          const f = [V3(poly[i][0], y1, poly[i][1]), V3(poly[j][0], y1, poly[j][1]), V3(poly[k][0], y1, poly[k][1])];
          this.face(f, s, V3(poly[i][0], y1 - 1, poly[i][1]));
        }
        if (opt.bottom) {
          const f = [V3(poly[i][0], y0, poly[i][1]), V3(poly[j][0], y0, poly[j][1]), V3(poly[k][0], y0, poly[k][1])];
          this.face(f, s, V3(poly[i][0], y0 + 1, poly[i][1]));
        }
      }
    }
    return this;
  }
  // flat horizontal polygon at height y (top facing)
  flat(poly, y, s = this.s) { return this.prism(poly, y - 0.01, y, s, { sides: false }); }
  // cylinder (vertical), n segments
  cyl(cx, cz, r, y0, y1, seg = 12, s = this.s, caps = true) {
    const ring = [];
    for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; ring.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
    return this.prism(ring, y0, y1, s, { top: caps });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    if (this.c && this.c.length === this.p.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return g;
  }
}

// fold the meshes of a freshly built part into meshes elsewhere that use the same material (one draw call instead of two)
function foldInto(grp, roots) {
  const keyOf = (g) => Object.keys(g.attributes).sort().join() + (g.index ? '|i' : '');
  for (const m of [...grp.children]) {
    if (!m.isMesh) continue;
    let target = null;
    for (const r of roots) r.traverse((o) => { if (!target && o.isMesh && o.parent !== grp && o.material === m.material && o.layers.mask === m.layers.mask && keyOf(o.geometry) === keyOf(m.geometry)) target = o; });
    if (!target) continue;
    const g = mergeGeometries([target.geometry, m.geometry]);
    if (!g) continue;
    g.computeBoundingSphere();
    target.geometry.dispose(); target.geometry = g;
    grp.remove(m); m.geometry.dispose();
  }
  if (!grp.children.length && grp.parent) grp.parent.remove(grp);
}

// Interiors live on their own render layer: the main camera skips them from far away,
// while the sun's shadow camera always sees them.
const INTERIOR_LAYER = 1;
const isInteriorKey = (k) => k.startsWith('p:') || k.startsWith('f:') || k.startsWith('c:') || k === 'tread' || k === 'nosing' || k === 'railGlass';
// Plain colours without a pattern do not need a mesh each: those of one part share one, the colour stands in its corners. Kept
// apart: what changes at night, what keeps its own material in the new/existing view, glass and the inside of the school.
const OWN_MESH = new Set(['frameWhite', 'frame', 'glass', 'skirting', 'lamp']);
const plainColour = (key, m) => m.isMeshLambertMaterial && !m.map && !m.vertexColors && !m.transparent && !m.alphaTest && m.side === THREE.FrontSide && !m.emissive.getHex() && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile
  && !OWN_MESH.has(key) && !isInteriorKey(key) && !INTERIOR_MATS.includes(m);
// A named model part: one GB per material, turned into meshes at the end.
class Part {
  constructor(name, parent) { this.name = name; this.parent = parent; this.gbs = new Map(); }
  g(matKey) { if (!this.gbs.has(matKey)) this.gbs.set(matKey, new GB(UVS[matKey] || 1)); return this.gbs.get(matKey); }
  build(opts = {}) {
    if (LEVELS.flat) liftPart(this); // from the flat reference to the real levels (39-levels.js)
    const grp = new THREE.Group(); grp.name = this.name;
    const all = new Map(this.gbs);
    for (const [key, gb] of this.gbs) { // the plain ones move into two shared builders: with and without a shadow
      const m = MAT[key]; if (gb.empty || !m || !plainColour(key, m)) continue;
      const k = NO_CAST.has(key) ? 'plainFlat' : 'plain', to = all.get(k) || new GB(1), add = (a, b) => { for (let i = 0; i < b.length; i++) a.push(b[i]); };
      all.set(k, to); all.delete(key); add(to.p, gb.p); add(to.n, gb.n); add(to.u, gb.u);
      to.c = to.c || []; for (let i = 0; i < gb.p.length; i += 3) to.c.push(m.color.r, m.color.g, m.color.b);
    }
    for (const [key, gb] of all) {
      if (gb.empty) continue;
      const mat = MAT[key];
      if (!mat) { console.warn('missing material', key); continue; }
      const mesh = new THREE.Mesh(gb.geometry(), mat);
      mesh.name = this.name + '_' + key;
      mesh.castShadow = opts.cast !== false && !NO_CAST.has(key);
      mesh.receiveShadow = opts.receive !== false && !key.startsWith('c:') && key !== 'f:slab' && key !== 'lightPanel';
      mesh.userData.matKey = key;
      if (isInteriorKey(key)) mesh.layers.set(INTERIOR_LAYER);
      grp.add(mesh);
    }
    this.parent.add(grp);
    return grp;
  }
}

// ---------------------------------------------------------------------------
// Terrain, sea, sky, sun
// ---------------------------------------------------------------------------
const SEA_LEVEL = SEA_Y;
// Aille Stream along the western boundary of the school, from just north of the R336 to the south boundary. Its real
// course beyond that comes with the map data (59-land.js) and joins on at both ends.
const STREAM = [[126.2, 44], [126.5, 40], [127.5, 22], [128, 8], [127.5, -20], [126, -50], [123, -80], [119.5, -104], [120.4, -112], [126, -120], [134, -127]];
function distToPolyline(x, z, pl) {
  let best = 1e9;
  for (let i = 0; i < pl.length - 1; i++) {
    const [ax, az] = pl[i], [bx, bz] = pl[i + 1];
    const dx = bx - ax, dz = bz - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < best) best = d;
  }
  return best;
}
// The school site and the road in front of it are drawn exactly as designed; from there the ground runs out into the
// real land over 80 m
const SITE_RECT = [-60, 160, -125, 35], SITE_BLEND = 80;
function siteMaskF(x, z) {
  const dx = Math.max(SITE_RECT[0] - x, 0, x - SITE_RECT[1]), dz = Math.max(SITE_RECT[2] - z, 0, z - SITE_RECT[3]);
  return dx === 0 && dz === 0 ? 1 : 1 - smoothstep(0, SITE_BLEND, Math.hypot(dx, dz));
}
function siteHeightF(x, z) {
  let h = 0;
  const southK = 1 - smoothstep(72, 80, x);                   // the new build only; the SEN wing sits on level ground
  h -= 1.125 * smoothstep(-46.2, -48.3, z) * southK;
  h -= (1.45 - 1.125 * southK) * smoothstep(-51.5, -55.5, z); // down to the pitch
  if (z < -104) h -= 0.6 * smoothstep(-104, -118, z);
  if (x > 99.6 && z < -26 && z > -76) { // the access road falls evenly (1 in 19) from the car park to the service road, its banks run out into the ground on both sides
    const cx = 104.4 - (z + 27.5) * 0.3169, e = Math.max(0, Math.abs(x - cx) * 0.953 - 4), side = x < cx ? clamp(cx - 4.2 - 99.6, 0.1, 6) : 6;
    if (e < side) { const t = clamp((-27.5 - z) / 28, 0, 1), k = (1 - smoothstep(0, side, e)) * smoothstep(-76, -68, z); h = lerp(h, -1.45 * (t < 0.08 ? t * t * 6.7935 : t > 0.92 ? 1 - (1 - t) * (1 - t) * 6.7935 : (t - 0.04) / 0.92), k); }
  }
  return h;
}
// the designed surface of the site: levels plus the stream channel (not inside the culvert under the road)
function siteDesignY(x, z) {
  let h = siteHeightF(x, z);
  if (x > 95 && Math.abs(z - 24.4) > 4.7) {
    const d = distToPolyline(x, z, STREAM), w = 9 - 2.5 * smoothstep(-20, -6, z); // steeper banks beside the west turning head
    if (d < w) h -= 1.1 * (1 - smoothstep(1.2, w, d));
  }
  return h;
}
// ground level: as designed on the site, the drawn land elsewhere in the detailed square, the map beyond it
function groundHeight(x, z) {
  if (x >= SITE_RECT[0] && x <= SITE_RECT[1] && z >= SITE_RECT[2] && z <= SITE_RECT[3]) return siteDesignY(x, z);
  if (inNear(x, z)) return landY(x, z);
  const y = demY(x, z);
  return y === y ? y : SEA_Y;
}

// The drawn ground: the site has its own nested grids (8, 4, 2 and 1 m, SITE_GRID), the rest of the detailed square an
// 8 m lattice (landY in 59-land.js). Both are linear between their vertices, so on slopes the drawn surface can sit some
// centimetres off groundHeight. terrainY gives the height of the drawn surface, for things that must stand on it.
const SITE_GRID = [-70, 170, -140, 100];               // two by two blocks of the land's own grid (59-land.js)
const TERRAIN_LV = [];                                 // { rect, xs, zs, h: Float32Array by row, NaN where a finer grid covers }
function terrainY(x, z) {
  for (let L = TERRAIN_LV.length - 1; L >= 0; L--) {
    const T = TERRAIN_LV[L], R = T.rect;
    if (x < R[0] || x > R[1] || z < R[2] || z > R[3]) continue;
    const i = gridCell(T.xs, x), j = gridCell(T.zs, z), k = j * T.xs.length + i, m = k + T.xs.length;
    const ha = T.h[k], hb = T.h[k + 1], hc = T.h[m], hd = T.h[m + 1];
    if (ha + hb + hc + hd !== ha + hb + hc + hd) continue;
    const u = (x - T.xs[i]) / (T.xs[i + 1] - T.xs[i]), v = (z - T.zs[j]) / (T.zs[j + 1] - T.zs[j]); // cells are split along the b-c diagonal (u + v = 1)
    return u + v <= 1 ? ha + u * (hb - ha) + v * (hc - ha) : hd + (1 - u) * (hc - hd) + (1 - v) * (hb - hd);
  }
  return inNear(x, z) ? landY(x, z) : groundHeight(x, z);
}
function gridCell(a, v) { let lo = 0, hi = a.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (a[m] <= v) lo = m; else hi = m - 1; } return lo; }

function buildTerrain() {
  // The school's own ground: nested grids, 1 m around the buildings, 2 and 4 m over the rest of the site and the 8 m
  // lattice of the land round it. Each grid's outer edge follows its parent's edge exactly (shared or interpolated
  // vertices), so the levels join without cracks. The land beyond is drawn by 59-land.js.
  const LV = [
    { x: [[-70, 170, 8]], z: [[-140, 100, 8]], rect: SITE_GRID },
    { x: [[-52, 148, 4], [106, 138, 4]], z: [[-124, -64, 2], [-64, 36, 4], [19.65, 19.8, 0.15], [29, 29.15, 0.15]], rect: [-52, 148, -124, 36] }, // the lines at 19.7 and 29.1: the walls at the ends of the culvert
    { x: [[-8, 96, 1]], z: [[-66, 12, 1]], rect: [-8, 96, -66, 12] },
  ];
  // under the building the ground drops away: just inside the walls to below the ground floor, and well inside
  // them to below the sunken stair bottoms (-1.125), so the terrain never shows through indoors
  const DEEP = [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1], [0.8, 0.8], [0.8, -0.8], [-0.8, 0.8], [-0.8, -0.8]];
  const SUNK = []; // stairwells whose bottom is the lower ground level
  for (const st of BLD.stairs) for (const l of st.landings) {
    if (l[0] === 'c' || l[4] > -0.5) continue;
    const r = LVL.G.rooms.find((q) => q.rect && q.rect[0] <= l[0] + 0.01 && q.rect[1] >= l[1] - 0.01 && q.rect[2] <= l[2] + 0.01 && q.rect[3] >= l[3] - 0.01);
    SUNK.push(r ? r.rect : l.slice(0, 4));
  }
  const hAt = (x, z, L) => {
    if (L === 0) return landY(x, z);
    const h = groundHeight(x, z);
    if (!inBuildingFoot(x, z, 0.0)) return h;
    const deep = DEEP.every(([a, b]) => inBuildingFoot(x + a, z + b, 0.0)) || SUNK.some((r) => x > r[0] - 1.2 && x < r[1] + 1.2 && z > r[2] - 1.2 && z < r[3] + 1.2);
    return Math.min(h, deep ? -1.7 : -0.45);
  };
  const pos = [], idx = [];
  const lattice = (bands) => { const out = []; for (const [a, b, s] of bands) for (let v = a; v <= b + 1e-6; v += s) out.push(Math.round(v * 1000) / 1000); return out; };
  const uniq = (arr) => [...new Set(arr)].sort((a, b) => a - b);
  const inR = (v, a, b) => v >= a - 1e-6 && v <= b + 1e-6;
  let parent = null; // { xs, zs, rect, vid: vertex number by grid index, h: height by grid index }
  for (let L = 0; L < LV.length; L++) {
    const D = LV[L], R = D.rect, child = LV[L + 1] ? LV[L + 1].rect : null;
    let xs = lattice(D.x), zs = lattice(D.z);
    if (parent) { xs = xs.concat(parent.xs.filter((v) => inR(v, R[0], R[1]))); zs = zs.concat(parent.zs.filter((v) => inR(v, R[2], R[3]))); }
    if (child) { xs.push(child[0], child[1]); zs.push(child[2], child[3]); }
    if (L === 0) { xs = uniq(xs); zs = uniq(zs); }     // the lattice's own lines plus the edges of the site grid
    xs = uniq(xs.filter((v) => inR(v, R[0], R[1]))); zs = uniq(zs.filter((v) => inR(v, R[2], R[3])));
    const nx = xs.length, nz = zs.length, vid = new Int32Array(nx * nz).fill(-1), hs = new Float32Array(nx * nz).fill(NaN);
    // height on this grid's border: the parent's drawn edge, so the two grids meet exactly
    const V = (i, j) => {
      const k = j * nx + i;
      if (vid[k] >= 0) return vid[k];
      const x = xs[i], z = zs[j], border = parent && (i === 0 || j === 0 || i === nx - 1 || j === nz - 1);
      if (border) {
        const pi = gridCell(parent.xs, x), pj = gridCell(parent.zs, z), a = x === parent.xs[pi] ? pi : x === parent.xs[pi + 1] ? pi + 1 : -1, b = z === parent.zs[pj] ? pj : z === parent.zs[pj + 1] ? pj + 1 : -1;
        const pk = a >= 0 && b >= 0 ? b * parent.xs.length + a : -1;
        if (pk >= 0 && parent.vid[pk] >= 0) { hs[k] = parent.h[pk]; return (vid[k] = parent.vid[pk]); }
        hs[k] = L === 1 ? landY(x, z) : terrainY(x, z);
      } else hs[k] = hAt(x, z, L);
      pos.push(x, hs[k], z);
      return (vid[k] = pos.length / 3 - 1);
    };
    for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
      if (child && xs[i] >= child[0] - 1e-6 && xs[i + 1] <= child[1] + 1e-6 && zs[j] >= child[2] - 1e-6 && zs[j + 1] <= child[3] + 1e-6) continue; // the finer grid covers this cell
      if (L === 0 && fineCell(xs[i] + 0.01, zs[j] + 0.01) >= 0) { fineCellMesh(pos, idx, xs[i], xs[i + 1], zs[j], zs[j + 1]); V(i, j); V(i + 1, j); V(i, j + 1); V(i + 1, j + 1); continue; } // stream banks
      const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), d = V(i + 1, j + 1);
      idx.push(a, c, b, b, c, d);
    }
    // the next level needs this grid's heights along its hole edge (and its lines)
    if (child) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = xs[i], z = zs[j];
      if ((x === child[0] || x === child[1]) && z >= child[2] && z <= child[3] || (z === child[2] || z === child[3]) && x >= child[0] && x <= child[1]) V(i, j);
    }
    parent = { xs, zs, rect: R, vid, h: hs };
    if (L) TERRAIN_LV.push({ rect: R, xs, zs, h: hs });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  { const P = g.attributes.position, N = g.attributes.normal, v = V3(0, 0, 0), S = SITE_GRID; for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k); if (x === S[0] || x === S[1] || z === S[2] || z === S[3]) { landNormal(x, z, v); N.setXYZ(k, v.x, v.y, v.z); } } } // lit like the land it joins
  const mesh = new THREE.Mesh(g, MAT.terrain);
  mesh.name = 'Ground';
  mesh.receiveShadow = true;
  G.terrain.add(mesh);
}

// distant hills: south = the Burren across the bay, north/west = Connemara uplands
function buildHorizon() {
  const seg = 180, R0 = 4300;
  const pos = [], col = [];
  const cS = new THREE.Color('#8e99a8'), cN = new THREE.Color('#7f8c80');
  const heightAt = (ang) => { // ang 0 = +x (west)
    const deg = (ang * 180) / Math.PI;
    // direction in world: x = cos, z = sin ; south = -z (deg 270)
    let h = 25 + 35 * (0.5 + 0.5 * vnoise(Math.cos(ang) * 3 + 10, Math.sin(ang) * 3 + 10));
    const south = Math.max(0, -Math.sin(ang)); // facing the bay
    const burren = Math.exp(-Math.pow((deg - 255) / 28, 2)); // SSE/S across the bay
    h = h * (1 - 0.65 * south) + burren * (70 + 25 * vnoise(ang * 9, 3));
    const north = Math.max(0, Math.sin(ang));
    h += north * (35 + 45 * Math.max(0, vnoise(ang * 6 + 4, 1)));
    const aran = Math.exp(-Math.pow((deg - 215) / 7, 2)) * 22; // Aran Islands, low, to the SW
    return h + aran;
  };
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
    const h0 = heightAt(a0), h1 = heightAt(a1);
    const p0 = [Math.cos(a0) * R0, Math.sin(a0) * R0], p1 = [Math.cos(a1) * R0, Math.sin(a1) * R0];
    const base = -30;
    pos.push(p0[0], base, p0[1], p0[0], h0, p0[1], p1[0], h1, p1[1]);
    pos.push(p0[0], base, p0[1], p1[0], h1, p1[1], p1[0], base, p1[1]);
    const c = cS.clone().lerp(cN, Math.max(0, Math.sin(a0)));
    for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  MAT.horizon = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthWrite: false });
  const m = new THREE.Mesh(g, MAT.horizon);
  m.name = 'Distant_Hills';
  m.renderOrder = -1;
  m.position.set(40, 0, -30);
  scene.add(m); // not part of the exported model
  return m;
}

// sky dome with sun glow and drifting clouds
const skyUniforms = {
  uTop: { value: new THREE.Color('#5f8fc4') },
  uHorizon: { value: new THREE.Color('#cfdde6') },
  uGround: { value: new THREE.Color('#9aa59c') },
  uSunDir: { value: new THREE.Vector3(0.5, 0.5, -0.5).normalize() },
  uSunCol: { value: new THREE.Color('#fff1d6') },
  uCloudCol: { value: new THREE.Color('#ffffff') },
  uCloudShade: { value: new THREE.Color('#aab4be') },
  uCloud: { value: 0.55 },
  uTime: { value: 0 },
  uNight: { value: 0 },
};
function buildSky() {
  const mat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }`,
    fragmentShader: `
      uniform vec3 uTop, uHorizon, uGround, uSunDir, uSunCol, uCloudCol, uCloudShade; uniform float uCloud, uTime, uNight;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), u.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), u.x), u.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++){ s += a*noise(p); p = p*2.03 + 7.1; a *= .5; } return s + a * 0.5; }
      float fbm2(vec2 p){ return 0.5 * noise(p) + 0.25 * noise(p * 2.03 + 7.1) + 0.25; }
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = h > 0. ? mix(uHorizon, uTop, pow(clamp(h,0.,1.), 0.55)) : mix(uHorizon, uGround, smoothstep(0., -0.15, h));
        float s = max(dot(d, normalize(uSunDir)), 0.);
        float sunUp = smoothstep(-0.08, 0.02, uSunDir.y);
        col += uSunCol * (pow(s, 900.) * 9. + pow(s, 12.) * 0.22 + pow(s, 3.) * 0.06) * sunUp;
        if (h > 0.) {
          vec2 uv = d.xz / (h + 0.09) * 1.25 + vec2(uTime * 0.006, uTime * 0.0025);
          float n = fbm(uv);
          float c = smoothstep(0.62 - uCloud * 0.25, 0.92 - uCloud * 0.2, n);
          float shade = smoothstep(0.4, 0.95, fbm2(uv * 1.7 + 3.));
          vec3 cc = mix(uCloudCol, uCloudShade, shade * 0.75);
          cc += uSunCol * pow(s, 6.) * 0.35 * sunUp;
          col = mix(col, cc, c * smoothstep(0.0, 0.18, h) * 0.92);
        }
        // stars
        if (uNight > 0.01 && h > 0.05) {
          vec2 g = floor(d.xz / (h + 0.3) * 260.);
          float st = step(0.9975, hash(g));
          col += vec3(st) * uNight * 0.9;
        }
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.SphereGeometry(6000, 32, 16);
  const sky = new THREE.Mesh(g, mat);
  sky.name = 'Sky';
  sky.frustumCulled = false;
  sky.renderOrder = 1e6; // after the opaque scene: only uncovered pixels run the sky shader
  scene.add(sky);
  return sky;
}

// Sun position for Na hAille (53.243 N, 9.41 W), 15 September, Irish Summer Time
const LAT = 53.243 * Math.PI / 180, LON = -9.41;
function sunAt(clockHours) {
  const N = 258;
  const decl = (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI * (284 + N)) / 365);
  const B = (2 * Math.PI * (N - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const solarMin = clockHours * 60 - 60 + 4 * LON + eot;
  const H = ((solarMin / 60 - 12) * 15 * Math.PI) / 180;
  const sinEl = Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(H);
  const el = Math.asin(sinEl);
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(decl) * Math.cos(LAT)) + Math.PI; // from north, clockwise
  const dir = V3(-Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  return { el: (el * 180) / Math.PI, az: (az * 180) / Math.PI, dir };
}
const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const compassName = (az) => COMPASS[Math.round((((az % 360) + 360) % 360) / 22.5) % 16];

// lights
const hemi = new THREE.HemisphereLight(0xdbe8f2, 0x5d6b4c, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 3.0);
sun.castShadow = true;
sun.shadow.mapSize.set(LOW_POWER ? 1024 : 2048, LOW_POWER ? 1024 : 2048);
const SH = 105;
Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 10, far: 700 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.05;
const SUN_TARGET = V3(48, 0, -36);
sun.target.position.copy(SUN_TARGET);
sun.shadow.camera.layers.enable(1); // interiors still cast shadows when the main camera skips them
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog(0xcfdde6, 380, 3600);

const SKY_KEYS = [ // sun elevation (deg) -> palette
  { el: -14, top: '#04070f', hor: '#131b2b', fog: '#0c1220', sun: '#000000', hemiSky: '#1d2a44', hemiGnd: '#0b0e10', hemi: 0.35, sunI: 0, exp: 1.25, cloud: '#1a2130', cloudShade: '#0e131c', night: 1 },
  { el: -5, top: '#1c2948', hor: '#7d6474', fog: '#3b3a4b', sun: '#ff9a5c', hemiSky: '#55617d', hemiGnd: '#2a2b2c', hemi: 0.5, sunI: 0.0, exp: 1.15, cloud: '#5a5466', cloudShade: '#2e2c39', night: 0.55 },
  { el: 1, top: '#42618f', hor: '#efa06c', fog: '#c99a7c', sun: '#ff9f5e', hemiSky: '#a7a6b5', hemiGnd: '#4d4a40', hemi: 0.65, sunI: 1.2, exp: 1.0, cloud: '#f5c49a', cloudShade: '#8b7f8e', night: 0 },
  { el: 8, top: '#5d86b8', hor: '#f0cfa2', fog: '#dcd2bf', sun: '#ffc985', hemiSky: '#c7d3de', hemiGnd: '#5c6146', hemi: 0.8, sunI: 2.3, exp: 1.0, cloud: '#fff0dc', cloudShade: '#a8a6ad', night: 0 },
  { el: 20, top: '#5b8bc2', hor: '#cbdbe5', fog: '#cfdbe3', sun: '#fff0d6', hemiSky: '#d6e4ef', hemiGnd: '#5d6b4c', hemi: 0.95, sunI: 3.0, exp: 1.0, cloud: '#ffffff', cloudShade: '#aab4bf', night: 0 },
  { el: 60, top: '#4f84c2', hor: '#c6d8e5', fog: '#ccdbe5', sun: '#fff6e6', hemiSky: '#d8e6f2', hemiGnd: '#5f6d4d', hemi: 1.0, sunI: 3.3, exp: 1.0, cloud: '#ffffff', cloudShade: '#aeb8c2', night: 0 },
];
const _ca = new THREE.Color(), _cb = new THREE.Color();
function lerpKey(el, f) {
  let i = 0; while (i < SKY_KEYS.length - 2 && el > SKY_KEYS[i + 1].el) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1];
  const t = clamp((el - a.el) / (b.el - a.el), 0, 1);
  const v = (k) => (typeof a[k] === 'number' ? lerp(a[k], b[k], t) : _ca.set(a[k]).lerp(_cb.set(b[k]), t).clone());
  return v(f);
}
let NIGHT = 0, DUSK = 0;
function setTimeOfDay(hours) {
  const s = sunAt(hours);
  const el = s.el;
  skyUniforms.uTop.value.copy(lerpKey(el, 'top'));
  skyUniforms.uHorizon.value.copy(lerpKey(el, 'hor'));
  skyUniforms.uGround.value.copy(lerpKey(el, 'hor')).multiplyScalar(0.7);
  skyUniforms.uSunCol.value.copy(lerpKey(el, 'sun'));
  skyUniforms.uCloudCol.value.copy(lerpKey(el, 'cloud'));
  skyUniforms.uCloudShade.value.copy(lerpKey(el, 'cloudShade'));
  NIGHT = lerpKey(el, 'night');
  skyUniforms.uNight.value = NIGHT;
  skyUniforms.uSunDir.value.copy(s.dir);
  scene.fog.color.copy(lerpKey(el, 'fog'));
  hemi.color.copy(lerpKey(el, 'hemiSky'));
  hemi.groundColor.copy(lerpKey(el, 'hemiGnd'));
  hemi.intensity = lerpKey(el, 'hemi');
  renderer.toneMappingExposure = lerpKey(el, 'exp');
  // the sun light: real sun by day, a cool moon-ish light at night
  const sunI = lerpKey(el, 'sunI');
  if (el > -1) {
    sun.color.copy(lerpKey(el, 'sun'));
    sun.intensity = sunI;
    const d = s.dir.clone(); if (d.y < 0.05) d.y = 0.05; d.normalize();
    sun.position.copy(SUN_TARGET).addScaledVector(d, 400);
  } else {
    sun.color.set('#9fb3d9');
    sun.intensity = 0.35 * NIGHT;
    sun.position.copy(SUN_TARGET).add(V3(-160, 300, 200));
  }
  if (MAT.horizon) MAT.horizon.color.setScalar(1).lerp(new THREE.Color('#25324a'), NIGHT * 0.85);
  // night lighting: windows and lamps
  if (MAT.glass) { MAT.glass.emissiveIntensity = NIGHT * 0.85; }
  if (MAT.lamp) MAT.lamp.emissiveIntensity = NIGHT * 2.2;
  if (MAT.carLights) MAT.carLights.emissiveIntensity = 0.2 + NIGHT * 3;
  // rooms are lit at night: light fittings glow and room surfaces pick up their light
  const dusk = clamp(1 - (el - 2) / 10, 0, 1); DUSK = dusk;
  if (MAT.lightPanel) MAT.lightPanel.emissiveIntensity = 0.55 + 2.4 * dusk;
  if (MAT.furnGlow) MAT.furnGlow.emissiveIntensity = 0.18 + 0.5 * dusk;
  if (typeof INTERIOR_MATS !== 'undefined') for (const m of INTERIOR_MATS) {
    if (!m.userData.em) { m.userData.em = true; m.emissive = m.color.clone().multiplyScalar(m.map ? 0.9 : 1); m.emissiveMap = m.map || null; }
    m.emissiveIntensity = 0.42 * dusk;
  }
  if (MAT.people) MAT.people.emissiveIntensity = 0.45 * dusk; // tinted by each person's own colours
  if (MAT.doorLeaf) MAT.doorLeaf.emissiveIntensity = 0.32 * dusk;
  envDirty = true;
  updateSkyProbe();
  requestShadowUpdate();
  if (typeof glassForInteriors === 'function') glassForInteriors();
  return s;
}
// Sky light for the matte (Lambert) materials: the sky's spherical harmonics, worked out on the CPU from the
// same gradient the sky shader draws. It gives them the soft skylight the shiny materials get from the environment map.
const skyProbe = new THREE.LightProbe(undefined, 0.9);
scene.add(skyProbe);
const SH_DIRS = (() => { const n = 160, out = []; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; out.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); } return out; })();
const _shB = new Array(9).fill(0), _shCol = new THREE.Color(), _shSun = new THREE.Vector3();
function updateSkyProbe() {
  const U = skyUniforms, co = skyProbe.sh.coefficients;
  for (const c of co) c.set(0, 0, 0);
  _shSun.copy(U.uSunDir.value).normalize();
  const sunUp = smoothstep(-0.08, 0.02, _shSun.y);
  for (const d of SH_DIRS) {
    const h = d.y;
    if (h > 0) _shCol.copy(U.uHorizon.value).lerp(U.uTop.value, Math.pow(h, 0.55));
    else _shCol.copy(U.uHorizon.value).lerp(U.uGround.value, smoothstep(0, -0.15, h));
    const s = Math.max(d.dot(_shSun), 0), glow = (Math.pow(s, 12) * 0.22 + Math.pow(s, 3) * 0.06) * sunUp;
    _shCol.r += U.uSunCol.value.r * glow; _shCol.g += U.uSunCol.value.g * glow; _shCol.b += U.uSunCol.value.b * glow;
    if (h > 0) _shCol.lerp(U.uCloudCol.value, 0.3 * smoothstep(0, 0.18, h));
    THREE.SphericalHarmonics3.getBasisAt(d, _shB);
    for (let i = 0; i < 9; i++) { co[i].x += _shCol.r * _shB[i]; co[i].y += _shCol.g * _shB[i]; co[i].z += _shCol.b * _shB[i]; }
  }
  const w = (4 * Math.PI) / SH_DIRS.length;
  for (const c of co) c.multiplyScalar(w);
}
// environment map from the sky (for reflections on glass, metal and water)
let envDirty = true, envRT = null;
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
function updateEnv(skyMesh) {
  if (!envDirty) return;
  envDirty = false;
  const clone = new THREE.Mesh(skyMesh.geometry, skyMesh.material);
  envScene.clear(); envScene.add(clone);
  const rt = pmrem.fromScene(envScene, 0, 1, 7000);
  if (envRT) envRT.dispose();
  envRT = rt;
  scene.environment = rt.texture;
}

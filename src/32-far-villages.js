// ---------------------------------------------------------------------------
// Roads and houses beyond the detailed square, from the map data (far_vec.json)
// ---------------------------------------------------------------------------
// 60,000 houses and 4,150 km of road in three draw calls: near the viewer small houses with gables and slate roofs, and
// ribbons for the roads, picked by 500 m cells; farther off every house is a pale dot, and at night a light. Heights come
// from farY, so everything stands on the drawn ground. Shapes and colours of the houses are typical, not surveyed.
const FARV = { ready: false, cell: 500, x0: -40000, z0: -52000, nx: 200, nz: 216, houses: null, roads: null, capH: IS_TOUCH ? 1200 : 3000, capR: IS_TOUCH ? 2500 : 5000, at: new THREE.Vector3(1e9, 0, 0), dir: new THREE.Vector3(),
  U: Object.assign({}, FAR.U, { uR: { value: 0 }, uRr: { value: 0 }, uPx: { value: 0.001 }, uNight: skyUniforms.uNight }) };
const FARV_RAY = `
uniform float uR, uRr, uPx, uNight; varying vec3 vRay;
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void put(vec3 ray, float k) { vRay = ray; float d = length(ray); gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * (ray * (1. - min(.003 + k / d, .25))), 1.); }   // drawn a little nearer than it is: the coarser far ground must not swallow it
`;
const HOUSE_VERT = FARV_RAY + `
attribute vec3 aPos; attribute vec4 aBox;             // where; long side, short side (dm), direction of the long side (1/100 degree), kind
varying vec3 vN, vC; varying vec4 vW;                 // vW: metres along the wall, metres up it, eaves height (0 = roof), a number of its own
void main() {
  float w = aBox.x * .1, d = aBox.y * .1, a = radians(aBox.z * .01), k = aBox.w, r = rnd(aPos.xz), q = rnd(aPos.zx + 7.), big = step(15., d);
  float eave = k < .5 ? (r > .62 ? 5.2 : 2.8) : k < 1.5 ? 2.7 : k < 2.5 ? 5. : k < 3.5 ? 6.5 : k < 4.5 ? 5.6 : k < 5.5 ? 4.2 : 7., rise = d * mix(k > .5 && k < 2.5 || k > 5.5 ? .18 : .40, .10, big);
  float s = 1. - smoothstep(.85, 1., length(aPos.xz - cameraPosition.xz) / uR), y = position.y < .5 ? -2.5 : (position.y < 1.5 ? eave : eave + rise) * s, roof = uv.x;
  vec3 o = vec3(position.x * w, 0., position.z * d), n = roof > .5 ? normalize(vec3(0., d * .5, normal.z * rise)) : normal; float c = cos(a), t = sin(a);
  vN = vec3(n.x * c - n.z * t, n.y, n.x * t + n.z * c);
  vec3 wall = q < .55 ? vec3(.74, .73, .70) : q < .8 ? vec3(.62, .56, .44) : vec3(.42, .43, .43), top = r < .86 ? vec3(.055, .06, .07) : vec3(.13, .07, .05);
  if (k > .5 && k < 1.5) { wall = q < .5 ? vec3(.30, .30, .29) : vec3(.50, .49, .46); top = q < .4 ? vec3(.10, .15, .12) : vec3(.20, .21, .21); }
  if (k > 2.5 && k < 3.5) wall = vec3(.27, .26, .24);
  if (k > 5.5 || k > 1.5 && k < 2.5) top = vec3(.24, .25, .26);
  vC = roof > .5 ? top : wall; vW = vec4(abs(normal.x) > .5 ? o.z : o.x, y, roof > .5 ? 0. : eave, r + q);
  put(aPos + vec3(o.x * c - o.z * t, y, o.x * t + o.z * c) - cameraPosition, .4);
}
`;
const HOUSE_FRAG = HAZE_GLSL + FAR_LIGHT + `
uniform float uNight; varying vec3 vRay, vN, vC; varying vec4 vW;
void main() {
  vec3 N = normalize(vN), c = vC; float f = max(fwidth(vW.x), fwidth(vW.y)), near = 1. - smoothstep(.2, .7, f); vec3 glow = vec3(0.);
  if (vW.z > 0.) { // windows, dark by day and some of them lit at night
    float i = floor(vW.x / 3.1), u = abs(fract(vW.x / 3.1) - .5) * 3.1, e = .06 + f * .5, y = vW.y > 3.3 ? vW.y - 2.7 : vW.y;
    float win = (1. - smoothstep(.55 - e, .55 + e, u)) * smoothstep(1. - e, 1. + e, y) * (1. - smoothstep(2.15 - e, 2.15 + e, y)) * step(vW.y, vW.z - .3), on = step(.45, fract(vW.w * 7.31 + i * .37 + step(3.3, vW.y) * .53));
    win = mix(.12, win, near); on = mix(.55, on, near); c = mix(c, vec3(.05, .06, .07), win); glow = vec3(1., .62, .28) * win * on * uNight * .9;
  }
  gl_FragColor = vec4(c * (irr(N) + uSunE * max(dot(N, uSunL), 0.)) * INV_PI + glow, 1.);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = hazeOver(gl_FragColor.rgb, vRay);
  #include <colorspace_fragment>
}
`;
const DOT_VERT = FARV_RAY + `
varying vec3 vC; varying vec2 vA;                     // how much of the picture dot it fills, how much of that is roof
` + FAR_LIGHT + `
void main() {
  vec3 ray = position - cameraPosition; ray.y += 2.5; float d = length(ray), s = 11. / (d * uPx), r = rnd(position.xz), day = min(s * s, 1.) * .85, lit = step(.4, r) * clamp(.25 + s * .8, 0., 1.);
  float a = mix(day, lit, uNight) * smoothstep(.85 * uR, uR + 1., length(ray.xz));
  vC = mix(vec3(.55, .54, .51) * (irr(vec3(0., .7, .7)) + uSunE * (.25 + .5 * max(uSunL.y, 0.))) * INV_PI, vec3(1., .64, .30) * 1.1, uNight * step(.4, r)); vA = vec2(a, step(2.5, s));
  put(ray, 4.); gl_PointSize = clamp(s, 1., 14.); if (a < .03) gl_Position = vec4(2., 2., 2., 1.);
}
`;
const DOT_FRAG = HAZE_GLSL + `
uniform float uNight; varying vec3 vRay, vC; varying vec2 vA;
void main() {
  gl_FragColor = vec4(vC * mix(1., gl_PointCoord.y < .5 ? .25 : 1.25, vA.y * (1. - uNight)), vA.x);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = hazeOver(gl_FragColor.rgb, vRay);
  #include <colorspace_fragment>
}
`;
const ROAD_VERT = FARV_RAY + `
attribute vec3 aA, aB; attribute float aW; varying vec2 vA;
void main() {
  vec3 A = aA - cameraPosition, B = aB - cameraPosition, u = normalize(vec3(B.x - A.x + 1e-4, 0., B.z - A.z)), c = mix(A, B, position.x); float h = aW * .5, e = max(h + .3, length(c) * uPx * .8);
  vA = vec2(position.y * e / h, h / e * (1. - smoothstep(.75, 1., length(c.xz) / uRr)));
  put(c + vec3(-u.z, 0., u.x) * position.y * e + u * (position.x * 2. - 1.) * h * .7 + vec3(0., .15, 0.), 1.2);
}
`;
const ROAD_FRAG = HAZE_GLSL + FAR_LIGHT + `
varying vec3 vRay; varying vec2 vA;
void main() {
  float x = abs(vA.x), f = fwidth(x), a = vA.y * (f > .8 ? 1. : 1. - smoothstep(1. - f, 1. + f, x)); if (a < .02) discard;
  gl_FragColor = vec4(vec3(.155, .152, .148) * (irr(vec3(0., 1., 0.)) + uSunE * max(uSunL.y, 0.)) * INV_PI, a);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = hazeOver(gl_FragColor.rgb, vRay);
  #include <colorspace_fragment>
}
`;
function houseGeometry() { // x along the long side, z across, y: 0 below the ground, 1 eaves, 2 ridge; uv.x = 1 on the roof
  const p = [], n = [], u = [], ix = [], face = (pts, nx, nz, roof) => { const b = p.length / 3; for (const q of pts) { p.push(...q); n.push(nx, 0, nz); u.push(roof, 0); } for (let i = 2; i < pts.length; i++) ix.push(b, b + i - 1, b + i); };
  for (const s of [1, -1]) {
    const h = s * 0.5;
    face([[-h, 0, h], [h, 0, h], [h, 1, h], [-h, 1, h]], 0, s, 0); face([[-h, 1, h], [h, 1, h], [h, 2, 0], [-h, 2, 0]], 0, s, 1);
    face([[h, 0, h], [h, 0, -h], [h, 1, -h], [h, 2, 0], [h, 1, h]], s, 0, 0);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  return g;
}
// sorts n things into the 500 m cells: start[c]..start[c + 1] are the places in `order` of the things in cell c
function cellSort(n, x, z) {
  const V = FARV, cells = V.nx * V.nz, start = new Int32Array(cells + 1), of = new Int32Array(n), order = new Int32Array(n);
  for (let k = 0; k < n; k++) { const c = of[k] = clamp(Math.floor((z(k) - V.z0) / V.cell), 0, V.nz - 1) * V.nx + clamp(Math.floor((x(k) - V.x0) / V.cell), 0, V.nx - 1); start[c + 1]++; }
  for (let c = 0; c < cells; c++) start[c + 1] += start[c];
  const next = start.slice(); for (let k = 0; k < n; k++) order[next[of[k]]++] = k;
  return { start, order };
}
async function loadFarVillages() {
  const V = FARV, b = WGRID.far_dem && await worldBlob('far_vec', true); if (!b) return;
  // the long list of house numbers is read in small pieces: parsing the whole file at once would hold up a frame
  const txt = new TextDecoder().decode(b), i0 = txt.indexOf('"buildings":[') + 13, i1 = txt.indexOf(']', i0), B = new Int32Array(Math.ceil((i1 - i0 + 1) / 2)); let nb = 0;
  await nextFrame(); SLICE.t = performance.now();
  const data = JSON.parse(txt.slice(0, i0) + txt.slice(i1)); await nextFrame(); SLICE.t = performance.now();
  { let v = 0, neg = false; await sliced(Math.ceil((i1 - i0) / 8192), (k) => { for (let i = i0 + k * 8192, e = Math.min(i1, i + 8192); i < e; i++) { const c = txt.charCodeAt(i); if (c === 44) { B[nb++] = neg ? -v : v; v = 0; neg = false; } else if (c === 45) neg = true; else if (c > 47 && c < 58) v = v * 10 + c - 48; } }); if (i1 > i0) B[nb++] = neg ? -v : v; }
  const n = Math.floor(nb / 6);
  // houses
  const X = new Float32Array(n), Z = new Float32Array(n); for (let k = 0, x = 0, z = 0; k < n; k++) { X[k] = x += B[k * 6]; Z[k] = z += B[k * 6 + 1]; }
  const H = cellSort(n, (k) => X[k], (k) => Z[k]), P = new Float32Array(n * 3), Q = new Int16Array(n * 4); await SLICE.rest();
  await sliced(Math.ceil(n / 64), (j) => { for (let o = j * 64, e = Math.min(n, o + 64); o < e; o++) { const k = H.order[o]; P[o * 3] = X[k]; P[o * 3 + 1] = farY(X[k], Z[k]); P[o * 3 + 2] = Z[k]; for (let i = 0; i < 4; i++) Q[o * 4 + i] = Math.min(B[k * 6 + 2 + i], 32000); } });
  V.houses = { start: H.start, P, Q };
  // roads, in pieces short enough to follow the ground; over water they run on a causeway
  const S = [], yAt = (x, z) => { const y = farY(x, z), s = SEA_Y - GEO.drop(x, z); return y < s + 1.6 ? s + 1.6 : y; };
  await sliced(data.roads.length, (j) => {
    const r = data.roads[j], p = r.p; let x = p[0], z = p[1], y = yAt(x, z);
    for (let i = 2; i < p.length; i += 2) { const m = Math.max(1, Math.ceil(Math.hypot(p[i], p[i + 1]) / 90)); for (let q = 1; q <= m; q++) { const x1 = x + p[i] / m, z1 = z + p[i + 1] / m, y1 = yAt(x1, z1); S.push(x, y, z, x1, y1, z1, r.w); x = x1; z = z1; y = y1; } }
  });
  await SLICE.rest(0);
  const m = S.length / 7, R = cellSort(m, (k) => (S[k * 7] + S[k * 7 + 3]) / 2, (k) => (S[k * 7 + 2] + S[k * 7 + 5]) / 2), T = new Float32Array(m * 7); await SLICE.rest();
  for (let o = 0; o < m; o++) for (let i = 0, k = R.order[o] * 7; i < 7; i++) T[o * 7 + i] = S[k + i];
  V.roads = { start: R.start, T };
  // meshes
  const add = (g, vert, frag, name, order, o) => {
    g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 1e6); const mat = new THREE.ShaderMaterial(Object.assign({ name, uniforms: V.U, vertexShader: vert, fragmentShader: frag, fog: false }, o));
    const mesh = o.points ? new THREE.Points(g, mat) : new THREE.Mesh(g, mat); mesh.name = name; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.renderOrder = order; mesh.visible = false; FAR.scene.add(mesh); return mesh;
  };
  const inst = (arr, size) => { const a = new THREE.InstancedBufferAttribute(arr, size); a.setUsage(THREE.DynamicDrawUsage); return a; }, blend = { transparent: true, depthWrite: false };
  const gh = houseGeometry(); gh.setAttribute('aPos', V.hP = inst(new Float32Array(V.capH * 3), 3)); gh.setAttribute('aBox', V.hQ = inst(new Int16Array(V.capH * 4), 4)); gh.instanceCount = 0;
  V.hMesh = add(gh, HOUSE_VERT, HOUSE_FRAG, 'far_houses', 0, {});
  const gr = new THREE.InstancedBufferGeometry(); gr.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3)); gr.setIndex([0, 2, 1, 1, 2, 3]);
  V.rB = new THREE.InstancedInterleavedBuffer(new Float32Array(V.capR * 7), 7); V.rB.setUsage(THREE.DynamicDrawUsage); ['aA', 'aB', 'aW'].forEach((k, i) => gr.setAttribute(k, new THREE.InterleavedBufferAttribute(V.rB, i < 2 ? 3 : 1, i * 3))); gr.instanceCount = 0;
  V.rMesh = add(gr, ROAD_VERT, ROAD_FRAG, 'far_roads', 1, Object.assign({ side: THREE.DoubleSide }, blend));
  const gd = new THREE.BufferGeometry(), step = IS_TOUCH ? 3 : 1; let D = P; if (step > 1) { D = new Float32Array(Math.floor(n / step) * 3); for (let k = 0; k < D.length / 3; k++) for (let i = 0; i < 3; i++) D[k * 3 + i] = P[k * step * 3 + i]; }
  gd.setAttribute('position', new THREE.BufferAttribute(D, 3)); V.dMesh = add(gd, DOT_VERT, DOT_FRAG, 'far_house_dots', 2, Object.assign({ points: true }, blend));
  await renderer.compileAsync(FAR.scene, FAR.camera); V.dMesh.visible = V.ready = true; // drawn once the shaders are ready
}
HOOK.world.push(loadFarVillages);

// every frame: pick the houses and roads round the viewer again after 150 m or a turn of ten degrees
function villageFrame(cam, H) {
  const V = FARV; if (!V.ready) return;
  V.U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / renderer.domElement.height;
  cam.getWorldDirection(_fDir);
  if (V.at.distanceToSquared(cam.position) < 22500 && V.dir.dot(_fDir) > 0.985) return;
  V.at.copy(cam.position); V.dir.copy(_fDir);
  const h = Math.hypot(_fDir.x, _fDir.z), wide = h < 0.75 ? -2 : Math.cos(Math.min(Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.4, 3)); // looking down: all round
  const nH = pickCells(V.houses.start, V.houses.P, 3, V.hP.array, V.houses.Q, V.hQ.array, H > 2200 ? 0 : V.capH, h, wide); V.U.uR.value = _pick.R; V.hMesh.geometry.instanceCount = nH; V.hMesh.visible = nH > 0; V.hP.needsUpdate = V.hQ.needsUpdate = true;
  const nR = pickCells(V.roads.start, V.roads.T, 7, V.rB.array, null, null, V.capR, h, wide); V.U.uRr.value = _pick.R; V.rMesh.geometry.instanceCount = nR; V.rMesh.visible = nR > 0; V.rB.needsUpdate = true;
}
const _pick = { R: 0 };
function pickCells(start, A, sa, outA, B, outB, cap, h, wide) { // copies whole cells, ring by ring, until the room is used up; _pick.R: complete to this distance
  const V = FARV, x = V.at.x, z = V.at.z, cx = Math.floor((x - V.x0) / V.cell), cz = Math.floor((z - V.z0) / V.cell); let n = 0;
  for (let r = 0; r <= 13; r++) {
    for (let j = cz - r; j <= cz + r; j++) {
      if (j < 0 || j >= V.nz) continue;
      const edge = j === cz - r || j === cz + r;
      for (let i = cx - r; i <= cx + r; i += edge ? 1 : Math.max(2 * r, 1)) {
        if (i < 0 || i >= V.nx) continue;
        const c = j * V.nx + i, a = start[c], b = start[c + 1]; if (a === b) continue;
        if (r > 1) { const dx = V.x0 + (i + 0.5) * V.cell - x, dz = V.z0 + (j + 0.5) * V.cell - z; if ((dx * V.dir.x + dz * V.dir.z) / (Math.hypot(dx, dz) * h) < wide) continue; } // behind the viewer
        if (n + b - a > cap) { _pick.R = Math.max(r * V.cell - V.cell, 250); return n; }
        for (let k = a * sa, o = n * sa, e = b * sa; k < e; k++, o++) outA[o] = A[k];
        if (B) for (let k = a * 4, o = n * 4, e = b * 4; k < e; k++, o++) outB[o] = B[k];
        n += b - a;
      }
    }
  }
  _pick.R = 6200; return n;
}

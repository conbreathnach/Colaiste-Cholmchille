// ---------------------------------------------------------------------------
// Figures, part 2: the shared meshes and their shader, what a person looks like, poses, and which figures to draw
// ---------------------------------------------------------------------------
const FIG = { max: 0, meshes: [], shape: null, pose: null, who: null, P: null, W: null, poseNew: false, whoNew: false, drawn: 0, map: null };
const PROW = POSE_W * 4, PJ = NBONE * 8; // floats per person in the pose texture; the part that holds the bones
const FIG_NEAR = LOW_POWER ? 7 : 10, FIG_MID = LOW_POWER ? 20 : 28; // detailed figures up to here, simpler ones, then the plain ones

// ---- meshes and shader ----------------------------------------------------------------------------------------------
const FIG_HEAD = `
attribute vec4 aBind; attribute vec3 aSrc; attribute float aPid;
uniform highp sampler2D uShape, uPose, uWho; varying float vLit;
vec3 qRot(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }`;
// aBind: joint A, joint B, colour zone, atlas cell kind; aSrc: texel of the first variant, vertices per variant, part
const FIG_MAIN = `
int fp = int(aPid + 0.5);
vec4 fv = texelFetch(uWho, ivec2(0, fp), 0);
int fk = int(aSrc.x + dot(fv, vec4(equal(vec4(aSrc.z), vec4(0.0, 1.0, 2.0, 3.0)))) * aSrc.y + 0.5) * 2;
vec4 s0 = texelFetch(uShape, ivec2(fk & ${SHAPE_W - 1}, fk / ${SHAPE_W}), 0), s1 = texelFetch(uShape, ivec2((fk + 1) & ${SHAPE_W - 1}, fk / ${SHAPE_W}), 0);
int ja = int(aBind.x + 0.5) * 2, jb = int(aBind.y + 0.5) * 2, fz = int(aBind.z + 0.5), fu = int(aBind.w + 0.5);
vec4 qa = texelFetch(uPose, ivec2(ja, fp), 0), qb = texelFetch(uPose, ivec2(jb, fp), 0), jt = texelFetch(uPose, ivec2(jb + 1, fp), 0);
if (dot(qa, qb) < 0.0) qa = -qa;
vec4 fq = normalize(mix(qa, qb, s0.w)), rt = texelFetch(uPose, ivec2(${NBONE * 2}, fp), 0), ry = texelFetch(uPose, ivec2(${NBONE * 2 + 1}, fp), 0);
vec3 figP = (jt.xyz + qRot(fq, s0.xyz * jt.w)) * rt.w, figN = qRot(fq, s1.xyz); vLit = ry.w;
figP = rt.xyz + vec3(ry.y * figP.x + ry.x * figP.z, figP.y, ry.y * figP.z - ry.x * figP.x);
figN = vec3(ry.y * figN.x + ry.x * figN.z, figN.y, ry.y * figN.z - ry.x * figN.x);
vec4 fo = texelFetch(uWho, ivec2(1 + fu / 2, fp), 0);
vMapUv = uv + ((fu & 1) == 0 ? fo.xy : fo.zw);`;
function figureTexture(data, w, h, type) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, type);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}
function makeFigures(max) {
  const sets = [[BODY, buildBody], [HAIR_STYLES, buildHair], [BAGS, buildBag], [HELD, buildHeld]], tx = [], geos = [];
  LODS.forEach((L, lod) => {
    const pos = [], uv = [], bind = [], src = [], idx = [];
    sets.forEach(([list, build], part) => {
      const V = list.map((v) => build(v, lod)), n = V[0].n, base = tx.length / 8, v0 = pos.length / 3;
      if (!n) return;
      for (const M of V) for (let i = 0; i < n; i++) tx.push(M.off[3 * i], M.off[3 * i + 1], M.off[3 * i + 2], M.w[i], M.nor[3 * i], M.nor[3 * i + 1], M.nor[3 * i + 2], M.ao[i]);
      V[0].grids.forEach((g, k) => { // one topology for all: each grid from the first variant that has it (the others keep it folded up)
        const M = V.find((q) => q.grids[k].solid) || V[0], a = M.grids[k], b = M.grids[k + 1] || { v: n, i: M.idx.length };
        for (let i = a.v; i < b.v; i++) { pos.push(M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]); uv.push(M.uv[2 * i], M.uv[2 * i + 1]); bind.push(M.bind[4 * i], M.bind[4 * i + 1], M.bind[4 * i + 2], M.bind[4 * i + 3]); src.push(base + i, n, part); }
        for (let i = a.i; i < b.i; i++) idx.push(M.idx[i] + v0);
      });
    });
    const g = new THREE.InstancedBufferGeometry(), at = (name, arr, n) => g.setAttribute(name, new THREE.Float32BufferAttribute(arr, n));
    at('position', pos, 3); at('uv', uv, 2); at('aBind', bind, 4); at('aSrc', src, 3); g.setIndex(idx); g.instanceCount = 0;
    g.setAttribute('aPid', new THREE.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage));
    geos.push(g);
  });
  const rows = Math.ceil(tx.length / 4 / SHAPE_W), sh = new Uint16Array(rows * SHAPE_W * 4);
  for (let i = 0; i < tx.length; i++) sh[i] = THREE.DataUtils.toHalfFloat(tx[i]);
  FIG.max = max; FIG.shape = figureTexture(sh, SHAPE_W, rows, THREE.HalfFloatType);
  FIG.P = new Float32Array(max * PROW); FIG.pose = figureTexture(FIG.P, POSE_W, max, THREE.FloatType);
  FIG.W = new Float32Array(max * WHO_W * 4); FIG.who = figureTexture(FIG.W, WHO_W, max, THREE.FloatType);
  FIG.map = figureAtlas();
  const m = new THREE.MeshLambertMaterial({ map: FIG.map, vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0 }); m.name = 'People';
  m.onBeforeCompile = (s) => {
    s.uniforms.uShape = { value: FIG.shape }; s.uniforms.uPose = { value: FIG.pose }; s.uniforms.uWho = { value: FIG.who };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + FIG_HEAD).replace('#include <uv_vertex>', FIG_MAIN)
      .replace('#include <color_vertex>', `vColor = texelFetch(uWho, ivec2(5 + fz, fp), 0).rgb * s1.w;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = figN;').replace('#include <begin_vertex>', 'vec3 transformed = figP;');
    // the picture lies over the colour of the zone; at dusk the people indoors glow a little in their own colours, like the lit rooms, those outside hardly
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLit;').replace('#include <map_fragment>', 'vec4 ink = texture2D(map, vMapUv); diffuseColor.rgb = mix(vColor, ink.rgb, ink.a);')
      .replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb * vLit;');
  };
  m.customProgramCacheKey = () => 'figure';
  MAT.people = m;
  ['near', 'mid', 'far'].forEach((k, i) => {
    const o = new THREE.Mesh(geos[i], m);
    o.name = 'People_' + k; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.raycast = () => {}; o.visible = false;
    PM[k] = o; FIG.meshes.push(o); G.actors.add(o);
  });
  PM.blob = shadeMesh(max); G.actors.add(PM.blob);
}
// makes room for person number i: the pictures that hold everyone's pose and clothes grow with the crowd, so it can never
// outgrow them (a fixed size once stopped the whole page on every computer that shows the full crowd)
function roomForPerson(i) {
  if (i < FIG.max) return;
  const max = Math.max(i + 1, Math.ceil((FIG.max * 1.4) / 64) * 64);
  const grow = (t, old, w) => { const data = new Float32Array(max * w * 4); data.set(old); t.dispose(); t.image = { data, width: w, height: max }; t.needsUpdate = true; return data; };
  FIG.P = grow(FIG.pose, FIG.P, POSE_W); FIG.W = grow(FIG.who, FIG.W, WHO_W); FIG.max = max;
  for (const g of [...FIG.meshes.map((m) => m.geometry), PM.blob.geometry]) g.setAttribute('aPid', new THREE.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage));
}
// what people do to the ground: a soft dark patch under the feet, and out of doors a shadow lying away from the sun,
// left out where the building or a tree already shades the ground
function shadeMesh(max) {
  const g = new THREE.InstancedBufferGeometry(), c = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
  g.setAttribute('position', new THREE.Float32BufferAttribute([...c, ...c].flatMap(([x, y], i) => [x, y, i < 4 ? 0 : 1]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.instanceCount = 0;
  g.setAttribute('aPid', new THREE.InstancedBufferAttribute(new Float32Array(max), 1).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.ShadowMaterial({ color: 0x0a0f0d, transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide });
  const a = ATL.shade, S = ATL.S; m.userData.sun = { value: new THREE.Vector4(0, 0, 1, 0) }; // direction on the ground, length per metre of height, strength
  m.onBeforeCompile = (s) => {
    s.uniforms.uPose = { value: FIG.pose }; s.uniforms.uInk = { value: FIG.map }; s.uniforms.uSun = m.userData.sun;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float aPid; uniform highp sampler2D uPose; uniform vec4 uSun; varying vec3 vShade; varying float vDark;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `int fp = int(aPid + 0.5); vec4 rt = texelFetch(uPose, ivec2(${NBONE * 2}, fp), 0); vDark = texelFetch(uPose, ivec2(${NBONE * 2 + 1}, fp), 0).z;
vec2 q = position.z < 0.5 ? (position.xy * vec2(1.0, 2.0) - vec2(0.0, 1.0)) * 0.36 : uSun.xy * (position.y * 1.04 - 0.04) * uSun.z * 1.72 + vec2(-uSun.y, uSun.x) * position.x * 0.34;
vec3 transformed = vec3(rt.x + q.x * rt.w, rt.y + 0.012 + 0.006 * position.z, rt.z + q.y * rt.w); vShade = position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uInk; uniform vec4 uSun; varying vec3 vShade; varying float vDark;')
      .replace('opacity * ( 1.0 - getShadowMask() )', `opacity * (vShade.z < 0.5 ? 0.5 * pow(max(0.0, 1.0 - dot(vShade.xy * vec2(1.0, 2.0) - vec2(0.0, 1.0), vShade.xy * vec2(1.0, 2.0) - vec2(0.0, 1.0))), 1.6)
        : uSun.w * getShadowMask() * texture2D(uInk, vec2(${(a[0] + 2) / S} + (vShade.x * 0.5 + 0.5) * ${(a[2] - 4) / S}, ${1 - (a[1] + a[3] - 2) / S} + vShade.y * ${(a[3] - 4) / S})).a) * vDark`);
  };
  m.customProgramCacheKey = () => 'figureShade';
  MAT.peopleBlob = m;
  const o = new THREE.Mesh(g, m); o.name = 'People_shade'; o.frustumCulled = false; o.receiveShadow = true; o.raycast = () => {}; o.visible = false; o.renderOrder = 1;
  return o;
}

// ---- looks --------------------------------------------------------------------------------------------------------------
const PAL = {
  fair: ['#e3b9a2', '#dcab8f', '#e8c3ae', '#d4a084', '#dfb199'], tan: ['#c4926b', '#b5815b'], deep: ['#80533a', '#66412c', '#95684a'],
  brown: ['#3d2a1e', '#4b3424', '#5d412c', '#33241b'], dark: ['#1f1713', '#171210', '#291e18'], blond: ['#a07a49', '#8a673f', '#b8925c'], ginger: ['#8a4322', '#a2542c', '#71381f'], grey: ['#8f8b86', '#6e6965', '#aaa6a0'],
  navy: ['#1f2c50', '#1c294b', '#232f55'], leg: ['#565b63', '#4d5259', '#5f646b', '#464a51'], tights: ['#22242b', '#1c1e24', '#27304a'], shoe: ['#191919', '#1f1c1a', '#26211e'],
  runner: ['#aeb2b8', '#2a2c31', '#a8342c', '#2f5fa8', '#d9d9d5', '#3b7d5a'], bag: ['#26292f', '#6e2530', '#24456b', '#3d5a3a', '#a2592a', '#3d3f66', '#2d6a6e', '#141518'],
  shirt: ['#7ea0c4', '#e4e6e8', '#93b59c', '#b98a94', '#5b7396', '#cfc7b2'], blazer: ['#2b3038', '#3a4258', '#54483c', '#46525a', '#6b3a40'], knit: ['#7d2f3a', '#3b6b8c', '#2f5d46', '#b0843f', '#6b5c8f', '#8a9099', '#9c5a3e'],
  chino: ['#2c3547', '#8b7a5e', '#3f4347', '#59503f', '#23262b'], jeans: ['#34486b', '#2a3a57', '#4a6184'], scarf: ['#1f2c50', '#2a2a30', '#d9d3c7', '#5a4a6b', '#6b3040'],
};
// face picture, hair and skin that go together
const BOYS = [[0, 'brown', 'fair'], [0, 'brown', 'fair'], [0, 'dark', 'fair'], [1, 'dark', 'fair'], [1, 'dark', 'tan'], [2, 'ginger', 'fair'], [2, 'blond', 'fair'], [3, 'brown', 'fair'], [9, 'dark', 'deep']];
const GIRLS = [[4, 'dark', 'fair'], [4, 'brown', 'fair'], [5, 'blond', 'fair'], [5, 'blond', 'fair'], [6, 'ginger', 'fair'], [6, 'brown', 'fair'], [7, 'brown', 'fair'], [8, 'dark', 'tan'], [8, 'dark', 'deep']];
const MEN = [[10, 'brown', 'fair'], [11, 'dark', 'fair'], [12, 'grey', 'fair'], [10, 'dark', 'tan']], WOMEN = [[13, 'brown', 'fair'], [14, 'dark', 'fair'], [15, 'grey', 'fair'], [13, 'blond', 'fair'], [14, 'dark', 'tan']];
const HAIR_BOY = ['crop', 'crop', 'crop', 'fringe', 'fringe', 'parted', 'parted', 'curls'], HAIR_GIRL = ['pony', 'pony', 'pony', 'long', 'long', 'bob', 'bob', 'bun', 'wavy', 'wavy', 'curlyLong'];
const HAIR_MAN = ['crop', 'crop', 'parted', 'curls'], HAIR_WOMAN = ['bob', 'bob', 'long', 'wavy', 'bun', 'pony'];
const HEIGHT = { m: [1.53, 1.61, 1.68, 1.73, 1.76, 1.78], f: [1.54, 1.59, 1.62, 1.64, 1.65, 1.66] }; // by school year, 1 to 6
// kit: 'uniform', 'pe' (T-shirt, shorts or leggings), 'bib' (with o.top as its colour), 'staff', 'warden'
function dressPerson(p, o) {
  const student = p.student, kit = o.kit || (student ? 'uniform' : 'staff'), f = o.female ?? rnd() < (kit === 'warden' ? 0 : 0.5), pal = (k) => pick(PAL[k]);
  let [face, hairC, skinC] = o.face !== undefined ? (student ? (f ? GIRLS : BOYS) : f ? WOMEN : MEN)[o.face] : pick(student ? (f ? GIRLS : BOYS) : f ? WOMEN : MEN);
  const year = o.year || 1 + Math.floor(rnd() * 6), H = o.height || (student ? clamp(HEIGHT[f ? 'f' : 'm'][year - 1] + rr(-0.075, 0.075), 1.45, 1.85) : f ? rr(1.58, 1.74) : rr(1.7, 1.87));
  let hair = o.hair || (student ? pick(f ? HAIR_GIRL : HAIR_BOY) : pick(f ? HAIR_WOMAN : hairC === 'grey' ? ['thin', 'crop', 'parted'] : HAIR_MAN)), body, bodySit, torso, sleeve = 0, leg = 0, shoe = 0;
  if (!o.hair && face === 8 && kit !== 'pe' && rnd() < 0.4) hair = 'hijab';
  if (!o.hair && !f && skinC === 'deep') hair = pick(['curls', 'crop']);
  if (!o.hair && !f && o.hat && rnd() < 0.14) hair = pick(['beanie', 'cap']);
  if (o.face === undefined && !o.hair && (p.kind === 'sit' || p.kind === 'idle') && (hair === 'hijab' || !HAIR_STYLES[hairId(hair)].cloth)) { // not the face or the hair of the person beside them (own dice, so everybody else stays the same)
    const near = PEOPLE.filter((q) => q !== p && q.f === f && q.hairC && Math.abs(q.y - p.y) < 2 && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < 2.9), R = mulberry32(p.i * 97 + 5), any = (A) => A[Math.floor(R() * A.length)];
    for (let k = 0; k < 30 && near.some((q) => (q.hair === hair && (q.hairC === hairC || hair === 'hijab')) || (k < 20 && q.face === face)); k++) { [face, hairC, skinC] = any(student ? (f ? GIRLS : BOYS) : f ? WOMEN : MEN); hair = !f && skinC === 'deep' ? any(['curls', 'crop']) : student ? any(f ? HAIR_GIRL : HAIR_BOY) : any(f ? HAIR_WOMAN : hairC === 'grey' ? ['thin', 'crop', 'parted'] : HAIR_MAN); }
  }
  const skin = pal(skinC), c = { skin, hair: pal(hairC), top: pal('navy'), collar: '#e9ebee', sleeve: null, bottom: pal('leg'), shin: null, shoe: pal('shoe'), bag: pal('bag'), held: '#1a1c20' };
  if (kit === 'uniform') {
    const skirt = f && (o.skirt ?? rnd() < 0.55);
    body = !f ? 'boy' : skirt ? 'girlSkirt' : 'girlTrousers'; bodySit = skirt ? 'girlSkirtSit' : body; torso = rnd() < 0.74 ? TORSO.jumper : TORSO.polo;
    if (torso === TORSO.polo) c.collar = SHIRT_BLUE; if (skirt) { c.shin = pal('tights'); leg = 2; }
  } else if (kit === 'pe' || kit === 'bib') {
    body = f ? 'girlPE' : 'boyPE'; torso = kit === 'bib' ? TORSO.bib : TORSO.pe; sleeve = 2; leg = f ? 3 : 4; shoe = 1;
    c.top = o.top || '#e6e8ea'; c.collar = kit === 'bib' ? '#e9ebec' : '#1f2c50'; c.sleeve = skin; c.bottom = f ? '#1d2745' : '#22325c'; c.shin = f ? c.bottom : skin; c.shoe = pal('runner');
    if (f && !o.hair && hair !== 'bun') hair = 'pony';
  } else if (kit === 'warden') { body = 'coat'; torso = TORSO.hivis; sleeve = 3; c.top = '#cfdc1c'; c.collar = '#1d2a4d'; c.bottom = '#23262c'; hair = 'cap'; c.hair = '#cfdc1c'; } else {
    const skirt = f && (o.skirt ?? rnd() < 0.35), w = rnd();
    body = f ? (skirt ? 'womanSkirt' : 'woman') : rnd() < 0.3 ? 'manBig' : 'man'; bodySit = skirt ? 'womanSkirtSit' : body;
    if (w < 0.38) { torso = TORSO.shirt; sleeve = 1; c.top = pal('shirt'); c.collar = c.top; } else if (w < 0.68) { torso = TORSO.blazer; sleeve = 4; c.top = pal('blazer'); } else { torso = f ? TORSO.cardigan : TORSO.shirt; c.top = pal('knit'); c.collar = f ? '#e6dfd2' : '#dfe4ea'; }
    if (skirt) { c.bottom = pick(['#2b3038', '#4a3b46', '#5c4a38', '#2f4a4a']); c.shin = pal('tights'); leg = 2; } else { const q = rnd(); leg = q < 0.45 ? 5 : q < 0.7 ? 0 : 1; c.bottom = pal(leg === 1 ? 'jeans' : 'chino'); }
    c.shoe = pick(['#2b1f18', '#191919', '#4a3322', '#3a3d42']);
  }
  const S = HAIR_STYLES[hairId(hair)];
  if (hair === 'hijab') c.hair = student ? pick(PAL.scarf.slice(0, 3)) : pal('scarf'); else if (S.cloth && kit !== 'warden') c.hair = pick(['#23283a', '#5a2f35', '#3c4247', '#1f3f36']);
  c.sleeve = c.sleeve || c.top; c.shin = c.shin || c.bottom;
  Object.assign(p, { f, H, s: H / 1.7, hk: clamp(1 + (1.7 - H) * 0.35, 0.96, 1.09), body, bodySit: bodySit || body, T: BODY[bodyId(body)], face, hair, hairC, year, kit });
  const W = FIG.W, at = p.i * WHO_W * 4, off = (k, px, py) => { const q = at + 4 + Math.floor(k / 2) * 4 + (k & 1) * 2; W[q] = px / ATL.S; W[q + 1] = -py / ATL.S; };
  figureParts(p, bodyId(p.kind === 'sit' ? p.bodySit : body), hairId(hair), p.hasBag ? 1 + (p.i % 2) : 0, p.held || 0);
  off(UVK.face, (face % 8) * 128, Math.floor(face / 8) * 176); off(UVK.torso, torso * 128, 0); off(UVK.sleeve, sleeve * 64, 0); off(UVK.leg, leg * 64, 0); off(UVK.shoe, shoe * 128, 0);
  off(UVK.hair, S.curl ? 128 : 0, S.cloth ? 128 : 0); off(UVK.bag, 0, 0);
  for (const k in ZN) { _fc.set(c[k]); const q = at + (5 + ZN[k]) * 4; W[q] = _fc.r; W[q + 1] = _fc.g; W[q + 2] = _fc.b; }
}
const _fc = new THREE.Color();
function figureParts(p, body, hair, bag, held) { FIG.W.set([body, hair, bag, held], p.i * WHO_W * 4); FIG.whoNew = true; p.T = BODY[body]; }

// ---- from a pose to the joints ----------------------------------------------------------------------------------------------
// A pose: hip (middle of the hip joints), turns of pelvis, chest and head [left, forward, tilt] in degrees; arms: either
// fk = [swing forward, out, elbow bend, elbow turned in] or the wrist w with an elbow direction p or elbow height ey, and the
// hand's direction f and palm n (or turned by h from the forearm), grip < 1 for a closed hand; legs: ankle a, knee direction p, foot yaw and pitch (+ = toes down)
const arm = (o = {}) => Object.assign({ fk: null, w: null, p: null, ey: null, f: null, n: null, h: null, up: 0, fwd: 0, grip: 1 }, o);
const leg = (s, o = {}) => Object.assign({ a: [s * 0.085, LIMB.an, 0], p: [s * 0.12, 0, 1], yaw: 7, pitch: 0 }, o);
const newPose = (o = {}) => Object.assign({ hip: [0, 0.88, 0], pelvis: [0, 0, 0], chest: [0, 0, 0], head: [0, 3, 0], hk: 1, shin: 1, L: arm({ fk: [4, 6, 14, 14] }), R: arm({ fk: [4, 6, 14, 14] }), l: leg(1), r: leg(-1) }, o);
const _J = Array.from({ length: NBONE }, () => V3()), _Q = Array.from({ length: NBONE }, () => new THREE.Quaternion());
const _fe = new THREE.Euler(), _fq = new THREE.Quaternion(), _fm = new THREE.Matrix4(), _ed = V3(), _pp = V3(), _hx = V3(), _hy = V3(), _hz = V3(), _tv = V3();
const turnQ = (q, r) => q.setFromEuler(_fe.set(r[1] * RAD, r[0] * RAD, r[2] * RAD, 'YXZ'));
const axisQ = (q, x, y, z, deg) => { const a = (deg * RAD) / 2, s = Math.sin(a); return q.set(x * s, y * s, z * s, Math.cos(a)); };
// joint E between S and W (moved in if it is out of reach) for limbs a and b; the bend points along pole p, or lies at height ey
function bendJoint(S, W, E, a, b, p, ey, side) {
  _ed.copy(W).sub(S); let d = _ed.length(); _ed.divideScalar(d || 1);
  if (d > (a + b) * 0.9985) { d = (a + b) * 0.9985; W.copy(S).addScaledVector(_ed, d); }
  const c = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - c * c));
  if (ey !== null) {
    _hx.set(-_ed.z, 0, _ed.x); if (_hx.lengthSq() < 1e-5) _hx.set(side, 0, 0); _hx.normalize(); if (_hx.x * side < 0) _hx.negate(); // level, to the outside
    _hy.crossVectors(_ed, _hx); if (_hy.y < 0) _hy.negate();
    const sn = clamp((ey - S.y - _ed.y * c) / (h * _hy.y || 1e-6), -1, 1); _pp.copy(_hx).multiplyScalar(Math.sqrt(1 - sn * sn)).addScaledVector(_hy, sn);
  } else { _pp.set(p[0], p[1], p[2]); _pp.addScaledVector(_ed, -_pp.dot(_ed)); if (_pp.lengthSq() < 1e-8) _pp.set(side, 0, 0.1); _pp.normalize(); }
  E.copy(S).addScaledVector(_ed, c).addScaledVector(_pp, h);
}
const boneQ = (q, from, to, hinge) => { _hy.copy(from).sub(to).normalize(); _hx.copy(hinge).addScaledVector(_hy, -hinge.dot(_hy)).normalize(); _hz.crossVectors(_hx, _hy); return q.setFromRotationMatrix(_fm.makeBasis(_hx, _hy, _hz)); };
const _hinge = V3();
function solvePose(T, o, at, out = FIG.P) {
  const J = _J, Q = _Q, sn = LIMB.sn * o.shin;
  turnQ(Q[0], o.pelvis); turnQ(Q[1], o.chest); turnQ(Q[2], o.head);
  J[0].set(0, 0.03, 0).applyQuaternion(Q[0]); J[0].x += o.hip[0]; J[0].y += o.hip[1]; J[0].z += o.hip[2];
  J[1].set(0, LIMB.chest - 0.915, -0.005).applyQuaternion(Q[0]).add(J[0]);
  J[2].set(0, LIMB.neck - LIMB.chest, -0.007).applyQuaternion(Q[1]).add(J[1]);
  for (let k = 0; k < 2; k++) {
    const s = k ? -1 : 1, A = k ? o.R : o.L, u = k ? BN.uaR : BN.uaL, S = J[u], E = J[u + 1], W = J[u + 2];
    S.set(s * T.sh, LIMB.sho - LIMB.chest + A.up, -0.007 + A.fwd).applyQuaternion(Q[1]).add(J[1]);
    if (A.fk) {
      const [fl, ab, el, tin] = A.fk;
      Q[u].copy(Q[1]).multiply(axisQ(_fq, 0, 0, 1, s * ab)).multiply(axisQ(_fq, 1, 0, 0, -fl)).multiply(axisQ(_fq, 0, 1, 0, -s * tin));
      Q[u + 1].copy(Q[u]).multiply(axisQ(_fq, 1, 0, 0, -el));
      E.set(0, -LIMB.ua, 0).applyQuaternion(Q[u]).add(S); W.set(0, -LIMB.fa, 0).applyQuaternion(Q[u + 1]).add(E);
    } else {
      W.set(A.w[0], A.w[1], A.w[2]); bendJoint(S, W, E, LIMB.ua, LIMB.fa, A.p, A.ey, s); _hinge.crossVectors(_ed, _pp);
      boneQ(Q[u], S, E, _hinge); boneQ(Q[u + 1], E, W, _hinge);
    }
    if (A.f) { // the hand points along f with the palm towards n
      _hy.set(-A.f[0], -A.f[1], -A.f[2]).normalize(); _hx.set(-s * A.n[0], -s * A.n[1], -s * A.n[2]); _hx.addScaledVector(_hy, -_hx.dot(_hy)).normalize(); _hz.crossVectors(_hx, _hy);
      Q[u + 2].setFromRotationMatrix(_fm.makeBasis(_hx, _hy, _hz));
    } else { Q[u + 2].copy(Q[u + 1]); if (A.h) Q[u + 2].multiply(_fq.setFromEuler(_fe.set(A.h[1] * RAD, s * A.h[0] * RAD, s * A.h[2] * RAD, 'YXZ'))); }
  }
  for (let k = 0; k < 2; k++) {
    const s = k ? -1 : 1, B = k ? o.r : o.l, t = k ? BN.thR : BN.thL, H = J[t], K = J[t + 1], F = J[t + 2];
    H.set(s * T.hp, -0.03, 0).applyQuaternion(Q[0]).add(J[0]); F.set(B.a[0], B.a[1], B.a[2]);
    bendJoint(H, F, K, LIMB.th, sn, B.p, null, s); _hinge.crossVectors(_pp, _ed);
    boneQ(Q[t], H, K, _hinge); boneQ(Q[t + 1], K, F, _hinge);
    Q[t + 2].setFromEuler(_fe.set(B.pitch * RAD, s * B.yaw * RAD, 0, 'YXZ'));
  }
  for (let b = 0; b < NBONE; b++) { const k = at + b * 8, q = Q[b], j = J[b]; out[k] = q.x; out[k + 1] = q.y; out[k + 2] = q.z; out[k + 3] = q.w; out[k + 4] = j.x; out[k + 5] = j.y; out[k + 6] = j.z; out[k + 7] = b === BN.head ? o.hk : b === BN.snL || b === BN.snR ? o.shin : b === BN.haL ? o.L.grip : b === BN.haR ? o.R.grip : 1; }
  if (out === FIG.P) FIG.poseNew = true;
}
function placeFigure(p) { const P = FIG.P, k = p.i * PROW + PJ; P[k] = p.x; P[k + 1] = p.y; P[k + 2] = p.z; P[k + 3] = p.s; P[k + 4] = Math.sin(p.h); P[k + 5] = Math.cos(p.h); P[k + 6] = p.shade ?? 1; P[k + 7] = p.indoor ? 1 : 0.2; FIG.poseNew = true; }

// ---- walking and running: one stride solved once, then played back by the distance covered -------------------------------------
const STRIDE = { walk: 1.3, run: 2.5 }, CLIP_N = 48, CLIPS = {}, CLIP_T = { sh: 0.165, hp: 0.088 };
const herm = (a, va, b, vb, t) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * va + (3 * t2 - 2 * t3) * b + (t3 - t2) * vb; };
// ankle seen from the hips at phase u (0 = heel strike): the foot stays put on the ground while the body passes over it
function footPath(u, S, st, z0, lift, tip) {
  const ground = (v) => { // stance: heel rocker, flat, then up over the ball of the foot
    const z = z0 - S * v, hr = st * 0.13, bo = st * 0.55, pitch = v < hr ? -18 * (1 - v / hr) ** 1.4 : v < bo ? 0 : tip * ((v - bo) / (st - bo)) ** 1.35, a = pitch * RAD, pz = pitch < 0 ? -0.055 : 0.13;
    return [z + pz + LIMB.an * Math.sin(a) - pz * Math.cos(a), LIMB.an * Math.cos(a) + pz * Math.sin(a), pitch];
  };
  if (u < st) return ground(u);
  const t = (u - st) / (1 - st), A = ground(st), B = ground(0), v = -S * (1 - st);
  const z = herm(A[0], v * 0.45, B[0], v * 0.55, t), pitch = t < 0.55 ? lerp(tip, -4, smooth01(t / 0.55)) : lerp(-4, B[2], smooth01((t - 0.55) / 0.4)), a = pitch * RAD;
  let y = lerp(A[1], B[1], smooth01(t)) + lift * Math.sin(Math.PI * t ** 0.8) ** 1.2;
  const low = Math.min(-LIMB.an * Math.cos(a) - 0.2 * Math.sin(a), -LIMB.an * Math.cos(a) + 0.06 * Math.sin(a)); // lowest point of the sole under the ankle
  y = Math.max(y, -low + 0.012 * Math.sin(Math.PI * t));
  return [z, y, pitch];
}
function makeClips() {
  const variants = { walk: {}, strap: { strap: 1 }, phone: { phone: 1 }, folder: { folder: 1 }, run: { run: 1 } }, R0 = new Float32Array(PROW);
  for (const id in variants) {
    const V = variants[id], c = CLIPS[id] = new Float32Array((CLIP_N + 1) * PJ), run = V.run, S = run ? STRIDE.run : STRIDE.walk, st = run ? 0.33 : 0.6;
    for (let i = 0; i <= CLIP_N; i++) {
      const u = (i % CLIP_N) / CLIP_N, w = 2 * Math.PI * u, cs = Math.cos(w), sn = Math.sin(w), o = newPose();
      const L = footPath(u, S, st, run ? 0.2 : 0.27, run ? 0.2 : 0.035, run ? 50 : 54), R = footPath((u + 0.5) % 1, S, st, run ? 0.2 : 0.27, run ? 0.2 : 0.035, run ? 50 : 54), fx = run ? 0.035 : 0.055;
      if (run) for (const [F, v] of [[L, u], [R, (u + 0.5) % 1]]) if (v > st) { const t = (v - st) / (1 - st); F[1] += 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.25)) ** 2; F[2] += 30 * Math.sin(Math.PI * Math.min(1, t * 1.3)) ** 2; } // the heel comes up behind
      o.l = leg(1, { a: [fx, L[1], L[0]], p: [0.08, 0, 1], yaw: 6, pitch: L[2] }); o.r = leg(-1, { a: [-fx, R[1], R[0]], p: [-0.08, 0, 1], yaw: 6, pitch: R[2] });
      if (run) {
        o.hip = [0.012 * sn, 0.835 - 0.032 * Math.cos(2 * w - 4 * Math.PI * (0.165 - 0.5)), 0]; o.pelvis = [-8 * cs, 10, 3 * sn]; o.chest = [9 * cs, 11, -2 * sn]; o.head = [0, 2, 0];
        o.L = arm({ fk: [6 - 42 * cs, 9, 92 - 14 * cs, 26] }); o.R = arm({ fk: [6 + 42 * cs, 9, 92 + 14 * cs, 26] });
      } else {
        o.hip = [0.017 * sn, 0.861 - 0.013 * Math.cos(2 * (w - 2 * Math.PI * 0.05)), 0]; o.pelvis = [-5 * cs, 2, 2.6 * sn]; o.chest = [4 * cs, 2.5, -1.2 * sn]; o.head = [0, V.phone ? 20 : 3, 0];
        o.L = arm({ fk: [4 - 21 * cs, 6, 17 - 9 * cs, 16] }); o.R = arm({ fk: [4 + 21 * cs, 6, 17 + 9 * cs, 16] });
        if (V.strap) o.R = arm({ w: [-0.125, 1.2 + 0.006 * cs, 0.135], p: [-0.6, -0.9, -0.2], f: [0.18, 0.93, 0.02], n: [0.8, 0, -0.7], grip: 0.8 });
        if (V.phone) o.R = arm({ w: [-0.09, 1.115 + 0.005 * cs, 0.29], p: [-0.5, -1, 0], f: [0.25, 0.75, 0.45], n: [0.5, 0.4, -0.7] });
        if (V.folder) o.R = arm({ w: [-0.225, 0.965 + 0.006 * cs, 0.06], p: [-0.5, 0, -1], f: [0.05, -0.7, 0.72], n: [1, 0, 0] });
      }
      solvePose({ sh: CLIP_T.sh, hp: CLIP_T.hp }, o, 0, R0);
      for (let b = 0; b < NBONE; b++) { // neighbouring frames on the same side of the quaternion sphere, so they can be blended
        const k = b * 8, q = i * PJ + k, z = q - PJ, g = i && c[z] * R0[k] + c[z + 1] * R0[k + 1] + c[z + 2] * R0[k + 2] + c[z + 3] * R0[k + 3] < 0 ? -1 : 1;
        for (let j = 0; j < 8; j++) c[q + j] = R0[k + j] * (j < 4 ? g : 1);
      }
    }
  }
}
// pose of person p at phase u of a stride; mix < 1 blends towards the standing pose in p.rest
function playClip(p, c, u, mix = 1) {
  const f = (((u % 1) + 1) % 1) * CLIP_N, i = Math.floor(f), k = f - i, a = i * PJ, b = a + PJ, P = FIG.P, at = p.i * PROW, ds = p.T.sh - CLIP_T.sh, dh = p.T.hp - CLIP_T.hp;
  for (let j = 0; j < PJ; j++) P[at + j] = c[a + j] + (c[b + j] - c[a + j]) * k;
  for (let j = 0; j < 3; j++) { P[at + (BN.uaL + j) * 8 + 4] += ds; P[at + (BN.uaR + j) * 8 + 4] -= ds; P[at + (BN.thL + j) * 8 + 4] += dh; P[at + (BN.thR + j) * 8 + 4] -= dh; }
  P[at + BN.head * 8 + 7] = p.hk;
  if (mix < 1 && p.rest) blendRow(at, p.rest, 1 - mix);
  FIG.poseNew = true;
}
function blendRow(at, r, k) {
  const P = FIG.P;
  for (let b = 0; b < NBONE; b++) {
    const q = at + b * 8, z = b * 8, g = P[q] * r[z] + P[q + 1] * r[z + 1] + P[q + 2] * r[z + 2] + P[q + 3] * r[z + 3] < 0 ? -1 : 1;
    for (let j = 0; j < 8; j++) P[q + j] += (r[z + j] * (j < 4 ? g : 1) - P[q + j]) * k;
  }
}

// ---- standing ------------------------------------------------------------------------------------------------------------------
// weight on one leg (w = 1 left, -1 right), the other foot a little out in front
function standLegs(o, w, wide = 0.095, front = 0.05) {
  o.hip = [w * 0.022, 0.873, 0]; o.pelvis = [w * 3, 1, w * 2.2]; o.chest = [-w * 2, 0, -w * 1.6];
  const A = leg(w, { a: [w * wide * 0.8, LIMB.an, -0.012], yaw: 6 }), B = leg(-w, { a: [-w * wide * 1.25, LIMB.an, front], yaw: 16, p: [-w * 0.35, 0, 1] });
  o.l = w > 0 ? A : B; o.r = w > 0 ? B : A;
}
const STANDING = {
  relaxed: (o) => { o.L = arm({ fk: [3, 7, 15, 22] }); o.R = arm({ fk: [5, 7, 18, 22] }); },
  pockets: (o, p) => { for (const s of [1, -1]) o[s > 0 ? 'L' : 'R'] = arm({ w: [s * (p.T.hp + 0.088), 0.905, 0.045], p: [s * 0.8, 0, -1], f: [-s * 0.2, -0.95, 0.22], n: [-s, -0.1, 0.1] }); o.chest[1] = 1; },
  crossed: (o) => { o.L = arm({ w: [0.0, 1.165, 0.158], p: [1, -0.55, 0.1], f: [-1, 0.16, -0.12], n: [0.1, 0, -1] }); o.R = arm({ w: [0.012, 1.2, 0.178], p: [-1, -0.6, 0.1], f: [1, 0.06, -0.3], n: [-0.2, -0.2, -1] }); o.chest[1] = -2; },
  phone: (o) => { o.R = arm({ w: [-0.055, 1.12, 0.285], p: [-0.55, -1, 0], f: [0.3, 0.72, 0.42], n: [0.5, 0.45, -0.7] }); o.L = arm({ fk: [6, 7, 24, 24] }); o.head = [0, 26, 0]; o.chest[1] = 4; },
  phone2: (o) => { STANDING.phone(o); o.L = arm({ w: [0.045, 1.105, 0.275], p: [0.6, -1, 0], f: [-0.5, 0.62, 0.42], n: [-0.55, 0.45, -0.6] }); },
  straps: (o, p) => { for (const s of [1, -1]) o[s > 0 ? 'L' : 'R'] = arm({ w: [s * 0.125, 1.2, 0.135], p: [s * 0.6, -0.9, -0.2], f: [-s * 0.18, 0.93, 0.02], n: [-s * 0.8, 0, -0.7], grip: 0.8 }); },
  talk: (o) => { o.R = arm({ w: [-0.17, 1.06, 0.27], p: [-0.5, -1, -0.2], f: [0.15, 0.25, 0.9], n: [0.6, 0.75, 0] }); o.L = arm({ fk: [4, 8, 22, 24] }); },
  behind: (o) => { for (const s of [1, -1]) o[s > 0 ? 'L' : 'R'] = arm({ w: [s * 0.055, 0.965, -0.162], p: [s, 0, -0.45], f: [-s * 0.85, -0.5, -0.05], n: [0, 0.1, s > 0 ? -1 : -1] }); o.chest[1] = -2; },
  clasped: (o) => { for (const s of [1, -1]) o[s > 0 ? 'L' : 'R'] = arm({ w: [s * 0.075, 0.94, 0.165], p: [s, 0, -0.5], f: [-s * 0.7, -0.68, 0.05], n: [-s * 0.3, 0, -1] }); },
  folder: (o) => { o.R = arm({ w: [-0.075, 1.09, 0.165], p: [-1, -0.7, -0.1], f: [0.55, 0.8, 0], n: [0.12, 0, -1] }); o.L = arm({ fk: [4, 7, 18, 22] }); },
  tablet: (o) => { o.R = arm({ w: [-0.12, 1.06, 0.24], p: [-0.6, -1, -0.1], f: [0.35, 0.35, 0.8], n: [0.2, 0.9, -0.35] }); o.L = arm({ w: [0.085, 1.13, 0.33], p: [0.7, -1, 0], f: [-0.7, 0.15, 0.4], n: [-0.1, -1, -0.1] }); o.head = [0, 18, 0]; },
  point: (o) => { o.R = arm({ w: [-0.52, 1.42, -0.02], p: [-0.2, -1, -0.3], f: [-0.95, 0.22, 0], n: [0, 0, 1], up: 0.015 }); o.L = arm({ fk: [6, 8, 26, 24] }); o.head = [-14, 2, 0]; },
  warden: (o) => { o.R = arm({ w: [-0.3, 1.2, 0.21], p: [-0.8, -1, -0.2], f: [0, 0.4, 0.9], n: [1, 0, 0] }); o.L = arm({ fk: [4, 9, 20, 24] }); },
};
function standPose(p, style = 'relaxed', w = rnd() < 0.5 ? 1 : -1) {
  const o = p.o = newPose({ hk: p.hk }); standLegs(o, w); STANDING[style](o, p); p.style = style;
  o.head[0] += rr(-8, 8); o.base = { head: [...o.head], chest: [...o.chest], hipX: o.hip[0], R: o.R.w && [...o.R.w], L: o.L.w && [...o.L.w] };
  const h = style.startsWith('phone') ? heldId.phone : style === 'folder' ? heldId.folder : style === 'tablet' ? heldId.tablet : 0;
  if (h || p.held) { p.held = h; FIG.W[p.i * WHO_W * 4 + 3] = h; FIG.W.set(_fc.set(h === heldId.phone ? '#15171b' : h === heldId.tablet ? '#20242a' : pick(['#2f5f9a', '#a8342c', '#3b7d5a', '#d9d3c7'])).toArray(), (p.i * WHO_W + 5 + ZN.held) * 4); FIG.whoNew = true; }
  solvePose(p.T, o, p.i * PROW);
}

// ---- sitting --------------------------------------------------------------------------------------------------------------------
// highest surface of the furniture above a point between two heights (only used while people are being seated)
const SITMAP = new Map();
function propTop(x, z, lo, hi) {
  if (!SITMAP.size) for (const it of PROP.items) {
    const d = PROP.defs[it.name]; if (!d || (d.kind !== 'prop' && d.kind !== 'small')) continue;
    if (!d.geo.boundingBox) d.geo.computeBoundingBox();
    const k = Array.isArray(it.s) ? Math.max(...it.s) : it.s, r = d.geo.boundingSphere.radius * k + d.geo.boundingSphere.center.length() * k;
    for (let i = Math.floor((it.x - r) / 2); i <= Math.floor((it.x + r) / 2); i++) for (let j = Math.floor((it.z - r) / 2); j <= Math.floor((it.z + r) / 2); j++) { const q = i * 4099 + j; if (!SITMAP.has(q)) SITMAP.set(q, []); SITMAP.get(q).push(it); }
  }
  let best = null;
  for (const it of SITMAP.get(Math.floor(x / 2) * 4099 + Math.floor(z / 2)) || []) {
    const g = PROP.defs[it.name].geo, B = g.boundingBox, S = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], c = Math.cos(it.rot), s = Math.sin(it.rot), dx = x - it.x, dz = z - it.z, a = (dx * c - dz * s) / S[0], b = (dx * s + dz * c) / S[2];
    if (a < B.min.x || a > B.max.x || b < B.min.z || b > B.max.z || it.y + B.max.y * S[1] < lo || it.y + B.min.y * S[1] > hi) continue;
    const P = g.attributes.position.array, I = g.index.array;
    for (let t = 0; t < I.length; t += 3) {
      const i = I[t] * 3, j = I[t + 1] * 3, k = I[t + 2] * 3, x0 = P[i], z0 = P[i + 2], x1 = P[j] - x0, z1 = P[j + 2] - z0, x2 = P[k] - x0, z2 = P[k + 2] - z0, D = x1 * z2 - x2 * z1;
      if (Math.abs(D) < 1e-9) continue;
      const u = ((a - x0) * z2 - x2 * (b - z0)) / D, v = (x1 * (b - z0) - (a - x0) * z1) / D; if (u < 0 || v < 0 || u + v > 1) continue;
      const y = it.y + (P[i + 1] + u * (P[j + 1] - P[i + 1]) + v * (P[k + 1] - P[i + 1])) * S[1];
      if (y >= lo && y <= hi && (best === null || y > best)) best = y;
    }
  }
  return best;
}
// is a point inside a solid part of the furniture? (surfaces above it, counted with their direction, so overlapping solids are right)
function solidAt(x, y, z, skip) {
  for (const it of SITMAP.get(Math.floor(x / 2) * 4099 + Math.floor(z / 2)) || []) {
    if (skip && skip.test(it.name)) continue;
    const g = PROP.defs[it.name].geo, B = g.boundingBox, S = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], c = Math.cos(it.rot), s = Math.sin(it.rot), dx = x - it.x, dz = z - it.z, a = (dx * c - dz * s) / S[0], b = (dx * s + dz * c) / S[2], h = (y - it.y) / S[1];
    if (a < B.min.x || a > B.max.x || b < B.min.z || b > B.max.z || h < B.min.y || h > B.max.y) continue;
    const P = g.attributes.position.array, I = g.index.array; let n = 0, m = 0, up = 1e9, top = 0;
    for (let t = 0; t < I.length; t += 3) {
      const i = I[t] * 3, j = I[t + 1] * 3, k = I[t + 2] * 3, x0 = P[i], z0 = P[i + 2], x1 = P[j] - x0, z1 = P[j + 2] - z0, x2 = P[k] - x0, z2 = P[k + 2] - z0, D = x1 * z2 - x2 * z1;
      if (Math.abs(D) < 1e-9) continue;
      const u = ((a - x0) * z2 - x2 * (b - z0)) / D, v = (x1 * (b - z0) - (a - x0) * z1) / D; if (u < 0 || v < 0 || u + v > 1) continue;
      const e = P[i + 1] + u * (P[j + 1] - P[i + 1]) + v * (P[k + 1] - P[i + 1]), w = D < 0 ? 1 : -1;
      if (e <= h) m -= w; else { n += w; if (e < up) { up = e; top = w; } }
    }
    if (n > 0 && (m > 0 || top > 0)) return true; // open below a board or sheet whose underside was left out
  }
  return false;
}
const OWN_SEAT = /stool|chair|swivel|bench|beam|bag/i; // what the leg room test looks through
// what a sitter has under and in front of them, in metres from the floor and from the middle of the seat
function seatInfo(s) {
  const h = s.h + Math.PI / 2, fx = Math.sin(h), fz = Math.cos(h), I = { h, top: 0, desk: 0, edge: 0, ring: 0, free: 0.7 };
  for (const d of [-0.06, 0, 0.06]) I.top = Math.max(I.top, (propTop(s.x + fx * d, s.z + fz * d, s.y + 0.25, s.y + 0.75) ?? s.y) - s.y);
  for (let d = 0.2; d < 0.75; d += 0.03) { const t = propTop(s.x + fx * d, s.z + fz * d, s.y + I.top + 0.18, s.y + I.top + 0.42); if (t !== null) { I.desk = t - s.y; I.edge = d; break; } }
  if (I.desk) for (const d of [0.22, 0.32, 0.42]) if (propTop(s.x + fx * (I.edge + d), s.z + fz * (I.edge + d), s.y + I.desk + 0.2, s.y + I.desk + 0.7) !== null) I.screen = true; // a computer stands on it
  if (s.stool && I.top > 0.55) I.ring = 0.252;
  const hit = (d, q, y) => solidAt(s.x + fx * d + fz * q, s.y + y, s.z + fz * d - fx * q, OWN_SEAT);
  if (!s.bench) for (let d = 0.22; d < 0.6 && I.free > 0.6; d += 0.02) for (const q of [-0.12, 0.12]) for (const y of [0.14, 0.36, I.top + 0.09]) if (hit(d, q, y)) I.free = d; // room for the knees
  I.tight = hit(0.36, -0.27, 0.5) || hit(0.36, 0.27, 0.5) || hit(0.36, -0.36, 0.5) || hit(0.36, 0.36, 0.5); // a drawer unit or side panel beside them
  return I;
}
// do a shin or shoe (ankle at a, side s) and the leg of a table meet? points on the outer half of them, in the sitter's own frame
function legHit(p, s, a) {
  const c = Math.cos(p.h) * p.s, n = Math.sin(p.h) * p.s;
  return [[0.06, 0.1], [0.08, 0], [0.3, -0.03]].some(([y, z]) => [0, 0.03, 0.055].some((d) => {
    const x = a[0] + s * d, f = a[2] + z; return solidAt(p.x + c * x + n * f, p.y + y, p.z + c * f - n * x, OWN_SEAT);
  }));
}
// pupil or teacher on a seat: hips on it, thighs along it, feet on the floor (or the ring of a high stool), hands on the desk or lap
function sitPose(p, I, style) {
  const u = 1 / p.s, o = p.o = newPose({ hk: p.hk }), top = I.top * u, desk = I.desk * u, edge = I.edge * u, skirt = p.bodySit.includes('Skirt'), g = p.i * 1.7, jit = (k, a) => a * Math.sin(g * k + k), stool = I.ring > 0;
  let hz = (stool ? -0.01 : I.bench ? -0.03 : -0.058) * u, lean = 4 + jit(3, 3);
  const small = clamp((I.top - 0.44 * p.s) / 0.06, 0, 1); if (!stool) hz += small * 0.03; // short legs: a little further forward
  const turn = I.free * u < hz + LIMB.th + 0.06 ? (I.turn || (p.i % 2 ? 1 : -1)) * clamp(Math.acos(clamp((I.free * u - 0.165) / 0.41, 0, 1)), 0.6, 1.35) : 0; // no room for the knees: sits side-on, one arm on the bench
  const hy = top + 0.082; o.shin = stool ? 1 : clamp((hy - 0.03 - LIMB.an) / LIMB.sn, 1, 1.05);
  for (const s of [1, -1]) { // legs
    const B = s > 0 ? o.l : o.r, out = skirt ? 0.03 + jit(5 + s, 0.012) : turn || I.tight ? 0.03 + jit(4 + s, 0.015) : 0.075 + jit(4 + s, 0.05), sl = LIMB.sn * o.shin;
    if (stool) { B.a = [s * (0.085 + out * 0.3), I.ring * u + LIMB.an, 0.205 * u + jit(6 + s, 0.012)]; B.p = [s * (out * 1.3), 0.6, 1]; B.yaw = 8; continue; }
    const tilt = (8 + jit(7 + s * 2, 17) - small * 6) * RAD, kz = hz + Math.sqrt(LIMB.th ** 2 - out * out) * 0.996, ky = Math.max(LIMB.an + sl * Math.cos(tilt), hy - 0.034), ay = ky - sl * Math.cos(tilt), up = clamp((ay - LIMB.an) / 0.135, 0, 0.9);
    B.a = [s * (p.T.hp + out), LIMB.an * Math.cos(up) + 0.13 * Math.sin(up), kz + sl * Math.sin(tilt)]; B.a[0] = s * Math.min(Math.abs(B.a[0]), 0.115 + 0.9 * Math.max(0, B.a[2] - 0.29));
    while (I.desk && !turn && Math.abs(B.a[0]) > 0.08 && legHit(p, s, B.a)) B.a[0] -= s * 0.02;
    B.pitch = up / RAD; B.p = [s * 0.12, 1, 0.55]; B.yaw = skirt ? 3 : 8 + jit(9 + s, 5);
  }
  o.hip = [0, hy, hz]; p.style = style;
  const lap = (s) => arm({ w: [s * (0.085 + (skirt ? 0 : 0.02)), hy + 0.112, hz + 0.25], p: [s * 1, -0.35, -0.5], f: [-s * 0.45, -0.28, 0.85], n: [0, -1, -0.15] });
  const onDesk = (s, x, dz, turn) => arm({ w: [s * x, desk + 0.036 * u ** 0.5, edge + dz], ey: desk + 0.047, f: [-s * Math.sin(turn * RAD), -0.09, Math.cos(turn * RAD)], n: [0, -1, 0] });
  let yaw = 0, nod = 6, held = 0;
  if (style === 'back' && stool) style = 'listen';
  if (!I.desk || style === 'back') {
    lean = I.desk ? -3 : stool || I.bench ? 7 : 1; o.L = lap(1); o.R = lap(-1);
    if (style === 'phone') { held = heldId.phone; o.R = arm({ w: [-0.04, hy + 0.27, hz + 0.27], p: [-0.8, -1, 0], f: [0.3, 0.65, 0.5], n: [0.45, 0.5, -0.7] }); o.L = arm({ w: [0.06, hy + 0.255, hz + 0.26], p: [0.8, -1, 0], f: [-0.5, 0.55, 0.5], n: [-0.5, 0.5, -0.6] }); nod = 30; lean += 4; }
    if (style === 'talk') { o.R = arm({ w: [-0.15, hy + 0.27, hz + 0.3], p: [-0.7, -1, -0.1], f: [0.1, 0.3, 0.9], n: [0.6, 0.75, 0] }); yaw = 26; }
  } else {
    lean = 9 + jit(3, 3);
    o.L = onDesk(1, 0.1 + jit(2, 0.03), 0.11 + jit(8, 0.02), 38); o.R = onDesk(-1, 0.14 + jit(6, 0.03), 0.1 + jit(5, 0.02), 24);
    if (style === 'write') { held = heldId.pen; lean += 5; nod = 27; o.R = onDesk(-1, 0.125, 0.125, 26); o.R.n = [0.75, -0.65, 0]; o.L = onDesk(1, 0.06, 0.12, 62); }
    if (style === 'chin') { lean += 5; nod = 2; yaw = 8; o.L = arm({ w: [0.05, 0, 0], ey: desk + 0.045, f: [-0.25, 0.86, -0.3], n: [-0.35, 0.3, -0.85], chin: 1 }); }
    if (style === 'talk') yaw = 34 * (p.i % 2 ? 1 : -1);
    if (style === 'keys') { lean = 5; nod = 9; o.L = onDesk(1, 0.085, 0.17, 12); o.R = onDesk(-1, 0.085, 0.17, 12); }
  }
  o.pelvis = [0, clamp(lean * 0.45 - 4, -8, 6), 0]; o.chest = [yaw * 0.25, lean, jit(4, 1.5)]; o.head = [yaw + jit(9, 8), nod, jit(6, 3)];
  if (style === 'chin') { // the hand carries the chin
    const cy = hy + 0.03 + 0.145 + 0.415 * Math.cos(lean * RAD) + 0.012, cz = hz + 0.415 * Math.sin(lean * RAD) + 0.05;
    o.L.w = [0.06, cy - 0.115, cz + 0.075]; o.chest[2] = -3;
  }
  if (turn) { // arms and eyes stay with the bench while hips and knees turn away from it
    const c = Math.cos(turn), n = Math.sin(turn), back = (v) => { const x = v[0]; v[0] = x * c - v[2] * n; v[2] = v[2] * c + x * n; }, near = turn > 0 ? 'R' : 'L', far = turn > 0 ? 'L' : 'R';
    p.h = I.h + turn;
    if (I.desk) for (const k of ['L', 'R']) if (k === near || style === 'write' || style === 'keys') { back(o[k].w); back(o[k].f); back(o[k].n); if (o[k].p) back(o[k].p); } else o[k] = lap(k === 'L' ? 1 : -1);
    if (style === 'chin') o[near] = Object.assign(onDesk(near === 'L' ? 1 : -1, 0.04, 0.1, 30)), back(o[near].w), back(o[near].f);
    const w = -turn / RAD; o.chest[0] += w * 0.5; o.head[0] = clamp(o.head[0] + w * 0.86, -76, 76); o.chest[1] = 5 + jit(3, 2); p.side = turn;
  }
  o.base = { head: [...o.head], chest: [...o.chest], R: o.R.w && [...o.R.w], L: o.L.w && [...o.L.w] };
  p.held = held; FIG.W[p.i * WHO_W * 4 + 3] = held; if (held) FIG.W.set(_fc.set(held === heldId.pen ? pick(['#20262e', '#2f5f9a', '#a8342c']) : '#15171b').toArray(), (p.i * WHO_W + 5 + ZN.held) * 4);
  FIG.whoNew = true; solvePose(p.T, o, p.i * PROW);
  if (I.desk) { const B = o.R; o.rest = { w: [...B.w], f: B.f, n: B.n }; } // for the hand that goes up now and then
}
// the shader's work in plain code: one figure as a still mesh, for the downloadable model and the checks
function bakeFigure(p, lod) {
  const A = FIG.meshes[lod].geometry.attributes, B = A.aBind.array, S = A.aSrc.array, U = A.uv.array, n = A.position.count, P = FIG.P, W = FIG.W, T = FIG.shape.image.data, un = THREE.DataUtils.fromHalfFloat;
  const at = p.i * PROW, w0 = p.i * WHO_W * 4, o = { n, index: FIG.meshes[lod].geometry.index.array, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), col: new Float32Array(n * 3), uv: new Float32Array(n * 2), kind: new Uint8Array(n) }, sn = Math.sin(p.h), cs = Math.cos(p.h);
  const put = (a, i, v, s, w) => { a[i * 3] = w.x + (cs * v.x + sn * v.z) * s; a[i * 3 + 1] = w.y + v.y * s; a[i * 3 + 2] = w.z + (cs * v.z - sn * v.x) * s; }, O = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < n; i++) {
    const k = (S[i * 3] + W[w0 + S[i * 3 + 2]] * S[i * 3 + 1]) * 8, a = at + B[i * 4] * 8, b = at + B[i * 4 + 1] * 8, w = un(T[k + 3]), j = b + 4, z = w0 + (5 + B[i * 4 + 2]) * 4, ao = un(T[k + 7]), f = B[i * 4 + 3], u = w0 + 4 + Math.floor(f / 2) * 4 + (f & 1) * 2;
    const g = P[a] * P[b] + P[a + 1] * P[b + 1] + P[a + 2] * P[b + 2] + P[a + 3] * P[b + 3] < 0 ? -1 : 1;
    _fq.set(lerp(P[a] * g, P[b], w), lerp(P[a + 1] * g, P[b + 1], w), lerp(P[a + 2] * g, P[b + 2], w), lerp(P[a + 3] * g, P[b + 3], w)).normalize();
    _tv.set(un(T[k]), un(T[k + 1]), un(T[k + 2])).multiplyScalar(P[j + 3]).applyQuaternion(_fq); _tv.x += P[j]; _tv.y += P[j + 1]; _tv.z += P[j + 2]; put(o.pos, i, _tv, p.s, p);
    _tv.set(un(T[k + 4]), un(T[k + 5]), un(T[k + 6])).applyQuaternion(_fq); put(o.nor, i, _tv, 1, O);
    for (let c = 0; c < 3; c++) o.col[i * 3 + c] = W[z + c] * ao;
    o.uv[i * 2] = U[i * 2] + W[u]; o.uv[i * 2 + 1] = U[i * 2 + 1] + W[u + 1]; o.kind[i] = f;
  }
  return o;
}

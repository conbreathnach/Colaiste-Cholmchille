// ---------------------------------------------------------------------------
// The wider world: Galway Bay, the Aran Islands, the Burren and Clare, Connemara, out to about 60 km
// ---------------------------------------------------------------------------
// FAR.scene holds everything beyond the detailed square NEAR: the land and sea drawn here, the sky, and the landmarks
// and villages of other files. renderWorld() draws both scenes into one picture:
//   camera inside NEAR   the school scene keeps its own depth range; the far scene fills what it left open, in a slice
//                        of the depth buffer behind it. It is drawn between the solid and the see-through objects, so
//                        windows look out on it and nothing hidden is shaded.
//   camera outside NEAR  both share one depth range; the school scene is left out when it is too far off to see.
// Land and sea are one surface of height above the sea, less the Earth's curvature: a quadtree of 16 x 16 cell patches,
// all in one instanced draw call, raised in the vertex shader from the height map. A patch is split where its error would
// show on screen, and slides into its parent's shape before it is replaced, so nothing pops. Where water begins is
// decided for every pixel from the distance to the shore.
const FAR = {
  scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 100, 160000),
  hemi: new THREE.HemisphereLight(), sun: new THREE.DirectionalLight(), probe: new THREE.LightProbe(),
  ready: false, inside: true, drawNear: true, seen: true, near: 0.25, far: 9000, vis: 9000, dt: 0, calls: 0, tris: 0,
};
FAR.scene.add(FAR.hemi, FAR.sun, FAR.sun.target, FAR.probe);
FAR.scene.fog = scene.fog;
renderer.info.autoReset = false;                       // renderWorld resets the counters, so they cover both scenes
const FAR_REACH = 155000;                              // nothing is drawn beyond this (m)
const DEPTH_SPLIT = 0.9;                               // share of the depth buffer kept for the school scene
const CURV = 1 / (2 * GEO.R);                          // GEO.drop = distance squared times this
const NEAR_SEEN = IS_TOUCH ? 12000 : 24000;            // from farther off the detailed square is drawn as plain far land

// ---- shaders ----
const _tex1 = (a, format, type, h = 1) => { const x = new THREE.DataTexture(a, 1, h, format, type); x.minFilter = x.magFilter = THREE.LinearFilter; x.needsUpdate = true; return x; };
// before the map data is in: open sea to the south of a straight shore, low land to the north, all deep in haze
const _u4 = () => new THREE.Vector4(0, -1250, 0, 1 / 1200);
FAR.U = {
  uHaze: { value: HAZE_U }, uT: { value: 0 }, uImg: { value: 0 }, uCut: { value: 1 }, uCutR: { value: new THREE.Vector4(NEAR.cx, NEAR.cz, NEAR.h, NEAR.h) },   // the square left open for the detailed land
  uCurv: { value: CURV },
  uSunE: { value: new THREE.Vector3() }, uSunL: { value: SUN_DIR }, uHemiS: { value: new THREE.Vector3() }, uHemiG: { value: new THREE.Vector3() }, uSH: { value: FAR.probe.sh.coefficients },
  uTop: skyUniforms.uTop, uCloudCol: skyUniforms.uCloudCol,
  uGS: { value: _u4() }, uGN: { value: _u4() }, uGD: { value: _u4() }, uGM: { value: _u4() }, uGE: { value: new THREE.Vector4() }, uSQ: { value: new THREE.Vector2(2, 2) }, uDN: { value: new THREE.Vector2(1, 2) },
  tSdf: { value: _tex1(new Uint8Array([0, 255]), THREE.RedFormat, THREE.UnsignedByteType, 2) }, tSdfN: { value: null },
  tDem: { value: _tex1(new Uint16Array([0, THREE.DataUtils.toHalfFloat(14)]), THREE.RedFormat, THREE.HalfFloatType, 2) }, tDemN: { value: null },
  tNrm: { value: _tex1(new Uint8Array([128, 128, 255, 255]), THREE.RGBAFormat, THREE.UnsignedByteType) }, tExpo: { value: _tex1(new Uint8Array(1), THREE.RedFormat, THREE.UnsignedByteType) },
  tFarY: { value: _tex1(new Uint8Array(1), THREE.RedFormat, THREE.UnsignedByteType) }, tFarC: { value: _tex1(new Uint8Array(2), THREE.RGFormat, THREE.UnsignedByteType) }, tMidY: { value: null }, tMidC: { value: null },
  tWave: { value: null }, tDetail: { value: null }, tLand: { value: null }, uEdge: { value: 0 },
};
FAR.U.tLand.value = FAR.U.tNrm.value; FAR.U.tSdfN.value = FAR.U.tSdf.value; FAR.U.tDemN.value = FAR.U.tDem.value; FAR.U.tMidY.value = FAR.U.tFarY.value; FAR.U.tMidC.value = FAR.U.tFarC.value;

const _f = (v) => (Number.isInteger(v) ? v + '.' : String(v));
const FAR_COMMON = HAZE_GLSL + `
uniform vec4 uGS, uGN;                                 // where the shore-distance maps lie (far, near): x, z, 1/width, 1/depth
uniform vec2 uSQ;                                      // metres per step of each
uniform sampler2D tSdf, tSdfN;
float outNear(vec2 p) { vec2 q = abs(p - vec2(${_f(NEAR.cx)}, ${_f(NEAR.cz)})) - ${_f(NEAR.h)}; return max(q.x, q.y); }   // metres outside the detailed square
float sdf0(vec2 p) {                                   // signed distance to the shore: + on land, - in water
  float k = smoothstep(40., 190., outNear(p)), a = 0., b = 0.;
  if (k < 1.) a = (textureLod(tSdfN, (p - uGN.xy) * uGN.zw, 0.).r * 255. - 128.) * uSQ.y;
  if (k > 0.) b = (textureLod(tSdf, (p - uGS.xy) * uGS.zw, 0.).r * 255. - 128.) * uSQ.x;
  return mix(a, b, k);
}
vec2 inland(vec2 p, float r) { vec2 g = vec2(sdf0(p + vec2(r, 0.)) - sdf0(p - vec2(r, 0.)), sdf0(p + vec2(0., r)) - sdf0(p - vec2(0., r))); return g / max(length(g), 1.); }
vec2 inland(vec2 p) { return inland(p, 40.); }
`;
const FAR_VERT = FAR_COMMON + `
attribute vec4 aNode;                                  // a patch: x, z of its corner, cell size, how far it has slid into its parent (0..1)
uniform sampler2D tDem, tDemN;                         // heights above the sea (m): far, and round the detailed square
uniform sampler2D tExpo; uniform vec4 uGD, uGM, uGE; uniform vec2 uDN; uniform float uCurv;
varying vec2 vP, vH; varying vec3 vRay;
float fade(vec2 p) { vec2 o = abs(p - vec2(10010., 2020.)) - vec2(49960., 53960.); return 1. - smoothstep(0., 5000., max(o.x, o.y)); }   // beyond the map the land runs out flat
float hTex(ivec2 i) { return texelFetch(tDem, clamp(i, ivec2(0), ivec2(uDN) - 1), 0).r; }
float demV(vec2 p) {
  float k = smoothstep(40., 190., outNear(p)), h = 0.;
  if (k > 0.) h = textureLod(tDem, (p - uGD.xy) * uGD.zw, 0.).r * fade(p);
  if (k < 1.) h = mix(textureLod(tDemN, (p - uGM.xy) * uGM.zw, 0.).r, h, k);
  return h;
}
float low4(vec2 p) {                                   // lowest of the four map heights round p: the level of the water there
  ivec2 i = ivec2(floor((p - uGD.xy) * uGD.zw * uDN - .5));
  return min(min(hTex(i), hTex(i + ivec2(1, 0))), min(hTex(i + ivec2(0, 1)), hTex(i + 1))) * fade(p);
}
vec4 cr(float t) { float a = t * t, b = a * t; return vec4(-.5 * t + a - .5 * b, 1. - 2.5 * a + 1.5 * b, .5 * t + 2. * a - 1.5 * b, .5 * b - .5 * a); }
float curved(vec2 p) {                                 // the height map through a smooth curve: no 80 m facets near by
  vec2 u = (p - uGD.xy) * uGD.zw * uDN - .5, f = floor(u); ivec2 i = ivec2(f); vec4 a = cr(u.x - f.x), b = cr(u.y - f.y); float s = 0.;
  for (int j = 0; j < 4; j++) s += b[j] * (a.x * hTex(i + ivec2(-1, j - 1)) + a.y * hTex(i + ivec2(0, j - 1)) + a.z * hTex(i + ivec2(1, j - 1)) + a.w * hTex(i + ivec2(2, j - 1)));
  return max(s, 0.) * fade(p);
}
void main() {
  vec2 g = position.xy, p = aNode.xy + (g - mod(g, 2.) * aNode.w) * aNode.z;
  float s = sdf0(p), h = demV(p), wall = 0.;
  if (aNode.z < 79. && s > 110.) { float k = smoothstep(110., 190., s) * smoothstep(40., 190., outNear(p)); if (k > 0.) h = mix(h, curved(p), k); }
  if (abs(s) < 185.) {
    // The height map is smooth across a cliff. Where the ground is as high 110 m inland as behind, carry that height out
    // to the edge and move the vertices next to the shoreline onto it, so that cliffs stand upright at any detail.
    vec2 n = inland(p); float a = demV(p + n * (110. - s)), low = demV(p - n * (s + 75.));
    float c = smoothstep(14., 30., a - low) * (1. - smoothstep(1.15, 1.4, (demV(p + n * (190. - s)) - low) / max(a - low, 1.))) * smoothstep(.2, .45, textureLod(tExpo, (p - uGE.xy) * uGE.zw, 0.).r);   // only where the open sea has cut them, not along inlets and lakes
    if (s < 0.) h = min(h, low4(p)); else h = max(mix(h, max(h, a), c * (1. - smoothstep(130., 185., s))), min(s * .05, 1.2));
    if (c > .02 && s > 0.) wall = h + 4.;
    if (c > 0.) { float r = min(aNode.z * (1. + aNode.w) * 1.42, 185.); p += n * ((s < 0. ? 2.4 : 3.8) - s) * c * (1. - smoothstep(.85 * r, r, abs(s))); }
  }
  vec2 q = p - vec2(50., -20.);
  float skirt = position.z * max(aNode.z * .1 + 3., wall);   // in a cliff the skirt is rock and reaches the sea: two patches can cut an upright wall in different places
  vP = p; vH = wall > 0. ? vec2(h - skirt, 0.) : vec2(h, position.z); vRay = vec3(p.x, ${_f(SEA_Y)} + h - dot(q, q) * uCurv - skirt, p.y) - cameraPosition;
  gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * vRay, 1.);
}
`;
const SEA_VERT = `
varying vec2 vP; varying vec3 vRay;
void main() { vP = position.xz; vRay = position - cameraPosition; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * vRay, 1.); }
`;
const FAR_LIGHT = `
#define INV_PI .31830989
uniform vec3 uSunE, uSunL, uHemiS, uHemiG, uSH[9];
vec3 irr(vec3 n) {                                     // sky light on a surface facing n, as three's own materials get it
  vec3 e = mix(uHemiG, uHemiS, .5 * n.y + .5) + uSH[0] * .886227 + 1.023328 * (uSH[1] * n.y + uSH[2] * n.z + uSH[3] * n.x)
    + .858086 * (uSH[4] * n.x * n.y + uSH[5] * n.y * n.z + uSH[7] * n.x * n.z) + uSH[6] * (.743125 * n.z * n.z - .247708) + uSH[8] * .429043 * (n.x * n.x - n.y * n.y);
  return max(e, 0.);
}
`;
const FAR_SHADE = FAR_COMMON + FAR_LIGHT + `
uniform float uT, uImg; uniform vec3 uTop, uCloudCol; uniform vec4 uGE;
uniform sampler2D tExpo, tWave, tDetail, tMidY, tMidC, tFarY, tFarC;
varying vec2 vP; varying vec3 vRay;
float sdfPix(vec2 p) {                                 // sdf0 for a pixel, filtered
  float k = smoothstep(40., 190., outNear(p)), a = 0., b = 0.;
  if (k < 1.) a = (texture(tSdfN, (p - uGN.xy) * uGN.zw).r * 255. - 128.) * uSQ.y;
  if (k > 0.) b = (texture(tSdf, (p - uGS.xy) * uGS.zw).r * 255. - 128.) * uSQ.x;
  return mix(a, b, k);
}
float openSea(vec2 p) { return textureLod(tExpo, (p - uGE.xy) * uGE.zw, 0.).r; }   // how open the water here lies to the Atlantic, 0..1
vec3 lin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 ycc(float y, vec2 c) { c -= .50196; return clamp(vec3(y + c.x - c.y, y + c.y, y - c.x - c.y), 0., 1.); }
vec3 picture(vec2 p) {                                 // satellite colour (sRGB): the fine picture within 12 km of the school, the coarse one beyond
  vec2 m = 12000. - abs(p - vec2(50., -20.)); float k = smoothstep(60., 900., min(m.x, m.y)); vec3 c = vec3(0.);
  if (k > 0.) { vec2 t = vec2(p.x + 11950., 11980. - p.y) / 24000.; c = k * ycc(texture(tMidY, t).r, texture(tMidC, t).rg); }
  if (k < 1.) { vec2 o = abs(p - vec2(10000., 2000.)) - vec2(50000., 54000.), t = vec2(p.x + 40000., 56000. - p.y) / vec2(1e5, 1.08e5); float b = 7. * smoothstep(-2500., 1500., max(o.x, o.y));   // past the edge of the map: ever smoother
    c += (1. - k) * ycc(texture(tFarY, t, b).r, texture(tFarC, t, b).rg); }
  return c;
}
vec3 grade(vec3 c) { c = .935 * pow(c, vec3(.7265)); float l = dot(c, vec3(.3, .59, .11)); return clamp(l + (c - l) * 1.18 + vec3(.0157, 0., -.0118), 0., 1.); }   // satellite colours brought to the light of the model, exactly as paintLand (59-land.js) does for the detailed square
const vec2 WIND = vec2(${GEO.dir(62).map((v) => _f(+v.toFixed(4))).join(', ')});   // the waves run up Galway Bay from the south-west
vec3 waterCol(vec2 p, vec3 V, float d, float ft, float s, float fs, float lake) {
  vec3 L = uHaze[3].xyz; float off = max(-s, 0.);
  float open = openSea(p) * (1. - lake);
  float calm = mix(.62 + .38 * open, .28, lake);
  // waves: ripples, wind sea and swell from one tiling map; what a pixel cannot show widens the highlight instead
  vec3 seen = 1. - vec3(smoothstep(.15, 4., ft), smoothstep(.8, 18., ft), smoothstep(5., 100., ft)); vec2 sl = vec2(0.), wb = vec2(0.);
  vec2 w = vec2(dot(p, WIND), dot(p, vec2(-WIND.y, WIND.x)));                // along and across the wind
  if (seen.z > 0.) sl += (texture(tWave, (w - uT * vec2(6., 0.)) / 1033.).xy - .5) * .15 * seen.z * (.35 + .65 * open);
  if (seen.y > 0.) { wb = (texture(tWave, (w - uT * vec2(3.1, 0.)) / 127.).xy + texture(tWave, (mat2(.97, .24, -.24, .97) * w - uT * vec2(3.9, 0.)) / 211. + .37).xy - 1.) * 4.2 * seen.y; sl += wb * .052 * (.6 + .4 * open) * (.55 + .9 * texture(tDetail, p / 2300.).r); }
  if (seen.x > 0.) sl += (texture(tWave, (mat2(.94, -.34, .34, .94) * w - uT * vec2(1.5, 0.)) / 29.).xy + texture(tWave, (mat2(.96, .28, -.28, .96) * w - uT * vec2(2., 0.)) / 47.3 + .61).xy - 1.) * .32 * seen.x;
  float fine = 1. - smoothstep(.01, .13, ft); if (fine > 0.) sl += (texture(tWave, (mat2(.89, .45, -.45, .89) * w - uT * vec2(.8, 0.)) / 6.3).xy - .5) * .42 * fine;   // the small ripples a person sees at the water's edge
  sl = sl.x * WIND + sl.y * vec2(-WIND.y, WIND.x); wb = wb.x * WIND + wb.y * vec2(-WIND.y, WIND.x);
  sl *= calm;
  float var = calm * calm * (.0006 + .0034 * (1. - fine) + dot(vec3(.0048, .0038, .0009), 1. - seen)), sg = sqrt(var);
  vec3 N = normalize(vec3(-sl.x, 1., -sl.y)); float nv = max(dot(N, V), .012);
  float F = .02 + .98 * pow(1. - nv, 5. * exp(-2.69 * sg)) / (1. + 22.7 * pow(sg, 1.5));
  vec3 R = reflect(-V, N); R.y = abs(R.y) + sg * 2.5 * (1. - abs(R.y)); R = normalize(R);
  vec3 sky = mix(skyCol(R, uTop), uCloudCol, .16 * smoothstep(0., .18, R.y)) + sunGlow(max(dot(R, L), 0.));
  // light back out of the water: deep blue-green, paler over sand and in the last metres to the shore
  vec3 E = irr(vec3(0., 1., 0.)) + uSunE * max(uSunL.y, 0.);
  vec3 body = mix(mix(vec3(.012, .046, .052), vec3(.009, .036, .052), open), vec3(.010, .017, .018), lake); float fk = 0.;
  if (off < 190. && lake < .5) {
    vec2 n = inland(p); vec3 sc = uImg > .5 ? picture(p + n * (off + 22.)) : vec3(.4); float lum = dot(sc, vec3(.3, .59, .11)), sand = smoothstep(.40, .60, lum) * smoothstep(-.02, .05, sc.r - sc.b);
    body = mix(body, vec3(.055, .15, .145), exp(-max(off + 6. * wb.x, 0.) / (18. + 60. * sand)) * (.25 + .75 * sand) * (1. - smoothstep(150., 190., off)));
    // foam: thin lines of lace running in, broad white water where the open sea meets rock
    float surf = open * open, wd = 3. + 5. * sand + 22. * surf * (1. - .6 * sand);
    if (off < wd * 1.5) {
      vec4 q = texture(tDetail, (p + n * uT * .5) / 61.); float ph = off / (wd * .55 + 5.) + uT * .13 + q.r * 1.4, lace = q.b, by = 1. - smoothstep(.05, .6, ft);
      if (by > 0.) lace = mix(lace, .62 * texture(tDetail, (p + n * uT * .35) / 7.3 + wb * .02).g + .38 * texture(tDetail, (p.yx + n * uT * .25) / 2.3).b, by);   // close to the eye: a net of bubbles
      float line = pow(.5 + .5 * sin(ph * 6.2832), 4.), band = 1. - smoothstep(wd * .25, wd, off + (q.g - .5) * wd * .9), cov = band * (.20 + .80 * line * (1. - .3 * surf)) * (.66 + .34 * surf) + .25 * band * surf, w = mix(.42, .13, by);
      fk = smoothstep(1. - cov - w, 1. - cov + w, lace) * smoothstep(0., .15, cov) * .9 * min(1., wd * 1.2 / max(fs, wd));
    }
  }
  vec3 col = mix(body * E * INV_PI, sky, F);
  vec3 H = normalize(V + L); vec2 z = -H.xz / max(H.y, .05) - sl; float v2 = var + .0009, hy = max(H.y * H.y, .02);
  col += uSunE * (.02 + .98 * pow(1. - max(dot(V, H), 0.), 5.)) * exp(-dot(z, z) / (2. * v2)) / (6.2832 * v2) / (4. * (max(V.y, 0.) + .1) * hy * hy) * smoothstep(0., .05, L.y);
  return mix(col, vec3(.8) * E * INV_PI, fk);
}
`;
const FAR_FRAG = FAR_SHADE + `
uniform sampler2D tNrm, tLand; uniform vec4 uGD; uniform float uCut, uEdge; uniform vec4 uCutR;
varying vec2 vH;                                       // height above the sea, 0..1 down a skirt
vec3 landCol(vec2 p, float d, vec3 Ng, float s, float cliff) {
  vec4 n2 = texture(tDetail, p / 811.), n1 = vec4(.5), n0 = vec4(.5); float f1 = 1. - smoothstep(9000., 16000., d), f0 = 1. - smoothstep(1500., 2600., d);   // blotches, stones and tussocks: one noise in three sizes
  if (f1 > 0.) n1 = mix(n1, texture(tDetail, p / 157.), f1);
  if (f0 > 0.) n0 = mix(n0, texture(tDetail, p / 27.), f0);
  float fine = 1. - smoothstep(11500., 12500., max(abs(p.x - 50.), abs(p.y + 20.)));
  vec3 c = vec3(.36, .37, .22);
  if (uImg > 0.) {
    vec2 q = p + (vec2(n1.r + n2.g, n1.b + n2.r) - 1.) * mix(34., 9., fine);  // ragged edges instead of blurred picture dots
    float in_ = mix(60., 24., fine); if (s < in_) q += inland(p) * (in_ - max(s, 0.));
    float inl = smoothstep(90., 150., s); vec3 pc = picture(q); pc = mix(pc, vec3(.37, .37, .24) * (.6 + dot(pc, vec3(.4))), smoothstep(mix(-.01, .04, inl), mix(.04, .10, inl), pc.b - pc.r));   // no painted water on islands, shores and in harbours the maps count as land
    c = mix(c, pc, uImg);
  }
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), lum = dot(c, vec3(.3, .59, .11)), sat = (mx - mn) / (mx + .03);
  float green = smoothstep(.0, .07, c.g - c.r);
  vec3 gc = grade(c);
  // direction the ground faces and how open it lies to the sky
  vec4 t = texture(tNrm, (p - uGD.xy) * uGD.zw); vec2 e = t.rg * 2. - 1.; e *= abs(e);
  vec3 N = vec3(e.x, sqrt(max(1. - dot(e, e), .01)), e.y);
  float rock = max((1. - smoothstep(.14, .34, sat)) * smoothstep(.27, .42, lum), 1. - smoothstep(.62, .80, N.y + (n1.r - .5) * .16));
  float a = mix(mix(.34, .20, green), .5, rock);
  float m = (n2.r - .5) * .55 + (n1.r - .5) * .8 + (n1.b - .5) * .35 + (n0.b - .5) * .7 + (n0.g - .5) * .5 * rock;
  vec3 base = lin(gc); float o = outNear(p);
  if (uEdge > 0. && o < 420.) { // next to the detailed square: the colours along its edge, ever more blurred outwards
    vec2 q = (clamp(p, vec2(${_f(NEAR.cx - NEAR.h + 2)}, ${_f(NEAR.cz - NEAR.h + 2)}), vec2(${_f(NEAR.cx + NEAR.h - 2)}, ${_f(NEAR.cz + NEAR.h - 2)})) - vec2(${_f(NEAR.cx - NEAR.h)}, ${_f(NEAR.cz - NEAR.h)})) / ${_f(NEAR.h * 2)};
    float k = smoothstep(0., 420., o); base = mix(textureLod(tLand, q, log2(1. + max(o, 0.) * .5)).rgb, base, k); rock *= k;
  }
  vec3 alb = base * (1. + a * m);
  alb = mix(alb, vec3(dot(base, vec3(.3, .59, .11))) * vec3(1.06, 1.03, .97) * (1. + m * .7), rock * .55);
  float fw = green * (1. - smoothstep(3500., 8000., d));
  if (fw > 0.) alb = mix(alb, vec3(.20, .195, .175), texture(tDetail, p / 293.).a * .17 * fw);   // field walls: thin pale lines round the small fields
  if (s < 30.) alb = mix(alb, alb * vec3(.62, .60, .56), (1. - smoothstep(2., 13. + 14. * n1.g, s)) * .75);   // wet stones above the tide
  if (cliff > 0.) { // bare rock in beds, grass on the ledges
    float y = vH.x + 3. * n2.r, u = p.x + p.y * .7, b = texture(tDetail, vec2(u * .0011, y * .021)).r, b2 = texture(tDetail, vec2(u * .006, y * .09)).g;
    vec3 rk = mix(vec3(.075, .072, .066), vec3(.21, .20, .175), clamp(b * .8 + b2 * .5 - .15, 0., 1.)); rk = mix(rk, alb, smoothstep(.62, .8, b) * .16);
    vec2 n = inland(p, 120.); alb = mix(alb, rk, cliff); N = normalize(mix(N, s < 40. ? vec3(-n.x, .22, -n.y) : Ng, cliff));   // lit by the run of the coast, not by single facets
  }
  N = normalize(N + vec3((n1.g - .5) * .30 + (n0.r - .5) * .22, 0., (n1.r - .5) * .30 + (n0.g - .5) * .22) * (.35 + .65 * rock) * N.y);
  return alb * (irr(N) * t.b + uSunE * max(dot(N, uSunL), 0.)) * INV_PI;
}
void main() {
  vec3 rx = dFdx(vRay), ry = dFdy(vRay); float ft = max(length(rx.xz), length(ry.xz));   // size of a pixel on the ground
  vec2 ct = abs(vP - uCutR.xy) - uCutR.zw;
  if (uCut > .5 && max(ct.x, ct.y) < -clamp(ft, 1.5, 25.)) discard;   // the detailed square is drawn there; a hair of overlap closes the seam
  float d = length(vRay), s = sdfPix(vP), fs = max(fwidth(s), .5); vec3 V = -vRay / d, Ng = normalize(cross(rx, ry)); if (Ng.y < 0.) Ng = -Ng;
  float cliff = abs(s) < 190. && fwidth(vH.y) == 0. ? (1. - smoothstep(.80, .92, Ng.y)) * smoothstep(.2, .45, openSea(vP)) : 0., k = max(clamp(.5 + s / fs, 0., 1.), cliff);
  vec3 c = vec3(0.);
  if (k > .004) c = k * landCol(vP, d, Ng, s, cliff);
  if (k < .996) c += (1. - k) * waterCol(vP, V, d, ft, s, fs, smoothstep(1.4, 1.8, vH.x));
  gl_FragColor = vec4(c, 1.);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = hazeOver(gl_FragColor.rgb, vRay);
  #include <colorspace_fragment>
}
`;
const SEA_FRAG = FAR_SHADE + `
void main() {
  vec3 rx = dFdx(vRay), ry = dFdy(vRay); float ft = max(length(rx.xz), length(ry.xz)), d = length(vRay), s = sdfPix(vP), fs = max(fwidth(s), .5);
  if (s > max(3., fs)) discard;                        // the sea does not run in under low land
  gl_FragColor = vec4(waterCol(vP, -vRay / d, d, ft, min(s, 0.), fs, 0.), 1.);
  #include <tonemapping_fragment>
  gl_FragColor.rgb = hazeOver(gl_FragColor.rgb, vRay);
  #include <colorspace_fragment>
}
`;

// ---- small textures made on the graphics card: tiling noise for the ground, a tiling field of waves for the water ----
function bakeTex(w, h, uniforms, frag, o = {}) {
  const rt = new THREE.WebGLRenderTarget(w, h, Object.assign({ format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: Math.min(MAX_ANISO, 4) }, o));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false });
  const q = new THREE.Mesh(g, m), sc = new THREE.Scene(), prev = renderer.getRenderTarget(); q.frustumCulled = false; sc.add(q);
  renderer.setRenderTarget(rt); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(prev);
  g.dispose(); m.dispose();
  return rt.texture;
}
const NOISE_GLSL = `
uint hs(uvec2 q) { q *= uvec2(1597334677u, 3812015801u); uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; return n * 2654435761u; }
float rn(vec2 i, float per) { i = mod(i, per); return float(hs(uvec2(i) + uvec2(uint(per) * 7u, 13u)) >> 16) / 65535.; }
float vn(vec2 p, float per) { vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(rn(i, per), rn(i + vec2(1., 0.), per), f.x), mix(rn(i + vec2(0., 1.), per), rn(i + vec2(1., 1.), per), f.x), f.y); }
float fb(vec2 u, float per, int oct) { float s = 0., a = .5, t = 0.; for (int o = 0; o < 6; o++) { if (o >= oct) break; s += a * vn(u * per, per); t += a; a *= .5; per *= 2.; } return s / t; }
`;
function bakeDetail() { // r: blotches  g: cracks and ridges  b: fine grain  a: thin lines round cells (field walls)
  return bakeTex(512, 512, {}, NOISE_GLSL + `void main() {
    vec2 u = gl_FragCoord.xy / 512.; float r = fb(u, 7., 6), b = fb(u, 41., 4);
    float g = 1. - abs(2. * fb(u + .02 * vec2(r, b), 9., 5) - 1.) * 2.6;
    vec2 p = u * 6. + (vec2(fb(u, 12., 3), fb(u + .37, 12., 3)) - .5) * .5, ip = floor(p); float f1 = 9., f2 = 9.;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = ip + vec2(i, j), o = vec2(rn(c, 6.), rn(c + 31., 6.)) * .75 + .12, e = abs(c + o - p); float d = max(e.x, e.y) * .7 + (e.x + e.y) * .3; if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
    gl_FragColor = clamp(vec4(.5 + (r - .5) * 2.1, .5 + (g - .5) * .9, .5 + (b - .5) * 2.2, 1. - smoothstep(.02, .055, f2 - f1)), 0., 1.);
  }`, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
}
function bakeWaves() { // slopes of the water along and across the wind (x: the way the waves run), in standard deviations: 0.5 + slope / 6
  return bakeTex(256, 256, {}, `void main() {
    vec2 u = gl_FragCoord.xy / 256., s = vec2(0.); float w = 0.;
    for (int i = 0; i < 48; i++) { float f = float(i), t = 2. * fract(f * .8191725 + .5) - 1., a = t * (.35 + .9 * t * t), r = fract(f * .6710436 + .3), ph = 6.2832 * fract(f * .5497004); r = 3. + 27. * r * r;
      vec2 k = floor(vec2(cos(a), sin(a)) * r + .5); float l = max(length(k), 1.), am = pow(l, -.35); s += k / l * am * cos(6.2832 * dot(k, u) + ph); w += .5 * am * am; }
    gl_FragColor = vec4(clamp(.5 + s / sqrt(w * .5) / 6., 0., 1.), .5, 1.);
  }`, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
}
// The pictures are kept as brightness and half-size colour difference: 2 bytes in place of 5.3 for every dot
function packPicture(bmp, small) {
  const t = new THREE.Texture(bmp); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const w = small ? bmp.width >> 1 : bmp.width, h = small ? bmp.height >> 1 : bmp.height, u = { t: { value: t }, s: { value: new THREE.Vector2(1 / w, 1 / h) } }, head = 'uniform sampler2D t; uniform vec2 s; void main() { vec3 c = texture(t, gl_FragCoord.xy * s';
  const Y = bakeTex(w, h, u, head + ').rgb; gl_FragColor = vec4(dot(c, vec3(.25, .5, .25))); }', { format: THREE.RedFormat, anisotropy: MAX_ANISO });
  const u2 = { t: u.t, s: { value: new THREE.Vector2(1 / (w >> 1), 1 / (h >> 1)) } };
  const C = bakeTex(w >> 1, h >> 1, u2, head + ').rgb; gl_FragColor = vec4(.5 * c.r - .5 * c.b + .50196, .5 * c.g - .25 * (c.r + c.b) + .50196, 0., 1.); }', { format: THREE.RGFormat, anisotropy: 2 });
  t.dispose();
  return [Y, C];
}

// ---- lights and haze ----
function farLights() { // the far scene has its own lights, always equal to the main ones
  const F = FAR, U = F.U;
  F.hemi.color.copy(hemi.color); F.hemi.groundColor.copy(hemi.groundColor); F.hemi.intensity = hemi.intensity;
  F.sun.color.copy(sun.color); F.sun.intensity = sun.intensity; F.sun.position.copy(SUN_DIR).multiplyScalar(1000);
  F.probe.intensity = 1; F.probe.sh.copy(skyProbe.sh).scale(skyProbe.intensity);
  U.uSunE.value.set(sun.color.r, sun.color.g, sun.color.b).multiplyScalar(sun.intensity);
  U.uHemiS.value.set(hemi.color.r, hemi.color.g, hemi.color.b).multiplyScalar(hemi.intensity);
  U.uHemiG.value.set(hemi.groundColor.r, hemi.groundColor.g, hemi.groundColor.b).multiplyScalar(hemi.intensity);
}
function setHaze(camY) {
  const b = 3.912 / FAR.vis * Math.exp(-Math.max(camY - SEA_Y, 0) / HAZE_H);
  HAZE_U[0] = b * HAZE_TINT[0]; HAZE_U[1] = b * HAZE_TINT[1]; HAZE_U[2] = b * HAZE_TINT[2]; HAZE_U[3] = 1 / HAZE_H;
}

// ---- the quadtree ----
// Level L patches are 320 * 2^L m wide (cells of 20 * 2^L m) and lie on the lines of the 80 m height map.
const QT = { top: 10, x0: 50 - 163840, z0: -20 - 163840, E: [], LO: [], HI: [], CLIFF: null, n: 0, max: 900, tol: 1.4, tolMin: IS_TOUCH ? 2.4 : 1.4, limit: IS_TOUCH ? 110 : 240, buf: null, attr: null, moved: true };
for (let L = 0; L <= QT.top; L++) { const n = L < 2 ? 0 : 4 ** (QT.top - L), sag = (20 * 2 ** L) ** 2 * CURV / 4; QT.E.push(new Float32Array(n).fill(sag)); QT.LO.push(new Float32Array(n)); QT.HI.push(new Float32Array(n)); }
const _qs = { x: 0, y: 0, z: 0, k: 1, cut: false, pl: new Float64Array(20) };
function qtNode(L, i, j, m, e, lo, hi) {
  const s = 320 * 2 ** L, x0 = QT.x0 + i * s, z0 = QT.z0 + j * s, x1 = x0 + s, z1 = z0 + s, C = FAR.U.uCutR.value, Q = _qs;
  if (Q.cut && x0 >= C.x - C.z && x1 <= C.x + C.z && z0 >= C.y - C.w && z1 <= C.y + C.w) return; // under the detailed square
  if (L > 1) { const k = j * (1 << (QT.top - L)) + i; e = QT.E[L][k]; lo = QT.LO[L][k]; hi = QT.HI[L][k]; }
  const ax = Math.max(Math.abs(x0 - 50), Math.abs(x1 - 50)), az = Math.max(Math.abs(z0 + 20), Math.abs(z1 + 20)), bx = Math.max(x0 - 50, 50 - x1, 0), bz = Math.max(z0 + 20, -20 - z1, 0);
  const y0 = SEA_Y + lo - (ax * ax + az * az) * CURV - 4, y1 = SEA_Y + hi - (bx * bx + bz * bz) * CURV + 2, P = Q.pl;
  for (let p = 0; p < 20; p += 4) if (P[p] * (P[p] > 0 ? x1 : x0) + P[p + 1] * (P[p + 1] > 0 ? y1 : y0) + P[p + 2] * (P[p + 2] > 0 ? z1 : z0) + P[p + 3] < 0) return; // out of view
  const dx = Math.max(x0 - Q.x, Q.x - x1, 0), dy = Math.max(y0 - Q.y, Q.y - y1, 0), dz = Math.max(z0 - Q.z, Q.z - z1, 0), d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d > FAR_REACH) return;
  const r = e * Q.k;                                   // seen from nearer than this the patch is too coarse
  if (L > 0 && d < r) {
    const c = clamp((d / r - 0.68) / 0.3, 0, 1), a = Q.x > x0 + s / 2 ? 1 : 0, b = Q.z > z0 + s / 2 ? 1 : 0, ee = L === 2 ? e * 0.35 : 0; // nearest quarter first
    qtNode(L - 1, i * 2 + a, j * 2 + b, c, ee, lo, hi); qtNode(L - 1, i * 2 + 1 - a, j * 2 + b, c, ee, lo, hi);
    qtNode(L - 1, i * 2 + a, j * 2 + 1 - b, c, ee, lo, hi); qtNode(L - 1, i * 2 + 1 - a, j * 2 + 1 - b, c, ee, lo, hi);
    return;
  }
  if (QT.n >= QT.max) return;
  const o = QT.n++ * 4, B = QT.buf; B[o] = x0; B[o + 1] = z0; B[o + 2] = 20 * 2 ** L; B[o + 3] = m;
}
const _qRange = { start: 0, count: 0 }, _qLast = new Float64Array(18), _qM = new THREE.Matrix4(), _qF = new THREE.Frustum();
function selectPatches(cam, cut) {
  _qM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  let same = !QT.moved && _qLast[16] === QT.tol && _qLast[17] === (cut ? 1 : 0); for (let i = 0; i < 16; i++) if (_qLast[i] !== _qM.elements[i]) { same = false; _qLast[i] = _qM.elements[i]; }
  if (same) return;
  QT.moved = false; _qLast[17] = cut ? 1 : 0;
  _qF.setFromProjectionMatrix(_qM);
  for (let p = 0; p < 5; p++) { const q = _qF.planes[p === 4 ? 5 : p]; _qs.pl[p * 4] = q.normal.x; _qs.pl[p * 4 + 1] = q.normal.y; _qs.pl[p * 4 + 2] = q.normal.z; _qs.pl[p * 4 + 3] = q.constant; }
  _qs.x = cam.position.x; _qs.y = cam.position.y; _qs.z = cam.position.z; _qs.cut = cut;
  for (let k = 0; k < 12; k++) {
    _qs.k = 450 / Math.tan(cam.fov * Math.PI / 360) / QT.tol; QT.n = 0;
    qtNode(QT.top, 0, 0, 0, 0, 0, 0);
    if (QT.n <= QT.limit * 1.12) break;
    QT.tol *= 1.1;
  }
  _qLast[16] = QT.tol;
  // where a view needs more patches than the budget, allow a little more error; go back to full detail as soon as there is room
  if (QT.n > QT.limit) QT.tol *= 1.01; else if (QT.n < QT.limit * 0.9 && QT.tol > QT.tolMin) QT.tol = Math.max(QT.tolMin, QT.tol * 0.985);
  FAR.land.geometry.instanceCount = QT.n; _qRange.count = QT.n * 4; if (!QT.attr.updateRanges.length) QT.attr.updateRanges.push(_qRange); QT.attr.needsUpdate = true;
}
function patchGeometry() { // 16 x 16 cells with a skirt; z = 1 marks the lower edge of the skirt
  const N = 16, p = [], ix = [], V = (i, j) => j * (N + 1) + i;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) p.push(i, j, 0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) ix.push(V(i, j), V(i, j + 1), V(i + 1, j), V(i + 1, j), V(i, j + 1), V(i + 1, j + 1));
  const edge = (f) => { let a = -1; for (let k = 0; k <= N; k++) { const [i, j] = f(k), t = V(i, j), b = p.length / 3; p.push(i, j, 1); if (a >= 0) { const ta = V(...f(k - 1)); ix.push(ta, a, t, t, a, b); } a = b; } };
  edge((k) => [k, N]); edge((k) => [N - k, 0]); edge((k) => [N, N - k]); edge((k) => [0, k]);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  QT.buf = new Float32Array(QT.max * 4); QT.attr = new THREE.InstancedBufferAttribute(QT.buf, 4); QT.attr.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aNode', QT.attr); g.instanceCount = 0;
  g.boundingSphere = new THREE.Sphere(V3(0, 0, 0), 1e6);
  return g;
}

// ---- heights on the processor: the same surface the vertex shader draws ----
const outNear = (x, z) => Math.max(Math.abs(x - NEAR.cx), Math.abs(z - NEAR.cz)) - NEAR.h;
const farFade = (x, z) => 1 - smoothstep(0, 5000, Math.max(Math.abs(x - 10010) - 49960, Math.abs(z - 2020) - 53960));
function shoreDist(x, z) { // signed distance to the shore (m), + on land; exact to about 110 m, then only a sign
  const k = smoothstep(40, 190, outNear(x, z)), W = WGRID.far_water, w = WGRID.near_water;
  if (!W && !w) return 200;
  if (!W || (w && k === 0)) return w.at(x, z);
  return !w || k === 1 ? W.at(x, z) : lerp(w.at(x, z), W.at(x, z), k);
}
function farDem(x, z) {
  const k = smoothstep(40, 190, outNear(x, z)), D = WGRID.far_dem, n = WGRID.near_dem, h = k > 0 && D ? (D.at(x, z) - SEA_Y) * farFade(x, z) : 0;
  return k < 1 && n ? lerp(n.at(x, z) - SEA_Y, h, k) : h;
}
const _cr = (t, o) => { const a = t * t, b = a * t; o[0] = -0.5 * t + a - 0.5 * b; o[1] = 1 - 2.5 * a + 1.5 * b; o[2] = 0.5 * t + 2 * a - 1.5 * b; o[3] = 0.5 * b - 0.5 * a; return o; }, _cra = [0, 0, 0, 0], _crb = [0, 0, 0, 0];
function farHeight(x, z) { // metres above the sea, without the Earth's curvature
  const D = WGRID.far_dem; let h = farDem(x, z); if (!D || !D.q) return Math.max(h, 0);
  const s = shoreDist(x, z), q = D.q, nx = D.nx, fx = (x - D.x0) / D.dx, fz = (z - D.z0) / D.dz, i = Math.floor(fx), j = Math.floor(fz);
  const H = (a, b) => q[clamp(j + b, 0, D.nz - 1) * nx + clamp(i + a, 0, nx - 1)] * D.scale;
  if (s > 110) {
    const k = smoothstep(110, 190, s) * smoothstep(40, 190, outNear(x, z));
    if (k > 0) { const a = _cr(fx - i, _cra), b = _cr(fz - j, _crb); let v = 0; for (let r = 0; r < 4; r++) v += b[r] * (a[0] * H(-1, r - 1) + a[1] * H(0, r - 1) + a[2] * H(1, r - 1) + a[3] * H(2, r - 1)); h = lerp(h, Math.max(v, 0) * farFade(x, z), k); }
  }
  if (Math.abs(s) >= 185) return h;
  if (s < 0) return Math.min(h, Math.min(H(0, 0), H(1, 0), H(0, 1), H(1, 1)) * farFade(x, z));
  let gx = shoreDist(x + 40, z) - shoreDist(x - 40, z), gz = shoreDist(x, z + 40) - shoreDist(x, z - 40); const l = Math.max(Math.hypot(gx, gz), 1); gx /= l; gz /= l;
  const a = farDem(x + gx * (110 - s), z + gz * (110 - s)), low = farDem(x - gx * (s + 75), z - gz * (s + 75));
  const c = openSea(x, z) * smoothstep(14, 30, a - low) * (1 - smoothstep(1.15, 1.4, (farDem(x + gx * (190 - s), z + gz * (190 - s)) - low) / Math.max(a - low, 1)));
  return Math.max(lerp(h, Math.max(h, a), c * (1 - smoothstep(130, 185, s))), Math.min(s * 0.05, 1.2));
}
function openSea(x, z) { // 0..1: may the shore here have cliffs? (as in the vertex shader)
  const g = FAR.expo; if (!g) return 0;
  const u = clamp((x - g.x0) / g.dx, 0, g.nx - 1.001), v = clamp((z - g.z0) / g.dz, 0, g.nz - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.nx + i, e = g.v;
  return smoothstep(0.2, 0.45, ((e[k] * (1 - a) + e[k + 1] * a) * (1 - b) + (e[k + g.nx] * (1 - a) + e[k + g.nx + 1] * a) * b) / 255);
}
// Height of the drawn land or water outside the detailed square, Earth's curvature included
function farY(x, z) { return SEA_Y - GEO.drop(x, z) + farHeight(x, z); }
const groundAt = (x, z) => (typeof worldY === 'function' ? worldY(x, z) : inNear(x, z) ? Math.max(terrainY(x, z), SEA_Y - GEO.drop(x, z)) : farY(x, z)); // anywhere (worldY: 59-land.js)
// Colour of the far land at a place (satellite colour, sRGB 0..1), for the detailed ground to blend into at its edge
function farTint(x, z, out) {
  const T = FAR.tint; if (!T) return null;
  const u = clamp((x - T.x0) / T.d - 0.5, 0, T.n - 1.001), v = clamp((T.z1 - z) / T.d - 0.5, 0, T.n - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, p = T.px;
  for (let c = 0; c < 3; c++) { const k = (j * T.n + i) * 4 + c, m = k + T.n * 4; out[c] = ((p[k] * (1 - a) + p[k + 4] * a) * (1 - b) + (p[m] * (1 - a) + p[m + 4] * a) * b) / 255; }
  return out;
}

// ---- building the scene (called from init, before the map data is in) ----
function buildHorizon() {
  const U = FAR.U;
  U.tDetail.value = bakeDetail(); U.tWave.value = bakeWaves();
  const mat = new THREE.ShaderMaterial({ name: 'farLand', uniforms: U, vertexShader: FAR_VERT, fragmentShader: FAR_FRAG, fog: false, side: THREE.DoubleSide });
  FAR.land = new THREE.Mesh(patchGeometry(), mat); FAR.land.name = 'Far_Land_And_Sea'; FAR.land.frustumCulled = false; FAR.land.raycast = farRaycast;
  FAR.scene.add(FAR.land);
  if (typeof LAND === 'undefined') U.uCutR.value.set(50, 0, 1545, 1495); // without the detailed land (59-land.js) the old, smaller ground stands here
  // two empty objects in the school scene mark the moments when the depth range changes and the far scene is drawn
  const mark = (order, fn) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); g.setDrawRange(3, 3);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, fog: false })); m.name = 'pass_mark'; m.renderOrder = order; m.frustumCulled = false; m.raycast = () => {}; m.onBeforeRender = fn; scene.add(m);
  };
  const gl = renderer.getContext();
  mark(-1e9, () => { if (FAR.inside) gl.depthRange(0, DEPTH_SPLIT); });
  mark(1e9, () => { if (FAR.inside) gl.depthRange(DEPTH_SPLIT, 1); renderer.autoClear = false; farPass(); renderer.autoClear = true; if (FAR.inside) gl.depthRange(0, DEPTH_SPLIT); });
  setNearGrids(); buildNearSea();
  HOOK.world.unshift(loadFarLand);                     // before everything else that waits for the maps
}
const gridMap = (v, g) => v.set(g.x0 - g.dx / 2, g.z0 - g.dz / 2, 1 / (g.nx * g.dx), 1 / (g.nz * g.dz));
function gridTexture(a, g, format, type, mip) {
  const t = new THREE.DataTexture(a, g.nx, g.nz, format, type); t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mip; t.anisotropy = mip ? Math.min(MAX_ANISO, 4) : 1; t.needsUpdate = true;
  return t;
}
// The maps round the detailed square: its shore, and heights for the far land to start from at the border
function setNearGrids() {
  const W = WGRID.near_water, D = WGRID.near_dem, U = FAR.U; if (!W || !D || FAR.nearGrids) return;
  FAR.nearGrids = true;
  U.tSdfN.value = gridTexture(Uint8Array.from(W.v, (v) => clamp(Math.round(v) + 128, 0, 255)), W, THREE.RedFormat, THREE.UnsignedByteType, true); gridMap(U.uGN.value, W); U.uSQ.value.y = 1;
  const h = new Uint16Array(D.nx * D.nz);
  for (let k = 0; k < h.length; k++) { // follow the edge of the drawn terrain where it differs from the map
    const i = k % D.nx, x = D.x0 + i * D.dx, z = D.z0 + ((k - i) / D.nx) * D.dz, o = outNear(x, z);
    if (o > -1 && o < 160) { const ex = clamp(x, NEAR.cx - NEAR.h, NEAR.cx + NEAR.h), ez = clamp(z, NEAR.cz - NEAR.h, NEAR.cz + NEAR.h), e = terrainY(ex, ez) + GEO.drop(ex, ez) - Math.max(D.at(ex, ez), SEA_Y); if (Math.abs(e) < 3) D.v[k] += e * (1 - Math.max(o, 0) / 160); }
    h[k] = THREE.DataUtils.toHalfFloat(Math.max(D.v[k] - SEA_Y, 0));
  }
  U.tDemN.value = gridTexture(h, D, THREE.RedFormat, THREE.HalfFloatType, false); gridMap(U.uGM.value, D);
}
function buildNearSea() { // Galway Bay inside the detailed square: the same water, at mean sea level less the Earth's curvature
  const W = WGRID.near_water, D = WGRID.near_dem; if (!W || !D || FAR.sea) return;
  const n = 30, s = (2 * NEAR.h) / n, x0 = NEAR.cx - NEAR.h, z0 = NEAR.cz - NEAR.h, pos = [], uv = [], nor = [], ix = [], id = new Map();
  const vert = (i, j) => { const k = j * (n + 1) + i; let v = id.get(k); if (v === undefined) { v = pos.length / 3; id.set(k, v); const x = x0 + i * s, z = z0 + j * s; pos.push(x, SEA_Y - GEO.drop(x, z), z); uv.push(x / 30, -z / 30); nor.push(0, 1, 0); } return v; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let wet = false; for (let b = 0; b <= 8 && !wet; b++) for (let a = 0; a <= 8; a++) { const x = x0 + (i + a / 8) * s, z = z0 + (j + b / 8) * s; if (W.at(x, z) < 14 && D.at(x, z) < SEA_Y + 1.5) { wet = true; break; } }
    if (!wet) continue;
    const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1); ix.push(a, c, b, b, c, d);
  }
  if (!ix.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  FAR.sea = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'nearSea', uniforms: FAR.U, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, fog: false }));
  FAR.sea.name = 'Galway_Bay'; FAR.sea.userData.origMat = MAT.sea; // the download gets an ordinary water material
  if (typeof LAND === 'undefined') for (const m of G.terrain.children) if (m.name === 'Galway_Bay') { m.material = FAR.sea.material; m.userData.origMat = MAT.sea; m.scale.set(3090 / 9000, 1, 590 / 5200); m.position.set(50, m.position.y, -1205); } // the old sea, only where the old ground dips under it
  G.terrain.add(FAR.sea);
}

// ---- map data: read in slices of a few milliseconds, so the picture never stalls ----
const SLICE = { t: 0, async rest(ms = 6) { if (performance.now() - this.t > ms) { await new Promise((r) => setTimeout(r, 0)); this.t = performance.now(); } } };
async function sliced(n, fn) { for (let k = 0; k < n; k++) { fn(k); if (performance.now() - SLICE.t > 6) await SLICE.rest(); } }
async function loadGridSliced(name) { // as loadGrid; the numbers stay packed: value = q * scale + offset
  if (WGRID[name] && WGRID[name].q) return WGRID[name];
  const u = await worldBlob(name); if (!u) return null;
  SLICE.t = performance.now();
  const d = new DataView(u.buffer, u.byteOffset, u.byteLength), nx = d.getInt32(4, true), nz = d.getInt32(8, true), [x0, z0, dx, dz, scale, offset] = [12, 16, 20, 24, 28, 32].map((o) => d.getFloat32(o, true));
  const two = d.getInt32(36, true) === 2, n = nx * nz, H = 40, q = two ? new Int16Array(n) : new Int8Array(n);
  await sliced(nz, (j) => { for (let i = 0, k = j * nx, a = 0, c = 0; i < nx; i++, k++) { const b = j ? q[k - nx] : 0; q[k] = (two ? u[H + k] | (u[H + n + k] << 8) : u[H + k]) + a + b - c; a = q[k]; c = b; } });
  const g = { nx, nz, x0, z0, dx, dz, q, scale, offset, x1: x0 + (nx - 1) * dx, z1: z0 + (nz - 1) * dz };
  Object.defineProperty(g, 'v', { get() { return Float32Array.from(q, (v) => v * scale + offset); } });
  g.has = (x, z) => x >= x0 && x <= g.x1 && z >= z0 && z <= g.z1;
  g.at = (x, z) => {
    const fx = Math.min(Math.max((x - x0) / dx, 0), nx - 1.001), fz = Math.min(Math.max((z - z0) / dz, 0), nz - 1.001), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * nx + i;
    return ((q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + nx] * (1 - a) + q[k + nx + 1] * a) * b) * scale + offset;
  };
  return (WGRID[name] = g);
}
async function loadFarLand() {
  const U = FAR.U, pics = [worldImage('img_far'), worldImage('img_mid')]; // the browser decodes the pictures meanwhile
  for (const n of ['near_water', 'near_dem']) if (!WGRID[n]) await loadGrid(n);
  setNearGrids(); buildNearSea();
  const D = await loadGridSliced('far_dem'), W = D && await loadGridSliced('far_water');
  if (D && W) {
    const { nx, nz, q } = D, rest = () => SLICE.rest(0), n = nx * nz;
    await clearShore(D, W); const expT = await farExposure(D); FAR.expo = expT; await raiseCliffs(D, W);
    const half = new Uint16Array(4096); for (let k = 0; k < 4096; k++) half[k] = THREE.DataUtils.toHalfFloat(k * D.scale);
    const a = new Uint16Array(n); await sliced(nz, (j) => { for (let k = j * nx, e = k + nx; k < e; k++) a[k] = half[q[k] > 0 ? q[k] : 0]; });
    const b = new Uint8Array(W.nx * W.nz); await sliced(W.nz, (j) => { for (let k = j * W.nx, e = k + W.nx; k < e; k++) b[k] = W.q[k] + 128; });
    const demT = gridTexture(a, D, THREE.RedFormat, THREE.HalfFloatType, false), sdfT = gridTexture(b, W, THREE.RedFormat, THREE.UnsignedByteType, true);
    const nrmT = await farNormals(D); await farErrors(D, W); await rest();
    for (const t of [demT, sdfT, nrmT, expT.t]) { renderer.initTexture(t); t.image.data = null; await nextFrame(); }
    U.tDem.value = demT; gridMap(U.uGD.value, D); U.uDN.value.set(nx, nz); U.tSdf.value = sdfT; gridMap(U.uGS.value, W); U.uSQ.value.x = W.scale;
    U.tNrm.value = nrmT; U.tExpo.value = expT.t; gridMap(U.uGE.value, expT); QT.moved = true;
    if (!FAR.nearGrids) { U.tSdfN.value = sdfT; U.uGN.value.copy(U.uGS.value); U.uSQ.value.y = W.scale; U.tDemN.value = demT; U.uGM.value.copy(U.uGD.value); }
  }
  for (const [p, a, b, mid] of [[pics[0], 'tFarY', 'tFarC', false], [pics[1], 'tMidY', 'tMidC', true]]) {
    const bmp = await p; if (!bmp) continue;
    if (mid) { // a copy of the part round the detailed square stays readable for farTint
      const px = bmp.width / 24000, n = Math.ceil(5200 * px), sx = Math.floor((NEAR.cx - 2600 + 11950) * px), sy = Math.floor((11980 - (NEAR.cz + 2600)) * px), c = document.createElement('canvas'); c.width = c.height = n;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, sx, sy, n, n, 0, 0, n, n); FAR.tint = { px: g.getImageData(0, 0, n, n).data, n, d: 1 / px, x0: sx / px - 11950, z1: 11980 - sy / px };
    }
    await nextFrame();
    const [Y, C] = packPicture(bmp, IS_TOUCH); U[a].value = Y; U[b].value = C; bmp.close(); await nextFrame();
  }
  if (FAR.tint) { U.uImg.value = 1; if (typeof onFarTint === 'function') onFarTint(); }
  if (TEX.land) { U.tLand.value = TEX.land; U.uEdge.value = 1; } // the painted colours of the detailed square (59-land.js)
  FAR.ready = !!D; // the haze lifts (farFrame)
}
async function clearShore(D, W) { // the two maps can disagree by a cell at the coast: a height standing in the sea goes to sea level
  const { nx, nz, q } = D, hit = [];
  await sliced(nz, (j) => { if (j && j < nz - 1) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (q[k] > 0 && q[k] < 60 && (q[k - 1] === 0 || q[k + 1] === 0 || q[k - nx] === 0 || q[k + nx] === 0) && W.at(D.x0 + i * D.dx, D.z0 + j * D.dz) < -4) hit.push(k); } });
  for (const k of hit) q[k] = 0;
}
// The 80 m grid smears cliffs into ramps up to 250 m wide. Where the ground stands high close to the sea and levels off behind,
// the heights between the shoreline and that level are raised to it.
async function raiseCliffs(D, W) {
  const { nx, nz, q, scale } = D, at = (x, z) => D.at(x, z) - SEA_Y, up = new Map(), pw = 1 << (QT.top - 2); QT.CLIFF = new Float32Array(pw * pw);
  await sliced(nz, (j) => {
    for (let i = 0; i < nx; i++) {
      if (q[j * nx + i] < 6) continue;
      const x = D.x0 + i * D.dx, z = D.z0 + j * D.dz, s = W.at(x, z); if (s <= 0 || s >= 120) continue;
      let gx = W.at(x + 40, z) - W.at(x - 40, z), gz = W.at(x, z + 40) - W.at(x, z - 40); const l = Math.hypot(gx, gz); if (l < 40) continue; gx /= l; gz /= l;
      const f = (t) => at(x + gx * (t - s), z + gz * (t - s)), f80 = f(80); if (f80 < 9 || f(-80) > 2.5) continue;
      let t = 110, h = f(110), g; while (t < 430 && (g = f(t + 80)) > h * 1.07) { t += 80; h = g; }
      const w = t >= 430 ? 0 : smoothstep(9, 15, f80) * smoothstep(0.36, 0.46, f80 / h) * openSea(x, z); if (w < 0.05) continue;
      for (let u = 0; u <= t; u += 40) {
        const a = Math.round((x + gx * (u - s) - D.x0) / D.dx), b = Math.round((z + gz * (u - s) - D.z0) / D.dz), k = b * nx + a; if (a < 0 || b < 0 || a >= nx || b >= nz || !(q[k] > 0) || W.at(D.x0 + a * D.dx, D.z0 + b * D.dz) <= 0) continue;
        const v = lerp(q[k], Math.max(q[k], h / scale), w); if (v > (up.get(k) || 0)) up.set(k, v);
      }
      const c = Math.floor((z - QT.z0) / 1280) * pw + Math.floor((x - QT.x0) / 1280); QT.CLIFF[c] = Math.max(QT.CLIFF[c], h * w);
    }
  });
  for (const [k, v] of up) q[k] = Math.max(q[k], Math.round(v));
}
// Which way the land faces, from the height map, and how much sky it sees (valleys and corries lie darker)
async function farNormals(D) {
  const { nx, nz, q, scale } = D, a = new Uint8Array(nx * nz * 4), m = 8, bx = Math.ceil(nx / m), bz = Math.ceil(nz / m), B = new Float32Array(bx * bz), enc = (v) => Math.round((0.5 + 0.5 * Math.sign(v) * Math.sqrt(Math.abs(v))) * 255);
  await sliced(bz, (j) => { for (let i = 0; i < bx; i++) { let s = 0, c = 0; for (let v = j * m; v < Math.min(nz, j * m + m); v += 2) for (let u = i * m; u < Math.min(nx, i * m + m); u += 2) { s += q[v * nx + u]; c++; } B[j * bx + i] = s / c * scale; } });
  const C = B.slice(); for (let j = 1; j < bz - 1; j++) for (let i = 1; i < bx - 1; i++) { const k = j * bx + i; C[k] = (B[k] * 4 + 2 * (B[k - 1] + B[k + 1] + B[k - bx] + B[k + bx]) + B[k - bx - 1] + B[k - bx + 1] + B[k + bx - 1] + B[k + bx + 1]) / 16; }
  await sliced(nz, (j) => {
    const jm = Math.max(j - 1, 0) * nx, jp = Math.min(j + 1, nz - 1) * nx, fz = clamp((j - 3.5) / m, 0, bz - 1.001), b = fz | 0, w = fz - b;
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i, h = q[k], o = k * 4, up = (v) => (v === 0 && h > 28 ? h : v); // on a cliff top the ground does not lean towards the sea
      const gx = (up(q[k + (i ? -1 : 0)]) - up(q[k + (i < nx - 1 ? 1 : 0)])) * scale / 160, gz = (up(q[jm + i]) - up(q[jp + i])) * scale / 160;
      if (!h || (!gx && !gz)) { a[o] = a[o + 1] = 128; a[o + 2] = a[o + 3] = 255; if (!h) continue; }
      const l = 1 / Math.sqrt(1 + gx * gx + gz * gz), fx = clamp((i - 3.5) / m, 0, bx - 1.001), c = fx | 0, u = fx - c, r = b * bx + c, avg = (C[r] * (1 - u) + C[r + 1] * u) * (1 - w) + (C[r + bx] * (1 - u) + C[r + bx + 1] * u) * w;
      a[o] = enc(gx * l); a[o + 1] = enc(gz * l); a[o + 2] = Math.round(255 * clamp(1 - (avg - h * scale) / 260 - (1 - l) * 0.35, 0.5, 1)); a[o + 3] = 255;
    }
  });
  return gridTexture(a, D, THREE.RGBAFormat, THREE.UnsignedByteType, true);
}
// How open the sea lies to the Atlantic, on a 400 m grid: open water in five directions between south and north-west
async function farExposure(D) {
  const nx = Math.floor(D.nx / 5), nz = Math.floor(D.nz / 5), g = { nx, nz, x0: D.x0 + 160, z0: D.z0 + 160, dx: 400, dz: 400 }, land = new Uint8Array(nx * nz), e = new Float32Array(nx * nz);
  await sliced(nz, (j) => { for (let i = 0; i < nx; i++) { let c = 0; for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) if (D.q[(j * 5 + v) * D.nx + i * 5 + u] > 0) c++; land[j * nx + i] = c > 4 ? 1 : 0; } });
  const rays = [[190, 0.6], [220, 1], [250, 1.3], [280, 1.1], [310, 0.7]].map(([b, w]) => [...GEO.dir(b), w]), steps = [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36];
  await sliced(nz, (j) => {
    for (let i = 0; i < nx; i++) {
      let s = 0; for (const [dx, dz, w] of rays) { let r = steps.length; for (let k = 0; k < steps.length; k++) { const a = Math.round(i + dx * steps[k]), b = Math.round(j + dz * steps[k]); if (a < 0 || b < 0 || a >= nx || b >= nz) break; if (land[b * nx + a]) { r = k; break; } } s += w * smoothstep(2, 10, r); }
      e[j * nx + i] = land[j * nx + i] ? -1 : s / 4.7;
    }
  });
  for (let p = 0; p < 2; p++) { const c = e.slice(); for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (c[k] < 0) { let m = -1; for (const o of [-1, 1, -nx, nx, -nx - 1, nx + 1, 1 - nx, nx - 1]) m = Math.max(m, c[k + o]); e[k] = m; } } } // land next to the shore takes the value of the water beside it
  g.v = Uint8Array.from(e, (v) => Math.round(clamp(v, 0, 1) * 255)); g.t = gridTexture(g.v, g, THREE.RedFormat, THREE.UnsignedByteType, false);
  return g;
}
// For every patch: its lowest and highest ground, and how far its coarser grid strays from the true surface
async function farErrors(D, W) {
  const { nx, nz, q, scale } = D, ox = Math.round((D.x0 - QT.x0) / 80), oz = Math.round((D.z0 - QT.z0) / 80);
  const at = (i, j) => { i -= ox; j -= oz; if (i >= 0 && j >= 0 && i < nx && j < nz) return q[j * nx + i] * scale; const a = clamp(i, 0, nx - 1), b = clamp(j, 0, nz - 1); return q[b * nx + a] * scale * (1 - smoothstep(0, 5000, 80 * Math.max(Math.abs(a - i), Math.abs(b - j)))); };
  let cl = QT.CLIFF;
  for (let L = 2; L <= QT.top; L++) {
    const n = 1 << (QT.top - L), st = 1 << (L - 2), hs = st >> 1, E = QT.E[L], LO = QT.LO[L], HI = QT.HI[L], next = L < QT.top ? new Float32Array(n * n / 4) : null;
    await sliced(n, (j) => {
      for (let i = 0; i < n; i++) {
        const k = j * n + i, i0 = i * 16 * st, j0 = j * 16 * st, ch = Math.min(cl[k], 110); let e = E[k], lo = 1e9, hi = -1e9;
        if (i0 + 16 * st < ox - 80 || i0 > ox + nx + 80 || j0 + 16 * st < oz - 80 || j0 > oz + nz + 80) continue; // outside the map: flat
        if (L === 2) {
          for (let b = 0; b <= 16; b++) for (let a = 0; a <= 16; a++) {
            const h = at(i0 + a, j0 + b); if (h < lo) lo = h; if (h > hi) hi = h;
            if (a && b) { const w = at(i0 + a - 1, j0 + b), v = at(i0 + a, j0 + b - 1), t = Math.max(Math.abs(h + at(i0 + a - 1, j0 + b - 1) - w - v) / 4, Math.abs(h - 2 * w + at(i0 + a - 2, j0 + b)) / 8, Math.abs(h - 2 * v + at(i0 + a, j0 + b - 2)) / 8); if (t > e) e = t; }
          }
          if (hi > 0) hi += 3 + (hi - lo) * 0.06; e = Math.min(e, 6);
          const o = outNear(QT.x0 + (i + 0.5) * 1280, QT.z0 + (j + 0.5) * 1280); if (o < 900 && o > -900) e = Math.max(e, 2.5); // meets the detailed square
          e = Math.max(e, ch * 0.05);
        } else {
          const c = QT.E[L - 1], m = n * 2, r = j * 2 * m + i * 2, l2 = QT.LO[L - 1], h2 = QT.HI[L - 1]; e = Math.max(e, c[r], c[r + 1], c[r + m], c[r + m + 1], ch * (L === 3 ? 0.13 : L === 4 ? 0.5 : 0.7));
          lo = Math.min(l2[r], l2[r + 1], l2[r + m], l2[r + m + 1]); hi = Math.max(h2[r], h2[r + 1], h2[r + m], h2[r + m + 1]);
          if (hi > 0.6) for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) {
            const u = i0 + a * st, v = j0 + b * st, A = at(u, v), B = at(u + st, v), C = at(u, v + st), t = Math.max(Math.abs(at(u + hs, v) - (A + B) / 2), Math.abs(at(u, v + hs) - (A + C) / 2), Math.abs(at(u + hs, v + hs) - (B + C) / 2)); if (t > e) e = t;
          }
        }
        E[k] = e; LO[k] = lo; HI[k] = hi; if (next) { const r = (j >> 1) * (n >> 1) + (i >> 1); next[r] = Math.max(next[r], cl[k]); }
      }
    });
    cl = next;
  }
  QT.CLIFF = null;
}

// ---- drawing ----
const _fDir = new THREE.Vector3(), _nearBall = new THREE.Sphere(V3(NEAR.cx, 0, NEAR.cz), NEAR.h * 1.45);
function farFrame() { // before every frame: what to draw, depth ranges, haze, patches of land
  const c = camera, p = c.position, F = FAR, f = F.camera, o = outNear(p.x, p.z), H = Math.max(p.y - groundAt(p.x, p.z), 1);
  c.updateMatrixWorld();
  F.inside = o <= 0; F.near = c.near; F.far = c.far; F.seen = true;
  if (F.inside) {
    F.drawNear = true;
    if (MODE !== 'walk') F.near = Math.max(c.near, (H - 45) * 0.2);   // nothing stands close when you are high up: keep the depth steps fine
    f.near = clamp(0.3 * Math.hypot(o, Math.max(H - 60, 0)), 0.5, 1500);
  } else {
    const dn = Math.hypot(Math.max(Math.abs(p.x - NEAR.cx) - NEAR.h, 0), Math.max(Math.abs(p.z - NEAR.cz) - NEAR.h, 0));
    f.near = F.near = clamp(H * 0.12, 0.2, 300); F.far = FAR_REACH + 5000;
    F.drawNear = dn < (F.drawNear ? NEAR_SEEN + 400 : NEAR_SEEN);
  }
  f.position.copy(p); f.quaternion.copy(c.quaternion); f.fov = c.fov; f.aspect = c.aspect; f.view = c.view; f.far = FAR_REACH + 5000; f.updateProjectionMatrix(); f.updateMatrixWorld();
  if (!F.inside && F.drawNear) { _qM.multiplyMatrices(f.projectionMatrix, f.matrixWorldInverse); _qF.setFromProjectionMatrix(_qM); F.seen = _qF.intersectsSphere(_nearBall); }
  F.U.uCut.value = F.drawNear ? 1 : 0;
  if (F.ready && F.vis < VISIBILITY) F.vis = Math.min(VISIBILITY, F.vis * Math.pow(VISIBILITY / 9000, Math.min(F.dt, 0.05) / 2.2)); // the haze lifts when the land is in
  setHaze(p.y); F.U.uT.value = REDUCED_MOTION ? 0 : elapsed % 3600;
  if (F.land) selectPatches(f, F.drawNear);
  villageFrame(f, H);
}
function farPass() {
  const I = renderer.info.render, a = I.calls, b = I.triangles; renderer.render(FAR.scene, FAR.camera); FAR.calls = I.calls - a; FAR.tris = I.triangles - b;
}
function renderWorld() {
  const r = renderer, c = camera, n = c.near, f = c.far;
  r.info.reset(); farFrame(); followShadow();
  if (!FAR.drawNear || !FAR.seen) { farPass(); return; }
  const other = FAR.near !== n || FAR.far !== f;
  if (other) { c.near = FAR.near; c.far = FAR.far; c.updateProjectionMatrix(); }
  r.render(scene, c);                                  // the far scene is drawn from inside it (see buildHorizon)
  r.getContext().depthRange(0, 1);
  if (other) { c.near = n; c.far = f; c.updateProjectionMatrix(); }
}
HOOK.frame.push((dt) => { FAR.dt = dt; });

// The sun's shadow map covers 210 m. It sits on the school, and goes with a viewer who walks or flies low elsewhere.
function followShadow() {
  const p = camera.position; let x = SUN_HOME.x, z = SUN_HOME.z;
  if (Math.hypot(p.x - x, p.z - z) > 90 && inNear(p.x, p.z)) {
    const h = p.y - groundAt(p.x, p.z);
    if (h < 170) { // centre it a little ahead of the viewer
      camera.getWorldDirection(_fDir); const l = Math.hypot(_fDir.x, _fDir.z) || 1, a = MODE === 'walk' ? 55 : clamp(h, 30, 75), fx = p.x + _fDir.x / l * a, fz = p.z + _fDir.z / l * a;
      if (Math.hypot(fx - SUN_HOME.x, fz - SUN_HOME.z) > 110) { x = Math.round(fx / 20) * 20; z = Math.round(fz / 20) * 20; }
    }
  }
  if (x === SUN_TARGET.x && z === SUN_TARGET.z) return;
  SUN_TARGET.set(x, x === SUN_HOME.x && z === SUN_HOME.z ? 0 : groundAt(x, z), z); aimSun(); requestShadowUpdate();
}

// a ray against the far land and sea, for the check tools (the surface is raised on the graphics card, so there is no mesh to hit)
function farRaycast(rc, hits) {
  const o = rc.ray.origin, v = rc.ray.direction, P = (t) => o.y + v.y * t - groundAt(o.x + v.x * t, o.z + v.z * t);
  for (let t = 1, a = 0; t < FAR_REACH;) {
    const g = P(t);
    if (g < 0) { let b = t; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (P(m) < 0) b = m; else a = m; } if (!FAR.drawNear || !inNear(o.x + v.x * b, o.z + v.z * b)) hits.push({ distance: b, point: o.clone().addScaledVector(v, b), object: this, face: null }); return; }
    a = t; t += Math.max(4, g * 0.4, t * 0.0015);
  }
}

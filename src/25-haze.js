// ---------------------------------------------------------------------------
// Haze: the air between the eye and every surface, near or far
// ---------------------------------------------------------------------------
// Land fades with distance towards the colour of the sky at the horizon in the direction you look: blue light first, and
// less when you look from high up, because the air thins out. The same GLSL serves all ordinary materials (in place of
// three's linear fog), the far land and sea (31-far.js) and the sky, so nothing shows where one takes over from another.
const VISIBILITY = 95000;                              // metres at which a dark hill is all but lost, on a clear day: the one knob
const HAZE_H = 2600;                                   // height in which the haze thins to a third (m)
const HAZE_TINT = [0.7, 1, 1.5];                       // how fast red, green and blue fade, relative to green
const HAZE_U = new Float32Array(20);                   // vec4 uHaze[5]: one array shared by every material, set in 30-world.js and 31-far.js
const HAZE_GLSL = `
uniform vec4 uHaze[5];                                 // [0] rgb extinction per metre at the eye, 1/scale height  [1] rgb horizon colour
                                                       // towards the sun, sun azimuth x  [2] rgb away from the sun, sun azimuth z
                                                       // [3] direction to the sun  [4] rgb glow round the sun
vec3 horizonCol(vec3 d) {
  float a = .5 + .5 * dot(d.xz, vec2(uHaze[1].w, uHaze[2].w)) / max(length(d.xz), 1e-4);
  return mix(uHaze[2].rgb, uHaze[1].rgb, a * a);
}
vec3 skyCol(vec3 d, vec3 top) {                       // clear sky above the horizon: the colour round the sun stays in a low band
  float h = clamp(d.y, 0., 1.); return mix(mix(uHaze[2].rgb, horizonCol(d), exp(-4. * h)), top, pow(h, .55));
}
vec3 sunGlow(float s) { float a = s * s * s, b = a * a; b *= b; return uHaze[4].rgb * (b * .22 + a * .06); }
vec3 hazeOver(vec3 c, vec3 ray) {                      // c: colour of the surface at eye + ray (after tone mapping, before sRGB)
  float d = length(ray);
  if (d < 60.) return c;                               // rooms and the yard: nothing to do
  vec3 v = ray / d; float k = ray.y * uHaze[0].w, m = abs(k) < .002 ? 1. - .5 * k : (1. - exp(-k)) / k;
  return mix(horizonCol(v) + sunGlow(max(dot(v, uHaze[3].xyz), 0.)), c, exp(-uHaze[0].rgb * ((d - 60.) * m)));
}
`;
// for a ShaderMaterial with fog: true that uses the usual fog and colorspace chunks
const HAZE_UNIFORMS = { uHaze: { value: HAZE_U }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 2 } };
{
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\n  varying vec3 vHazeRay;\n#endif\n';
  C.fog_vertex = '#ifdef USE_FOG\n  vHazeRay = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;\n#endif\n';
  C.fog_pars_fragment = '#ifdef USE_FOG\n  varying vec3 vHazeRay;\n' + HAZE_GLSL + '#endif\n';
  C.fog_fragment = '';
  C.colorspace_fragment = '#ifdef USE_FOG\n  gl_FragColor.rgb = hazeOver( gl_FragColor.rgb, vHazeRay );\n#endif\n' + C.colorspace_fragment;
  // three copies a material's uniforms but keeps typed arrays by reference, so this one array reaches every material
  for (const k in THREE.ShaderLib) { const u = THREE.ShaderLib[k].uniforms; if (u && u.fogColor) u.uHaze = { value: HAZE_U }; }
}

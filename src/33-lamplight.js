// ---------------------------------------------------------------------------
// Light of the outdoor lamps after dusk. It is worked out in the light code that all materials share, so paving, walls, trees, cars
// and people near a lamp are lit without one more draw call; by day it costs one test per pixel.
// LAMPS (40-site.js) are places; one with a field s is weaker or stronger than a 6 m lamp post, one with a field n (a unit vector) stands at
// a wall or a window and lights only what lies on the side n points to, never the rooms behind.
// LAMP_U holds [how many, the up direction as the camera sees it], then per lamp [its place as the camera sees it, its strength], then per
// lamp [n as the camera sees it, 1 or 0].
// ---------------------------------------------------------------------------
const LAMP_MAX = LOW_POWER ? 8 : 24, LAMP_REACH = 15, LAMP_U = new Float32Array((LAMP_MAX * 2 + 1) * 4);
{
  const C = THREE.ShaderChunk;
  C.lights_pars_begin = `uniform vec4 uLamps[ ${LAMP_MAX * 2 + 1} ];\n` + C.lights_pars_begin;
  C.lights_fragment_end += `
if ( uLamps[ 0 ].x > 0.5 ) {
  float lampSum = 0.0;
  for ( int i = 1; i <= ${LAMP_MAX}; i ++ ) {
    if ( float( i ) > uLamps[ 0 ].x + 0.5 ) break;
    vec3 toLamp = uLamps[ i ].xyz - geometryPosition; float r2 = dot( toLamp, toLamp );
    vec4 wallSide = uLamps[ i + ${LAMP_MAX} ];
    if ( r2 < ${(LAMP_REACH * LAMP_REACH).toFixed(1)} && ( wallSide.w < 0.5 || dot( toLamp, wallSide.xyz ) < 0.3 ) ) {
      toLamp *= inversesqrt( r2 );
      float fade = 1.0 - r2 / ${(LAMP_REACH * LAMP_REACH).toFixed(1)}; // the lamp shines down and a little outwards, not up
      lampSum += uLamps[ i ].w * max( dot( geometryNormal, toLamp ), 0.0 ) * smoothstep( 0.02, 0.5, dot( toLamp, uLamps[ 0 ].yzw ) ) * fade * fade / ( 3.0 + r2 );
    }
  }
  reflectedLight.directDiffuse += lampSum * vec3( 1.0, 0.8, 0.56 ) * BRDF_Lambert( material.diffuseColor );
}`;
  for (const k of ['physical', 'standard', 'phong', 'lambert', 'toon']) if (THREE.ShaderLib[k]) THREE.ShaderLib[k].uniforms.uLamps = { value: LAMP_U };
}
const _lamp = new THREE.Vector3(), _lampD = [];
function lampLight(cam) { // the lamps nearest to what is looked at, in the space of the camera that is about to draw
  if (NIGHT < 0.02 || !LAMPS.length) { LAMP_U[0] = 0; return; }
  const n = Math.min(LAMPS.length, LAMP_MAX), c = MODE === 'orbit' ? controls.target : cam.position; let far = Infinity;
  if (LAMPS.length > LAMP_MAX) { // the last ones fade out, so that none switches on or off suddenly
    for (const L of LAMPS) L.d = Math.hypot(L.x - c.x, L.z - c.z) / Math.sqrt(L.s || 1); // a weak one counts as farther away
    _lampD.length = 0; _lampD.push(...LAMPS); _lampD.sort((a, b) => a.d - b.d); far = _lampD[n].d;
  }
  for (let i = 0; i < n; i++) {
    const L = far < Infinity ? _lampD[i] : LAMPS[i], k = (i + 1) * 4; _lamp.copy(L).applyMatrix4(cam.matrixWorldInverse);
    LAMP_U[k] = _lamp.x; LAMP_U[k + 1] = _lamp.y; LAMP_U[k + 2] = _lamp.z; LAMP_U[k + 3] = 75 * (L.s || 1) * NIGHT * (far < Infinity ? clamp((far - L.d) / 10, 0, 1) : 1);
    const m = (i + 1 + LAMP_MAX) * 4; if (L.n) { _lamp.copy(L.n).transformDirection(cam.matrixWorldInverse); LAMP_U[m] = _lamp.x; LAMP_U[m + 1] = _lamp.y; LAMP_U[m + 2] = _lamp.z; } LAMP_U[m + 3] = L.n ? 1 : 0;
  }
  _lamp.set(0, 1, 0).transformDirection(cam.matrixWorldInverse);
  LAMP_U[0] = n; LAMP_U[1] = _lamp.x; LAMP_U[2] = _lamp.y; LAMP_U[3] = _lamp.z;
}
scene.onBeforeRender = (r, s, cam) => lampLight(cam);

// a light on a wall, or the light that falls out of a large window: x, y, z just outside, the direction it faces, its strength
function wallLamp(x, y, z, nx, nz, s = 0.2) { LAMPS.push(Object.assign(V3(x, y, z), { n: V3(nx, 0, nz).normalize(), s })); }
// downlights in the slatted ceiling of the portico, one between each two columns (assumed: no drawing shows its lighting)
HOOK.site.push(() => {
  for (const x of [16.6, 20.33, 24.27, 28.21, 32.15, 36.08, 42.1]) { putX('unitGlow', x, 7.11, -11.3, 0, '#fff3d6', [0.17, 0.02, 0.17]); LAMPS.push(Object.assign(V3(x, 7.0, -11.3), { s: 0.7 })); }
});

// ---------------------------------------------------------------------------
// Light of the outdoor lamps after dusk. It is worked out in the light code that all materials share, so paving, walls, trees, cars
// and people near a lamp are lit without one more draw call; by day it costs one test per pixel.
// LAMPS (40-site.js) are places; one with a field s is weaker or stronger than a 6 m lamp post.
// LAMP_U holds [how many, the up direction as the camera sees it], then per lamp [its place as the camera sees it, its strength].
// ---------------------------------------------------------------------------
const LAMP_MAX = LOW_POWER ? 8 : 24, LAMP_REACH = 15, LAMP_U = new Float32Array((LAMP_MAX + 1) * 4);
{
  const C = THREE.ShaderChunk;
  C.lights_pars_begin = `uniform vec4 uLamps[ ${LAMP_MAX + 1} ];\n` + C.lights_pars_begin;
  C.lights_fragment_end += `
if ( uLamps[ 0 ].x > 0.5 ) {
  float lampSum = 0.0;
  for ( int i = 1; i <= ${LAMP_MAX}; i ++ ) {
    if ( float( i ) > uLamps[ 0 ].x + 0.5 ) break;
    vec3 toLamp = uLamps[ i ].xyz - geometryPosition; float r2 = dot( toLamp, toLamp );
    if ( r2 < ${(LAMP_REACH * LAMP_REACH).toFixed(1)} ) {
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
    for (const L of LAMPS) L.d = Math.hypot(L.x - c.x, L.z - c.z);
    _lampD.length = 0; _lampD.push(...LAMPS); _lampD.sort((a, b) => a.d - b.d); far = _lampD[n].d;
  }
  for (let i = 0; i < n; i++) {
    const L = far < Infinity ? _lampD[i] : LAMPS[i], k = (i + 1) * 4; _lamp.copy(L).applyMatrix4(cam.matrixWorldInverse);
    LAMP_U[k] = _lamp.x; LAMP_U[k + 1] = _lamp.y; LAMP_U[k + 2] = _lamp.z; LAMP_U[k + 3] = 75 * (L.s || 1) * NIGHT * (far < Infinity ? clamp((far - L.d) / 10, 0, 1) : 1);
  }
  _lamp.set(0, 1, 0).transformDirection(cam.matrixWorldInverse);
  LAMP_U[0] = n; LAMP_U[1] = _lamp.x; LAMP_U[2] = _lamp.y; LAMP_U[3] = _lamp.z;
}
scene.onBeforeRender = (r, s, cam) => lampLight(cam);

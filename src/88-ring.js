// ---------------------------------------------------------------------------
// One draw call, but only the part in view
// ---------------------------------------------------------------------------
// The school's big merged meshes (window frames, railings, paving, trees, street furniture) used to be sent to the graphics card whole,
// also the half behind the viewer. Here the triangles of such a mesh lie in a ring round its middle, in parts of a few metres. What the
// camera sees is one stretch of that ring; the index holds the ring twice, so that a stretch across the seam is in one piece as well.
// The shadow map, ray tests and the download file always take the whole ring. The land round the school does the same (59-land.js).
const RING = { f: new THREE.Frustum(), m: new THREE.Matrix4() };
const ringSight = (cam) => RING.f.setFromProjectionMatrix(RING.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
// parts: { at, n, s } = first index, number of indices and bounding sphere, in the order of the ring; n: length of the ring
function ringRange(geo, parts, n, f) { // leaves out the longest stretch of parts that are not in the frustum f
  const K = parts.length; let gap = 0, after = 0, run = 0;
  for (const q of parts) q.in = f.intersectsSphere(q.s);
  for (let k = 0; k < K * 2 && run < n; k++) { const q = parts[k % K]; if (q.in) run = 0; else { run += q.n; if (run > gap) { gap = run; after = (k + 1) % K; } } }
  geo.setDrawRange(gap >= n ? 0 : parts[after].at, Math.max(0, n - gap));
}
function ringMesh(mesh, A = 40, B = 4) { // A directions, B distances from the middle
  const g = mesh.geometry, P = g.attributes.position, I = g.index.array, n = I.length, T = n / 3, C = A * B;
  if (!g.boundingBox) g.computeBoundingBox(); mesh.updateWorldMatrix(true, false);
  const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, R = Math.hypot(b.max.x - cx, b.max.z - cz) || 1;
  const cell = new Uint8Array(T), num = new Uint32Array(C), box = Array.from({ length: C }, () => new THREE.Box3()), v = new THREE.Vector3();
  for (let t = 0; t < T; t++) {
    let x = -cx, z = -cz; for (let k = 0; k < 3; k++) { const i = I[t * 3 + k]; x += P.getX(i) / 3; z += P.getZ(i) / 3; }
    const c = Math.min(A - 1, Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 0.5) * A)) * B + Math.min(B - 1, Math.floor((Math.hypot(x, z) / R) * B));
    cell[t] = c; num[c]++; for (let k = 0; k < 3; k++) box[c].expandByPoint(v.fromBufferAttribute(P, I[t * 3 + k]));
  }
  const at = new Uint32Array(C), J = new I.constructor(n * 2), parts = [];
  for (let c = 0, o = 0; c < C; c++) { at[c] = o; if (num[c]) parts.push({ at: o * 3, n: num[c] * 3, s: box[c].getBoundingSphere(new THREE.Sphere()).applyMatrix4(mesh.matrixWorld), in: true }); o += num[c]; }
  for (let t = 0; t < T; t++) { const o = at[cell[t]]++ * 3; J[o] = I[t * 3]; J[o + 1] = I[t * 3 + 1]; J[o + 2] = I[t * 3 + 2]; }
  J.copyWithin(n, 0, n);
  const d = g.drawRange, whole = () => { d.start = 0; d.count = n; };
  g.setIndex(new THREE.BufferAttribute(J, 1)); whole(); g.userData.ring = n;
  mesh.onBeforeShadow = whole; mesh.onBeforeRender = (r, s, cam) => ringRange(g, parts, n, ringSight(cam));
  mesh.raycast = function (ray, hits) { const { start, count } = d; whole(); THREE.Mesh.prototype.raycast.call(this, ray, hits); d.start = start; d.count = count; };
}
const wholeRing = (g) => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(g.index.array.subarray(0, g.userData.ring), 1)); return o; }; // for the download file
function ringMeshes() {
  const plain = THREE.Object3D.prototype;
  for (const k of ['terrain', 'common', 'site', 'newBuild', 'existing', 'trees']) G[k].traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o === LANDMESH.mesh || Array.isArray(o.material) || o.material.transparent) return;
    const g = o.geometry; if (!g.index || g.index.count < 7500 || g.drawRange.count !== Infinity || g.userData.ring) return;
    if (o.onBeforeRender !== plain.onBeforeRender || o.onBeforeShadow !== plain.onBeforeShadow) return;
    ringMesh(o);
  });
}

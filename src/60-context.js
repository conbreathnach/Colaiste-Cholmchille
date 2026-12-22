// ---------------------------------------------------------------------------
// Trees of the school grounds and their edges, and the list of boxes that block the walker
// ---------------------------------------------------------------------------
// The real surroundings are in 59-land (ground, water), 61-roads, 62-houses and 63-walls (walls, trees, poles).
const COLLIDERS = []; // [x0,x1,z0,z1,group] for walk mode

function crownGeometry(seed, blobs, detail = 1) {
  const R = mulberry32(seed);
  const parts = [];
  for (const [ox, oy, oz, r] of blobs) {
    const g = new THREE.IcosahedronGeometry(r, detail);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = V3(p.getX(i), p.getY(i), p.getZ(i));
      const k = 1 + (vnoise(v.x * 1.7 + seed, v.z * 1.7 + v.y) * 0.18);
      p.setXYZ(i, v.x * k + ox, v.y * k * 0.88 + oy, v.z * k + oz);
    }
    parts.push(g.index ? g.toNonIndexed() : g);
  }
  const m = mergeGeometries(parts);
  m.computeVertexNormals();
  return m;
}
function buildTrees() {
  pruneTrees(TREE_CTX); // the houses' places are known now
  const trunkG = new THREE.CylinderGeometry(0.12, 0.2, 1, 6); trunkG.translate(0, 0.5, 0);
  // crowns per species: broadleaf, shrub, willow, and the native mix from the landscape plan (birch, rowan, Scots pine, alder)
  const BLOBS = {
    broad: [[0, 3.9, 0, 2.0], [0.9, 4.6, 0.4, 1.5], [-0.8, 4.4, -0.5, 1.6]], shrub: [[0, 0.8, 0, 1.1], [0.6, 1.0, 0.3, 0.8]], willow: [[0, 1.6, 0, 1.0], [0.2, 2.4, 0.1, 0.8]],
    birch: [[0, 4.6, 0, 1.05], [0.35, 5.6, 0.2, 0.85], [-0.3, 3.9, -0.15, 0.9], [0.1, 6.4, 0, 0.55]],
    rowan: [[0, 3.4, 0, 1.35], [0.6, 3.9, 0.3, 1.0], [-0.55, 3.7, -0.35, 1.05]],
    pine: [[0, 7.6, 0, 1.7], [1.1, 7.0, 0.5, 1.2], [-1.0, 7.2, -0.6, 1.3], [0.3, 8.4, -0.2, 1.0]],
    alder: [[0, 4.6, 0, 1.55], [0.5, 5.8, 0.2, 1.15], [-0.4, 3.6, -0.3, 1.4], [0.1, 6.7, 0, 0.7]],
  };
  const TYPES = Object.keys(BLOBS);
  const crownSets = { hi: {}, lo: {} };
  TYPES.forEach((k, i) => { crownSets.hi[k] = crownGeometry(3 + i * 4, BLOBS[k], 1); crownSets.lo[k] = crownGeometry(3 + i * 4, BLOBS[k], 0); });
  const palette = {
    broad: ['#4d7a35', '#5a8a3c', '#41692e', '#62904a', '#557f3a'],
    shrub: ['#5b7a3c', '#4f6d36', '#6c8440', '#7b8a3a', '#566f37'],
    willow: ['#7f9b6a', '#8aa676', '#738f61'],
    birch: ['#8db25c', '#9cbd68', '#7fa553'], rowan: ['#4e8a3f', '#5b9447', '#467d39'], pine: ['#2f4a2c', '#36532f', '#2a4228'], alder: ['#3f6b35', '#4a7a3d', '#456f38'],
  };
  const trunkH = { broad: 3.0, shrub: 0.4, willow: 1.0, birch: 4.2, rowan: 2.8, pine: 6.8, alder: 3.6 };
  const trunkCol = { birch: '#e6e2d8', pine: '#8a5a3c' };
  const crownMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  MAT.crown = crownMat; MAT.trunk = trunkMat;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), col = new THREE.Color();
  const crownMatV = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, vertexColors: true });
  const nm = new THREE.Matrix3(), v = new THREE.Vector3();
  for (const [list, parent, name, crowns, cast] of [[TREE_SITE, G.site, 'Trees_New_Landscaping', crownSets.hi, true], [TREE_CTX, G.trees, 'Trees_Surroundings', crownSets.lo, false]]) {
    const grp = new THREE.Group(); grp.name = name; parent.add(grp);
    const trunks = new THREE.InstancedMesh(trunkG, trunkMat, Math.max(1, list.length));
    trunks.name = name + '_trunks'; trunks.castShadow = cast;
    let ti = 0;
    // the site's own trees (seven species) are baked into one mesh; the distant ones stay instanced
    const bake = cast;
    let nv = 0; if (bake) for (const t of list) nv += crowns[t.type].attributes.position.count;
    const BP = bake ? new Float32Array(nv * 3) : null, BN = bake ? new Float32Array(nv * 3) : null, BC = bake ? new Float32Array(nv * 3) : null;
    let bo = 0;
    for (const type of TYPES) {
      const items = list.filter((t) => t.type === type);
      if (!items.length) continue;
      const im = bake ? null : new THREE.InstancedMesh(crowns[type], crownMat, items.length);
      if (im) { im.name = name + '_' + type; im.castShadow = cast; im.receiveShadow = true; }
      const cg = crowns[type], cp = cg.attributes.position, cn = cg.attributes.normal;
      items.forEach((t, i) => {
        const s = t.s * (0.85 + ((i * 37) % 30) / 100);
        q.setFromAxisAngle(Y, t.r);
        m4.compose(pos.set(t.x, t.y - 0.1, t.z), q, sc.set(s, s * (0.9 + ((i * 13) % 20) / 100), s));
        col.set(palette[type][i % palette[type].length]);
        if (im) { im.setMatrixAt(i, m4); im.setColorAt(i, col); }
        else {
          nm.getNormalMatrix(m4);
          for (let k = 0; k < cp.count; k++, bo++) {
            v.fromBufferAttribute(cp, k).applyMatrix4(m4); BP[bo * 3] = v.x; BP[bo * 3 + 1] = v.y; BP[bo * 3 + 2] = v.z;
            v.fromBufferAttribute(cn, k).applyMatrix3(nm).normalize(); BN[bo * 3] = v.x; BN[bo * 3 + 1] = v.y; BN[bo * 3 + 2] = v.z;
            BC[bo * 3] = col.r; BC[bo * 3 + 1] = col.g; BC[bo * 3 + 2] = col.b;
          }
        }
        m4.compose(pos.set(t.x, t.y - 0.1, t.z), q, sc.set(s * (type === 'birch' ? 0.7 : 1), trunkH[type] * s, s * (type === 'birch' ? 0.7 : 1)));
        trunks.setMatrixAt(ti, m4); trunks.setColorAt(ti, col.set(trunkCol[type] || '#5a4a3c')); ti++;
      });
      if (im) grp.add(im);
    }
    if (bake && nv) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(BP, 3)); g.setAttribute('normal', new THREE.BufferAttribute(BN, 3)); g.setAttribute('color', new THREE.BufferAttribute(BC, 3));
      g.computeBoundingSphere();
      const cm = new THREE.Mesh(g, crownMatV); cm.name = name + '_crowns'; cm.castShadow = true; cm.receiveShadow = true;
      grp.add(cm);
    }
    trunks.count = ti;
    grp.add(trunks);
  }
}

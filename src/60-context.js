// ---------------------------------------------------------------------------
// Surroundings: neighbouring houses (positions from the site plan), the Inver
// Med complex and co-op across the R336, dry-stone field walls, scrub, trees.
// ---------------------------------------------------------------------------
const NEIGHBOURS = [
  [-99.7, -85.3, 37.2, 45.7], [-64.8, -57.5, 34.1, 44.4], [-28.6, -18.9, 46.9, 55.4], [-2, 10, 54, 62],
  [-86.5, -75.6, 56.6, 67.4], [24.6, 36.6, 42.0, 52.9], [106.7, 121.1, 66, 86.7], [115.1, 123.6, 52.9, 62.6],
  [145, 155, 49.3, 62.6], [215, 230, 51.7, 61.4], [191, 205.7, 61.4, 74.7], [169.4, 183.9, -83.5, -65.4],
  [179, 193.5, -55.7, -38.9], [191.2, 203.2, -112.4, -88.3], [251.5, 266, -106, -89.5], [168, 179, 2.2, 14.3],
  [-119, -104.6, -135.4, -116], [-73.2, -58.7, -158, -143.9], [-18.9, -4.4, -139, -123.3], [-122.7, -110.7, -87.1, -72.6],
  [-119, -110.7, -41.3, -26.7], [-88.9, -81.7, -0.2, 4.6],
];
const COLLIDERS = []; // [x0,x1,z0,z1,group] for walk mode

function house(P, x0, x1, z0, z1, o = {}) {
  HOUSE_FOOT.push([x0, x1, z0, z1]);
  const twoStorey = o.two ?? false;
  const wallH = twoStorey ? 5.4 : 2.8;
  const along = (x1 - x0) >= (z1 - z0) ? 'x' : 'z';
  const span = along === 'x' ? z1 - z0 : x1 - x0;
  const ridge = wallH + span * (twoStorey ? 0.42 : 0.5);
  const y0 = Math.min(groundHeight(x0, z0), groundHeight(x1, z1), groundHeight(x0, z1), groundHeight(x1, z0));
  const wallKey = o.wall || 'houseWall', roofKey = o.roof || 'houseRoof';
  P.g(wallKey).box(x0, x1, y0 - 1.5, y0 + wallH, z0, z1, undefined, { top: false });
  roofPitched(P.g(roofKey), P.g(wallKey), x0, x1, z0, z1, y0 + wallH, y0 + ridge, along, o.hip ? 'hip' : 'gable', 'gable', 0.3);
  // chimneys at the gable ends
  const cx = along === 'x' ? [x0 + 0.6, x1 - 0.6] : [(x0 + x1) / 2, (x0 + x1) / 2];
  const cz = along === 'x' ? [(z0 + z1) / 2, (z0 + z1) / 2] : [z0 + 0.6, z1 - 0.6];
  for (let i = 0; i < 2; i++) P.g(wallKey).box(cx[i] - 0.35, cx[i] + 0.35, y0 + ridge - 0.8, y0 + ridge + 0.9, cz[i] - 0.35, cz[i] + 0.35);
  // windows on the long sides
  const w = walls4(x0, x1, z0, z1);
  const sides = along === 'x' ? ['N', 'S'] : ['E', 'W'];
  for (const s of sides) {
    const n = Math.max(2, Math.floor(w[s].len / 3.4));
    const ws = { ...w[s], P: w[s].P.clone().setY(y0) };
    const gap = (ws.len - 1.2 - n * 1.2) / n;
    for (let i = 0; i < n; i++) {
      const t = 0.6 + gap / 2 + i * (1.2 + gap);
      simpleWin(P, ws, t, 0.9, 1.2, 1.25);
      if (twoStorey) simpleWin(P, ws, t, 3.6, 1.2, 1.1);
    }
  }
  COLLIDERS.push([x0, x1, z0, z1, 'ctx']);
}

function buildContext() {
  const H = new Part('Neighbouring_Houses', G.context);
  const R = mulberry32(2026);
  const fitHouse = ([x0, x1, z0, z1]) => {
    const w = x1 - x0, d = z1 - z0;
    const longX = w >= d;
    const L = Math.min(Math.max(w, d), 15 + R() * 3), S = Math.min(Math.min(w, d), 7.5 + R() * 1.5);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const hx = (longX ? L : S) / 2, hz = (longX ? S : L) / 2;
    const roof = R() < 0.75 ? 'houseRoof' : 'houseRoof2';
    const wall = R() < 0.7 ? 'houseWall' : 'houseWall2';
    house(H, cx - hx, cx + hx, cz - hz, cz + hz, { two: R() < 0.3, roof, wall });
    if (Math.max(w, d) > 18 && R() < 0.8) { // outbuilding
      const ox = longX ? cx + hx + 4 : cx - 2, oz = longX ? cz - 2 : cz + hz + 4;
      house(H, ox, ox + 5, oz, oz + 4, { roof: 'houseRoof', wall });
    }
  };
  for (const b of NEIGHBOURS) fitHouse(b);
  // ribbon development along the R336 beyond the plan's extent
  for (let x = -720; x < 760; x += 55 + R() * 60) {
    if (x > -130 && x < 280) continue;
    for (const side of [1, -1]) {
      if (R() < 0.35) continue;
      const z = side > 0 ? 36 + R() * 25 : -14 - R() * 30;
      const L = 13 + R() * 4, S = 7.5 + R() * 1.5;
      const rot = R() < 0.7;
      fitHouse(rot ? [x, x + L, z, z + S] : [x, x + S, z, z + L]);
    }
  }
  // scattered houses inland and toward the shore
  for (let i = 0; i < 45; i++) {
    const x = -700 + R() * 1450, z = R() < 0.6 ? 90 + R() * 600 : -130 - R() * 230;
    if (x > -60 && x < 170 && z > -130 && z < 100) continue;
    if (groundHeight(x, z) < SEA_LEVEL + 1.5) continue;
    fitHouse([x, x + 14, z, z + 8]);
  }
  H.build({ cast: false });

  // Inver Med medical-devices complex and the co-op building across the road
  const IM = new Part('Inver_Med_And_Coop', G.context);
  const shed = (x0, x1, z0, z1, h, key = 'industrial') => {
    IM.g(key).box(x0, x1, -1, h, z0, z1, undefined, { top: false });
    roofPitched(IM.g('industrialRoof'), IM.g(key), x0, x1, z0, z1, h, h + (z1 - z0) * 0.1, 'x', 'gable', 'gable', 0.4);
    const w = walls4(x0, x1, z0, z1);
    for (let t = 2; t < w.S.len - 4; t += 6) simpleWin(IM, w.S, t, 1.2, 2.6, 1.4);
    COLLIDERS.push([x0, x1, z0, z1, 'ctx']);
  };
  shed(40, 66, 70, 88, 8.5);
  shed(64, 90, 50, 68, 9.5);
  shed(58, 70, 44, 52, 6, 'industrialBlue');
  IM.g('glass').box(59, 69, 0.4, 5.2, 43.6, 44.2);
  surf(IM, 'asphalt', rectP(30, 98, 32, 46), 0.05);
  for (let x = 32; x < 96; x += 2.6) lineMark(IM, 'markings', x, 33, x, 37.8, 0.1, 0.07);
  shed(87.5, 99.5, 31.5, 39.5, 6.5, 'houseWall');
  IM.build();

  // dry-stone field walls (Connemara patchwork)
  const FW = new Part('Field_Walls', G.context);
  const inSite = (x, z) => x > -14 && x < 134 && z > -112 && z < 34;
  const wallOK = (x, z) => !inSite(x, z) && Math.abs(z - 24.4) > 5.5 && groundHeight(x, z) > SEA_LEVEL + 0.6;
  const segs = [];
  // walls lining the R336 outside the school frontage
  for (let x = -560; x < 600; x += 7) {
    if (x > -37 && x < 130) continue; // the school's east boundary now swings out to x -32 at the road
    segs.push([[x, 30.6], [x + 7, 30.6]]);
    segs.push([[x, 18.6], [x + 7, 18.6]]);
  }
  const FR = mulberry32(77);
  const xsF = []; for (let x = -560; x < 620; x += 55 + FR() * 40) xsF.push(x);
  const zsN = []; for (let z = 31; z < 520; z += 60 + FR() * 45) zsN.push(z);
  const zsS = []; for (let z = 18; z > -420; z -= 50 + FR() * 40) zsS.push(z);
  for (const zs of [zsN, zsS]) {
    for (let i = 0; i < xsF.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const jx = (FR() - 0.5) * 14, jz = (FR() - 0.5) * 14;
      const x0 = xsF[i] + jx, x1 = xsF[i + 1] + jx, z0 = zs[j] + jz, z1 = zs[j + 1] + jz;
      if (FR() < 0.8) segs.push([[x0, z0], [x1, z0 + (FR() - 0.5) * 8]]);
      if (FR() < 0.8) segs.push([[x0, z0], [x0 + (FR() - 0.5) * 8, z1]]);
    }
  }
  const g = FW.g('fieldStone');
  for (const [[ax, az], [bx, bz]] of segs) {
    const l = Math.hypot(bx - ax, bz - az); const n = Math.max(1, Math.ceil(l / 13));
    const U = V3((bx - ax) / l, 0, (bz - az) / l), N = V3(-U.z, 0, U.x);
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n; const x = lerp(ax, bx, t), z = lerp(az, bz, t);
      if (!wallOK(x, z)) continue;
      const h = 0.95 + FR() * 0.35;
      g.obox(V3(x, groundHeight(x, z) + h / 2 - 0.15, z), U, N, l / n / 2 + 0.05, h / 2 + 0.15, 0.32);
    }
  }
  FW.build({ cast: false });

  // trees & scrub in the countryside (Connemara is fairly open: low scrub, hedgerow trees)
  for (let i = 0; i < 620; i++) {
    const x = -600 + R() * 1300, z = -380 + R() * 820;
    if (inSite(x, z) || Math.abs(z - 24.4) < 7) continue;
    const h = groundHeight(x, z); if (h < SEA_LEVEL + 1) continue;
    const near = Math.hypot(x - 50, z + 20) < 300;
    if (!near && R() < 0.5) continue;
    tree(TREE_CTX, x, z, 0.5 + R() * 0.8, R() < 0.55 ? 'shrub' : 'broad');
  }
  for (let i = 0; i < 140; i++) { // scrub patch east of the site (hatched on the site plan)
    const x = -57 + R() * 24, z = -30 + R() * 35;
    tree(TREE_CTX, x, z, 0.5 + R() * 0.7, R() < 0.75 ? 'shrub' : 'broad');
  }
  for (const b of NEIGHBOURS) for (let k = 0; k < 3; k++) tree(TREE_CTX, b[0] - 3 + R() * (b[1] - b[0] + 6), b[2] - 3 + R() * (b[3] - b[2] + 6), 0.6 + R() * 0.5, R() < 0.5 ? 'shrub' : 'broad');
}

// ---------------------------------------------------------------------------
// Instanced trees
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
  pruneTrees(TREE_CTX); // the neighbours' houses are built now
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
  crownSets.hi.shrub = crownSets.lo.shrub; // the many small shrubs do not need the finer crown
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

// ---------------------------------------------------------------------------
// Trees of the school grounds and their edges, and the list of boxes that block the walker
// ---------------------------------------------------------------------------
// The real surroundings are in 59-land (ground, water), 61-roads, 62-houses and 63-walls (walls, trees, poles).
const COLLIDERS = []; // [x0,x1,z0,z1,group] for walk mode

// crowns per species as balls [x, y, z, radius]: broadleaf, shrub, willow, and the native mix of the landscape plan (birch, rowan, Scots pine, alder)
const CROWNS = {
  broad: [[0, 3.9, 0, 2.0], [0.9, 4.6, 0.4, 1.5], [-0.8, 4.4, -0.5, 1.6]], shrub: [[0, 0.8, 0, 1.1], [0.6, 1.0, 0.3, 0.8]], willow: [[0, 1.6, 0, 1.0], [0.2, 2.4, 0.1, 0.8]],
  birch: [[0, 4.6, 0, 1.05], [0.35, 5.6, 0.2, 0.85], [-0.3, 3.9, -0.15, 0.9], [0.1, 6.4, 0, 0.55]],
  rowan: [[0, 3.4, 0, 1.35], [0.6, 3.9, 0.3, 1.0], [-0.55, 3.7, -0.35, 1.05]],
  pine: [[0, 7.6, 0, 1.7], [1.1, 7.0, 0.5, 1.2], [-1.0, 7.2, -0.6, 1.3], [0.3, 8.4, -0.2, 1.0]],
  alder: [[0, 4.6, 0, 1.55], [0.5, 5.8, 0.2, 1.15], [-0.4, 3.6, -0.3, 1.4], [0.1, 6.7, 0, 0.7]],
};
const CROWNC = {
  broad: ['#4d7a35', '#5a8a3c', '#41692e', '#62904a', '#557f3a'], shrub: ['#5b7a3c', '#4f6d36', '#6c8440', '#7b8a3a', '#566f37'], willow: ['#7f9b6a', '#8aa676', '#738f61'],
  birch: ['#8db25c', '#9cbd68', '#7fa553'], rowan: ['#4e8a3f', '#5b9447', '#467d39'], pine: ['#2f4a2c', '#36532f', '#2a4228'], alder: ['#3f6b35', '#4a7a3d', '#456f38'],
};
const TRUNKH = { broad: 3.0, shrub: 0.4, willow: 1.0, birch: 4.2, rowan: 2.8, pine: 6.8, alder: 3.6 }, TRUNKC = { birch: '#dcd8cc', pine: '#8a5a3c' };
function buildTrees() {
  for (let i = TREE_CTX.length - 1; i >= 0; i--) if (TREE_CTX[i].z > 26 || TREE_CTX[i].z < -112) TREE_CTX.splice(i, 1); // out there the map has the trees
  pruneTrees(TREE_CTX); // the houses' places are known now
  for (const [list, parent, name, d] of [[TREE_SITE, G.site, 'Trees_New_Landscaping', 1], [TREE_CTX, G.trees, 'Trees_Surroundings', IS_TOUCH ? 0 : 1]]) {
    const mb = new MB(list.length * 130 + 100), nth = {};
    for (const t of list) {
      const i = nth[t.type] = (nth[t.type] ?? -1) + 1, s = t.s * (0.85 + ((i * 37) % 30) / 100), sy = s * (0.9 + ((i * 13) % 20) / 100), c = Math.cos(t.r), k = Math.sin(t.r), y = t.y - 0.1, col = CROWNC[t.type][i % CROWNC[t.type].length], w = s * (t.type === 'birch' ? 0.7 : 1);
      if (t.type !== 'shrub') stem(mb, t.x, y, t.z, t.x, y + TRUNKH[t.type] * s, t.z, 0.18 * w, 0.11 * w, TRUNKC[t.type] || '#5f5042');
      CROWNS[t.type].forEach(([x, h, z, r], j) => lump(mb, t.x + (x * c + z * k) * s, y + h * sy, t.z + (z * c - x * k) * s, r * s * 1.06, r * sy * 0.94, r * s * 1.06, col, NL.leaf, i * 7 + j, d, 0.3, null, t.type === 'shrub' ? -0.6 : -2));
    }
    if (mb.ni) parent.add(mb.mesh(name + '_crowns', true));
  }
}

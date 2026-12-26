// ---------------------------------------------------------------------------
// Trees of the school grounds and their edges, and the list of boxes that block the walker
// ---------------------------------------------------------------------------
// The real surroundings are in 59-land (ground, water), 61-roads, 62-houses and 63-walls (walls, trees, poles).
const COLLIDERS = []; // [x0,x1,z0,z1,group] for walk mode

function buildTrees() {
  for (let i = TREE_CTX.length - 1; i >= 0; i--) if (TREE_CTX[i].z > 26 || TREE_CTX[i].z < -112) TREE_CTX.splice(i, 1); // out there the map has the trees
  pruneTrees(TREE_CTX); // the houses' places are known now
  for (const [list, parent, name, ...more] of [[TREE_SITE, G.site, 'Trees_New_Landscaping', TUFTS, HEDGE_TOPS], [TREE_CTX, G.trees, 'Trees_Surroundings']]) { const m = plantMesh(list, name, ...more); if (m) parent.add(m); } // 64-trees.js
}

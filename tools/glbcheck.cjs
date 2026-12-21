const fs = require('fs');
const f = process.argv[2];
const buf = fs.readFileSync(f);
const len = buf.readUInt32LE(12);
const json = JSON.parse(buf.slice(20, 20 + len).toString());
const mats = json.materials || [];
let lam = 0; const rows = {};
for (const m of mats) {
  const p = m.pbrMetallicRoughness || {};
  const key = `${p.metallicFactor ?? 1}/${p.roughnessFactor ?? 1}`;
  rows[key] = (rows[key] || 0) + 1;
}
console.log('materials', mats.length, 'meshes', (json.meshes || []).length, 'nodes', (json.nodes || []).length);
console.log('metal/rough combos', JSON.stringify(rows));
console.log('emissive', mats.filter((m) => m.emissiveFactor && m.emissiveFactor.some((v) => v > 0)).length);
console.log('extensionsUsed', JSON.stringify(json.extensionsUsed || []));

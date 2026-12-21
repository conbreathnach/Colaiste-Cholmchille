const v = require('gltf-validator'); const fs = require('fs');
const buf = new Uint8Array(fs.readFileSync(process.argv[2]));
v.validateBytes(buf, { maxIssues: 50 }).then((r) => {
  const i = r.info || {};
  console.log(JSON.stringify({ errors: r.issues.numErrors, warnings: r.issues.numWarnings, infos: r.issues.numInfos,
    sample: r.issues.messages.filter((m) => m.severity <= 1).slice(0, 8).map((m) => m.code + ' ' + m.pointer),
    tris: i.totalTriangleCount, verts: i.totalVertexCount, mats: i.materialCount, drawCalls: i.drawCallCount, animations: i.animationCount }));
}).catch((e) => console.error('fail', e));

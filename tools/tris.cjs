// Triangle and draw-call breakdown by object group and layer
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, setup = ''] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const out = await page.evaluate(async (setup) => {
    if (setup) { eval(setup); await new Promise((r) => setTimeout(r, 3000)); }
    const rows = {};
    const sc = window.__scene;
    const cam = window.__cam;
    const THREE = window.__THREE;
    const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    sc.traverseVisible((o) => {
      if (!o.isMesh) return;
      if (!o.layers.test(cam.layers)) return;
      if (o.frustumCulled !== false) { if (o.isInstancedMesh) { if (o.boundingSphere === null) o.computeBoundingSphere(); const s = o.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (!fr.intersectsSphere(s)) return; } else if (!fr.intersectsObject(o)) return; }
      const g = o.geometry; const n = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
      const inst = o.isInstancedMesh ? o.count : 1;
      let top = o; const chain = []; while (top.parent && top.parent !== sc) { chain.push(top.parent.name); top = top.parent; }
      const grp = (chain[chain.length - 1] || '') + '/' + (o.userData.matKey || o.name.replace(/_\d+$/, ''));
      const key = (o.layers.mask & 2 ? 'L1 ' : 'L0 ') + grp;
      rows[key] = rows[key] || { calls: 0, tris: 0, cast: 0 };
      rows[key].calls++; rows[key].tris += n * inst; if (o.castShadow) rows[key].cast++;
    });
    return Object.entries(rows).sort((a, b) => b[1].tris - a[1].tris);
  }, setup);
  let tot = { L0: 0, L1: 0, c0: 0, c1: 0 };
  for (const [k, v] of out) { if (k.startsWith('L1')) { tot.L1 += v.tris; tot.c1 += v.calls; } else { tot.L0 += v.tris; tot.c0 += v.calls; } }
  for (const [k, v] of out.slice(0, 45)) console.log(String(Math.round(v.tris)).padStart(8), String(v.calls).padStart(4), String(v.cast).padStart(3), k);
  console.log('TOTAL', JSON.stringify(tot));
  await browser.close();
})();

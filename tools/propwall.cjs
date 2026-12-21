// QA: furniture and fittings that cut into walls. Samples each prop's footprint (shrunk 4 cm) every 5 cm and
// counts samples inside a wall's collision box of a level whose walls span the prop's height.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const res = await page.evaluate(() => {
    const SKIP = new Set(['cubWall', 'cubDoor', 'pipeRun', 'duct', 'ductDrop', 'beam3', 'hoistTrack', 'serverLeds', 'blindFabric', 'blindBox', 'signPlate']);
    const levels = __dbg.BLD.levels;
    const nextY = (L) => { const ys = levels.map((M) => M.y).filter((y) => y > L.y + 0.5); return ys.length ? Math.min(...ys) : L.y + 3.6; };
    const bad = {}, tot = {};
    for (const it of __PROP.items) {
      if (it.g < 0 || SKIP.has(it.name)) continue;
      const def = __PROP.defs[it.name]; if (!def) continue;
      const g = def.geo; if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox, s = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s];
      const x0 = bb.min.x * s[0] + 0.04, x1 = bb.max.x * s[0] - 0.04, z0 = bb.min.z * s[2] + 0.04, z1 = bb.max.z * s[2] - 0.04;
      const y0 = it.y + bb.min.y * s[1], y1 = it.y + bb.max.y * s[1];
      if (x1 <= x0 || z1 <= z0) continue;
      tot[it.name] = (tot[it.name] || 0) + 1;
      const c = Math.cos(it.rot), sn = Math.sin(it.rot);
      const Ls = levels.filter((L) => y0 < nextY(L) - 0.05 && y1 > L.y + 0.05);
      let n = 0, m = 0, where = null;
      for (let a = x0; a <= x1 + 1e-6; a += 0.05) for (let b = z0; b <= z1 + 1e-6; b += 0.05) {
        // local +x faces (cos rot, -sin rot); local +z is (sin rot, cos rot)
        const wx = it.x + a * c + b * sn, wz = it.z - a * sn + b * c; m++;
        for (const L of Ls) for (const w of L.coll) if (wx > w[0] + 0.01 && wx < w[1] - 0.01 && wz > w[2] + 0.01 && wz < w[3] - 0.01) { n++; where = where || [L.id, w]; break; }
      }
      if (n >= 3) (bad[it.name] = bad[it.name] || []).push([+it.x.toFixed(2), +it.y.toFixed(2), +it.z.toFixed(2), n, m, where]);
    }
    return Object.keys(bad).map((k) => [k, bad[k].length, tot[k], bad[k].sort((p, q) => q[3] - p[3]).slice(0, 6)]).sort((a, b) => b[1] - a[1]);
  });
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  for (const r of res) console.log(r[0], r[1] + '/' + r[2], JSON.stringify(r[3].slice(0, 3)));
  await browser.close();
})();

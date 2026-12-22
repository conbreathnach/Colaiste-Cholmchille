const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const out = await page.evaluate(() => {
    const by = {}; const lv = {};
    for (const it of __PROP.items) { const g = __PROP.defs[it.name].geo; const t = g.index.count / 3; by[it.name] = by[it.name] || [0, 0]; by[it.name][0]++; by[it.name][1] += t; lv[it.g] = (lv[it.g] || 0) + t; }
    const meshes = __PROP.meshes.map((m) => [m.name, m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3]);
    return { top: Object.entries(by).sort((a, b) => b[1][1] - a[1][1]).slice(0, 30), lv, nMeshes: meshes.length };
  });
  console.log(JSON.stringify(out.lv), 'meshes', out.nMeshes);
  for (const [k, [n, t]] of out.top) console.log(String(Math.round(t)).padStart(8), String(n).padStart(5), k);
  await browser.close();
})();

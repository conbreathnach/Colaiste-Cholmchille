// list placed props near given points: node probeprops.cjs html '[[x,z,r],...]'
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, ptsJson] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const res = await page.evaluate((pts) => pts.map(([x, z, r]) => [x, z, __PROP.items.filter((it) => Math.hypot(it.x - x, it.z - z) < r).map((it) => [it.name, +it.x.toFixed(2), +it.y.toFixed(2), +it.z.toFixed(2), +it.rot.toFixed(2), it.s, it.g])]), JSON.parse(ptsJson));
  for (const r of res) console.log(JSON.stringify(r));
  await browser.close();
})();

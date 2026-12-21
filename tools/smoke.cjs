const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 800, height: 500 } })).newPage();
  const logs = [];
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (['error', 'warning', 'log'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) logs.push(`[${m.type()}] ` + m.text().slice(0, 300)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const t0 = Date.now();
  await page.goto('file://' + path.resolve(html));
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 }); } catch (e) { logs.push('NOT READY ' + e.message); }
  const t1 = Date.now() - t0;
  const out = await page.evaluate(() => { try { return { stats: __app.stats(), meshes: PROPMESH() }; } catch (e) { return { err: String(e) }; } function PROPMESH() { return null; } });
  console.log('ready ms', t1); console.log(JSON.stringify(out));
  for (const l of logs.filter((x) => !x.includes("atlas full")).slice(0, 30)) console.log(l);
  console.log('log count', logs.length);
  await browser.close();
})();

// Count draw calls / triangles per pass and time the CPU side of a frame
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, setup] = process.argv;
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
  await require('./lib.cjs').ready(page);
  await page.waitForFunction(() => window.__worldReady !== undefined, null, { timeout: 300000 }); // with the surrounding land and houses, as a visitor sees it
  const out = await page.evaluate(async (setup) => {
    if (setup) eval(setup);
    await new Promise((r) => setTimeout(r, 400));
    return window.__perf ? window.__perf() : null;
  }, setup || '');
  console.log(JSON.stringify(out));
  await browser.close();
})();

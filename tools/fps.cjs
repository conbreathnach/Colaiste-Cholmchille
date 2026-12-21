// Frame rate over 6 s after a 4 s settle, same viewport and pixel ratio for every build
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, setup = ''] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const out = await page.evaluate(async (setup) => {
    if (setup) eval(setup);
    await new Promise((r) => setTimeout(r, 4000));
    let n = 0; const t0 = performance.now();
    await new Promise((res) => { const f = () => { n++; if (performance.now() - t0 < 6000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    const ri = window.__renderInfo ? window.__renderInfo() : {};
    return { fps: +(n / ((performance.now() - t0) / 1000)).toFixed(2), dpr: ri.dpr, calls: ri.calls, tris: ri.tris };
  }, setup);
  console.log(JSON.stringify(out));
  await browser.close();
})();

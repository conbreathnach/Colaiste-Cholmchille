// Frame-rate independent walk check using the page's own simulator
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const out = await page.evaluate(() => {
    const r = [];
    __app.startWalk(35.2, -11.0, -1.5708, 0.1);
    const st = () => { const s = __app.walkState(); return [+s.x.toFixed(2), +s.z.toFixed(2), +s.y.toFixed(2), s.room || 'outside']; };
    __app.sim(2.5); r.push(['to door', st()]);
    __app.sim(2.5); r.push(['into foyer', st()]);
    __app.look(0, 0); __app.sim(3); r.push(['south 3s', st()]);
    __app.sim(3); r.push(['south 6s', st()]);
    __app.sim(8); r.push(['south 14s', st()]);
    return r;
  });
  for (const x of out) console.log(JSON.stringify(x));
  await browser.close();
})();

const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 900, height: 600 } })).newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) errs.push(`[${m.type()}] ` + m.text()); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const res = await page.evaluate(async () => {
    const out = [];
    const n = document.querySelectorAll('#placeList li').length;
    for (let i = 0; i < n; i++) {
      __app.selectPlace(i);
      await new Promise((r) => setTimeout(r, 60));
      document.getElementById('pcWalk').hidden || document.getElementById('pcWalk').click();
      if (document.body.classList.contains('walking')) {
        const s0 = __app.walkState();
        const s1 = __app.sim(2.0);
        out.push([i, s0.room || 'outside', +(Math.hypot(s1.x - s0.x, s1.z - s0.z)).toFixed(2), +s1.y.toFixed(2)]);
      } else out.push([i, 'no-walk']);
    }
    for (const f of ['G', 'F', 'S', 'all']) { __app.setCut(f); await new Promise((r) => setTimeout(r, 50)); }
    for (const go of ['G', 'F', 'S']) document.querySelector(`#walkHud [data-go="${go}"]`).click();
    document.getElementById('btnLeave').click();
    __app.setBefore(true); __app.setBefore(false); __app.setHighlight(true); __app.setHighlight(false);
    for (const h of [6, 9, 12, 18, 20.5, 23]) __app.applyTime(h);
    __app.applyTime(15);
    __app.startTour(); await new Promise((r) => setTimeout(r, 300)); __app.setMode('orbit', false);
    return out;
  });
  for (const r of res) console.log(JSON.stringify(r));
  console.log('errors:', errs.length); for (const e of errs.slice(0, 20)) console.log(e);
  await browser.close();
})();

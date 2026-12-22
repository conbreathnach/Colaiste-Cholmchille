// print rect, level and name of rooms whose code or name matches
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, pat] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const res = await page.evaluate((pat) => { const re = new RegExp(pat, 'i'); return __dbg.SCHOOL.rooms.filter((r) => r.rect && (re.test(r.code) || re.test(r.name))).map((r) => [r.code, r.level, r.type, r.name, r.y, r.rect.map((v) => +v.toFixed(2))]); }, pat);
  for (const r of res) console.log(JSON.stringify(r));
  await browser.close();
})();

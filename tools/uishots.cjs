// node tools/uishots.cjs <page.html> <outdir> '<json [{name, W, H, touch, walk|view|js, wait}]>'
// Screenshots with the whole user interface showing (tools/pick.cjs hides it): one browser page per screen size.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out, specJson] = process.argv;
const views = JSON.parse(fs.existsSync(specJson) ? fs.readFileSync(specJson, 'utf8') : specJson);
const THREE_DIR = path.join(__dirname, '../node_modules/three');
// four views or more are shared out over up to three copies of this tool that run side by side
const PARTS = process.env.UISHOTS_PART ? 1 : Math.min(3, Math.ceil(views.length / 2));
if (PARTS > 1) {
  const { spawn } = require('child_process');
  Promise.all(Array.from({ length: PARTS }, (_, k) => new Promise((done) => spawn(process.execPath, [__filename, html, out, JSON.stringify(views.filter((v, i) => i % PARTS === k))],
    { stdio: 'inherit', env: { ...process.env, UISHOTS_PART: '1' } }).on('close', done)))).then((c) => process.exit(Math.max(...c)));
} else (async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const groups = new Map();
  for (const v of views) { const k = `${v.W || 1280}x${v.H || 720}${v.touch ? 't' : ''}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(v); }
  for (const list of groups.values()) {
    const v0 = list[0];
    const page = await (await browser.newContext({ viewport: { width: v0.W || 1280, height: v0.H || 720 }, deviceScaleFactor: 1, hasTouch: !!v0.touch, isMobile: !!v0.touch })).newPage();
    page.on('pageerror', (e) => console.log('ERROR', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
    await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
    await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.goto('file://' + path.resolve(html));
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
    await page.waitForFunction(() => window.__worldReady !== false, null, { timeout: 240000 }).catch(() => {});
    for (const v of list) {
      if (v.walk) await page.evaluate((w) => { const [x, z, yaw, y, pitch] = w; __app.startWalk(x, z, yaw, y); __app.look(yaw, pitch || 0); }, v.walk);
      if (v.view) await page.evaluate((w) => __view(w[0], w[1]), v.view);
      if (v.js) await page.evaluate(v.js);
      await page.waitForTimeout(v.wait || 2500);
      await page.screenshot({ path: path.join(out, v.name + '.png') });
    }
    await page.context().close();
  }
  await browser.close();
})();

// usage: node shoot.cjs <html> <outPrefix> [width height mobile] [actions-json]
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out, W = '1280', H = '800', mobile = '0', actionsJson = '[]'] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctxOpts = Object.assign(mobile === '1' ? { ...devices['iPhone 13'] } : { viewport: { width: +W, height: +H }, deviceScaleFactor: 1 }, process.env.DARK ? { colorScheme: 'dark' } : {});
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async (route) => {
    const rel = route.request().url().split('three@0.170.0/')[1];
    const f = path.join(THREE_DIR, rel);
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  const t0 = Date.now();
  await page.goto('file://' + path.resolve(html));
  try { await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 }); }
  catch (e) { logs.push('NOT READY: ' + e.message); }
  const tReady = Date.now() - t0;
  await page.waitForTimeout(1500);
  const actions = JSON.parse(actionsJson);
  let n = 0;
  await page.screenshot({ path: `${out}-${n++}.png` });
  for (const a of actions) {
    if (a.eval) await page.evaluate(a.eval);
    if (a.click) await page.click(a.click);
    if (a.wait) await page.waitForTimeout(a.wait);
    if (a.shot) await page.screenshot({ path: `${out}-${n++}.png` });
  }
  const info = await page.evaluate(() => ({ calls: window.__renderInfo ? window.__renderInfo() : null }));
  console.log(JSON.stringify({ readyMs: tReady, info, logs: logs.slice(0, 40) }, null, 1));
  await browser.close();
})();

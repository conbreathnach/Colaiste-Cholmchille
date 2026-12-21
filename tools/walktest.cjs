// Drive the walker with key presses and log where it ends up
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, planFile, outPrefix] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 600 } })).newPage();
  const logs = [];
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') logs.push('[console] ' + m.text()); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const plan = JSON.parse(fs.readFileSync(planFile, 'utf8'));
  let shot = 0;
  for (const step of plan) {
    if (step.start) await page.evaluate((s) => __app.startWalk(s[0], s[1], s[2], s[3]), step.start);
    if (step.yaw !== undefined) await page.evaluate((a) => __app.look(a[0], a[1]), [step.yaw, step.pitch ?? -0.05]);
    if (step.eval) await page.evaluate(step.eval);
    if (step.walk) await page.evaluate((s) => __app.sim(s), step.walk);
    if (step.idle) await page.evaluate((s) => __app.sim(s, 'None'), step.idle);
    if (step.wait) await page.waitForTimeout(step.wait);
    const st = await page.evaluate(() => __app.walkState());
    console.log((step.note || '').padEnd(34), JSON.stringify({ x: +st.x.toFixed(2), z: +st.z.toFixed(2), y: +st.y.toFixed(2), room: st.room }));
    if (step.shot) await page.screenshot({ path: `${outPrefix}-${shot++}.png` });
  }
  console.log(logs.join('\n'));
  await browser.close();
})();

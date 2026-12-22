// Walk into a list of rooms and screenshot each: node roomshots.cjs <html> <outdir> <code[,level]>...
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outDir, ...codes] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 })).newPage();
  const logs = [];
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') logs.push('[error] ' + m.text().slice(0, 200)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  await page.evaluate(() => { document.getElementById('qSharp').click(); __app.hideCard(); });
  for (const spec of codes) {
    const [code, mode] = spec.split(':');
    const ok = await page.evaluate(([code, mode]) => {
      const r = __dbg.SCHOOL.rooms.find((q) => q.code === code && q.rect);
      if (!r) return false;
      const [x0, x1, z0, z1] = r.rect, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = x1 - x0 >= z1 - z0;
      const flip = mode === 'r';
      let x, z, yaw;
      if (alongX) { x = flip ? x1 - 0.7 : x0 + 0.7; z = cz; yaw = flip ? Math.PI / 2 : -Math.PI / 2; }
      else { x = cx; z = flip ? z0 + 0.7 : z1 - 0.7; yaw = flip ? Math.PI : 0; }
      __app.startWalk(x, z, yaw, r.y); __app.look(yaw, -0.12);
      return true;
    }, [code, mode]);
    if (!ok) { console.log('no room', code); continue; }
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(outDir, code.replace(/\W/g, '_') + (mode ? '_' + mode : '') + '.png') });
  }
  console.log(JSON.stringify(logs.slice(0, 10)));
  await browser.close();
})();

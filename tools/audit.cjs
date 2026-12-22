// Audit shots: for each room, stand in two opposite corners and look across. node audit.cjs <html> <outdir> <levels e.g. G,F> [codes...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outDir, levels, ...only] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 420 }, deviceScaleFactor: 1 })).newPage();
  const logs = [];
  page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') logs.push('[error] ' + m.text().slice(0, 200)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  await page.evaluate(() => { document.getElementById('qSharp').click(); __app.hideCard(); const s = document.createElement('style'); s.textContent = '#ui,#labels,#walkHud,#joystick,#walkHint,#toast,#compass,#floorBar,#liftPanel{visibility:hidden!important}'; document.head.appendChild(s); });
  const rooms = await page.evaluate(([levels, only]) => __dbg.SCHOOL.rooms.filter((r) => r.type !== 'void' && levels.split(',').includes(r.level) && (!only.length || only.includes(r.code))).map((r) => ({ code: r.code, level: r.level, rect: r.rect, circle: r.circle, y: r.y })), [levels, only]);
  console.log('rooms', rooms.length);
  for (const r of rooms) {
    let views;
    if (r.rect) {
      const [x0, x1, z0, z1] = r.rect, i = Math.min(0.55, (x1 - x0) / 3, (z1 - z0) / 3);
      views = [[x0 + i, z0 + i, x1, z1], [x1 - i, z1 - i, x0, z0]];
    } else { const [cx, cz, rr] = r.circle; views = [[cx - rr * 0.6, cz, cx + rr, cz], [cx + rr * 0.6, cz, cx - rr, cz]]; }
    for (let k = 0; k < 2; k++) {
      const [x, z, tx, tz] = views[k];
      await page.evaluate(([x, z, tx, tz, y]) => { const yaw = Math.atan2(-(tx - x), -(tz - z)); __app.startWalk(x, z, yaw, y); __app.look(yaw, -0.22); __cam.fov = 84; __cam.updateProjectionMatrix(); }, [x, z, tx, tz, r.y]);
      await page.waitForTimeout(1700);
      await page.evaluate(() => { __cam.fov = 84; __cam.updateProjectionMatrix(); });
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(outDir, `${r.level}_${r.code.replace(/\W/g, '_')}_${k}.png`) });
    }
  }
  console.log(JSON.stringify(logs.slice(0, 10)));
  await browser.close();
})();

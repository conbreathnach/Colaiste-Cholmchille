// node pick.cjs <html> '<json: {walk:[x,z,yaw,y,pitch,fov], W,H, pts:[[px,py],..], shot:"out.png"}>'
// views may also be {view:[[cam],[target]]}, {fly:[x,z,height above ground,true bearing,pitch in degrees,fov]} or {travel:n}; {time:13} sets the clock,
// {eval:"js"} runs first, {wait:ms}. The wider world is loaded before the first view unless {early:true}.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, specJson] = process.argv;
const spec = JSON.parse(specJson);
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: spec.W || 640, height: spec.H || 420 }, deviceScaleFactor: 1 })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  await page.evaluate(() => { document.getElementById('qSharp').click(); __app.hideCard(); const s = document.createElement('style'); s.textContent = '#ui,#labels,#walkHud,#joystick,#walkHint,#toast,#compass,#floorBar,#liftPanel,#flyHud,#touchPad{visibility:hidden!important}'; document.head.appendChild(s); });
  if (!spec.early) await page.waitForFunction(() => window.__worldReady !== undefined, null, { timeout: 300000 });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('[' + m.type() + ']', m.text().slice(0, 600)); });
  for (const v of (spec.views || [spec])) {
    if (v.time !== undefined) await page.evaluate((h) => { __app.applyTime(h); }, v.time);
    if (v.eval) console.log(JSON.stringify(await page.evaluate(v.eval)));
    if (v.fly || v.travel !== undefined) await page.evaluate((v) => { if (v.fly) { __app.flyAt(...v.fly); __cam.fov = v.fly[5] || 50; __cam.updateProjectionMatrix(); } else __app.travelPose(v.travel); }, v);
    else if (v.view) await page.evaluate((v) => { __view(v.view[0], v.view[1]); }, v);
    else await page.evaluate((v) => { const [x, z, yaw, y, pitch, fov] = v.walk; __app.startWalk(x, z, yaw, y); __app.look(yaw, pitch); __cam.fov = fov || 84; __cam.updateProjectionMatrix(); }, v);
    await page.waitForTimeout(v.wait || 2000);
    if (v.walk) await page.evaluate((v) => { __cam.fov = v.walk[5] || 84; __cam.updateProjectionMatrix(); }, v);
    await page.waitForTimeout(400);
    if (v.shot) await page.screenshot({ path: v.shot });
    const res = await page.evaluate((v) => {
      const T = __THREE, rc = new T.Raycaster(); rc.layers.enableAll();
      const W = innerWidth, H = innerHeight, out = [];
      const matName = (m) => { for (const [k, q] of Object.entries(__dbg.MAT)) if (q === m) return k; return m.name || m.type; };
      for (const [px, py] of v.pts || []) {
        rc.setFromCamera(new T.Vector2(px / W * 2 - 1, -(py / H * 2 - 1)), __cam);
        const hits = rc.intersectObjects(__dbg.FAR ? [...__scene.children, ...__dbg.FAR.scene.children] : __scene.children, true).filter((h) => h.object.visible !== false).slice(0, 3);
        out.push({ px, py, hits: hits.map((h) => ({ obj: h.object.name || (h.object.parent && h.object.parent.name), mat: matName(Array.isArray(h.object.material) ? h.object.material[h.face.materialIndex] : h.object.material), d: +h.distance.toFixed(2), p: [h.point.x, h.point.y, h.point.z].map((q) => +q.toFixed(3)), n: h.face ? [h.face.normal.x, h.face.normal.y, h.face.normal.z].map((q) => +q.toFixed(2)) : null })) });
      }
      return out;
    }, v);
    console.log(JSON.stringify(res));
  }
  await browser.close();
})();

// The big meshes are drawn only as far as they are in view (src/88-ring.js). This renders the same views once like that and once whole
// and compares every pixel: node ringcheck.cjs <html> [views]. Ends with "ring ok" or lists the views that differ.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, views = '70'] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror] ' + e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]); r.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  await page.waitForFunction(() => window.__worldReady !== undefined, null, { timeout: 300000 });
  const res = await page.evaluate(async (N) => {
    const T = __THREE, R = __renderer, S = __scene, W = 320, H = 200, rt = new T.WebGLRenderTarget(W, H), cam = new T.PerspectiveCamera(70, W / H, 0.05, 4000), rings = [];
    R.setAnimationLoop(null); await new Promise((r) => setTimeout(r, 300));
    S.traverse((o) => { if (o.isMesh && o.geometry.userData.ring) rings.push([o, o.onBeforeRender]); });
    cam.layers.enableAll(); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, bad = [], used = [];
    const shoot = () => { const b = new Uint8Array(W * H * 4); R.setRenderTarget(rt); R.info.reset(); R.render(S, cam); const t = R.info.render.triangles; R.readRenderTargetPixels(rt, 0, 0, W, H, b); R.setRenderTarget(null); return [b, t]; };
    let part = 0, whole = 0, worst = 0;
    for (let v = 0; v < N; v++) {
      const k = v % 4; cam.fov = [70, 95, 45, 74][k];     // indoors, round the school, from the air, anywhere on the land
      if (k === 0) cam.position.set(5 + rnd() * 80, 1.6 + Math.floor(rnd() * 2) * 3.83, -50 + rnd() * 48); else if (k === 1) cam.position.set(-20 + rnd() * 140, 1.5 + rnd() * 3, -105 + rnd() * 130);
      else if (k === 2) cam.position.set(-250 + rnd() * 600, 15 + rnd() * 160, -300 + rnd() * 600); else cam.position.set(-1500 + rnd() * 3000, 30 + rnd() * 60, -1500 + rnd() * 3000);
      const a = rnd() * Math.PI * 2, d = k === 2 ? -0.1 - rnd() * 1.4 : (rnd() - 0.5) * 0.9; cam.lookAt(cam.position.x + Math.cos(a) * Math.cos(d), cam.position.y + Math.sin(d), cam.position.z + Math.sin(a) * Math.cos(d));
      cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const [p, tp] = shoot(); for (const [o] of rings) o.onBeforeRender = () => o.geometry.setDrawRange(0, o.geometry.userData.ring);
      const [q, tq] = shoot(); for (const [o, f] of rings) o.onBeforeRender = f;
      let n = 0; for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) n++;
      part += tp; whole += tq; worst = Math.max(worst, n); if (n > 40) bad.push([v, n, cam.position.toArray().map((c) => +c.toFixed(1)), +a.toFixed(2), +d.toFixed(2)]);
    }
    return { meshes: rings.length, views: N, worst, saved: +(1 - part / whole).toFixed(3), bad };
  }, +views);
  console.log(JSON.stringify(res)); console.log(res.bad.length || !res.meshes ? 'RING BAD' : 'ring ok');
  await browser.close(); process.exit(res.bad.length || !res.meshes ? 1 : 0);
})();

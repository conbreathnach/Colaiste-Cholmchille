// Holes in walls: the back of a wall face must never be seen (except in the cutaway). Paints the backs magenta, looks round in every room
// and round the buildings, and lists where magenta shows. node tools/wallbacks.cjs <html> [out folder] [part/parts, e.g. 1/3]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [,, html, dir = 'out/wallbacks', part = '1/1'] = process.argv; const [pi, pn] = part.split('/').map(Number);
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const lib = require('./lib.cjs'), browser = await lib.launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage(); page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'text/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : '', headers: { 'access-control-allow-origin': '*' } }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html)); await lib.ready(page);
  fs.mkdirSync(dir, { recursive: true });
  const n = await page.evaluate(() => {
    const T = __THREE, W = 480, H = 320; let c = 0;
    __app.startWalk(9.1, -30, 0, 0); // interiors on; before the materials: closing the cutaway switches the backs off
    __renderer.setAnimationLoop(null); // only the pictures of this check are drawn
    for (const m of Object.values(__dbg.MAT)) {
      if (!m || !m.isMaterial || !m.customProgramCacheKey || !String(m.customProgramCacheKey()).startsWith('section-')) continue;
      const old = m.onBeforeCompile; m.side = T.DoubleSide;
      m.onBeforeCompile = (sh, r) => { old(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/if \(!gl_FrontFacing\) gl_FragColor\.rgb = vec3\([^)]*\);/, 'if (!gl_FrontFacing) gl_FragColor = vec4(1.0, 0.0, 1.0, 1.0);'); };
      m.customProgramCacheKey = () => 'backs'; m.needsUpdate = true; c++;
    }
    const views = [], seen = new Set();
    for (const r of __dbg.SCHOOL.rooms) {
      if (!r.rect || r.type === 'void') continue;
      const [x0, x1, z0, z1] = r.rect, key = [x0, x1, z0, z1, r.y].join(); if (seen.has(key)) continue; seen.add(key);
      const long = x1 - x0 > z1 - z0, L = Math.max(x1 - x0, z1 - z0), K = Math.max(1, Math.round(L / 9));
      for (let k = 0; k < K; k++) { const t = (k + 0.5) / K, x = long ? x0 + (x1 - x0) * t : (x0 + x1) / 2, z = long ? (z0 + z1) / 2 : z0 + (z1 - z0) * t;
        for (const a of [0.4, 0.4 + 2.094, 0.4 + 4.189]) views.push([r.code, x, r.y + 1.6, z, a, 0, r.y]); }
    }
    for (const [x, z] of [[-14, 6], [6, 14], [28, 6], [44, -8.5], [60, 14], [82, 10], [96, -6], [98, -30], [96, -56], [70, -60], [45, -62], [20, -60], [-12, -56], [-14, -30], [-14, -10], [56, -18], [66, -22], [46, -20], [14, 4], [36, -4]])
      for (const a of [0, 1.571, 3.142, 4.712]) for (const p of [0, 0.45]) views.push(['outside', x, 1.7, z, a, p, null]);
    window.__V = views; window.__W = W; window.__H = H;
    window.__RT = new T.WebGLRenderTarget(W, H); window.__CAM = new T.PerspectiveCamera(88, W / H, 0.05, 400); __CAM.layers.enableAll(); __CAM.layers.disable(31);
    return [c, views.length];
  });
  const list = []; let shot = 0;
  for (let i = pi - 1; i < n[1]; i += pn) {
    const r = await page.evaluate((i) => {
      const T = __THREE, [code, x, y, z, yaw, pitch, fl] = __V[i], W = __W, H = __H, R = __renderer;
      for (const m of __PROP.meshes) if (m.userData.lg >= 0) m.visible = fl === null ? true : (fl < 1.6 ? 0 : fl < 6.2 ? 1 : 2) === m.userData.lg && !m.userData.small;
      __CAM.position.set(x, y, z); __CAM.rotation.set(pitch, yaw, 0, 'YXZ'); __CAM.updateMatrixWorld(true);
      R.setRenderTarget(__RT); R.clear(); R.render(__scene, __CAM); const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(__RT, 0, 0, W, H, px); R.setRenderTarget(null);
      if (i < 3) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), d = g.createImageData(W, H); for (let j = 0; j < H; j++) d.data.set(px.subarray(j * W * 4, (j + 1) * W * 4), (H - 1 - j) * W * 4); for (let q = 3; q < d.data.length; q += 4) d.data[q] = 255; g.putImageData(d, 0, 0); window.__shot = c.toDataURL(); } else window.__shot = null; // a picture shows that the check itself sees something
      const on = (q) => px[q * 4] > 200 && px[q * 4 + 1] < 60 && px[q * 4 + 2] > 200; let all = 0; const thick = [];
      for (let j = 1; j < H - 1; j++) for (let k = 1; k < W - 1; k++) { const q = j * W + k; if (!on(q)) continue; all++; if (on(q - 1) && on(q + 1) && on(q - W) && on(q + W)) thick.push(q); }
      if (!all) return null;
      const rc = new T.Raycaster(); rc.layers.enableAll(); const spots = {};
      const src = thick.length ? thick : []; for (let s = 0; s < src.length; s += Math.max(1, Math.floor(src.length / 24))) {
        const q = src[s]; rc.setFromCamera(new T.Vector2(((q % W) + 0.5) / W * 2 - 1, ((Math.floor(q / W) + 0.5) / H) * 2 - 1), __CAM);
        const h = rc.intersectObjects(__scene.children, true).find((h) => h.object.visible && !h.object.userData.overlay && h.object.material !== __dbg.MAT.contact); if (!h) continue;
        const key = [h.point.x, h.point.y, h.point.z].map((v) => Math.round(v * 2) / 2).join(','); (spots[key] ||= { n: 0, obj: h.object.name, p: h.point.toArray().map((v) => +v.toFixed(2)), nrm: h.face ? h.face.normal.toArray().map((v) => +v.toFixed(1)) : null }).n++;
      }
      return { code, at: [x, y, z, yaw, pitch].map((v) => +v.toFixed(2)), all, thick: thick.length, spots: Object.values(spots).sort((a, b) => b.n - a.n).slice(0, 3) };
    }, i);
    if (i < 3) fs.writeFileSync(path.join(dir, `view-${i}.png`), Buffer.from((await page.evaluate(() => window.__shot)).split(',')[1], 'base64'));
    if (r) list.push(r);
  }
  list.sort((a, b) => b.thick - a.thick);
  fs.writeFileSync(path.join(dir, `backs-${pi}.json`), JSON.stringify(list, null, 1));
  console.log(`${n[1]} views, ${n[0]} wall materials; magenta in ${list.length}, patches in ${list.filter((q) => q.thick > 6).length}`);
  for (const q of list.filter((q) => q.thick > 6).slice(0, 40)) console.log(q.code, 'from', q.at.join(' '), 'px', q.thick, q.spots.map((s) => s.obj + '@' + s.p.join(',') + ' n' + s.nrm).join(' | '));
  void shot; await browser.close();
})();

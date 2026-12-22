// Contact sheets of the prefabs: each one alone on a neutral floor with a scale bar, seen from the front, from behind and
// close up, with its name, kind, triangle count, number placed and size.
//   node tools/prefabsheet.cjs out/test.html out/sheets/a '{"names":"all|used|a,b,c","cell":250,"cols":2,"rows":5,"sort":"name|count|file","views":[[1,.55,.75],...]}'
// A view is [dx, dy, dz, zoom, height]: the camera's direction from the piece (+x is its front), how much closer than a
// view that fits the whole piece (1), and the height aimed at as a fraction of the piece (0.5).
// Prefabs that belong together (a lamp and its glowing lens) are drawn together: see PAIR.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out, optJson] = process.argv;
const opt = Object.assign({ names: 'all', cell: 250, cols: 2, rows: 5, sort: 'file', views: [[1, 0.55, 0.75, 1, 0.5], [-1, 0.5, -0.75, 1, 0.5], [1, 0.3, 0.32, 1.9, 0.62]] }, optJson ? JSON.parse(optJson) : {});
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const list = await page.evaluate((opt) => {
    const D = __PROP.defs, use = {};
    for (const it of __PROP.items) { const u = use[it.name] = use[it.name] || { n: 0, t: {}, ext: 0 }; u.n++; if (it.g < 0) u.ext++; const t = it.tint === null || it.tint === undefined ? '' : it.tint; u.t[t] = (u.t[t] || 0) + 1; }
    window.__USE = use;
    let names = Object.keys(D);
    if (opt.names === 'used') names = names.filter((n) => use[n]);
    else if (opt.names !== 'all') names = opt.names.split(',').map((s) => s.trim()).filter((n) => D[n] || (console.warn('no prefab ' + n), false));
    if (opt.sort === 'name') names.sort();
    if (opt.sort === 'count') names.sort((a, b) => (use[b] || { n: 0 }).n - (use[a] || { n: 0 }).n);
    return names;
  }, opt);
  const per = opt.cols * opt.rows;
  fs.mkdirSync(path.dirname(path.resolve(out + 'x')), { recursive: true });
  for (let s = 0; s * per < list.length; s++) {
    const b64 = await page.evaluate(({ names, opt }) => {
      const T = __THREE, R = __renderer, MAT = __dbg.MAT, C = opt.cell, V = opt.views.length, lab = 30;
      const PAIR = { drinksFridgeBody: 'drinksFridge', litBollard: 'litBollardLamp', belisha: 'belishaGlobe', serverRack: 'serverLeds', bubbleBase: 'bubbleTube', wallLight: 'wallLightLens', monitor: 'monitorScreen' };
      R.setAnimationLoop(null);
      const W = C * V * opt.cols, H = (C + lab) * opt.rows;
      R.setPixelRatio(1); R.setSize(W, H, false); R.setScissorTest(true);
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c2 = cv.getContext('2d');
      const sc = new T.Scene(); sc.background = new T.Color('#c9ced2'); sc.environment = __scene.environment;
      sc.add(new T.HemisphereLight(0xe8eef4, 0x8a8880, 1.9));
      const sun = new T.DirectionalLight(0xfff4e2, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.01; sc.add(sun, sun.target);
      const floor = new T.Mesh(new T.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: 0x9a9ea1 })); floor.receiveShadow = true; sc.add(floor);
      const cam = new T.PerspectiveCamera(30, 1, 0.01, 200);
      const tinted = (n) => { // the tint it is most often placed with
        const g = __PROP.defs[n].geo.clone(), u = __USE[n], t = u ? Object.entries(u.t).sort((a, b) => b[1] - a[1])[0][0] : '';
        if (t) { const c = new T.Color(isNaN(+t) ? t : +t), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, a.getX(i) * c.r, a.getY(i) * c.g, a.getZ(i) * c.b); }
        const k = __PROP.defs[n].kind; return new T.Mesh(g, k === 'glow' ? MAT.propGlow : k === 'mirror' ? MAT.mirror : u && u.ext ? MAT.propX : MAT.prop);
      };
      c2.fillStyle = '#fff'; c2.fillRect(0, 0, W, H); c2.font = '13px sans-serif'; c2.textBaseline = 'middle';
      names.forEach((n, k) => {
        const g = new T.Group(); const main = tinted(n); g.add(main); if (PAIR[n]) g.add(tinted(PAIR[n]));
        g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.layers.set(0); } });
        const bb = new T.Box3().setFromObject(g), sz = bb.getSize(new T.Vector3()), ce = bb.getCenter(new T.Vector3()), rad = Math.max(0.03, sz.length() / 2);
        sc.add(g); floor.position.y = Math.min(0, bb.min.y) - 0.0005;
        // scale bar on the floor in front of the piece: 1 m in 10 cm steps, or 10 cm in 1 cm steps for small things
        const L = rad > 0.3 ? 1 : 0.1, bar = new T.Group(), wd = L * 0.02;
        for (let i = 0; i < 10; i++) { const m = new T.Mesh(new T.BoxGeometry(wd, wd * 0.5, L / 10), new T.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xd01818 })); m.position.set(bb.max.x + rad * 0.18 + wd, floor.position.y + wd * 0.25 + 0.0006, ce.z - L / 2 + (i + 0.5) * L / 10); bar.add(m); }
        sc.add(bar);
        sun.position.copy(ce).add(new T.Vector3(0.8, 1.5, 1.0).normalize().multiplyScalar(rad * 6)); sun.target.position.copy(ce); sun.target.updateMatrixWorld();
        Object.assign(sun.shadow.camera, { left: -rad * 1.6, right: rad * 1.6, top: rad * 1.6, bottom: -rad * 1.6, near: rad, far: rad * 14 }); sun.shadow.camera.updateProjectionMatrix();
        const X = (k % opt.cols) * C * V, Yt = Math.floor(k / opt.cols) * (C + lab);
        opt.views.forEach((v, i) => {
          const [dx, dy, dz, zoom = 1, hy = 0.5] = v, d = rad / Math.sin((cam.fov / 2) * Math.PI / 180) * 0.92 / zoom;
          const tg = new T.Vector3(ce.x, bb.min.y + sz.y * hy, ce.z); if (zoom > 1.3) tg.x = Math.min(bb.max.x, ce.x + sz.x * 0.15);
          cam.position.copy(tg).add(new T.Vector3(dx, dy, dz).normalize().multiplyScalar(d)); cam.near = d * 0.02; cam.far = d * 60; cam.updateProjectionMatrix(); cam.lookAt(tg);
          R.setViewport(X + i * C, H - Yt - C - lab, C, C); R.setScissor(X + i * C, H - Yt - C - lab, C, C);
          R.shadowMap.needsUpdate = i === 0; R.render(sc, cam);
        });
        c2.drawImage(R.domElement, X, Yt + lab, C * V, C, X, Yt + lab, C * V, C);
        const u = __USE[n], f = (q) => q.toFixed(2), t = main.geometry.index.count / 3;
        c2.fillStyle = '#111'; c2.fillRect(X, Yt, C * V, lab); c2.fillStyle = '#ffe46b'; c2.font = 'bold 15px sans-serif'; c2.fillText(n, X + 6, Yt + lab / 2); const w = c2.measureText(n).width;
        c2.fillStyle = '#fff'; c2.font = '12px sans-serif'; c2.fillText(`${__PROP.defs[n].kind}  ${t} tris  x${u ? u.n : 0}  d ${f(sz.x)} h ${f(sz.y)} w ${f(sz.z)}  y0 ${f(bb.min.y)}  bar ${L} m`, X + 16 + w, Yt + lab / 2);
        c2.strokeStyle = '#fff'; for (let i = 0; i < V; i++) c2.strokeRect(X + i * C + 0.5, Yt + lab + 0.5, C - 1, C - 1);
        sc.remove(g); sc.remove(bar); g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); bar.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      });
      return cv.toDataURL('image/png').split(',')[1];
    }, { names: list.slice(s * per, (s + 1) * per), opt });
    const f = `${out}${String(s).padStart(2, '0')}.png`;
    fs.writeFileSync(f, Buffer.from(b64, 'base64'));
    console.log(f, list.slice(s * per, (s + 1) * per).join(' '));
  }
  await browser.close();
})();

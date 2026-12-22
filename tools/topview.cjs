// Straight-down picture of a rectangle of the model, south (the pitch) up like the site plan, x to the west running to the right:
//   node tools/topview.cjs page.html out.png X0 X1 Z0 Z1 [pixels per metre = 8] [height of the camera = 60] [js to run first]
// Lay it over the 1:500 site plan with: python tools/site_overlay.py out.png site-1.jpg overlay.png X0 X1 Z0 Z1 [ppm]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out, X0, X1, Z0, Z1, ppm = 8, H = 60, js = ''] = process.argv;
const [x0, x1, z0, z1, s, h] = [X0, X1, Z0, Z1, ppm, H].map(Number), W = Math.round((x1 - x0) * s), D = Math.round((z1 - z0) * s);
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const lib = require('./lib.cjs'), browser = await lib.launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]); r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html)); await lib.ready(page);
  for (let i = 0; i < 80 && !(await page.evaluate(() => window.__worldReady === true)); i++) await new Promise((r) => setTimeout(r, 250));
  const b64 = await page.evaluate(({ x0, x1, z0, z1, h, W, D, js }) => {
    if (js) (0, eval)(js);
    const T = __THREE, r = __renderer, cam = new T.OrthographicCamera((x0 - x1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, (z0 - z1) / 2, 0.5, h + 60);
    cam.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); cam.up.set(0, 0, -1); cam.lookAt((x0 + x1) / 2, 0, (z0 + z1) / 2); cam.updateMatrixWorld(true);
    cam.layers.enableAll();
    const rt = new T.WebGLRenderTarget(W, D, { samples: 0, colorSpace: T.SRGBColorSpace }), px = new Uint8Array(W * D * 4), scene = __scene, fog = scene.fog;
    r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, W, D, px); r.setRenderTarget(null);
    const c = document.createElement('canvas'); c.width = W; c.height = D; const g = c.getContext('2d'), im = g.createImageData(W, D);
    for (let y = 0; y < D; y++) im.data.set(px.subarray((D - 1 - y) * W * 4, (D - y) * W * 4), y * W * 4);
    for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
    g.putImageData(im, 0, 0); return c.toDataURL('image/png').split(',')[1];
  }, { x0, x1, z0, z1, h, W, D, js });
  fs.writeFileSync(out, Buffer.from(b64, 'base64')); console.log(out, W, 'x', D); await browser.close();
})().catch((e) => { console.error(e.message.split('\n')[0]); process.exit(1); });

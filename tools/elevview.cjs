// Straight-on pictures of the outside, without perspective, to lay beside an elevation drawing at the same scale:
//   node tools/elevview.cjs page.html '[{"dir":"W","a0":-46,"a1":-8,"y0":-2,"y1":9,"at":110,"far":40,"out":"out/w.png"}]' [pixels per metre = 59.055]
// dir = the side the wall looks to (N, S, E, W); a0..a1 = the stretch along it in model axes, y0..y1 heights; the camera stands at the
// plane `at` on the other axis and sees `far` metres deep. 59.055 px/m is a 1:100 sheet at 150 dpi. The picture is as the drawing shows
// the wall: seen from outside. {"js":"..."} runs first, {"hide":["name", ...]} leaves out the objects of these names.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, json, ppm = 59.055] = process.argv, THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const lib = require('./lib.cjs'), browser = await lib.launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]); r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(f) }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html)); await lib.ready(page);
  for (let i = 0; i < 80 && !(await page.evaluate(() => window.__worldReady === true)); i++) await new Promise((r) => setTimeout(r, 250));
  for (const v of JSON.parse(json)) {
    const b64 = await page.evaluate(({ v, s }) => {
      if (v.js) (0, eval)(v.js);
      const T = __THREE, r = __renderer, scene = __scene, w = v.a1 - v.a0, h = v.y1 - v.y0, W = Math.round(w * s), H = Math.round(h * s), ns = v.dir === 'N' || v.dir === 'S', q = v.dir === 'N' || v.dir === 'W' ? 1 : -1;
      const cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.01, v.far || 60), m = (v.a0 + v.a1) / 2, y = (v.y0 + v.y1) / 2;
      cam.position.set(ns ? m : v.at, y, ns ? v.at : m); cam.lookAt(ns ? m : v.at - q, y, ns ? v.at - q : m); cam.updateMatrixWorld(true); cam.layers.enableAll();
      const off = []; if (v.hide) scene.traverse((o) => { if (v.hide.some((n) => (o.name || '').startsWith(n)) && o.visible) { o.visible = false; off.push(o); } });
      const rt = new T.WebGLRenderTarget(W, H, { samples: 4, colorSpace: T.SRGBColorSpace }), px = new Uint8Array(W * H * 4);
      r.setRenderTarget(rt); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(null); rt.dispose(); for (const o of off) o.visible = true;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
      for (let k = 0; k < H; k++) im.data.set(px.subarray((H - 1 - k) * W * 4, (H - k) * W * 4), k * W * 4);
      for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
      g.putImageData(im, 0, 0); return c.toDataURL('image/png').split(',')[1];
    }, { v, s: +ppm });
    fs.writeFileSync(v.out, Buffer.from(b64, 'base64')); console.log(v.out);
  }
  await browser.close();
})().catch((e) => { console.error(e.message.split('\n')[0]); process.exit(1); });

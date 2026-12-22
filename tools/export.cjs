// Build the GLB from the live page (same code as the website's download button)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outGlb] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 800, height: 600 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => {
    const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
  const t0 = Date.now();
  const b64 = await page.evaluate(async () => {
    const glb = await window.__exportGLB();
    const blob = new Blob([glb], { type: 'model/gltf-binary' });
    return await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.readAsDataURL(blob); });
  });
  fs.writeFileSync(outGlb, Buffer.from(b64, 'base64'));
  console.log('exported', outGlb, fs.statSync(outGlb).size, 'bytes in', Date.now() - t0, 'ms');
  await browser.close();
})();

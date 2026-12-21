const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const b64 = await page.evaluate(async () => {
    const big = new Uint8Array(3000000); for (let i = 0; i < big.length; i++) big[i] = (i * 7) % 251 < 40 ? i & 255 : 65;
    const blob = await __dbg.zipFiles([{ name: 'a.bin', data: big }, { name: 'README.txt', data: new TextEncoder().encode('héllo Coláiste') }]);
    const u8 = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s);
  });
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  await browser.close();
})();

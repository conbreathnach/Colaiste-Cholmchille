// Render the exported GLB on its own (GLTFLoader, no app code) to check it opens and looks right
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, glb, out] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
const html = `<!doctype html><html><body style="margin:0"><script type="importmap">{"imports":{"three":"https://x.test/three/build/three.module.js","three/addons/":"https://x.test/three/examples/jsm/"}}</script>
<script type="module">
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(1200, 750); document.body.appendChild(r.domElement);
r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
const s = new THREE.Scene(); s.background = new THREE.Color(0xcfdbe3);
s.add(new THREE.HemisphereLight(0xffffff, 0x667766, 1.6)); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(-50, 80, 60); s.add(d);
const cam = new THREE.PerspectiveCamera(50, 1200 / 750, 0.1, 5000);
new GLTFLoader().load('https://x.test/model.glb', (g) => {
  s.add(g.scene); let n = 0; g.scene.traverse((o) => { if (o.isMesh) n++; });
  window.views = [[[20, 30, 40], [50, 0, -15]], [[44.2, 1.6, -27.0], [44.2, 1.4, -20]], [[14.5, 5.3, -36.6], [13.7, 4.4, -33]]];
  window.shot = (i) => { const [p, t] = window.views[i]; cam.position.set(...p); cam.lookAt(...t); r.render(s, cam); };
  window.done = n;
}, undefined, (e) => { window.done = 'ERR ' + e.message; });
</script></body></html>`;
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 1200, height: 750 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://x.test/**', (route) => {
    const u = route.request().url();
    if (u.endsWith('/model.glb')) return route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: fs.readFileSync(glb) });
    if (u.endsWith('/index.html')) return route.fulfill({ status: 200, contentType: 'text/html', body: html });
    const f = path.join(THREE_DIR, u.split('x.test/three/')[1]);
    route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' });
  });
  await page.goto('https://x.test/index.html');
  await page.waitForFunction(() => window.done !== undefined, null, { timeout: 240000 });
  console.log('meshes', await page.evaluate(() => window.done));
  for (let i = 0; i < 3; i++) { await page.evaluate((i) => window.shot(i), i); await page.screenshot({ path: `${out}-${i}.png` }); }
  await browser.close();
})();

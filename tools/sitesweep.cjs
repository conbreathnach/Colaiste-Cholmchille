// The grounds at eye level from a grid of standing points, on labelled contact sheets:
//   node sitesweep.cjs <html> <out prefix> [step in m, default 13] [part/of, e.g. 1/2] [x0,x1,z0,z1]
// Every point gives two pictures: towards the school's middle and away from it. Writes <prefix>1.jpg … with 4 x 5 pictures each;
// the label is the area's name, where the camera stands and which way it looks (compass, true north).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, prefix, step = '13', part = '1/1', box = '-28,124,-104,22'] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  fs.mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 470, height: 310 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror] ' + e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]); r.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  let n = 0;
  await page.exposeFunction('__sheet', (url) => { fs.writeFileSync(`${prefix}${++n}.jpg`, Buffer.from(url.split(',')[1], 'base64')); });
  const res = await page.evaluate(async ([step, part, box]) => {
    document.getElementById('qSharp').click(); __app.hideCard();
    const src = __renderer.domElement, W = 470, H = 310, C = 4, Rw = 5, sheet = document.createElement('canvas'); sheet.width = C * W; sheet.height = Rw * H; const g = sheet.getContext('2d');
    const [k, of] = part.split('/').map(Number), next = () => new Promise((r) => requestAnimationFrame(r)), [x0, x1, z0, z1] = box.split(',').map(Number);
    const rooms = __dbg.SCHOOL.rooms.filter((r) => r.rect), inside = (x, z) => rooms.some((r) => x > r.rect[0] - 0.3 && x < r.rect[1] + 0.3 && z > r.rect[2] - 0.3 && z < r.rect[3] + 0.3);
    const all = [];
    for (let z = z0 + step / 2; z < z1; z += step) for (let x = x0 + step / 2; x < x1; x += step) {
      let best = null;                                     // the free place outside nearest to the grid point
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const a = x + i * step / 14, b = z + j * step / 14, e = Math.hypot(a - x, b - z); if ((best && e >= best[0]) || inside(a, b)) continue; const y = __dbg.walkY(a, b); if (y === null || y === undefined || !__dbg.canStand(a, b, y)) continue; best = [e, a, b, y]; }
      if (best) all.push(best.slice(1));
    }
    const pts = all.slice(Math.floor((k - 1) * all.length / of), Math.floor(k * all.length / of)); let c = 0, shots = 0;
    const flush = async () => { if (c) await __sheet(sheet.toDataURL('image/jpeg', 0.85)); c = 0; g.fillStyle = '#fff'; g.fillRect(0, 0, sheet.width, sheet.height); };
    await flush();
    for (const [x, z, y] of pts) for (const s of [1, -1]) {
      const dx = s * (45 - x), dz = s * (-28 - z), yaw = Math.atan2(-dx, -dz); __app.startWalk(x, z, yaw, y);
      for (let f = 0; f < 6; f++) { __app.look(yaw, -0.12); __cam.fov = 78; __cam.updateProjectionMatrix(); await next(); }
      const ox = (c % C) * W, oy = Math.floor(c / C) * H; g.drawImage(src, ox, oy, W - 3, H - 3);
      const t = `${(__dbg.groundsName && __dbg.groundsName(x, z)) || 'grounds'}  (${x.toFixed(1)}, ${z.toFixed(1)}) ${s > 0 ? 'to the school' : 'outwards'}`; g.font = '12px sans-serif'; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(ox, oy, g.measureText(t).width + 8, 17); g.fillStyle = '#ffeb3b'; g.fillText(t, ox + 4, oy + 13);
      shots++; if (++c === C * Rw) await flush();
    }
    await flush(); return { points: pts.length, of: all.length, shots, broken: window.__broken };
  }, [+step, part, box]);
  console.log(JSON.stringify(res), 'sheets', n);
  await browser.close();
})();

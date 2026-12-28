// Every room from two opposite corners at eye level, on labelled contact sheets:
//   node roomsweep.cjs <html> <out prefix> <levels, e.g. G,E> [part/of, e.g. 1/2] [code pattern]
// writes <prefix>1.jpg, <prefix>2.jpg … with 4 x 5 pictures each; the label is code, name, where the camera stands and which way it looks.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, prefix, levels, part = '1/1', pat = '.'] = process.argv;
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
  const res = await page.evaluate(async ([levels, part, pat]) => {
    document.getElementById('qSharp').click(); __app.hideCard();
    const src = __renderer.domElement, W = 470, H = 310, C = 4, Rw = 5, sheet = document.createElement('canvas'); sheet.width = C * W; sheet.height = Rw * H; const g = sheet.getContext('2d');
    const [k, of] = part.split('/').map(Number), re = new RegExp(pat, 'i'), next = () => new Promise((r) => requestAnimationFrame(r));
    const all = __dbg.SCHOOL.rooms.filter((r) => r.type !== 'void' && r.rect && levels.split(',').includes(r.level) && (re.test(r.code) || re.test(r.name))).sort((a, b) => (a.level + a.code < b.level + b.code ? -1 : 1));
    const rooms = all.slice(Math.floor((k - 1) * all.length / of), Math.floor(k * all.length / of)); let c = 0, shots = 0;
    const flush = async () => { if (c) await __sheet(sheet.toDataURL('image/jpeg', 0.85)); c = 0; g.fillStyle = '#fff'; g.fillRect(0, 0, sheet.width, sheet.height); };
    for (const r of rooms) {
      const [x0, x1, z0, z1] = r.rect, w = x1 - x0, d = z1 - z0, seen = [];
      for (const [cx, cz, tx, tz] of [[x0, z0, x1, z1], [x1, z1, x0, z0]]) {
        // the free place nearest to the corner; small rooms: one picture
        let best = null; for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) { const x = x0 + 0.3 + (w - 0.6) * i / 14, z = z0 + 0.3 + (d - 0.6) * j / 14; if (!__dbg.canStand(x, z, r.y)) continue; const e = Math.hypot(x - cx, z - cz); if (!best || e < best[0]) best = [e, x, z]; }
        if (!best) best = [0, (x0 + x1) / 2, (z0 + z1) / 2];
        const [, x, z] = best; if (seen.length && (w * d < 5 || Math.hypot(seen[0] - x, seen[1] - z) < 0.5)) continue; seen.push(x, z);
        const yaw = Math.atan2(-(tx - x), -(tz - z)); __app.startWalk(x, z, yaw, r.y);
        for (let f = 0; f < 5; f++) { __app.look(yaw, -0.2); __cam.fov = 82; __cam.updateProjectionMatrix(); await next(); }
        const ox = (c % C) * W, oy = Math.floor(c / C) * H; g.drawImage(src, ox, oy, W - 3, H - 3);
        const t = `${r.level} ${r.code} ${r.name}  (${x.toFixed(1)}, ${z.toFixed(1)}) to (${tx.toFixed(1)}, ${tz.toFixed(1)})`; g.font = '12px sans-serif'; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(ox, oy, g.measureText(t).width + 8, 17); g.fillStyle = '#ffeb3b'; g.fillText(t, ox + 4, oy + 13);
        shots++; if (++c === C * Rw) await flush();
      }
    }
    await flush(); return { rooms: rooms.length, shots, broken: window.__broken };
  }, [levels, part, pat]);
  console.log(JSON.stringify(res), 'sheets', n);
  await browser.close();
})();

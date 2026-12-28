// node tools/devices.cjs <html> [outdir] [name,name] : the page as different visitors get it. For each device it must start, show no
// error, leave no part out, and survive the main things people do: walk, change floor, open a place, move the clock, fly, travel.
// Prints one line per device and ends with exit code 1 if any of them fails.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const THREE_DIR = path.join(__dirname, '../node_modules/three'), [,, html, out = 'out/devices', only] = process.argv;
const DEVICES = {
  pc:       { viewport: { width: 1918, height: 967 }, screen: { width: 1920, height: 1080 }, cores: 16 },
  laptop:   { viewport: { width: 1366, height: 650 }, screen: { width: 1366, height: 768 }, cores: 8, deviceScaleFactor: 1.25 },
  panel:    { viewport: { width: 760, height: 520 }, screen: { width: 2560, height: 1440 }, cores: 12 },                       // the preview beside a chat
  oldpc:    { viewport: { width: 1280, height: 720 }, screen: { width: 1280, height: 800 }, cores: 4, reducedMotion: 'reduce' },
  tablet:   { viewport: { width: 820, height: 1180 }, screen: { width: 820, height: 1180 }, cores: 8, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  phone:    { viewport: { width: 390, height: 760 }, screen: { width: 390, height: 844 }, cores: 6, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
};
const ACTIONS = [
  ['walk outside', () => __app.startWalk(46, 14, 0, 0)], ['walk in the atrium', () => __app.startWalk(46, -24, Math.PI, 0)], ['classroom upstairs', () => __app.startWalk(33, -46, 1.2, 3.825)],
  ['drone', () => __app.flyAt(20, 60, 40, 160, -15)], ['travel', () => __app.travelPose(3)], ['evening', () => __app.applyTime(21)],
  ['places and floors', () => { document.querySelector('[data-floor="F"]').click(); document.querySelector('#placeList button').click(); document.querySelector('[data-floor="all"]')?.click(); }],
];
// Takes the picture as a visitor would see it and tests that the school is in it (an empty sky has hardly any edges). The software
// renderer needs seconds for a frame, so it tries again for a while. Returns the seconds it took, or null when it stays empty.
async function drawn(p, file) {
  const t = Date.now();
  while (Date.now() - t < 90000) {
    await p.waitForTimeout(700); const png = await p.screenshot({ path: file });
    const edges = await p.evaluate(async (b64) => {
      const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), W = 240, H = 160, c = new OffscreenCanvas(W, H), g = c.getContext('2d');
      g.drawImage(im, im.width * 0.1, im.height * 0.42, im.width * 0.7, im.height * 0.44, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let n = 0;
      for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) { const k = (y * W + x) * 4; if (Math.abs(d[k] - d[k - 4]) + Math.abs(d[k + 1] - d[k - 3]) + Math.abs(d[k + 2] - d[k - 2]) > 36) n++; }
      return n / (W * H);
    }, png.toString('base64'));
    if (process.env.CC_VERBOSE) console.log('       edges ' + edges.toFixed(3));
    if (edges > 0.12) return (Date.now() - t) / 1000;
  }
  return null;
}
async function one(name) {
  const errs = [], t0 = Date.now(); let b;
  try {
    b = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    const c = await b.newContext(DEVICES[name]), p = await c.newPage();
    p.on('pageerror', (e) => errs.push('page error: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && !/GPU stall|GL Driver/.test(m.text()))) errs.push(m.type() + ': ' + m.text().slice(0, 220)); });
    await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]), ok = fs.existsSync(f); r.fulfill({ status: ok ? 200 : 404, contentType: 'text/javascript', body: ok ? fs.readFileSync(f) : '' }); });
    await p.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await p.goto('file://' + path.resolve(html)); await require('./lib.cjs').ready(p, 110000); const t1 = (Date.now() - t0) / 1000;
    const seen = await drawn(p, path.join(out, name + '.png')); if (seen === null) errs.push('nothing drawn: the picture stays empty behind the labels');
    await p.evaluate(() => __renderer.setPixelRatio(0.25)); // the picture is not looked at from here on: draw it small, so the slow software renderer keeps up
    for (const [what, f] of ACTIONS) { try { await p.evaluate(f); } catch (e) { errs.push(what + ': ' + e.message.split('\n')[0]); } await p.waitForTimeout(250); }
    const s = await p.evaluate(() => ({ left: window.__broken || ['(no list)'], people: __dbg.PEOPLE.length, frames: __renderer.info.render.frame, light: __app.stats().light, err: document.getElementById('loadError').textContent }));
    if (s.left.length) errs.push('left out: ' + s.left.join(', ')); if (s.err) errs.push('message on the page: ' + s.err);
    console.log(`${errs.length ? 'FAIL' : 'ok  '} ${name.padEnd(7)} ready in ${t1.toFixed(1)} s, school in the picture ${seen === null ? 'never' : seen.toFixed(1) + ' s later'}, ${s.people} people`);
  } catch (e) { errs.push(e.message.split('\n')[0]); console.log('FAIL ' + name); }
  for (const e of [...new Set(errs)].slice(0, 5)) console.log('       ' + e);
  if (b) await b.close(); return errs.length;
}
(async () => { fs.mkdirSync(out, { recursive: true }); const r = await Promise.all((only ? only.split(',') : Object.keys(DEVICES)).map(one)), bad = r.filter(Boolean).length; console.log(bad ? `${bad} DEVICES FAIL` : 'all devices ok'); process.exit(bad ? 1 : 0); })();

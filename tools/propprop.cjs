// QA: large floor furniture that intersects other furniture (footprints and heights both overlap)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, out] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate(() => {
    const BIG = new Set(['cupboard', 'lowCupboard', 'filing', 'locker', 'staffLocker', 'shelving', 'bins3', 'piano', 'couch', 'sofa', 'armchair', 'fridge', 'washer', 'dishwasher', 'kitchenRun', 'kitchenBay', 'labBench', 'labIsland', 'workbench', 'tdesk', 'receptionDesk', 'trophyCab', 'glassCab', 'planChest', 'kiln', 'drinksFridgeBody', 'copier', 'servery', 'boiler', 'serverRack', 'pigeonholes', 'matTrolley', 'ballCage', 'hurleyRack', 'tableTennis', 'extinguishers', 'fountain', 'wc', 'wcUA', 'fumeCupboard', 'lathe', 'metalLathe', 'pillarDrill', 'bandsaw', 'sander', 'dustUnit', 'timberRack', 'treadmill', 'exBike', 'rower', 'crossTrainer', 'weightBench', 'kettlebells', 'kitchenUnit', 'swissBall', 'displayStand', 'quietDen', 'desk1', 'desk2', 'workstation', 'roundTable', 'table', 'coffeeTable', 'sanitiser', 'changingBench', 'benchIn', 'drumkit', 'printer', 'eurobin', 'wheelchair', 'ironBoard', 'dressForm', 'easel', 'globe', 'plantPot', 'woodBench', 'metalBench', 'techPod', 'labCorner', 'labCornerM', 'demoTrolley', 'drawDesk', 'trapTable', 'cooker', 'cookSide', 'cookSideM', 'cookEasyM', 'kilnBody', 'morticer', 'planer', 'crossSaw', 'grinder', 'mill', 'folder', 'hacksaw', 'laserCutter', 'turnLathe', 'centreLathe', 'digiPiano']);
    const fp = (it) => {
      const def = __PROP.defs[it.name]; if (!def) return null;
      const g = def.geo; if (!g.boundingBox) g.computeBoundingBox();
      const bb = g.boundingBox, s = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s];
      return { it, x0: bb.min.x * s[0], x1: bb.max.x * s[0], z0: bb.min.z * s[2], z1: bb.max.z * s[2], y0: it.y + bb.min.y * s[1], y1: it.y + bb.max.y * s[1], c: Math.cos(it.rot), s: Math.sin(it.rot) };
    };
    const toL = (f, wx, wz) => { const dx = wx - f.it.x, dz = wz - f.it.z; return [dx * f.c - dz * f.s, dx * f.s + dz * f.c]; };
    // outlines that are not the box round them, and pieces made to stand in one another (a cooker in the gap of its island)
    const SHAPE = { trapTable: (a, b) => Math.abs(b) < 0.27 + (a + 0.305) * 0.49 }, FITS = [/^cook(Side|Easy)M?$/, /^cooker$/];
    const fits = (p, q) => (FITS[0].test(p) && FITS[1].test(q)) || (FITS[0].test(q) && FITS[1].test(p));
    const inShape = (f, a, b) => !SHAPE[f.it.name] || SHAPE[f.it.name](a, b);
    const inside = (f, wx, wz, m = 0.03) => { const [a, b] = toL(f, wx, wz); return a > f.x0 + m && a < f.x1 - m && b > f.z0 + m && b < f.z1 - m && inShape(f, a, b); };
    const A = [], Bs = [];
    for (const it of __PROP.items) {
      if (it.g < 0) continue;
      if (BIG.has(it.name)) { const f = fp(it); if (f && f.x1 - f.x0 > 0.15 && f.z1 - f.z0 > 0.15) A.push(f); }
      else if (it.name === 'unitBox') { const f = fp(it); if (f && f.y1 - f.y0 > 0.5 && (f.x1 - f.x0) * (f.z1 - f.z0) > 0.02) Bs.push(f); }
    }
    const all = A.concat(Bs), cell = 2, grid = new Map();
    const key = (i, j) => i + ',' + j;
    all.forEach((f, k) => { const i = Math.floor(f.it.x / cell), j = Math.floor(f.it.z / cell); const kk = key(i, j); (grid.get(kk) || grid.set(kk, []).get(kk)).push(k); });
    const hits = [], seen = new Set();
    A.forEach((f, ka) => {
      const i = Math.floor(f.it.x / cell), j = Math.floor(f.it.z / cell);
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (const kb of grid.get(key(i + di, j + dj)) || []) {
        if (kb === ka) continue; const g = all[kb];
        if (g.it.g !== f.it.g) continue;
        if (g.it.name === f.it.name && Math.hypot(g.it.x - f.it.x, g.it.z - f.it.z) < 0.05) continue; // stacks
        if (Math.min(f.y1, g.y1) - Math.max(f.y0, g.y0) < 0.1 || fits(f.it.name, g.it.name)) continue;
        const pk = Math.min(ka, kb) + '|' + Math.max(ka, kb); if (seen.has(pk)) continue; seen.add(pk);
        let n = 0;
        for (let a = f.x0 + 0.03; a < f.x1 - 0.03; a += 0.05) for (let b = f.z0 + 0.03; b < f.z1 - 0.03; b += 0.05) {
          if (!inShape(f, a, b)) continue; const wx = f.it.x + a * f.c + b * f.s, wz = f.it.z - a * f.s + b * f.c; if (inside(g, wx, wz)) n++;
        }
        if (n >= 8) hits.push([f.it.name, g.it.name === 'unitBox' ? 'unitBox:' + (g.it.tint || '') : g.it.name, n, +f.it.x.toFixed(2), +f.it.y.toFixed(2), +f.it.z.toFixed(2), +g.it.x.toFixed(2), +g.it.z.toFixed(2)]);
      }
    });
    return hits.sort((p, q) => q[2] - p[2]);
  });
  fs.writeFileSync(out, JSON.stringify(res, null, 0));
  const by = {}; for (const h of res) { const k = h[0] + ' x ' + h[1].split(':')[0]; (by[k] = by[k] || []).push(h); }
  for (const [k, v] of Object.entries(by).sort((p, q) => q[1].length - p[1].length)) console.log(v.length, k, JSON.stringify(v.slice(0, 2)));
  await browser.close();
})();

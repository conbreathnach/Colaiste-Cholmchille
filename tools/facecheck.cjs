// QA: every wall-mounted fitting should face into a room (the point in front of it is inside a room, the one behind is not the same room)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  const res = await page.evaluate(() => {
    const WALL = new Set(['wc', 'wcUA', 'basin', 'basinUA', 'towelDisp', 'soapDisp', 'unitMirror', 'radiator', 'cupboard', 'lowCupboard', 'filing', 'locker', 'staffLocker', 'wboard', 'ifpd', 'pinboard', 'fumeCupboard', 'kitchenRun', 'kitchenBay', 'labBench', 'workbench', 'toolBoard', 'extinguishers', 'fireBlanket', 'callPoint', 'aed', 'fountain', 'sanitiser', 'evc', 'piano', 'glassCab', 'trophyCab', 'drinksFridge', 'servery', 'hooks', 'changingBench', 'showerKit', 'printer', 'copier', 'fridge', 'washer', 'dishwasher', 'pigeonholes', 'eyewash', 'coshh', 'labFridge', 'shelving', 'artSink', 'kiln', 'planChest', 'dustUnit', 'timberRack', 'eStop', 'panicBtn', 'firstAidBox', 'leaflets', 'magHold', 'blindBox', 'clock', 'exitBox', 'sounder', 'emLight', 'signPlate', 'grabRail', 'grabRailV', 'dropRail', 'rollHolder', 'sanBin', 'changingTable', 'levelShower', 'serverRack', 'boiler', 'microwave', 'hurleyRack', 'netRoll', 'ballCage', 'wallPad', 'sensoryPanel', 'bubbleTube', 'labSink', 'gasStop', 'scoreboard', 'shotClock', 'bins3', 'benchIn', 'receptionDesk']);
    const LG = (y) => (y < 1.6 ? 0 : y < 6.2 ? 1 : 2);
    const roomAt = (x, z, y, g) => { let best = null; for (const r of __dbg.SCHOOL.rooms) { if (!r.rect || r.type === 'void' || LG(r.y) !== g) continue; if (x >= r.rect[0] && x <= r.rect[1] && z >= r.rect[2] && z <= r.rect[3]) { if (!best || Math.abs(r.y - y) < Math.abs(best.y - y)) best = r; } } return best; };
    const bad = {}, tot = {};
    for (const it of __PROP.items) {
      if (it.g < 0 || !WALL.has(it.name)) continue;
      tot[it.name] = (tot[it.name] || 0) + 1;
      const fx = Math.cos(it.rot), fz = -Math.sin(it.rot);
      const y = it.g === 0 ? 0.5 : it.g === 1 ? 4.3 : 8.1;
      const yy = Math.max(y, Math.min(it.y, y + 1.0));
      const f = roomAt(it.x + fx * 0.45, it.z + fz * 0.45, yy, it.g);
            // into the wall: nothing in front, or the room in front differs from the room 5 cm in front (we pierced a wall)
      const near = roomAt(it.x + fx * 0.05, it.z + fz * 0.05, yy, it.g);
      if (!f || (near && f !== near)) { (bad[it.name] = bad[it.name] || []).push([+it.x.toFixed(2), +it.z.toFixed(2), +fx.toFixed(2), +fz.toFixed(2), near ? near.code : null, f ? f.code : null]); }
    }
    const summary = Object.keys(bad).map((k) => [k, bad[k].length, tot[k], bad[k].slice(0, 3)]).sort((a, b) => b[1] - a[1]);
    return summary;
  });
  for (const r of res) console.log(JSON.stringify(r));
  await browser.close();
})();

// QA: rooms without a window that the sun shines into (a roof or wall that throws no shadow):
//   node tools/leakcheck.cjs <html> [hours, default 9,11,13,15,17]     prints per room the share of sunlit points and where the light comes in
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, hours = '9,11,13,15,17'] = process.argv, THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate(async (hours) => {
    const T = __THREE, tri = [], v = new T.Vector3(), out = []; let sun = null;
    __scene.updateMatrixWorld(true);
    // what throws a shadow, with the side that is drawn into the shadow map
    __scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow) sun = o; });
    __scene.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.castShadow) return; const g = o.geometry, P = g.attributes.position, I = g.index; if (!P) return; const mats = Array.isArray(o.material) ? o.material : [o.material], N = I ? I.count : P.count;
      for (const gr of g.groups && g.groups.length ? g.groups : [{ start: 0, count: N, materialIndex: 0 }]) { const m = mats[gr.materialIndex || 0]; if (!m || m.visible === false) continue; const side = m.shadowSide !== null && m.shadowSide !== undefined ? m.shadowSide : [1, 0, 2][m.side];
        for (let k = gr.start; k < Math.min(gr.start + gr.count, N); k += 3) { const t = [side]; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(P, I ? I.getX(k + j) : k + j).applyMatrix4(o.matrixWorld); t.push(v.x, v.y, v.z); } if (t[1] > -40 && t[1] < 130 && t[3] > -110 && t[3] < 40) tri.push(t); } }
    });
    const wins = __dbg.BLD.levels.flatMap((L) => L.windows.map((w) => ({ y: L.y, w }))), S = __dbg.SCHOOL.rooms.filter((r) => r.rect && r.type !== 'void');
    const hasWin = (r) => wins.some(({ w }) => { const d = w.dir || w[0], p = w.plane ?? w[1], a0 = w.a0 ?? w[2], a1 = w.a1 ?? w[3], ns = d === 'N' || d === 'S', [x0, x1, z0, z1] = r.rect, lo = w.sill ?? -9, hi = w.head ?? 99; return (ns ? p > z0 - 0.8 && p < z1 + 0.8 && a1 > x0 && a0 < x1 : p > x0 - 0.8 && p < x1 + 0.8 && a1 > z0 && a0 < z1) && hi > r.y && lo < r.y + 6; });
    for (const h of hours.split(',').map(Number)) {
      { const e = document.getElementById('timeRange') || document.querySelector('input[type=range][id*=ime]'); if (e) { e.value = h; e.dispatchEvent(new Event('input', { bubbles: true })); } } await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const d = new T.Vector3().setFromMatrixPosition(sun.matrixWorld).sub(new T.Vector3().setFromMatrixPosition(sun.target.matrixWorld)).normalize(); if (d.y < 0.05) continue;
      // triangles seen along the sun's rays, sorted into a grid across the rays
      const U = new T.Vector3().crossVectors(d, new T.Vector3(0, 1, 0)).normalize(), W = new T.Vector3().crossVectors(d, U), C = 1.5, grid = new Map(), A = [];
      for (const t of tri) { const p = [0, 1, 2].map((j) => { v.set(t[1 + j * 3], t[2 + j * 3], t[3 + j * 3]); return [v.dot(U), v.dot(W), v.dot(d)]; }), ar = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]); if (Math.abs(ar) < 1e-7) continue; const front = ar > 0; if (t[0] === 0 && !front) continue; if (t[0] === 1 && front) continue;
        const i = A.push([p, ar]) - 1; for (let a = Math.floor(Math.min(p[0][0], p[1][0], p[2][0]) / C); a <= Math.floor(Math.max(p[0][0], p[1][0], p[2][0]) / C); a++) for (let b = Math.floor(Math.min(p[0][1], p[1][1], p[2][1]) / C); b <= Math.floor(Math.max(p[0][1], p[1][1], p[2][1]) / C); b++) { const k = a * 100003 + b; let G = grid.get(k); if (!G) grid.set(k, (G = [])); G.push(i); } }
      const lit = (x, y, z) => { v.set(x, y, z); const a = v.dot(U), b = v.dot(W), c = v.dot(d) + 0.06; for (const i of grid.get(Math.floor(a / C) * 100003 + Math.floor(b / C)) || []) { const [p, ar] = A[i], w0 = ((p[1][0] - a) * (p[2][1] - b) - (p[1][1] - b) * (p[2][0] - a)) / ar, w1 = ((p[2][0] - a) * (p[0][1] - b) - (p[2][1] - b) * (p[0][0] - a)) / ar, w2 = 1 - w0 - w1; if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue; if (w0 * p[0][2] + w1 * p[1][2] + w2 * p[2][2] > c) return false; } return true; };
      for (const r of S) { if (hasWin(r)) continue; const [x0, x1, z0, z1] = r.rect; let n = 0, on = 0, ex = null; for (let x = x0 + 0.2; x < x1 - 0.1; x += 0.3) for (let z = z0 + 0.2; z < z1 - 0.1; z += 0.3) for (const y of [0.02, 1.4]) { n++; if (lit(x, r.y + y, z)) { on++; if (!ex) { const o = [x, r.y + y, z], D = [d.x, d.y, d.z], B = [[x0, x1], [r.y, r.y + (r.h || 3)], [z0, z1]]; let t = 1e9, f = ''; B.forEach(([a, b], i) => { const q = D[i] > 0 ? (b - o[i]) / D[i] : D[i] < 0 ? (a - o[i]) / D[i] : 1e9; if (q < t) { t = q; f = ['x', 'top', 'z'][i] + (D[i] > 0 ? '+' : '-'); } }); ex = o.concat(o.map((c, i) => c + D[i] * t)); ex.f = f; } } } if (on > 3 && on / n > 0.01) out.push({ h, room: r.level + ' ' + r.code + ' ' + r.name, share: +(on / n).toFixed(3), at: ex.map((q) => +q.toFixed(2)).join(' ') + ' in by ' + ex.f, sun: d.toArray().map((q) => +q.toFixed(2)) }); }
    }
    return { tris: tri.length, noWindow: S.filter((r) => !hasWin(r)).length, out };
  }, hours);
  console.log('casting triangles', res.tris, 'rooms without a window', res.noWindow);
  const by = {}; for (const o of res.out) (by[o.room] = by[o.room] || []).push(o); for (const [k, L] of Object.entries(by).sort((a, b) => Math.max(...b[1].map((q) => q.share)) - Math.max(...a[1].map((q) => q.share)))) console.log(k, L.map((q) => `${q.h}h ${q.share} at ${q.at}`).join('; '));
  await browser.close();
})();

// QA: hidden floors, ceilings and wall ends whose edge lies exactly in the visible face of a wall: the edge shows through as a line of dots.
//   node tools/edgecheck.cjs <html> [out.json]     prints the length in m by pair of materials and the longest places
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outJson = 'out/edges.json'] = process.argv, THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate(() => {
    const T = __THREE, MAT = __dbg.MAT, PROP = __PROP, A = [], M = [], names = [], v = new T.Vector3();
    const nameOf = (m) => { for (const [k, q] of Object.entries(MAT)) if (q === m) return k; return m.name || m.type; };
    __scene.updateMatrixWorld(true);
    __scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.overlay || PROP.meshes.includes(o)) return;
      let build = false, before = false; for (let q = o; q; q = q.parent) { if (/^(New_Building|Existing_Buildings|School_New|School_Existing)/.test(q.name) || /^G_/.test(q.name)) build = true; if (q.name === 'Before_Works_Removed') before = true; }
      if (before || !build) return;
      const g = o.geometry, pos = g.attributes.position; if (!pos) return;
      const idx = g.index, mats = Array.isArray(o.material) ? o.material : [o.material], groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: idx ? idx.count : pos.count, materialIndex: 0 }];
      for (const gr of groups) {
        const m = mats[gr.materialIndex || 0]; if (!m || m.visible === false || m.transparent) continue;
        const s = names.length; names.push(nameOf(m));
        for (let k = gr.start; k < gr.start + gr.count; k++) { v.fromBufferAttribute(pos, idx ? idx.getX(k) : k).applyMatrix4(o.matrixWorld); A.push(v.x, v.y, v.z); if ((k - gr.start) % 3 === 0) M.push(s); }
      }
    });
    // upright faces along the axes, by plane (1 mm) and by 1 m cell
    const N = M.length, planes = new Map(), nrm = (i) => { const k = i * 9, ux = A[k + 3] - A[k], uy = A[k + 4] - A[k + 1], uz = A[k + 5] - A[k + 2], wx = A[k + 6] - A[k], wy = A[k + 7] - A[k + 1], wz = A[k + 8] - A[k + 2]; const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.hypot(x, y, z); return [x / l, y / l, z / l, l / 2]; };
    const NR = []; for (let i = 0; i < N; i++) {
      const n = nrm(i); NR.push(n); if (!(n[3] > 0.02)) continue; const ax = Math.abs(n[0]) > 0.9999 ? 0 : Math.abs(n[2]) > 0.9999 ? 2 : -1; if (ax < 0) continue;
      const k = i * 9, u = 2 - ax, p = A[k + ax], us = [A[k + u], A[k + 3 + u], A[k + 6 + u]], ys = [A[k + 1], A[k + 4], A[k + 7]];
      for (let a = Math.floor(Math.min(...us)); a <= Math.floor(Math.max(...us)); a++) for (let b = Math.floor(Math.min(...ys)); b <= Math.floor(Math.max(...ys)); b++) { const key = `${ax},${Math.round(p * 1000)},${a},${b}`; let G = planes.get(key); if (!G) planes.set(key, (G = [])); G.push(i); }
    }
    const EPS = 0.0008, hits = new Map();
    const deep = (i, ax, u, y) => { const k = i * 9, U = 2 - ax; let s0 = 0, m = 1e9; for (let e = 0; e < 3; e++) { const a = k + e * 3, b = k + ((e + 1) % 3) * 3, dx = A[b + U] - A[a + U], dy = A[b + 1] - A[a + 1], l = Math.hypot(dx, dy), d = (dx * (y - A[a + 1]) - dy * (u - A[a + U])) / l; if (!s0) s0 = Math.sign(d); else if (Math.sign(d) !== s0) return -1; m = Math.min(m, Math.abs(d)); } return m; };
    for (let i = 0; i < N; i++) {
      const n = NR[i]; if (!(n[3] > 2e-5)) continue; const k = i * 9;
      for (let e = 0; e < 3; e++) {
        const a = k + e * 3, b = k + ((e + 1) % 3) * 3, c = k + ((e + 2) % 3) * 3;
        for (const ax of [0, 2]) {
          if (Math.abs(n[ax]) > 0.98 || Math.abs(A[a + ax] - A[b + ax]) > EPS) continue;
          const U = 2 - ax, len = Math.hypot(A[a + U] - A[b + U], A[a + 1] - A[b + 1]); if (len < 0.03) continue; const p = (A[a + ax] + A[b + ax]) / 2;
          const steps = Math.max(1, Math.round(len / 0.1)); let on = 0, ex = null, who = -1;
          for (let t = 0; t < steps; t++) {
            const f = (t + 0.5) / steps, u = A[a + U] + (A[b + U] - A[a + U]) * f, y = A[a + 1] + (A[b + 1] - A[a + 1]) * f; let hit = false;
            for (const dp of [0, -1, 1]) { const G = planes.get(`${ax},${Math.round(p * 1000) + dp},${Math.floor(u)},${Math.floor(y)}`); if (!G) continue; for (const j of G) { const pj = A[j * 9 + ax]; if (Math.abs(pj - p) > EPS) continue; const s = Math.sign(NR[j][ax]); if (s * (A[c + ax] - pj) > -0.002) continue; const front = MAT[names[M[j]]]; if (deep(j, ax, u, y) < 0.012) continue; hit = true; who = j; break; } if (hit) break; }
            if (hit) { on++; if (!ex) ex = ax ? [u, y, p] : [p, y, u]; }
          }
          if (!on) continue; const L = len * on / steps, key = names[M[who]] + ' < ' + names[M[i]], id = key + '|' + (ax ? 'z' : 'x') + Math.round(p * 100) + (Math.abs(A[a + 1] - A[b + 1]) < 0.01 ? '|y' + Math.round(A[a + 1] * 100) : '|up' + Math.round((ax ? A[a] : A[a + 2]) * 10)); let h = hits.get(id);
          if (!h) hits.set(id, (h = { key, m: 0, at: ex.map((q) => +q.toFixed(3)), face: ax ? 'z' : 'x', s: Math.sign(NR[who][ax]), dir: Math.abs(A[a + 1] - A[b + 1]) < 0.01 ? 'level' : 'upright' })); h.m += L;
        }
      }
    }
    return { tris: N, hits: [...hits.values()].map((h) => ({ ...h, m: +h.m.toFixed(2) })) };
  });
  fs.writeFileSync(outJson, JSON.stringify(res));
  const by = {}; for (const h of res.hits) { const g = (by[h.key + ' ' + h.dir] = by[h.key + ' ' + h.dir] || { n: 0, m: 0, ex: h }); g.n++; g.m += h.m; if (h.m > g.ex.m) g.ex = h; }
  console.log('triangles', res.tris, 'places', res.hits.length, 'metres', Math.round(res.hits.reduce((s, h) => s + h.m, 0)));
  for (const [k, g] of Object.entries(by).sort((p, q) => q[1].m - p[1].m).slice(0, 40)) console.log(g.n, g.m.toFixed(1) + ' m', k, JSON.stringify(g.ex.at), g.ex.face + (g.ex.s > 0 ? '+' : '-'), g.ex.m);
  await browser.close();
})();

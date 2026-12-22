// node tools/peoplecheck.cjs [html] [seconds] : people against furniture and walls (every seated and standing figure indoors),
// tracks against walls and furniture, and how close people come to each other in a simulated stretch of time
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const html = process.argv[2] || 'out/test.html', secs = +(process.argv[3] || 90), THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const b = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await b.newContext({ viewport: { width: 320, height: 200 } })).newPage(); page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (r) => { const f = path.join(THREE_DIR, r.request().url().split('three@0.170.0/')[1]); r.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html)); await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
  await page.evaluate(() => __app.startWalk(100, 45, 0, 0)); await page.waitForTimeout(1500); // interiors on, the visitor out of the way
  const res = await page.evaluate((secs) => {
    const D = __dbg, { PEOPLE, bakeFigure, propTop, WALKERS, wallAt } = D, defs = __PROP.defs, items = __PROP.items, out = { counts: {}, inProps: [], inWalls: [], tracks: [], close: [], minGap: {} };
    __renderer.setAnimationLoop(null);
    for (const p of PEOPLE) out.counts[p.kind] = (out.counts[p.kind] || 0) + 1;
    const near = new Map(); for (const it of items) { const k = Math.floor(it.x / 3) + ',' + Math.floor(it.z / 3); if (!near.has(k)) near.set(k, []); near.get(k).push(it); }
    const around = (x, z) => { const o = [], a = Math.floor(x / 3), c = Math.floor(z / 3); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) o.push(...(near.get(a + i + ',' + (c + j)) || [])); return o; };
    // how deep a point sits inside a solid, measured up and down (signed crossings, so overlapping solids count once)
    const depth = (it, x, y, z) => {
      const g = defs[it.name].geo; if (!g.boundingBox) g.computeBoundingBox(); const B = g.boundingBox, S = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], c = Math.cos(it.rot), s = Math.sin(it.rot), dx = x - it.x, dz = z - it.z, a = (dx * c - dz * s) / S[0], b = (dx * s + dz * c) / S[2], h = (y - it.y) / S[1];
      if (a < B.min.x || a > B.max.x || b < B.min.z || b > B.max.z || h < B.min.y || h > B.max.y) return 0;
      const P = g.attributes.position.array, I = g.index.array; let n = 0, up = 1e9, dn = 1e9;
      for (let t = 0; t < I.length; t += 3) {
        const i = I[t] * 3, j = I[t + 1] * 3, k = I[t + 2] * 3, x0 = P[i], z0 = P[i + 2], x1 = P[j] - x0, z1 = P[j + 2] - z0, x2 = P[k] - x0, z2 = P[k + 2] - z0, q = x1 * z2 - x2 * z1; if (Math.abs(q) < 1e-9) continue;
        const u = ((a - x0) * z2 - x2 * (b - z0)) / q, v = (x1 * (b - z0) - (a - x0) * z1) / q; if (u < 0 || v < 0 || u + v > 1) continue;
        const yy = P[i + 1] + u * (P[j + 1] - P[i + 1]) + v * (P[k + 1] - P[i + 1]); if (yy > h) { n += q < 0 ? 1 : -1; up = Math.min(up, yy - h); } else dn = Math.min(dn, h - yy);
      }
      return n > 0 ? Math.min(up, dn) * S[1] : 0;
    };
    const by = {}, A = D.FIG.meshes[0].geometry.attributes, BONES = ['hips', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
    for (const p of PEOPLE) {
      if (!p.indoor || (p.kind !== 'sit' && p.kind !== 'idle')) continue;
      const f = bakeFigure(p, 0), list = around(p.x, p.z).filter((it) => Math.abs(it.y - p.y) < 3 && ['prop', 'small'].includes(defs[it.name].kind)); let worst = {}, wall = 0;
      for (let i = 0; i < f.n; i++) {
        const x = f.pos[i * 3], y = f.pos[i * 3 + 1], z = f.pos[i * 3 + 2];
        for (const it of list) { const d = depth(it, x, y, z); if (d > 0.012) { const w = worst[it.name] = worst[it.name] || { n: 0, d: 0 }; w.n++; if (d > w.d) { w.d = +d.toFixed(3); w.b = BONES[A.aBind.array[i * 4 + 1]]; w.at = [x - p.x, y - p.y, z - p.z].map((v) => +v.toFixed(2)); } } }
        if (wallAt(x, z, p.y)) wall++;
      }
      const r = D.roomAt(p.x, p.z, p.y + 0.6), code = r ? r.code : '?';
      for (const k in worst) { const id = p.kind + ' ' + (p.style || '') + ' in ' + k; const e = by[id] = by[id] || { people: 0, worst: 0 }; e.people++; if (worst[k].d > e.worst) { e.worst = worst[k].d; e.ex = [code, p.i, p.H.toFixed(2), worst[k].n, worst[k].b, worst[k].at]; } }
      if (wall > 6) out.inWalls.push([code, p.i, p.kind, p.style, wall, +p.x.toFixed(1), +p.z.toFixed(1)]);
    }
    out.inProps = Object.entries(by).sort((a, b) => b[1].worst - a[1].worst).map(([k, v]) => k + ' ' + JSON.stringify(v));
    const propIn = (it, x, z, y) => { const B = defs[it.name].geo.boundingBox; if (!B) return false; const S = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], c = Math.cos(it.rot), s = Math.sin(it.rot), a = ((x - it.x) * c - (z - it.z) * s) / S[0], b = ((x - it.x) * s + (z - it.z) * c) / S[2]; return a >= B.min.x && a <= B.max.x && b >= B.min.z && b <= B.max.z && it.y + B.max.y * S[1] > y + 0.15 && it.y + B.min.y * S[1] < y + 1.75; };
    // tracks
    const seen = new Set();
    for (const p of WALKERS) {
      const T = p.track; if (!T || seen.has(T)) continue; seen.add(T); const bad = [];
      for (let i = 0; i <= T.m; i++) { const x = T.X[i], z = T.Z[i], y = T.Y[i]; let why = '';
        for (let k = 0; k < 8 && !why; k++) { const a = k * Math.PI / 4, px = x + Math.cos(a) * 0.27, pz = z + Math.sin(a) * 0.27; if (wallAt(px, pz, y) && (p.indoor || D.insideFoot(px, pz))) why = 'wall'; else { const t = propTop(px, pz, y + 0.15, y + 1.75); if (t !== null) { const o = around(px, pz).find((it) => propIn(it, px, pz, y)); why = (o ? o.name : 'prop') + '@' + (t - y).toFixed(2); } } if (!p.indoor && D.siteBlocked && D.siteBlocked(px, pz)) why = 'collider'; }
        if (!why) for (const t of D.TREE_SITE) if (Math.hypot(t.x - x, t.z - z) < 0.5) why = 'tree';
        if (why) bad.push([+x.toFixed(1), +z.toFixed(1), why]); }
      if (bad.length) out.tracks.push([p.i, p.indoor ? 'in' : 'out', bad.length + ' of ' + T.m, bad.filter((q, i) => !i || Math.hypot(q[0] - bad[i - 1][0], q[1] - bad[i - 1][1]) > 0.5 || q[2].split('@')[0] !== bad[i - 1][2].split('@')[0])]);
    }
    // a track must not go through a door leaf (doors open for the visitor only)
    out.doors = [];
    for (const T of seen) for (const d of D.SCHOOL.doors) if (!d.d.screen) for (let i = 1; i <= T.m; i++) {
      const s0 = (T.X[i - 1] - d.center.x) * d.nrm.x + (T.Z[i - 1] - d.center.z) * d.nrm.z, s1 = (T.X[i] - d.center.x) * d.nrm.x + (T.Z[i] - d.center.z) * d.nrm.z, al = (T.X[i] - d.center.x) * d.u.x + (T.Z[i] - d.center.z) * d.u.z;
      if (s0 * s1 <= 0 && Math.abs(al) < d.w / 2 + 0.25 && Math.abs(T.Y[i] - d.d.base) < 1.2) out.doors.push([+T.X[i].toFixed(1), +T.Z[i].toFixed(1), d.d.base]);
    }
    // seats: is there something to sit on under every sitter?
    out.offSeat = PEOPLE.filter((p) => p.kind === 'sit' && p.indoor).filter((p) => { const t = propTop(p.x, p.z, p.y + 0.25, p.y + 0.75), f = bakeFigure(p, 2); let lo = 9; for (let i = 0; i < f.n; i++) if (Math.hypot(f.pos[i * 3] - p.x, f.pos[i * 3 + 2] - p.z) < 0.13) lo = Math.min(lo, f.pos[i * 3 + 1]); return t === null || Math.abs(lo - t) > 0.07; }).map((p) => [(D.roomAt(p.x, p.z, p.y + 0.6) || {}).code, p.i, +p.x.toFixed(1), +p.z.toFixed(1)]);
    // time passes
    const M = PEOPLE.filter((p) => p.kind !== 'sit'), pairs = new Map(); let still = {}, t = 10;
    for (let f = 0; f < secs * 30; f++) {
      t += 1 / 30; D.updatePeople(1 / 30, t); if (f % 5) continue;
      for (let i = 0; i < M.length; i++) { const p = M[i]; if (!p.visible) continue; if (p.kind === 'path' && p.v < 0.1) still[p.i] = (still[p.i] || 0) + 1; for (let j = i + 1; j < M.length; j++) { const q = M[j]; if (!q.visible || Math.abs(p.y - q.y) > 1) continue; const dx = p.x - q.x, dz = p.z - q.z, d2 = dx * dx + dz * dz; if (d2 < 0.3) { const k = p.i + '-' + q.i, e = pairs.get(k); if (!e || d2 < e.d2) pairs.set(k, { d2, k: p.kind + '/' + q.kind, x: +p.x.toFixed(1), z: +p.z.toFixed(1), t: +(t - 10).toFixed(0) }); } } }
    }
    out.close = [...pairs.entries()].sort((a, b) => a[1].d2 - b[1].d2).slice(0, 25).map(([k, e]) => [k, e.k, +Math.sqrt(e.d2).toFixed(2), e.x, e.z, e.t + 's']); out.nClose = pairs.size;
    out.waited = Object.entries(still).filter(([, v]) => v > secs * 6 * 0.25).map(([k, v]) => [k, Math.round(v / 6) + ' s']);
    return out;
  }, secs);
  console.log(JSON.stringify(res.counts)); console.log('IN FURNITURE'); for (const l of res.inProps.slice(0, 40)) console.log(' ', l);
  console.log('IN WALLS', JSON.stringify(res.inWalls)); console.log('TRACKS'); for (const l of res.tracks) console.log(' ', JSON.stringify(l));
  console.log('THROUGH DOORS', JSON.stringify(res.doors)); console.log('NOT ON A SEAT', JSON.stringify(res.offSeat)); console.log('CLOSE PAIRS', res.nClose); for (const l of res.close) console.log(' ', JSON.stringify(l)); console.log('WAITED LONG', JSON.stringify(res.waited));
  await b.close();
})();

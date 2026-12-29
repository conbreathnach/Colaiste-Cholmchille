// QA: faces of different objects (props, signs, walls, floors) that lie in one plane, one over the other: they flicker. tools/partcheck.cjs does the same inside one object, tools/zfight.cjs for walls and floors only.
//   node tools/flicker.cjs <html> [out.json]     prints pairs by kind: count, area in cm2, where the largest is
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outJson = 'out/flicker.json'] = process.argv, THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : '' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate(() => {
    const T = __THREE, MAT = __dbg.MAT, PROP = __PROP;
    const T9 = [], SRC = [], COL = [], srcs = []; // nine numbers a triangle, its source, its colour (packed)
    const pack = (r, g, b) => (Math.round(Math.min(1, r) * 255) << 16) | (Math.round(Math.min(1, g) * 255) << 8) | Math.round(Math.min(1, b) * 255);
    const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const inside = (x, z) => x > -80 && x < 180 && z > -150 && z < 60;
    const add = (s, col) => { T9.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z); SRC.push(s); COL.push(col); };
    // walls, floors, grounds
    const nameOf = (m) => { for (const [k, q] of Object.entries(MAT)) if (q === m) return k; return m.name || m.type; };
    __scene.updateMatrixWorld(true);
    __scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.overlay || PROP.meshes.includes(o)) return;
      let build = false, before = false; for (let q = o; q; q = q.parent) { if (/^(New_Building|Existing_Buildings|School_New|School_Existing)/.test(q.name) || /^G_/.test(q.name)) build = true; if (q.name === 'Before_Works_Removed') before = true; }
      if (before) return;
      const g = o.geometry, pos = g.attributes.position; if (!pos) return;
      const idx = g.index, mats = Array.isArray(o.material) ? o.material : [o.material];
      const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: g.userData.ring || (idx ? idx.count : pos.count), materialIndex: 0 }];
      for (const gr of groups) {
        const m = mats[gr.materialIndex || 0]; if (!m || m.visible === false || m.polygonOffset || m.transparent) continue;
        const s = srcs.length; srcs.push({ n: 'wall:' + nameOf(m), k: 'arch' }); const cc = m.vertexColors ? g.attributes.color : null, base = m.color ? pack(m.color.r, m.color.g, m.color.b) : 0;
        for (let k = gr.start; k < gr.start + gr.count; k += 3) {
          const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld); if (!inside(a.x, a.z)) continue;
          b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
          add(s, cc ? pack(cc.getX(i0), cc.getY(i0), cc.getZ(i0)) : base);
        }
      }
    });
    const nArch = SRC.length;
    // the objects, each its own source
    const m4 = new T.Matrix4(), q = new T.Quaternion(), qt = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), t = new T.Color(), Y = new T.Vector3(0, 1, 0), X1 = new T.Vector3(0, 0, 1), X2 = new T.Vector3(-1, 0, 0);
    for (const it of PROP.items) {
      const d = PROP.defs[it.name]; if (!d || !inside(it.x, it.z)) continue;
      const g = d.geo, P = g.attributes.position, C = g.attributes.color, I = g.index, s = srcs.length; srcs.push({ n: it.name + (/^unit/.test(it.name) ? ':' + it.tint : ''), k: 'prop', at: [it.x, it.y, it.z] });
      q.setFromAxisAngle(Y, it.rot); if (it.tilt) q.multiply(qt.setFromAxisAngle(X1, it.tilt)); if (it.lean) q.multiply(qt.setFromAxisAngle(X2, it.lean));
      m4.compose(p.set(it.x, it.y, it.z), q, Array.isArray(it.s) ? sc.set(...it.s) : sc.set(it.s, it.s, it.s)); t.set(it.tint === null || it.tint === undefined ? 0xffffff : it.tint);
      for (let k = 0; k < I.count; k += 3) {
        const i0 = I.getX(k); a.fromBufferAttribute(P, i0).applyMatrix4(m4); b.fromBufferAttribute(P, I.getX(k + 1)).applyMatrix4(m4); c.fromBufferAttribute(P, I.getX(k + 2)).applyMatrix4(m4);
        add(s, pack(C.getX(i0) * t.r, C.getY(i0) * t.g, C.getZ(i0) * t.b));
      }
    }
    // signs and posters: against each other only (they are drawn with an offset over what they hang on)
    const nProp = SRC.length;
    for (const o of PROP.meshes) {
      if (!/Signs_/.test(o.name)) continue; const P = o.geometry.attributes.position;
      for (let i = 0; i + 3 < P.count; i += 4) {
        const s = srcs.length; srcs.push({ n: 'sign', k: 'sign' }); const v = [0, 1, 2, 3].map((k) => new T.Vector3().fromBufferAttribute(P, i + k)); if (!inside(v[0].x, v[0].z)) continue;
        for (const [u, w, z] of [[0, 1, 2], [0, 2, 3]]) { a.copy(v[u]); b.copy(v[w]); c.copy(v[z]); add(s, s & 0xffffff); }
      }
    }
    const N = SRC.length, nx = new Float32Array(N), ny = new Float32Array(N), nz = new Float32Array(N), D = new Float64Array(N), planes = new Map();
    for (let i = 0; i < N; i++) {
      const k = i * 9, ux = T9[k + 3] - T9[k], uy = T9[k + 4] - T9[k + 1], uz = T9[k + 5] - T9[k + 2], vx = T9[k + 6] - T9[k], vy = T9[k + 7] - T9[k + 1], vz = T9[k + 8] - T9[k + 2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const L = Math.hypot(x, y, z); if (L < 4e-5) continue; x /= L; y /= L; z /= L; // smaller than 0.2 cm2: too small to see flicker
      nx[i] = x; ny[i] = y; nz[i] = z; D[i] = x * T9[k] + y * T9[k + 1] + z * T9[k + 2];
      const key = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`; let G = planes.get(key); if (!G) planes.set(key, (G = [])); G.push(i);
    }
    const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; s += x0 * y1 - x1 * y0; } return s / 2; };
    const clip = (S0, C0) => { let out = S0; const w = area(C0) > 0 ? 1 : -1; for (let i = 0; i < C0.length && out.length; i++) { const [ax, ay] = C0[i], [bx, by] = C0[(i + 1) % C0.length], f = (q) => w * ((bx - ax) * (q[1] - ay) - (by - ay) * (q[0] - ax)); const inp = out; out = []; for (let j = 0; j < inp.length; j++) { const P = inp[j], Q = inp[(j + 1) % inp.length], fp = f(P), fq = f(Q); if (fp > 1e-9) out.push(P); if ((fp > 1e-9) !== (fq > 1e-9)) { const r = fp / (fp - fq); out.push([P[0] + r * (Q[0] - P[0]), P[1] + r * (Q[1] - P[1])]); } } } return out; };
    const far = (u, v) => Math.abs((u >> 16) - (v >> 16)) + Math.abs(((u >> 8) & 255) - ((v >> 8) & 255)) + Math.abs((u & 255) - (v & 255)) > 12;
    const hits = new Map();
    for (const list of planes.values()) {
      if (list.length < 2) continue; list.sort((i, j) => D[i] - D[j]);
      // runs of triangles whose planes are less than 0.7 mm apart
      for (let r0 = 0; r0 < list.length;) {
        let r1 = r0 + 1; while (r1 < list.length && D[list[r1]] - D[list[r1 - 1]] < 0.0007) r1++;
        if (r1 - r0 > 1) {
          const run = list.slice(r0, r1), i0 = run[0], ax = Math.abs(nx[i0]) > 0.6 ? 0 : Math.abs(ny[i0]) > 0.6 ? 1 : 2, uu = ax === 0 ? 1 : 0, vv = ax === 2 ? 1 : 2, C = 0.5, grid = new Map();
          const P2 = run.map((i) => [0, 3, 6].map((o) => [T9[i * 9 + o + uu], T9[i * 9 + o + vv]]));
          run.forEach((i, li) => { const P = P2[li], gx0 = Math.floor(Math.min(P[0][0], P[1][0], P[2][0]) / C), gx1 = Math.floor(Math.max(P[0][0], P[1][0], P[2][0]) / C), gy0 = Math.floor(Math.min(P[0][1], P[1][1], P[2][1]) / C), gy1 = Math.floor(Math.max(P[0][1], P[1][1], P[2][1]) / C); for (let gx = gx0; gx <= gx1; gx++) for (let gy = gy0; gy <= gy1; gy++) { const kk = gx * 100003 + gy; const G = grid.get(kk); if (G) G.push(li); else grid.set(kk, [li]); } });
          const seen = new Set();
          for (const cell of grid.values()) for (let x = 0; x < cell.length; x++) for (let y = x + 1; y < cell.length; y++) {
            const la = cell[x], lb = cell[y], i = run[la], j = run[lb]; if (SRC[i] === SRC[j]) continue;
            const ka = srcs[SRC[i]].k, kb = srcs[SRC[j]].k; if ((ka === 'arch' && kb === 'arch') || (ka === 'sign') !== (kb === 'sign')) continue;
            if (Math.abs(D[i] - D[j]) > 0.0007 || !far(COL[i], COL[j])) continue;
            const pk = Math.min(la, lb) * 2e6 + Math.max(la, lb); if (seen.has(pk)) continue; seen.add(pk);
            const poly = clip(P2[la], P2[lb]); if (poly.length < 3) continue; const ov = Math.abs(area(poly)); if (ov < 0.0002) continue;
            // D is measured from the middle of the world: planes that lean a little differently can share it and still lie centimetres apart here
            const cen = [0, 1].map((k) => poly.reduce((q, r) => q + r[k], 0) / poly.length), off = (t) => { const m = [nx[t], ny[t], nz[t]]; return (D[t] - m[uu] * cen[0] - m[vv] * cen[1]) / m[ax]; }; if (Math.abs(off(i) - off(j)) > 0.0015) continue;
            const n = [nx[i], ny[i], nz[i]], id = (SRC[i] < SRC[j] ? SRC[i] + '|' + SRC[j] : SRC[j] + '|' + SRC[i]) + '|' + n.map((q) => q.toFixed(1)); let h = hits.get(id);
            const cu = poly.reduce((s, q) => s + q[0], 0) / poly.length, cv = poly.reduce((s, q) => s + q[1], 0) / poly.length, spot = (u, v) => { const m = [0, 0, 0]; m[uu] = u; m[vv] = v; m[ax] = (D[i] - n[uu] * u - n[vv] * v) / n[ax]; return m.map((q) => +q.toFixed(4)); };
            if (!h) hits.set(id, (h = { a: srcs[SRC[i]].n, b: srcs[SRC[j]].n, cm2: 0, n: n.map((q) => +q.toFixed(2)), pts: [] }));
            h.cm2 += ov * 1e4; if (h.pts.length < 16) { h.pts.push(spot(cu, cv)); for (const q of poly) if (h.pts.length < 16) h.pts.push(spot(cu + (q[0] - cu) * 0.85, cv + (q[1] - cv) * 0.85)); }
          }
        }
        r0 = r1;
      }
    }
    // is the place to be seen at all? a second face within 4 cm in front of it hides it
    const H = [...hits.values()], cellOf = (x, y, z) => Math.floor(x / 0.5) * 73856093 ^ Math.floor(y / 0.5) * 19349663 ^ Math.floor(z / 0.5) * 83492791, want = new Map();
    H.forEach((h) => h.pts.forEach((at) => { const q = cellOf(...at); if (!want.has(q)) want.set(q, []); }));
    for (let i = 0; i < N; i++) { const k = i * 9; const xs = [T9[k], T9[k + 3], T9[k + 6]], ys = [T9[k + 1], T9[k + 4], T9[k + 7]], zs = [T9[k + 2], T9[k + 5], T9[k + 8]]; const f = (v, g) => Math.floor(g(...v) / 0.5); const X0 = f(xs, Math.min), X1b = f(xs, Math.max), Y0 = f(ys, Math.min), Y1 = f(ys, Math.max), Z0 = f(zs, Math.min), Z1 = f(zs, Math.max); if ((X1b - X0 + 1) * (Y1 - Y0 + 1) * (Z1 - Z0 + 1) > 4000) continue; for (let x = X0; x <= X1b; x++) for (let y = Y0; y <= Y1; y++) for (let z = Z0; z <= Z1; z++) { const L = want.get(x * 73856093 ^ y * 19349663 ^ z * 83492791); if (L) L.push(i); } }
    // something in front of it, or it stands on a floor or against a wall there
    const hidden = (at, n) => { const [ox, oy, oz] = at, [dx, dy, dz] = n, L = want.get(cellOf(ox, oy, oz)) || []; for (const i of L) { const k = i * 9, e1x = T9[k + 3] - T9[k], e1y = T9[k + 4] - T9[k + 1], e1z = T9[k + 5] - T9[k + 2], e2x = T9[k + 6] - T9[k], e2y = T9[k + 7] - T9[k + 1], e2z = T9[k + 8] - T9[k + 2], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const sx = ox - T9[k], sy = oy - T9[k + 1], sz = oz - T9[k + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (dx * qx + dy * qy + dz * qz) / det; if (v < 0 || u + v > 1) continue; const tt = (e2x * qx + e2y * qy + e2z * qz) / det; if ((tt > 0.0012 || (tt > -0.003 && nx[i] * dx + ny[i] * dy + nz[i] * dz < -0.9)) && tt < 0.04) return true; } return false; };
    const out = H.map((h) => { const at = h.pts.find((q) => !hidden(q, h.n)); return at && { a: h.a, b: h.b, cm2: +h.cm2.toFixed(1), n: h.n, at }; }).filter(Boolean);
    return { tris: N, arch: nArch, props: nProp - nArch, all: H.length, hits: out };
  });
  fs.writeFileSync(outJson, JSON.stringify(res));
  const by = {}; for (const h of res.hits) { const k = [h.a, h.b].sort().join(' <> '), g = (by[k] = by[k] || { n: 0, cm2: 0, ex: h }); g.n++; g.cm2 += h.cm2; if (h.cm2 > g.ex.cm2) g.ex = h; }
  console.log('triangles', res.tris, 'pairs', res.all, 'seen', res.hits.length, 'cm2', Math.round(res.hits.reduce((s, h) => s + h.cm2, 0)));
  for (const [k, g] of Object.entries(by).sort((p, q) => q[1].cm2 - p[1].cm2).slice(0, 90)) console.log(g.n, Math.round(g.cm2), k, JSON.stringify(g.ex.at), JSON.stringify(g.ex.n));
  await browser.close();
})();

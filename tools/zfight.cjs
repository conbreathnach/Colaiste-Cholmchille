// Find coplanar overlapping triangles (z-fighting) in the static building meshes. node zfight.cjs <html> [out.json] [all]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outJson = 'out/zfight.json', mode = 'arch'] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate((mode) => {
    const T = __THREE, MAT = __dbg.MAT;
    const matName = (m) => { for (const [k, q] of Object.entries(MAT)) if (q === m) return k; return m.name || m.type; };
    const tris = []; // [ax,ay,az,bx,by,bz,cx,cy,cz, src, nx,ny,nz, double]
    const srcs = [];
    const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), n = new T.Vector3();
    __scene.updateMatrixWorld(true);
    __scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.overlay) return;
      let p = o, inBuild = false, inProps = false;
      while (p) { if (/^(New_Building|Existing_Buildings|School_New|School_Existing)/.test(p.name) || p.name === 'G_newBuild' || p.name === 'G_existing') inBuild = true; if (/Fittings|Props|Signs/i.test(p.name)) inProps = true; p = p.parent; }
      const nm = o.name || (o.parent && o.parent.name) || '';
      // the view 'before the works' hides the new building and its site works, so those pairs are never on the screen together
      let only = ''; for (let q = o; q; q = q.parent) { if (q.name === 'Before_Works_Removed') only = 'before'; if (q.name === 'New_Site_Works' || q.name === 'New_Build') only = 'after'; }
      if (mode === 'arch' && inProps) return;
      const g = o.geometry; const pos = g.attributes.position; if (!pos) return;
      const idx = g.index; const mats = Array.isArray(o.material) ? o.material : [o.material];
      const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: g.userData.ring || (idx ? idx.count : pos.count), materialIndex: 0 }];     // a ring (88-ring.js) holds its triangles twice
      for (const gr of groups) {
        const m = mats[gr.materialIndex || 0]; if (!m || m.visible === false) continue;
        const s = srcs.length; srcs.push({ mesh: nm, only, mat: matName(m), dbl: m.side === T.DoubleSide, transp: !!m.transparent, poff: !!m.polygonOffset });
        const col = m === MAT.plain ? g.attributes.color : null, byCol = new Map();     // plain colours share one mesh: tell them apart by their colour
        const srcOf = (i) => { if (!col) return s; const c = [col.getX(i), col.getY(i), col.getZ(i)].map((v) => v.toFixed(3)).join(); if (!byCol.has(c)) { byCol.set(c, srcs.length); srcs.push({ ...srcs[s], mat: 'plain ' + c }); } return byCol.get(c); };
        for (let k = gr.start; k < gr.start + gr.count; k += 3) {
          const i0 = idx ? idx.getX(k) : k, i1 = idx ? idx.getX(k + 1) : k + 1, i2 = idx ? idx.getX(k + 2) : k + 2;
          va.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld); vb.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld); vc.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
          if (Math.max(va.x, vb.x, vc.x) < -80 || Math.min(va.x, vb.x, vc.x) > 180 || Math.max(va.z, vb.z, vc.z) < -150 || Math.min(va.z, vb.z, vc.z) > 60) continue; // the school and its grounds only
          e1.subVectors(vb, va); e2.subVectors(vc, va); n.crossVectors(e1, e2); const L = n.length(); if (L < 1e-6) continue; n.divideScalar(L);
          tris.push([va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z, srcOf(i0), n.x, n.y, n.z, L / 2]);
        }
      }
    });
    // group by plane (unsigned normal)
    const planes = new Map();
    const key = (nx, ny, nz, d) => `${Math.round(nx * 50)},${Math.round(ny * 50)},${Math.round(nz * 50)},${Math.round(d / 0.004)}`;
    tris.forEach((t, i) => {
      let [nx, ny, nz] = [t[10], t[11], t[12]];
      const flip = (Math.abs(nx) > 1e-3 ? nx : Math.abs(ny) > 1e-3 ? ny : nz) < 0; if (flip) { nx = -nx; ny = -ny; nz = -nz; }
      const d = nx * t[0] + ny * t[1] + nz * t[2];
      const k = key(nx, ny, nz, d); if (!planes.has(k)) planes.set(k, []); planes.get(k).push(i);
    });
    // 2D overlap via polygon clipping
    const proj = (t, ax) => ax === 0 ? [[t[1], t[2]], [t[4], t[5]], [t[7], t[8]]] : ax === 1 ? [[t[0], t[2]], [t[3], t[5]], [t[6], t[8]]] : [[t[0], t[1]], [t[3], t[4]], [t[6], t[7]]];
    const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length]; a += x0 * y1 - x1 * y0; } return a / 2; };
    const clip = (subj, clipP) => {
      let out = subj; const ccw = area(clipP) > 0 ? 1 : -1;
      for (let i = 0; i < clipP.length && out.length; i++) {
        const [ax, ay] = clipP[i], [bx, by] = clipP[(i + 1) % clipP.length];
        const inside = (p) => ccw * ((bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax)) > 1e-9;
        const inp = out; out = [];
        for (let j = 0; j < inp.length; j++) {
          const P = inp[j], Q = inp[(j + 1) % inp.length], pi = inside(P), qi = inside(Q);
          if (pi) out.push(P);
          if (pi !== qi) { const dx = Q[0] - P[0], dy = Q[1] - P[1]; const den = (bx - ax) * dy - (by - ay) * dx; if (Math.abs(den) > 1e-12) { const t = ((bx - ax) * (ay - P[1]) - (by - ay) * (ax - P[0])) / den; out.push([P[0] + t * dx, P[1] + t * dy]); } }
        }
      }
      return out;
    };
    const hits = [];
    for (const [k, list] of planes) {
      if (list.length < 2) continue;
      const srcSet = new Set(list.map((i) => tris[i][9])); if (srcSet.size < 2) continue;
      const [qx, qy, qz] = k.split(',').map(Number); const ax = Math.abs(qx) >= Math.abs(qy) && Math.abs(qx) >= Math.abs(qz) ? 0 : Math.abs(qy) >= Math.abs(qz) ? 1 : 2;
      // spatial hash in 2D
      const C = 1.0, grid = new Map();
      const P2 = list.map((i) => proj(tris[i], ax));
      list.forEach((i, li) => { const P = P2[li]; const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
        for (let gx = Math.floor(Math.min(...xs) / C); gx <= Math.floor(Math.max(...xs) / C); gx++) for (let gy = Math.floor(Math.min(...ys) / C); gy <= Math.floor(Math.max(...ys) / C); gy++) { const kk = gx * 100003 + gy; if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(li); } });
      const seen = new Set();
      for (const cell of grid.values()) {
        for (let a = 0; a < cell.length; a++) for (let b = a + 1; b < cell.length; b++) {
          const la = cell[a], lb = cell[b]; const ta = tris[list[la]], tb = tris[list[lb]];
          if (ta[9] === tb[9]) continue;
          const sa = srcs[ta[9]], sb = srcs[tb[9]]; if (sa.only && sb.only && sa.only !== sb.only) continue;
          if (sa.mat === sb.mat && !sa.dbl) continue; // same material, same colour: invisible
          const pk = la < lb ? la * 1e7 + lb : lb * 1e7 + la; if (seen.has(pk)) continue; seen.add(pk);
          const dot = ta[10] * tb[10] + ta[11] * tb[11] + ta[12] * tb[12];
          if (dot < -0.9 && !sa.dbl && !sb.dbl) continue; // opposite faces, single sided: one is culled
          if (Math.abs(dot) < 0.9) continue;
          const poly = clip(P2[la], P2[lb]);
          const ov = Math.abs(area(poly));
          if (ov < 0.0004) continue;
          // centre of the overlap itself, back in 3D (the dropped axis from the plane of triangle a)
          const u = poly.reduce((s, p) => s + p[0], 0) / poly.length, v = poly.reduce((s, p) => s + p[1], 0) / poly.length;
          const n = [ta[10], ta[11], ta[12]], d0 = n[0] * ta[0] + n[1] * ta[1] + n[2] * ta[2];
          const o = [0, 1, 2].filter((q) => q !== ax), c = [0, 0, 0]; c[o[0]] = u; c[o[1]] = v;
          c[ax] = (d0 - n[o[0]] * u - n[o[1]] * v) / n[ax];
          hits.push({ a: sa.mesh + '|' + sa.mat, b: sb.mesh + '|' + sb.mat, n: n.map((q) => +q.toFixed(2)), opp: dot < 0, ov: +ov.toFixed(4), at: c.map((v) => +v.toFixed(2)), poff: sa.poff || sb.poff, transp: sa.transp || sb.transp });
        }
      }
    }
    return { tris: tris.length, srcs: srcs.length, planes: planes.size, hits };
  }, mode);
  fs.writeFileSync(outJson, JSON.stringify(res));
  const by = {};
  for (const h of res.hits) { const k = [h.a, h.b].sort().join(' <> ') + (h.opp ? ' (opp)' : ''); by[k] = by[k] || { n: 0, area: 0, ex: h.at }; by[k].n++; by[k].area += h.ov; }
  console.log('tris', res.tris, 'srcs', res.srcs, 'planes', res.planes, 'hits', res.hits.length);
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1].area - a[1].area).slice(0, 60)) console.log(v.n, v.area.toFixed(2), k, JSON.stringify(v.ex));
  await browser.close();
})();

// node tools/floatcheck.cjs <html> [out.json]
// Finds things that float, hover, sink or hang on nothing, for every placed object and every static piece of the school:
//   loose    objects (or static pieces) with no chain of contact (3 cm) to the ground or the building
//   hover    objects of a kind that normally stands on something, but standing 1.5 cm or more above what is under them
//   sunk     the same kinds, buried 3 cm or more in a floor, path or lawn
//   offwall  objects of a kind that normally touches a wall, but 3 cm or more away from any wall or other object
//   trees    trees whose foot is more than 6 cm above or 25 cm below the drawn ground
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [,, html, outFile] = process.argv;
const THREE_DIR = path.join(__dirname, '../node_modules/three');
(async () => {
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 640, height: 400 } })).newPage();
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(html));
  await require('./lib.cjs').ready(page);
  const res = await page.evaluate(() => {
    const T = __THREE, model = __scene.children.find((c) => c.name === 'Colaiste_Cholmcille_Model');
    const propSet = new Set(__PROP.meshes), SKIP = new Set(['Before_Works_Removed', 'Trees', 'People_And_Vehicles']);
    const X0 = -70, X1 = 210, Z0 = -180, Z1 = 85, CS = 0.5, NX = Math.ceil((X1 - X0) / CS), NZ = Math.ceil((Z1 - Z0) / CS);
    let cap = 1 << 20, nT = 0, A = new Float32Array(cap * 9), OWN = new Int32Array(cap);
    const names = [], va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), m = new T.Matrix4(), mi = new T.Matrix4();
    const add = (own) => {
      if (Math.max(va.x, vb.x, vc.x) < X0 || Math.min(va.x, vb.x, vc.x) > X1 || Math.max(va.z, vb.z, vc.z) < Z0 || Math.min(va.z, vb.z, vc.z) > Z1) return;
      if (nT >= cap) { cap *= 2; const a = new Float32Array(cap * 9); a.set(A); A = a; const o = new Int32Array(cap); o.set(OWN); OWN = o; }
      A.set([va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z], nT * 9); OWN[nT++] = own;
    };
    const addGeo = (geo, mat, own) => {
      const P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count;
      for (let k = 0; k < n; k += 3) { va.fromBufferAttribute(P, I ? I.getX(k) : k).applyMatrix4(mat); vb.fromBufferAttribute(P, I ? I.getX(k + 1) : k + 1).applyMatrix4(mat); vc.fromBufferAttribute(P, I ? I.getX(k + 2) : k + 2).applyMatrix4(mat); add(own); }
    };
    model.updateMatrixWorld(true);
    for (const grp of model.children) if (!SKIP.has(grp.name)) grp.traverse((o) => {
      if (!o.isMesh || propSet.has(o) || /^Trees_/.test(o.name)) return;
      const own = -1 - names.length; names.push(o.name || (o.parent && o.parent.name) || '?');
      if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, mi); m.multiplyMatrices(o.matrixWorld, mi); addGeo(o.geometry, m, own); } else addGeo(o.geometry, o.matrixWorld, own);
    });
    const nStatic = nT, items = __PROP.items, ITEM = [], q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
    items.forEach((it, idx) => {
      const d = __PROP.defs[it.name]; if (!d) { ITEM.push(null); return; }
      q.setFromAxisAngle(UP, it.rot); if (it.tilt) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), it.tilt)); if (it.lean) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(-1, 0, 0), it.lean)); m.compose(p.set(it.x, it.y, it.z), q, Array.isArray(it.s) ? sc.set(...it.s) : sc.setScalar(it.s));
      const P = d.geo.attributes.position, W = new Float32Array(P.count * 3), b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (let k = 0; k < P.count; k++) { va.fromBufferAttribute(P, k).applyMatrix4(m); W.set([va.x, va.y, va.z], k * 3); b[0] = Math.min(b[0], va.x); b[1] = Math.max(b[1], va.x); b[2] = Math.min(b[2], va.y); b[3] = Math.max(b[3], va.y); b[4] = Math.min(b[4], va.z); b[5] = Math.max(b[5], va.z); }
      const cx = (b[0] + b[1]) / 2, cz = (b[4] + b[5]) / 2, low = new Map();
      for (let k = 0; k < P.count; k++) if (W[k * 3 + 1] < b[2] + 0.02) { const x = W[k * 3], z = W[k * 3 + 2], key = Math.round(x / 0.05) + ',' + Math.round(z / 0.05); if (!low.has(key)) { const dx = cx - x, dz = cz - z, l = Math.hypot(dx, dz) || 1, t = Math.min(0.015, l); low.set(key, [x + dx / l * t, z + dz / l * t]); } }
      let L = [...low.values()]; if (L.length > 16) { const st = L.length / 16; L = Array.from({ length: 16 }, (_, i) => L[Math.floor(i * st)]); }
      const t0 = nT; addGeo(d.geo, m, idx); ITEM.push({ b, low: L, t0, t1: nT });
    });
    // grid of triangles by (x, z) cell
    const cnt = new Int32Array(NX * NZ + 1), lim = (v, a, n) => Math.max(0, Math.min(n - 1, Math.floor((v - a) / CS)));
    const cells = (t, fn) => { const o = t * 9, i0 = lim(Math.min(A[o], A[o + 3], A[o + 6]), X0, NX), i1 = lim(Math.max(A[o], A[o + 3], A[o + 6]), X0, NX), j0 = lim(Math.min(A[o + 2], A[o + 5], A[o + 8]), Z0, NZ), j1 = lim(Math.max(A[o + 2], A[o + 5], A[o + 8]), Z0, NZ); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * NX + i); };
    for (let t = 0; t < nT; t++) cells(t, (c) => cnt[c + 1]++);
    for (let c = 0; c < NX * NZ; c++) cnt[c + 1] += cnt[c];
    const fill = cnt.slice(0, NX * NZ), LIST = new Int32Array(cnt[NX * NZ]); for (let t = 0; t < nT; t++) cells(t, (c) => { LIST[fill[c]++] = t; });
    const vhits = (x, z) => { // every triangle on the vertical line through (x, z): [y, triangle]
      if (x < X0 || x >= X1 || z < Z0 || z >= Z1) return []; const c = lim(z, Z0, NZ) * NX + lim(x, X0, NX), out = [];
      for (let k = cnt[c]; k < cnt[c + 1]; k++) { const t = LIST[k], o = t * 9, ax = A[o], az = A[o + 2], bx = A[o + 3], bz = A[o + 5], cx = A[o + 6], cz = A[o + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-9) continue;
        const l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l3 = 1 - l1 - l2; if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue; out.push([l1 * A[o + 1] + l2 * A[o + 4] + l3 * A[o + 7], t]); }
      return out;
    };
    const stamp = new Int32Array(nT); let mark = 0;
    const near = (b, e, fn) => { mark++; const i0 = lim(b[0] - e, X0, NX), i1 = lim(b[1] + e, X0, NX), j0 = lim(b[4] - e, Z0, NZ), j1 = lim(b[5] + e, Z0, NZ);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const c = j * NX + i; for (let k = cnt[c]; k < cnt[c + 1]; k++) { const t = LIST[k]; if (stamp[t] === mark) continue; stamp[t] = mark; const o = t * 9;
        if (Math.max(A[o], A[o + 3], A[o + 6]) < b[0] - e || Math.min(A[o], A[o + 3], A[o + 6]) > b[1] + e || Math.max(A[o + 1], A[o + 4], A[o + 7]) < b[2] - e || Math.min(A[o + 1], A[o + 4], A[o + 7]) > b[3] + e || Math.max(A[o + 2], A[o + 5], A[o + 8]) < b[4] - e || Math.min(A[o + 2], A[o + 5], A[o + 8]) > b[5] + e) continue; fn(t); } } };
    const tri = new T.Triangle(), P1 = new T.Vector3(), P2 = new T.Vector3();
    const setTri = (t) => { const o = t * 9; tri.a.set(A[o], A[o + 1], A[o + 2]); tri.b.set(A[o + 3], A[o + 4], A[o + 5]); tri.c.set(A[o + 6], A[o + 7], A[o + 8]); };
    const ptTri = (x, y, z, t) => { setTri(t); return tri.closestPointToPoint(P1.set(x, y, z), P2).distanceTo(P1); };
    // distance between two triangles, from corners and edge midpoints of each to the other (enough for flat pieces in contact)
    const triTri = (s, t, stop) => { let d = 1e9; for (const [u, v] of [[s, t], [t, s]]) { const o = u * 9; for (let k = 0; k < 3; k++) { const a = o + k * 3, b = o + ((k + 1) % 3) * 3; d = Math.min(d, ptTri(A[a], A[a + 1], A[a + 2], v), ptTri((A[a] + A[b]) / 2, (A[a + 1] + A[b + 1]) / 2, (A[a + 2] + A[b + 2]) / 2, v)); if (d <= stop) return d; } } return d; };
    const normY = (t) => { setTri(t); return Math.abs(tri.getNormal(P1).y); };
    // static pieces: triangles sharing corners
    const par = new Int32Array(nStatic).map((_, i) => i), find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }, vk = new Map();
    for (let t = 0; t < nStatic; t++) for (let k = 0; k < 9; k += 3) { const o = t * 9 + k, key = Math.round(A[o] * 500) + ',' + Math.round(A[o + 1] * 500) + ',' + Math.round(A[o + 2] * 500), u = vk.get(key); if (u === undefined) vk.set(key, t); else { const a = find(t), b = find(u); if (a !== b) par[a] = b; } }
    const PC = new Map(), piece = new Int32Array(nStatic), PL = [];
    for (let t = 0; t < nStatic; t++) { const r = find(t); let c = PC.get(r); if (!c) { c = { id: PL.length, b: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], tris: [], own: OWN[t] }; PC.set(r, c); PL.push(c); } piece[t] = c.id; c.tris.push(t); for (let k = 0; k < 9; k++) { const a = k % 3, v = A[t * 9 + k]; c.b[a * 2] = Math.min(c.b[a * 2], v); c.b[a * 2 + 1] = Math.max(c.b[a * 2 + 1], v); } }
    // contact graph: nodes = pieces, then items; grounded = pieces larger than 12 m (ground, slabs, walls), spread by contact
    const N = PL.length + items.length, node = (t) => (t < nStatic ? piece[t] : PL.length + OWN[t]), up = new Int32Array(N).map((_, i) => i), root = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }, join = (a, b) => { a = root(a); b = root(b); if (a !== b) up[a] = b; };
    const TOUCH = 0.03;
    const link = (id, b, tris) => { const cand = new Map(); near(b, TOUCH, (t) => { const n = node(t); if (n !== id && root(n) !== root(id)) { let l = cand.get(n); if (!l) cand.set(n, l = []); l.push(t); } });
      for (const [n, l] of cand) { if (root(n) === root(id)) continue; let hit = false; const own = tris.length > 400 ? tris.filter((_, i) => i % Math.ceil(tris.length / 400) === 0) : tris; for (const s of own) { for (const t of l) if (triTri(s, t, TOUCH) <= TOUCH) { hit = true; break; } if (hit) break; } if (hit) join(id, n); } };
    let ground = -1; PL.forEach((c) => { if (Math.max(c.b[1] - c.b[0], c.b[5] - c.b[4]) > 12) { if (ground < 0) ground = c.id; else join(c.id, ground); } });
    PL.forEach((c) => { if (Math.max(c.b[1] - c.b[0], c.b[5] - c.b[4]) <= 12) link(c.id, c.b, c.tris); });
    items.forEach((it, i) => { const I = ITEM[i]; if (I) link(PL.length + i, I.b, Array.from({ length: I.t1 - I.t0 }, (_, k) => I.t0 + k)); });
    const R = (v) => +v.toFixed(2), room = (x, y, z) => { try { const r = __dbg.roomAt(x, z, y); return r ? r.code || r.name : ''; } catch (e) { return ''; } };
    const loose = []; for (const c of PL) if (root(c.id) !== root(ground)) loose.push(['static ' + names[-1 - c.own], ...c.b.map(R), c.tris.length]);
    items.forEach((it, i) => { if (ITEM[i] && root(PL.length + i) !== root(ground)) loose.push([it.name, R(it.x), R(it.y), R(it.z), room(it.x, it.y + 0.5, it.z)]); });
    // gap under each object, and how far it is from anything beside it
    const G = items.map((it, i) => { const I = ITEM[i]; if (!I) return null; const y0 = I.b[2]; let gap = 1e9, sunk = 0, ns = 0;
      for (const [x, z] of I.low) { let sup = -1e9, top = -1e9; for (const [y, t] of vhits(x, z)) { if (OWN[t] === i && t >= nStatic) continue; if (y <= y0 + 0.012 && y > sup) sup = y; if (t < nStatic && y > y0 + 0.03 && y < y0 + 0.6 && y < I.b[3] && y > top && normY(t) > 0.7) top = y; } gap = Math.min(gap, y0 - sup); if (top > -1e9) { ns++; sunk = Math.max(sunk, top - y0); } }
      return { gap, sunk: ns === I.low.length && ns ? sunk : 0 }; });
    const byName = new Map(); items.forEach((it, i) => { if (G[i]) { if (!byName.has(it.name)) byName.set(it.name, []); byName.get(it.name).push(i); } });
    const hover = [], sunk = [], offwall = [], med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
    for (const [name, L] of byName) {
      if (/^unit/.test(name)) continue; // building blocks of other objects: covered by the contact test
      const stands = !/^blind/.test(name) && med(L.map((i) => G[i].gap)) < 0.012; // blinds hang from the window heads, whatever frame happens to be just below them
      if (stands) for (const i of L) { const it = items[i], g = G[i]; if (g.gap > 0.015) hover.push([name, R(it.x), R(it.y), R(it.z), 'gap ' + R(Math.min(g.gap, 99)), room(it.x, it.y + 0.5, it.z)]); if (g.sunk > 0.03) sunk.push([name, R(it.x), R(it.y), R(it.z), 'by ' + R(g.sunk), room(it.x, it.y + 0.5, it.z)]); }
      else { const W = L.map((i) => { const I = ITEM[i]; let d = 1; near(I.b, 0.4, (t) => { if (OWN[t] === i && t >= nStatic) return; for (let s = I.t0; s < I.t1 && d > 0.005; s += Math.max(1, ((I.t1 - I.t0) / 40) | 0)) d = Math.min(d, triTri(s, t, 0.005)); }); return d; }); if (med(W.slice()) < 0.02) L.forEach((i, k) => { if (W[k] > 0.03) { const it = items[i]; offwall.push([name, R(it.x), R(it.y), R(it.z), 'off ' + R(W[k]), room(it.x, it.y, it.z)]); } }); }
    }
    const trees = []; const gy = __dbg.terrainY || __dbg.groundHeight;
    // the finished surface at the foot of a tree of the grounds: lawns and beds lie on the terrain, some of them raised
    const lies = (t) => { let y = null; for (const [h, k] of vhits(t.x, t.z)) if (k < nStatic && h < t.y + 0.3 && (y === null || h > y) && normY(k) > 0.5) y = h; return y === null ? gy(t.x, t.z) : y; };
    for (const [k, L] of [['site', __dbg.TREE_SITE], ['context', __dbg.TREE_CTX]]) for (const t of L || []) { const d = t.y - (k === 'site' ? lies(t) : gy(t.x, t.z)); if (d > 0.06 || d < -0.25) trees.push([k + ' ' + t.type, R(t.x), R(t.y), R(t.z), 'off ' + R(d)]); }
    return { triangles: nT, objects: items.length, staticPieces: PL.length, loose, hover, sunk, offwall, trees };
  });
  console.log(`checked ${res.objects} objects and ${res.staticPieces} static pieces (${res.triangles} triangles)`);
  for (const k of ['loose', 'hover', 'sunk', 'offwall', 'trees']) { console.log(`${k}: ${res[k].length}`); for (const r of res[k].slice(0, 60)) console.log('   ' + r.join('  ')); if (res[k].length > 60) console.log(`   ... ${res[k].length - 60} more in the JSON`); }
  if (outFile) fs.writeFileSync(outFile, JSON.stringify(res));
  await browser.close();
})();

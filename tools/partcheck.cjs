// QA: faults INSIDE the small objects (prefabs), whoever defined them.
//   node tools/partcheck.cjs <html | dump.json> [names,comma,separated]
//   loose    a part that no other part carries: more than 4 mm from everything that stands on the floor, hangs on the wall (x = 0) or on the ceiling
//   clash    two faces of different colours in one plane, one over the other: they flicker
//   low      something reaches more than 3 mm under the floor (y = 0) of an object that stands on it
// The page is opened once to read the shapes; the rest runs here. A dump (tools/partcheck.cjs <html> --dump file.json) can be checked again without a browser.
const fs = require('fs'), path = require('path');
const [,, src, a3, a4] = process.argv;
const GAP = 0.004, PLANE = 0.0003, AREA = 4e-5;
const BACK = new Set(['showerKit', 'levelShower', 'changingBench']); // stand with their own back edge on the wall
const WITH = { bubbleBase: 'bubbleTube', serverLeds: 'serverRack' };  // looked at together with the piece they belong to
async function load() {
  if (src.endsWith('.json')) return JSON.parse(fs.readFileSync(src, 'utf8'));
  const { chromium } = require('playwright'), THREE_DIR = path.join(__dirname, '../node_modules/three');
  const browser = await require('./lib.cjs').launch(chromium, { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', (route) => { const f = path.join(THREE_DIR, route.request().url().split('three@0.170.0/')[1]); route.fulfill({ status: fs.existsSync(f) ? 200 : 404, contentType: 'application/javascript', body: fs.existsSync(f) ? fs.readFileSync(f) : 'nf' }); });
  await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.goto('file://' + path.resolve(src));
  await require('./lib.cjs').ready(page);
  const D = await page.evaluate(() => {
    const o = {}, use = {}, r = (a) => Array.from(a, (v) => Math.round(v * 1e5) / 1e5);
    for (const it of __PROP.items) use[it.name] = (use[it.name] || 0) + 1;
    for (const k in __PROP.defs) { const d = __PROP.defs[k], g = d.geo; o[k] = { kind: d.kind, n: use[k] || 0, p: r(g.attributes.position.array), c: r(g.attributes.color.array), i: Array.from(g.index.array) }; }
    return o;
  });
  await browser.close();
  return D;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = (a) => Math.hypot(...a);
const lerp = (a, d, t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t], cl = (v) => Math.max(0, Math.min(1, v));
function segSeg(p1, q1, p2, q2) {
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a < 1e-14 && e < 1e-14) return len(r);
  if (a < 1e-14) t = cl(f / e); else {
    const c = dot(d1, r);
    if (e < 1e-14) s = cl(-c / a); else { const b = dot(d1, d2), den = a * e - b * b; s = den > 1e-14 ? cl((b * f - c * e) / den) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = cl(-c / a); } else if (t > 1) { t = 1; s = cl((b - c) / a); } }
  }
  return len(sub(lerp(p1, d1, s), lerp(p2, d2, t)));
}
function ptTri(p, T) { // distance if the foot of the perpendicular lies in the triangle, else infinity (the edges cover the rest)
  const [a, b, c] = T, n = cross(sub(b, a), sub(c, a)), L = len(n); if (L < 1e-12) return Infinity;
  for (const [u, v] of [[a, b], [b, c], [c, a]]) if (dot(cross(sub(v, u), sub(p, u)), n) < 0) return Infinity;
  return Math.abs(dot(sub(p, a), n)) / L;
}
function pierces(p, q, T) {
  const [a, b, c] = T, n = cross(sub(b, a), sub(c, a)), s = dot(sub(p, a), n), t = dot(sub(q, a), n);
  if (s * t > 0 || Math.abs(s - t) < 1e-16) return false;
  return ptTri(lerp(p, sub(q, p), s / (s - t)), T) < 1e-6;
}
function near(A, B) {
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (segSeg(A[i], A[(i + 1) % 3], B[j], B[(j + 1) % 3]) < GAP) return true;
  for (let i = 0; i < 3; i++) if (ptTri(A[i], B) < GAP || ptTri(B[i], A) < GAP || pierces(A[i], A[(i + 1) % 3], B) || pierces(B[i], B[(i + 1) % 3], A)) return true;
  return false;
}
const box = (Ts) => { const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (const T of Ts) for (const p of T) for (let k = 0; k < 3; k++) { b[k * 2] = Math.min(b[k * 2], p[k]); b[k * 2 + 1] = Math.max(b[k * 2 + 1], p[k]); } return b; };
const apart = (a, b, m) => a[0] > b[1] + m || b[0] > a[1] + m || a[2] > b[3] + m || b[2] > a[3] + m || a[4] > b[5] + m || b[4] > a[5] + m;
function insideOf(p, Ts) { let n = 0; const q = [p[0] + 31.7, p[1] + 17.3, p[2] + 11.9]; for (const T of Ts) if (pierces(p, q, T)) n++; return n % 2 === 1; }
function overlap2D(A, B, n) { // area common to two triangles of one plane
  const u = Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0]), L = len(u), U = u.map((v) => v / L), V = cross(n, U), f = (p) => [dot(p, U), dot(p, V)];
  let P = A.map(f); const Q = B.map(f), ccw = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (ccw(...Q) < 0) Q.reverse();
  for (let i = 0; i < 3 && P.length; i++) {
    const a = Q[i], b = Q[(i + 1) % 3], out = [];
    P.forEach((p, k) => { const r = P[(k + 1) % P.length], s = ccw(a, b, p), t = ccw(a, b, r); if (s >= 0) out.push(p); if (s * t < 0) { const w = s / (s - t); out.push([p[0] + (r[0] - p[0]) * w, p[1] + (r[1] - p[1]) * w]); } });
    P = out;
  }
  let S = 0; P.forEach((p, k) => { const r = P[(k + 1) % P.length]; S += p[0] * r[1] - p[1] * r[0]; });
  return Math.abs(S) / 2;
}
function check(name, d) {
  const P = [], T = [], C = [];
  for (let k = 0; k < d.p.length; k += 3) P.push([d.p[k], d.p[k + 1], d.p[k + 2]]);
  const weld = new Map(), id = P.map((p) => { const k = p.map((v) => Math.round(v * 5000)).join(); if (!weld.has(k)) weld.set(k, weld.size); return weld.get(k); });
  const up = Array.from({ length: weld.size }, (_, i) => i), root = (U, i) => { while (U[i] !== i) i = U[i] = U[U[i]]; return i; };
  for (let k = 0; k < d.i.length; k += 3) { const [a, b, c] = [d.i[k], d.i[k + 1], d.i[k + 2]]; up[root(up, id[a])] = root(up, id[b]); up[root(up, id[b])] = root(up, id[c]); T.push([P[a], P[b], P[c]]); C.push([a, [d.c[a * 3], d.c[a * 3 + 1], d.c[a * 3 + 2]]]); }
  const parts = new Map(); T.forEach((t, k) => { const r = root(up, id[C[k][0]]); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(t); });
  const L = [...parts.values()], B = L.map(box), g = L.map((_, i) => i), all = box(T);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    if (root(g, i) === root(g, j) || apart(B[i], B[j], GAP)) continue;
    let hit = false;
    for (const t of L[i]) { const bt = box([t]); if (apart(bt, B[j], GAP)) continue; for (const s of L[j]) if (!apart(bt, box([s]), GAP) && near(t, s)) { hit = true; break; } if (hit) break; }
    if (hit || insideOf(L[i][0][0], L[j]) || insideOf(L[j][0][0], L[i])) g[root(g, i)] = root(g, j);
  }
  const groups = new Map(); L.forEach((t, i) => { const r = root(g, i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(...t); });
  const hangs = all[3] < 0.02 && all[2] < -0.005, sits = all[2] > 0.5, bad = []; // hangs on a ceiling; sits in a worktop
  const held = [...groups.values()].map(box).filter((b) => !(b[2] < 0.012 && all[2] > -0.05) && !(b[0] < 0.006 && b[0] > -0.03 && all[0] > -0.06) && !(hangs && b[3] > -0.006) && !(sits && b[2] < all[2] + 0.045) && !(BACK.has(name) && b[0] < all[0] + 0.022));
  if (groups.size > 1) for (const b of held) bad.push('loose ' + b.map((v) => v.toFixed(3)).join(' '));
  if (!hangs && all[2] < -0.003 && all[2] > -0.05 && all[0] < -0.05) bad.push('low ' + all[2].toFixed(3));
  const N = T.map((t) => { const n = cross(sub(t[1], t[0]), sub(t[2], t[0])), l = len(n); return l < 1e-10 ? null : n.map((v) => v / l); });
  const seen = {};
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
    if (!N[i] || !N[j] || dot(N[i], N[j]) < 0.9999 || Math.abs(dot(sub(T[j][0], T[i][0]), N[i])) > PLANE) continue;
    const a = C[i][1], b = C[j][1]; if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) < 0.02) continue;
    if (N[i][1] < -0.9 && T[i][0][1] < all[2] + 0.002) continue; // the underside on the floor
    if (N[i][0] < -0.9 && T[i][0][0] < all[0] + 0.002 && all[0] > -0.001) continue; // the back on the wall
    const s = overlap2D(T[i], T[j], N[i]); if (s < AREA) continue;
    let hid = 0; for (let m = 0; m < T.length; m++) if (N[m] && dot(N[i], N[m]) < -0.9999 && Math.abs(dot(sub(T[m][0], T[i][0]), N[i])) < PLANE) hid += Math.min(overlap2D(T[i], T[m], N[i]), overlap2D(T[j], T[m], N[i]));
    if (hid > s * 0.9) continue; // pressed against another face: nobody sees it
    const k = N[i].map((v) => v.toFixed(1)).join(' ') + ' at ' + T[i][0].map((v) => v.toFixed(3)).join(' '); seen[k] = (seen[k] || 0) + s;
  }
  for (const k in seen) bad.push(`clash ${(seen[k] * 1e4).toFixed(1)} cm2 facing ${k}`);
  return bad;
}
(async () => {
  const D = await load();
  if (a3 === '--dump') { fs.writeFileSync(a4, JSON.stringify(D)); console.log('written', a4, Object.keys(D).length); return; }
  for (const k in WITH) if (D[k] && D[WITH[k]]) { const a = D[k], b = D[WITH[k]], n = a.p.length / 3; D[k] = { ...a, p: [...a.p, ...b.p], c: [...a.c, ...b.c], i: [...a.i, ...b.i.map((v) => v + n)] }; }
  const want = a3 ? a3.split(',') : Object.keys(D); let n = 0;
  for (const k of want) { if (!D[k]) { console.log('no prefab', k); continue; } const bad = check(k, D[k]); if (bad.length) { n++; console.log(`${k} (x${D[k].n}): ${bad.slice(0, 6).join('; ')}${bad.length > 6 ? ` ... ${bad.length} in all` : ''}`); } }
  console.log(`${want.length} prefabs, ${n} with faults`);
})();

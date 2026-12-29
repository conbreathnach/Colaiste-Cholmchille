// ---------------------------------------------------------------------------
// Soft shading where surfaces meet: the foot and the top of a wall, a corner and the floor under a table get less light than open
// surfaces. Without it walls and furniture seem to hover. One thin transparent layer per floor, a few millimetres before the surfaces
// ---------------------------------------------------------------------------
const CONTACT = { w: 0.5, wall: 0.42, layers: new Map() };       // reach on floor and ceiling, reach on a wall (metres)
const CONTACT_K = { floor: 0.34, ceil: 0.2, foot: 0.2, head: 0.17, corner: 0.17, under: 0.42 }; // darkness right at the edge
function contactTexture() { // cells: strip (dark on the left), quarter disc (dark in one corner), soft square
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'), im = g.createImageData(128, 128), d = im.data;
  const fall = (t) => { const s = Math.max(0, 1 - t); return s * s * (0.35 + 0.65 * s); }, smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const u = (x % 64) / 63, v = (y % 64) / 63;
    const a = y >= 64 ? (x < 64 ? smooth(Math.min(u, 1 - u) / 0.34) * smooth(Math.min(v, 1 - v) / 0.34) : 0) : x < 64 ? fall(u) : fall(Math.hypot(u, v)), i = (y * 128 + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = Math.round(a * 255); d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.flipY = false; return t;
}
const CELL_AT = { strip: [0, 0], fan: [64, 0], pad: [0, 64] }, cellCo = (o, t) => (o + 0.5 + t * 63) / 128;
// one quad: four corners [x, y, z] in turn, their places in the cell [u, v], the way it faces
function contactQuad(key, P, cell, UV, k, n) {
  let L = CONTACT.layers.get(key); if (!L) CONTACT.layers.set(key, (L = { pos: [], uv: [], col: [], idx: [] }));
  const b = L.pos.length / 3, [ox, oy] = CELL_AT[cell];
  for (let i = 0; i < 4; i++) { L.pos.push(...P[i]); L.uv.push(cellCo(ox, UV[i][0]), cellCo(oy, UV[i][1])); L.col.push(255, 255, 255, Math.round(k * 255)); }
  const [a, p, q] = P, cr = [(p[1] - a[1]) * (q[2] - a[2]) - (p[2] - a[2]) * (q[1] - a[1]), (p[2] - a[2]) * (q[0] - a[0]) - (p[0] - a[0]) * (q[2] - a[2]), (p[0] - a[0]) * (q[1] - a[1]) - (p[1] - a[1]) * (q[0] - a[0])];
  if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0) L.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else L.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
}
const SQ = [[0, 0], [1, 0], [1, 1], [0, 1]];
function contactWalls() {
  const inR = (r, x, z) => r && x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3];
  const grounds = BLD.levels.flatMap((L) => L.floors.filter((f) => f.rect)), floors = grounds.filter((f) => f.room !== 'door'), ways = grounds.filter((f) => f.room === 'door');
  const flat = (list) => list.filter((l) => l[0] !== 'c').map((l) => ({ rect: l.slice(0, 4), y: l[4] })); grounds.push(...BLD.stairs.flatMap((st) => flat(st.landings)));
  const lands = [...BLD.stairs.flatMap((st) => flat(st.landings.filter((l) => !st.landings.some((c) => c[0] === 'c' && c[4] === l[4])))), ...flat(UNDER_TOWER)]; // a round wall has no band, nor have the ends beside it
  const ceils = BLD.levels.flatMap((L) => L.ceils.filter((c) => c.rect && c.type !== 'stair' && !ceilCuts(L, c).length));
  const yOf = new Map(); for (const L of BLD.levels) for (const r of L.rooms) yOf.set(L.id + '|' + r.code, r.y);
  const runs = { floor: [], ceil: [] };                          // [ns, line, side, from, to, height, layer, height of the skirting]
  for (const L of BLD.levels) for (const [dir, line, a0, a1, ivs, mi] of L.faces) {
    const m = BLD.mats[mi], ns = dir === 'N' || dir === 'S', side = dir === 'N' || dir === 'W' ? 1 : -1, am = (a0 + a1) / 2;
    const way = m === 'reveal' && openWay(L, ns ? am : line, ns ? line : am); // the wall ends of open passages are painted like the room beside them
    if (!way && (!m.startsWith('int:') || ['void', 'lift', 'plant'].includes(m.slice(4)))) continue;
    const px = ns ? am : line + side * 0.2, pz = ns ? line + side * 0.2 : am;
    for (const [y0, y1] of ivs) {
      const f = (way ? ways : floors).find((q) => y0 <= q.y + 0.02 && y1 >= q.y + 0.3 && inR(q.rect, px, pz)), ex = existingAt(L.id, px, pz) ? 'x' : 'n';
      if (f) runs.floor.push([ns, line, side, a0, a1, f.y, ex + LVL_GROUP(f.y), (way ? wayFinish(L, way) : finishOf(m.slice(4))[0]) === 'p:tiles' ? 0.0075 : 0.1]);
      if (way) continue;
      if (!f) for (const { rect: q, y } of lands) { // walls along the landings of the stairs
        if (y0 > y + 0.02 || y1 < y + 0.3 || Math.abs(line - q[(ns ? 2 : 0) + (side > 0 ? 0 : 1)]) > 0.06) continue;
        const s = Math.max(a0, q[ns ? 0 : 2]), t = Math.min(a1, q[ns ? 1 : 3]); if (t - s > 0.1) runs.floor.push([ns, line, side, s, t, y, ex + LVL_GROUP(y), 0.1]);
      }
      const c = ceils.find((q) => y1 >= q.y - 0.03 && y0 <= q.y - 0.08 && inR(q.rect, px, pz));
      if (c) runs.ceil.push([ns, line, side, a0, a1, c.y, ex + LVL_GROUP(c.y - 2), 0, c.slope && c, [[a0, a1, Math.min(CONTACT.wall, c.y - y0)]]]); // over a door or window the wall ends sooner
    }
  }
  for (const kind of ['floor', 'ceil']) {
    // pieces of one wall become one run
    const all = runs[kind].sort((p, q) => p[0] - q[0] || p[2] - q[2] || p[5] - q[5] || p[1] - q[1] || p[3] - q[3]), R = [];
    for (const r of all) { const p = R[R.length - 1]; if (p && p[0] === r[0] && p[2] === r[2] && Math.abs(p[5] - r[5]) < 0.01 && Math.abs(p[1] - r[1]) < 0.004 && p[7] === r[7] && p[8] === r[8] && r[3] - p[4] < 0.03) { p[4] = Math.max(p[4], r[4]); if (r[9]) { const q = p[9][p[9].length - 1]; if (Math.abs(q[2] - r[9][0][2]) < 0.01) q[1] = p[4]; else p[9].push(...r[9]); } } else R.push([...r]); }
    const fans = new Set(), floor = kind === 'floor', n = [0, floor ? 1 : -1, 0], K = CONTACT_K[kind], W = CONTACT.w;
    // does another wall stand at this end, facing back along the run?
    const meets = (r, end, y) => { const a = end ? r[4] : r[3], p = r[1] + r[2] * 0.15; return R.some((q) => q[0] !== r[0] && q[2] === (end ? -1 : 1) && Math.abs(q[1] - a) < 0.03 && Math.abs(q[5] - y) < 0.05 && q[3] < p && q[4] > p); };
    for (const r of R) {
      const [ns, line, side, a0, a1, y, layer, sk = 0, sl] = r; if (a1 - a0 < 0.03) continue;
      const up = (z) => (sl ? ceilAt(sl, z) - y : 0);            // under a sloping ceiling the bands follow it
      const Y = y + n[1] * 0.007, at = (a, o, h = Y) => (ns ? [a, h + up(line + side * o), line + side * o] : [line + side * o, h + up(a), a]);
      const o0 = floor ? 0 : 0.0045;                             // the bands of two surfaces stop short of each other, or their edge shows as a line
      contactQuad(layer, [at(a0, o0), at(a0, W), at(a1, W), at(a1, o0)], 'strip', [[0, 0.5], [1, 0.5], [1, 0.5], [0, 0.5]], K, n);
      // the wall itself: a band along its foot (over the skirting) or its top
      const face = ns ? [0, 0, side] : [side, 0, 0], h0 = floor ? y + sk : y - 0.0075;
      const inner = [0, 1].map((end) => meets(r, end, y)), past = (b) => (b === a0 && !inner[0] ? b - 0.004 : b === a1 && !inner[1] ? b + 0.004 : b); // round an outer corner the bands of the two walls touch
      for (const [b0, b1, len] of r[9] || [[a0, a1, CONTACT.wall]]) {
        const h1 = floor ? h0 + len : y - len, t = len / CONTACT.wall, c0 = past(b0), c1 = past(b1);
        contactQuad(layer, [at(c0, 0.004, h0), at(c1, 0.004, h0), at(c1, 0.004, h1), at(c0, 0.004, h1)], 'strip', [[0, 0.5], [0, 0.5], [t, 0.5], [t, 0.5]], floor ? CONTACT_K.foot : CONTACT_K.head, face);
      }
      for (const end of [0, 1]) {
        const a = end ? a1 : a0, s = end ? 1 : -1;
        if (inner[end]) { // an inner corner: a band up the wall
          if (floor && a1 - a0 > 0.2) { const top = cornerTop(ceils, ns ? a - s * 0.2 : line + side * 0.2, ns ? line + side * 0.2 : a - s * 0.2, y), w = Math.min(0.4, a1 - a0); if (top) contactQuad(layer, [at(a - s * 0.0055, 0.005, y + sk), at(a - s * w, 0.005, y + sk), at(a - s * w, 0.005, top), at(a - s * 0.0055, 0.005, top)], 'strip', [[0, 0.5], [w / 0.4, 0.5], [w / 0.4, 0.5], [0, 0.5]], CONTACT_K.corner, face); }
          continue;
        }
        const cx = ns ? a : line, cz = ns ? line : a, sx = ns ? s : side, sz = ns ? side : s, key = [cx.toFixed(2), cz.toFixed(2), sx, sz, y.toFixed(2)].join(); // round the end of the wall
        if (fans.has(key) || !floor && !ceils.some((q) => Math.abs(q.y - y) < 0.01 && inR(q.rect, cx + sx * W / 2, cz + sz * W / 2))) continue;     // no ceiling there: the open edge at a stair
        if (floor && ![0.05, W / 2].some((o) => grounds.some((q) => Math.abs(q.y - y) < 0.01 && inR(q.rect, cx + sx * o, cz + sz * o)))) continue; // no floor there either
        fans.add(key);
        const Ya = Y + up(cz), Yb = Y + up(cz + sz * W); contactQuad(layer, [[cx, Ya, cz], [cx + sx * W, Ya, cz], [cx + sx * W, Yb, cz + sz * W], [cx, Yb, cz + sz * W]], 'fan', SQ, K, n);
      }
    }
  }
}
function cornerTop(ceils, x, z, y) { let best = null; for (const c of ceils) if (c.y > y + 1.9 && x >= c.rect[0] && x <= c.rect[1] && z >= c.rect[2] && z <= c.rect[3] && (best === null || ceilAt(c, z) < best)) best = ceilAt(c, z); return best; }
// what stands on a floor shades it: a soft pad a little larger than the foot of the piece
function contactFurniture() {
  const foot = new Map(), footOf = (name) => {
    if (foot.has(name)) return foot.get(name);
    const p = PROP.defs[name].geo.attributes.position, b = [1e9, -1e9, 1e9, -1e9]; let y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < p.count; i++) { y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
    for (let i = 0; i < p.count; i++) if (p.getY(i) < y0 + 0.12) { b[0] = Math.min(b[0], p.getX(i)); b[1] = Math.max(b[1], p.getX(i)); b[2] = Math.min(b[2], p.getZ(i)); b[3] = Math.max(b[3], p.getZ(i)); }
    const r = { b, y0, h: y1 - y0 }; foot.set(name, r); return r;
  };
  for (const it of PROP.items) {
    if (it.g < 0 || !PROP.defs[it.name] || PROP.defs[it.name].kind !== 'prop') continue;
    const F = footOf(it.name), s = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s], y = it.y + F.y0 * s[1], h = F.h * s[1];
    if (h < 0.18) continue;
    const c = Math.cos(it.rot), q = Math.sin(it.rot), turn = (lx, lz) => [it.x + lx * c + lz * q, it.z - lx * q + lz * c];
    const [mx, mz] = turn(((F.b[0] + F.b[1]) / 2) * s[0], ((F.b[2] + F.b[3]) / 2) * s[2]), r = roomAt(mx, mz, y); if (!r || Math.abs(r.y - y) > 0.035) continue;
    const gx = ((F.b[1] - F.b[0]) / 2) * s[0], gz = ((F.b[3] - F.b[2]) / 2) * s[2], m = clamp(Math.min(gx, gz) * 0.55, 0.07, 0.24);
    if (gx < 0.02 || gz < 0.02 || gx > 4 || gz > 4) continue;
    const ccx = ((F.b[0] + F.b[1]) / 2) * s[0], ccz = ((F.b[2] + F.b[3]) / 2) * s[2], Y = r.y + 0.0085;
    const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const [x, z] = turn(ccx + i * (gx + m), ccz + j * (gz + m)); return [x, Y, z]; });
    contactQuad((existingAt(r.level, mx, mz) ? 'x' : 'n') + LVL_GROUP(r.y), P, 'pad', SQ, CONTACT_K.under, [0, 1, 0]);
  }
}
function buildContact() {
  contactWalls(); contactFurniture();
  MAT.contact = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: contactTexture(), vertexColors: true, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -3 }); // no slope factor: it pulls bands seen edge-on through the wall before them
  for (const [key, L] of CONTACT.layers) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(L.col), 4, true));
    g.setIndex(L.idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MAT.contact); m.name = 'Soft_Shading_' + key; m.layers.set(INTERIOR_LAYER); m.renderOrder = 1; m.userData = { lg: +key[1], small: false, overlay: true };
    (key[0] === 'x' ? G.existing : G.newBuild).add(m); PROP.meshes.push(m);
  }
  CONTACT.layers.clear();
}

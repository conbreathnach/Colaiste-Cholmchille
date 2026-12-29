// ---------------------------------------------------------------------------
// The Aille along the west boundary of the school: its middle is the boundary line of the site layout plan (1010). On the school's
// side the bank goes down in terraces (landscape plan 1020, type 9), whose edges the plans draw as thin lines; the far bank is low.
// The stepped bank is a mesh of its own, sewn into the 2 m grid of the ground (buildTerrain): bankMesh(), bankY().
// ---------------------------------------------------------------------------
// From just north of the R336 to the south boundary, every 2 m. The real course beyond comes with the map data (59-land.js) and joins on.
const STREAM = (() => {
  let p = [[130.9, 48], [133.8, 38], [134.9, 33], [133.8, 29.5], [133.2, 22], [132.9, 18.3], [130, 12], [127.3, 6], [125.5, 2], [124.4, -0.5], [123.7, -4.5], [124.8, -9], [124.1, -14], [125, -21], [125.4, -24.3], [128.2, -28.8],
    [129.1, -34], [129.7, -41], [128.6, -48], [126.8, -56.4], [125.8, -61.5], [126.7, -64.5], [125.4, -70], [127.2, -78], [128.4, -89], [126.2, -96.5], [125.2, -103], [125.2, -106], [124.6, -113], [126.5, -120], [134, -127]];
  for (let k = 0; k < 2; k++) p = p.flatMap((a, i) => { const b = p[i + 1]; if (!b) return [a]; const q = [[0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]]; return i ? q : [a, ...q]; }); // round the corners
  const out = [p[0]]; let rest = 2;
  for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], [bx, bz] = p[i], l = Math.hypot(bx - ax, bz - az); let s = rest; for (; s <= l; s += 2) out.push([ax + ((bx - ax) * s) / l, az + ((bz - az) * s) / l]); rest = s - l; }
  out.push(p[p.length - 1]); return out;
})();
const streamX = (z) => alongLine(STREAM, z); // its middle where it runs north to south
// The bank from the culvert's wall to the south boundary. Tables of [value, z]: level of the bed, of the ground beside the bank and of
// the field opposite (sections B-B and E-E, spot levels of the survey); how far the edges of the terraces lie from the middle of the
// stream (thin lines on the plans; from z -38 south there is one terrace), and the strip between the upper edge and the ground beside it.
const BANK = {
  z1: 18.65, z0: -103.4, far: 4.4,
  bed: [[-2.95, 18.65], [-3.05, 8], [-3.17, -6], [-3.3, -26.6], [-3.5, -50], [-3.7, -75], [-3.93, -95], [-4.03, -103.4]],
  top: [[-0.6, 18.65], [-0.9, 15], [-1.15, 10], [-1.25, 4], [-1.12, 2], [-0.92, 0], [-0.95, -4], [-1, -8.2], [-1.14, -12.5], [-1.28, -17.5], [-1.45, -25], [-1.55, -30], [-1.75, -34.2], [-1.85, -38], [-1.9, -41], [-1.95, -47], [-2.03, -55], [-2.08, -60], [-2.16, -67], [-2.3, -75], [-2.47, -84], [-2.62, -92], [-2.76, -97], [-2.84, -100], [-2.92, -103.4]],
  field: [[-1.1, 18.65], [-1.45, 16.4], [-2.15, 14], [-2.34, 11.5], [-2.34, 7], [-2.55, -6], [-2.7, -26.6], [-2.85, -50], [-3, -75], [-3.2, -95], [-3.25, -103.4]],
  low: [[1.5, 18.65], [2.2, 15], [2.6, 10], [2.6, -6], [4.6, -8.3], [2.65, -13.7], [2.7, -20], [4.3, -24.9], [4, -30], [2.5, -33.9], [2.7, -40.8], [3.2, -43.7], [4.2, -47], [2, -55], [2.1, -59], [1.8, -62], [1.75, -67], [2.2, -71], [3.2, -75], [4.3, -78.2], [3.1, -87], [3.2, -92], [2.5, -96], [1.75, -100], [1.7, -103.4]],
  high: [[2, 18.65], [3.2, 15], [4.2, 10], [4.4, 2.7], [7.4, -8.2], [4.4, -17.5], [6.1, -25], [8.6, -30], [5, -34.2], [3.6, -38], [3.05, -41], [3.5, -43.7], [4.5, -47], [2.3, -55], [2.4, -59], [2.1, -62], [2.05, -67], [2.5, -71], [3.5, -75], [4.6, -78.2], [3.4, -87], [3.5, -92], [2.8, -96], [2.05, -100], [2, -103.4]],
  rim: [[0.9, -30], [0.3, -38]],
};
const bedLevel = (z) => alongLine(BANK.bed, z), streamWater = (z) => bedLevel(z) + 0.24 + 0.14 * smoothstep(-80, -103, z);
// its cross-sections: points [x, y, z] from the field across the stream to the top of the bank
const BANK_ROWS = (() => {
  const S = STREAM.filter(([, z]) => z < BANK.z1 - 0.8 && z > BANK.z0 + 0.8), rows = [[streamX(BANK.z1), BANK.z1], ...S, [streamX(BANK.z0), BANK.z0]], n = rows.length;
  const dir = rows.map((_, i) => { let x = 0, z = 0; for (let k = -6; k <= 6; k++) { const a = rows[clamp(i + k - 1, 0, n - 1)], b = rows[clamp(i + k + 1, 0, n - 1)], w = 7 - Math.abs(k); x += (b[0] - a[0]) * w; z += (b[1] - a[1]) * w; } const l = Math.hypot(x, z); return [z / l, -x / l]; }); // towards the school
  return rows.map(([cx, cz], i) => {
    const e = smoothstep(0, 9, Math.min(BANK.z1 - cz, cz - BANK.z0)), nx = lerp(-1, dir[i][0], e), nz = lerp(0, dir[i][1], e), at = (T) => alongLine(T, cz), bed = at(BANK.bed), top = at(BANK.top), a = at(BANK.low), b = at(BANK.high), rim = at(BANK.rim);
    const H = top - 0.11 * rim - bed, up = (h) => bed + (H > 1.67 ? (h * H) / 1.67 : Math.min(h, H)), rough = (k) => (Math.sin(i * 1.7 + k * 2.3) + Math.sin(i * 0.61 + k)) * 0.018 * e; // the heights of type 9, stretched where the bank is higher
    return [[-BANK.far, at(BANK.field)], [-2.45, bed + 0.6 + rough(1)], [-1.5, bed + 0.32 + rough(2)], [-0.95, bed], [0, bed - 0.06], [0.95, bed], [1.27, up(0.72) + rough(3)], [a - 0.2, up(0.74) + rough(4)], [a, up(1.19) + rough(5)], [b - 0.2, up(1.22) + rough(6)], [b, up(1.67)], [b + rim, top]].map(([d, y]) => [cx + nx * d, y, cz + nz * d]);
  });
})();
const BANK_EDGE = [...BANK_ROWS.map((r) => r[r.length - 1]), ...BANK_ROWS[BANK_ROWS.length - 1].slice(0, -1).reverse(), ...BANK_ROWS.slice(0, -1).reverse().map((r) => r[0]), ...BANK_ROWS[0].slice(1, -1)]; // its outline
const BANK_FOOT = BANK_EDGE.map((p) => [p[0], p[2]]), BANK_BOX = BANK_FOOT.reduce((b, [x, z]) => [Math.min(b[0], x), Math.max(b[1], x), Math.min(b[2], z), Math.max(b[3], z)], [1e9, -1e9, 1e9, -1e9]);
const onBank = (x, z, m = 0) => x > BANK_BOX[0] - m && x < BANK_BOX[1] + m && z > BANK_BOX[2] - m && z < BANK_BOX[3] + m && (inPoly(x, z, BANK_FOOT) || (m > 0 && [[m, 0], [-m, 0], [0, m], [0, -m]].some(([a, b]) => inPoly(x + a, z + b, BANK_FOOT))));
// Triangles by 2 m cell, for the height of the finished ground: the bank itself, and later the seam between it and the grid
const BANK_TRIS = new Map();
function bankTriangle(a, b, c) {
  const X = [a[0], b[0], c[0]], Z = [a[2], b[2], c[2]], t = [a, b, c];
  for (let i = Math.floor(Math.min(...X) / 2); i <= Math.floor(Math.max(...X) / 2); i++) for (let j = Math.floor(Math.min(...Z) / 2); j <= Math.floor(Math.max(...Z) / 2); j++) { const k = i * 4096 + j, L = BANK_TRIS.get(k); if (L) L.push(t); else BANK_TRIS.set(k, [t]); }
}
function bankFaces(fn) { // both triangles of every piece, across the shorter diagonal
  for (let i = 1; i < BANK_ROWS.length; i++) for (let k = 1; k < BANK_ROWS[i].length; k++) {
    const a = [i - 1, k - 1], b = [i - 1, k], c = [i, k], d = [i, k - 1], P = ([r, s]) => BANK_ROWS[r][s], far = (u, v) => Math.hypot(P(u)[0] - P(v)[0], P(u)[2] - P(v)[2]);
    if (far(a, c) < far(b, d)) { fn(a, b, c); fn(a, c, d); } else { fn(a, b, d); fn(b, c, d); }
  }
}
bankFaces((a, b, c) => bankTriangle(...[a, b, c].map(([r, s]) => BANK_ROWS[r][s])));
function bankY(x, z) { // null beside it
  const L = BANK_TRIS.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2)); if (!L) return null;
  for (const [a, b, c] of L) {
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d; if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6) return u * a[1] + v * b[1] + (1 - u - v) * c[1];
  }
  return null;
}
// ==== THREE below ====
// Which cells of a grid the bank takes the place of
function bankCells(xs, zs) {
  const nx = xs.length, off = new Uint8Array(nx * zs.length), g = 0.12;
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < nx; i++) {
    const x0 = xs[i] - g, x1 = xs[i + 1] + g, z0 = zs[j] - g, z1 = zs[j + 1] + g; if (x1 < BANK_BOX[0] || x0 > BANK_BOX[1] || z1 < BANK_BOX[2] || z0 > BANK_BOX[3]) continue;
    const meets = inPoly((x0 + x1) / 2, (z0 + z1) / 2, BANK_FOOT) || BANK_FOOT.some(([ax, az], k) => {
      const [bx, bz] = BANK_FOOT[(k + 1) % BANK_FOOT.length]; let t0 = 0, t1 = 1;
      for (const [o, e, lo, hi] of [[ax, bx - ax, x0, x1], [az, bz - az, z0, z1]]) { if (Math.abs(e) < 1e-9) { if (o < lo || o > hi) return false; continue; } const u = (lo - o) / e, v = (hi - o) / e; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
      return t0 <= t1;
    });
    if (meets) off[j * nx + i] = 1;
  }
  return off;
}
// Draws the bank and the seam to the grid's cells around it into the ground's mesh. V(i, j) gives the number of a grid point.
function bankMesh(xs, zs, off, V, pos, idx) {
  const nx = xs.length, at = (v) => [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], next = new Map();
  const up = (a, b, c) => { const [ax, , az] = at(a), [bx, , bz] = at(b), [cx, , cz] = at(c), s = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (Math.abs(s) < 1e-7) return null; const t = s > 0 ? [a, b, c] : [a, c, b]; idx.push(...t); return t; };
  const own = BANK_ROWS.map((r) => r.map((p) => { pos.push(...p); return pos.length / 3 - 1; }));
  bankFaces((a, b, c) => up(...[a, b, c].map(([r, s]) => own[r][s])));
  // the rim of the cells left out, walked round once
  const out = (i, j) => i >= 0 && j >= 0 && i < nx && off[j * nx + i];
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < nx; i++) {
    if (!off[j * nx + i]) continue;
    for (const [oi, oj, a, b] of [[0, -1, [i, j], [i + 1, j]], [1, 0, [i + 1, j], [i + 1, j + 1]], [0, 1, [i + 1, j + 1], [i, j + 1]], [-1, 0, [i, j + 1], [i, j]]]) if (!out(i + oi, j + oj)) next.set(a.join(), b);
  }
  let p = next.values().next().value; const rim = [], stop = p.join(); do { rim.push(V(...p)); p = next.get(p.join()); } while (p && p.join() !== stop && rim.length < 2000);
  const n = BANK_ROWS.length, m = BANK_ROWS[0].length, edge = [...own.map((r) => r[m - 1]), ...own[n - 1].slice(0, -1).reverse(), ...own.slice(0, -1).reverse().map((r) => r[0]), ...own[0].slice(1, -1)], all = [...rim, ...edge], flat = (L) => L.map((v) => { const [x, , z] = at(v); return new THREE.Vector2(x, z); });
  const T = THREE.ShapeUtils.triangulateShape(flat(rim), [flat(edge)]).map((f) => f.map((k) => all[k])), angle = (p, q, r) => { const [a, , b] = at(p), [c, , d] = at(q), [e, , f] = at(r), x = c - a, y = d - b, u = e - a, v = f - b; return Math.atan2(Math.abs(x * v - y * u), x * u + y * v); };
  for (let round = 0, turned = 1; turned && round < 60; round++) { // those triangles are long and thin: shared edges are turned until they are well shaped
    const sides = new Map(), done = new Set(); turned = 0;
    T.forEach((t, k) => t.forEach((a, i) => { const b = t[(i + 1) % 3], key = Math.min(a, b) * 1e6 + Math.max(a, b); if (sides.has(key)) sides.get(key).push([k, i]); else sides.set(key, [[k, i]]); }));
    for (const two of sides.values()) {
      if (two.length < 2) continue; const [[k, i], [m, j]] = two; if (done.has(k) || done.has(m)) continue;
      const a = T[k][i], b = T[k][(i + 1) % 3], c = T[k][(i + 2) % 3], d = T[m][(j + 2) % 3]; if (angle(c, a, b) + angle(d, a, b) < Math.PI + 1e-6) continue;
      T[k] = [c, a, d]; T[m] = [c, d, b]; done.add(k); done.add(m); turned++;
    }
  }
  for (const f of T) { const t = up(...f); if (t) bankTriangle(...t.map(at)); }
}

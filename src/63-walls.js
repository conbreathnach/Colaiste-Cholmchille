// ---------------------------------------------------------------------------
// Field walls, garden walls and hedges, gates, trees, bushes, rushes and stones, poles with their lines, car parks
// ---------------------------------------------------------------------------
// Walls, poles, trees and car parks stand where the map has them. The gaps come from the roads, lanes and drives that cross
// a wall. Garden fronts beside a drive, bushes along the walls, rushes and stones are illustrative.
const WALLS = { X: null, Z: null, H: null, S: null, C: null, n: 0, grid: new Map(), piers: [], gates: [] }; // points about every 2.5 m; H: height (0 = gap), S: style, C: number of the wall
const SCHOOL_PLOT = [[-37, 20.6], [-26.5, -9.5], [-14.5, -43.4], [-11, -55], [-8.5, -70], [-3, -108], [120, -108], ...STREAM.filter((p) => p[1] > -106 && p[1] < 20).reverse(), [133.2, 20.6]]; // the school's own boundaries are in 40-site.js
const SCHOOL_WALLS = [ // the old walls round the school (site sections): line, least height, level of the top
  { line: WALL_EAST, low: 0.6, top: (x, z) => lerp(-0.3, -0.05, smoothstep(6, -8, z)) + 0.42 * smoothstep(-12, -50, z) - 0.6 * smoothstep(-62, -104, z) },
  { line: WALL_SOUTH, low: 0.6, top: (x, z) => siteLevel(x, z + 1) + 1, deep: 0.9 },
  { line: [[-26.1, 18.85], [-31, 18.8], [-37.5, 18.75]], low: 0.3, top: (x) => siteLevel(x, 19.4) + 0.8, deep: 2.2 }, // it holds the verge of the main road at its pier
  { line: [[135.5, 18.75], [138, 18.5]], low: 0.3, top: (x) => siteLevel(x, 19.6) + 0.75, deep: 2.4 }, // from the culvert to the wall on the map
];
const inHandPlot = (x, z) => typeof NEIGHBOUR_PLOTS !== 'undefined' && NEIGHBOUR_PLOTS.some((p) => inPoly(x, z, p)), inPlot = (x, z) => inPoly(x, z, SCHOOL_PLOT) || inHandPlot(x, z); // plots of the neighbours modelled by hand
const WALL_DEEP = new Map(); // by wall: how far its foot goes below the ground in its middle, where that is not 0.3 m
const WSTYLE = { stone: 0, render: 1, hedge: 2 };
function* prepWalls() {
  const X = [], Z = [], C = [], S = [], DX = [], DZ = [], occ = new Set(), key = (x, z) => Math.round(x / 3) * 4001 + Math.round(z / 3); let id = 0;
  const add = (p, style) => { let any = false; for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue; const n = Math.max(1, Math.round(l / 2.5)); for (let k = 0; k <= n; k++) { if (k === n && i < p.length - 2) break; X.push(lerp(ax, bx, k / n)); Z.push(lerp(az, bz, k / n)); C.push(id); S.push(style); DX.push((bx - ax) / l); DZ.push((bz - az) / l); any = true; } } if (any) id++; };
  for (const w of NV.walls) add(w.p, WSTYLE.stone); const own = X.length; for (const w of SCHOOL_WALLS) add(w.line, WSTYLE.stone); const mapped = X.length; for (let i = 0; i < mapped; i++) occ.add(key(X[i], Z[i])); yield;
  // beyond the reach of the council's map (about 700 m) few walls are recorded: the roads there get walls beside the fields, broken by gaps
  for (const c of ROADS.chains) if (c.c <= 2) for (const side of [1, -1]) {
    const R = mulberry32(c.o * 2 + side + 5); let P = [], on = R() < 0.8, left = 30 + R() * 70; const end = () => { if (P.length > 3) add(P, WSTYLE.stone); P = []; };
    for (let k = c.o; k < c.o + c.n; k++) {
      const [dx, dz] = roadDir(k), o = (ROADS.W[k] + (c.c ? 1.5 : 2.6)) * side, x = ROADS.X[k] + dz * o, z = ROADS.Z[k] - dx * o; left -= k > c.o ? Math.hypot(ROADS.X[k] - ROADS.X[k - 1], ROADS.Z[k] - ROADS.Z[k - 1]) : 0; if (left < 0) { on = R() < 0.8; left = 30 + R() * 90; end(); }
      let ok = on && inNear(x, z) && Math.hypot(x - 48, z) > 720 && !houseAt(x, z, 2) && landY(x, z) > SEA_Y + 2.5; if (ok) { const t = groundTint(x, z); if (t[0] > t[1] * 0.95) ok = false; } for (let a = -9; ok && a <= 9; a += 3) for (let b = -9; b <= 9; b += 3) if (occ.has(key(x + a, z + b))) { ok = false; break; }
      if (ok) P.push([x, z]); else end();
    }
    end(); if (R() < 0.2) yield;
  }
  yield; for (let i = mapped; i < X.length; i++) occ.add(key(X[i], Z[i])); const fronts = X.length;
  // garden fronts: a low rendered wall or a hedge along the road where a house has a drive and the map shows no wall
  for (const D of DRIVES.list) {
    const R = mulberry32(D.H.i + 333), q = R(); if (q > 0.8) continue; const r = roadNear(D.x + D.ux * D.len, D.z + D.uz * D.len, 12, 3); if (!r) continue; const k = r.k, side = r.side, half = Math.min(D.H.rects[0].area ** 0.5 + 5, 16), style = q < 0.5 ? WSTYLE.render : WSTYLE.hedge, P = [], ch = ROADS.C[k];
    const s0 = ROADS.S[k]; for (let j = Math.max(ROADS.chains[ch].o, k - 5); j <= Math.min(ROADS.chains[ch].o + ROADS.chains[ch].n - 1, k + 5); j++) if (Math.abs(ROADS.S[j] - s0) < half + 3) { const [dx, dz] = roadDir(j), o = (ROADS.W[j] + 1.9) * side; P.push([ROADS.X[j] + dz * o, ROADS.Z[j] - dx * o]); }
    if (P.length > 1 && !P.some(([x, z]) => { for (const a of [-3, 0, 3]) for (const b of [-3, 0, 3]) if (occ.has(key(x + a, z + b))) return true; return false; })) { for (const [x, z] of P) occ.add(key(x, z)); add(P, style); }
  }
  yield;
  const n = WALLS.n = X.length; Object.assign(WALLS, { X: Float32Array.from(X), Z: Float32Array.from(Z), C: Int16Array.from(C), S: Uint8Array.from(S), H: new Float32Array(n) });
  const gates = []; for (let i = 0; i < NV.gates.length; i += 2) gates.push([NV.gates[i] / 10, NV.gates[i + 1] / 10, 1.75, null]); const { H } = WALLS, why = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    let x = X[i], z = Z[i], gap = 0; const r = inNear(x, z) ? roadNear(x, z, 9) : null;
    if (i >= own && i < mapped) { const w = SCHOOL_WALLS[C[i] - C[own]]; if (w.deep) WALL_DEEP.set(C[i], w.deep); H[i] = Math.max(w.low, w.top(x, z) - landY(x, z)); continue; }
    if (!inNear(x, z) || inPlot(x, z)) gap = 1;
    else if (r && r.d < r.hw + 0.95) { const [dx, dz] = roadDir(r.k); if (Math.abs(dx * DX[i] + dz * DZ[i]) > 0.8 && r.d > r.hw * 0.35) { const f = (r.hw + 1.05) / r.d; WALLS.X[i] = x = r.x + (x - r.x) * f; WALLS.Z[i] = z = r.z + (z - r.z) * f; const o = roadNear(x, z, 9, 9, C[r.k] === undefined ? -1 : ROADS.C[r.k]); if (o && o.d < o.hw + 0.8) gap = 1; } else gap = r.c === 4 ? 3 : 1; }
    if (!gap) { const d = driveAt(x, z, 0.75); if (d) gap = 2; else if (yardAt(x, z, 0.3) || houseAt(x, z, 0.5)) gap = 1; else { const y = landY(x, z); if (y < SEA_Y + 0.6 || (fineCell(x, z) >= 0 && latticeY(x, z) - y > 0.28) || nearRoad(x, z, 0.55)) gap = 1; } }
    if (!gap) for (const g of gates) if (Math.abs(x - g[0]) < 4 && Math.abs(z - g[1]) < 4 && Math.hypot(x - g[0], z - g[1]) < g[2]) { gap = 4; if (!g[3]) g[3] = i; }
    why[i] = gap; const b = S[i], q = (Math.imul(C[i] + 1, 2654435761) >>> 0) / 4294967296; H[i] = gap ? 0 : b === 0 ? 0.95 + q * 0.3 + (((i * 7919) % 97) / 97 - 0.5) * 0.16 : b === 1 ? 0.82 : 1.15 + q * 0.4;
    if (i % 1500 === 1499) yield;
  }
  for (let i = 0; i < n; i++) if (H[i] && (i === 0 || C[i - 1] !== C[i] || !H[i - 1]) && (i === n - 1 || C[i + 1] !== C[i] || !H[i + 1])) H[i] = 0; // no single points
  for (let i = fronts, j; i < n; i = j) { for (j = i + 1; j < n && C[j] === C[i] && !!H[j] === !!H[i]; j++); if (H[i] && j - i < 4) H.fill(0, i, j); } // garden fronts: no short bits
  for (let i = 1; i < n - 1; i++) if (H[i]) for (const o of [-1, 1]) if (C[i + o] === C[i] && why[i + o] === 2) WALLS.piers.push([WALLS.X[i], WALLS.Z[i], S[i], i]); // a pier where a drive goes through
  for (const g of gates) if (g[3] !== null) WALLS.gates.push([g[0], g[1], DX[g[3]], DZ[g[3]], 0]);
  for (let i = 1; i < n - 1; i++) if (why[i] === 3 && C[i - 1] === C[i] && why[i - 1] !== 3 && H[i - 1]) { const r = roadNear(WALLS.X[i], WALLS.Z[i], 9); if (r) { const [dx, dz] = roadDir(r.k), gx = WALLS.X[i - 1] + DX[i] * 0.3, gz = WALLS.Z[i - 1] + DZ[i] * 0.3; if (![0, 1.6, 3.2].some((q) => nearRoad(gx + dx * q, gz + dz * q, 0.1))) WALLS.gates.push([gx, gz, dx, dz, 1]); } } // tracks: the gate stands open beside the way
  // for the walker: which pieces lie in which 8 m cell
  for (let i = 0; i < n - 1; i++) if (H[i] && H[i + 1] && C[i] === C[i + 1]) { const x = WALLS.X, z = WALLS.Z, a = new Set(); for (const t of [0, 0.5, 1]) for (const ox of [-0.7, 0.7]) for (const oz of [-0.7, 0.7]) a.add(Math.floor((lerp(z[i], z[i + 1], t) + oz) / 8) * 4001 + Math.floor((lerp(x[i], x[i + 1], t) + ox) / 8)); for (const k of a) { if (!WALLS.grid.has(k)) WALLS.grid.set(k, []); WALLS.grid.get(k).push(i); } }
  WALK_BLOCK.push((x, z) => wallAtFoot(x, z, 0.56), blockedNear); yield;
}
function wallAtFoot(x, z, m) { const l = WALLS.grid.get(Math.floor(z / 8) * 4001 + Math.floor(x / 8)); if (l) for (const i of l) { const ax = WALLS.X[i], az = WALLS.Z[i], dx = WALLS.X[i + 1] - ax, dz = WALLS.Z[i + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez < m * m) return true; } return false; }
// more things that stop the walker, in 8 m cells: convex polygons [[x, z], ...] standing on the ground, m metres kept clear of them
const BLOCKG = new Map(), BLOCKK = new Set();
function nearBlock(p, m = 0.28) { const k = p[0].map((v) => Math.round(v * 10)).join(); if (BLOCKK.has(k)) return; BLOCKK.add(k); let area = 0, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; p.forEach(([x, z], i) => { const [u, w] = p[(i + 1) % p.length]; area += x * w - u * z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }); const b = { p: area > 0 ? p : p.slice().reverse(), m }; for (let j = Math.floor((z0 - m) / 8); j <= Math.floor((z1 + m) / 8); j++) for (let i = Math.floor((x0 - m) / 8); i <= Math.floor((x1 + m) / 8); i++) { const c = j * 4001 + i; if (!BLOCKG.has(c)) { BLOCKG.set(c, []); } BLOCKG.get(c).push(b); } }
const blockBox = (x, z, dx, dz, a, b, m) => nearBlock([[-a, -b], [a, -b], [a, b], [-a, b]].map(([s, t]) => [x + dx * s - dz * t, z + dz * s + dx * t]), m);
function blockedNear(x, z) { const l = BLOCKG.get(Math.floor(z / 8) * 4001 + Math.floor(x / 8)); if (l) for (const { p, m } of l) { let inside = true; for (let i = 0; inside && i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1]; if ((x - a[0]) * dz - (z - a[1]) * dx > m * Math.hypot(dx, dz)) inside = false; } if (inside) return true; } return false; }
const STONEC = ['#94918a', '#8a8881', '#9b978d', '#84837d', '#958e83'], HEDGEC = ['#4f6b38', '#5a7440', '#476236'];
function wallDir(i) { const { X, Z, C, n } = WALLS, a = i && C[i - 1] === C[i] ? i - 1 : i, b = i < n - 1 && C[i + 1] === C[i] ? i + 1 : i, dx = X[b] - X[a], dz = Z[b] - Z[a], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
const HEDGE = [[-0.4, -0.3, -0.9, 0.1], [-0.52, 0.42, -1, 0.15], [-0.36, 0.86, -0.75, 0.7], [0, 1, 0, 1], [0.36, 0.86, 0.75, 0.7], [0.52, 0.42, 1, 0.15], [0.4, -0.3, 0.9, 0.1]]; // across, height (of 1), normal
function hedgePiece(mb, i) {
  const { X, Z, H, C, n } = WALLS, c = rgbOf(HEDGEC[C[i] % 3]), rows = [i, i + 0.5, i + 1].map((k) => { const a = Math.floor(k), f = k - a, b = Math.min(n - 1, a + (f ? 1 : 0)), d0 = wallDir(a), d1 = wallDir(b), dx = lerp(d0[0], d1[0], f), dz = lerp(d0[1], d1[1], f), x = lerp(X[a], X[b], f), z = lerp(Z[a], Z[b], f), g = landY(x, z), h = lerp(H[a], H[b], f) * (1 + Math.sin(k * 5.1) * 0.07), w = 1 + Math.sin(k * 3.7) * 0.14; return HEDGE.map(([o, y, nx, ny], j) => { const q = 0.7 + 0.35 * clamp(y, 0, 1) + (((k * 2 * 31 + j * 17) % 11) / 11) * 0.1; mb.set([c[0] * q, c[1] * q, c[2] * q], NL.leaf); return mb.v(x - dz * o * w, g + (y < 0 ? y : y * h), z + dx * o * w, -dz * nx, ny, dx * nx, 0, 0); }); });
  for (let r = 0; r < 2; r++) for (let j = 0; j < 6; j++) { const a = rows[r][j], b = rows[r + 1][j], e = rows[r + 1][j + 1], d = rows[r][j + 1]; mb.tri(a, e, b); mb.tri(a, d, e); }
  for (const [r, open] of [[rows[0], !i || C[i - 1] !== C[i] || !H[i - 1]], [rows[2], i + 2 >= n || C[i + 2] !== C[i] || !H[i + 2]]]) if (open) { const P = r.map((v) => [mb.P[v * 3], mb.P[v * 3 + 1], mb.P[v * 3 + 2]]); mb.set([c[0] * 0.85, c[1] * 0.85, c[2] * 0.85], NL.leaf).face(r === rows[0] ? P.reverse() : P); }
}
function wallPiece(mb, i) { // from point i to i + 1
  if (WALLS.S[i] === 2) { hedgePiece(mb, i); return; }
  const { X, Z, H, C, S, n } = WALLS, st = S[i], cap = st === 1, w0 = st === 0 ? 0.36 : st === 1 ? 0.11 : 0.42, w1 = st === 0 ? 0.2 : st === 1 ? 0.11 : 0.3, ly = st === 0 ? NL.dry : st === 1 ? NL.render : NL.leaf, col = st === 0 ? STONEC[C[i] % 5] : st === 1 ? WALLC[C[i] % WALLC.length] : HEDGEC[C[i] % 3];
  const deep = (WALL_DEEP.get(C[i]) || 0.3) - 0.3, sec = [i, i + 1].map((k) => { const [dx, dz] = wallDir(k), x = X[k], z = Z[k], g = landY(x, z), h = g + H[k] + (st === 2 ? Math.sin(k * 2.4) * 0.12 : 0), j = st === 0 ? (((k * 5477) % 89) / 89 - 0.5) * 0.09 : 0, P = (o, y) => [x - dz * o, y, z + dx * o]; return { u: (k - i) * Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i]) / 2 + (i % 8) * 0.31, dx, dz, a: P(-w0, g - 0.3 - deep), b: P(-w1 + j, h), c: P(w1 + j, h - (st === 0 ? 0.05 : 0)), d: P(w0, g - 0.3 - deep), g, h }; }), [p, q] = sec;
  mb.set(col, ly); const strip = (e, f, nx, ny, nz, vt) => { const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; const v0 = mb.v(...p[e], nx, ny, nz, p.u, vt ? 0 : p[e][1] / 2), v1 = mb.v(...q[e], nx, ny, nz, q.u, vt ? 0 : q[e][1] / 2), v2 = mb.v(...q[f], nx, ny, nz, q.u, vt || q[f][1] / 2), v3 = mb.v(...p[f], nx, ny, nz, p.u, vt || p[f][1] / 2); return [v0, v1, v2, v3]; };
  const nx = -p.dz, nz = p.dx; let v = strip('a', 'b', -nx, 0.15, -nz, 0); mb.tri(v[0], v[2], v[1]); mb.tri(v[0], v[3], v[2]); v = strip('d', 'c', nx, 0.15, nz, 0); mb.tri(v[0], v[1], v[2]); mb.tri(v[0], v[2], v[3]);
  if (!cap) { v = strip('b', 'c', 0, 1, 0, w1); mb.tri(v[0], v[3], v[1]); mb.tri(v[1], v[3], v[2]); } else { const cx = (X[i] + X[i + 1]) / 2, cz = (Z[i] + Z[i + 1]) / 2, l = Math.hypot(X[i + 1] - X[i], Z[i + 1] - Z[i]); mb.set('#c4c2ba', NL.conc); const e = (k, o, y) => [X[k] - sec[k - i].dz * o, sec[k - i].h + y, Z[k] + sec[k - i].dx * o]; for (const s of [1, -1]) { const f = [e(i, 0.15 * s, 0), e(i + 1, 0.15 * s, 0), e(i + 1, 0.15 * s, 0.07), e(i, 0.15 * s, 0.07)]; mb.face(s > 0 ? f : f.reverse()); } roofFace(mb, [e(i, -0.15, 0.07), e(i + 1, -0.15, 0.07), e(i + 1, 0.15, 0.07), e(i, 0.15, 0.07)]); }
  // closed ends
  mb.set(col, ly); if (!i || C[i - 1] !== C[i] || !H[i - 1]) mb.face([p.a, p.d, p.c, p.b]); if (i + 2 >= n || C[i + 2] !== C[i] || !H[i + 2]) mb.face([q.d, q.a, q.b, q.c]);
}
function fieldGate(mb, x, z, dx, dz, open) { // a galvanised field gate, 3.2 m, standing in its gap or open along the way
  if (open) blockBox(x + dx * 1.6, z + dz * 1.6, dx, dz, 1.6, 0.05); else blockBox(x, z, dx, dz, 1.6, 0.05);
  const y = landY(x, z), hinge = [x - dx * 1.6, z - dz * 1.6]; if (open) { hinge[0] = x; hinge[1] = z; } const at = (s) => [hinge[0] + dx * s, hinge[1] + dz * s], bar = (s0, s1, h0, h1, t = 0.022) => { const a = at(s0), b = at(s1), g0 = landY(...a), g1 = landY(...b); for (const sg of [1, -1]) { const ox = -dz * t * sg, oz = dx * t * sg, f = [[a[0] + ox, g0 + h0 - t, a[1] + oz], [b[0] + ox, g1 + h1 - t, b[1] + oz], [b[0] + ox, g1 + h1 + t, b[1] + oz], [a[0] + ox, g0 + h0 + t, a[1] + oz]]; mb.face(sg > 0 ? f : f.reverse()); } roofFace(mb, [[a[0] - dz * t, g0 + h0 + t, a[1] + dx * t], [b[0] - dz * t, g1 + h1 + t, b[1] + dx * t], [b[0] + dz * t, g1 + h1 + t, b[1] - dx * t], [a[0] + dz * t, g0 + h0 + t, a[1] - dx * t]]); };
  mb.set('#a9afb1', NL.plain); for (const h of [0.2, 0.4, 0.6, 0.82, 1.08]) bar(0.08, 3.1, h, h); bar(0.1, 3.05, 0.2, 1.08, 0.016); for (const s of [0.1, 3.08]) mb.box(...at(s), dx, dz, 0.025, 0.025, y + 0.15, y + 1.1, 2); mb.set('#6f6a5e', NL.wood); mb.box(...at(-0.08), dx, dz, 0.09, 0.09, y - 0.3, y + 1.3, 1); if (!open) mb.box(...at(3.28), dx, dz, 0.09, 0.09, y - 0.3, y + 1.3, 1);
}

// ---- plants and stones ------------------------------------------------------------
const BALLS = [0, 1].map((d) => { const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, V = [], I = [], m = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!m.has(k)) { m.set(k, V.length / 3); V.push(p.getX(i), p.getY(i), p.getZ(i)); } I.push(m.get(k)); } return { V, I }; });
// a lump of leaves or stone: a ball pushed out of shape; shade: how much darker it is underneath, spots: a second colour on some points
function lump(mb, x, y, z, rx, ry, rz, col, layer, seed, d = 1, rough = 0.2, spots = null, cut = -2) {
  const B = BALLS[d], c = rgbOf(col), v0 = mb.nv, R = mulberry32(seed);
  for (let i = 0; i < B.V.length; i += 3) { const nx = B.V[i], ny = B.V[i + 1], nz = B.V[i + 2], k = 1 - rough / 2 + R() * rough, q = 0.74 + 0.3 * (ny * 0.5 + 0.5) + R() * 0.08, s = spots && ny > -0.2 && R() < 0.42 ? rgbOf(spots) : c; mb.set([Math.min(255, s[0] * q), Math.min(255, s[1] * q), Math.min(255, s[2] * q)], layer); const l = Math.hypot(nx / rx, ny / ry, nz / rz) || 1; mb.v(x + nx * rx * k, y + ny * ry * k, z + nz * rz * k, nx / rx / l, ny / ry / l, nz / rz / l, (x + nx * rx + nz * rz * 0.6) / 1.6, (y + ny * ry) / 1.6); }
  for (let i = 0; i < B.I.length; i += 3) { const a = B.I[i], b = B.I[i + 1], e = B.I[i + 2]; if (Math.max(B.V[a * 3 + 1], B.V[b * 3 + 1], B.V[e * 3 + 1]) > cut) mb.tri(v0 + a, v0 + b, v0 + e); }
}
function stem(mb, x0, y0, z0, x1, y1, z1, r0, r1, col) { mb.set(col, NL.wood); const v0 = mb.nv; for (let i = 0; i <= 5; i++) { const a = i / 5 * 6.2832, c = Math.cos(a), s = Math.sin(a); mb.v(x0 + c * r0, y0, z0 + s * r0, c, 0, s, i / 5, 0); mb.v(x1 + c * r1, y1, z1 + s * r1, c, 0, s, i / 5, (y1 - y0) / 2); } for (let i = 0; i < 5; i++) { const a = v0 + i * 2; mb.tri(a, a + 1, a + 2); mb.tri(a + 2, a + 1, a + 3); } }
const TREES = [], LEAFC = [['#5a7440', '#647c42', '#526b3a'], ['#4e7035', '#587a3b', '#466631'], ['#587a40', '#668546', '#4f7038'], ['#34502f', '#3c5835', '#2e472b']], GORSE = '#5d6d31', BLOOM = '#cfae35';
function placeTrees() {
  const t = NV.trees; for (let i = 0; i < t.length; i += 4) { const x = t[i] / 10, z = t[i + 1] / 10; if (!inNear(x, z) || inPlot(x, z) || nearRoad(x, z, 1.1) || houseAt(x, z, 1.8) || driveAt(x, z, 1) || yardAt(x, z, 0.5) || landY(x, z) < SEA_Y + 1.5) continue; const R = mulberry32(i + 11), k = t[i + 2], s = [0.8, 1.05, 0.95, 1][k] * (0.75 + R() * 0.5); TREES.push({ x, z, k, s, seed: i }); }
}
// a tree of the near view (d = 1) or its smaller, simpler double for far away, which is hidden inside the near one
function plantTree(mb, t, far) {
  const R = mulberry32(t.seed * 3 + 1), y = landY(t.x, t.z), s = t.s, k = far ? 0.82 : 1, d = far ? 0 : 1, lean = t.k === 3 ? 0.02 : t.k === 0 ? 0.32 : 0.14, H = [3.1, 6.6, 5.6, 9.2][t.k] * s, lx = -lean * H * 0.8, lz = lean * H * 0.5, col = LEAFC[t.k][Math.floor(R() * 3)]; // the west wind bends them inland
  const th = t.k === 3 ? H * 0.9 : H * 0.55; if (far) { mb.set('#5d5043', NL.wood); const r = 0.09 * s; for (let i = 0; i < 3; i++) { const a = i * 2.094, b = a + 2.094; mb.face([[t.x + Math.cos(b) * r, y - 0.5, t.z + Math.sin(b) * r], [t.x + Math.cos(a) * r, y - 0.5, t.z + Math.sin(a) * r], [t.x + lx * 0.5 + Math.cos(a) * r, y + th, t.z + lz * 0.5 + Math.sin(a) * r], [t.x + lx * 0.5 + Math.cos(b) * r, y + th, t.z + lz * 0.5 + Math.sin(b) * r]]); } } else { stem(mb, t.x, y - 0.3, t.z, t.x + lx * 0.5, y + th, t.z + lz * 0.5, 0.17 * s, 0.08 * s, t.k === 3 ? '#6b5442' : '#6a6257'); if (t.k !== 3) stem(mb, t.x + lx * 0.2, y + th * 0.45, t.z + lz * 0.2, t.x + lx * 0.5 + 0.9 * s, y + H * 0.72, t.z + lz * 0.4 - 0.5 * s, 0.09 * s, 0.05 * s, '#6a6257'); }
  if (t.k === 3) { for (const [h, r, e] of far ? [[0.42, 1.55, 2.6]] : [[0.3, 1.6, 1.3], [0.52, 1.3, 1.3], [0.74, 0.9, 1.3]]) lump(mb, t.x + lx * h, y + H * (far ? 0.55 : h), t.z + lz * h, r * s * k, e * s * k, r * s * k, col, NL.leaf, t.seed + h * 100, d, 0.25); return; }
  const C = far ? [[0, 0.72, 0, 1.35]] : [[0, 0.7, 0, 1], [0.6, 0.62, 0.36, 0.76], [-0.5, 0.77, -0.42, 0.8]], w = [1.25, 2.1, 1.8][t.k] * s;
  C.forEach(([a, h, b, r], i) => lump(mb, t.x + lx * h * 1.1 + a * w, y + H * h, t.z + lz * h * 1.1 + b * w, w * r * k, H * 0.27 * (0.6 + r * 0.4) * k, w * r * k, col, NL.leaf, t.seed * 5 + i, d, 0.3));
}
function bush(mb, x, z, s, seed) { const y = landY(x, z), gorse = seed % 5 < 2, R = mulberry32(seed), c = gorse ? GORSE : HEDGEC[seed % 3]; lump(mb, x, y + 0.42 * s, z, 0.85 * s, 0.72 * s, 0.8 * s, c, NL.leaf, seed, 1, 0.34, gorse ? BLOOM : null, -0.4); if (R() < 0.6) lump(mb, x + (R() - 0.5) * 1.5 * s, y + 0.3 * s, z + (R() - 0.5) * 1.5 * s, 0.6 * s, 0.5 * s, 0.6 * s, c, NL.leaf, seed + 9, 0, 0.3, gorse ? BLOOM : null, -0.4); }
function rushes(mb, x, z, s, seed) { // a tuft of blades, green below and brown at the tips; half of them face each way
  const y = landY(x, z), R = mulberry32(seed), w = 0.024 * s; for (let i = 0; i < 8; i++) { const a = R() * 6.28, h = (0.34 + R() * 0.38) * s, r = (0.05 + R() * 0.2) * s, bx = x + Math.cos(a) * 0.08 * s, bz = z + Math.sin(a) * 0.08 * s, g = i % 2 ? 1 : -1, dx = -Math.sin(a) * w * g, dz = Math.cos(a) * w * g, q = 0.8 + R() * 0.4; mb.set([62 * q, 80 * q, 40 * q], NL.plain); const p = mb.v(bx - dx, y - 0.04, bz - dz, 0, 1, 0, 0, 0), o = mb.v(bx + dx, y - 0.04, bz + dz, 0, 1, 0, 0, 0); mb.set([122 * q, 118 * q, 66 * q], NL.plain); mb.tri(p, mb.v(bx + Math.cos(a) * r, y + h, bz + Math.sin(a) * r, 0, 1, 0, 0, 0), o); } }
const rushTuft = (mb, x, z, R, seed, free, n = 4) => { for (let k = 0; k < n; k++) { const a = x + (R() - 0.5) * 0.9, b = z + (R() - 0.5) * 0.9; if (free(a, b, 0.2)) rushes(mb, a, b, 0.75 + R() * 0.5, seed * 9 + k); } };

// ---- poles and lines ---------------------------------------------------------------
const POLES = [], SPANS = [];
function preparePoles() {
  const q = NV.poles, near = (x, z) => POLES.find((p) => Math.hypot(p.x - x, p.z - z) < 2.5), put = (x, z, k) => { let p = near(x, z); if (!p) { const r = inNear(x, z) && roadNear(x, z, 9); if (r && r.d < r.hw + 0.7) { const f = (r.hw + 1.3) / (r.d || 1); x = r.x + (x - r.x) * f; z = r.z + (z - r.z) * f; } p = { x, z, k, dx: 0, dz: 0 }; POLES.push(p); } return p; };
  for (const l of NV.lines) { const P = l.p.map(([x, z]) => put(x, z, l.k)); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z); if (d < 3) continue; const n = Math.max(1, Math.round(d / 62)); let u = a; for (let k = 1; k <= n; k++) { const v = k === n ? b : put(lerp(a.x, b.x, k / n), lerp(a.z, b.z, k / n), l.k), e = Math.hypot(v.x - u.x, v.z - u.z) || 1; for (const o of [u, v]) { o.dx += (v.x - u.x) / e; o.dz += (v.z - u.z) / e; } SPANS.push([u, v, l.k]); u = v; } } } // long spans get the poles between them that the map leaves out
  for (let i = 0; i < q.length; i += 2) put(q[i] / 10, q[i + 1] / 10, 'power');
}
const poleTop = (p) => (p.k === 'power' ? 8.6 : 7.2);
function poleShape(mb, p) { if (!inNear(p.x, p.z) || inPlot(p.x, p.z) || houseAt(p.x, p.z, 0.4)) return; const y = groundHeight(p.x, p.z), h = poleTop(p), l = Math.hypot(p.dx, p.dz) || 1, dx = p.dx / l || 1, dz = p.dz / l; stem(mb, p.x, y - 0.3, p.z, p.x, y + h, p.z, 0.15, 0.1, '#7b6e60'); if (p.k !== 'power') return; mb.set('#7d766c', NL.wood).box(p.x, p.z, -dz, dx, 0.95, 0.06, y + h - 0.35, y + h - 0.22, 1); mb.set('#4c4f50', NL.plain); for (const o of [-0.85, 0, 0.85]) mb.box(p.x - dz * o, p.z + dx * o, dx, dz, 0.035, 0.035, y + h - 0.22, y + h - (o ? 0.04 : -0.1), 1); }
function wires(mb, [a, b, k]) {
  const ya = groundHeight(a.x, a.z) + poleTop(a), yb = groundHeight(b.x, b.z) + poleTop(b), d = Math.hypot(b.x - a.x, b.z - a.z), dx = (b.x - a.x) / d, dz = (b.z - a.z) / d, n = 7, w = 0.016; mb.set('#26292b', NL.plain);
  for (const [o, h] of k === 'power' ? [[-0.85, -0.04], [0, 0.1], [0.85, -0.04]] : [[0, -0.15]]) { const v0 = mb.nv; for (let i = 0; i <= n; i++) { const t = i / n, s = 4 * t * (1 - t) * d * 0.016, x = lerp(a.x, b.x, t) - dz * o, z = lerp(a.z, b.z, t) + dx * o, y = lerp(ya, yb, t) + h - s; mb.v(x, y - w, z, 0, 1, 0, 0, 0); mb.v(x, y + w, z, 0, 1, 0, 0, 0); } for (let i = 0; i < n; i++) { const q = v0 + i * 2; mb.tri(q, q + 2, q + 1); mb.tri(q + 1, q + 2, q + 3); mb.tri(q, q + 1, q + 2); mb.tri(q + 1, q + 3, q + 2); } }
}

// ---- car parks ----------------------------------------------------------------------
function carPark(mb, ring, i) {
  const c = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]); if (inPlot(c[0], c[1])) return; const R = mulberry32(i + 71), v0 = mb.nv; mb.set('#7a7b7c', NL.asphalt, 1); for (const [x, z] of ring) mb.v(x, landY(x, z) + 0.05, z, 0, 1, 0, x / 6, z / 6);
  for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) up3(mb, v0 + a, v0 + b, v0 + d, [ring[a], ring[b], ring[d]]);
  const f = fitFootprint(ring), r = f.rects[0], H = { U: f.U, rects: f.rects }, F = frameOf(H, { ...r, along: r.u1 - r.u0 >= r.v1 - r.v0 ? 0 : 1 }); if (F.b < 2.2) return; const rows = F.b * 2 > 13 ? [1, -1] : [1], y = landY(c[0], c[1]), n = Math.floor((F.a * 2 - 1) / 2.5);
  for (const t of rows) for (let k = 0; k <= n; k++) { const s = -n * 1.25 + k * 2.5, a = at2(F, s, F.b * t - 0.2 * t), b = at2(F, s, (F.b - Math.min(5, F.b * 2 - 0.4)) * t); if (!inPoly(a[0], a[1], ring) || !inPoly(b[0], b[1], ring)) continue; const w = 0.05, q = [[a[0] - F.ax * w, a[1] - F.az * w], [a[0] + F.ax * w, a[1] + F.az * w], [b[0] + F.ax * w, b[1] + F.az * w], [b[0] - F.ax * w, b[1] - F.az * w]]; mb.set('#d9d9d3', NL.plain, 3); const v = q.map(([x, z]) => mb.v(x, landY(x, z) + 0.056, z, 0, 1, 0, 0, 0)); up3(mb, v[0], v[1], v[2], q); up3(mb, v[0], v[2], v[3], [q[0], q[2], q[3]]);
    if (k < n && R() < 0.42) { const [x, z] = at2(F, s + 1.25, (F.b - 2.6) * t), g = R() < 0.6 ? 1 : -1; if (inPoly(x, z, ring) && !houseAt(x, z, 1.2) && !nearRoad(x, z, 1.1)) { mb.casts = 1; standCar(mb, x, z, F.bx * g, F.bz * g, pickOf(R, CARC)); mb.casts = 0; } } }
}

// ---- tiles ----------------------------------------------------------------------------
const plantTiles = {};
function* prepPlants() {
  placeTrees(); preparePoles(); for (const t of TREES) blockBox(t.x, t.z, 1, 0, 0.14, 0.14); for (const p of POLES) if (inNear(p.x, p.z)) blockBox(p.x, p.z, 1, 0, 0.12, 0.12); for (const [x, z] of WALLS.piers) blockBox(x, z, 1, 0, 0.24, 0.24); yield; const T = plantTiles, W = WALLS;
  T.wall = binTiles(W.n - 1, (i) => (W.C[i] === W.C[i + 1] && W.H[i] && W.H[i + 1] ? [(W.X[i] + W.X[i + 1]) / 2, (W.Z[i] + W.Z[i + 1]) / 2] : null)); T.pier = binTiles(W.piers.length, (i) => W.piers[i]); T.gate = binTiles(W.gates.length, (i) => W.gates[i]); yield;
  T.tree = binTiles(TREES.length, (i) => [TREES[i].x, TREES[i].z]); T.pole = binTiles(POLES.length, (i) => (inNear(POLES[i].x, POLES[i].z) ? [POLES[i].x, POLES[i].z] : null)); T.span = binTiles(SPANS.length, (i) => { const [a, b] = SPANS[i], x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; return inNear(a.x, a.z) && inNear(b.x, b.z) ? [x, z] : null; });
  const P = T.stream = Array.from({ length: TILES * TILES }, () => []); STREAMS.forEach((S, s) => S.pts.forEach(([x, z], i) => { if (i && inNear(x, z)) P[tileOf(x, z)].push([s, i]); })); T.park = binTiles(NV.parking.length, (i) => NV.parking[i][0]); yield;
}
// the far doubles of walls and trees: two slopes of a low ridge and simple crowns, small enough to vanish inside the near ones
function farThings(mb, inside) {
  const { X, Z, H, C, S, n } = WALLS;
  for (let i = 0; i < n - 1; i++) {
    if (!H[i] || !H[i + 1] || C[i] !== C[i + 1]) continue; let j = i + 1; while (j < n - 1 && j - i < 5 && C[j + 1] === C[i] && H[j + 1] && Math.abs((X[j + 1] - X[i]) * (Z[j] - Z[i]) - (Z[j + 1] - Z[i]) * (X[j] - X[i])) < 0.12 * Math.hypot(X[j + 1] - X[i], Z[j + 1] - Z[i])) j++;
    if (inside((X[i] + X[j]) / 2, (Z[i] + Z[j]) / 2)) { const l = Math.hypot(X[j] - X[i], Z[j] - Z[i]) || 1, nx = -(Z[j] - Z[i]) / l * 0.2, nz = (X[j] - X[i]) / l * 0.2, y0 = groundHeight(X[i], Z[i]), y1 = groundHeight(X[j], Z[j]), st = S[i], h = Math.min(H[i], H[j]) - 0.14; mb.set(st === 0 ? STONEC[C[i] % 5] : st === 1 ? '#d9d7cf' : HEDGEC[C[i] % 3], st === 2 ? NL.leaf : st ? NL.render : NL.dry); const w = st === 1 ? 0.3 : 1; for (const s of [w, -w]) { const f = [[X[i] + nx * s, y0 - 0.5, Z[i] + nz * s], [X[j] + nx * s, y1 - 0.5, Z[j] + nz * s], [X[j], y1 + h, Z[j]], [X[i], y0 + h, Z[i]]]; mb.face(s > 0 ? f : f.reverse()); } }
    i = j - 1;
  }
  for (const t of TREES) if (inside(t.x, t.z)) plantTree(mb, t, true);
}
TILE_PARTS.push((mb, t) => { const T = plantTiles; for (const i of T.wall[t.id]) wallPiece(mb, i); for (const i of T.pier[t.id]) { const [x, z, st] = WALLS.piers[i], [dx, dz] = wallDir(WALLS.piers[i][3]), y = landY(x, z); if (st === 2) continue; mb.set(st ? '#eceae3' : '#94918a', st ? NL.render : NL.dry).box(x, z, dx, dz, 0.24, 0.24, y - 0.3, y + 1.3, 2); mb.set('#b9b7ae', NL.conc).box(x, z, dx, dz, 0.29, 0.29, y + 1.3, y + 1.38, 2); } for (const i of T.gate[t.id]) fieldGate(mb, ...WALLS.gates[i]); });
TILE_PARTS.push((mb, t) => {
  const T = plantTiles, R = mulberry32(t.id * 31 + 5), free = (x, z, m) => !inPlot(x, z) && !nearRoad(x, z, m) && !houseAt(x, z, m + 0.3) && !driveAt(x, z, m) && !yardAt(x, z, m), k = IS_TOUCH ? 0.5 : 1;
  for (const i of T.tree[t.id]) plantTree(mb, TREES[i], false); for (const i of T.pole[t.id]) poleShape(mb, POLES[i]); mb.casts = 0; for (const i of T.span[t.id]) wires(mb, SPANS[i]); for (const i of T.park[t.id]) carPark(mb, NV.parking[i], i); mb.casts = 1;
  for (const i of T.wall[t.id]) if (WALLS.S[i] === 0 && ((i * 2654435761) >>> 0) / 4294967296 < 0.042 * k) { const [dx, dz] = wallDir(i), s = 0.6 + R() * 0.75, o = (0.55 + s * 0.4) * (R() < 0.5 ? 1 : -1), x = WALLS.X[i] - dz * o, z = WALLS.Z[i] + dx * o; if (free(x, z, s * 0.9) && fineCell(x, z) < 0) bush(mb, x, z, s, i); } // bushes and gorse in the shelter of the walls
  mb.casts = 0; for (const [s, i] of T.stream[t.id]) { // wet earth along the water, with rushes; beside the school the bank is a stepped one without it (38-stream.js)
    const S = STREAMS[s], a = S.pts[i - 1], b = S.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, own = b[0] > 95 && b[0] < 150 && b[1] < 42 && b[1] > -126, m = Math.max(1, Math.round(l / 2)); if (landY(b[0], b[1]) < SEA_Y + 0.5) continue;
    for (const sg of [1, -1]) {
      mb.set('#4d4835', NL.gravel, 1); let pr = null; for (let j = 0; j <= m; j++) { const u = j / m, x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), hw = own ? 1.3 : channel(S, x, z)[2] * 1.55 + 0.35, P = [hw - 0.35, hw + 0.45 + 0.2 * Math.sin((i + u) * 2.1 + sg)].map((o) => { const px = x + nx * o * sg, pz = z + nz * o * sg; return mb.v(px, landY(px, pz) + 0.035, pz, 0, 1, 0, px / 2, pz / 2); }), ok = !nearRoad(x, z, 0.3) && !(own && z < 30 && z > BANK.z0) && !NV.lakes.some((L) => inPoly(x, z, L.p)); if (pr && ok) { if (sg > 0) { mb.tri(pr[0], pr[1], P[0]); mb.tri(P[0], pr[1], P[1]); } else { mb.tri(pr[0], P[0], pr[1]); mb.tri(P[0], P[1], pr[1]); } } pr = ok ? P : null; }
      for (let q = 0; q < 2; q++) if (R() < 0.75 * k) { const u = R(), [w, , bw] = channel(S, b[0], b[1]), o = (bw * 1.55 + 0.5 + R() * R() * (w - bw)) * sg; rushTuft(mb, lerp(a[0], b[0], u) + nx * o, lerp(a[1], b[1], u) + nz * o, R, i * 7 + q, free, 2 + Math.floor(R() * 3)); }
    }
  }
  for (let q = 0; q < 14 * k; q++) { const x = t.x0 + R() * TILE, z = t.z0 + R() * TILE, c = groundTint(x, z); if (c[0] < c[1] * 0.86 || fineCell(x, z) >= 0 || landY(x, z) < SEA_Y + 3) continue; for (let j = 0; j < 5; j++) rushTuft(mb, x + (R() - 0.5) * 14, z + (R() - 0.5) * 14, R, q * 50 + j, free, 3); } // rushes in the poorer fields
  const w = WGRID.near_water, shore = w && [0, 0.5, 1].some((a) => [0, 0.5, 1].some((b) => Math.abs(w.at(t.x0 + a * TILE, t.z0 + b * TILE)) < 180)), sand = shore ? NV.coast.filter((l) => l.k === 'beach' || l.k === 'sand') : []; // boulders, slabs and stones along the shore, a few in the rough ground
  for (let q = 0; q < (shore ? 1500 : 90) * k; q++) {
    const x = t.x0 + R() * TILE, z = t.z0 + R() * TILE, d = w ? w.at(x, z) : 99; if (d > -11 && d < 15 && landY(x, z) < SEA_Y + 4.5) { if (d > 5 && R() < 0.5 || sand.some((l) => inPoly(x, z, l.p)) && R() < 0.93) continue; } else if (q > 90 || d < 20 || R() > 0.12 || groundTint(x, z)[0] < groundTint(x, z)[1] * 0.98) continue; if (!free(x, z, 0.8)) continue;
    const y = landY(x, z), big = R() < 0.07 && d < 15, s = big ? 1.6 + R() * 2.2 : 0.22 + R() * R() * R() * 1.5, wet = d < 0 ? 0.72 : 1, c = rgbOf(R() < 0.5 ? '#a19d93' : '#8b8881').map((v) => v * wet); mb.casts = big ? 1 : 0; lump(mb, x, y + (big ? 0.02 : 0.1) * s, z, s * (0.8 + R() * 0.6), s * (big ? 0.26 : 0.52), s, c, NL.conc, q * 3 + t.id, big ? 1 : 0, 0.4, null, -0.3);
  }
  mb.casts = 1;
});

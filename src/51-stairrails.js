// ---- balustrades, handrails and skirtings of the stairs of the new building (data: STAIRS in trace/upper.py) ----
// Flights: handrail 0.9 m above the line over the step edges. On an open side it runs from newel to newel over bars 11 cm apart (glass in the
// atrium); along a wall it sits on brackets, goes on level past the first and last step and is turned into the wall. Landings: 1.1 m.
// Flight f: f[9] the open side (-1 the low one, 1 the high one, 2 both, 0 none), f[10] the underside of a wall that stands over the open side.
const stairWallAt = (y, x, z) => BLD.levels.some((L) => L.y <= y + 0.05 && y < L.y + 3.9 && L.coll.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]));
const stairWindowAt = (y, ns, line, a) => BLD.levels.some((L) => (L.windows || []).some((w) => (w.dir === 'N' || w.dir === 'S') === ns && Math.abs(w.plane - line) < 0.8 && a > w.a0 - 0.08 && a < w.a1 + 0.08 && y > w.sill - 0.1 && y < w.head + 0.1));
function stairRails(P, st) {
  const g = P.g('rail'), sk = P.g('skirting'), glass = st.rails === 'glass', posts = new Map(), R = 0.021;
  const stick = (x, z, ya, yb, h, top = false) => g.box(x - h, x + h, ya, yb, z - h, z + h, undefined, { top });
  const newel = (p, y) => posts.set([p.x.toFixed(2), p.z.toFixed(2), y.toFixed(2)].join(), [p.x, p.z, y]);
  const up = (p, h) => p.clone().setY(p.y + h), mix = (a, b, t) => a.clone().lerp(b, t);
  // between two posts: A and B on the floor or on the line over the step edges, the handrail h above them
  const infill = (A, B, h) => {
    const d = B.clone().sub(A), n = Math.max(1, Math.ceil(Math.hypot(d.x, d.z) / 0.11)), U = d.clone().normalize(), N = V3(-d.z, 0, d.x).normalize();
    if (glass) { P.g('railGlass').face([up(A, 0.06), up(B, 0.06), up(B, h - 0.06), up(A, h - 0.06)], 1, mix(A, B, 0.5).addScaledVector(N, 5)); return; }
    g.obox(up(mix(A, B, 0.5), 0.07), U, N, d.length() / 2, 0.01, 0.012);
    for (let k = 1; k < n; k++) { const p = mix(A, B, k / n); stick(p.x, p.z, p.y + 0.07, p.y + h, 0.007); }
  };
  for (const [x0, x1, z0, z1, ax, dir, y0, y1, n, open = 0, over] of st.flights) {
    const Z = ax === 'z', run = Z ? z1 - z0 : x1 - x0, rise = (y1 - y0) / n, tread = run / (n - 1), H = 0.88, edge = (s) => y0 + rise * (1 + s / tread);
    const sAt = (s) => (Z ? (dir > 0 ? z0 + s : z1 - s) : (dir > 0 ? x0 + s : x1 - s)), at = (s, w, y) => (Z ? V3(w, y, sAt(s)) : V3(sAt(s), y, w));
    for (const sd of [-1, 1]) {
      const W = Z ? (sd < 0 ? x0 : x1) : (sd < 0 ? z0 : z1), balustrade = open === 2 || open === sd, w = W - sd * (balustrade ? 0.05 : 0.07);
      const onWall = (sa) => { // brackets from sa to the top; none on a window
        for (let k = 0, m = Math.max(1, Math.round((run - sa) / 1.05)); k < m; k++) {
          const s = sa + ((run - sa) * (k + 0.5)) / m, y = edge(s) + H - 0.055, q = at(s, w, y); if (stairWindowAt(y, !Z, W, sAt(s))) continue;
          stick(q.x, q.z, y - 0.007, y + 0.04, 0.007); if (Z) g.box(w, W, y - 0.007, y + 0.007, q.z - 0.007, q.z + 0.007); else g.box(q.x - 0.007, q.x + 0.007, y - 0.007, y + 0.007, w, W);
        }
      };
      const past = (s1, sgn, y) => { let e = 0.3; while (e > 0.01 && ![0, 0.15, 0.32].every((t) => stairWallAt(y + 0.5, ...((q) => [q.x, q.z])(at(s1 + sgn * Math.min(e + 0.02, t), W + sd * 0.05, 0))))) e -= 0.05; return Math.max(0, e); };
      const wallEnd = (line) => { // level piece past the step, turned into the wall
        for (let i = 0; i + 1 < line.length; i++) if (line[i].distanceTo(line[i + 1]) > 0.01) tube(g, line[i], line[i + 1], R, 8);
        for (const p of line.ends) tube(g, p, Z ? V3(W, p.y, p.z) : V3(p.x, p.y, W), R, 8);
      };
      const slope = (sa) => { // skirting that follows the steps
        const t = W - sd * 0.012, ya = (s) => edge(s) + 0.1, yb = (s) => edge(s) - 0.2, ins = at(run / 2, W + sd, (y0 + y1) / 2);
        sk.face([at(sa, t, yb(sa)), at(run, t, yb(run)), at(run, t, ya(run)), at(sa, t, ya(sa))], undefined, ins);
        sk.face([at(sa, W, ya(sa)), at(run, W, ya(run)), at(run, t, ya(run)), at(sa, t, ya(sa))], undefined, ins.clone().setY(-9));
      };
      if (balustrade) {
        const end = over ? Math.min(run, ((over - y0) / rise - 1) * tread) : run + 0.05, m = Math.ceil((end + 0.05) / 1.25), s = (k) => -0.05 + ((end + 0.05) * k) / m, last = over ? run : end;
        newel(at(-0.05, w, 0), y0); if (!over) newel(at(end, w, 0), y1);
        tube(g, at(-0.05, w, edge(-0.05) + H), at(last, w, edge(last) + H), R, 8);
        for (let k = 1; k < m + (over ? 1 : 0); k++) { const q = at(s(k), w, 0); stick(q.x, q.z, y0 + rise * Math.min(n, Math.max(1, Math.ceil(s(k) / tread))) - 0.01, edge(s(k)) + H, 0.018); }
        for (let k = 0; k < m; k++) infill(at(s(k), w, edge(s(k))), at(s(k + 1), w, edge(s(k + 1))), H);
        if (over) { const e = past(run, 1, y1), line = [at(run, w, y1 + H), at(run + e, w, y1 + H)]; line.ends = [line[1]]; wallEnd(line); onWall(end); slope(end); }
      } else {
        const ea = past(-tread, -1, Math.max(y0, y0)), eb = past(run, 1, y1), line = [at(-tread - Math.min(ea, 0.12), w, y0 + H), at(-tread, w, y0 + H), at(run, w, y1 + H), at(run + eb, w, y1 + H)];
        line.ends = [line[0], line[3]]; wallEnd(line); onWall(0); slope(-tread);
      }
    }
  }
  for (const [ax, az, bx, bz, y, gate] of st.guards || []) { // along the open edge of a landing
    const A = V3(ax, y, az), B = V3(bx, y, bz), len = A.distanceTo(B), m = Math.max(1, Math.ceil(len / 1.25)), U = B.clone().sub(A).normalize(), free = (p, k) => !stairWallAt(y + 0.5, p.x + U.x * k, p.z + U.z * k);
    if (gate) { // shut gate: its own frame between two posts, latch on the B side
      const a = A.clone().addScaledVector(U, 0.05), b = B.clone().addScaledVector(U, -0.05), q = b.clone().addScaledVector(U, -0.07); newel(A, y); newel(B, y);
      for (const p of [a, b]) stick(p.x, p.z, y + 0.09, y + 1.08, 0.015); for (const h of [0.1, 1.07]) tube(g, up(a, h), up(b, h), 0.018, 8); infill(up(a, 0.03), up(b, 0.03), 1.02);
      g.box(q.x - 0.045, q.x + 0.045, y + 0.9, y + 1.0, q.z - 0.03, q.z + 0.03); continue;
    }
    if (free(A, -0.08)) newel(A, y); if (free(B, 0.08)) newel(B, y);
    tube(g, up(A, 1.08), up(B, 1.08), R, 8);
    for (let k = 1; k < m; k++) { const p = mix(A, B, k / m); stick(p.x, p.z, y, y + 1.08, 0.018); }
    for (let k = 0; k < m; k++) infill(mix(A, B, k / m), mix(A, B, (k + 1) / m), 1.08);
  }
  for (const [x, z, y] of posts.values()) stick(x, z, y - 0.01, y + 1.12, 0.024, true);
  for (const [ax, az, bx, bz, y] of st.bars || []) { // two rails before the low place under a half landing: only in the way of people below
    const A = V3(ax, y, az), B = V3(bx, y, bz), m = Math.max(1, Math.round(A.distanceTo(B) / 1.1));
    for (const h of [1.0, 0.55]) tube(g, up(A, h), up(B, h), R, 8);
    for (let k = 0; k <= m; k++) { const p = mix(A, B, k / m); if (k && k < m || !stairWallAt(y + 0.5, p.x + (k ? 0.08 : -0.08) * Math.sign(bx - ax), p.z)) stick(p.x, p.z, y, y + 1.0, 0.02); }
    LOW_COLL.push([Math.min(ax, bx), Math.max(ax, bx), Math.min(az, bz) - 0.04, Math.max(az, bz) + 0.04]);
  }
  landingSkirting(sk, st);
  for (const [x0, x1, z0, z1, y, ya, yb] of st.walls || []) {
    if (z1 - z0 < x1 - x0) { sk.box(x0, x1, y, y + 0.1, z0 - 0.012, z1 + 0.012); continue; }
    const c = (h) => z0 + ((h - ya) / (yb - ya)) * (z1 - z0), lim = c(y + 0.1), a = yb > ya ? Math.max(z0, lim) : z0, b = yb > ya ? z1 : Math.min(z1, lim);
    if (b - a > 0.05) sk.box(x0 - 0.012, x1 + 0.012, y, y + 0.1, yb > ya ? a : a - 0.012, yb > ya ? b + 0.012 : b); // round the high end as well
  }
}
// level skirting: along the walls of the landings and the foot of the walls under the flights; round the half landing of the old stair tower
const UNDER_TOWER = [[70.55, 73.15, -32, -30.85, 0], ['c', 70.55, -32.1, 1.25, 0]]; // the floor below its second flight and its half landing
function landingSkirting(sk, st) {
  const lands = st.id === 'TWR' ? [...st.landings, ...UNDER_TOWER] : st.landings;
  for (const L of BLD.levels) for (const [dir, line, a0, a1, ivs, mi] of L.faces) {
    if (BLD.mats[mi] !== 'int:stair' && BLD.mats[mi] !== 'int:ramp') continue;
    const ns = dir === 'N' || dir === 'S', nrm = dir === 'N' || dir === 'W' ? 1 : -1;
    for (const [x0, x1, z0, z1, y] of lands) {
      if (x0 === 'c') continue;
      const [lo, hi, e] = ns ? [x0, x1, nrm > 0 ? z0 : z1] : [z0, z1, nrm > 0 ? x0 : x1], a = Math.max(a0, lo), b = Math.min(a1, hi);
      if (b - a < 0.03 || Math.abs(e - line) > 0.06 || !ivs.some(([p, q]) => p <= y + 0.02 && q >= y + 0.12)) continue;
      const w = [Math.min(line, line + nrm * 0.012), Math.max(line, line + nrm * 0.012)];
      if (ns) sk.box(a, b, y, y + 0.1, w[0], w[1]); else sk.box(w[0], w[1], y, y + 0.1, a, b);
    }
  }
  for (const [c, cx, cz, r, y] of lands) {
    if (c !== 'c') continue;
    const at = (k, q, h) => { const a = Math.PI * (0.5 + k / 30); return V3(cx + Math.cos(a) * q, y + h, cz + Math.sin(a) * q); }, i = r - 0.012;
    for (let k = 0; k < 30; k++) {
      sk.face([at(k, i, 0), at(k + 1, i, 0), at(k + 1, i, 0.1), at(k, i, 0.1)], undefined, at(k + 0.5, r + 0.4, 0.05));
      sk.face([at(k, i, 0.1), at(k + 1, i, 0.1), at(k + 1, r, 0.1), at(k, r, 0.1)], undefined, V3(cx, -9, cz));
    }
  }
}

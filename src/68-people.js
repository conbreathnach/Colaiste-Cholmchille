// ---------------------------------------------------------------------------
// Figures: pupils and staff. One smooth low-poly figure whose shape, clothes, hair, pose and colours are read from three
// small data textures, so hundreds of different people cost one draw call per level of detail.
//   shape texture  body, hair, bag and held-item variants: per vertex the offset from its joint, normal and shading
//   pose texture   per person 15 bones: rotation (quaternion), joint position and size; then where the person is
//   who texture    per person: which variants, which atlas cells, and the colour of every zone (skin, jumper, tie ...)
// Local axes: +z = the way the person faces, +x = their left, y up; metres, for a figure 1.70 m tall (scaled per person).
// ---------------------------------------------------------------------------
const BN = { hips: 0, chest: 1, head: 2, uaL: 3, faL: 4, haL: 5, uaR: 6, faR: 7, haR: 8, thL: 9, snL: 10, ftL: 11, thR: 12, snR: 13, ftR: 14 };
const NBONE = 15, POSE_W = NBONE * 2 + 2, WHO_W = 15, SHAPE_W = 1024;
const LIMB = { ua: 0.284, fa: 0.246, th: 0.397, sn: 0.41, an: 0.078, hip: 0.885, chest: 1.06, sho: 1.392, neck: 1.475 };
// zones a vertex can belong to; every person has a colour for each
const ZN = { skin: 0, hair: 1, top: 2, collar: 3, sleeve: 4, bottom: 5, shin: 6, shoe: 7, bag: 8, held: 9 }, NZONE = 10;
// which atlas cell a vertex looks into (the person's own offset is added)
const UVK = { none: 0, face: 1, torso: 2, sleeve: 3, leg: 4, shoe: 5, hair: 6, bag: 7 };

// ---- body variants ----------------------------------------------------------------------------------------------
// sh / hp: shoulder and hip joint from the middle; w, hw, bw: chest, hip and waist width; bust; f: female head and hands;
// short: T-shirt sleeves; leg: cut of the trousers; skirt: hem height; sit: the skirt lies over the lap
const BODY = [
  { id: 'boy', sh: 0.168, hp: 0.088, w: 1, hw: 1, bw: 1, bust: 0, leg: 'trousers' },
  { id: 'girlSkirt', f: 1, sh: 0.153, hp: 0.086, w: 0.925, hw: 1.01, bw: 0.95, bust: 0.014, leg: 'slim', skirt: 0.5 },
  { id: 'girlSkirtSit', f: 1, sh: 0.153, hp: 0.086, w: 0.925, hw: 1.01, bw: 0.95, bust: 0.014, leg: 'slim', skirt: 0.5, sit: 1 },
  { id: 'girlTrousers', f: 1, sh: 0.153, hp: 0.087, w: 0.925, hw: 1.0, bw: 0.95, bust: 0.014, leg: 'trousers' },
  { id: 'boyPE', sh: 0.167, hp: 0.088, w: 0.985, hw: 0.97, bw: 0.98, bust: 0, leg: 'shorts', short: 1, crew: 1 },
  { id: 'girlPE', f: 1, sh: 0.152, hp: 0.086, w: 0.9, hw: 0.98, bw: 0.9, bust: 0.016, leg: 'slim', short: 1, crew: 1 },
  { id: 'man', sh: 0.182, hp: 0.09, w: 1.08, hw: 1.03, bw: 1.12, bust: 0, leg: 'trousers', adult: 1 },
  { id: 'manBig', sh: 0.187, hp: 0.092, w: 1.14, hw: 1.08, bw: 1.26, bust: 0, leg: 'trousers', adult: 1 },
  { id: 'woman', f: 1, sh: 0.16, hp: 0.09, w: 0.97, hw: 1.07, bw: 0.98, bust: 0.026, leg: 'trousers', adult: 1 },
  { id: 'womanSkirt', f: 1, sh: 0.16, hp: 0.09, w: 0.97, hw: 1.07, bw: 0.96, bust: 0.026, leg: 'slim', skirt: 0.4, adult: 1 },
  { id: 'womanSkirtSit', f: 1, sh: 0.16, hp: 0.09, w: 0.97, hw: 1.07, bw: 0.96, bust: 0.026, leg: 'slim', skirt: 0.4, sit: 1, adult: 1 },
  { id: 'coat', sh: 0.19, hp: 0.092, w: 1.19, hw: 1.15, bw: 1.3, bust: 0, leg: 'trousers', adult: 1 },
];
const bodyId = (id) => BODY.findIndex((b) => b.id === id);
const bindJoints = (T) => [[0, 0.915, 0], [0, LIMB.chest, -0.005], [0, LIMB.neck, -0.012],
  [T.sh, LIMB.sho, -0.012], [T.sh, LIMB.sho - LIMB.ua, -0.012], [T.sh, LIMB.sho - LIMB.ua - LIMB.fa, -0.012],
  [-T.sh, LIMB.sho, -0.012], [-T.sh, LIMB.sho - LIMB.ua, -0.012], [-T.sh, LIMB.sho - LIMB.ua - LIMB.fa, -0.012],
  [T.hp, LIMB.hip, 0], [T.hp, LIMB.hip - LIMB.th, 0], [T.hp, LIMB.an, 0], [-T.hp, LIMB.hip, 0], [-T.hp, LIMB.hip - LIMB.th, 0], [-T.hp, LIMB.an, 0]];

// ---- atlas layout (logical 1024 x 1024 px) -------------------------------------------------------------------------
const ATL = {
  S: 1024, blank: [0.998, 0.002],
  face: [0, 0, 128, 176], torso: [0, 352, 128, 160], // back views sit in the row below the fronts
  sleeve: [0, 672, 64, 160], leg: [320, 672, 64, 192], shoe: [704, 672, 128, 64],
  hair: [704, 740, 128, 128], /* plain cloth: the empty cell below it */ shade: [576, 868, 112, 150], bag: [0, 836, 192, 186], hand: [200, 836, 64, 96], skirt: [320, 868, 256, 150], ear: [272, 836, 40, 56],
};
// cell units (0..1 across, 0..1 up) to texture coordinates of the first cell of a set
const cellUV = (cell, u, v) => [(cell[0] + 2 + clamp(u, 0, 1) * (cell[2] - 4)) / ATL.S, 1 - (cell[1] + 2 + (1 - clamp(v, 0, 1)) * (cell[3] - 4)) / ATL.S];

// ---- geometry collector: grids of points with smooth normals ------------------------------------------------------
class FigGeo {
  constructor() { this.off = []; this.w = []; this.nor = []; this.ao = []; this.pos = []; this.uv = []; this.bind = []; this.idx = []; this.grids = []; }
  get n() { return this.ao.length; }
  // P[row][col] = [x,y,z]. o.J: joints; o.rows[r] = {b: [boneA, boneB, share of B], z: zone, k: cell kind (0 = plain), ao};
  // o.bone(p, r, c): per-vertex bones instead; o.wrap false = open sheet, o.mirror = its edges lie on the middle plane;
  // o.runs: [first col, last col, cell kind, (r, c, p) => uv]. Zone and kind of a row count for the band up to the next row.
  grid(P, o) {
    const R = P.length, C = P[0].length, wrap = o.wrap !== false, N = [];
    const at = (r, c) => {
      if (wrap) return P[r][(c + C) % C];
      if (o.mirror && (c < 0 || c > C - 1)) { const q = P[r][c < 0 ? -c : 2 * (C - 1) - c]; return [-q[0], q[1], q[2]]; }
      return P[r][clamp(c, 0, C - 1)];
    };
    const cen = P.map((row) => { const m = [0, 0, 0]; for (const q of row) for (let k = 0; k < 3; k++) m[k] += q[k] / C; return m; });
    const all = [0, 1, 2].map((k) => cen.reduce((s, m) => s + m[k] / R, 0));
    let sign = 0;
    for (let r = 0; r < R; r++) {
      N.push([]);
      for (let c = 0; c < C; c++) {
        const a = at(r, c + 1), b = at(r, c - 1), d = P[Math.min(R - 1, r + 1)][c], e = P[Math.max(0, r - 1)][c], p = P[r][c];
        const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = d[0] - e[0], vy = d[1] - e[1], vz = d[2] - e[2];
        let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        const l = Math.hypot(n[0], n[1], n[2]), w = wrap ? cen[r] : all;
        if (l < 1e-9) n = null; else { n = [n[0] / l, n[1] / l, n[2] / l]; sign += Math.sign(n[0] * (p[0] - w[0]) + n[1] * (p[1] - w[1]) + n[2] * (p[2] - w[2])); }
        N[r].push(n);
      }
    }
    const flip = sign < 0;
    this.grids.push({ v: this.n, i: this.idx.length, solid: Math.abs(sign) > R * C * 0.3 });
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (N[r][c]) { if (flip) N[r][c] = [-N[r][c][0], -N[r][c][1], -N[r][c][2]]; continue; }
      const m = cen[r === 0 ? Math.min(R - 1, 1) : r - 1], d = [P[r][c][0] - m[0], P[r][c][1] - m[1], P[r][c][2] - m[2]], l = Math.hypot(...d); // a pole: straight out
      N[r][c] = l > 1e-9 ? [d[0] / l, d[1] / l, d[2] / l] : [0, 1, 0];
    }
    const runs = o.runs || [[0, wrap ? C : C - 1, UVK.none, null]];
    let r0 = 0;
    while (r0 < R - 1) { // stretches of bands with the same zone and cell; vertices on their borders are doubled
      const z = o.rows[r0].z, k0 = o.rows[r0].k;
      let r1 = r0; while (r1 < R - 1 && o.rows[r1].z === z && o.rows[r1].k === k0) r1++;
      for (const [c0, c1, kind, uvf] of runs) {
        const base = this.n, w = c1 - c0 + 1;
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
          const cc = wrap ? c % C : c, p = P[r][cc], row = o.rows[r], b = o.bone ? o.bone(p, r, cc) : row.b, J = o.J[b[1]], n = N[r][cc];
          this.off.push(p[0] - J[0], p[1] - J[1], p[2] - J[2]); this.pos.push(p[0], p[1], p[2]); this.nor.push(n[0], n[1], n[2]);
          this.ao.push((row.ao ?? 1) * (o.ao ? o.ao(r, cc, p, n) : 1));
          const t = uvf && k0 !== 0 ? uvf(r, c, p) : null;
          this.w.push(b[2]); this.bind.push(b[0], b[1], z, t ? (k0 ?? kind) : UVK.none);
          this.uv.push(t ? t[0] : ATL.blank[0], t ? t[1] : ATL.blank[1]);
        }
        for (let r = 0; r < r1 - r0; r++) for (let c = 0; c < w - 1; c++) {
          const a = base + r * w + c, b = a + 1, d = a + w, e = d + 1;
          if (flip) this.idx.push(a, e, b, a, d, e); else this.idx.push(a, b, e, a, e, d);
        }
      }
      r0 = r1;
    }
    return this;
  }
}
const lut = (tab, x) => { // piecewise linear table [[x, y], ...]
  if (x <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, u] = tab[i - 1], [b, v] = tab[i]; return u + ((v - u) * (x - a)) / (b - a); }
  return tab[tab.length - 1][1];
};
const RAD = Math.PI / 180;
const sideDeg = (deg) => Math.abs(((deg + 540) % 360) - 180); // angle from the front, 0..180, on either side
// point on a rounded cross-section (0 = front, 90 = left): half-width a, front depth f, back depth b, squareness n (2 = ellipse)
function ovalPt(deg, a, f, b, n = 2, xc = 0, zc = 0) {
  const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD), e = 2 / n;
  return [xc + a * Math.sign(s) * Math.abs(s) ** e, zc + (c >= 0 ? f : b) * Math.sign(c) * Math.abs(c) ** e];
}

// ---- the body --------------------------------------------------------------------------------------------------------
// y, a: half-width, f / b: front and back depth, n: squareness, zc: shift; the hem of the top overlaps the trousers
function torsoRows(T) {
  const F = T.f, w = T.w, h = T.hw, b = T.bw, HI = [BN.hips, BN.hips, 0], CH = [BN.chest, BN.chest, 0], B = ZN.bottom, U = ZN.top;
  const hw = (F ? 0.164 : 0.158) * h * (T.leg === 'slim' && !T.skirt ? 0.96 : 1), hb = F ? 0.124 : 0.116, belly = 0.6 + 0.4 * b;
  return [
    { y: 0.8, a: 0.055, f: 0.05, b: 0.055, n: 2, zc: 0, b3: HI, z: B, ao: 0.6 },
    { y: 0.835, a: hw * 0.8, f: 0.088, b: 0.102, n: 2.3, zc: 0, b3: HI, z: B, ao: 0.7 },
    { y: 0.885, a: hw, f: 0.1, b: hb, n: 2.4, zc: 0, b3: HI, z: B, ao: 0.85 },
    { y: 0.93, a: hw * 0.99, f: 0.1, b: hb * 0.96, n: 2.4, zc: 0, b3: HI, z: U, ao: 0.62 },
    { y: 0.918, a: hw + 0.008, f: 0.1 * belly + 0.008, b: hb + 0.008, n: 2.4, zc: 0, b3: HI, z: U, ao: 0.86 },
    { y: 0.968, a: 0.153 * h, f: 0.103 * belly, b: 0.112, n: 2.4, zc: 0, b3: HI, z: U },
    { y: 1.06, a: (F ? 0.136 : 0.141) * b, f: 0.099 * b, b: F ? 0.09 : 0.097, n: 2.35, zc: -0.002, b3: [BN.hips, BN.chest, 0.5], z: U },
    { y: 1.16, a: (F ? 0.138 : 0.145) * (w * 0.6 + b * 0.4), f: 0.102 * (0.5 + 0.5 * b), b: 0.098, n: 2.4, zc: -0.004, b3: CH, z: U },
    { y: 1.262, a: 0.1525 * w, f: 0.108 * (0.6 + 0.4 * w), b: 0.105, n: 2.5, zc: -0.006, b3: CH, z: U },
    { y: 1.335, a: 0.159 * w, f: 0.104 * (0.6 + 0.4 * w), b: 0.107, n: 2.6, zc: -0.008, b3: CH, z: U },
    { y: 1.394, a: T.sh * 1.0, f: 0.086, b: 0.095, n: 2.6, zc: -0.01, b3: CH, z: U },
    { y: 1.43, a: T.sh * 0.68, f: 0.065, b: 0.076, n: 2.4, zc: -0.012, b3: CH, z: U },
    { y: 1.458, a: F ? 0.064 : 0.07, f: 0.053, b: 0.062, n: 2, zc: -0.013, b3: CH, z: U, ao: 0.85 },
  ];
}
function torsoPt(T, row, deg, i) {
  let [x, z] = ovalPt(deg, row.a, row.f, row.b, row.n, 0, row.zc);
  const d = sideDeg(deg);
  if (T.bust && i >= 7 && i <= 9) z += T.bust * [0.35, 1, 0.3][i - 7] * Math.exp(-(((d - 30) / 24) ** 2));
  if (i === 8 || i === 9) z -= 0.006 * Math.exp(-(((d - 148) / 16) ** 2)); // shoulder blades
  return [x, row.y, z];
}
// head rings: height above the chin, half-width, front, back, middle, squareness
const HEAD = [
  [0.001, 0, 0.05, 0.04, 0.045, 2], [0.006, 0.033, 0.079, 0.0, 0.035, 2.1], [0.021, 0.05, 0.0865, -0.045, 0.018, 2.15], [0.038, 0.0585, 0.0825, -0.062, 0.008, 2.15],
  [0.05, 0.0625, 0.0865, -0.072, 0.003, 2.2], [0.066, 0.0655, 0.0858, -0.082, 0, 2.2], [0.079, 0.068, 0.0865, -0.088, -0.003, 2.2], [0.096, 0.0705, 0.086, -0.094, -0.005, 2.2],
  [0.113, 0.0715, 0.0835, -0.098, -0.006, 2.25], [0.132, 0.0735, 0.0905, -0.0995, -0.006, 2.3], [0.155, 0.0745, 0.09, -0.097, -0.005, 2.25], [0.178, 0.071, 0.081, -0.089, -0.004, 2.15],
  [0.2, 0.0595, 0.0615, -0.071, -0.004, 2.05], [0.216, 0.0385, 0.036, -0.045, -0.004, 2], [0.2255, 0, -0.004, -0.004, -0.004, 2]];
const CHIN = 1.475, CROWN = 0.2255;
function skullPt(deg, y) { // the bare skull at height y above the chin (hair is laid over it)
  let i = 1; while (i < HEAD.length - 1 && HEAD[i][0] < y) i++;
  const A = HEAD[i - 1], B = HEAD[i], t = clamp((y - A[0]) / (B[0] - A[0]), 0, 1), k = i === HEAD.length - 1 ? 1 - Math.sqrt(1 - t) : t; // the crown is round
  const v = (j) => A[j] + (B[j] - A[j]) * k, c = v(4), [x, z] = ovalPt(deg, v(1), v(2) - c, c - v(3), v(5), 0, c);
  return [x, y, z];
}
function headPt(T, deg, row) {
  const [y, a, f, b, c, n] = row, jaw = T.f ? lut([[0, 0.9], [0.05, 0.94], [0.1, 0.985], [0.12, 1]], y) : T.adult ? lut([[0, 1.12], [0.04, 1.06], [0.1, 1.01], [0.12, 1]], y) : lut([[0, 0.96], [0.05, 0.97], [0.1, 1], [0.12, 1]], y);
  let [x, z] = ovalPt(deg, a * jaw, f - c, c - b, n, 0, c);
  const d = sideDeg(deg), g = (m, s) => Math.exp(-(((d - m) / s) ** 2));
  const nose = lut([[0.05, 0], [0.066, 0.006], [0.0745, 0.0165], [0.081, 0.021], [0.096, 0.0145], [0.113, 0.006], [0.132, 0]], y) * (T.adult ? 1.12 : T.f ? 0.88 : 0.95);
  z += nose * g(0, 7) + nose * 0.42 * (y < 0.09 ? 1 : 0.35) * g(9, 5);
  z += lut([[0.096, 0], [0.113, -0.0055], [0.13, 0]], y) * g(25, 11);                      // eye sockets
  z += lut([[0.04, 0], [0.05, 0.0028], [0.062, 0]], y) * g(0, 14);                         // lips
  z += lut([[0.006, 0], [0.021, 0.0035], [0.034, 0]], y) * g(0, 12) * (T.f ? 0.6 : 1);       // chin
  z += (T.f ? -0.002 : 0.0015) * lut([[0.118, 0], [0.132, 1], [0.145, 0]], y) * g(20, 20);   // brow
  return [x, CHIN + y, z];
}
const HEAD_COLS = [[-148, -118, -90, -66, -48, -33, -20, -9, 0, 9, 20, 33, 48, 66, 90, 118, 148, 180], [-135, -90, -52, -24, 0, 24, 52, 90, 135, 180], [-140, -88, -38, 38, 88, 140]]; // the far version has no middle column in front
// what each level of detail keeps: rings and columns of every part
const LODS = [
  { torso: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], tc: [-90, -64, -40, -19, 0, 19, 40, 64, 90, 118, 146, 180, 214, 242], head: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], limb: 8, arm: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], leg: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], hand: 6, neck: 10, hr: [0, 0.16, 0.34, 0.5, 0.66, 0.82, 1], tube: [8, 6], skirt: [0, 1, 2, 3, 4], sn: 14, bag: 10 },
  { torso: [0, 2, 3, 4, 6, 8, 10, 11, 12], tc: [-90, -45, 0, 45, 90, 135, 180, 225], head: [0, 2, 3, 6, 8, 9, 11, 13, 14], limb: 6, arm: [0, 2, 3, 5, 6, 8, 10, 12, 13], leg: [0, 2, 4, 5, 6, 7, 9, 12], hand: 4, neck: 6, hr: [0, 0.3, 0.62, 1], tube: [5, 4], skirt: [0, 2, 3], sn: 8, bag: 6 },
  { torso: [1, 4, 6, 9, 12], tc: [-90, -30, 30, 90, 150, 210], head: [1, 5, 9, 12, 14], limb: 4, arm: [1, 3, 8, 12], leg: [1, 4, 7, 12], hand: 0, neck: 0, hr: [0, 0.3, 0.62, 1], tube: [3, 3], skirt: [0, 3], sn: 6, bag: 4 },
];
// trousers and legs: height from the hip joint, x and z radius, shift z
const SLIM = [[0.07, 0.03, 0.03, 0], [0.045, 0.058, 0.066, 0], [0, 0.077, 0.085, 0], [-0.1, 0.073, 0.079, 0.002], [-0.22, 0.063, 0.068, 0.004], [-0.33, 0.053, 0.056, 0.004], [-0.335, 0.053, 0.056, 0.004], [-0.41, 0.049, 0.052, 0.006], [-0.45, 0.045, 0.05, 0], [-0.55, 0.047, 0.055, -0.01], [-0.67, 0.036, 0.042, -0.008], [-0.775, 0.029, 0.034, -0.005], [-0.822, 0.031, 0.037, -0.003]];
const CUTS = {
  slim: SLIM,
  trousers: [[0.07, 0.035, 0.035, 0], [0.045, 0.062, 0.07, 0], [0, 0.081, 0.09, 0], [-0.1, 0.079, 0.086, 0], [-0.22, 0.071, 0.077, 0.001], [-0.33, 0.064, 0.069, 0.002], [-0.335, 0.064, 0.069, 0.002], [-0.41, 0.06, 0.064, 0.005], [-0.45, 0.058, 0.062, 0], [-0.55, 0.056, 0.062, -0.006], [-0.67, 0.053, 0.058, -0.005], [-0.775, 0.053, 0.06, 0], [-0.835, 0.055, 0.066, 0.006]],
  shorts: SLIM.map((r, i) => (i < 6 ? [r[0], [0.035, 0.064, 0.086, 0.088, 0.089, 0.091][i], [0.035, 0.072, 0.094, 0.096, 0.097, 0.1][i], 0.002] : [r[0], r[1] * 1.04, r[2] * 1.04, r[3]])),
};
const ringAt = (n, s, f) => Array.from({ length: n }, (_, c) => f(((c / n) * 360 + (s > 0 ? -90 : 90)) * RAD, c)); // starts on the side next to the body
function buildBody(T, lod) {
  const M = new FigGeo(), J = bindJoints(T), L = LODS[lod], tex = lod < 2;
  { // torso: front and back look into their own atlas cells
    const all = torsoRows(T), rows = L.torso.map((i) => Object.assign({ i }, all[i], lod === 2 ? { z: i < 2 ? ZN.bottom : ZN.top } : null));
    const half = L.tc.indexOf(90), v = (y) => (y - 0.9) / 0.57;
    M.grid(rows.map((r) => L.tc.map((d) => torsoPt(T, r, d, r.i))), {
      J, rows: rows.map((r) => ({ b: r.b3, z: r.z, ao: r.ao, k: r.z === ZN.top && tex ? UVK.torso : 0 })),
      ao: (r, c) => { const d = sideDeg(L.tc[c]), i = rows[r].i; return i >= 7 && i <= 9 && d > 60 && d < 120 ? 0.8 : 1; }, // under the arms
      runs: [[0, half, UVK.torso, (r, c, p) => cellUV(ATL.torso, 0.5 + p[0] / 0.4, v(p[1]))], [half, L.tc.length, UVK.torso, (r, c, p) => { const t = cellUV(ATL.torso, 0.5 - p[0] / 0.4, v(p[1])); return [t[0], t[1] - ATL.torso[3] / ATL.S]; }]],
    });
  }
  if (L.neck) { // neck, then the shirt collar (or the ribbed neck of a T-shirt)
    const k = T.f ? 0.85 : T.adult ? 1.06 : 0.94, ring = (n, y, a, z, tilt = 0, back = 1.08) => Array.from({ length: n }, (_, i) => { const d = -180 + (i * 360) / n, [x, q] = ovalPt(d, a * k, a * k * 0.98, a * k * back, 2, 0, z); return [x, y - tilt * Math.cos(d * RAD), q]; });
    const NK = [[1.425, 0.058, -0.012, 0, 0.8], [1.468, 0.0535, -0.011, 0.35, 0.86], [1.505, 0.052, -0.006, 1, 0.72], [1.535, 0.053, -0.004, 1, 0.66]];
    M.grid(NK.map((r) => ring(L.neck, r[0], r[1], r[2])), { J, rows: NK.map((r) => ({ b: [BN.chest, BN.head, r[3]], z: ZN.skin, k: 0, ao: r[4] })) });
    const h = T.crew ? 0.006 : 0.03, w = T.crew ? 0.004 : 0.0075, n = L.neck + 2, CH = [BN.chest, BN.chest, 0];
    M.grid([ring(n, 1.447, 0.0665 + w, -0.0125, 0.004), ring(n, 1.452 + h, 0.0575 + w * 0.7, -0.0125, 0.012), ring(n, 1.45 + h, 0.052, -0.0125, 0.012)], { J, rows: [0.92, 1, 0.7].map((ao) => ({ b: CH, z: ZN.collar, k: 0, ao })) });
  }
  { // head
    const cols = HEAD_COLS[lod], C = cols.length, rows = L.head.map((i) => HEAD[i]), a = cols.indexOf(-90), b = cols.indexOf(90);
    M.grid(rows.map((r) => cols.map((d) => headPt(T, d, r))), {
      J, rows: rows.map((r) => ({ b: [BN.head, BN.head, 0], z: ZN.skin, k: tex ? undefined : 0, ao: lut([[0, 0.66], [0.012, 0.86], [0.03, 1]], r[0]) })),
      runs: tex ? [[a, b, UVK.face, (r, c, p) => cellUV(ATL.face, 0.5 + p[0] / 0.17, (p[1] - CHIN + 0.005) / 0.235)], [b, C + a, UVK.none, null]] : undefined,
    });
  }
  for (const s of [1, -1]) { // arms: sleeve or bare arm, then the hand
    const [ua, fa, ha] = s > 0 ? [BN.uaL, BN.faL, BN.haL] : [BN.uaR, BN.faR, BN.haR], x0 = s * T.sh, n = L.limb, tee = T.short;
    const k = (T.f ? 0.9 : 1) * (T.adult ? 1.06 : 1) * (T.id === 'coat' ? 1.2 : 1), t = (long, bare) => (tee ? bare : long);
    const AR = [[0.022, 0], [0.017, 0.026], [0.001, 0.043], [-0.04, 0.0525], [-0.1, 0.05], [-0.185, t(0.045, 0.052)], [-0.186, t(0.045, 0.037)], [-0.25, t(0.041, 0.034)],
      [-0.284, t(0.0405, 0.0325)], [-0.318, t(0.0405, 0.0335)], [-0.4, t(0.037, 0.0305)], [-0.51, t(0.0305, 0.0225)], [-0.527, t(0.0315, 0.0215)], [-0.52, 0.016]];
    const bones = (i) => (i < 5 ? [BN.chest, ua, [0.08, 0.16, 0.32, 0.58, 0.88][i]] : i < 8 ? [ua, ua, 0] : i > 8 ? [fa, fa, 0] : [ua, fa, 0.5]); // the cap of the shoulder stays with the chest
    M.grid(L.arm.map((i) => ringAt(n, s, (a) => [x0 + Math.sin(a) * AR[i][1] * k * 0.96, LIMB.sho + AR[i][0], -0.012 + Math.cos(a) * AR[i][1] * k * 1.04])), {
      J, rows: L.arm.map((i) => ({ b: bones(i), z: i < 6 ? ZN.top : ZN.sleeve, k: tex ? undefined : 0, ao: i > 12 ? 0.45 : i > 11 ? 0.85 : 1 })),
      ao: (r, c) => (c === 0 || (n > 6 && (c === 1 || c === n - 1)) ? 0.84 : 1), runs: [[0, n, UVK.sleeve, (r, c, p) => cellUV(ATL.sleeve, c / n, (p[1] - (LIMB.sho - 0.53)) / 0.58)]],
    });
    if (L.hand) buildHand(M, J, ha, s, T, lod);
    else M.grid([[-0.527, 0.024, 0.02], [-0.69, 0.03, 0.008]].map(([y, w, h]) => [0, 1, 2, 3].map((c) => [x0 + (c === 0 ? -h : c === 2 ? h : 0), LIMB.sho + y, -0.012 + (c === 1 ? w : c === 3 ? -w : 0)])), { J, rows: [0, 1].map(() => ({ b: [ha, ha, 0], z: ZN.skin, k: 0 })) }); // far away: a mitten
  }
  for (const s of [1, -1]) { // legs and shoes
    const [th, sn, ft] = s > 0 ? [BN.thL, BN.snL, BN.ftL] : [BN.thR, BN.snR, BN.ftR], n = L.limb, C = CUTS[T.leg], g = T.f ? 0.97 : T.adult ? 1.05 : 1, x0 = s * T.hp;
    const shade = T.skirt && !T.sit ? [[2, 0.6], [6, 0.68], [8, 1]] : [[0, 0.7], [3, 0.92], [5, 1]];
    M.grid(L.leg.map((i) => ringAt(n, s, (a) => [x0 + Math.sin(a) * C[i][1] * g, LIMB.hip + C[i][0], C[i][3] + Math.cos(a) * C[i][2] * g])), {
      J, rows: L.leg.map((i) => ({ b: i < 7 ? [th, th, 0] : i > 7 ? [sn, sn, 0] : [th, sn, 0.5], z: i < 6 ? ZN.bottom : ZN.shin, k: tex ? undefined : 0, ao: lut(shade, i) })),
      ao: (r, c) => (c === 0 ? 0.72 : n > 6 && (c === 1 || c === n - 1) ? 0.84 : 1), runs: [[0, n, UVK.leg, (r, c, p) => cellUV(ATL.leg, c / n, (p[1] - 0.045) / 0.92)]],
    });
    buildShoe(M, J, ft, x0, T, lod);
  }
  { // skirt: hangs from the hips; below them each side follows its thigh and the middle keeps between the two
    const hem = T.skirt || 0, sit = T.sit, g = T.hw, n = L.sn / 2;
    const y = [0.97, 0.9, 0.9 - (0.9 - hem) * 0.3, hem, hem + 0.02], a = sit ? [0.14, 0.163, 0.184, 0.19, 0.17] : [0.14, 0.163, 0.181, 0.212, 0.185];
    const f = sit ? [0.09, 0.101, 0.096, 0.08, 0.062] : [0.09, 0.101, 0.128, 0.17, 0.145], b = sit ? [0.1, 0.12, 0.09, 0.064, 0.05] : [0.1, 0.124, 0.143, 0.18, 0.155];
    const w = [0, 0.15, 0.75, 0.95, 0.95], ao = [0.8, 0.8, 1, 1.02, 0.5];
    for (const s of [1, -1]) M.grid(L.skirt.map((i) => Array.from({ length: n + 1 }, (_, c) => { if (!hem) return [s * T.hp, LIMB.hip, 0]; const [x, z] = ovalPt((s * c * 180) / n, a[i] * g, f[i] * g, b[i] * g, 2.3); return [c === 0 || c === n ? 0 : x, y[i], z]; })), {
      J, wrap: false, mirror: true, rows: L.skirt.map((i) => ({ z: ZN.bottom, k: tex ? undefined : 0, ao: ao[i] })),
      bone: (p, r, c) => (c > 0 && c < n ? [BN.hips, s > 0 ? BN.thL : BN.thR, w[L.skirt[r]]] : L.skirt[r] < 2 ? [BN.hips, BN.hips, 0] : [BN.thL, BN.thR, 0.5]),
      runs: [[0, n, UVK.none, (r, c) => cellUV(ATL.skirt, 0.5 + (s * c * 0.5) / n, 1 - r / (L.skirt.length - 1))]],
    });
  }
  return M;
}
function buildHand(M, J, bone, s, T, lod) {
  const k = T.f ? 0.92 : T.adult ? 1.05 : 1, x0 = s * T.sh, y0 = LIMB.sho - 0.53, z0 = -0.008, n = LODS[lod].hand;
  let H = [[0.014, 0.021, 0.018, 0], [-0.02, 0.026, 0.0175, 0], [-0.055, 0.0385, 0.0165, 0.001], [-0.09, 0.041, 0.0145, 0.004], [-0.122, 0.037, 0.0115, 0.011], [-0.15, 0.031, 0.0095, 0.021], [-0.17, 0.018, 0.006, 0.03], [-0.174, 0.004, 0.001, 0.032]]; // down from the wrist, half-width, half-thickness, curl towards the palm
  if (lod) H = [H[0], H[2], H[4], H[7]];
  M.grid(H.map((r) => Array.from({ length: n }, (_, c) => { const a = ((c / n) * 360 + 90) * RAD; return [x0 - s * (r[3] + Math.cos(a) * r[2]) * k, y0 + r[0] * k, z0 + Math.sin(a) * r[1] * k]; })), {
    J, rows: H.map((r, i) => ({ b: [bone, bone, 0], z: ZN.skin, k: lod ? 0 : undefined, ao: i === 0 ? 0.8 : 1 })), runs: [[0, n, UVK.none, (r, c, p) => cellUV(ATL.hand, 0.5 + (p[2] - z0) / 0.1, 1 + (p[1] - y0) / 0.18)]],
  });
  if (lod) return;
  const t = [[-0.03, 0.026, 0.011], [-0.06, 0.047, 0.0105], [-0.09, 0.055, 0.009], [-0.106, 0.056, 0.002]]; // thumb
  M.grid(t.map(([y, z, r]) => [0, 1, 2, 3].map((c) => [x0 - s * 0.007 * k + Math.cos((c / 2) * Math.PI) * r * k, y0 + y * k, z0 + (z + Math.sin((c / 2) * Math.PI) * r) * k])), { J, rows: t.map(() => ({ b: [bone, bone, 0], z: ZN.skin, k: 0 })) });
}
function buildShoe(M, J, bone, x0, T, lod) {
  const k = T.f ? 0.93 : T.adult ? 1.05 : 1, side = Math.sign(x0);
  let Z = [[-0.071, 0, 0.046, 0.006], [-0.06, 0.029, 0.072, 0], [-0.015, 0.034, 0.092, 0], [0.045, 0.036, 0.08, 0], [0.1, 0.044, 0.058, 0], [0.155, 0.045, 0.045, 0], [0.19, 0.03, 0.036, 0.004], [0.205, 0, 0.026, 0.01]]; // z, half-width, height, sole
  if (lod === 1) Z = [Z[0], Z[1], Z[3], Z[5], Z[7]]; else if (lod === 2) Z = [Z[1], Z[6]];
  const X = [[[-0.9, 0], [-1, 0.3], [-0.8, 0.72], [-0.3, 1], [0.3, 1], [0.8, 0.72], [1, 0.3], [0.9, 0]], [[-0.95, 0], [-0.95, 0.5], [0, 1], [0.95, 0.5], [0.95, 0]], [[-1, 0], [-0.7, 1], [0.7, 1], [1, 0]]][lod]; // round the foot: sole edge, side, upper, top and down again
  M.grid(Z.map(([z, w, h, b]) => X.map(([u, v]) => [x0 + (u * w + (z > 0.05 ? side * 0.006 : 0)) * k, b + v * (h - b), z * k])), {
    J, rows: Z.map(() => ({ b: [bone, bone, 0], z: ZN.shoe, k: lod < 2 ? undefined : 0 })), ao: (r, c) => (X[c][1] === 0 ? 0.7 : 1),
    runs: [[0, X.length, UVK.shoe, (r, c, p) => cellUV(ATL.shoe, (p[2] / k + 0.07) / 0.273, X[c % X.length][1])]],
  });
}

// ---- hair -------------------------------------------------------------------------------------------------------------
// a cap of columns from the crown to the hairline (or on down, for long hair), a tube (tail, bun, scarf, peak) and the ears.
// th: thickness, end: height above the chin where a column ends or leaves the head, drop: how far it hangs from there
const HAIRLINE = [[0, 0.183], [20, 0.183], [33, 0.18], [48, 0.171], [66, 0.148], [90, 0.118], [118, 0.09], [148, 0.052], [180, 0.044]];
const HAIR_STYLES = [
  { id: 'crop', th: (d, t) => lerp(0.017 + 0.012 * smoothstep(70, 0, d), 0.005, smoothstep(0.35, 0.8, t)), noise: 0.0015 },
  { id: 'fringe', end: (d) => (d < 40 ? 0.158 : lut(HAIRLINE, d) - (d < 60 ? 0.012 : 0)), th: (d, t) => lerp(0.024, d < 45 ? 0.013 : 0.007, smoothstep(0.3, 0.95, t)), noise: 0.003 },
  { id: 'parted', th: (d, t, sd) => lerp(0.021 + 0.007 * Math.sin((d * sd - 20) * RAD), 0.01, smoothstep(0.4, 1, t)), end: (d) => lut(HAIRLINE, d) - 0.012 * smoothstep(60, 95, d), noise: 0.002 },
  { id: 'curls', th: (d, t) => lerp(0.037, 0.018, smoothstep(0.45, 1, t)), end: (d) => lut(HAIRLINE, d) - (d < 40 ? 0.012 : 0.004), noise: 0.0085, curl: 1 },
  { id: 'bob', noEar: 1, th: (d, t) => lerp(0.013, 0.02, t), drop: (d) => (d < 44 ? 0 : lerp(0.115, 0.135, smoothstep(90, 180, d))), end: (d) => (d < 44 ? 0.18 - 0.03 * smoothstep(20, 44, d) : 0.108), noise: 0.0018, in: 0.35 },
  { id: 'long', noEar: 1, th: (d, t) => lerp(0.012, 0.019, t), drop: (d) => (d < 44 ? 0 : lerp(0.2, 0.32, smoothstep(56, 168, d))), end: (d) => (d < 44 ? 0.182 - 0.03 * smoothstep(18, 44, d) : 0.108), noise: 0.002, in: 0.42 },
  { id: 'pony', th: (d, t) => lerp(0.0115, 0.005, smoothstep(0.3, 1, t)), noise: 0.0008, tube: [[0, 0.168, -0.088, 0.01], [0, 0.178, -0.121, 0.021], [0, 0.145, -0.152, 0.027], [0, 0.06, -0.162, 0.026], [0, -0.03, -0.152, 0.02], [0, -0.11, -0.14, 0.004]] },
  { id: 'bun', th: (d, t) => lerp(0.011, 0.005, smoothstep(0.3, 1, t)), noise: 0.001, tube: [[0, 0.206, -0.054, 0.012], [0, 0.224, -0.062, 0.033], [0, 0.243, -0.07, 0.04], [0, 0.26, -0.077, 0.036], [0, 0.274, -0.083, 0.022], [0, 0.28, -0.086, 0.003]] },
  { id: 'curlyLong', noEar: 1, th: (d, t) => lerp(0.028, 0.044, t), drop: (d) => (d < 50 ? 0 : lerp(0.17, 0.2, smoothstep(80, 180, d))), end: (d) => (d < 50 ? 0.176 - 0.03 * smoothstep(20, 50, d) : 0.112), noise: 0.011, curl: 1, in: 0.1 },
  { id: 'wavy', noEar: 1, th: (d, t) => lerp(0.015, 0.027, t), drop: (d) => (d < 40 ? 0 : lerp(0.17, 0.19, smoothstep(60, 180, d))), end: (d) => (d < 40 ? 0.182 - 0.04 * smoothstep(12, 40, d) : 0.112), noise: 0.004, in: 0.3 },
  { id: 'thin', th: () => 0.004, end: (d) => (d < 50 ? 0.203 - 0.02 * smoothstep(20, 50, d) : lut(HAIRLINE, d)), noise: 0.0006 },
  { id: 'hijab', noEar: 1, cloth: 1, th: (d, t) => lerp(0.017, 0.0125, t), drop: (d) => 0.042 * smoothstep(54, 84, d), end: (d) => (d < 30 ? 0.176 : lut([[30, 0.174], [44, 0.13], [58, 0.05], [70, 0.037], [180, 0.037]], d)), scarf: 1 }, // hangs over the jaw into the part round the neck
  { id: 'beanie', cloth: 1, th: (d, t) => lerp(0.022, 0.013, smoothstep(0, 0.5, t)) + (t > 0.72 ? 0.004 : 0), end: (d) => lut([[0, 0.152], [60, 0.147], [90, 0.126], [130, 0.1], [180, 0.09]], d) },
  { id: 'cap', cloth: 1, th: (d, t) => lerp(0.017, 0.009, t), end: (d) => lut([[0, 0.166], [60, 0.156], [90, 0.138], [180, 0.12]], d), peak: 1 },
];
const hairId = (id) => HAIR_STYLES.findIndex((s) => s.id === id);
function hairPt(S, deg, t, extra = 0) {
  const d = sideDeg(deg), side = deg < 0 || deg > 180 ? -1 : 1, ye = S.end ? S.end(d) : lut(HAIRLINE, d), dl = S.drop ? S.drop(d) : 0, k = S.drop ? 0.56 : 1, s = Math.min(1, t / k); // all columns alike, or the temple shows through where the hanging hair begins
  const q = skullPt(deg, ye + (CROWN - ye) * (1 - s ** 1.75)), o = [q[0], q[1] - 0.115, q[2] + 0.004], l = Math.hypot(...o) || 1;
  const bump = (S.noise || 0) * (Math.sin(deg * 0.11 + t * 19 + 1.3) + Math.sin(deg * 0.071 - t * 31)) * (0.4 + 0.6 * Math.min(1, t * 3));
  const h = S.th(d, S.drop ? t : s, side) + bump + extra, p = [q[0] + (o[0] / l) * h, q[1] + (o[1] / l) * h, q[2] + (o[2] / l) * h];
  if (t > k && dl) { // hanging: straight down, a little in at the tips
    const u = (t - k) / (1 - k), i = S.in || 0;
    p[0] *= 1 - i * 0.45 * u * u; p[2] = -0.005 + (p[2] + 0.005) * (1 - i * 0.35 * u * u) + (d > 100 ? 0.012 : 0.006) * u; p[1] -= dl * u + 0.012 * u * Math.sin(deg * 0.21);
  }
  return p;
}
const HAIR_INK = 0.22; // how much the strands darken hair on average (figureAtlas): made up for here, so near and far show the same colour
function buildHair(S, lod) {
  const M = new FigGeo(), J = bindJoints(BODY[0]), L = LODS[lod], cols = HEAD_COLS[lod], tex = lod < 2, lift = tex && !S.cloth ? 1 / (1 - HAIR_INK) : 1, up = (g) => g.map((r) => r.map((p) => [p[0], p[1] + CHIN, p[2]]));
  const bone = (p) => [BN.chest, BN.head, p[1] - CHIN > -0.01 ? 1 : clamp(1 + (p[1] - CHIN + 0.01) * 2.2, 0.5, 1)]; // long hair rests partly on the back
  const P = L.hr.map((t) => cols.map((d) => hairPt(S, d, t, [0, 0.002, 0.009][lod]))), zone = ZN.hair, k = tex ? undefined : 0;
  P.push(cols.map((d) => { const p = hairPt(S, d, 1); return S.drop && S.drop(sideDeg(d)) ? [p[0] * 0.72, p[1] + 0.02, p[2] * 0.72] : [p[0] * 0.93, p[1] - 0.001, p[2] * 0.93]; })); // tucked in, so no open edge shows
  const nR = P.length;
  M.grid(up(P), { J, bone, rows: P.map((r, i) => ({ z: zone, k, ao: lift * (i === nR - 1 ? 0.55 : lerp(1.06, 0.84, i / (nR - 1))) })), runs: [[0, cols.length, UVK.hair, (r, c) => cellUV(ATL.hair, c / cols.length, 1 - r / (nR - 1))]] });
  const [tn, tr] = L.tube, oval = (x, y, z, rx, rz, tilt = 0) => Array.from({ length: tn }, (_, c) => { const a = ((c + 0.5) / tn) * 2 * Math.PI; return [x + Math.sin(a) * rx, y + Math.cos(a) * tilt, z + Math.cos(a) * rz]; });
  const R = Array.from({ length: tr }, (_, i) => {
    const u = i / (tr - 1);
    if (S.scarf) return oval(0, lerp(0.034, -0.105, u), lerp(-0.006, -0.008, u), lerp(0.064, 0.148, u ** 1.2), lerp(0.07, 0.117, u ** 1.2), lerp(-0.03, -0.04, u)); // starts inside the cap and under the chin, so no neck shows between, and goes round the neck and over the shoulders
    if (S.peak) return Array.from({ length: tn }, (__, c) => { const a = (c / tn) * 2 * Math.PI, w = 0.07 * Math.sqrt(1 - (u * 0.86) ** 2); return [Math.cos(a) * w, 0.17 + (Math.sin(a) > 0.01 ? 0.003 : -0.003) - 0.012 * u - 0.012 * Math.cos(a) ** 2, 0.082 + u * 0.075]; });
    if (!S.tube) return oval(0, 0.1, 0, 0, 0);
    const q = u * (S.tube.length - 1), A = S.tube[Math.floor(q)], B = S.tube[Math.ceil(q)], m = A.map((v, j) => lerp(v, B[j], q % 1));
    return oval(m[0], m[1], m[2], m[3], m[3], S.id === 'pony' && u < 0.3 ? m[3] * 0.8 : 0);
  });
  M.grid(up(R), { J, bone: S.scarf ? (p) => [BN.chest, BN.head, clamp((p[1] - CHIN + 0.08) / 0.09, 0, 1)] : bone, rows: R.map((r, i) => ({ z: zone, k, ao: S.scarf ? lerp(0.7, 1, i / (tr - 1)) : 0.95 * lift })), runs: [[0, tn, UVK.hair, (r, c) => cellUV(ATL.hair, c / tn, 1 - r / (tr - 1))]] });
  const en = [6, 4, 0][lod], prof = lod ? [[-1, 0], [0, 1], [1, 0]] : [[-1, 0], [-0.55, 0.8], [0.35, 1], [1, 0]]; // ears: flattened shells
  if (en) for (const s of [1, -1]) {
    const e = [s * 0.0735, CHIN + 0.099, -0.014], ca = Math.cos(0.42), sa = Math.sin(0.42);
    M.grid(prof.map(([u, r]) => Array.from({ length: en }, (_, i) => {
      if (S.noEar) return [e[0] * 0.5, e[1], e[2]];
      const a = (i / en) * 2 * Math.PI, x = Math.cos(a) * r * 0.0095, z = Math.sin(a) * r * 0.0175 * (u < 0 ? 0.8 : 1.05);
      return [e[0] + s * (0.004 + x * ca - z * sa), e[1] + u * 0.031, e[2] + z * ca + x * sa - u * 0.004];
    })), { J, rows: prof.map(() => ({ b: [BN.head, BN.head, 0], z: ZN.skin, k: lod ? 0 : undefined, ao: 0.95 })), runs: [[0, en, UVK.none, (r, c, p) => cellUV(ATL.ear, 0.5 + (p[2] - e[2]) / 0.04, 0.5 + (p[1] - e[1]) / 0.066)]] });
  }
  return M;
}

// ---- school bag on the back (two straps over the shoulders) and what the right hand holds ---------------------------------
const BAGS = [null, { w: 0.145, h: 0.2, d: 0.066 }, { w: 0.13, h: 0.175, d: 0.052 }];
function buildBag(B, lod) {
  const M = new FigGeo(), J = bindJoints(BODY[0]), n = LODS[lod].bag, b = [BN.chest, BN.chest, 0], cy = 1.2, zb = -0.112;
  const prof = [[[-1, 0.8], [-0.86, 0.98], [0, 1], [0.8, 0.95], [1, 0.7]], [[-1, 0.95], [0.3, 1], [1, 0.75]], [[-1, 1], [1, 0.8]]][lod], none = [0, cy, -0.05];
  const ring = (y, k, bulge) => Array.from({ length: n }, (_, c) => { if (!B) return none; const [x, z] = ovalPt((c / n) * 360 + 180 / n, B.w * k, B.d * k * 0.9, B.d * k * bulge, 3.6); return [x, y, zb - B.d * 0.9 + z]; });
  const h = B ? B.h : 0, P = [ring(cy - h * 1.03, 0.35, 1), ...prof.map(([v, k]) => ring(cy + v * h, k, v < 0.2 ? 1.12 : 1)), ring(cy + h * 1.05, 0.3, 1)];
  M.grid(P, { J, rows: P.map((r, i) => ({ b, z: ZN.bag, k: lod < 2 ? undefined : 0, ao: i < 2 ? 0.8 : 1 })), runs: [[0, n, UVK.bag, (r, c, p) => cellUV(ATL.bag, 0.5 - p[0] / 0.32, (p[1] - cy + 0.21) / 0.42)]] });
  if (lod < 2) for (const s of [1, -1]) {
    const line = [[0.075, 1.37, -0.118], [0.088, 1.434, -0.062], [0.094, 1.44, -0.005], [0.1, 1.4, 0.071], [0.108, 1.29, 0.106], [0.128, 1.14, 0.085], [0.166, 1.075, 0.0], [0.13, 1.05, -0.112]], use = lod === 0 ? line : [line[0], line[2], line[3], line[5], line[7]];
    M.grid(use.map(([x, y, z], i) => (B ? [[s * (x - 0.018), y, z], [s * (x + 0.018), y - (i > 0 && i < 4 ? 0.009 : 0), z]] : [none, none])), { J, wrap: false, rows: use.map(() => ({ b, z: ZN.bag, k: 0, ao: 0.85 })) });
  }
  return M;
}
const HELD = [null, { c: [0.012, -0.075, 0.035], s: [0.008, 0.145, 0.07] }, { c: [0.012, -0.08, 0.055], s: [0.007, 0.007, 0.15], tilt: 0.9 }, { c: [0.026, -0.03, 0.01], s: [0.022, 0.28, 0.21] }, { c: [0.022, -0.09, 0.05], s: [0.01, 0.25, 0.18] }];
const heldId = { none: 0, phone: 1, pen: 2, folder: 3, tablet: 4 };
function buildHeld(H, lod) {
  const M = new FigGeo(), J = bindJoints(BODY[0]), o = J[BN.haR], b = [BN.haR, BN.haR, 0];
  if (lod === 2) return M;
  const h = H || { c: [0, 0, 0], s: [0, 0, 0] }, a = h.tilt || 0;
  const q = ([sx, sy, sz]) => { const x = (sx * h.s[0]) / 2, y = (sy * h.s[1]) / 2, z = (sz * h.s[2]) / 2; return [o[0] + h.c[0] + x, o[1] + h.c[1] + y * Math.cos(a) + z * Math.sin(a), o[2] + h.c[2] + z * Math.cos(a) - y * Math.sin(a)]; };
  const rows = [0, 1].map(() => ({ b, z: ZN.held, k: 0 })), ring = (y) => [[-1, y, -1], [1, y, -1], [1, y, 1], [-1, y, 1]].map(q);
  M.grid([ring(-1), ring(1)], { J, rows }); M.grid([[q([-1, 1, -1]), q([1, 1, -1])], [q([-1, 1, 1]), q([1, 1, 1])]], { J, wrap: false, rows }); // sides and top
  return M;
}

// ---- the picture atlas: everything on it is an overlay (transparent = the zone's own colour shows) ----------------------
const FACES = [ // f: female, a: adult; iris, brow colour, w: brow weight
  { iris: '#5d86ad', brow: '64,42,28', w: 1 }, { iris: '#5a3a22', brow: '30,20,16', w: 1.1, smile: 0.003 }, { iris: '#6f8f6a', brow: '158,96,52', w: 0.85, freckles: 1 }, { iris: '#5a7391', brow: '70,46,30', w: 1, glasses: 1 },
  { f: 1, iris: '#4a3020', brow: '44,28,20', w: 0.75, smile: 0.002 }, { f: 1, iris: '#5f8bb5', brow: '140,98,58', w: 0.65, smile: 0.004, teeth: 1 }, { f: 1, iris: '#5f8a5e', brow: '150,82,42', w: 0.65, freckles: 1 }, { f: 1, iris: '#5b4630', brow: '66,42,28', w: 0.7, glasses: 1, smile: 0.002 },
  { f: 1, iris: '#3a2416', brow: '24,16,13', w: 0.85, smile: 0.003 }, { iris: '#38231a', brow: '20,14,12', w: 1.15, smile: 0.002 }, { a: 1, iris: '#5b7a96', brow: '60,42,32', w: 1.15 }, { a: 1, iris: '#5a4028', brow: '52,34,26', w: 1.2, beard: '58,38,28' },
  { a: 1, iris: '#6f8796', brow: '110,104,98', w: 1.1, glasses: 1, lines: 1 }, { f: 1, a: 1, iris: '#4f7392', brow: '84,56,38', w: 0.7, smile: 0.003 }, { f: 1, a: 1, iris: '#4c3322', brow: '48,32,24', w: 0.7, glasses: 1, smile: 0.002 }, { f: 1, a: 1, iris: '#6b8a7a', brow: '128,112,96', w: 0.65, lines: 1, smile: 0.002 },
];
function paintFace(c, f, R) {
  const X = (m) => 2 + (0.5 + m / 0.17) * 124, Y = (h) => 174 - ((h + 0.005) / 0.235) * 172, S = 730, dark = '92,44,34';
  const soft = (x, h, rx, ry, col, a) => { c.save(); c.translate(X(x), Y(h)); c.scale(rx * S, ry * S); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(pts[0]), Y(pts[1])); if (pts.length === 4) c.lineTo(X(pts[2]), Y(pts[3])); else c.quadraticCurveTo(X(pts[2]), Y(pts[3]), X(pts[4]), Y(pts[5])); c.stroke(); };
  for (const s of [-1, 1]) {
    soft(s * 0.03, 0.121, 0.021, 0.012, dark, 0.24); soft(s * 0.0135, 0.1, 0.006, 0.02, dark, 0.16);  // socket, side of the nose
    soft(s * 0.044, 0.077, 0.022, 0.019, '214,84,70', f.f ? 0.18 : 0.13); soft(s * 0.056, 0.04, 0.018, 0.028, dark, 0.13); // cheek, jaw
  }
  soft(0, 0.066, 0.017, 0.0065, dark, 0.36); soft(0, 0.0345, 0.016, 0.006, dark, 0.24); soft(0, -0.004, 0.055, 0.014, dark, 0.35); // under nose, lip and chin
  soft(0, 0.088, 0.006, 0.014, '255,236,220', 0.2);
  if (f.beard) for (let i = 0; i < 1500; i++) { // short strokes over jaw, chin and upper lip
    const x = (R() - 0.5) * 0.15, h = R() * 0.1 - 0.004, ax = Math.abs(x), lip = ax < 0.026 && h > 0.036 && h < 0.0575, on = (h < 0.03 + ax * 0.55 && !lip) || (ax > 0.05 && h < 0.1) || (h > 0.057 && h < 0.066 && ax < 0.027);
    if (on) line([x, h, x + (R() - 0.5) * 0.003, h - 0.004], `rgba(${f.beard},0.5)`, 0.9);
  }
  if (f.freckles) for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 0.11, h = 0.07 + R() * 0.04; c.fillStyle = `rgba(150,78,44,${0.2 + R() * 0.25})`; c.beginPath(); c.arc(X(x), Y(h), 0.45 + R() * 0.5, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(70,28,22,0.7)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X(s * 0.0072), Y(0.0722), 2.2, 1.2, -s * 0.35, 0, 7); c.fill(); }
  { // mouth
    const w = f.f ? 0.0225 : 0.0245, m = 0.0495, u = f.smile ?? 0.0008, red = f.f ? '184,78,80' : '168,86,76', al = f.f ? 0.62 : 0.42;
    c.fillStyle = `rgba(${red},${al})`; c.beginPath(); c.moveTo(X(-w), Y(m + u)); c.quadraticCurveTo(X(-0.012), Y(m + 0.0066), X(-0.0035), Y(m + 0.0068)); c.lineTo(X(0), Y(m + 0.0053)); c.lineTo(X(0.0035), Y(m + 0.0068)); c.quadraticCurveTo(X(0.012), Y(m + 0.0066), X(w), Y(m + u)); c.quadraticCurveTo(X(0), Y(m - 0.019), X(-w), Y(m + u)); c.fill();
    if (f.teeth) { c.fillStyle = '#f1ebe3'; c.beginPath(); c.moveTo(X(-w * 0.8), Y(m + u * 0.7)); c.quadraticCurveTo(X(0), Y(m + 0.001), X(w * 0.8), Y(m + u * 0.7)); c.quadraticCurveTo(X(0), Y(m - 0.0085), X(-w * 0.8), Y(m + u * 0.7)); c.fill(); }
    line([-w, m + u, 0, m - 0.0008 - u, w, m + u], 'rgba(86,30,28,0.85)', 1.2); soft(0, 0.0425, 0.01, 0.0028, '255,225,215', 0.25);
    for (const s of [-1, 1]) soft(s * (w + 0.002), m + u, 0.004, 0.004, dark, 0.3);
  }
  for (const s of [-1, 1]) { // eyes: white, iris, pupil, light spot, lids, brow
    const ex = s * 0.031, eh = 0.1125, top = 0.1192 + (f.f ? 0.0006 : 0), bot = 0.1068, q = (a, b) => { c.moveTo(X(s * 0.0165), Y(0.1108)); c.quadraticCurveTo(X(s * 0.029), Y(a), X(s * 0.0458), Y(0.1138)); if (b) c.quadraticCurveTo(X(s * 0.031), Y(b), X(s * 0.0165), Y(0.1108)); };
    c.save(); c.beginPath(); q(top + 0.0055, bot - 0.004); c.fillStyle = '#ebe5df'; c.fill(); c.clip();
    c.fillStyle = f.iris; c.beginPath(); c.arc(X(ex), Y(eh + 0.0004), 0.0062 * S, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,14,12,0.6)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#120c0a'; c.beginPath(); c.arc(X(ex), Y(eh + 0.0004), 0.0029 * S, 0, 7); c.fill();
    c.fillStyle = 'rgba(50,26,22,0.4)'; c.fillRect(X(ex) - 14, Y(top + 0.002), 28, 0.0034 * S);
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(X(ex - 0.0019), Y(eh + 0.0026), 1, 0, 7); c.fill(); c.restore();
    c.strokeStyle = `rgba(38,20,16,${f.f ? 0.95 : 0.8})`; c.lineWidth = f.f ? 2 : 1.4; c.lineCap = 'round'; c.beginPath(); q(top + 0.0055, 0); c.stroke();
    if (f.f) line([s * 0.0452, 0.1138, s * 0.0482, 0.1156], 'rgba(38,20,16,0.85)', 1.4);
    line([s * 0.0175, 0.1098, s * 0.031, bot - 0.0036, s * 0.045, 0.1128], 'rgba(96,48,38,0.45)', 0.8);
    line([s * 0.0168, 0.1155, s * 0.03, top + 0.0112, s * 0.0475, 0.1172], 'rgba(96,48,38,0.35)', 0.9);
    const t = 0.0021 * f.w, bh = f.f ? 0.0008 : 0; // brow: thick at the nose, thin at the end
    c.fillStyle = `rgba(${f.brow},${f.f ? 0.78 : 0.85})`; c.beginPath(); c.moveTo(X(s * 0.0135), Y(0.1315 + bh + t)); c.quadraticCurveTo(X(s * 0.032), Y(0.1412 + bh + t), X(s * 0.0495), Y(0.1325 + bh)); c.quadraticCurveTo(X(s * 0.032), Y(0.1385 + bh - t * 1.4), X(s * 0.0135), Y(0.1312 + bh - t)); c.fill();
    if (f.a) { line([s * 0.0165, 0.078, s * 0.0265, 0.069, s * 0.029, 0.054], `rgba(${dark},${f.lines ? 0.3 : 0.16})`, 1.2); line([s * 0.018, 0.1025, s * 0.03, 0.098, s * 0.042, 0.1045], `rgba(${dark},${f.lines ? 0.26 : 0.12})`, 1); }
    if (f.lines) line([s * 0.05, 0.111, s * 0.056, 0.114], `rgba(${dark},0.3)`, 0.8);
  }
  if (f.lines) for (const h of [0.153, 0.163]) line([-0.032, h, 0, h + 0.003, 0.032, h], `rgba(${dark},0.2)`, 1);
  if (f.glasses) {
    c.strokeStyle = f.f ? 'rgba(70,28,34,0.95)' : 'rgba(22,24,28,0.95)'; c.lineWidth = 1.9;
    for (const s of [-1, 1]) { c.fillStyle = 'rgba(225,238,246,0.1)'; roundRect(c, X(s * 0.0315) - 16, Y(0.1235), 32, 0.0265 * S, 6); c.fill(); c.stroke(); line([s * 0.053, 0.1175, s * 0.084, 0.1135], c.strokeStyle, 1.8); }
    line([-0.0098, 0.1155, 0, 0.1185, 0.0098, 0.1155], c.strokeStyle, 1.8);
  }
}
const TORSO = { jumper: 0, polo: 1, pe: 2, bib: 3, shirt: 4, blazer: 5, cardigan: 6, hivis: 7 }, SHIRT_WHITE = '#eef0f3', SHIRT_BLUE = '#b9cde2';
function paintTorso(c, k, back) {
  const X = (m) => 2 + (0.5 + m / 0.4) * 124, Y = (h) => 158 - ((h - 0.9) / 0.57) * 156;
  const poly = (pts, fill, stroke, w = 1) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b)))); if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
  const band = (h0, h1, col) => { c.fillStyle = col; c.fillRect(0, Y(h1), 128, Y(h0) - Y(h1)); };
  // soft folds in the cloth: at the waist, from the armpits, across the back
  const fold = (x0, h0, x1, h1, a) => { for (const [w, q] of [[7, a * 0.4], [3.5, a * 0.5], [1.4, a * 0.6]]) poly([[x0, h0], [(x0 + x1) / 2, (h0 + h1) / 2 - 0.006], [x1, h1]], null, `rgba(6,9,18,${q})`, w); };
  for (const s of [-1, 1]) { fold(s * 0.16, 1.33, s * 0.07, 1.24, 0.3); fold(s * 0.165, 1.2, s * 0.09, 1.15, 0.24); fold(s * 0.155, 1.05, s * 0.04, 1.02, 0.3); fold(s * 0.15, 1.0, s * 0.07, 0.985, 0.24); }
  if (back) { fold(-0.1, 1.38, 0.1, 1.38, 0.2); fold(0, 1.2, 0, 1.0, 0.16); }
  const rib = (h0, h1) => { band(h0, h1, 'rgba(0,0,8,0.2)'); for (let i = 0; i < 128; i += 3) { c.fillStyle = 'rgba(255,255,255,0.07)'; c.fillRect(i, Y(h1), 1.2, Y(h0) - Y(h1)); } c.fillStyle = 'rgba(0,0,10,0.4)'; c.fillRect(0, Y(h1) - 0.6, 128, 1.2); };
  const crest = (x, h, col = '#d9b454', fill = '#e9e6dc') => { const s = 0.0165; poly([[x - s, h + s], [x + s, h + s], [x + s, h - s * 0.3], [x, h - s * 1.5], [x - s, h - s * 0.3]], fill, col, 1.5); poly([[x, h + s * 0.7], [x, h - s * 0.9]], null, '#27406f', 1.3); poly([[x - s * 0.6, h + s * 0.2], [x + s * 0.6, h + s * 0.2]], null, '#27406f', 1.3); };
  const tie = (col, stripe, end) => { poly([[-0.012, 1.452], [0.012, 1.452], [0.0085, 1.425], [-0.0085, 1.425]], col, 'rgba(0,0,0,0.35)', 0.8); poly([[-0.0075, 1.425], [0.0075, 1.425], [0.02, end], [0, end - 0.02], [-0.02, end]], col); if (stripe) for (let h = 1.42; h > end; h -= 0.026) { const w = 0.008 + (1.425 - h) * 0.13; poly([[-w, h], [w, h - w * 0.9]], null, stripe, 1.5); } };
  const wings = (col, spread, drop) => { for (const s of [-1, 1]) poly([[s * 0.008, 1.458], [s * 0.06, 1.466], [s * spread, drop], [s * 0.014, 1.436]], col, 'rgba(20,26,40,0.35)', 0.9); };
  const lanyard = (col) => { for (const s of [-1, 1]) poly([[s * 0.05, 1.455], [s * 0.004, 1.18]], null, col, 1.6); poly([[-0.02, 1.175], [0.02, 1.175], [0.02, 1.115], [-0.02, 1.115]], '#f4f4f0', '#8a9096', 0.8); poly([[-0.014, 1.165], [-0.002, 1.165], [-0.002, 1.145], [-0.014, 1.145]], '#8b6f5c'); c.fillStyle = '#5a7ca8'; c.fillRect(X(-0.014), Y(1.136), 9, 1.4); };
  if (k === TORSO.jumper || k === TORSO.polo) {
    rib(0.918, 0.952);
    if (back) return;
    if (k === TORSO.jumper) {
      const V = [[-0.058, 1.468], [0, 1.342], [0.058, 1.468]];
      poly(V, SHIRT_WHITE); poly([[-0.05, 1.45], [0, 1.35], [0.05, 1.45]], null, 'rgba(40,50,80,0.18)', 3); tie('#1d2c55', '#d3b04a', 1.36);
      c.save(); c.beginPath(); V.forEach(([a, b], i) => (i ? c.lineTo(X(a), Y(b)) : c.moveTo(X(a), Y(b)))); c.closePath(); c.clip(); wings('#fbfcfd', 0.036, 1.412); c.restore();
      poly(V, null, 'rgba(8,12,28,0.95)', 3.4); poly(V.map(([a, b]) => [a * 1.12, b - 0.004]), null, 'rgba(120,140,190,0.35)', 0.9);
    } else { poly([[-0.013, 1.46], [0.013, 1.46], [0.006, 1.385], [-0.006, 1.385]], SHIRT_BLUE, 'rgba(30,50,80,0.4)', 0.8); wings(SHIRT_BLUE, 0.05, 1.398); }
    crest(0.083, 1.3);
  } else if (k === TORSO.pe) {
    for (const s of [-1, 1]) poly([[s * 0.2, 1.36], [s * 0.145, 1.3], [s * 0.128, 1.1], [s * 0.15, 0.9], [s * 0.2, 0.9]], 'rgba(28,44,86,0.9)');
    if (back) { c.fillStyle = 'rgba(28,44,86,0.95)'; c.font = '700 10px "IBM Plex Sans", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COLÁISTE', X(0), Y(1.355)); c.fillText('CHOLMCILLE', X(0), Y(1.315)); } else { poly([[-0.05, 1.462], [-0.03, 1.436], [0, 1.428], [0.03, 1.436], [0.05, 1.462]], null, 'rgba(28,44,86,0.95)', 3); crest(0.07, 1.315, '#1d2c55', '#d9b454'); }
  } else if (k === TORSO.bib) { // training bib over a white T-shirt
    for (const s of [-1, 1]) poly([[s * 0.2, 1.47], [s * 0.105, 1.47], [s * 0.112, 1.36], [s * 0.145, 1.25], [s * 0.2, 1.2]], '#e9ebec', 'rgba(30,30,30,0.5)', 1.2);
    poly([[-0.06, 1.468], [-0.045, back ? 1.44 : 1.405], [0, back ? 1.43 : 1.385], [0.045, back ? 1.44 : 1.405], [0.06, 1.468]], '#e9ebec', 'rgba(30,30,30,0.5)', 1.2); band(0.918, 0.926, 'rgba(0,0,0,0.3)');
  } else if (k === TORSO.shirt) {
    if (back) { poly([[-0.15, 1.375], [0.15, 1.375]], null, 'rgba(20,24,34,0.28)', 1); return; }
    wings('rgba(255,255,255,0.35)', 0.055, 1.4); poly([[0.007, 1.44], [0.007, 0.9]], null, 'rgba(20,24,34,0.35)', 1); for (let h = 1.4; h > 0.93; h -= 0.075) { c.fillStyle = 'rgba(250,250,245,0.9)'; c.beginPath(); c.arc(X(0), Y(h), 1.3, 0, 7); c.fill(); c.strokeStyle = 'rgba(20,24,34,0.5)'; c.lineWidth = 0.5; c.stroke(); }
    poly([[0.05, 1.3], [0.105, 1.3], [0.105, 1.235], [0.0775, 1.225], [0.05, 1.235], [0.05, 1.3]], null, 'rgba(20,24,34,0.3)', 1); lanyard('#2f6db0');
  } else if (k === TORSO.blazer) {
    if (back) { poly([[0, 1.45], [0, 0.9]], null, 'rgba(0,0,0,0.3)', 1.1); return; }
    const V = [[-0.056, 1.468], [0, 1.2], [0.056, 1.468]]; poly(V, '#e6eaf0'); poly([[0, 1.44], [0, 1.2]], null, 'rgba(30,36,50,0.3)', 0.9); wings('#f4f6f9', 0.04, 1.405);
    for (const s of [-1, 1]) { poly([[s * 0.056, 1.468], [s * 0.093, 1.39], [s * 0.07, 1.375], [s * 0.078, 1.355], [0, 1.2]], 'rgba(0,0,0,0.16)', 'rgba(0,0,0,0.55)', 1.2); poly([[s * 0.06, 1.05], [s * 0.125, 1.045]], null, 'rgba(0,0,0,0.5)', 1.8); }
    poly([[0, 1.2], [0.006, 0.9]], null, 'rgba(0,0,0,0.6)', 1.3); c.fillStyle = '#17181a'; c.beginPath(); c.arc(X(-0.007), Y(1.16), 1.8, 0, 7); c.fill(); lanyard('#2e8b57');
  } else if (k === TORSO.cardigan) {
    rib(0.918, 0.945); if (back) return;
    poly([[-0.052, 1.47], [-0.034, 1.3], [-0.026, 0.9], [0.026, 0.9], [0.034, 1.3], [0.052, 1.47]], '#efe9dd'); poly([[-0.045, 1.462], [0, 1.425], [0.045, 1.462]], null, 'rgba(90,70,50,0.4)', 1.4);
    for (const s of [-1, 1]) poly([[s * 0.054, 1.47], [s * 0.035, 1.3], [s * 0.027, 0.9]], null, 'rgba(0,0,0,0.4)', 2.4);
    for (let h = 1.25; h > 0.95; h -= 0.08) { c.fillStyle = 'rgba(245,240,230,0.85)'; c.beginPath(); c.arc(X(0.037), Y(h), 1.2, 0, 7); c.fill(); }
  } else { // hi-vis coat: two silver bands and braces
    for (const h of [1.0, 1.14]) { band(h, h + 0.05, '#c9ced2'); band(h + 0.022, h + 0.03, '#e9edef'); }
    for (const s of [-1, 1]) poly([[s * 0.085, 1.45], [s * 0.085, 1.17]], null, '#c9ced2', 13);
    if (back) { c.fillStyle = '#1d2a4d'; c.font = '700 12px "IBM Plex Sans", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAOR', X(0), Y(1.32)); c.fillText('SCOILE', X(0), Y(1.27)); } else { poly([[0, 1.46], [0, 0.9]], null, 'rgba(60,60,20,0.8)', 1.6); }
  }
}
function figureAtlas() {
  const K = LOW_POWER ? 1 : 2, [cv, c] = mkCanvas(ATL.S * K, ATL.S * K), R = mulberry32(77);
  c.scale(K, K);
  const cell = (x, y, w, h, fn) => { c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip(); c.translate(x, y); fn(w, h); c.restore(); };
  FACES.forEach((f, i) => cell((i % 8) * 128, Math.floor(i / 8) * 176, 128, 176, () => paintFace(c, f, R)));
  for (let k = 0; k < 8; k++) for (const b of [0, 1]) cell(k * 128, 352 + b * 160, 128, 160, () => paintTorso(c, k, b === 1));
  const st = (x0, y0, x1, y1, col, w = 1) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  // sleeves: jumper, shirt, T-shirt with bare arm, hi-vis, blazer. Up the picture = up the arm; the elbow is at 0.42 of the height
  for (let k = 0; k < 5; k++) cell(k * 64, 672, 64, 160, () => {
    if (k !== 2) for (let i = 0; i < 9; i++) { const y = 92 + (i - 4) * 5 + R() * 5, x = R() * 50; for (const [w, a] of [[4, 0.1], [1.5, 0.16]]) st(x, y, x + 16 + R() * 10, y + 5 * (R() - 0.5) * 2, `rgba(4,6,14,${a})`, w); }
    if (k === 0) { c.fillStyle = 'rgba(0,0,8,0.22)'; c.fillRect(0, 141, 64, 19); for (let i = 0; i < 64; i += 3) st(i, 142, i, 160, 'rgba(255,255,255,0.08)', 1); st(0, 141, 64, 141, 'rgba(0,0,10,0.4)', 1.2); }
    if (k === 1 || k === 4) { st(0, 144, 64, 144, 'rgba(10,12,20,0.35)', 1.2); for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(20,20,22,0.7)'; c.beginPath(); c.arc(14, 148 + i * 4, 1.2, 0, 7); c.fill(); } }
    if (k === 2) { c.fillStyle = 'rgba(28,44,86,0.9)'; c.fillRect(0, 56, 64, 7); }
    if (k === 3) for (const y of [70, 108]) { c.fillStyle = '#c9ced2'; c.fillRect(0, y, 64, 12); c.fillStyle = '#e9edef'; c.fillRect(0, y + 5, 64, 2); }
  });
  // legs: school trousers, jeans, tights, joggers, shorts with bare legs, chinos. Front and back at a quarter and three quarters across, outside in the middle
  for (let k = 0; k < 6; k++) cell(320 + k * 64, 672, 64, 192, () => {
    if (k !== 2 && k !== 4) { for (let i = 0; i < 12; i++) { const y = 82 + R() * 26, x = R() * 52; for (const [w, a] of [[4, 0.08], [1.4, 0.14]]) st(x, y, x + 14, y + (R() - 0.5) * 8, `rgba(4,5,10,${a})`, w); } for (let i = 0; i < 7; i++) { const x = R() * 50, y = 166 + R() * 18; st(x, y, x + 14, y + (R() - 0.5) * 5, 'rgba(4,5,10,0.16)', 1.6); } st(0, 189, 64, 189, 'rgba(0,0,0,0.3)', 1.5); }
    if (k === 0 || k === 5) for (const x of [16, 48]) { st(x, 20, x, 188, 'rgba(255,255,255,0.13)', 1.2); st(x + 1.6, 20, x + 1.6, 188, 'rgba(0,0,0,0.16)', 1.4); }
    if (k === 1) { for (const x of [16, 48]) { const g = c.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, 'rgba(190,206,226,0)'); g.addColorStop(0.5, 'rgba(190,206,226,0.24)'); g.addColorStop(1, 'rgba(190,206,226,0)'); c.fillStyle = g; c.fillRect(x - 12, 30, 24, 120); } st(32, 0, 32, 190, 'rgba(12,18,34,0.5)', 1.4); st(33.6, 0, 33.6, 190, 'rgba(206,156,86,0.5)', 0.7); }
    if (k === 3) { c.fillStyle = 'rgba(240,242,244,0.92)'; c.fillRect(30, 0, 4, 188); }
    if (k === 4) { c.fillStyle = 'rgba(240,242,244,0.92)'; c.fillRect(29, 0, 6, 84); st(0, 83, 64, 83, 'rgba(0,0,0,0.4)', 1.6); for (const x of [16, 48]) { const g = c.createRadialGradient(x, 104, 0, x, 104, 10); g.addColorStop(0, 'rgba(120,56,40,0.22)'); g.addColorStop(1, 'rgba(120,56,40,0)'); c.fillStyle = g; c.fillRect(x - 10, 94, 20, 20); } c.fillStyle = '#eceeee'; c.fillRect(0, 168, 64, 24); for (const y of [171, 175]) st(0, y, 64, y, 'rgba(40,60,110,0.7)', 1.2); }
  });
  // shoes, side on (toe to the right, mirrored over the top): black leather; runners with a white sole
  for (let k = 0; k < 2; k++) cell(704 + k * 128, 672, 128, 64, () => {
    c.fillStyle = k ? '#eef0ef' : 'rgba(0,0,0,0.85)'; c.fillRect(0, k ? 46 : 53, 128, 20); st(0, k ? 46 : 53, 128, k ? 46 : 53, k ? 'rgba(20,20,24,0.4)' : 'rgba(255,255,255,0.18)', 1.2);
    for (let i = 0; i < 4; i++) st(54 + i * 7, 4, 54 + i * 7, 17, k ? '#f5f6f6' : 'rgba(4,4,5,0.95)', 2.6);
    if (k) for (let i = 0; i < 3; i++) st(46 + i * 8, 20, 38 + i * 8, 44, 'rgba(245,246,246,0.92)', 3.2); else { st(92, 4, 88, 50, 'rgba(0,0,0,0.5)', 1.4); st(30, 14, 40, 50, 'rgba(255,255,255,0.1)', 1.6); }
    c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(106, 24, 12, 7, 0, 0, 7); c.fill();
  });
  // hair: strands, curls. Black ink only, and ink over a colour scales it: a light strand is a line with less ink, so it is never more than a little
  // lighter than the hair itself (white lines looked like chalk on black hair)
  const ink = (light, a) => { c.globalCompositeOperation = light ? 'destination-out' : 'source-over'; c.strokeStyle = `rgba(0,0,0,${a})`; }, ground = () => { c.fillStyle = `rgba(0,0,0,${HAIR_INK * 0.8})`; c.fillRect(0, 0, 128, 128); };
  cell(704, 740, 128, 128, () => { ground(); for (let i = 0; i < 190; i++) { const x = R() * 128, l = R() < 0.42, a = R(); ink(l, l ? 0.25 + a * 0.6 : 0.06 + a * 0.16); c.lineWidth = 0.7 + R() * 1.5; c.beginPath(); const y = R() * 50 - 10; c.moveTo(x, y); c.bezierCurveTo(x + (R() - 0.5) * 9, y + 34, x + (R() - 0.5) * 9, y + 68, x + (R() - 0.5) * 7, y + 100); c.stroke(); } });
  cell(832, 740, 128, 128, () => { ground(); for (let i = 0; i < 330; i++) { const x = R() * 128, y = R() * 128, r = 3 + R() * 5, l = R() < 0.4, a = R(); ink(l, l ? 0.3 + a * 0.6 : 0.14 + a * 0.2); c.lineWidth = 1 + R() * 1.5; c.beginPath(); c.arc(x, y, r, R() * 6, R() * 6 + 3.6); c.stroke(); } });
  // bag, seen from behind
  cell(0, 836, 192, 186, () => {
    const g = c.createLinearGradient(0, 0, 192, 0); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(0.14, 'rgba(0,0,0,0)'); g.addColorStop(0.86, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); c.fillStyle = g; c.fillRect(0, 0, 192, 186);
    c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 2.4; roundRect(c, 40, 88, 112, 76, 12); c.stroke(); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fill();
    c.strokeStyle = 'rgba(210,214,218,0.65)'; c.lineWidth = 1.4; roundRect(c, 46, 94, 100, 60, 10); c.beginPath(); c.moveTo(46, 100); c.lineTo(146, 100); c.stroke(); c.beginPath(); c.moveTo(30, 82); c.quadraticCurveTo(34, 16, 96, 14); c.quadraticCurveTo(158, 16, 162, 82); c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 2.6; c.stroke(); c.strokeStyle = 'rgba(210,214,218,0.5)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(226,230,232,0.75)'; c.fillRect(58, 126, 76, 4); c.fillStyle = 'rgba(240,240,236,0.8)'; roundRect(c, 82, 48, 28, 16, 3); c.fill(); st(88, 56, 104, 56, 'rgba(20,24,30,0.7)', 2);
  });
  // hand: gaps between the fingers, knuckles
  cell(200, 836, 64, 96, () => { for (const z of [-0.0195, -0.001, 0.0175]) { const x = 32 + (z / 0.1) * 60; st(x, 52, x * 0.94 + 2, 92, 'rgba(110,52,40,0.5)', 1.5); } for (const z of [-0.028, -0.01, 0.008, 0.026]) { const x = 32 + (z / 0.1) * 60; c.fillStyle = 'rgba(180,90,72,0.2)'; c.beginPath(); c.arc(x, 48, 3.4, 0, 7); c.fill(); st(x - 2, 70, x + 2, 70, 'rgba(110,52,40,0.3)', 1); } });
  cell(272, 836, 40, 56, () => { c.strokeStyle = 'rgba(120,48,38,0.5)'; c.lineWidth = 3; c.beginPath(); c.arc(21, 24, 9, 2.2, 6.6); c.stroke(); c.fillStyle = 'rgba(96,36,28,0.45)'; c.beginPath(); c.ellipse(24, 32, 4, 7, 0.2, 0, 7); c.fill(); });
  // skirt: box pleats
  cell(320, 868, 256, 150, () => { for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.16, 'rgba(0,0,0,0.05)'); g.addColorStop(0.75, 'rgba(255,255,255,0.07)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.fillRect(i * 16, 18, 16, 132); } st(0, 146, 256, 146, 'rgba(0,0,0,0.3)', 1.4); });
  // a person's shadow on the ground: soft dark figure, feet at the lower edge
  cell(...ATL.shade, (w, h) => {
    const X = (x) => w / 2 + (x / 0.68) * w, Y = (y) => h - 2 - (y / 1.76) * (h - 4), k = w / 0.68;
    for (const [m, a] of [[0.075, 0.14], [0.05, 0.18], [0.028, 0.26], [0.008, 0.4]]) {
      const q = `rgba(0,0,0,${a})`, li = (x0, y0, x1, y1, r) => st(X(x0), Y(y0), X(x1), Y(y1), q, (r + m) * 2 * k);
      for (const s of [-1, 1]) li(s * 0.1, 0.0, s * 0.085, 0.86, 0.05); li(0, 0.9, 0, 1.32, 0.115); for (const s of [-1, 1]) li(s * 0.17, 1.36, s * 0.21, 0.86, 0.03); li(0, 1.58, 0, 1.64, 0.08);
    }
  });
  const t = toTex(cv, { repeat: false }); t.name = 'Figures';
  return t;
}

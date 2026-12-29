// ---------------------------------------------------------------------------
// Props: prefab fittings (chairs, desks, lockers, WCs, basins, machines, benches, bins...) are built once as
// small vertex-coloured meshes, placed many times, and baked into a handful of merged meshes per floor.
// That keeps the draw calls low however much detail there is, and lets walking draw only the floors you
// can see. Tiny items (books on desks, bags, taps, detectors) are only drawn when you walk.
// ---------------------------------------------------------------------------
const PROP = { defs: {}, items: [], meshes: [], visKey: '' };
const _pcol = new THREE.Color();
const BOX_FACES = ['+x', '-x', '+y', '-y', '+z', '-z']; // order of the faces of a BoxGeometry
const LEAF_LINE = [[0, 0.12], [0.45, 1], [1, 0]]; // plain outline of a leaf: narrow foot, widest near the middle, pointed
class PGeo {
  constructor() { this.geos = []; }
  _add(g, col) {
    g.deleteAttribute('uv');
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    _pcol.set(col);
    for (let i = 0; i < n; i++) { a[i * 3] = _pcol.r; a[i * 3 + 1] = _pcol.g; a[i * 3 + 2] = _pcol.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.geos.push(g);
    return this;
  }
  box(x0, x1, y0, y1, z0, z1, col) { return this._add(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), col); }
  // box centred at (cx,cy,cz), size (sx,sy,sz), rotated about y (then x, z if given)
  rbox(cx, cy, cz, sx, sy, sz, ry, col, rx = 0, rz = 0) { const g = new THREE.BoxGeometry(sx, sy, sz); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(cx, cy, cz); return this._add(g, col); }
  cyl(x, z, r, y0, y1, col, seg = 10, rTop = r) { return this._add(new THREE.CylinderGeometry(rTop, r, y1 - y0, seg).translate(x, (y0 + y1) / 2, z), col); }
  cylX(y, z, r, x0, x1, col, seg = 8) { const g = new THREE.CylinderGeometry(r, r, x1 - x0, seg); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, z); return this._add(g, col); }
  cylZ(x, y, r, z0, z1, col, seg = 8) { const g = new THREE.CylinderGeometry(r, r, z1 - z0, seg); g.rotateX(Math.PI / 2); g.translate(x, y, (z0 + z1) / 2); return this._add(g, col); }
  // tube between two points (for frames, rails, legs at an angle)
  tube(ax, ay, az, bx, by, bz, r, col, seg = 6) {
    const a = V3(ax, ay, az), b = V3(bx, by, bz), d = b.clone().sub(a), L = d.length();
    const g = new THREE.CylinderGeometry(r, r, L, seg);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()));
    g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    return this._add(g, col);
  }
  // thin open-ended rod (4 sides) between two points: cheap legs, rails and frames
  rod(ax, ay, az, bx, by, bz, r, col) {
    const a = V3(ax, ay, az), d = V3(bx - ax, by - ay, bz - az), L = d.length();
    const g = new THREE.CylinderGeometry(r, r, L, 4, 1, true);
    g.rotateY(Math.PI / 4);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()));
    g.translate(a.x + (bx - ax) / 2, a.y + (by - ay) / 2, a.z + (bz - az) / 2);
    return this._add(g, col);
  }
  sph(x, y, z, r, col, sx = 1, sy = 1, sz = 1, w = 8, h = 6) { const g = new THREE.SphereGeometry(r, w, h); g.scale(sx, sy, sz); g.translate(x, y, z); return this._add(g, col); }
  torus(x, y, z, r, t, col, seg = 14, rx = Math.PI / 2, ry = 0) { const g = new THREE.TorusGeometry(r, t, 4, seg); g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); return this._add(g, col); }
  // indexed triangles with their own normals; a closed solid that came out inside out is turned
  _tri(pos, idx, col) {
    let v = 0;
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
      v += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
    }
    if (v < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return this._add(g, col);
  }
  // solid through a row of four-cornered cross-sections [[x,y,z] x4]: curved seats, shells, tapered and bent parts.
  // Smooth along the row, crisp along its four edges; 8(n-1)+4 triangles
  loft(S, col) {
    const pos = [], idx = [], n = S.length;
    const push = (p) => { pos.push(p[0], p[1], p[2]); return pos.length / 3 - 1; };
    for (let e = 0; e < 4; e++) {
      let a, b;
      for (let k = 0; k < n; k++) {
        const c = push(S[k][e]), d = push(S[k][(e + 1) % 4]);
        if (k) idx.push(a, b, d, a, d, c);
        a = c; b = d;
      }
    }
    for (const [k, flip] of [[0, true], [n - 1, false]]) {
      const [a, b, c, d] = S[k].map(push);
      if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
    }
    return this._tri(pos, idx, col);
  }
  // convex outline [[u,v]...] pushed from a0 to a1 along an axis: 'y' outline is [x,z], 'x' is [z,y], 'z' is [x,y]
  prism(pts, a0, a1, col, axis = 'y') {
    const at = (p, a) => (axis === 'y' ? [p[0], a, p[1]] : axis === 'x' ? [a, p[1], p[0]] : [p[0], p[1], a]);
    const pos = [], idx = [], n = pts.length;
    const push = (p) => { pos.push(...p); return pos.length / 3 - 1; };
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const a = push(at(p, a0)), b = push(at(q, a0)), c = push(at(q, a1)), d = push(at(p, a1));
      idx.push(a, b, c, a, c, d);
    }
    for (const [a, flip] of [[a0, true], [a1, false]]) {
      const base = pos.length / 3;
      for (const p of pts) push(at(p, a));
      for (let i = 1; i < n - 1; i++) if (flip) idx.push(base, base + i + 1, base + i); else idx.push(base, base + i, base + i + 1);
    }
    this._tri(pos, idx, col); this.geos[this.geos.length - 1].userData.solid = true; return this;
  }
  // box with rounded corners seen along an axis (r = corner radius; seg 1 = chamfer, 28 triangles; seg 2 = 44)
  slab(x0, x1, y0, y1, z0, z1, r, col, axis = 'y', seg = 1) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0];
    const [u0, u1, v0, v1, a0, a1] = axis === 'y' ? [x0, x1, z0, z1, y0, y1] : axis === 'x' ? [z0, z1, y0, y1, x0, x1] : [x0, x1, y0, y1, z0, z1];
    const pts = [];
    for (const [cu, cv, a] of [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 1], [u0 + r, v0 + r, 2], [u1 - r, v0 + r, 3]])
      for (let k = 0; k <= seg; k++) { const t = (a + k / seg) * Math.PI / 2; pts.push([cu + Math.cos(t) * r, cv + Math.sin(t) * r]); }
    return this.prism(pts, a0, a1, col, axis);
  }
  // turned shape about a vertical axis through (x, z): profile [[r, y]...] from the bottom up; sx, sz squash it to an oval
  lathe(x, z, prof, col, seg = 10, sx = 1, sz = 1) {
    const pos = [], idx = [];
    for (let j = 0; j < prof.length - 1; j++) {
      const base = pos.length / 3;
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        for (const [r, y] of [prof[j], prof[j + 1]]) pos.push(x + c * r * sx, y, z + s * r * sz);
      }
      for (let i = 0; i < seg; i++) {
        const a = base + i * 2;
        if (prof[j][0] > 0) idx.push(a, a + 1, a + 2);
        if (prof[j + 1][0] > 0) idx.push(a + 2, a + 1, a + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return this._add(g, col);
  }
  // run of thin rods through the points [[x,y,z]...] (8 triangles each)
  pipe(pts, r, col) { for (let i = 1; i < pts.length; i++) this.rod(...pts[i - 1], ...pts[i], r, col); return this; }
  // flat top of a sink or basin with an oval hole in it: the rectangle's edge is joined to the ellipse (32 triangles)
  holed(x0, x1, z0, z1, y, cx, cz, rx, rz, col, seg = 16) {
    const pos = [], idx = [];
    for (let k = 0; k < seg; k++) {
      const a = ((k + 0.5 * ((seg / 4) % 2)) / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const t = Math.min(c > 1e-6 ? (x1 - cx) / c : c < -1e-6 ? (x0 - cx) / c : 1e9, s > 1e-6 ? (z1 - cz) / s : s < -1e-6 ? (z0 - cz) / s : 1e9);
      let ox = cx + c * t, oz = cz + s * t;
      if (k % (seg / 4) === seg / 8) { ox = c > 0 ? x1 : x0; oz = s > 0 ? z1 : z0; } // the four corners
      pos.push(cx + c * rx, y, cz + s * rz, ox, y, oz);
      const i = k * 2, j = ((k + 1) % seg) * 2;
      idx.push(i, j + 1, i + 1, i, j, j + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return this._add(g, col);
  }
  // flat disc facing +x (8 to 20 triangles less than a cylinder seen only from the front)
  disc(x, y, z, r, col, seg = 10) { const g = new THREE.CircleGeometry(r, seg); g.rotateY(Math.PI / 2); g.translate(x, y, z); return this._add(g, col); }
  // one flat face through three or four points; `to` is a direction it must face (else the points run counter-clockwise seen from its front)
  quad(p, col, to = null) {
    if (to) { const u = V3(...p[1]).sub(V3(...p[0])), v = V3(...p[2]).sub(V3(...p[0])); if (u.cross(v).dot(V3(...to)) < 0) p = [...p].reverse(); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
    g.setIndex(p.length > 3 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]); g.computeVertexNormals();
    return this._add(g, col);
  }
  // lathe about an axis along x through (y, z), for round things on a wall: profile [[r, x]...] from the wall outwards
  turnX(y, z, prof, col, seg = 14) { this.lathe(0, 0, prof, col, seg); this.geos[this.geos.length - 1].rotateZ(-Math.PI / 2).translate(0, y, z); return this; }
  // bent sheet: the points [[x, y]...] of its line seen from the side, half its width (one number or one per point), its thickness; 8(n-1)+4 triangles
  sheet(pts, w, t, col, z = 0) {
    return this.loft(pts.map(([x, y], k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Array.isArray(w) ? w[k] : w;
      const nx = ((a[1] - b[1]) / L) * t / 2, ny = ((b[0] - a[0]) / L) * t / 2;
      return [[x - nx, y - ny, z - h], [x + nx, y + ny, z - h], [x + nx, y + ny, z + h], [x - nx, y - ny, z + h]];
    }), col);
  }
  // the box drawn last: one of its faces ('+x', '-x', '+y' ...) in a colour of its own / without the faces named (a carcass open at the top)
  face(f, col) { const c = this.geos[this.geos.length - 1].attributes.color, k = BOX_FACES.indexOf(f) * 4; _pcol.set(col); for (let i = k; i < k + 4; i++) c.setXYZ(i, _pcol.r, _pcol.g, _pcol.b); return this; }
  open(...f) { const g = this.geos[this.geos.length - 1]; g.setIndex([...g.index.array].filter((_, i) => !f.includes(BOX_FACES[Math.floor(i / 6)]))); g.userData.open = true; return this; }
  // upright rectangle facing +x (label, display, grip) and level rectangle [x0, x1, z0, z1] with a rectangular hole (worktop round a sink)
  label(x, y0, y1, z0, z1, col) { return this.quad([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], col, [1, 0, 0]); }
  frame(o, h, y, col) {
    const c = ([a, b, d, e]) => [[a, y, d], [b, y, d], [b, y, e], [a, y, e]], O = c(o), H = c(h);
    for (let i = 0; i < 4; i++) this.quad([O[i], O[(i + 1) % 4], H[(i + 1) % 4], H[i]], col, [0, 1, 0]);
    return this;
  }
  // bowl seen from above: four walls leaning in by d from the rectangle [x0, x1, z0, z1] at y1 to the floor at y0
  bowl([x0, x1, z0, z1], y1, y0, d, col, floor = col) {
    const c = (e, y) => [[x0 + e, y, z0 + e], [x1 - e, y, z0 + e], [x1 - e, y, z1 - e], [x0 + e, y, z1 - e]], O = c(0, y1), B = c(d, y0);
    for (let i = 0; i < 4; i++) this.quad([O[i], O[(i + 1) % 4], B[(i + 1) % 4], B[i]], col, [[0, 0, 1], [-1, 0, 0], [0, 0, -1], [1, 0, 0]][i]);
    return this.quad(B, floor, [0, 1, 0]);
  }
  // tube with four sides through the points [[x, y, z]...], mitred at the bends (taps, hoses, rails); 8 triangles a piece
  hose(pts, r, col) {
    const p = pts.map((q) => V3(...q)), u = V3(), t = V3(), w = V3();
    return this.loft(p.map((q, k) => {
      t.copy(p[Math.min(k + 1, p.length - 1)]).sub(p[Math.max(k - 1, 0)]).normalize();
      if (!k) u.set(0, 0, 1).addScaledVector(t, -t.z), u.lengthSq() < 0.05 && u.set(1, 0, 0);
      u.addScaledVector(t, -u.dot(t)).normalize(); w.crossVectors(t, u);
      return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [q.x + (u.x * a + w.x * b) * r * 0.75, q.y + (u.y * a + w.y * b) * r * 0.75, q.z + (u.z * a + w.z * b) * r * 0.75]);
    }), col);
  }
  // parts built in a frame of their own, then turned about z, x and y (in this order) and moved into place
  sub(x, y, z, rz, rx, ry, fn) {
    const Q = new PGeo(); fn(Q);
    for (const g of Q.geos) { if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); this.geos.push(g.translate(x, y, z)); }
    return this;
  }
  // leaves, all in one shape: fn gets leaf(x, y, z, a, up, bend, L, w, c0, c1, line, fold, edge): from its foot at (x, y, z) a flat strip
  // of the length L and the half width w runs towards the heading a, climbs at the angle up and has bent down by bend at its tip. line is
  // its outline [[share of L, share of w]...], fold lowers the midrib by this share of the width, the colour runs from c0 to c1 (its
  // edges: edge). Drawn on both sides: 6 triangles for the plain outline, 16 with a midrib
  foliage(fn) {
    const pos = [], col = [], idx = [], c0 = new THREE.Color(), c1 = new THREE.Color(), ce = new THREE.Color(), c = new THREE.Color();
    fn((x, y, z, a, up, bend, L, w, from, to = from, line = LEAF_LINE, fold = 0, edge = null) => {
      const hx = Math.cos(a), hz = -Math.sin(a), R = []; let u = 0, v = 0, t0 = 0;
      c0.set(from); c1.set(to); if (edge) ce.set(edge);
      for (const [t, s] of line) {
        const m = up - bend * (t + t0) / 2, d = (t - t0) * L, e = up - bend * t, h = w * s, f = h * fold; u += Math.cos(m) * d; v += Math.sin(m) * d; t0 = t;
        const X = x + hx * u, Z = z + hz * u;
        R.push({ t, s, mid: [X + hx * Math.sin(e) * f, y + v - Math.cos(e) * f, Z + hz * Math.sin(e) * f], l: [X - hz * h, y + v, Z + hx * h], r: [X + hz * h, y + v, Z - hx * h] });
      }
      for (const [p, q, o] of fold ? [['mid', 'l', 1], ['mid', 'r', -1]] : [['r', 'l', 1]]) for (const side of [1, -1]) {
        const b = pos.length / 3;
        for (const k of R) for (const n of [p, q]) { pos.push(...k[n]); c.copy(c0).lerp(c1, k.t); if (edge && n !== 'mid') c.copy(ce); col.push(c.r, c.g, c.b); }
        for (let i = 0; i < R.length - 1; i++) {
          const j = b + i * 2, T = []; if (R[i].s) T.push([j, j + 1, j + 2]); if (R[i + 1].s) T.push([j + 1, j + 3, j + 2]);
          for (const t of T) idx.push(...(o * side > 0 ? t : [t[0], t[2], t[1]]));
        }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals(); this.geos.push(g);
    return this;
  }
  // One geometry of all parts. Faces nobody can see are left out: those inside or flat against another solid part, and those lying in the
  // planes named in unseen: 'y' (y = 0, the object stands on it), 'x' (x = 0, it is fixed to it)
  build(unseen = []) {
    const solid = (g) => g.userData.open ? false : g.userData.solid || g.type === 'BoxGeometry' || g.type === 'SphereGeometry' || (g.type === 'CylinderGeometry' && !g.parameters.openEnded);
    const S = this.geos.map((g) => { g.computeBoundingBox(); return { g, B: g.boundingBox, P: g.attributes.position.array, I: g.index.array, solid: solid(g), planes: null }; });
    const normal = (P, a, b, c) => { // unit normal of a triangle and its distance from the origin
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      return [x / l, y / l, z / l, (x * P[a] + y * P[a + 1] + z * P[a + 2]) / l];
    };
    const planes = (s) => { // the planes of a convex part, each once
      if (!s.planes) { s.planes = []; for (let i = 0; i < s.I.length; i += 3) { const n = normal(s.P, s.I[i] * 3, s.I[i + 1] * 3, s.I[i + 2] * 3); if (!s.planes.some((q) => q[0] * n[0] + q[1] * n[1] + q[2] * n[2] > 0.99999 && Math.abs(q[3] - n[3]) < 1e-5)) s.planes.push(n); } }
      return s.planes;
    };
    // could the triangle lie within the convex part o? By its box first, that settles most; then each corner, moved out of its face by less than a millimetre
    const inBox = ({ min: a, max: b }, P, v) => P[v] > a.x - 2e-3 && P[v] < b.x + 2e-3 && P[v + 1] > a.y - 2e-3 && P[v + 1] < b.y + 2e-3 && P[v + 2] > a.z - 2e-3 && P[v + 2] < b.z + 2e-3;
    const within = (o, P, v, n) => {
      const x = P[v] + n[0] * 8e-4, y = P[v + 1] + n[1] * 8e-4, z = P[v + 2] + n[2] * 8e-4;
      for (const q of planes(o)) if (q[0] * x + q[1] * y + q[2] * z > q[3] + 3e-5) return false;
      return true;
    };
    const lists = unseen.map((a) => (a === 'x' ? 0 : 1));
    for (const s of S) {
      const { B, P, I } = s, near = S.filter((o) => o !== s && o.solid && o.B.min.x <= B.max.x + 1e-3 && o.B.max.x >= B.min.x - 1e-3 && o.B.min.y <= B.max.y + 1e-3 && o.B.max.y >= B.min.y - 1e-3 && o.B.min.z <= B.max.z + 1e-3 && o.B.max.z >= B.min.z - 1e-3);
      if (!near.length && !lists.length) continue;
      s.keep = [];
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; let n = null, seen = true;
        for (const k of lists) if (seen && Math.abs(P[a + k]) < 0.0015 && Math.abs(P[b + k]) < 0.0015 && Math.abs(P[c + k]) < 0.0015 && (n = n || normal(P, a, b, c))[k] < -0.99) seen = false;
        for (let j = 0; seen && j < near.length; j++) {
          const o = near[j]; if (!inBox(o.B, P, a) || !inBox(o.B, P, b) || !inBox(o.B, P, c)) continue;
          n = n || normal(P, a, b, c); if (within(o, P, a, n) && within(o, P, b, n) && within(o, P, c, n)) seen = false;
        }
        if (seen) s.keep.push(I[i], I[i + 1], I[i + 2]);
      }
    }
    for (const s of S) if (s.keep && s.keep.length < s.I.length) { // without the points no face uses any more
      const src = s.g.attributes, at = new Int32Array(src.position.count).fill(-1), used = [];
      const I = s.keep.map((v) => { if (at[v] < 0) at[v] = used.push(v) - 1; return at[v]; });
      s.g = new THREE.BufferGeometry(); s.g.setIndex(I);
      for (const k in src) { const f = src[k].array, a = new Float32Array(used.length * 3); used.forEach((v, w) => { a[w * 3] = f[v * 3]; a[w * 3 + 1] = f[v * 3 + 1]; a[w * 3 + 2] = f[v * 3 + 2]; }); s.g.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
    }
    const g = mergeGeometries(S.filter((s) => !s.keep || s.keep.length).map((s) => s.g));
    g.computeBoundingSphere(); return g;
  }
}
// kind: 'prop' (lit, casts), 'small' (walk-only detail), 'glow' (self-lit screens and signs), 'mirror'
// objects placed so often that the faces nobody ever sees are left out: undersides of what always stands on a floor or a table (y), backs of
// what is always fixed to a wall (x)
const UNSEEN = {
  y: 'copies swivel monitor pencilCase bag shelving desk1 table tdesk showerKit parkBench changingBench armchair locker locker2 cupboard filing eurobin bollard litBollard bins3 sewing extinguishers flagpole copier wc wcUA labBench phone'.split(' '),
  x: 'pinboard wboard grabRail grabRailV sounder basin basinUA towelDisp soapDisp callPoint emLight hooks'.split(' '),
};
function prefab(name, kind, fn) { const P = new PGeo(); fn(P); PROP.defs[name] = { geo: P.build(['x', 'y'].filter((a) => UNSEEN[a].includes(name))), kind }; }
const LVL_GROUP = (y) => (y < 1.6 ? 0 : y < 6.2 ? 1 : 2); // ground | first (and the SEN wing's mezzanine) | second
// place a prefab: rot turns its local +x (its "front") to face (cos rot, -sin rot); s = scale (number or [x,y,z])
let CUR_FY = null; // floor of the room being furnished (so ceiling fittings stay with their floor)
function putAll(name, x, y, z, rot, tint, s, g) {
  // a plain box stretched to a long thin strip is laid in pieces like the strips of the building (inPieces)
  if (name === 'unitBox' && Array.isArray(s)) for (const k of [0, 2]) {
    const n = inPieces(s[k], Math.min(s[1], s[2 - k])); if (n < 2) continue;
    const q = [...s]; q[k] /= n; const ux = k ? Math.sin(rot) : Math.cos(rot), uz = k ? Math.cos(rot) : -Math.sin(rot);
    for (let i = 0; i < n; i++) { const o = ((i + 0.5) / n - 0.5) * s[k]; PROP.items.push({ name, x: x + ux * o, y, z: z + uz * o, rot, tint, s: q, g }); }
    return;
  }
  PROP.items.push({ name, x, y, z, rot, tint, s, g });
}
function put(name, x, y, z, rot = 0, tint = null, s = 1, floorY = CUR_FY ?? y) { putAll(name, x, y, z, rot, tint, s, LVL_GROUP(floorY)); }
const _tilt = new THREE.Quaternion(), _tiltAxis = new THREE.Vector3(0, 0, 1), _leanAxis = new THREE.Vector3(-1, 0, 0);
function putX(name, x, y, z, rot = 0, tint = null, s = 1) { putAll(name, x, y, z, rot, tint, s, -1); }

// ---- signs, posters and screens: one canvas atlas, quads baked like the props --------------------------------
const SIGN = { canvas: null, ctx: null, tex: null, cells: new Map(), shelves: [], top: 0, quads: [], W: 2048, H: 3456, full: false };
function signAtlas() {
  if (SIGN.canvas) return;
  SIGN.canvas = document.createElement('canvas'); SIGN.canvas.width = SIGN.W; SIGN.canvas.height = SIGN.H;
  SIGN.ctx = SIGN.canvas.getContext('2d');
  SIGN.ctx.clearRect(0, 0, SIGN.W, SIGN.H);
  signCell('__blank', 8, 8, (c, w, h) => { c.fillStyle = '#e9e7e0'; c.fillRect(0, 0, w, h); });
}
// allocate (once per id) a cell of w x h pixels and draw into it
function signCell(id, w, h, draw, k = 1) { // k: drawn as w x h, kept at that fraction of the size
  if (SIGN.cells.has(id)) return SIGN.cells.get(id);
  if (k !== 1) { const W = w, H = h; return signCell(id, Math.round(W * k), Math.round(H * k), (c) => { c.scale(Math.round(W * k) / W, Math.round(H * k) / H); draw(c, W, H); }); }
  signAtlas();
  const pad = 3, room = (waste) => SIGN.shelves.filter((q) => q.x + w <= SIGN.W && h <= q.h && h > q.h * waste).sort((p, q) => p.h - q.h)[0];
  let S = room(0.62); // the shelf it fits best, or a new one
  if (!S && SIGN.top + h <= SIGN.H) { S = { x: 0, y: SIGN.top, h }; SIGN.top += h + pad; SIGN.shelves.push(S); }
  if (!(S = S || room(0))) { if (!SIGN.full) console.warn('sign atlas full at', id); SIGN.full = true; const b = SIGN.cells.get('__blank'); SIGN.cells.set(id, b); return b; }
  const x = S.x, y = S.y; S.x += w + pad;
  const c = SIGN.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore();
  const cell = { u0: (x + 0.5) / SIGN.W, u1: (x + w - 0.5) / SIGN.W, v0: 1 - (y + h - 0.5) / SIGN.H, v1: 1 - (y + 0.5) / SIGN.H, w, h };
  SIGN.cells.set(id, cell);
  return cell;
}
const SANS = '"IBM Plex Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
function fitFont(c, text, maxW, size, weight = 600, fam = SANS) {
  let s = size;
  do { c.font = `${weight} ${s}px ${fam}`; if (c.measureText(text).width <= maxW) break; s -= 1; } while (s > 6);
  return s;
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
// wall sign: a quad facing (cos rot, -sin rot), centred at (x, y, z); kind 'sign' (printed), 'lit' (self-lit), 'decal' (alpha)
function signQuad(cell, x, y, z, rot, w, h, kind = 'sign', floorY = CUR_FY ?? y, ext = false) {
  if (!cell) return;
  SIGN.quads.push({ cell, x, y, z, rot, w, h, kind, g: ext ? -1 : LVL_GROUP(floorY), flat: false });
}
// flat decal lying on the ground (road text, bay symbols): reads along direction rot
function flatDecal(cell, x, y, z, rot, w, h) { if (cell) SIGN.quads.push({ cell, x, y, z, rot, w, h, kind: 'decal', g: -1, flat: true }); }

// ---- baking -------------------------------------------------------------------------------------------------------
// spatial cells (15 m east-west x two north-south halves) so the frustum and the walker's position can drop far ones
const BAND = (x, z = 0) => Math.max(0, Math.min(6, Math.floor((x + 3) / 15))) * 2 + (z < -25 ? 0 : 1);
// objects that come in several looks: which one stands at a place follows from the place; the items keep the first name
const PROP_LOOKS = { plantPot: ['plantPot', 'plantDragon', 'plantLeaf'] };
const propLook = (it) => { const L = PROP_LOOKS[it.name]; return L ? { ...it, name: L[(((Math.round(it.x / 2.6) + Math.round(it.z / 3.6)) % L.length) + L.length) % L.length] } : it; };
function buildProps() {
  MAT.prop = emissiveByColor(new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true }));
  MAT.prop.userData.pbr = { roughness: 0.7, metalness: 0 };
  INTERIOR_MATS.push(MAT.prop);
  MAT.propX = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
  MAT.propX.userData.pbr = { roughness: 0.85, metalness: 0 };
  MAT.propGlow = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true });
  MAT.mirror = new THREE.MeshStandardMaterial({ color: 0xdfe7ea, metalness: 0.9, roughness: 0.12, envMapIntensity: 1.1, emissive: 0x8d9aa2, emissiveIntensity: 0.45 });
  MAT.mirror.userData.pbr = { roughness: 0.05, metalness: 1 };
  const grpI = new THREE.Group(); grpI.name = 'Fittings';
  const grpX = new THREE.Group(); grpX.name = 'Street_Furniture';
  // group instances into buckets: (floor group, band, kind)
  const buckets = new Map();
  for (const it0 of PROP.items) {
    const it = propLook(it0), d = PROP.defs[it.name];
    if (!d) { console.warn('missing prefab', it.name); continue; }
    const kind = it.g < 0 ? (d.kind === 'glow' ? 'glowX' : d.kind === 'mirror' ? 'mirror' : 'ext') : d.kind;
    const band = it.g < 0 ? 0 : BAND(it.x, it.z); // outdoors: one mesh per kind
    const key = it.g + '|' + band + '|' + kind;
    let b = buckets.get(key); if (!b) buckets.set(key, (b = { g: it.g, band, kind, list: [] }));
    b.list.push(it);
  }
  const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  const v = new THREE.Vector3(), n = new THREE.Vector3(), tint = new THREE.Color();
  let tris = 0;
  for (const b of buckets.values()) {
    let nv = 0, ni = 0;
    for (const it of b.list) { const g = PROP.defs[it.name].geo; nv += g.attributes.position.count; ni += g.index.count; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    for (const it of b.list) {
      const g = PROP.defs[it.name].geo, P = g.attributes.position, N = g.attributes.normal, Cc = g.attributes.color, I = g.index;
      const s = it.s;
      q.setFromAxisAngle(Y, it.rot); if (it.tilt) q.multiply(_tilt.setFromAxisAngle(_tiltAxis, it.tilt)); if (it.lean) q.multiply(_tilt.setFromAxisAngle(_leanAxis, it.lean)); // on sloping ground. tilt: its +x end up, lean: its +z end up
      m.compose(p.set(it.x, it.y, it.z), q, Array.isArray(s) ? sc.set(s[0], s[1], s[2]) : sc.set(s, s, s));
      nm.getNormalMatrix(m);
      tint.set(it.tint === null || it.tint === undefined ? 0xffffff : it.tint);
      for (let k = 0; k < P.count; k++) {
        v.fromBufferAttribute(P, k).applyMatrix4(m); n.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
        const o = (vo + k) * 3;
        pos[o] = v.x; pos[o + 1] = v.y; pos[o + 2] = v.z; nor[o] = n.x; nor[o + 1] = n.y; nor[o + 2] = n.z;
        col[o] = Cc.getX(k) * tint.r; col[o + 1] = Cc.getY(k) * tint.g; col[o + 2] = Cc.getZ(k) * tint.b;
      }
      for (let k = 0; k < I.count; k++) idx[io + k] = I.getX(k) + vo;
      vo += P.count; io += I.count;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const mat = b.kind === 'glow' || b.kind === 'glowX' ? MAT.propGlow : b.kind === 'mirror' ? MAT.mirror : b.g < 0 ? MAT.propX : MAT.prop;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = (b.g < 0 ? 'Site_Fittings_' : 'Fittings_' + 'GFS'[b.g] + '_') + b.kind + '_' + b.band;
    mesh.castShadow = b.kind === 'prop' || b.kind === 'ext';
    mesh.receiveShadow = b.kind !== 'glow' && b.kind !== 'glowX';
    mesh.userData.lg = b.g; mesh.userData.small = b.kind === 'small';
    if (b.g >= 0) { mesh.layers.set(INTERIOR_LAYER); grpI.add(mesh); } else grpX.add(mesh);
    PROP.meshes.push(mesh);
    tris += ni / 3;
  }
  buildSigns(grpI, grpX);
  G.newBuild.add(grpI); G.site.add(grpX);
  PROP.tris = tris;
}
function buildSigns(grpI, grpX) {
  if (!SIGN.canvas) return;
  const tex = new THREE.CanvasTexture(SIGN.canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAX_ANISO; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  SIGN.tex = tex;
  MAT.sign2 = new THREE.MeshLambertMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 }); // no slope factor: seen edge-on it pulls a sign through the wall before it; signs hang 4 mm clear of their wall
  MAT.signLit = new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
  MAT.decal = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  MAT.sign2.userData.pbr = { roughness: 0.6, metalness: 0 }; MAT.signLit.userData.exportGlow = 0; MAT.decal.userData.pbr = { roughness: 0.9, metalness: 0 };
  const indoors = (m) => { const c = m.clone(); c.emissive.setScalar(0.9); c.emissiveMap = tex; c.emissiveIntensity = 0.42 * DUSK; c.userData.em = true; INTERIOR_MATS.push(c); return c; }; // lit like the walls they hang on at night
  MAT.signIn = indoors(MAT.sign2); MAT.decalIn = indoors(MAT.decal);
  const groups = new Map();
  for (const qd of SIGN.quads) {
    const band = qd.g < 0 ? 0 : BAND(qd.x, qd.z);
    const key = qd.g + '|' + band + '|' + qd.kind;
    let L = groups.get(key); if (!L) groups.set(key, (L = { g: qd.g, kind: qd.kind, band, list: [] }));
    L.list.push(qd);
  }
  for (const L of groups.values()) {
    const n = L.list.length, pos = new Float32Array(n * 12), nor = new Float32Array(n * 12), uv = new Float32Array(n * 8), idx = new Uint32Array(n * 6);
    L.list.forEach((qd, i) => {
      const c = Math.cos(qd.rot), s = Math.sin(qd.rot), { cell } = qd;
      let corners, N;
      if (qd.flat) { // lying on the ground: text reads along a = (c, -s); the top of the letters points along b
        const ax = c, az = -s, bx = az, bz = -ax; // b = a turned 90° anticlockwise seen from above
        const hw = qd.w / 2, hh = qd.h / 2;
        corners = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, bb]) => [qd.x + ax * a + bx * bb, qd.y, qd.z + az * a + bz * bb]);
        if (qd.laid) for (const p of corners) p[1] += siteLift(p[0], p[2]); // lies on the real ground (39-levels.js)
        N = [0, 1, 0];
      } else { // facing f = (c, 0, -s); the viewer looks along -f, so their right-hand side is u = (fz, 0, -fx)
        const fx = c, fz = -s, ux = fz, uz = -fx;
        const hw = qd.w / 2, hh = qd.h / 2;
        corners = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([a, bb]) => [qd.x + ux * a + fx * 0.004, qd.y + bb, qd.z + uz * a + fz * 0.004]);
        N = [fx, 0, fz];
      }
      corners.forEach((p, k) => { pos.set(p, i * 12 + k * 3); nor.set(N, i * 12 + k * 3); });
      uv.set([cell.u0, cell.v0, cell.u1, cell.v0, cell.u1, cell.v1, cell.u0, cell.v1], i * 8);
      idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, L.kind === 'lit' ? MAT.signLit : L.kind === 'decal' ? (L.g < 0 ? MAT.decal : MAT.decalIn) : L.g < 0 ? MAT.sign2 : MAT.signIn);
    mesh.name = (L.g < 0 ? 'Site_Signs_' : 'Signs_' + 'GFS'[L.g] + '_') + L.kind + '_' + L.band;
    mesh.receiveShadow = L.kind !== 'lit';
    mesh.userData.lg = L.g; mesh.userData.small = false;
    if (L.g >= 0) { mesh.layers.set(INTERIOR_LAYER); grpI.add(mesh); } else grpX.add(mesh);
    PROP.meshes.push(mesh);
  }
}
// which floors' fittings to draw: walking shows your floor and the next one up or down (stairs, voids);
// a cutaway shows the floors up to the cut; small items only on the floor you are walking on
function propVisibility() {
  const walking = MODE === 'walk';
  const lv = walking ? LVL_GROUP(walk.y + 0.3) : -1;
  const cut = CUT.level === 'all' ? 9 : ({ G: 0, F: 1, S: 2 })[CUT.level];
  const qx = walking ? Math.floor(walk.x / 4) : 0, qz = walking ? Math.floor(walk.z / 4) : 0;
  const key = INTERIOR_ON + '|' + walking + '|' + lv + '|' + cut + '|' + qx + '|' + qz;
  if (key === PROP.visKey) return;
  const castChanged = PROP.visKey.split('|').slice(0, 4).join('|') !== key.split('|').slice(0, 4).join('|');
  PROP.visKey = key;
  for (const mesh of PROP.meshes) {
    const g = mesh.userData.lg;
    if (g < 0) continue;
    let vis;
    if (walking) {
      // your own floor near you; the floors above and below only where you could see them (stairs, voids, glazing)
      const bs = mesh.geometry.boundingSphere, d = Math.hypot(bs.center.x - walk.x, bs.center.z - walk.z) - bs.radius;
      vis = mesh.userData.small ? g === lv && d < 14 : g === lv ? d < 40 : Math.abs(g - lv) === 1 && d < 9;
    } else vis = !mesh.userData.small && g <= cut;
    mesh.visible = vis;
  }
  if (castChanged) requestShadowUpdate();
}

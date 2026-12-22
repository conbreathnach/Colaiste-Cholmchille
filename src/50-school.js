// ---------------------------------------------------------------------------
// The school, built from the planning drawings. BLD is generated from traced
// plans of every floor (Galway Co. Co. planning file 22/302, drawings 1110-1140).
// ---------------------------------------------------------------------------
const BLD = /*__BLD__*/null;
const LVL = {}; for (const L of BLD.levels) LVL[L.id] = L;
const LEVEL_LABEL = { G: 'Ground floor', E: 'First floor', F: 'First floor', S: 'Second floor' };
const FLOOR_OF_LEVEL = { G: 0, E: 1, F: 1, S: 2 };
const FL = [0, 3.825, 7.65];

const SCHOOL = { doors: [], lifts: [], surfaces: [], rooms: [], lightCount: 0 };
function inBuildingFoot(x, z, pad = 0) {
  for (const f of LVL.G.foot) if (x > f[0] + pad && x < f[1] - pad && z > f[2] + pad && z < f[3] - pad) return true;
  for (const C of LVL.G.curved) if ((x - C.cx) ** 2 + (z - C.cz) ** 2 < (C.r1 - pad) ** 2) return true;
  return false;
}
function existingAt(lv, x, z) {
  if (lv === 'E') return x > 71.35;
  if (x > 36.9 && z > -7.3) return true;
  if (x > 71.3 && z < -7.05) return true;
  return false;
}
const SPARTS = {};
function spart(lv, x, z, tag = '') {
  const ex = existingAt(lv, x, z);
  const key = ex ? 'x' : 'n'; tag = '';
  if (!SPARTS[key]) SPARTS[key] = new Part((ex ? 'Existing_Buildings' : 'New_Building') + (tag ? '_' + tag : ''), ex ? G.existing : G.newBuild);
  return SPARTS[key];
}
const quadUp = (gb, x0, x1, z0, z1, y) => gb.face([V3(x0, y, z1), V3(x1, y, z1), V3(x1, y, z0), V3(x0, y, z0)], undefined, V3((x0 + x1) / 2, y - 1, (z0 + z1) / 2));
const quadDown = (gb, x0, x1, z0, z1, y) => gb.face([V3(x0, y, z0), V3(x1, y, z0), V3(x1, y, z1), V3(x0, y, z1)], undefined, V3((x0 + x1) / 2, y + 1, (z0 + z1) / 2));
function addFace(gb, dir, line, a0, a1, y0, y1) {
  if (dir === 'N' || dir === 'S') {
    const zi = line + (dir === 'N' ? -0.4 : 0.4);
    gb.face([V3(a0, y0, line), V3(a1, y0, line), V3(a1, y1, line), V3(a0, y1, line)], undefined, V3((a0 + a1) / 2, (y0 + y1) / 2, zi));
  } else {
    const xi = line + (dir === 'W' ? -0.4 : 0.4);
    gb.face([V3(line, y0, a0), V3(line, y0, a1), V3(line, y1, a1), V3(line, y1, a0)], undefined, V3(xi, (y0 + y1) / 2, (a0 + a1) / 2));
  }
}
function discGeom(gb, cx, cz, r, y, up = true, seg = 32) {
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
    gb.face([V3(cx, y, cz), V3(cx + Math.cos(a0) * r, y, cz + Math.sin(a0) * r), V3(cx + Math.cos(a1) * r, y, cz + Math.sin(a1) * r)], undefined, V3(cx, y + (up ? -1 : 1), cz));
  }
}
// circular landings and floors that a flight rises through get an opening over the flight
let _holes = null;
function stairHoles() {
  if (_holes) return _holes;
  _holes = [];
  for (const st of BLD.stairs) for (const l of st.landings) {
    if (l[0] !== 'c') continue;
    const [, cx, cz, r, y] = l;
    for (const f of st.flights) {
      const [x0, x1, z0, z1, ax, dir, y0, y1] = f;
      if (Math.abs(y1 - y) > 0.02) continue;
      let h = [x0, x1, z0, z1];
      // open the hole right up to the curved wall on the far side (no sliver of floor there)
      if (ax === 'x') { if (Math.abs(z0 - cz) > Math.abs(z1 - cz)) h[2] = cz - r - 0.2; else h[3] = cz + r + 0.2; }
      else { if (Math.abs(x0 - cx) > Math.abs(x1 - cx)) h[0] = cx - r - 0.2; else h[1] = cx + r + 0.2; }
      _holes.push({ cx, cz, r, y, hole: h, flight: f });
    }
  }
  return _holes;
}
const holeFor = (cx, cz, y) => stairHoles().find((h) => Math.abs(h.cx - cx) < 0.05 && Math.abs(h.cz - cz) < 0.05 && Math.abs(h.y - y) < 0.02) || null;
function discHoleGeom(gb, cx, cz, r, y, up, hole) {
  const [hx0, hx1, hz0, hz1] = hole;
  const zs = new Set([cz - r, cz + r]);
  for (const z of [hz0, hz1]) if (z > cz - r && z < cz + r) zs.add(z);
  for (let z = cz - r + 0.1; z < cz + r; z += 0.1) zs.add(z);
  const Z = [...zs].sort((a, b) => a - b);
  const half = (z) => Math.sqrt(Math.max(0, r * r - (z - cz) ** 2));
  const ins = (z) => V3(cx, y + (up ? -1 : 1), z);
  for (let k = 0; k < Z.length - 1; k++) {
    const za = Z[k], zb = Z[k + 1];
    if (zb - za < 1e-4) continue;
    const wa = half(za), wb = half(zb);
    const inHole = za >= hz0 - 1e-6 && zb <= hz1 + 1e-6;
    for (const [s0, s1] of inHole ? [[-1e9, hx0], [hx1, 1e9]] : [[-1e9, 1e9]]) {
      const xa0 = Math.max(cx - wa, s0), xa1 = Math.min(cx + wa, s1), xb0 = Math.max(cx - wb, s0), xb1 = Math.min(cx + wb, s1);
      if (xa1 <= xa0 + 1e-4 && xb1 <= xb0 + 1e-4) continue;
      gb.face([V3(xa0, y, za), V3(Math.max(xa0, xa1), y, za), V3(Math.max(xb0, xb1), y, zb), V3(xb0, y, zb)], undefined, ins((za + zb) / 2));
    }
  }
}
function faceKey(mname) {
  if (mname.startsWith('ext:')) return 'x:' + mname.slice(4);
  if (mname === 'reveal') return 'x:reveal';
  return finishOf(mname.slice(4))[0];
}

// ---------------------------------------------------------------- walls
function buildWalls() {
  for (const L of BLD.levels) {
    for (const [dir, line, a0, a1, ivs, mi] of L.faces) {
      const key = faceKey(BLD.mats[mi]);
      const mx = dir === 'N' || dir === 'S' ? (a0 + a1) / 2 : line, mz = dir === 'N' || dir === 'S' ? line : (a0 + a1) / 2;
      const P = spart(L.id, mx, mz);
      for (const [y0, y1] of ivs) {
        const plinth = L.id === 'G' && key.startsWith('x:') && key !== 'x:reveal' && y0 < 0.25;
        const ptop = key === 'x:stone' ? 0.45 : 0.3;
        if (plinth) {
          addFace(P.g('x:plinth'), dir, line, a0, a1, y0, Math.min(y1, ptop));
          if (y1 > ptop) addFace(gbFor(P, key), dir, line, a0, a1, ptop, y1);
        } else addFace(gbFor(P, key), dir, line, a0, a1, y0, y1);
      }
    }
    // skirting along the foot of every painted interior wall (tiled rooms have a coved tile skirting already)
    for (const [dir, line, a0, a1, ivs, mi] of L.faces) {
      const m = BLD.mats[mi];
      if (!m.startsWith('int:') || a1 - a0 < 0.12) continue;
      const type = m.slice(4);
      if (['void', 'lift', 'plant'].includes(type) || finishOf(type)[0] === 'p:tiles') continue;
      const ns = dir === 'N' || dir === 'S', nrm = dir === 'N' || dir === 'W' ? 1 : -1;
      const am = (a0 + a1) / 2, px = ns ? am : line + nrm * 0.3, pz = ns ? line + nrm * 0.3 : am;
      const fl = L.floors.find((f) => f.rect && f.room !== 'door' && px >= f.rect[0] && px <= f.rect[1] && pz >= f.rect[2] && pz <= f.rect[3]);
      if (!fl) continue;
      const y = fl.y;
      if (!ivs.some(([y0, y1]) => y0 <= y + 0.02 && y1 >= y + 0.12)) continue;
      const P = spart(L.id, ns ? am : line, ns ? line : am), g = P.g('skirting'), t = 0.012, h = 0.1;
      if (ns) g.box(a0, a1, y, y + h, Math.min(line, line + nrm * t), Math.max(line, line + nrm * t), undefined, nrm > 0 ? { nz: false } : { pz: false });
      else g.box(Math.min(line, line + nrm * t), Math.max(line, line + nrm * t), y, y + h, a0, a1, undefined, nrm > 0 ? { nx: false } : { px: false });
    }
    for (const [kind, y, x0, x1, z0, z1] of L.caps) {
      const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2);
      if (kind === 'soffit') quadDown(P.g('x:reveal'), x0, x1, z0, z1, y);
      else quadUp(P.g(kind === 'sill' ? 'x:sill' : 'x:cap'), x0, x1, z0, z1, y);
    }
    // curved stair tower walls (smooth)
    for (const C of L.curved) {
      C.under = BLD.levels.some((M) => M.y > L.y + 0.3 && Math.abs(M.y - C.y1) < 0.02 && M.curved.some((D) => Math.hypot(D.cx - C.cx, D.cz - C.cz) < 0.05));
      const P = spart(L.id, C.cx - 1, C.cz);
      const ext = L.id === 'G' ? 'x:sen' : 'x:sen';
      for (const [s0, s1] of C.segs) {
        const n = Math.max(2, Math.round((s1 - s0) / 6));
        for (let k = 0; k < n; k++) {
          const a0 = ((s0 + ((s1 - s0) * k) / n) * Math.PI) / 180, a1 = ((s0 + ((s1 - s0) * (k + 1)) / n) * Math.PI) / 180;
          const o0 = V3(C.cx + Math.cos(a0) * C.r1, 0, C.cz + Math.sin(a0) * C.r1), o1 = V3(C.cx + Math.cos(a1) * C.r1, 0, C.cz + Math.sin(a1) * C.r1);
          const i0 = V3(C.cx + Math.cos(a0) * C.r0, 0, C.cz + Math.sin(a0) * C.r0), i1 = V3(C.cx + Math.cos(a1) * C.r0, 0, C.cz + Math.sin(a1) * C.r0);
          const ctr = V3(C.cx, 0, C.cz);
          // outer face, with a tall glazed slot in the middle of the curve
          const mid = (a0 + a1) / 2;
          // glazed only where the curve faces outdoors: the new extension now wraps most of the existing tower
          const blocked = (ang, ya, yb) => { const x = C.cx + Math.cos(ang) * (C.r1 + 0.35), z = C.cz + Math.sin(ang) * (C.r1 + 0.35); return BLD.levels.some((M) => M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && M.y - 0.4 < yb && f[4] > ya)); };
          const glazed = [a0 + 0.01, mid, a1 - 0.01].every((ang) => !blocked(ang, L.y + 0.9, C.y1 - 0.6));
          const yy = (v, y) => v.clone().setY(y);
          const ins = (y) => ctr.clone().setY(y);
          if (glazed) {
            const gy0 = L.y + 0.9, gy1 = C.y1 - 0.6;
            P.g('x:sen').face([yy(o0, C.y0), yy(o1, C.y0), yy(o1, gy0), yy(o0, gy0)], undefined, ins(gy0));
            P.g('x:sen').face([yy(o0, gy1), yy(o1, gy1), yy(o1, C.y1), yy(o0, C.y1)], undefined, ins(gy1));
            P.g('winGlass').face([yy(o0, gy0).lerp(yy(i0, gy0), 0.4), yy(o1, gy0).lerp(yy(i1, gy0), 0.4), yy(o1, gy1).lerp(yy(i1, gy1), 0.4), yy(o0, gy1).lerp(yy(i0, gy1), 0.4)], 1, ins(gy0));
            P.g('frameWhite').face([yy(o0, gy0), yy(o1, gy0), yy(i1, gy0), yy(i0, gy0)], undefined, ins(gy0 - 5)); // sill
            P.g('x:reveal').face([yy(o0, gy1), yy(i0, gy1), yy(i1, gy1), yy(o1, gy1)], undefined, ins(gy1 + 5));
          } else {
            P.g(ext).face([yy(o0, C.y0), yy(o1, C.y0), yy(o1, C.y1), yy(o0, C.y1)], undefined, ins(C.y0));
          }
          // inner face
          const inner = finishOf('stair')[0];
          if (glazed) {
            const gy0 = L.y + 0.9, gy1 = C.y1 - 0.6;
            gbFor(P, inner).face([yy(i0, C.y0), yy(i1, C.y0), yy(i1, gy0), yy(i0, gy0)], undefined, V3(C.cx + Math.cos(mid) * 9, gy0, C.cz + Math.sin(mid) * 9));
            gbFor(P, inner).face([yy(i0, gy1), yy(i1, gy1), yy(i1, C.y1), yy(i0, C.y1)], undefined, V3(C.cx + Math.cos(mid) * 9, gy1, C.cz + Math.sin(mid) * 9));
          } else gbFor(P, inner).face([yy(i0, C.y0), yy(i1, C.y0), yy(i1, C.y1), yy(i0, C.y1)], undefined, V3(C.cx + Math.cos(mid) * 9, C.y0, C.cz + Math.sin(mid) * 9));
          if (!C.under) P.g('x:cap').face([yy(o0, C.y1), yy(o1, C.y1), yy(i1, C.y1), yy(i0, C.y1)], undefined, ins(C.y1 - 5));
        }
        // end caps of each solid arc
        for (const a of [s0, s1]) {
          if (a === 0 && s1 === 360) continue;
          const r = (a * Math.PI) / 180;
          const o = V3(C.cx + Math.cos(r) * C.r1, 0, C.cz + Math.sin(r) * C.r1), i = V3(C.cx + Math.cos(r) * C.r0, 0, C.cz + Math.sin(r) * C.r0);
          const side = (a === s0 ? -1 : 1);
          const t = V3(-Math.sin(r), 0, Math.cos(r)).multiplyScalar(-side);
          // where the arc opens into a room of this level the end is plastered like the rest of the stair, not a reveal
          const past = r + side * 0.08, rm = (C.r0 + C.r1) / 2, px = C.cx + Math.cos(past) * rm, pz = C.cz + Math.sin(past) * rm;
          const indoor = L.foot.some((f) => px > f[0] && px < f[1] && pz > f[2] && pz < f[3]);
          (indoor ? gbFor(P, finishOf('stair')[0]) : P.g('x:reveal')).face([o.clone().setY(C.y0), i.clone().setY(C.y0), i.clone().setY(C.y1), o.clone().setY(C.y1)], undefined, o.clone().add(i).multiplyScalar(0.5).add(t).setY(C.y0 + 1));
        }
      }
    }
  }
}

// ---------------------------------------------------------------- windows
const LEAF_RGB = new THREE.Color('#c09468').toArray(); // timber door leaves
const WIN_PITCH = { group: 1.25, curtain: 1.5, clerestory: 1.6, screen: 1.2, slot: 99, high: 99, old: 0.8, sen: 1.3, std: 0.9 };
function buildWindows() {
  for (const L of BLD.levels) {
    for (const W of L.windows) {
      const ns = W.dir === 'N' || W.dir === 'S';
      const nrm = W.dir === 'N' ? V3(0, 0, 1) : W.dir === 'S' ? V3(0, 0, -1) : W.dir === 'W' ? V3(1, 0, 0) : V3(-1, 0, 0);
      const along = ns ? V3(1, 0, 0) : V3(0, 0, 1);
      const P = spart(L.id, ns ? (W.a0 + W.a1) / 2 : W.plane, ns ? W.plane : (W.a0 + W.a1) / 2);
      const view = W.kind === 'view', white = view || W.style === 'stone' || W.style === 'sen'; // view = glazed panel in an internal wall
      const fk = white ? 'frameWhite' : 'frame';
      const inset = view ? W.depth / 2 : W.style === 'stone' ? Math.min(0.2, W.depth * 0.35) : Math.min(0.14, W.depth * 0.4);
      const len = W.a1 - W.a0, h = W.head - W.sill, mid = (W.a0 + W.a1) / 2, ym = (W.sill + W.head) / 2;
      const pt = (a, y, off) => (ns ? V3(a, y, W.plane - nrm.z * off) : V3(W.plane - nrm.x * off, y, a));
      if (W.leaf) { // thin fixed panel beside a room door: made like the door leaf, with the same tall vision glass
        const bx = (key, a, y, hu, hv, hd) => P.g(key).obox(pt(a, y, inset), along, nrm, hu, hv, hd), fw = 0.05, gw = Math.max(0.1, len * 0.1);
        for (const a of [W.a0 + fw / 2, W.a1 - fw / 2]) bx(fk, a, ym, fw / 2, h / 2, W.depth / 2);
        bx(fk, mid, W.head - fw / 2, len / 2, fw / 2, W.depth / 2);
        P.g('p:paint').col = LEAF_RGB;
        const y0 = W.sill + 0.005, g0 = W.sill + 0.9, g1 = W.head - 0.35, hl = len / 2 - fw;
        bx('p:paint', mid, (y0 + g0) / 2, hl, (g0 - y0) / 2, 0.022); P.g('p:paint').col = LEAF_RGB;
        bx('p:paint', mid, (g1 + W.head - fw) / 2, hl, (W.head - fw - g1) / 2, 0.022);
        for (const sg of [-1, 1]) bx('p:paint', mid + sg * (gw + hl) / 2, (g0 + g1) / 2, (hl - gw) / 2, (g1 - g0) / 2, 0.022);
        P.g('doorGlass').face([pt(mid - gw, g0, inset), pt(mid + gw, g0, inset), pt(mid + gw, g1, inset), pt(mid - gw, g1, inset)], 1, pt(mid, ym, inset + 1));
        continue;
      }
      if (W.hatch) { // serving hatch: no glass, steel lining and worktop, the shutter rolled up in its box on the kitchen side
        const bx = (a, y, off, hu, hv, hd) => P.g('rail').obox(pt(a, y, off), along, nrm, hu, hv, hd), D = W.depth;
        for (const a of [W.a0 + 0.02, W.a1 - 0.02]) bx(a, ym, D / 2, 0.02, h / 2, D / 2 + 0.01);
        bx(mid, W.head - 0.02, D / 2, len / 2, 0.02, D / 2 + 0.01); bx(mid, W.sill + 0.015, D / 2, len / 2, 0.015, D / 2 + 0.02);
        bx(mid, W.head + 0.1, D + 0.12, len / 2 + 0.28, 0.13, 0.12);
        for (const a of [W.a0 - 0.03, W.a1 + 0.03]) bx(a, ym, D + 0.03, 0.03, h / 2, 0.03);
        continue;
      }
      P.g('winGlass').face([pt(W.a0, W.sill, inset), pt(W.a1, W.sill, inset), pt(W.a1, W.head, inset), pt(W.a0, W.head, inset)], 1, pt(mid, ym, inset + 1));
      const ft = W.kind === 'curtain' ? 0.07 : 0.06, fd = 0.07;
      const bar = (ac, yc, hu, hv, k = fk) => P.g(k).obox(pt(ac, yc, inset), along, nrm, hu, hv, fd);
      bar(W.a0 + ft / 2, ym, ft / 2, h / 2); bar(W.a1 - ft / 2, ym, ft / 2, h / 2);
      bar(mid, W.head - ft / 2, len / 2, ft / 2); bar(mid, W.sill + ft / 2, len / 2, ft / 2);
      const pitch = WIN_PITCH[W.kind] || 1.2;
      const nm = Math.max(0, Math.round(len / pitch) - 1);
      for (let i = 1; i <= nm; i++) bar(W.a0 + (len * i) / (nm + 1), ym, ft * 0.45, h / 2);
      if (W.kind === 'curtain' || W.kind === 'screen') {
        for (let ty = W.sill + 2.7; ty < W.head - 0.4; ty += 2.7) bar(mid, ty, len / 2, ft * 0.45);
      } else if (W.kind === 'group' || W.kind === 'sen' || W.kind === 'std') {
        bar(mid, W.sill + h * 0.74, len / 2, ft * 0.4);
      } else if (W.kind === 'old') {
        for (const f of [0.36, 0.5, 0.68]) bar(mid, W.sill + h * f, len / 2, f === 0.5 ? 0.04 : 0.016);
      } else if (W.kind === 'slot' && h > 2.4) {
        for (let ty = W.sill + 1.2; ty < W.head - 0.3; ty += 1.2) bar(mid, ty, len / 2, ft * 0.4);
      }
      // sills: external pressed-metal sill and internal window board
      const flo = W.sill - (L.id === 'G' ? 0 : L.y);
      if (view) P.g('frameWhite').obox(pt(mid, W.sill + 0.012, W.depth / 2), along, nrm, len / 2, 0.012, W.depth / 2 + 0.03);
      else if (flo > 0.3) {
        P.g('x:sill').obox(pt(mid, W.sill - 0.02, -0.03), along, nrm, len / 2 + 0.04, 0.02, 0.06);
        P.g('frameWhite').obox(pt(mid, W.sill + 0.012, W.depth - 0.04), along, nrm, len / 2 + 0.05, 0.012, 0.09);
      }
    }
  }
}

// timber cladding panels between window pairs (elevations 2100-2102)
function buildPanels() {
  for (const L of BLD.levels) for (const p of L.panels || []) {
    const ns = p.dir === 'N' || p.dir === 'S';
    const nrm = p.dir === 'N' ? V3(0, 0, 1) : p.dir === 'S' ? V3(0, 0, -1) : p.dir === 'W' ? V3(1, 0, 0) : V3(-1, 0, 0);
    const along = ns ? V3(1, 0, 0) : V3(0, 0, 1);
    const mid = (p.a0 + p.a1) / 2, ym = (p.y0 + p.y1) / 2;
    const c = ns ? V3(mid, ym, p.plane + nrm.z * 0.035) : V3(p.plane + nrm.x * 0.035, ym, mid);
    // stop under the roof slab where a mono-pitch roof comes down low over this wall
    const [ix, iz] = ns ? [mid, p.plane - nrm.z * 0.2] : [p.plane - nrm.x * 0.2, mid];
    const f = L.foot.find((q) => ix > q[0] && ix < q[1] && iz > q[2] && iz < q[3]);
    const y1 = f ? Math.min(p.y1, f[4] - 0.36) : p.y1;
    if (y1 - p.y0 < 0.3) continue;
    const c2 = c.clone(); c2.y = (p.y0 + y1) / 2;
    const P = spart(L.id, ns ? mid : p.plane, ns ? p.plane : mid);
    P.g('timber').obox(c2, along, nrm, (p.a1 - p.a0) / 2, (y1 - p.y0) / 2, 0.035);
  }
}
// ---------------------------------------------------------------- doors
const DOOR_IM = { leaf: null, glass: null, handle: null };
// movable wall between the hall and the atrium, parked: stacked panels in their two bays, boxed-in track above, floor strip on the closing line
function buildMovableWalls() {
  for (const L of BLD.levels) {
    const st = (L.inner || []).filter((q) => q[5] === 'panels'); if (!st.length) continue;
    const P = spart(L.id, st[0][0], st[0][2]), col = new THREE.Color('#d6d2c6').toArray(), top = st[0][4], n = 5;
    for (const [x0, x1, z0, z1] of st) for (let k = 0; k < n; k++) {
      const t = (z1 - z0) / n, za = z0 + k * t + 0.006, zb = za + t - 0.012;
      P.g('p:paint').col = col; P.g('p:paint').box(x0 + 0.02, x1 - 0.02, L.y + 0.02, top, za, zb);
      for (const xe of [x0, x1 - 0.02]) P.g('rail').box(xe, xe + 0.02, L.y + 0.02, top, za - 0.002, zb + 0.002);
    }
    const zs = st.flatMap((q) => [q[2], q[3]]), a = Math.min(...zs), b = Math.max(...zs), xw = st[0][0] - 0.02;
    P.g('c:plaster').box(xw, xw + 1.25, top, top + 0.4, a - 0.31, b + 0.31);
    P.g('rail').box(xw + 0.08, xw + 0.16, top - 0.015, top, a + 0.6, b - 0.6); P.g('rail').box(xw + 0.09, xw + 0.15, L.y, L.y + 0.006, a + 0.6, b - 0.6);
  }
}
function buildDoors() {
  const leaves = [];
  for (const L of BLD.levels) {
    for (const d of L.doors) {
      const [bx0, bx1, bz0, bz1] = d.box;
      const alongX = d.ax === 'x';
      const P = spart(L.id, (bx0 + bx1) / 2, (bz0 + bz1) / 2);
      const ext = d.ext, lift = d.kind === 'lift', open = d.kind === 'open';
      const w = alongX ? bx1 - bx0 : bz1 - bz0;          // opening width
      const depth = alongX ? bz1 - bz0 : bx1 - bx0;      // wall thickness
      const fk = ext ? 'frame' : lift ? 'steel' : 'frameWhite';
      const u = alongX ? V3(1, 0, 0) : V3(0, 0, 1);
      const nrm = alongX ? V3(0, 0, 1) : V3(1, 0, 0);
      const c = V3((bx0 + bx1) / 2, 0, (bz0 + bz1) / 2);
      const pos = (a, y, n) => c.clone().addScaledVector(u, a).addScaledVector(nrm, n).setY(y);
      const H = d.head - d.base;
      if (open) {
        // lined opening: thin linings on the jambs and head
        P.g('x:reveal').obox(pos(0, d.head - 0.01, 0), u, nrm, w / 2, 0.012, depth / 2);
        continue;
      }
      // frame / architrave: an external door gets a slim frame at its leaf, and the rest of its (often deep) reveal stays rendered like the wall
      const fw = 0.05;
      const leafN = ext ? (d.out || 1) * (depth / 2 - 0.12) : 0;    // external doors sit near the outer face
      const frameN = d.screen || ext ? 0.06 : depth / 2, fN = ext ? leafN : 0;
      P.g(fk).obox(pos(-w / 2 + fw / 2, d.base + H / 2, fN), u, nrm, fw / 2, H / 2, frameN);
      P.g(fk).obox(pos(w / 2 - fw / 2, d.base + H / 2, fN), u, nrm, fw / 2, H / 2, frameN);
      P.g(fk).obox(pos(0, d.head - fw / 2, fN), u, nrm, w / 2, fw / 2, frameN);
      if (d.screen || d.top) { // glazed fanlight above corridor fire doors and in glazed screens
        const top = d.top || d.base + 3.1;
        P.g('winGlass').face([pos(-w / 2, d.head, 0), pos(w / 2, d.head, 0), pos(w / 2, top, 0), pos(-w / 2, top, 0)], 1, pos(0, d.head + 0.3, 1));
        P.g(fk).obox(pos(0, top, 0), u, nrm, w / 2, 0.04, 0.06);
        P.g(fk).obox(pos(-w / 2 + fw / 2, (d.head + top) / 2, 0), u, nrm, fw / 2, (top - d.head) / 2, 0.06);
        P.g(fk).obox(pos(w / 2 - fw / 2, (d.head + top) / 2, 0), u, nrm, fw / 2, (top - d.head) / 2, 0.06);
      }
      // leaves (instanced, animated)
      const lw = w - 2 * fw - 0.01, lh = H - fw - 0.01;
      const nLeaves = (d.kind === 'double' || d.kind === 'ext2' || lift) ? 2 : 1;
      const door = { L: L.id, d, leaves: [], angle: 0, target: 0, sign: 1, center: pos(0, d.base, leafN), u, nrm, lift, w: lw, ext, pinned: false };
      for (let k = 0; k < nLeaves; k++) {
        const lo = (k === 0) !== !!d.hi;
        const width = nLeaves === 2 && d.split ? lw * (lo ? d.split : 1 - d.split) : lw / nLeaves; // one and a half leaves
        door.leaves.push({ hinge: pos(lo ? -lw / 2 : lw / 2, d.base + 0.005, leafN), dirA: lo ? 1 : -1, width, h: lh });
      }
      door.color = ext ? '#3b4045' : lift ? '#aeb3b6' : d.screen ? '#b48a5d' : '#c09468';
      door.glass = ext ? 0.8 : lift ? 0 : d.screen || d.kind === 'double' ? 0.55 : 0.18;
      SCHOOL.doors.push(door);
    }
  }
  // instanced meshes
  const nLeaves = SCHOOL.doors.reduce((s, d) => s + d.leaves.length, 0);
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0);
  DOOR_IM.leaf = new THREE.InstancedMesh(box, MAT.doorLeaf, nLeaves);
  DOOR_IM.glass = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.doorGlass, nLeaves);
  DOOR_IM.handle = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.rail, nLeaves);
  for (const k of ['leaf', 'glass', 'handle']) { DOOR_IM[k].name = 'Doors_' + k; DOOR_IM[k].frustumCulled = false; DOOR_IM[k].instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  DOOR_IM.leaf.castShadow = false; DOOR_IM.leaf.receiveShadow = true;
  let i = 0; const col = new THREE.Color();
  for (const door of SCHOOL.doors) {
    for (const lf of door.leaves) { lf.i = i; col.set(door.color); DOOR_IM.leaf.setColorAt(i, col); i++; }
    writeDoor(door);
  }
  const grpN = new THREE.Group(); grpN.name = 'Door_Leaves';
  grpN.add(DOOR_IM.leaf, DOOR_IM.glass, DOOR_IM.handle);
  G.newBuild.add(grpN);
}
const _dm = new THREE.Matrix4(), _dm2 = new THREE.Matrix4(), _dq = new THREE.Quaternion(), _dv = new THREE.Vector3(), _ds = new THREE.Vector3();
function writeDoor(door) {
  for (const lf of door.leaves) {
    // leaf frame: x along the leaf width (away from the hinge), y up, z = door normal
    let base = Math.atan2(-(door.u.z * lf.dirA), door.u.x * lf.dirA);
    let px = lf.hinge.x, pz = lf.hinge.z, ang = 0;
    if (door.lift) { // sliding: move along u away from the centre
      const slide = door.angle / (Math.PI / 2) * lf.width * 0.95;
      px -= door.u.x * lf.dirA * slide; pz -= door.u.z * lf.dirA * slide;
    } else ang = door.angle * (door.swing || 1) * (lf.k || 1);
    _dq.setFromAxisAngle(Y, base + ang);
    _dm.compose(_dv.set(px, lf.hinge.y, pz), _dq, _ds.set(lf.width, lf.h, door.ext ? 0.06 : 0.045));
    DOOR_IM.leaf.setMatrixAt(lf.i, _dm);
    // vision panel / glazing
    const frac = door.glass;
    if (frac > 0) {
      const gw = door.ext ? lf.width * 0.78 : Math.max(0.16, lf.width * (frac > 0.3 ? 0.42 : 0.2));
      const gh = door.ext ? lf.h * 0.85 : lf.h * (frac > 0.3 ? 0.62 : 0.4);
      const gx = door.ext ? lf.width / 2 : lf.width * 0.6, gy = door.ext ? lf.h * 0.5 : lf.h * 0.62;
      _dm2.compose(_dv.set(gx, gy, 0), new THREE.Quaternion(), _ds.set(gw / lf.width, gh / lf.h, 1.25));
      _dm.compose(_dv.set(px, lf.hinge.y, pz), _dq, _ds.set(lf.width, lf.h, door.ext ? 0.06 : 0.045));
      const gm = new THREE.Matrix4().compose(_dv.set(px, lf.hinge.y, pz), _dq, new THREE.Vector3(1, 1, 1));
      gm.multiply(new THREE.Matrix4().compose(new THREE.Vector3(gx, gy, 0), new THREE.Quaternion(), new THREE.Vector3(gw, gh, (door.ext ? 0.06 : 0.045) * 1.25)));
      DOOR_IM.glass.setMatrixAt(lf.i, gm);
    } else DOOR_IM.glass.setMatrixAt(lf.i, ZERO_M4);
    // handle (both sides)
    if (!door.lift) {
      const hm = new THREE.Matrix4().compose(_dv.set(px, lf.hinge.y, pz), _dq, new THREE.Vector3(1, 1, 1));
      hm.multiply(new THREE.Matrix4().compose(new THREE.Vector3(lf.width - 0.09, 1.02, 0), new THREE.Quaternion(), new THREE.Vector3(0.14, 0.025, 0.14)));
      DOOR_IM.handle.setMatrixAt(lf.i, hm);
    } else DOOR_IM.handle.setMatrixAt(lf.i, ZERO_M4);
  }
  DOOR_IM.leaf.instanceMatrix.needsUpdate = true; DOOR_IM.glass.instanceMatrix.needsUpdate = true; DOOR_IM.handle.instanceMatrix.needsUpdate = true;
}
const ZERO_M4 = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------------------------------------------------------------- floors & ceilings
const LIGHTS = [];
const LOW_CEIL = []; // ceiling pieces of stairs and stepped ceilings [x0, x1, z0, z1, y]: the walk camera ducks under them
function buildFloorsCeilings() {
  // stairs, lifts and ramps have no room floor of their own: their ground level gets one under the landings
  // and flights (the bottom of the stairwell, the lift pit, the ground under a ramp)
  for (const r of LVL.G.rooms) {
    if (!['stair', 'lift', 'ramp'].includes(r.type) || !r.rect || LVL.G.floors.some((f) => f.room === r.code)) continue;
    const [x0, x1, z0, z1] = r.rect;
    let ylow = 0;
    for (const st of BLD.stairs) for (const l of st.landings) if (l[0] !== 'c' && l[4] < ylow && l[0] < x1 && l[1] > x0 && l[2] < z1 && l[3] > z0) ylow = l[4];
    quadUp(spart('G', (x0 + x1) / 2, (z0 + z1) / 2).g(finishOf(r.type === 'stair' ? 'stair' : 'corridor')[1]), x0, x1, z0, z1, ylow - 0.006);
  }
  for (const L of BLD.levels) {
    for (const f of L.floors) {
      const fin = f.type === 'threshold' ? ROOM_FINISH.threshold : finishOf(f.type);
      const cx = f.rect ? (f.rect[0] + f.rect[1]) / 2 : f.circle[0], cz = f.rect ? (f.rect[2] + f.rect[3]) / 2 : f.circle[1];
      const P = spart(L.id, cx, cz);
      if (f.room === 'R.032') { // sports hall floor with court markings
        const [x0, x1, z0, z1] = f.rect;
        const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(g, MAT['f:sports']); m.position.set(cx, f.y + 0.002, cz); m.receiveShadow = true; m.name = 'Hall_Floor'; m.layers.set(INTERIOR_LAYER);
        G.newBuild.add(m);
        P.g('f:slab').box(x0, x1, f.y - 0.3, f.y - 0.01, z0, z1, undefined, { top: false });
        continue;
      }
      if (f.rect) {
        const [x0, x1, z0, z1] = f.rect;
        // thresholds of free-standing (screen) doors lie on a corridor floor: lift them clear of it
        const lift = f.room === 'door' && L.floors.some((q) => q.room !== 'door' && q.rect && Math.abs(q.y - f.y) < 0.01 && q.rect[0] < x1 && q.rect[1] > x0 && q.rect[2] < z1 && q.rect[3] > z0) ? 0.004 : 0;
        quadUp(P.g(fin[1]), x0, x1, z0, z1, f.y + lift);
        P.g('f:slab').box(x0, x1, f.y - 0.3, f.y - 0.005, z0, z1, undefined, { top: false, bottom: f.y > 1.0 });
      } else {
        const [ccx, ccz, r] = f.circle;
        const H = holeFor(ccx, ccz, f.y);
        if (H) { discHoleGeom(P.g(fin[1]), ccx, ccz, r, f.y, true, H.hole); if (f.y > 1.0) discHoleGeom(P.g('f:slab'), ccx, ccz, r, f.y - 0.3, false, H.hole); }
        else { discGeom(P.g(fin[1]), ccx, ccz, r, f.y, true); if (f.y > 1.0) discGeom(P.g('f:slab'), ccx, ccz, r, f.y - 0.3, false); }
      }
    }
    for (const c of L.ceils) {
      const fin = finishOf(c.type);
      const cx = c.rect ? (c.rect[0] + c.rect[1]) / 2 : c.circle[0], cz = c.rect ? (c.rect[2] + c.rect[3]) / 2 : c.circle[1];
      const P = spart(L.id, cx, cz);
      if (c.rect) {
        const [x0, x1, z0, z1] = c.rect;
        if (c.type === 'stair' || ceilCuts(L, c).length) cutCeiling(L, P, fin, c);
        else { quadDown(P.g(fin[2]), x0, x1, z0, z1, c.y); addLights(c, x0, x1, z0, z1); }
      } else discGeom(P.g(fin[2]), c.circle[0], c.circle[1], c.circle[2], c.y, false);
    }
  }
  // light fittings: one instanced mesh
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), MAT.lightPanel, LIGHTS.length);
  im.name = 'Light_Fittings'; im.layers.set(INTERIOR_LAYER);
  LIGHTS.forEach((l, i) => { _dm.compose(_dv.set(l[0], l[1], l[2]), _dq.identity(), _ds.set(l[3], 0.04, l[4])); im.setMatrixAt(i, _dm); });
  G.newBuild.add(im);
  SCHOOL.lightCount = LIGHTS.length;
}
function addLights(c, x0, x1, z0, z1) {
  const w = x1 - x0, d = z1 - z0, y = c.y - 0.025;
  if (['store', 'plant', 'lift', 'stair'].includes(c.type)) { LIGHTS.push([(x0 + x1) / 2, y, (z0 + z1) / 2, 0.6, 0.6]); return; }
  if (Math.min(w, d) < 3.2) { // corridors: a line of fittings
    const alongX = w >= d, len = alongX ? w : d, n = Math.max(1, Math.round(len / 3.0));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      LIGHTS.push(alongX ? [x0 + w * t, y, (z0 + z1) / 2, 1.2, 0.2] : [(x0 + x1) / 2, y, z0 + d * t, 0.2, 1.2]);
    }
    return;
  }
  const big = c.y - (c.type === 'hall' ? 0 : 0) > 6;
  const sp = big ? 4.0 : 2.4;
  const nx = Math.max(1, Math.round(w / sp)), nz = Math.max(1, Math.round(d / sp));
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const px = x0 + (w * (i + 0.5)) / nx, pz = z0 + (d * (k + 0.5)) / nz;
    LIGHTS.push(big ? [px, y, pz, 1.4, 0.25] : [px, y, pz, 0.6, 0.6]);
  }
}

// Upper-level rooms a ceiling would pass through: the upper floor lies below the ceiling, or (stair under stair) the
// stair carries on up. The first get a lower ceiling under the upper slab; the second leave the shaft open.
function ceilCuts(L, c) {
  const cuts = [], [x0, x1, z0, z1] = c.rect;
  for (const M of BLD.levels) {
    if (M.y <= L.y + 0.3) continue;
    for (const r of M.rooms) {
      if (!r.rect || r.type === 'void') continue;
      const [a0, a1, b0, b1] = r.rect;
      if (!(a0 < x1 - 0.01 && a1 > x0 + 0.01 && b0 < z1 - 0.01 && b1 > z0 + 0.01)) continue;
      const open = c.type === 'stair' && r.type === 'stair';
      if (!open && r.y - 0.3 >= c.y - 0.01) continue;
      cuts.push({ rect: r.rect, top: r.y, open });
    }
  }
  return cuts;
}
// Ceiling height cell by cell (5 cm): a stair's follows the roof of the block over it; under an upper level's
// room it drops below that room's slab (or, for a stair carrying on up, stays open); under an upper level's wall
// it is a beam at the slab soffit. Steps between heights get a bulkhead face, open shaft edges a downstand.
function cutCeiling(L, P, fin, c) {
  const [x0, x1, z0, z1] = c.rect, R = 0.05;
  const nx = Math.max(1, Math.round((x1 - x0) / R)), nz = Math.max(1, Math.round((z1 - z0) / R));
  const h = new Float32Array(nx * nz).fill(c.y), top = new Float32Array(nx * nz).fill(NaN);
  const inR = (q, x, z) => x > q[0] && x < q[1] && z > q[2] && z < q[3];
  const ups = BLD.levels.filter((M) => M.y > L.y + 0.3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (x1 - x0) * (i + 0.5) / nx, z = z0 + (z1 - z0) * (j + 0.5) / nz, q = j * nx + i;
    let y = c.y;
    if (c.type === 'stair') { let t = -1e9; for (const f of L.foot) if (inR(f, x, z)) t = Math.max(t, f[4]); if (t > -1e9) y = t - 0.35; }
    for (const M of ups) {
      if (!M.foot.some((f) => inR(f, x, z))) continue;
      const r = M.rooms.find((rr) => rr.rect && rr.type !== 'void' && inR(rr.rect, x, z));
      if (r && r.type === 'stair' && c.type === 'stair') { y = NaN; top[q] = r.y; break; }
      if (r) { if (r.y - 0.3 < y) y = Math.min(y, r.y - 0.42); } else if (M.y - 0.3 < y) y = M.y - 0.3;
    }
    h[q] = y;
  }
  const X = (i) => x0 + (x1 - x0) * i / nx, Z = (j) => z0 + (z1 - z0) * j / nz;
  const done = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = j * nx + i, y = h[q];
    if (done[q] || Number.isNaN(y)) continue;
    let w = 1; while (i + w < nx && !done[q + w] && h[q + w] === y) w++;
    let d = 1;
    grow: while (j + d < nz) { for (let t = 0; t < w; t++) { const qq = (j + d) * nx + i + t; if (done[qq] || h[qq] !== y) break grow; } d++; }
    for (let jj = j; jj < j + d; jj++) for (let t = 0; t < w; t++) done[jj * nx + i + t] = 1;
    quadDown(P.g(fin[2]), X(i), X(i + w), Z(j), Z(j + d), y);
    LOW_CEIL.push([X(i), X(i + w), Z(j), Z(j + d), y]);
    if (Math.min(X(i + w) - X(i), Z(j + d) - Z(j)) > 0.8) addLights({ ...c, y }, X(i), X(i + w), Z(j), Z(j + d));
  }
  // where neighbouring cells differ: a bulkhead face at a ceiling step, a downstand beam round an open shaft
  const segs = new Map();
  const note = (ax, line, s, a, b) => {
    const key = [ax, line.toFixed(3), h[a], h[b], top[a], top[b]].join('|');
    const l = segs.get(key) || segs.set(key, { ax, line, a, b, runs: [] }).get(key);
    const last = l.runs[l.runs.length - 1];
    if (last && Math.abs(last[1] - s[0]) < 1e-6) last[1] = s[1]; else l.runs.push(s.slice());
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i + 1 < nx; i++) {
    const a = j * nx + i, b = a + 1;
    if (h[a] !== h[b] && !(Number.isNaN(h[a]) && Number.isNaN(h[b]))) note('x', X(i + 1), [Z(j), Z(j + 1)], a, b);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j + 1 < nz; j++) {
    const a = j * nx + i, b = a + nx;
    if (h[a] !== h[b] && !(Number.isNaN(h[a]) && Number.isNaN(h[b]))) note('z', Z(j + 1), [X(i), X(i + 1)], a, b);
  }
  const g = gbFor(P, finishOf(c.type)[0]);
  for (const { ax, line, a, b, runs } of segs.values()) {
    const ha = h[a], hb = h[b];
    for (const [s0, s1] of runs) {
      if (!Number.isNaN(ha) && !Number.isNaN(hb)) { // step between two ceiling heights: face the higher side
        const lo = Math.min(ha, hb), hi = Math.max(ha, hb), toA = ha > hb ? 1 : -1; // inside point on the lower side
        const pt = (u, y) => (ax === 'x' ? V3(line, y, u) : V3(u, y, line));
        const ins = ax === 'x' ? V3(line + toA, (lo + hi) / 2, (s0 + s1) / 2) : V3((s0 + s1) / 2, (lo + hi) / 2, line + toA);
        g.face([pt(s0, lo), pt(s1, lo), pt(s1, hi), pt(s0, hi)], undefined, ins);
      } else { // downstand on the ceiling side of an open shaft edge
        const y = Number.isNaN(ha) ? hb : ha, tp = Number.isNaN(ha) ? top[a] : top[b];
        const side = Number.isNaN(ha) ? 1 : -1, t = 0.12;
        const yl = Math.min(y, tp - 0.3), yh = Math.max(y, tp) - 0.005;
        const bx = ax === 'x' ? [Math.min(line, line + side * t), Math.max(line, line + side * t), s0, s1] : [s0, s1, Math.min(line, line + side * t), Math.max(line, line + side * t)];
        g.box(bx[0], bx[1], yl, yh, bx[2], bx[3], undefined, { top: false, bottom: y - yl > 0.01 }); // flush with the ceiling: no underside of its own
        LOW_CEIL.push([...bx, yl]);
      }
    }
  }
}

// ---------------------------------------------------------------- stairs, ramps and lifts
function buildStairs() {
  for (const st of BLD.stairs) {
    const any = st.flights[0] || st.landings[0];
    const sx = any[0] === 'c' ? any[1] : (any[0] + any[1]) / 2, sz = any[0] === 'c' ? any[2] : (any[2] + any[3]) / 2;
    const P = spart(st.id === 'TWR' ? 'E' : 'G', sx, sz, '');
    for (const f of st.flights) {
      const [x0, x1, z0, z1, ax, dir, y0, y1, n] = f;
      SCHOOL.surfaces.push({ x0, x1, z0, z1, ramp: { ax, dir, y0, y1 }, kind: 'flight', stair: st.id });
      const run = ax === 'z' ? z1 - z0 : x1 - x0;
      const sAt = (s) => (ax === 'z' ? (dir > 0 ? z0 + s : z1 - s) : (dir > 0 ? x0 + s : x1 - s));
      const wid = ax === 'z' ? [x0, x1] : [z0, z1];
      const boxAlong = (g, sa, sb, ya, yb) => {
        const a = sAt(sa), b = sAt(sb);
        if (ax === 'z') g.box(wid[0], wid[1], ya, yb, Math.min(a, b), Math.max(a, b));
        else g.box(Math.min(a, b), Math.max(a, b), ya, yb, wid[0], wid[1]);
      };
      if (st.ramp || !n) {
        // sloped slab
        const g = P.g('f:terrazzo');
        const p = (s, w, y) => (ax === 'z' ? V3(w, y, sAt(s)) : V3(sAt(s), y, w));
        g.face([p(0, wid[0], y0), p(0, wid[1], y0), p(run, wid[1], y1), p(run, wid[0], y1)], undefined, p(run / 2, (wid[0] + wid[1]) / 2, (y0 + y1) / 2 - 1));
        continue;
      }
      const rise = (y1 - y0) / n, tread = run / (n - 1);
      for (let k = 1; k < n; k++) {
        const ya = y0 + (k - 1) * rise - 0.16, yb = y0 + k * rise;
        boxAlong(P.g('tread'), (k - 1) * tread, k * tread, ya, yb);
        boxAlong(P.g('nosing'), (k - 1) * tread, (k - 1) * tread + 0.05, yb, yb + 0.006);
      }
      // handrails on both sides
      const hr = st.glass ? 'rail' : 'rail';
      for (const wv of [wid[0] + 0.06, wid[1] - 0.06]) {
        const pA = ax === 'z' ? V3(wv, y0 + 0.9, sAt(0)) : V3(sAt(0), y0 + 0.9, wv);
        const pB = ax === 'z' ? V3(wv, y1 + 0.9, sAt(run)) : V3(sAt(run), y1 + 0.9, wv);
        const U = pB.clone().sub(pA); const len = U.length(); U.normalize();
        const Nn = ax === 'z' ? V3(1, 0, 0) : V3(0, 0, 1);
        P.g(hr).obox(pA.clone().add(pB).multiplyScalar(0.5), U, Nn, len / 2, 0.025, 0.025);
        for (let s = 0.3; s < run; s += 1.1) {
          const y = y0 + (s / run) * (y1 - y0);
          const pp = ax === 'z' ? V3(wv, y + 0.45, sAt(s)) : V3(sAt(s), y + 0.45, wv);
          P.g('rail').box(pp.x - 0.02, pp.x + 0.02, y, y + 0.9, pp.z - 0.02, pp.z + 0.02);
        }
        if (st.glass || st.glassrail) {
          const q = (s, y) => (ax === 'z' ? V3(wv, y, sAt(s)) : V3(sAt(s), y, wv));
          P.g('railGlass').face([q(0, y0 + 0.05), q(run, y1 + 0.05), q(run, y1 + 0.88), q(0, y0 + 0.88)], 1, q(run / 2, (y0 + y1) / 2).add(Nn.clone().multiplyScalar(5)));
        }
      }
      // plastered soffit under the steps (through the back corner of every step, so no step pokes below it),
      // faces closing it up to the landing slabs at both ends, and a plastered string on each side up to the pitch line
      const ps = (s, w, y) => (ax === 'z' ? V3(w, y, sAt(s)) : V3(sAt(s), y, w));
      const sA = y0 - rise - 0.16, sB = y1 - 2 * rise - 0.16, wm = (wid[0] + wid[1]) / 2;
      P.g('c:plaster').face([ps(0, wid[0], sA), ps(run, wid[0], sB), ps(run, wid[1], sB), ps(0, wid[1], sA)], undefined, ps(run / 2, wm, (y0 + y1) / 2 + 3));
      // at the top end, 1 cm proud of the last step's end so the two faces never share a plane
      P.g('c:plaster').face([ps(run + 0.01, wid[0], sB), ps(run + 0.01, wid[1], sB), ps(run + 0.01, wid[1], y1 - 0.25), ps(run + 0.01, wid[0], y1 - 0.25)], undefined, ps(run - 1, wm, y1 - 0.3));
      P.g('c:plaster').face([ps(0, wid[0], sA), ps(0, wid[1], sA), ps(0, wid[1], y0 - 0.25), ps(0, wid[0], y0 - 0.25)], undefined, ps(1, wm, y0 - 0.3));
      for (const [wv, out] of [[wid[0] - 0.012, -1], [wid[1] + 0.012, 1]]) { // 12 mm of plaster: clear of the step ends
        P.g('c:plaster').face([ps(0, wv, Math.max(sA, y0 - 0.25)), ps(run, wv, sB), ps(run, wv, y1 - 0.02), ps(0, wv, y0 + rise - 0.02)], undefined, ps(run / 2, wv - out, (y0 + y1) / 2));
      }
    }
    for (const l of st.landings) {
      if (l[0] === 'c') {
        const [, cx, cz, r, y] = l;
        const H = holeFor(cx, cz, y);
        // a room floor already covers this landing: draw it once (two coplanar discs flicker)
        const roomFloor = BLD.levels.some((L) => L.floors.some((f) => f.circle && Math.abs(f.circle[0] - cx) < 0.05 && Math.abs(f.circle[1] - cz) < 0.05 && Math.abs(f.y - y) < 0.02));
        if (!roomFloor) { if (H) discHoleGeom(P.g('tread'), cx, cz, r, y, true, H.hole); else discGeom(P.g('tread'), cx, cz, r, y, true); }
        if (y > 0.5) { if (H) discHoleGeom(P.g('c:plaster'), cx, cz, r, y - 0.27, false, H.hole); else discGeom(P.g('c:plaster'), cx, cz, r, y - 0.27, false); }
        if (H) { // guard rail along the open edge of the landing
          const [hx0, hx1, hz0, hz1] = H.hole, [fx0, fx1, fz0, fz1, ax] = H.flight;
          const edges = ax === 'x' ? [[hz0, 'z'], [hz1, 'z']] : [[hx0, 'x'], [hx1, 'x']];
          for (const [e, k] of edges) {
            const off = k === 'z' ? e - cz : e - cx; if (Math.abs(off) >= r - 0.05) continue;
            const w = Math.sqrt(r * r - off * off), c0 = k === 'z' ? cx : cz;
            const a0 = Math.max(c0 - w + 0.05, k === 'z' ? fx0 : fz0), a1 = Math.min(c0 + w - 0.05, k === 'z' ? fx1 : fz1);
            if (a1 - a0 < 0.3) continue;
            const q = (a, yy) => (k === 'z' ? V3(a, yy, e) : V3(e, yy, a));
            const lo = (v) => v - 0.025, hi = (v) => v + 0.025;
            if (k === 'z') P.g('rail').box(a0, a1, y + 1.0, y + 1.05, lo(e), hi(e)); else P.g('rail').box(lo(e), hi(e), y + 1.0, y + 1.05, a0, a1);
            P.g('railGlass').face([q(a0, y + 0.06), q(a1, y + 0.06), q(a1, y + 0.98), q(a0, y + 0.98)], 1, k === 'z' ? V3((a0 + a1) / 2, y, e + 5) : V3(e + 5, y, (a0 + a1) / 2));
            for (let a = a0; a <= a1 + 1e-6; a += Math.max(0.6, (a1 - a0) / Math.ceil((a1 - a0) / 1.2))) {
              const p = q(Math.min(a, a1), y); P.g('rail').box(p.x - 0.022, p.x + 0.022, y, y + 1.0, p.z - 0.022, p.z + 0.022);
            }
          }
        }
        SCHOOL.surfaces.push(Object.assign({ circle: [cx, cz, r], y, kind: 'landing' }, H ? { hole: H.hole } : {}));
      } else {
        const [x0, x1, z0, z1, y] = l;
        let pieces = [[x0, x1, z0, z1]];
        for (const L of BLD.levels) for (const f of L.floors) {
          if (!f.rect || f.room === 'door' || Math.abs(f.y - y) > 0.02) continue;
          const [fx0, fx1, fz0, fz1] = f.rect, next = [];
          for (const [a0, a1, b0, b1] of pieces) {
            if (fx1 <= a0 || fx0 >= a1 || fz1 <= b0 || fz0 >= b1) { next.push([a0, a1, b0, b1]); continue; }
            if (fx0 > a0) next.push([a0, fx0, b0, b1]);
            if (fx1 < a1) next.push([fx1, a1, b0, b1]);
            const c0 = Math.max(a0, fx0), c1 = Math.min(a1, fx1);
            if (fz0 > b0) next.push([c0, c1, b0, fz0]);
            if (fz1 < b1) next.push([c0, c1, fz1, b1]);
          }
          pieces = next.filter((q) => q[1] - q[0] > 0.01 && q[3] - q[2] > 0.01);
        }
        const whole = pieces.length === 1 && pieces[0][0] === x0 && pieces[0][1] === x1 && pieces[0][2] === z0 && pieces[0][3] === z1;
        // a ground-floor landing above a sunken stair bottom stands on solid ground: carry it down to that floor
        const yBase = Math.min(...st.landings.map((q) => q[4]));
        const solid = y < 0.3 && y > yBase + 0.3;
        // terrazzo on top; the slab's edges and underside are plastered like the flights' soffits
        if (whole && solid) { // terrazzo top, painted sides
          P.g('tread').box(x0, x1, yBase, y, z0, z1, undefined, { bottom: false, sides: false });
          gbFor(P, finishOf('stair')[0]).box(x0, x1, yBase, y - 0.002, z0, z1, undefined, { top: false, bottom: false });
        }
        else if (pieces.length) {
          // where a room floor covers part of it, drop the coplanar top there
          P.g('c:plaster').box(x0, x1, y - 0.25, y - 0.006, z0, z1, undefined, { top: false, bottom: true });
          for (const [a0, a1, b0, b1] of pieces) quadUp(P.g('tread'), a0, a1, b0, b1, y);
        }
        SCHOOL.surfaces.push({ x0, x1, z0, z1, y, kind: 'landing' });
      }
    }
    for (const [x0, z0, x1, z1, y] of st.guards || []) { // balustrade along the open edge of a landing: rail, posts and glass like the flights
      const A = V3(x0, y, z0), B = V3(x1, y, z1), U = B.clone().sub(A), len = U.length(); U.normalize();
      const Nn = V3(-U.z, 0, U.x), at = (s, h) => A.clone().addScaledVector(U, s).setY(y + h), n = Math.max(1, Math.round(len / 1.1));
      P.g('rail').obox(at(len / 2, 1.08), U, Nn, len / 2 + 0.025, 0.025, 0.025);
      for (let k = 0; k <= n; k++) { const p = at((len * k) / n, 0); P.g('rail').box(p.x - 0.02, p.x + 0.02, y, y + 1.08, p.z - 0.02, p.z + 0.02); }
      P.g('railGlass').face([at(0, 0.05), at(len, 0.05), at(len, 1.03), at(0, 1.03)], 1, at(len / 2, 0.5).add(Nn.clone().multiplyScalar(5)));
    }
    for (const [x0, x1, z0, z1, y0, ya, yb] of st.walls || []) { // plastered wall whose top follows the flight above or beside it
      const az = z1 - z0 > x1 - x0, mid = V3((x0 + x1) / 2, y0 + 0.01, (z0 + z1) / 2), gb = gbFor(P, 'p:stair'), t1 = az ? ya : yb, t2 = az ? yb : ya;
      const c = [V3(x0, ya, z0), V3(x1, t1, z0), V3(x1, yb, z1), V3(x0, t2, z1)], lo = (v) => v.clone().setY(y0);
      for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4]; gb.face([lo(p), lo(q), q, p], undefined, mid.clone().setY((y0 + (p.y + q.y) / 2) / 2)); }
      gb.face(c, undefined, mid.clone().setY(y0 - 5));
    }
    if (st.spine) {
      const [x0, x1, z0, z1, y0, y1] = st.spine;
      gbFor(P, 'p:stair').box(x0, x1, y0, y1, z0, z1);
    }
  }
}
function buildLifts() {
  for (const lf of BLD.lifts) {
    const grp = new THREE.Group(); grp.name = 'Lift_' + lf.id;
    const w = lf.x1 - lf.x0, d = lf.z1 - lf.z0;
    const car = new THREE.Group(); car.name = 'Lift_' + lf.id + '_car';
    const steel = MAT.steel, wall = MAT['p:white'];
    const add = (geo, m, x, y, z) => { const me = new THREE.Mesh(geo, m); me.name = car.name; me.position.set(x, y, z); me.castShadow = false; me.receiveShadow = true; car.add(me); return me; };
    add(new THREE.BoxGeometry(w - 0.1, 0.06, d - 0.1), MAT['f:vinylGrey'], 0, -0.03, 0);
    add(new THREE.BoxGeometry(w - 0.1, 0.05, d - 0.1), MAT.lightPanel, 0, 2.25, 0);
    // three car walls (door side open)
    const [dx, dz, dax, dsg] = lf.door;
    const doorOnX = dax === 'x'; // door wall runs along x
    const walls = [];
    if (doorOnX) { if (lf.rear === undefined) walls.push([0, 1.15, -dsg * (d / 2 - 0.08), w - 0.1, 0.04]); walls.push([-(w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); walls.push([(w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); }
    else { walls.push([-dsg * (w / 2 - 0.08), 1.15, 0, 0.04, d - 0.1]); walls.push([0, 1.15, -(d / 2 - 0.08), w - 0.1, 0.04]); walls.push([0, 1.15, d / 2 - 0.08, w - 0.1, 0.04]); }
    for (const [x, y, z, ww, dd] of walls) add(new THREE.BoxGeometry(ww, 2.3, dd), steel, x, y, z);
    add(new THREE.BoxGeometry(doorOnX ? w - 0.3 : 0.03, 0.03, doorOnX ? 0.03 : d - 0.3), MAT.rail, doorOnX ? 0 : -dsg * (w / 2 - 0.12), 0.95, doorOnX ? -dsg * (d / 2 - 0.12) : 0);
    const y0 = lf.start ?? lf.levels[0];
    // through car: steel doors at the back, open only at the level that is entered from behind
    const rear = lf.rear === undefined ? null : add(new THREE.BoxGeometry(w - 0.1, 2.3, 0.04), steel, 0, 1.15, -dsg * (d / 2 - 0.08));
    car.position.set((lf.x0 + lf.x1) / 2, y0, (lf.z0 + lf.z1) / 2);
    car.traverse((o) => o.layers.set(INTERIOR_LAYER));
    grp.add(car);
    G.newBuild.add(grp);
    const L = { def: lf, car, rear, y: y0, target: y0, doorsOpen: 0, idle: 0 };
    SCHOOL.lifts.push(L);
    SCHOOL.surfaces.push({ x0: lf.x0, x1: lf.x1, z0: lf.z0, z1: lf.z1, liftRef: L, kind: 'lift' });
  }
}

// ---------------------------------------------------------------- roofs
// facade finish by level and position (mirrors the plan generator)
function facadeStyle(lv, x, z) {
  if (lv === 'S') return 'metal';
  if (lv === 'E') return 'sen';
  if (lv === 'G') { if (x > 71.0 && z < -7.05) return 'sen'; if (z > -7.3 && x > 36.9) return 'stone'; }
  return 'render';
}
// height of a mono-pitch roof's surface over a point, if one covers it
function monoAt(x, z) {
  for (const L of BLD.levels) for (const [rt, bb] of Object.entries(L.special)) {
    const [x0, x1, z0, z1, top] = bb;
    if (!(x > x0 && x < x1 && z > z0 && z < z1)) continue;
    if (rt === 'mono_south') return top + (9.5 - top) * (z - z0) / (z1 - z0);
    if (rt === 'mono_east') return top + (11.0 - top) * (x - x0) / (x1 - x0);
  }
  return null;
}
const monoOver = (x, z, y) => { const h = monoAt(x, z); return h !== null && h > y; };
// a roof edge (top at y, 0.3 deep) is hidden where a block stands just outside it whose ceiling is above the edge's
// underside: the edge would only show inside that block, through its wall
const roofExposed = (x, z, y) => !BLD.levels.some((M) => M.y < y && M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > y + 0.05));
function buildRoofs() {
  for (const L of BLD.levels) {
    for (const [tp, x0, x1, z0, z1] of L.roofs) {
      const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2, 'Roof');
      P.g('flatRoof').box(x0, x1, tp - 0.3, tp + 0.03, z0, z1, undefined, { sides: false });
    }
    for (const [dir, line, pa0, pa1, tp, rt, drop] of L.parapets) {
      const ns = dir === 'N' || dir === 'S';
      const P = spart(L.id, ns ? (pa0 + pa1) / 2 : line, ns ? line : (pa0 + pa1) / 2, 'Roof');
      const h = rt === 'butterfly' ? 0.7 : rt === 'hall' ? 0.18 : 0.42;
      const t = rt === 'butterfly' ? 0.35 : 0.32;
      const inward = dir === 'N' || dir === 'W' ? -1 : 1;
      // same finish as the wall below it, starting where that wall stops (no overlapping band)
      const key = rt === 'butterfly' ? 'x:metal' : 'x:' + facadeStyle(L.id, ns ? (pa0 + pa1) / 2 : line + inward * 0.1, ns ? line + inward * 0.1 : (pa0 + pa1) / 2);
      // where the edge has no wall under it (a room opens onto a lower-roofed one) the upstand comes down to that roof
      if (drop !== undefined && drop < tp - 0.01) {
        const q = (a, y) => (ns ? V3(a, y, line) : V3(line, y, a)), m = (pa0 + pa1) / 2;
        P.g(key).face([q(pa0, drop), q(pa1, drop), q(pa1, tp), q(pa0, tp)], undefined, ns ? V3(m, (drop + tp) / 2, line + inward) : V3(line + inward, (drop + tp) / 2, m));
      }
      // a mono-pitch roof running over the parapet line takes its place there
      const mid = line + inward * t / 2, pieces = [];
      { let start = null; const n = Math.max(1, Math.round((pa1 - pa0) / 0.1));
        for (let k = 0; k <= n; k++) {
          const a = pa0 + (pa1 - pa0) * (k + 0.5) / n, over = k < n && monoOver(ns ? a : mid, ns ? mid : a, tp + 0.03);
          if (k < n && !over) { if (start === null) start = pa0 + (pa1 - pa0) * k / n; } else if (start !== null) { pieces.push([start, pa0 + (pa1 - pa0) * k / n]); start = null; }
        } }
      for (const [a0, a1] of pieces) {
        if (ns) {
          const zA = line, zB = line + inward * t;
          P.g(key).box(a0, a1, tp, tp + h, Math.min(zA, zB), Math.max(zA, zB), undefined, { top: false });
          P.g('fascia').box(a0 - 0.02, a1 + 0.02, tp + h, tp + h + 0.05, Math.min(zA, zB) - 0.03, Math.max(zA, zB) + 0.03);
        } else {
          const xA = line, xB = line + inward * t;
          P.g(key).box(Math.min(xA, xB), Math.max(xA, xB), tp, tp + h, a0, a1, undefined, { top: false });
          P.g('fascia').box(Math.min(xA, xB) - 0.03, Math.max(xA, xB) + 0.03, tp + h, tp + h + 0.05, a0 - 0.02, a1 + 0.02);
        }
      }
    }
    for (const [rt, bb] of Object.entries(L.special)) buildSpecialRoof(L, rt, bb);
  }
  buildRoofExtras();
}
// Eaves overhang for each side [-x, +x, -z, +z] of a roof: none on a side where a block rises past the roof edge
// (the eaves would otherwise run into that block's rooms)
function eavesOver(x0, x1, z0, z1, yAt, o) {
  const tall = (x, z) => BLD.levels.some((M) => M.y < yAt(x, z) && M.foot.some((f) => x > f[0] && x < f[1] && z > f[2] && z < f[3] && f[4] > yAt(x, z) - 0.35));
  const n = 16, along = (a, b) => Array.from({ length: n + 1 }, (_, k) => a + (b - a) * (0.02 + 0.96 * k / n));
  const side = (pts) => (pts.some(([x, z]) => tall(x, z)) ? 0 : o);
  return [side(along(z0, z1).map((z) => [x0 - 0.25, z])), side(along(z0, z1).map((z) => [x1 + 0.25, z])),
    side(along(x0, x1).map((x) => [x, z0 - 0.25])), side(along(x0, x1).map((x) => [x, z1 + 0.25]))];
}
// Eaves boards and rainwater goods for a set of pitched roof pieces that meet one another: white uPVC fascia and
// soffit, anthracite gutters along each eaves that is left exposed (not under a neighbouring piece, not run into a
// taller block), and downpipes with an offset bend, clips and a shoe at the ends of each side, kept clear of
// windows and doors and stopping on a lower flat roof where there is one
function eavesKit(P, roofs, extra) {
  const gW = P.g('frameWhite'), gD = P.g('fascia'), gS = P.g('steel');
  const R = roofs.map(([x0, x1, z0, z1, yE, yR, axis, endA, endB, o]) => {
    const [oA0, oA1, oC0, oC1] = Array.isArray(o) ? o : [o, o, o, o];
    const [A0, A1, C0, C1] = axis === 'x' ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    const k = (yR - yE) / ((C1 - C0) / 2), ey0 = yE - oC0 * k, ey1 = yE - oC1 * k, oth = axis === 'x' ? 'z' : 'x';
    const runs = [];
    if (oC0 > 0) runs.push({ ax: axis, w: C0, e: C0 - oC0, out: -1, s0: A0 - oA0, s1: A1 + oA1, w0: A0, w1: A1, ey: ey0, side: true });
    if (oC1 > 0) runs.push({ ax: axis, w: C1, e: C1 + oC1, out: 1, s0: A0 - oA0, s1: A1 + oA1, w0: A0, w1: A1, ey: ey1, side: true });
    if (endA === 'hip' && oA0 > 0) runs.push({ ax: oth, w: A0, e: A0 - oA0, out: -1, s0: C0 - oC0, s1: C1 + oC1, w0: C0, w1: C1, ey: (ey0 + ey1) / 2 - 0.004 });
    if (endB === 'hip' && oA1 > 0) runs.push({ ax: oth, w: A1, e: A1 + oA1, out: 1, s0: C0 - oC0, s1: C1 + oC1, w0: C0, w1: C1, ey: (ey0 + ey1) / 2 - 0.004 });
    return { runs, fp: axis === 'x' ? [x0 - oA0, x1 + oA1, z0 - oC0, z1 + oC1] : [x0 - oC0, x1 + oC1, z0 - oA0, z1 + oA1] };
  });
  if (extra) R.push({ runs: extra, fp: [0, 0, 0, 0] }); // eaves of mono-pitch slabs: gutter and downpipes only
  const feet = (x, z) => { const out = []; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) out.push([M, f]); return out; };
  R.forEach((roof, i) => {
    for (const r of roof.runs) {
      const XZ = (s, c) => (r.ax === 'x' ? [s, c] : [c, s]);
      const box = (g, sa, sb, y0, y1, ca, cb) => {
        const [xa, za] = XZ(Math.min(sa, sb), Math.min(ca, cb)), [xb, zb] = XZ(Math.max(sa, sb), Math.max(ca, cb));
        g.box(xa, xb, y0, y1, za, zb);
      };
      const edgeOf = (fp) => (r.ax === 'x' ? (r.out < 0 ? fp[2] : fp[3]) : (r.out < 0 ? fp[0] : fp[1]));
      const exposed = (s) => {
        const [tx, tz] = XZ(s, r.e - r.out * 0.03);
        for (let j = 0; j < R.length; j++) {
          if (j === i) continue;
          const f = R[j].fp;
          if (tx > f[0] - 0.005 && tx < f[1] + 0.005 && tz > f[2] - 0.005 && tz < f[3] + 0.005) {
            if (Math.abs(edgeOf(f) - r.e) < 0.03) { if (j < i) return false; } else return false;
          }
        }
        const [bx, bz] = XZ(s, r.e + r.out * 0.1);
        return !feet(bx, bz).some(([M, f]) => M.y < r.ey && f[4] > r.ey - 0.3);
      };
      const step = 0.1, segs = [];
      let cur = null;
      for (let s = r.s0 + step / 2; s < r.s1; s += step) {
        if (exposed(s)) { if (!cur) cur = [Math.max(r.s0, s - step / 2), 0]; cur[1] = Math.min(r.s1, s + step / 2); } else if (cur) { segs.push(cur); cur = null; }
      }
      if (cur) segs.push(cur);
      for (const [a, b] of segs) {
        if (b - a < 0.3) continue;
        const atA = a <= r.s0 + 0.06, atB = b >= r.s1 - 0.06, ey = r.ey;
        // fascia board, proud of the roof edge, and the soffit back to the wall
        if (!r.slab) {
          box(gW, a - (atA ? 0.02 : 0), b + (atB ? 0.02 : 0), ey - 0.21, ey - 0.012, r.e, r.e + r.out * 0.02);
          const sa = r.side ? a : Math.max(a, r.w0), sb = r.side ? b : Math.min(b, r.w1);
          if (sb > sa + 0.05) box(gW, sa, sb, ey - 0.225, ey - 0.205, r.w, r.e);
        }
        // gutter with a rolled front lip
        box(gD, a - (atA ? 0.14 : 0), b + (atB ? 0.14 : 0), ey - 0.13, ey - 0.035, r.e + r.out * 0.02, r.e + r.out * 0.135);
        box(gD, a - (atA ? 0.14 : 0), b + (atB ? 0.14 : 0), ey - 0.045, ey - 0.02, r.e + r.out * 0.125, r.e + r.out * 0.15);
        if (!r.side) continue;
        // downpipes near each end of the wall below this stretch of gutter
        const lo = Math.max(a, r.w0) + 0.3, hi = Math.min(b, r.w1) - 0.3;
        if (hi - lo < -0.4) continue;
        const np = hi - lo < 1.2 ? 1 : Math.max(2, Math.round((hi - lo) / 11) + 1);
        const cands = np === 1 ? [(lo + hi) / 2] : Array.from({ length: np }, (_, k) => lo + (hi - lo) * k / (np - 1));
        const cp = r.w + r.out * 0.065, placed = [];
        const clear = (s) => {
          for (const M of BLD.levels) {
            if (M.y > ey) continue;
            for (const wd of M.windows) {
              const ns = wd.dir === 'N' || wd.dir === 'S';
              if (ns !== (r.ax === 'x') || Math.abs(wd.plane - r.w) > 0.6) continue;
              if (s > wd.a0 - 0.14 && s < wd.a1 + 0.14) return false;
            }
            for (const d of M.doors) {
              const [x, z] = XZ(s, cp), bb = d.box;
              if (x > bb[0] - 0.25 && x < bb[1] + 0.25 && z > bb[2] - 0.25 && z < bb[3] + 0.25) return false;
            }
          }
          return true;
        };
        for (const c0 of cands) {
          let s = null;
          const okQ = (q) => q >= Math.max(a, r.w0) + 0.12 && q <= Math.min(b, r.w1) - 0.12 && clear(q);
          for (let t = 0; t <= 4.5 && s === null; t += 0.15) { if (okQ(c0 + t)) s = c0 + t; else if (okQ(c0 - t)) s = c0 - t; }
          if (s === null || placed.some((q) => Math.abs(q - s) < 2.5)) continue;
          placed.push(s);
          const [px, pz] = XZ(s, cp), under = feet(px, pz);
          if (under.some(([M, f]) => M.y < ey && f[4] > ey - 0.15)) continue;
          let bot = groundHeight(px, pz), ground = true;
          for (const [M, f] of under) if (M.y < ey && f[4] + 0.03 > bot) { bot = f[4] + 0.03; ground = false; }
          const topP = ey - 0.32;
          if (topP - bot < 0.3) continue;
          box(gD, s - 0.035, s + 0.035, topP, ey - 0.12, r.e + r.out * 0.045, r.e + r.out * 0.115);       // outlet drop
          box(gD, s - 0.035, s + 0.035, topP - 0.07, topP, r.w + r.out * 0.03, r.e + r.out * 0.115);      // offset bend
          box(gD, s - 0.035, s + 0.035, bot, topP - 0.07, cp - 0.035, cp + 0.035);                         // downpipe
          for (let y = bot + 0.6; y < topP - 0.3; y += 1.5) box(gD, s - 0.05, s + 0.05, y - 0.02, y + 0.02, r.w, cp + r.out * 0.042);
          if (ground) {
            box(gD, s - 0.035, s + 0.035, bot, bot + 0.07, cp, cp + r.out * 0.13);                         // shoe
            box(gS, s - 0.16, s + 0.16, bot - 0.02, bot + 0.012, r.w + r.out * 0.005, r.w + r.out * 0.32); // gully grate
          }
        }
      }
    }
  });
}
function buildSpecialRoof(L, rt, bb) {
  const [x0, x1, z0, z1, top] = bb;
  const P = spart(L.id, (x0 + x1) / 2, (z0 + z1) / 2, 'Roof');
  if (rt === 'mono_east') {
    const o = eavesOver(x0, x1, z0, z1, (x) => top + (11.0 - top) * (x - x0) / (x1 - x0), 0.45), k = (11.0 - top) / (x1 - x0);
    monoInfill(L, P, x0, x1, z0, z1, roofMono(P.g('metalRoof'), P.g('fascia'), null, x0, x1, z0, z1, top, 11.0, '-x', o, 0.3, roofExposed), top, 0.3);
    if (o[0] > 0) eavesKit(P, [], [{ ax: 'z', w: x0, e: x0 - o[0], out: -1, s0: z0 - o[2], s1: z1 + o[3], w0: z0, w1: z1, ey: top - o[0] * k, side: true, slab: true }]);
    // clerestory over the corridor roof, lighting the east wing from the west
    const w = { P: V3(x1, 0, z1 - 4.0), U: V3(0, 0, -1), N: V3(1, 0, 0), len: z1 - z0 - 8.5 };
    ribbon(P, w, 0, w.len, 8.25, 10.45, 1.6);
  } else if (rt === 'mono_south') {
    const o = eavesOver(x0, x1, z0, z1, (x, z) => top + (9.5 - top) * (z - z0) / (z1 - z0), 0.45), k = (9.5 - top) / (z1 - z0);
    monoInfill(L, P, x0, x1, z0, z1, roofMono(P.g('metalRoof'), P.g('fascia'), null, x0, x1, z0, z1, top, 9.5, '-z', o, 0.3, roofExposed), top, 0.3);
    if (o[2] > 0) eavesKit(P, [], [{ ax: 'x', w: z0, e: z0 - o[2], out: -1, s0: x0 - o[0], s1: x1 + o[1], w0: x0, w1: x1, ey: top - o[2] * k, side: true, slab: true }]);
  } else if (rt === 'hall') {
    roofPitched(P.g('metalLight'), null, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, top + 0.1, top + 1.05, 'x', 'hip', 'hip', 0.0);
    // automatic smoke vents (AOVs) straddling the ridge
    const zr = (z0 + z1) / 2, half = (z1 - z0 - 0.6) / 2, ra = x0 + 0.3 + half, rb = x1 - 0.3 - half;
    for (let k = 0; k < 3; k++) {
      const x = ra + (rb - ra) * (k + 0.5) / 3;
      P.g('frame').box(x - 0.8, x + 0.8, top + 0.92, top + 1.25, zr - 0.65, zr + 0.65);
      P.g('winGlass').box(x - 0.72, x + 0.72, top + 1.25, top + 1.31, zr - 0.57, zr + 0.57);
    }
  } else if (rt === 'butterfly') {
    const valley = -39.3;
    for (const [a0, a1, b0, b1] of [[43.1, 67.45, -47.3, -30.55], [67.45, 69.1, -47.3, -38.6]]) {
      const zs = [b0, Math.min(b1, valley)], zn = [Math.max(b0, valley), b1];
      if (zs[1] > zs[0] + 0.1) roofMono(P.g('metalRoof'), P.g('fascia'), null, a0 + 0.3, a1 - 0.3, zs[0] + 0.3, zs[1], 11.15, 11.55, '+z', 0, 0.15);
      if (zn[1] > zn[0] + 0.1) roofMono(P.g('metalRoof'), P.g('fascia'), null, a0 + 0.3, a1 - 0.3, zn[0], zn[1] - 0.3, 11.15, 11.55, '-z', 0, 0.15);
    }
    for (const x of [46.0, 55.5, 60.0, 65.5]) P.g('fascia').box(x - 0.55, x + 0.55, 11.1, 11.55, -40.0, -38.9);
    P.g('steel').box(45.25, 47.1, 11.0, 12.4, -45.1, -42.55); // lift overrun
  } else if (rt === 'sen') {
    // the west eaves stop short where the taller stair tower block stands against them (z -35.8 .. -30.1)
    roofPitched(P.g('tile'), P.g('x:sen'), 74.3, 86.0, -39.0, -30.1, 6.0, 8.6, 'z', 'gable', 'open', [0.35, 0, 0, 0.35]);
    roofPitched(P.g('tile'), P.g('x:sen'), 74.3, 86.0, -30.1, -11.4, 6.0, 8.6, 'z', 'open', 'hip', [0, 0.35, 0.35, 0.35]);
    roofPitched(P.g('tile'), P.g('x:sen'), 71.4, 86.0, -46.0, -36.0, 6.0, 8.3, 'x', 'gable', 'gable', [0, 0.35, 0.35, 0.35]);
    eavesKit(P, [[71.4, 86.0, -46.0, -36.0, 6.0, 8.3, 'x', 'gable', 'gable', [0, 0.35, 0.35, 0.35]],
      [74.3, 86.0, -39.0, -30.1, 6.0, 8.6, 'z', 'gable', 'open', [0.35, 0, 0, 0.35]],
      [74.3, 86.0, -30.1, -11.4, 6.0, 8.6, 'z', 'open', 'hip', [0, 0.35, 0.35, 0.35]]]);
  } else if (rt === 'old55') {
    roofPitched(P.g('slate'), P.g('x:stone'), 37.3, 45.2, -6.85, 4.5, 4.6, 7.6, 'z', 'hip', 'gable', 0.3);
    roofPitched(P.g('slate'), null, 41.25, 75.0, -6.85, 1.06, 4.2, 7.45, 'x', 'gable', 'hip', 0.3);
    eavesKit(P, [[37.3, 45.2, -6.85, 4.5, 4.6, 7.6, 'z', 'hip', 'gable', 0.3], [41.25, 75.0, -6.85, 1.06, 4.2, 7.45, 'x', 'gable', 'hip', 0.3]]);
    for (const x of [52.3, 66.4]) { P.g('x:stone').box(x - 0.45, x + 0.45, 6.4, 8.35, -3.2, -2.6); P.g('concrete').box(x - 0.55, x + 0.55, 8.35, 8.5, -3.3, -2.5); }
  }
}
// The walls of a mono-pitch block rise to the sloping roof. Above the plan's own wall faces this adds
// the rest: outdoors in render, and where a taller room adjoins, that room's paint up to its ceiling
// (no render band inside the room, and nothing coplanar with the plan's faces)
function monoInfill(L, P, x0, x1, z0, z1, hAt, yLow, thick) {
  const mid = V3((x0 + x1) / 2, yLow + 0.1, (z0 + z1) / 2);
  for (const [dn, line, ns, a0, a1] of [['N', z1, true, x0, x1], ['S', z0, true, x0, x1], ['W', x1, false, z0, z1], ['E', x0, false, z0, z1]]) {
    const own = L.faces.filter((f) => f[0] === dn && Math.abs(f[1] - line) < 0.03 && f[3] > a0 + 0.01 && f[2] < a1 - 0.01);
    const out = dn === 'N' || dn === 'W' ? 1 : -1;
    const rooms = L.ceils.filter((c) => c.rect && (ns ? c.rect[0] < a1 && c.rect[1] > a0 : c.rect[2] < a1 && c.rect[3] > a0) && (() => {
      const near = ns ? (out > 0 ? c.rect[2] : c.rect[3]) : (out > 0 ? c.rect[0] : c.rect[1]);
      return (near - line) * out > -0.02 && (near - line) * out < 0.45;
    })());
    const cuts = new Set([a0, a1]);
    for (const f of own) { cuts.add(Math.max(a0, f[2])); cuts.add(Math.min(a1, f[3])); }
    for (const c of rooms) for (const v of ns ? [c.rect[0], c.rect[1]] : [c.rect[2], c.rect[3]]) if (v > a0 && v < a1) cuts.add(v);
    const ks = [...cuts].sort((a, b) => a - b);
    const pt = (s, y) => (ns ? V3(s, y, line) : V3(line, y, s));
    const h = (s) => (ns ? hAt(s, line) : hAt(line, s)) - thick;
    const band = (gb, p, q, yb, cap) => { // polygon between yb and min(cap, roof underside)
      const xs = [p, q];
      for (const lvl of [yb, cap]) { const hp = h(p), hq = h(q); if ((hp - lvl) * (hq - lvl) < 0) xs.push(p + ((lvl - hp) / (hq - hp)) * (q - p)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i++) {
        const u = xs[i], v = xs[i + 1];
        if (v - u < 0.005) continue;
        const tu = Math.min(cap, h(u)), tv = Math.min(cap, h(v));
        if (tu < yb + 0.005 && tv < yb + 0.005) continue;
        const f = [pt(u, yb), pt(v, yb)];
        if (tv > yb + 0.005) f.push(pt(v, tv));
        if (tu > yb + 0.005) f.push(pt(u, tu));
        if (f.length >= 3) gb.face(f, undefined, mid);
      }
    };
    for (let k = 0; k + 1 < ks.length; k++) {
      const p = ks[k], q = ks[k + 1];
      if (q - p < 0.01) continue;
      let from = yLow, grew = true;
      while (grew) {
        grew = false;
        for (const f of own) if (f[2] <= p + 0.01 && f[3] >= q - 0.01) for (const [y0, y1] of f[4]) if (y0 <= from + 0.02 && y1 > from + 0.001) { from = y1; grew = true; }
      }
      const m = (p + q) / 2, room = rooms.find((c) => (ns ? c.rect[0] <= m && c.rect[1] >= m : c.rect[2] <= m && c.rect[3] >= m));
      if (room && room.y > from + 0.01) {
        band(gbFor(P, finishOf(room.type)[0]), p, q, from, room.y + 0.05);
        from = room.y + 0.05;
      }
      band(P.g('x:render'), p, q, from, 1e9);
    }
  }
}
function buildRoofExtras() {
  const P = spart('F', 25, -35, 'Roof');
  // PV array (53 m2) on the flat roof south of the hall
  for (let r = 0; r < 3; r++) {
    const z0 = -38.6 + r * 1.55, xa = 17.7, xb = 33.2;
    P.g('pv').face([V3(xa, 8.08, z0 + 1.2), V3(xb, 8.08, z0 + 1.2), V3(xb, 8.48, z0), V3(xa, 8.48, z0)], undefined, V3(25, 0, z0 + 0.6));
    P.g('steel').box(xa, xb, 7.8, 8.08, z0 + 1.1, z0 + 1.2);
  }
  // rooflights over the atrium and the corridors
  for (const [x, z, w, d] of [[43.4, -26.0, 5.0, 1.6], [43.4, -21.5, 5.0, 1.6], [43.4, -17.0, 5.0, 1.6], [11.6, -26.0, 1.2, 1.2], [11.6, -20.5, 1.2, 1.2], [9.2, -35, 1.0, 1.0], [9.2, -24, 1.0, 1.0], [9.2, -13, 1.0, 1.0]]) {
    P.g('frame').box(x - w / 2 - 0.08, x + w / 2 + 0.08, 7.8, 8.06, z - d / 2 - 0.08, z + d / 2 + 0.08);
    P.g('winGlass').box(x - w / 2, x + w / 2, 8.06, 8.45, z - d / 2, z + d / 2);
  }
  for (const [x, z] of [[34.8, -38.2], [37.6, -38.2]]) { P.g('steel').box(x - 0.45, x + 0.45, 7.8, 9.1, z - 1.0, z + 1.0); P.g('steel').cyl(x, z + 0.5, 0.3, 9.1, 9.8, 10); }
  // roof furniture
  const topAt = (x, z) => { let t = null; for (const M of BLD.levels) for (const f of M.foot) if (x > f[0] && x < f[1] && z > f[2] && z < f[3] && (!t || f[4] > t.y)) t = { y: f[4], type: f[5], L: M }; return t; };
  const flatTop = (t) => t && (t.type === 'flat' || t.type === 'none');
  const LF = BLD.levels.find((M) => M.id === 'F'), ms = LF && LF.special && LF.special.mono_south;
  if (ms) { // boiler flue terminals where the flues from the boiler room below come through the mono-pitch roof
    const [, , mz0, mz1, mt] = ms, hS = (z) => mt + (9.5 - mt) * (z - mz0) / (mz1 - mz0);
    for (const x of [35.4, 36.65]) {
      const z = -48.58, h = hS(z);
      P.g('rail').cyl(x, z, 0.09, h - 0.1, h + 1.25, 12);
      P.g('rail').cyl(x, z, 0.17, h - 0.08, h + 0.1, 12);                  // weathering collar
      P.g('rail').cyl(x, z, 0.15, h + 1.3, h + 1.38, 12);                  // rain cap on its stays
      P.g('rail').cyl(x, z, 0.02, h + 1.25, h + 1.3, 4);
    }
  }
  // soil vent pipes and mushroom extract cowls above the toilets and changing rooms
  for (const L of BLD.levels) for (const r of L.rooms) {
    if (!(r.type === 'wc' || r.type === 'changing') || !r.rect) continue;
    const [x0, x1, z0, z1] = r.rect, t = topAt((x0 + x1) / 2, (z0 + z1) / 2);
    if (!flatTop(t)) continue;
    const y = t.y + 0.03, sx = x0 + 0.35, sz = z1 - 0.35;
    if (flatTop(topAt(sx, sz)) && Math.abs(topAt(sx, sz).y - t.y) < 0.01) {
      P.g('steel').cyl(sx, sz, 0.055, y - 0.02, y + 0.9, 8);
      P.g('steel').cyl(sx, sz, 0.075, y + 0.9, y + 1.0, 8);                 // terminal cage
      P.g('fascia').cyl(sx, sz, 0.12, y - 0.01, y + 0.08, 8);               // flashing boot
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (t.L !== L) continue; // rooms lower down share the extract of the room above
    P.g('rail').cyl(cx, cz, 0.15, y - 0.02, y + 0.42, 10);
    P.g('rail').cyl(cx, cz, 0.3, y + 0.42, y + 0.5, 10);
    P.g('rail').cyl(cx, cz, 0.22, y + 0.5, y + 0.6, 10);
  }
  // roof access hatches with a fold-up guardrail over the stair cores that reach a flat roof
  for (const L of BLD.levels) for (const r of L.rooms) {
    if (r.type !== 'stair' || !r.rect || L.id === 'G') continue;
    const [x0, x1, z0, z1] = r.rect, cx = (x0 + x1) / 2, cz = z0 + 1.0, t = topAt(cx, cz);
    if (!flatTop(t) || t.L !== L || (x1 - x0) < 2.5) continue;
    const y = t.y + 0.03;
    P.g('fascia').box(cx - 0.55, cx + 0.55, y, y + 0.32, cz - 0.55, cz + 0.55);
    P.g('metalLight').box(cx - 0.6, cx + 0.6, y + 0.32, y + 0.4, cz - 0.6, cz + 0.6);
    for (const [px, pz] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) P.g('yellowRail').box(cx + px - 0.02, cx + px + 0.02, y, y + 1.1, cz + pz - 0.02, cz + pz + 0.02);
    P.g('yellowRail').box(cx - 0.64, cx + 0.64, y + 1.08, y + 1.12, cz - 0.64, cz - 0.6);
    P.g('yellowRail').box(cx - 0.64, cx + 0.64, y + 1.08, y + 1.12, cz + 0.6, cz + 0.64);
    P.g('yellowRail').box(cx - 0.64, cx - 0.6, y + 1.08, y + 1.12, cz - 0.6, cz + 0.6);
  }
  // the portico in front of the hall
  const po = spart('G', 25, -11, 'Portico');
  po.g('x:render').box(12.7, 38.95, 7.05, 7.45, -12.85, -9.24);
  po.g('fascia').box(12.6, 39.05, 7.45, 7.52, -12.9, -9.18);
  quadDown(po.g('c:slats'), 12.75, 38.9, -12.8, -9.3, 7.04);
  for (let i = 0; i < 7; i++) { const x = 14.6 + i * 3.88; po.g('x:render').box(x - 0.28, x + 0.28, -0.2, 7.05, -9.95, -9.4); }
  // entrance canopy beside the old school
  po.g('fascia').box(36.4, 39.25, 3.05, 3.25, -9.9, -6.85);
  quadDown(po.g('c:slats'), 36.45, 39.2, -9.85, -6.9, 3.04);
  po.g('steel').box(36.5, 36.62, 0, 3.05, -9.8, -9.68);
  // name on the gable of the 1955 school house (north face of the cross wing)
  const signMat = new THREE.MeshStandardMaterial({ map: TEX.sign, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
  MAT.sign = signMat;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.875), signMat); sign.position.set(41.25, 4.08, 4.53); sign.name = 'Sign_Colaiste_Cholmcille';
  G.existing.add(sign);
  // new school sign on the entrance link
  const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.65), signMat); sg2.position.set(42.0, 4.05, -14.43); sg2.rotation.y = Math.PI; sg2.name = 'Sign_Entrance';
  G.newBuild.add(sg2);
}

// ---------------------------------------------------------------- rooms & walk surfaces
function collectRooms() {
  for (const L of BLD.levels) {
    for (const r of L.rooms) {
      const area = r.rect ? (r.rect[1] - r.rect[0]) * (r.rect[3] - r.rect[2]) : Math.PI * r.circle[2] * r.circle[2];
      SCHOOL.rooms.push(Object.assign({ level: L.id, area }, r));
    }
    for (const f of L.floors) {
      if (f.rect) SCHOOL.surfaces.push({ x0: f.rect[0], x1: f.rect[1], z0: f.rect[2], z1: f.rect[3], y: f.y, kind: 'floor', room: f.room });
      else { const H = holeFor(f.circle[0], f.circle[1], f.y); SCHOOL.surfaces.push(Object.assign({ circle: f.circle, y: f.y, kind: 'floor', room: f.room }, H ? { hole: H.hole } : {})); }
    }
  }
}
function roomAt(x, z, y) {
  let best = null, bd = 1e9;
  for (const r of SCHOOL.rooms) {
    if (r.type === 'void') continue;
    const inside = r.rect ? x >= r.rect[0] && x <= r.rect[1] && z >= r.rect[2] && z <= r.rect[3] : Math.hypot(x - r.circle[0], z - r.circle[1]) <= r.circle[2];
    if (!inside) continue;
    const dy = Math.abs(y - r.y);
    const lvY = LVL[r.level].y;
    const dl = r.type === 'stair' ? Math.min(dy, Math.abs(y - lvY)) : dy;
    if (dl < bd) { bd = dl; best = r; }
  }
  return bd < 2.2 ? best : null;
}

// external steps wherever an outside door sits above the ground outside it
function buildExternalSteps() {
  const steps = [];
  for (const d of LVL.G.doors) {
    if (!d.ext || !d.out) continue;
    const [bx0, bx1, bz0, bz1] = d.box, alongX = d.ax === 'x', sgn = d.out;
    const edge = alongX ? (sgn < 0 ? bz0 : bz1) : (sgn < 0 ? bx0 : bx1);
    const c = alongX ? (bx0 + bx1) / 2 : (bz0 + bz1) / 2, w = (alongX ? bx1 - bx0 : bz1 - bz0) + 0.9;
    steps.push({ edge, c, w, alongX, sgn, base: d.base });
  }
  steps.push({ edge: -48.4, c: 9.17, w: 2.1, alongX: true, sgn: -1, base: 0 }); // pitch access from the east corridor porch
  for (const s of steps) {
    const out = (t) => s.edge + s.sgn * t;
    const probe = s.alongX ? walkY(s.c, out(3.5)) : walkY(out(3.5), s.c);
    const drop = s.base - probe;
    if (drop < 0.18) continue;
    const n = Math.ceil(drop / 0.16), rise = drop / n, run = 0.3, land = 1.2;
    const P = spart('G', s.alongX ? s.c : out(1), s.alongX ? out(1) : s.c, 'Steps');
    const box = (t0, t1, y0, y1, key) => {
      const a = out(t0), b = out(t1);
      if (s.alongX) P.g(key).box(s.c - s.w / 2, s.c + s.w / 2, y0, y1, Math.min(a, b), Math.max(a, b));
      else P.g(key).box(Math.min(a, b), Math.max(a, b), y0, y1, s.c - s.w / 2, s.c + s.w / 2);
    };
    box(0, land, probe - 0.3, s.base, 'concrete');
    // n risers need only n - 1 treads above the landing: the last riser lands on the paving (a tread there would lie flush with it and flicker)
    for (let k = 1; k < n; k++) box(land + (k - 1) * run, land + k * run, probe - 0.3, s.base - k * rise, 'concrete');
    // handrails
    for (const side of [-1, 1]) {
      const wv = s.c + side * (s.w / 2 - 0.05);
      const p0 = s.alongX ? V3(wv, s.base + 0.9, out(land)) : V3(out(land), s.base + 0.9, wv);
      const p1 = s.alongX ? V3(wv, probe + 0.9, out(land + n * run)) : V3(out(land + n * run), probe + 0.9, wv);
      const U = p1.clone().sub(p0); const len = U.length(); U.normalize();
      P.g('rail').obox(p0.clone().add(p1).multiplyScalar(0.5), U, s.alongX ? V3(1, 0, 0) : V3(0, 0, 1), len / 2, 0.025, 0.025);
      for (const p of [p0, p1]) P.g('rail').box(p.x - 0.025, p.x + 0.025, p.y - 0.9, p.y, p.z - 0.025, p.z + 0.025);
    }
    // walking surfaces: landing + a ramp over the treads
    const r0 = out(0), r1 = out(land), r2 = out(land + n * run);
    if (s.alongX) {
      SCHOOL.surfaces.push({ x0: s.c - s.w / 2, x1: s.c + s.w / 2, z0: Math.min(r0, r1), z1: Math.max(r0, r1), y: s.base, kind: 'landing' });
      SCHOOL.surfaces.push({ x0: s.c - s.w / 2, x1: s.c + s.w / 2, z0: Math.min(r1, r2), z1: Math.max(r1, r2), ramp: { ax: 'z', dir: s.sgn > 0 ? -1 : 1, y0: probe, y1: s.base }, kind: 'flight' });
    } else {
      SCHOOL.surfaces.push({ x0: Math.min(r0, r1), x1: Math.max(r0, r1), z0: s.c - s.w / 2, z1: s.c + s.w / 2, y: s.base, kind: 'landing' });
      SCHOOL.surfaces.push({ x0: Math.min(r1, r2), x1: Math.max(r1, r2), z0: s.c - s.w / 2, z1: s.c + s.w / 2, ramp: { ax: 'x', dir: s.sgn > 0 ? -1 : 1, y0: probe, y1: s.base }, kind: 'flight' });
    }
  }
}
function buildNewBuild() {
  buildSchoolMaterials();
  collectRooms();
  buildWalls();
  buildWindows();
  buildPanels();
  buildFloorsCeilings();
  buildStairs();
  buildMovableWalls();
  buildLifts();
  buildDoors();
  buildExternalSteps();
  buildRoofs();
}
function buildExisting() {
  for (const key of Object.keys(SPARTS)) SPARTS[key].build();
}

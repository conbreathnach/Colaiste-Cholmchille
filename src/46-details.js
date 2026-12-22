// ---------------------------------------------------------------------------
// Drainage and roadside details (road layout and drainage drawings for 22/302): road gullies along the kerbs,
// manhole covers, slot drains at the external doors, hydrant marker plates and covers, lighting at the two turning
// heads and circulation arrows round the half roundabouts.
// ---------------------------------------------------------------------------
function gullyCell() { // 450 x 300 kerb-side gully grating
  return signCell('gully', 72, 48, (c, w, h) => {
    c.fillStyle = '#26282a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4b4e51'; c.fillRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#101112'; for (let i = 0; i < 7; i++) c.fillRect(8 + i * 8.6, 8, 4.4, h - 16);
  });
}
function manholeCell(kind) { // 600 mm round cover in a square frame, or a 600 x 600 recessed paving cover
  return signCell('mh|' + kind, 80, 80, (c, w, h) => {
    if (kind === 'round') {
      c.fillStyle = '#3a3c3e'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#56595c'; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, 7); c.fill();
      c.strokeStyle = '#2a2c2e'; c.lineWidth = 2;
      for (let r = 9; r < 34; r += 7) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.stroke(); }
      for (let a = 0; a < 8; a++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos((a * Math.PI) / 4) * 34, h / 2 + Math.sin((a * Math.PI) / 4) * 34); c.stroke(); }
    } else { // galvanised tray filled with the same paving, so only the frame shows
      c.fillStyle = '#8d9093'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b9a9a6'; c.fillRect(5, 5, w - 10, h - 10);
      c.strokeStyle = '#9b8c89'; c.lineWidth = 1; for (let y = 12; y < h - 6; y += 9) { c.beginPath(); c.moveTo(6, y); c.lineTo(w - 6, y); c.stroke(); }
      c.fillStyle = '#5e6164'; for (const [x, y] of [[14, 14], [w - 18, 14], [14, h - 18], [w - 18, h - 18]]) c.fillRect(x, y, 4, 4);
    }
  });
}
function slotDrainCell() { // linear drain grating
  return signCell('slotdrain', 160, 16, (c, w, h) => {
    c.fillStyle = '#7a7d80'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#18191a'; for (let x = 4; x < w - 4; x += 6) c.fillRect(x, 4, 3, h - 8);
  });
}
function hydrantCell() { // hydrant marker plate: yellow with a black H, main size above the bar and distance below
  return signCell('hydrant', 64, 80, (c, w, h) => {
    c.fillStyle = '#f2c200'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#111'; c.lineWidth = 2; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#111'; c.fillRect(10, 10, 6, 60); c.fillRect(48, 10, 6, 60); c.fillRect(10, 37, 44, 6);
    c.textAlign = 'center'; c.font = `700 12px ${SANS}`; c.fillText('100', w / 2, 30); c.fillText('2.5', w / 2, 62);
  });
}
function hydrantCoverCell() { // small cast-iron cover ringed in yellow paint
  return signCell('hydrantCover', 48, 40, (c, w, h) => {
    c.fillStyle = '#f2c200'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a3c3e'; c.fillRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#27292b'; for (let y = 10; y < h - 8; y += 5) c.fillRect(9, y, w - 18, 2);
  });
}

function buildDrainageDetail() {
  const LE = LANE_ENDS, S = new Part('Landscape_Drainage', G.site);
  const yA = Y_ROAD + 0.006, yP = Y_PAVE + 0.004;
  const rotAlong = (dx, dz) => Math.atan2(-dz, dx); // flat decal whose width runs along (dx, dz)
  // walk along a polyline and return points every `step` metres with their direction
  const along = (pts, step, start = step / 2) => {
    const out = []; let acc = 0, next = start;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az);
      while (next <= acc + l) { const t = (next - acc) / l; out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, dx: (bx - ax) / l, dz: (bz - az) / l }); next += step; }
      acc += l;
    }
    return out;
  };

  // ---- road gullies: in the channel beside each kerb, about every 15 m ----
  const gully = (x, z, dx, dz) => flatDecal(gullyCell(), x, yA, z, rotAlong(dx, dz), 0.6, 0.4);
  for (const x of [10, 24, 38, 50, 58, 82.5, 90]) gully(x, LE.Z0 + 0.32, 1, 0);         // plaza-side kerb of the lane (clear of bay and zig-zag lines)
  for (const x of [12, 28, 44, 62, 78, 90]) gully(x, LE.Z1 - 0.32, 1, 0);              // verge-side kerb
  for (const p of along(offsetPts(LE.eOuter, -0.32), 14, 6)) gully(p.x, p.z, p.dx, p.dz); // round the outside of each bulb
  for (const p of along(offsetPts(LE.wRound, -0.32), 14, 6)) gully(p.x, p.z, p.dx, p.dz);
  for (const p of along(offsetPts(LE.wBend, -0.32), 8, 4)) gully(p.x, p.z, p.dx, p.dz);
  for (const z of [-9, -21]) { gully(101.12, z, 0, 1); gully(107.68, z + 5, 0, 1); }     // car park road

  // ---- manhole covers: round covers in the asphalt, paving-filled trays in the block paving ----
  for (const [x, z] of [[30, 14.6], [70, 14.4], [104.4, -14.0], [104.4, -25.0], [-9.8, 4.6], [114.2, 9.0]]) flatDecal(manholeCell('round'), x, yA, z, 0, 0.75, 0.75);
  for (const [x, z] of [[20.5, 4.4], [33.0, -5.6], [58.5, 5.6], [80.5, 8.6], [91.0, -2.5], [93.0, -30.0], [52.0, -10.6], [-1.5, -24.0]]) {
    const onPave = PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p));
    flatDecal(manholeCell(onPave ? 'tray' : 'round'), x, onPave ? yP : 0.06 + 0.004, z, 0, 0.7, 0.7);
  }

  // ---- slot drains across the paving outside each ground-level external door ----
  for (const door of SCHOOL.doors) {
    if (!door.ext || door.lift) continue;
    const c = door.center, n = door.nrm, y = door.d.base;
    const inside = roomAt(c.x + n.x * 0.8, c.z + n.z * 0.8, y + 0.2);
    const s = inside ? -1 : 1, fx = n.x * s, fz = n.z * s;
    let t = 0.1; while (t < 2.5 && insideFoot(c.x + fx * t, c.z + fz * t)) t += 0.05;
    const x = c.x + fx * (t + 0.45), z = c.z + fz * (t + 0.45);
    const paved = PAVE_RECTS.some((r) => x > r[0] && x < r[1] && z > r[2] && z < r[3]) || PAVE_POLYS.some((p) => inPoly(x, z, p));
    if (!paved || Math.abs(y - Y_PAVE) > 0.2) continue;
    flatDecal(slotDrainCell(), x, Y_PAVE + 0.005, z, rotAlong(door.u.x, door.u.z), door.w + 0.5, 0.14);
  }

  // ---- hydrants: yellow H plates on short posts, covers in the carriageway ----
  for (const [px, pz, rot, cx, cz, cy] of [[8.6, 9.6, -Math.PI / 2, 8.6, 12.1, yA], [96.0, -14.0, 0, 98.5, -14.0, yA], [-4.9, -31.0, 0, -2.4, -31.0, 0.064], [89.5, 9.9, -Math.PI / 2, 89.5, 12.4, yA]]) {
    const y0 = walkY(px, pz), fx = Math.cos(rot), fz = -Math.sin(rot);
    putX('unitBox', px, y0 + 0.475, pz, rot, '#3a4046', [0.06, 0.95, 0.06]); // unitBox is centred on its origin
    signQuad(hydrantCell(), px + fx * 0.035, y0 + 0.78, pz + fz * 0.035, rot, 0.16, 0.2, 'sign', 0, true);
    flatDecal(hydrantCoverCell(), cx, cy, cz, rot, 0.42, 0.34);
  }

  // ---- lighting columns round the turning heads (the lane already has its own) ----
  for (const [x, z, dir, onPave] of [[-21.1, 6.1, 0.654, true], [-7.65, 0.98, 1.73, true], [113.9, 2.8, 2.06, false], [121.25, 11.7, 2.857, false]]) {
    lampPost(S, x, z, 6, onPave ? Y_PAVE : terrainY(x, z), dir);
  }

  // ---- one-way arrows round each island ----
  const arrow = (x, z, dx, dz) => {
    const L = 1.6, hx = x + dx * L, hz = z + dz * L;
    lineMark(S, 'markings', x - dx * L, z - dz * L, hx, hz, 0.15, yA);
    for (const sg of [1, -1]) { const ca = Math.cos(0.5), sa = Math.sin(0.5) * sg; const bx = -(dx * ca - dz * sa), bz = -(dz * ca + dx * sa); lineMark(S, 'markings', hx, hz, hx + bx * 0.9, hz + bz * 0.9, 0.13, yA); }
  };
  for (const [c, r, a] of [[LE.eHead.c, 9.15, 210], [LE.eHead.c, 9.15, 285], [LE.wHead.c, 9.6, 245], [LE.wHead.c, 9.6, 320]]) {
    const ar = (a * Math.PI) / 180; arrow(c[0] + Math.cos(ar) * r, c[1] + Math.sin(ar) * r, -Math.sin(ar), Math.cos(ar));
  }
  S.build({ cast: true });
}
window.__grounds = { siteY, LANE_ENDS, PAVE_RECTS, PAVE_POLYS, inPoly, TREE_SITE, TREE_CTX };

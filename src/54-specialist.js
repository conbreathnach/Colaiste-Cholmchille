// ---------------------------------------------------------------------------
// Laboratories, workshops, art rooms, home economics, textiles, graphics and music. Every bench, machine, seat and run of units stands
// where the approved floor plans draw it; they follow the Department's standard layouts, which say what the unnamed shapes are.
// Positions are metres in the model (x to the west, z to the north), heights are above the floor of the room.
// ---------------------------------------------------------------------------
const SPECIAL_ROOMS = {};                                  // level and room code -> function that furnishes it (codes repeat between the floors)
const LOOKS = { w: 0, e: Math.PI, n: -Math.PI / 2, s: Math.PI / 2 }; // turn of a piece whose front, or of a person who, looks west (+x), east, north (+z), south
const MACHINE = { wood: '#3f6f5f', metal: '#4d5f73', cast: '#566a6e' };

HOOK.prefabs.push(() => {
  // the same piece with left and right changed over: a turner has the headstock on the left, and half the benches are drawn as mirror images
  const mirrored = (name, from) => {
    const g = PROP.defs[from].geo.clone(), p = g.attributes.position, n = g.attributes.normal, i = g.index;
    for (let k = 0; k < p.count; k++) { p.setZ(k, -p.getZ(k)); n.setZ(k, -n.getZ(k)); }
    for (let k = 0; k < i.count; k += 3) { const t = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, t); }
    PROP.defs[name] = { geo: g, kind: PROP.defs[from].kind };
  };
  mirrored('turnLathe', 'lathe'); mirrored('centreLathe', 'metalLathe');
  const vice = (P, x, y, z, t) => { // engineer's vice on a bench top, its handle towards t (as the turn of a piece)
    const c = Math.cos(t), s = -Math.sin(t), at = (d, h, w = 0) => [x + c * d - s * w, y + h, z + s * d + c * w];
    for (const [d, h, a, b, e] of [[0, 0.015, 0.16, 0.03, 0.16], [0, 0.07, 0.1, 0.1, 0.07], [-0.045, 0.14, 0.05, 0.07, 0.13], [0.075, 0.14, 0.07, 0.07, 0.13]]) P.rbox(...at(d, h), a, b, e, t, PC.blue);
    P.rod(...at(0.11, 0.12), ...at(0.2, 0.12), 0.01, PC.chrome); P.rod(...at(0.19, 0.12, -0.09), ...at(0.19, 0.12, 0.09), 0.007, PC.chrome);
  };
  // ---- benches ----
  prefab('woodBench', 'prop', (P) => { // woodwork bench 680 x 1600 with a vice at two opposite corners
    P.box(-0.34, 0.34, 0.79, 0.85, -0.8, 0.8, PC.beech); P.box(-0.07, 0.07, 0.849, 0.852, -0.78, 0.78, '#a98559'); P.box(-0.24, 0.24, 0.2, 0.225, -0.68, 0.68, PC.ply);
    for (const z of [-0.66, 0.66]) { for (const x of [-0.27, 0.27]) P.box(x - 0.035, x + 0.035, 0, 0.79, z - 0.035, z + 0.035, PC.oak); P.box(-0.235, 0.235, 0.12, 0.2, z - 0.02, z + 0.02, PC.oak); }
    for (const [s, z] of [[1, -0.66], [-1, 0.65]]) { P.box(s * 0.35, s * 0.4, 0.69, 0.85, z - 0.13, z + 0.13, '#b98d57'); P.rod(s * 0.4, 0.76, z, s * 0.5, 0.76, z, 0.012, PC.steel); P.rod(s * 0.49, 0.76, z - 0.11, s * 0.49, 0.76, z + 0.11, 0.008, PC.beech); }
  });
  prefab('metalBench', 'prop', (P) => { // metalwork bench 800 x 3510 on a steel frame, four vices
    P.box(-0.4, 0.4, 0.8, 0.85, -1.755, 1.755, PC.beech); for (const s of [-1, 1]) P.box(s * 0.4, s * 0.406, 0.795, 0.852, -1.755, 1.755, PC.steel);
    for (const z of [-1.6, 0, 1.6]) { for (const x of [-0.33, 0.33]) P.box(x - 0.03, x + 0.03, 0, 0.8, z - 0.03, z + 0.03, MACHINE.metal); P.box(-0.3, 0.3, 0.73, 0.79, z - 0.02, z + 0.02, MACHINE.metal); }
    P.box(-0.3, 0.3, 0.2, 0.22, -1.6, 1.6, PC.steel);
    for (const [s, z] of [[1, -1.62], [1, 1.62], [-1, -0.25], [-1, 0.25]]) vice(P, s * 0.3, 0.85, z, s > 0 ? 0 : Math.PI);
  });
  prefab('techPod', 'prop', (P) => { // three-sided bench for three pupils: a vice at each rounded corner, three low screens with sockets in the middle
    const g = Math.PI / 180, top = [30, 150, 270].flatMap((c) => [-2, -1, 0, 1, 2].map((k) => [Math.cos(c * g) * 0.72 + Math.cos((c + k * 30) * g) * 0.3, Math.sin(c * g) * 0.72 + Math.sin((c + k * 30) * g) * 0.3]));
    P.prism(top, 0.81, 0.85, PC.beech); P.prism(top.filter((q, i) => i % 5 !== 2).map(([x, z]) => [x * 0.86, z * 0.86]), 0.72, 0.81, PC.frame); P.cyl(0, 0, 0.15, 0, 0.72, PC.off, 6);
    for (const c of [30, 150, 270]) {
      const at = (r, a) => [Math.cos((c + a) * g) * r, Math.sin((c + a) * g) * r], [lx, lz] = at(0.74, 0), [vx, vz] = at(0.85, 10); P.box(lx - 0.03, lx + 0.03, 0, 0.72, lz - 0.03, lz + 0.03, PC.frame);
      vice(P, vx, 0.85, vz, Math.atan2(-vz, vx));
      const [ax, az] = at(0.587, 141.2), [bx, bz] = at(0.326, -57.3), t = Math.atan2(-(bz - az), bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2; // the screens turn like the sails of a mill
      P.rbox(mx, 1.02, mz, 0.9, 0.34, 0.02, t, '#5f7f93'); P.rbox(mx, 0.95, mz, 0.3, 0.07, 0.04, t, PC.off);
    }
  });
  prefab('labCorner', 'prop', (P) => { // L-shaped laboratory place for four: side bench, sink unit in the angle, front bench. Origin: outer corner of the angle, the front bench runs along +x
    const T = [0.88, 0.92]; P.box(0, 0.58, ...T, -1.23, 0, PC.epoxy); P.box(0.58, 1.79, ...T, -0.61, 0, PC.epoxy); P.box(0.58, 1.26, ...T, -1.28, -0.61, PC.epoxy);
    P.box(0.62, 1.22, 0, 0.1, -1.22, -0.62, PC.dark); P.box(0.58, 1.24, 0.1, 0.88, -1.26, -0.58, PC.off); for (const x of [0.6, 0.915]) P.box(x, x + 0.3, 0.13, 0.85, -1.268, -1.26, '#d9ddde');
    P.box(0.04, 0.56, 0, 0.88, -1.21, -1.185, PC.off); P.box(1.745, 1.77, 0, 0.88, -0.57, -0.04, PC.off); P.box(0.53, 0.55, 0.3, 0.88, -1.185, -0.03, PC.off); P.box(0.55, 1.745, 0.3, 0.88, -0.56, -0.54, PC.off); P.box(0.03, 0.09, 0, 0.88, -0.09, -0.03, PC.frame);
    P.box(0.6, 0.67, 0.92, 1.1, -1.24, -0.6, '#cfd5d8'); P.box(0.67, 1.24, 0.92, 1.1, -0.67, -0.6, '#cfd5d8');                       // service ducts beside the two benches
    P.box(0.74, 1.16, 0.915, 0.925, -1.18, -0.76, '#30363b'); P.box(0.79, 1.11, 0.924, 0.927, -1.13, -0.81, '#15191c'); P.cyl(1.2, -0.95, 0.018, 0.92, 1.2, PC.chrome, 6); P.rod(1.2, 1.2, -0.95, 1.02, 1.24, -0.95, 0.016, PC.chrome); P.rod(1.02, 1.24, -0.95, 0.98, 1.12, -0.95, 0.014, PC.chrome);
    for (const z of [-1.1, -0.72]) { P.rod(0.6, 1.05, z, 0.54, 1.05, z, 0.012, PC.chrome); P.rod(0.54, 1.05, z, 0.52, 1.01, z, 0.008, PC.chrome); P.box(0.55, 0.57, 1.062, 1.076, z - 0.018, z + 0.018, '#e0a800'); }
    for (const x of [0.82, 1.15]) { P.rod(x, 1.05, -0.6, x, 1.05, -0.54, 0.012, PC.chrome); P.rod(x, 1.05, -0.54, x, 1.01, -0.52, 0.008, PC.chrome); P.box(x - 0.018, x + 0.018, 1.062, 1.076, -0.57, -0.55, '#e0a800'); }
    P.box(0.594, 0.6, 0.98, 1.06, -0.98, -0.84, PC.white); P.box(0.91, 1.05, 0.98, 1.06, -0.6, -0.594, PC.white);
  });
  mirrored('labCornerM', 'labCorner');
  prefab('demoTrolley', 'prop', (P) => { for (const y of [0.18, 0.55, 0.9]) P.box(-0.26, 0.26, y, y + 0.025, -0.47, 0.47, y > 0.8 ? PC.epoxy : PC.off); for (const x of [-0.23, 0.23]) for (const z of [-0.43, 0.43]) { P.rod(x, 0.08, z, x, 0.9, z, 0.016, PC.steel); P.box(x - 0.025, x + 0.025, 0, 0.08, z - 0.015, z + 0.015, PC.rubber); } });
  prefab('drawDesk', 'prop', (P) => { // drawing desk 800 x 610 with a sloping A2 board, its rule and a sheet; the pupil sits on the -x side
    P.box(-0.305, 0.305, 0.69, 0.715, -0.4, 0.4, PC.beech); for (const z of [-0.36, 0.36]) { P.box(-0.28, 0.28, 0.64, 0.69, z - 0.012, z + 0.012, PC.frame); for (const x of [-0.26, 0.26]) P.rod(x, 0.69, z, x, 0, z, 0.018, PC.frame); }
    P.rbox(0.03, 0.765, 0, 0.48, 0.018, 0.65, 0, PC.ply, 0, 0.15); P.rbox(0.05, 0.779, 0, 0.42, 0.003, 0.594, 0, '#fbfaf5', 0, 0.15); P.rbox(-0.08, 0.763, 0, 0.045, 0.01, 0.66, 0, '#9fc6da', 0, 0.15); P.box(0.2, 0.22, 0.715, 0.785, -0.3, 0.3, PC.oak);
  });
  prefab('trapTable', 'prop', (P) => { // trapezoid table 1200 / 600 x 610, the long side at +x
    P.prism([[0.305, -0.6], [0.305, 0.6], [-0.305, 0.3], [-0.305, -0.3]], 0.705, 0.73, PC.white); for (const [x, w] of [[0.26, 0.5], [-0.26, 0.24]]) for (const s of [-1, 1]) P.rod(x, 0.705, s * w, x, 0, s * w, 0.018, PC.frame);
  });
  // ---- fitted units ----
  prefab('pressDoor', 'prop', (P) => { P.box(0, 0.018, 0, 1, -0.5, 0.5, PC.white); P.box(0.018, 0.034, 0.46, 0.58, 0.4, 0.43, '#8f979c'); }); // tall door, its handle at the +z edge (scaled to its size)
  mirrored('pressDoorR', 'pressDoor');
  prefab('sinkOne', 'prop', (P) => { // one bowl with a drainer, 0.9 m, the drainer at -z; set into a worktop at y 0
    P.box(0.07, 0.5, -0.02, 0.006, -0.45, 0.45, '#b8bdbf'); for (let k = 0; k < 4; k++) P.box(0.12, 0.46, 0.006, 0.009, -0.4 + k * 0.09, -0.38 + k * 0.09, '#d3d8da');
    P.box(0.12, 0.46, 0.004, 0.008, 0.03, 0.4, '#6e7477'); P.cyl(0.29, 0.21, 0.025, 0.008, 0.01, '#3c4144', 6);
    P.cyl(0.06, 0.21, 0.018, 0, 0.24, PC.chrome, 6); P.rod(0.06, 0.24, 0.21, 0.25, 0.26, 0.21, 0.014, PC.chrome); P.rod(0.25, 0.26, 0.21, 0.27, 0.19, 0.21, 0.012, PC.chrome);
  });
  prefab('cooker', 'prop', (P) => { // free-standing electric cooker 600 x 600 x 900
    P.box(0, 0.56, 0, 0.08, -0.29, 0.29, PC.dark); P.box(0, 0.6, 0.08, 0.88, -0.3, 0.3, PC.off); P.box(0.02, 0.59, 0.88, 0.9, -0.295, 0.295, PC.black); P.box(0.6, 0.612, 0.2, 0.68, -0.27, 0.27, PC.black);
    P.box(0.62, 0.64, 0.7, 0.715, -0.24, 0.24, PC.chrome); P.box(0.6, 0.61, 0.76, 0.87, -0.29, 0.29, PC.steel); P.box(0.61, 0.625, 0.795, 0.835, -0.24, 0.24, '#d3d8da');
    for (const [x, z, q] of [[0.17, -0.14, 0.09], [0.17, 0.14, 0.07], [0.43, -0.14, 0.07], [0.43, 0.14, 0.09]]) P.cyl(x, z, q, 0.9, 0.903, '#4a4d50', 8);
  });
  const cookSide = (P, acc) => { // one side of a double cooking island 2.81 m long: unit, space for the cooker, unit, sink with drainer; back to back with its twin at x 0, the tables at its +z end
    const h = acc ? 0.8 : 0.9, A = [[-1.405, acc ? -0.805 : -0.805], [-0.195, acc ? 0.4 : 1.405]];
    for (const [a, b] of A) { P.box(0, 0.55, 0, 0.1, a, b, PC.dark); P.box(0, 0.6, 0.1, h - 0.04, a, b, PC.off); }
    for (const [a, b] of acc ? [[-1.405, -0.805], [-0.195, 0.4]] : [[-1.405, -0.805], [-0.195, 0.455], [0.455, 0.93], [0.93, 1.405]]) { P.box(0.6, 0.618, 0.115, h - 0.06, a + 0.006, b - 0.006, UNIT.sage); P.box(0.618, 0.64, h - 0.13, h - 0.11, (a + b) / 2 - 0.09, (a + b) / 2 + 0.09, '#8f979c'); }
    for (const [a, b] of acc ? [[-1.405, 1.405]] : [[-1.405, -0.805], [-0.195, 1.405]]) P.box(0, 0.64, h - 0.04, h, a, b, '#7d6a58');
    if (acc) { P.box(0.1, 0.56, h, h + 0.006, -0.78, -0.22, PC.black); for (const [x, z, q] of [[0.33, -0.64, 0.09], [0.33, -0.36, 0.07]]) P.cyl(x, z, q, h + 0.006, h + 0.009, '#4a4d50', 8); P.box(0.03, 0.6, 0, h - 0.04, 1.375, 1.4, PC.off); }
    P.box(0.07, 0.52, h - 0.02, h + 0.006, 0.47, 1.3, '#b8bdbf'); P.box(0.12, 0.48, h + 0.004, h + 0.008, 0.52, 0.86, '#6e7477'); for (let k = 0; k < 4; k++) P.box(0.12, 0.48, h + 0.006, h + 0.009, 0.93 + k * 0.09, 0.95 + k * 0.09, '#d3d8da');
    P.cyl(0.06, 0.7, 0.018, h, h + 0.24, PC.chrome, 6); P.rod(0.06, h + 0.24, 0.7, 0.25, h + 0.26, 0.7, 0.014, PC.chrome); P.rod(0.25, h + 0.26, 0.7, 0.27, h + 0.18, 0.7, 0.012, PC.chrome);
    P.box(0, 0.025, h - 0.04, 1.22, -1.405, 1.405, '#dfe6e8'); for (const z of [-1.1, 0.13]) P.box(0.025, 0.033, 1.04, 1.12, z - 0.07, z + 0.07, PC.white);
  };
  prefab('cookSide', 'prop', (P) => cookSide(P, false)); mirrored('cookSideM', 'cookSide');
  prefab('cookEasy', 'prop', (P) => cookSide(P, true)); mirrored('cookEasyM', 'cookEasy'); // lower, with room for the knees at the hob and the sink
  prefab('canopy', 'prop', (P) => { // extract hood 1 x 1 m (scaled), the opening at y 0
    P.box(-0.5, 0.5, 0, 0.06, -0.5, 0.5, PC.steel); P.box(-0.46, 0.46, -0.004, 0, -0.46, 0.46, PC.dark); P.loft([[0.06, 0.5], [0.34, 0.17]].map(([y, w]) => [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]]), PC.steel);
  });
  // ---- clay ----
  prefab('kilnCage', 'prop', (P) => { // guard 1.8 m wide and 1.78 deep round the kiln, its back on the wall, gate in the middle of the front
    const f = '#4a5056'; for (const [x, z] of [[0.02, 0.88], [1.76, 0.88], [1.76, 0.48]]) for (const s of [-1, 1]) P.box(x - 0.02, x + 0.02, 0, 2.1, s * z - 0.02, s * z + 0.02, f);
    for (const y of [0.08, 1.06, 2.06]) { P.box(1.745, 1.775, y, y + 0.03, -0.88, 0.88, f); for (const s of [-1, 1]) P.box(0.02, 1.76, y, y + 0.03, s * 0.88 - 0.012, s * 0.88 + 0.012, f); }
    for (let k = 1; k < 14; k++) { P.rod(1.76, 0.1, -0.88 + k * 0.126, 1.76, 2.07, -0.88 + k * 0.126, 0.005, '#7d858b'); for (const s of [-1, 1]) P.rod(k * 0.126, 0.1, s * 0.88, k * 0.126, 2.07, s * 0.88, 0.005, '#7d858b'); }
    P.box(1.775, 1.81, 0.98, 1.1, 0.4, 0.46, PC.yellow);
  });
  prefab('kilnBody', 'prop', (P) => { // front-loading electric kiln 740 x 1030 on its stand, controller at the side
    for (const z of [-0.3, 0.3]) P.box(0.1, 0.95, 0, 0.4, z - 0.03, z + 0.03, PC.dark); P.box(0.04, 0.97, 0.4, 1.5, -0.37, 0.37, '#a9aeb1'); P.box(0.97, 1.03, 0.45, 1.45, -0.35, 0.35, '#8f979b');
    P.cylX(1.0, 0, 0.03, 1.03, 1.05, PC.dark, 6); P.box(1.03, 1.07, 0.85, 1.05, 0.27, 0.31, PC.dark); P.box(0.5, 0.85, 0.95, 1.25, 0.37, 0.43, PC.dark); P.box(0.56, 0.79, 1.13, 1.21, 0.43, 0.435, '#8ec5e8');
  });
  // ---- machines (the operator stands on the +x side) ----
  prefab('morticer', 'prop', (P) => { // square chisel morticer: table with a clamp, head on a column, long feed lever
    P.slab(-0.3, 0.3, 0, 0.06, -0.24, 0.24, 0.05, PC.dark); P.box(-0.28, -0.08, 0.06, 1.55, -0.11, 0.11, MACHINE.wood); P.box(-0.08, 0.24, 0.72, 0.8, -0.3, 0.3, MACHINE.cast); P.box(-0.06, 0, 0.8, 0.94, -0.3, 0.3, MACHINE.wood);
    P.slab(-0.1, 0.18, 1.2, 1.5, -0.12, 0.12, 0.05, MACHINE.wood); P.box(0.055, 0.085, 0.98, 1.2, -0.015, 0.015, PC.chrome); P.rod(0, 1.42, 0.14, 0.4, 1.72, 0.14, 0.013, PC.chrome); P.sph(0.41, 1.73, 0.14, 0.028, PC.black, 1, 1, 1, 6, 4);
    P.torus(0.29, 0.7, 0, 0.08, 0.011, PC.black, 10, 0, Math.PI / 2); P.rod(0.2, 0.7, 0, 0.3, 0.7, 0, 0.012, PC.chrome); P.box(0.18, 0.195, 1.34, 1.4, -0.08, -0.03, PC.green); P.box(0.18, 0.2, 1.34, 1.4, 0.02, 0.07, PC.red);
  });
  prefab('planer', 'prop', (P) => { // planer thicknesser: the wood travels along z over two tables, a bridge guard over the cutters
    P.slab(-0.3, 0.3, 0, 0.76, -0.36, 0.36, 0.04, MACHINE.wood); for (const s of [-1, 1]) P.box(-0.27, 0.27, 0.8, 0.85, s * 0.05, s * 0.66, MACHINE.cast); P.box(-0.2, 0.2, 0.76, 0.8, -0.3, 0.3, PC.dark);
    P.box(-0.3, 0.32, 0.88, 0.91, -0.07, 0.07, PC.red); P.box(0.27, 0.33, 0.62, 0.9, -0.05, 0.05, PC.steel); P.box(-0.3, -0.27, 0.85, 1.0, -0.5, 0.5, PC.steel); P.box(-0.52, -0.3, 0.25, 0.6, -0.16, 0.16, PC.dark);
    P.torus(0.34, 0.45, 0.2, 0.09, 0.012, PC.black, 10, 0, Math.PI / 2); P.rod(0.3, 0.45, 0.2, 0.35, 0.45, 0.2, 0.014, PC.chrome); P.box(0.3, 0.315, 0.55, 0.61, -0.26, -0.21, PC.green); P.box(0.3, 0.32, 0.55, 0.61, -0.17, -0.12, PC.red);
  });
  prefab('crossSaw', 'prop', (P) => { // mitre saw on a long stand with rollers either side
    P.box(-0.24, 0.24, 0.8, 0.85, -0.65, 0.65, PC.ply); for (const z of [-0.6, 0.6]) { P.box(-0.2, 0.2, 0, 0.05, z - 0.03, z + 0.03, PC.frame); P.box(-0.03, 0.03, 0.05, 0.8, z - 0.03, z + 0.03, PC.frame); }
    P.box(-0.16, 0.18, 0.85, 0.9, -0.24, 0.24, MACHINE.cast); P.box(-0.1, -0.07, 0.9, 0.99, -0.4, 0.4, PC.steel); P.cylZ(-0.02, 1.09, 0.155, -0.004, 0.004, PC.chrome, 12); P.cylZ(-0.05, 1.13, 0.15, -0.03, 0.03, MACHINE.wood, 10);
    P.cylZ(-0.05, 1.15, 0.065, 0.03, 0.2, PC.dark, 8); P.rod(0.06, 1.22, 0, 0.26, 1.26, 0, 0.016, PC.black); P.rod(-0.16, 0.9, 0, -0.1, 1.13, 0, 0.03, PC.dark);
  });
  prefab('grinder', 'prop', (P) => { // double-ended grinder on a pedestal, eye shields and rests at both wheels
    P.slab(-0.2, 0.2, 0, 0.05, -0.18, 0.18, 0.04, PC.dark); P.box(-0.13, 0.13, 0.05, 0.86, -0.12, 0.12, MACHINE.metal); P.cylZ(0, 0.98, 0.12, -0.18, 0.18, MACHINE.metal, 10); P.box(0.13, 0.145, 0.68, 0.76, -0.07, -0.02, PC.green); P.box(0.13, 0.15, 0.68, 0.76, 0.02, 0.07, PC.red);
    for (const s of [-1, 1]) { P.cylZ(0, 0.98, 0.13, s > 0 ? 0.22 : -0.27, s > 0 ? 0.27 : -0.22, '#b9b4a6', 12); P.box(-0.15, -0.02, 0.86, 1.13, s * 0.2, s * 0.29, MACHINE.metal); P.rbox(0.13, 1.14, s * 0.245, 0.006, 0.15, 0.17, 0, '#cfe3e8', 0, -0.5); P.box(0.135, 0.2, 0.93, 0.945, s * 0.19, s * 0.3, PC.steel); }
  });
  prefab('mill', 'prop', (P) => { // turret milling machine: knee and long table, head with the motor on top
    P.slab(-0.45, 0.42, 0, 0.12, -0.28, 0.28, 0.05, MACHINE.metal); P.box(-0.45, -0.1, 0.12, 1.6, -0.2, 0.2, MACHINE.metal); P.box(-0.1, 0.28, 0.5, 0.78, -0.15, 0.15, MACHINE.metal); P.box(-0.06, 0.28, 0.78, 0.85, -0.2, 0.2, MACHINE.cast);
    P.box(-0.02, 0.24, 0.85, 0.93, -0.5, 0.5, PC.steel); P.box(-0.42, 0.18, 1.6, 1.8, -0.12, 0.12, MACHINE.metal); P.slab(0.06, 0.3, 1.32, 1.85, -0.12, 0.12, 0.05, MACHINE.metal); P.cyl(0.18, 0, 0.04, 1.14, 1.32, PC.chrome, 8); P.cyl(0.18, 0, 0.09, 1.85, 2.08, PC.dark, 8); P.box(0.1, 0.2, 0.93, 1.0, -0.1, 0.08, PC.dark);
    for (const z of [-0.55, 0.55]) { P.torus(0.11, 0.89, z, 0.07, 0.01, PC.black, 10, 0); P.rod(0.11, 0.89, z * 0.9, 0.11, 0.89, z, 0.012, PC.chrome); } P.torus(0.33, 0.65, 0, 0.09, 0.011, PC.black, 10, 0, Math.PI / 2); P.rod(0.28, 0.65, 0, 0.34, 0.65, 0, 0.012, PC.chrome);
    P.box(-0.1, -0.09, 1.3, 1.36, 0.08, 0.12, PC.green); P.box(-0.1, -0.08, 1.3, 1.36, 0.14, 0.18, PC.red);
  });
  prefab('folder', 'prop', (P) => { // box and pan folder for sheet metal, 1.27 m
    for (const s of [-1, 1]) { P.box(-0.3, 0.2, 0, 0.06, s * 0.55, s * 0.635, PC.dark); P.box(-0.2, 0.12, 0.06, 0.92, s * 0.56, s * 0.62, MACHINE.metal); P.rod(0.2, 0.86, s * 0.42, 0.36, 0.62, s * 0.42, 0.014, PC.chrome); P.rod(-0.1, 1.05, s * 0.59, -0.34, 1.32, s * 0.59, 0.014, PC.chrome); P.sph(-0.35, 1.33, s * 0.59, 0.05, PC.dark, 1, 1, 1, 6, 4); }
    P.box(-0.22, 0.1, 0.84, 0.93, -0.56, 0.56, PC.steel); for (let k = 0; k < 6; k++) P.box(-0.04, 0.1, 0.94, 1.03, -0.53 + k * 0.178, -0.36 + k * 0.178, k % 2 ? MACHINE.cast : MACHINE.metal); P.box(-0.1, 0, 1.03, 1.1, -0.56, 0.56, MACHINE.metal); P.rbox(0.15, 0.85, 0, 0.05, 0.16, 1.1, 0, MACHINE.metal, 0, 0.12);
  });
  prefab('hacksaw', 'prop', (P) => { // horizontal metal-cutting bandsaw, 1 m along z, the bow raised over its vice
    P.box(-0.2, 0.2, 0, 0.55, -0.45, 0.45, MACHINE.metal); P.box(-0.24, 0.24, 0.55, 0.6, -0.5, 0.5, PC.steel); P.rbox(-0.02, 0.9, -0.02, 0.1, 0.2, 1.0, 0, MACHINE.metal, -0.28); P.rbox(-0.02, 0.77, -0.05, 0.012, 0.03, 0.62, 0, PC.chrome, -0.28);
    for (const z of [-0.1, 0.08]) P.box(-0.16, 0.16, 0.6, 0.7, z - 0.02, z + 0.02, PC.dark); P.cylX(0.65, 0, 0.022, -0.2, 0.34, PC.steel, 6); P.box(0.2, 0.215, 0.42, 0.48, -0.4, -0.35, PC.green); P.box(0.2, 0.22, 0.42, 0.48, -0.31, -0.26, PC.red);
  });
  prefab('laserCutter', 'prop', (P) => { // enclosed laser cutter or router, 1.05 wide, on castors, with a sloping window
    for (const x of [-0.24, 0.24]) for (const z of [-0.45, 0.45]) P.box(x - 0.03, x + 0.03, 0, 0.1, z - 0.03, z + 0.03, PC.dark); P.box(-0.31, 0.31, 0.1, 0.84, -0.52, 0.52, PC.white); P.prism([[-0.31, 0.84], [0.31, 0.84], [0.05, 1.08], [-0.31, 1.08]], -0.52, 0.52, '#5b646b', 'z');
    P.rbox(0.186, 0.967, 0, 0.006, 0.26, 0.76, 0, '#22303a', 0, 0.825); P.box(0.31, 0.316, 0.68, 0.78, 0.2, 0.46, PC.dark); P.box(0.31, 0.33, 0.7, 0.76, -0.45, -0.39, PC.red);
  });
  // ---- small machines for a worktop (y 0 is the top) ----
  prefab('benchDrill', 'prop', (P) => { P.box(-0.16, 0.16, 0, 0.03, -0.1, 0.1, PC.dark); P.cyl(-0.09, 0, 0.025, 0.03, 0.6, PC.steel, 6); P.box(-0.06, 0.12, 0.17, 0.19, -0.09, 0.09, MACHINE.cast); P.slab(-0.15, 0.14, 0.42, 0.6, -0.08, 0.08, 0.04, MACHINE.wood); P.cyl(0.06, 0, 0.018, 0.32, 0.42, PC.chrome, 6); P.rod(0.02, 0.48, -0.09, 0.14, 0.56, -0.14, 0.007, PC.chrome); P.box(0.14, 0.15, 0.5, 0.55, 0.0, 0.05, PC.red); });
  prefab('scrollSaw', 'prop', (P) => { P.box(-0.33, 0.33, 0, 0.05, -0.12, 0.12, PC.dark); P.box(-0.33, -0.2, 0.05, 0.36, -0.05, 0.05, MACHINE.wood); P.box(-0.3, 0.26, 0.33, 0.39, -0.03, 0.03, MACHINE.wood); P.cyl(0.18, 0, 0.13, 0.15, 0.165, MACHINE.cast, 8); P.box(0.16, 0.2, 0.05, 0.15, -0.02, 0.02, PC.dark); P.box(0.178, 0.182, 0.16, 0.33, -0.003, 0.003, PC.chrome); });
  prefab('printer3d', 'prop', (P) => { // open 3D printer with a half-finished print
    P.box(-0.24, 0.24, 0, 0.09, -0.24, 0.24, PC.dark); for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) P.box(x - 0.015, x + 0.015, 0.09, 0.5, z - 0.015, z + 0.015, PC.dark); P.box(-0.24, 0.24, 0.5, 0.53, -0.24, 0.24, PC.dark); P.box(-0.16, 0.16, 0.12, 0.13, -0.16, 0.16, PC.steel);
    P.box(-0.012, 0.012, 0.3, 0.32, -0.21, 0.21, PC.chrome); P.box(-0.03, 0.04, 0.24, 0.33, -0.03, 0.05, PC.red); P.cyl(0, 0.01, 0.05, 0.13, 0.24, PC.orange, 6, 0.03); P.cylX(0.62, 0, 0.09, -0.08, -0.02, PC.orange, 10); P.box(0.24, 0.245, 0.03, 0.07, -0.06, 0.06, '#8ec5e8');
  });
  prefab('vacFormer', 'prop', (P) => { P.box(-0.2, 0.2, 0, 0.2, -0.22, 0.22, PC.white); P.box(-0.17, 0.17, 0.2, 0.21, -0.19, 0.19, PC.dark); P.box(-0.2, 0.18, 0.4, 0.46, -0.22, 0.22, PC.steel); for (const z of [-0.2, 0.2]) P.rod(-0.18, 0.2, z, -0.18, 0.4, z, 0.012, PC.chrome); P.rod(0.18, 0.43, -0.12, 0.18, 0.43, 0.12, 0.014, PC.black); P.box(0.2, 0.205, 0.06, 0.14, -0.15, 0.0, PC.dark); });
  prefab('stripHeater', 'prop', (P) => { P.box(-0.17, 0.17, 0, 0.09, -0.35, 0.35, PC.off); P.box(-0.012, 0.012, 0.088, 0.093, -0.31, 0.31, '#ff7a2a'); for (const x of [-0.09, 0.09]) P.box(x - 0.05, x + 0.05, 0.09, 0.1, -0.33, 0.33, PC.steel); P.box(0.17, 0.18, 0.03, 0.06, 0.22, 0.28, PC.red); });
  prefab('digiPiano', 'prop', (P) => { // digital piano 1.3 m wide on its own frame, the player on the +x side
    const c = '#241b19'; P.box(-0.21, -0.18, 0.25, 0.7, -0.6, 0.6, c); for (const s of [-1, 1]) { P.box(-0.22, 0.2, 0, 0.7, s * 0.61, s * 0.65, c); P.box(0.02, 0.22, 0.8, 0.83, s * 0.6, s * 0.65, c); } P.box(-0.22, 0.22, 0.68, 0.8, -0.65, 0.65, c); P.box(-0.22, 0.02, 0.8, 0.84, -0.65, 0.65, c); P.box(0.04, 0.205, 0.8, 0.812, -0.6, 0.6, PC.off);
    for (let k = 0; k < 26; k++) if (![2, 6].includes(k % 7)) P.box(0.04, 0.14, 0.812, 0.822, -0.575 + k * 0.0445, -0.557 + k * 0.0445, PC.black); P.rbox(-0.12, 0.95, 0, 0.01, 0.22, 0.5, 0, c, 0, 0.2); P.box(-0.16, -0.06, 0, 0.06, -0.2, 0.2, c);
  });
  for (const n of ['woodBench', 'metalBench', 'techPod', 'labCorner', 'labCornerM', 'demoTrolley', 'drawDesk', 'trapTable', 'cooker', 'cookSide', 'cookSideM', 'cookEasy', 'cookEasyM', 'kilnCage', 'morticer', 'planer', 'crossSaw', 'grinder', 'mill', 'folder', 'hacksaw', 'laserCutter',
    'turnLathe', 'centreLathe', 'lathe', 'metalLathe', 'pillarDrill', 'bandsaw', 'sander', 'hearth', 'dustUnit', 'wheel', 'digiPiano', 'artSink', 'easel']) SOLID.add(n);
});

// ---- helpers ----
// the floor every door of a room needs: its width and 1.2 m into the room
function doorFloor(r) {
  const [x0, x1, z0, z1] = r.rect, out = [];
  for (const q of SCHOOL.doors) if (q.L === r.level && q.d.rooms && q.d.rooms.includes(r.code)) {
    const { x, z } = q.center, h = (q.d.w || 1) / 2 + 0.1;
    out.push([[Math.abs(x - x0), [x0, x0 + 1.2, z - h, z + h]], [Math.abs(x - x1), [x1 - 1.2, x1, z - h, z + h]], [Math.abs(z - z0), [x - h, x + h, z0, z0 + 1.2]], [Math.abs(z - z1), [x - h, x + h, z1 - 1.2, z1]]].sort((a, b) => a[0] - b[0])[0][1]);
  }
  return out;
}
// chairs and stools stand as drawn, give or take a centimetre and a few degrees, as in a room in use; whoever sits there sits exactly as drawn. wob: -1 to 1, always the same for one place
const wob = (x, z, k = 0) => { const s = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const setStool = (x, y, z, rot, room, col) => { put('stool', x + wob(x, z, 1) * 0.015, y, z + wob(x, z, 2) * 0.015, rot + wob(x, z, 3) * 0.14, col); SEATS.push({ x, y, z, h: rot, room, stool: true }); };
const setChair = (x, y, z, rot, col, sit, room) => { put('chair', x + wob(x, z, 1) * 0.012, y, z + wob(x, z, 2) * 0.012, rot + wob(x, z, 3) * 0.08, col); if (sit) SEATS.push({ x, y, z, h: rot, room }); };
const lookAt2 = (x, z, tx, tz) => Math.atan2(-(tz - z), tx - x); // turn of somebody at (x, z) who looks at (tx, tz)
// yellow line on the floor round the place where one works at a machine: a rectangle without its sides along the walls, or the corners of a longer way round
function floorLine(r, pts) {
  for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k], e = 0.05; fb((a + c) / 2, r.y + 0.004, (b + d) / 2, Math.abs(c - a) + e, 0.008, Math.abs(d - b) + e, 0, '#f2c200'); }
}
function zone(r, x0, x1, z0, z1) {
  const [a0, a1, b0, b1] = r.rect;
  if (z0 > b0 + 0.3) floorLine(r, [[x0, z0], [x1, z0]]); if (z1 < b1 - 0.3) floorLine(r, [[x0, z1], [x1, z1]]);
  if (x0 > a0 + 0.3) floorLine(r, [[x0, z0], [x0, z1]]); if (x1 < a1 - 0.3) floorLine(r, [[x1, z0], [x1, z1]]);
}
// extract duct under the ceiling between two points, hung on rods, and a drop from it to a height above the floor
function trunk(r, [xa, za], [xb, zb], dia = 1) {
  const c = ceilOf(r); put('duct', (xa + xb) / 2, c - 0.35, (za + zb) / 2, lookAt2(xa, za, xb, zb), null, [Math.hypot(xb - xa, zb - za), dia, dia]); ductHangers([xa, za], [xb, zb], c);
}
function ductDown(r, x, z, y0, k = 1) { put('ductDrop', x, r.y + y0, z, 0, null, [k, ceilOf(r) - 0.35 - r.y - y0, k]); }
// extract hood sx by sz, its opening at height y0, with a duct up to the ceiling
function hood(r, x, z, sx, sz, y0, dia = 0.2) { const c = ceilOf(r), t = r.y + y0 + 0.34; put('canopy', x, r.y + y0, z, 0, null, [sx, 1, sz]); fc(x, (t + c) / 2, z, dia / 2, c - t, '#b8bfc4'); }
// small thing on a wall at the drawn place, or at the nearest one that is clear of doors, windows (below `top`) and of occ; returns where
function wallFit(r, s, near, name, y, o = {}) {
  const { w = 0.18, d = 0.12, top = y + 0.15, occ = [], tint = null, scale = 1 } = o, a = fitAlong(r, s, w, d, occ, near, top, 0);
  if (a !== null) atWall(r, s, a, name, r.y + y, tint, scale); return a;
}
function sinkRun(r, s, a0, a1, o = {}) { // base unit with one bowl and a drainer in its top
  const { h = 0.84 } = o; baseRun(r, s, a0, a1, { d: 0.54, h, up: false, ...o }); atWall(r, s, (a0 + a1) / 2, 'sinkOne', r.y + h, null, [1, 1, Math.min(1.05, (a1 - a0 - 0.03) / 0.9)]);
}
// the teaching wall as drawn: fitted storage d deep from a0 to a1, the panel and whiteboards on its front, the clock on the wall above
function teachStore(r, s, a0, a1, board, d, cell, front = UNIT.front) {
  const S = side(r, s), y = r.y, H = 2.15, [fx, fz] = facing(S.rot), [bx, bz] = S.at(board, d);
  runBox(r, s, a0 + 0.02, a1 - 0.02, 0, d - 0.07, 0, 0.1, UNIT.dark); runBox(r, s, a0, a1, 0, d - 0.018, 0.1, H, UNIT.white);
  const W = [-1.51, 1.51].map((k) => board + k).filter((a) => a - 0.62 > a0 - 0.03 && a + 0.62 < a1 + 0.03);
  const m0 = Math.max(a0, Math.min(board - 0.9, ...W.map((a) => a - 0.62))), m1 = Math.min(a1, Math.max(board + 0.9, ...W.map((a) => a + 0.62)));
  const doors = (p, q, y0, y1, w0) => { if (q - p < 0.22) return; const n = Math.max(1, Math.round((q - p) / w0)), w = (q - p) / n; for (let k = 0; k < n; k++) atWall(r, s, p + (k + 0.5) * w, k % 2 ? 'pressDoorR' : 'pressDoor', y + y0, front, [1, y1 - y0, w - 0.01], d - 0.018); };
  doors(a0, m0, 0.115, H - 0.015, 0.55); doors(m1, a1, 0.115, H - 0.015, 0.55); doors(m0, m1, 0.115, 0.84, 0.62);
  put('ifpd', bx, y + 0.95, bz, S.rot); signQuad(cell, bx + fx * 0.093, y + 1.45, bz + fz * 0.093, S.rot, 1.66, 0.94, 'lit');
  for (const a of W) atWall(r, s, a, 'wboard', y + 0.9, null, 1, d);
  atWall(r, s, board, 'clock', y + 2.62);
  const [tx, tz] = S.at(board + 1.3, d + 0.55); STANDS.push({ x: tx, y, z: tz, h: S.rot, room: r.code });
  return wallBox(r, s, (a0 + a1) / 2, a1 - a0, d); // the floor it takes
}
function teacherDesk(r, x, z, rot, sx, sz, cx, cz) { // desk with its computer, the teacher on the side away from rot
  put('tdesk', x, r.y, z, rot, null, [sx, 1, sz]); pcAt(...P2(lp(x, z, rot, 0.12 * sx, -0.02), r.y + 0.75), rot); put('swivel', cx, r.y, cz, rot, '#2b3a4a');
}
function handBasin(r, s, near, occ = []) { // washbasin with soap and towels
  const a = fitAlong(r, s, 0.5, 0.45, occ, near, 1.6, 0); if (a === null) return null;
  atWall(r, s, a, 'basinUA', r.y); atWall(r, s, a + 0.12, 'towelDisp', r.y + 1.15); return a;
}
function doorSafety(r, s, near, occ, must = 'suile') { // extinguishers on the floor, the first aid box above them where the wall is free, and what has to be worn in here
  const e = fitAlong(r, s, 0.49, 0.34, occ, near, 1.3, 0); if (e !== null) atWall(r, s, e, 'extinguishers', r.y, null, 1, 0.02);
  const f = wallFit(r, s, e === null ? near : e, 'firstAidBox', 1.3, { w: 0.4, d: 0.14, top: 2.25, occ }); if (e !== null) occ.push(wallBox(r, s, e, 0.52, 0.34)); if (f !== null) { wallSign(r, s, f, r.y + 1.86, safeCell('garchabhair'), 0.2, 0.264); occ.push(wallBox(r, s, f, 0.42, 0.14)); }
  if (must) safety(r, s, near, occ, [must]);
}
const board2 = (r, occ, s, near) => { // electrical distribution board
  const a = fitAlong(r, s, 0.5, 0.14, occ, near, 2.0, 0); if (a === null) return; runBox(r, s, a - 0.24, a + 0.24, 0, 0.12, 1.3, 1.95, '#d5d9da'); runBox(r, s, a - 0.21, a + 0.21, 0.12, 0.128, 1.33, 1.92, '#e4e7e7');
  wallSign(r, s, a, r.y + 1.68, safeCell('leictreachas'), 0.2, 0.264, 'sign', 0.13); occ.push(wallBox(r, s, a, 0.5, 0.14));
};
const stockRack = (r, arms, x0, x1) => { // steel stock on cantilever arms along the east wall; arms: their places along z
  const y = r.y; for (const z of arms) { fb(x0 + 0.03, y + 0.95, z, 0.06, 1.9, 0.06, 0, PC.frame); for (const h of [0.35, 0.8, 1.25, 1.7]) fb((x0 + x1) / 2, y + h - 0.02, z, x1 - x0, 0.04, 0.04, 0, PC.frame); }
  const a = Math.min(...arms) - 0.18, b = Math.max(...arms) + 0.18; [0.35, 0.8, 1.25, 1.7].forEach((h, i) => { for (let k = 0; k < 4; k++) { const t = [0.05, 0.03, 0.04, 0.025][(k + i) % 4]; fb(x0 + 0.14 + k * 0.11, y + h + t / 2, (a + b) / 2 + (k % 2) * 0.06, t, t, b - a - 0.12 * ((k + i) % 3), 0, ['#8d959b', '#b9bfc3', '#6d757a', '#b7863c'][(k * 3 + i) % 4]); } });
};
function pcBench(r, s, a0, a1, d, places, off) { // worktop with a computer and a chair at each place
  runBox(r, s, a0, a1, 0, d, 0.7, 0.73, PC.beech); runBox(r, s, a0, a1, 0.03, 0.05, 0.3, 0.7, PC.off); const n = Math.max(2, Math.round((a1 - a0) / 1.4) + 1);
  for (let k = 0; k < n; k++) { const a = a0 + 0.02 + (k * (a1 - a0 - 0.04)) / (n - 1); runBox(r, s, a - 0.015, a + 0.015, 0.02, d - 0.03, 0, 0.7, PC.off); }
  const S = side(r, s); for (const a of places) { pcAt(...P2(S.at(a, 0.2), r.y + 0.73), S.rot + Math.PI, a * 10 % 3 < 1.5 ? 'desktop' : 'cad'); setChair(...P2(S.at(a, d + off), r.y), S.rot + Math.PI, '#3a8f9a', true, r.code); }
}

// ---- engineering block -----------------------------------------------------------------------------------------------
SPECIAL_ROOMS['GR.019'] = (r) => { // construction studies: twelve benches for 24, machines along the walls
  const y = r.y, occ = doorFloor(r);
  occ.push(teachStore(r, 'x1', -13.73, -5.22, -9.05, 0.42, topicCell('balla')), [6.9, 7.65, -19.7, -16.3]);
  teacherDesk(r, 6.82, -13.41, LOOKS.s, 0.9, 0.55, 6.83, -12.67);
  for (const x of [2.65, 4.52]) for (const z of [-16.43, -13.96, -11.42, -8.9, -6.36, -3.81]) { put('woodBench', x, y, z); setStool(x - 0.58, y, z - 0.19, LOOKS.w, r.code, '#4a5560'); setStool(x + 0.59, y, z + 0.11, LOOKS.e, r.code, '#4a5560'); }
  for (const z of [-19.12, -18.0, -16.88]) atWall(r, 'x1', z, 'shelving', y, null, [1.62, 1.1, 1.08]); // deep racks for timber and projects
  atWall(r, 'x0', -11.1, 'lowCupboard', y, null, [1.02, 0.92, 1.18]); sinkRun(r, 'x0', -10.4, -9.47); baseRun(r, 'x0', -9.47, -8.83, { d: 0.4, h: 0.84, up: false }); sinkRun(r, 'x0', -8.83, -7.92);
  put('bandsaw', 1.26, y, -18.92); zone(r, 0.05, 2.99, -19.7, -17.6); put('sander', 3.6, y, -19.14); zone(r, 2.73, 4.49, -19.7, -17.75);
  put('pillarDrill', 0.45, y, -4.98); zone(r, 0.05, 1.79, -5.95, -4.03); put('turnLathe', 0.36, y, -2.96, 0, null, [1, 1, 0.77]); zone(r, 0.05, 1.45, -4.25, -1.27);
  put('turnLathe', 1.62, y, -0.4, LOOKS.s, null, [1, 1, 0.79]); zone(r, 0.31, 3.37, -1.5, -0.1); put('pillarDrill', 4.03, y, -0.46, LOOKS.s); zone(r, 3.11, 4.97, -1.9, -0.1); put('morticer', 6.29, y, -0.5, LOOKS.s); zone(r, 5.39, 6.95, -1.78, -0.1);
  trunk(r, [0.95, -19.5], [3.6, -19.5], 0.7); ductDown(r, 0.95, -19.5, 0.4); ductDown(r, 3.6, -19.5, 0.95);
  stops(r, occ, [['z0', 0.4], ['z0', 4.35], ['x0', -7.65], ['x0', -2], ['z1', 0.75], ['z1', 3.63], ['z1', 5.35]]);
  const b = handBasin(r, 'x1', -4.95, occ); if (b !== null) occ.push(wallBox(r, 'x1', b, 0.5, 0.45)); board2(r, occ, 'x1', -0.6); doorSafety(r, 'x1', -4.3, occ);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['GR.017'] = (r) => { // engineering: six long benches for 24, machines along the outside walls, hot metal area at the preparation room
  const y = r.y, occ = doorFloor(r), free = (b) => !occ.some((o) => boxHit(o, b));
  occ.push(teachStore(r, 'x1', -42.15, -33.73, -37.93, 0.38, topicCell('cruach')));
  teacherDesk(r, 6.85, -34.02, LOOKS.n, 0.88, 0.55, 6.78, -34.75);
  for (const x of [3.07, 5.07]) for (const z of [-42.59, -38.15, -33.72]) { put('metalBench', x, y, z); for (const k of [-1.35, -0.6, 0.62, 1.36]) setStool(x - 0.65, y, z + k, LOOKS.w, r.code, '#4a5560'); }
  put('centreLathe', 0.6, y, -46.0, 0, null, [1.2, 1, 0.77]); zone(r, 0.05, 2.1, -47.45, -44.58);
  for (const [x, a, b] of [[3.77, 2.25, 4.88], [6.38, 5.13, 7.65]]) if (free([x - 0.77, x + 0.77, -47.24, -46.5])) { put('centreLathe', x, y, -46.88, LOOKS.n, null, [1.2, 1, 0.77]); zone(r, a, b, -47.45, -45.45); } // the first one waits until the model's outside door is gone
  put('folder', 0.62, y, -43.89); put('grinder', 0.5, y, -42.33); zone(r, 0.05, 1.82, -43.13, -41.5); put('hacksaw', 0.72, y, -40.84, LOOKS.s);
  put('mill', 0.62, y, -38.45); zone(r, 0.05, 2.05, -40.25, -37.13); put('sander', 0.5, y, -36.43, 0, null, [0.85, 1, 0.85]); zone(r, 0.05, 1.85, -37.39, -35.73);
  for (const z of [-34.82, -33.23]) put('pillarDrill', 0.48, y, z); zone(r, 0.05, 1.93, -35.73, -34.15); zone(r, 0.05, 1.93, -34.15, -32.3);
  stockRack(r, free([0.05, 0.67, -30.4, -28.2]) ? [-30.23, -29.77, -29.31, -28.87, -28.4] : [-32.1, -31.7, -31.3], 0.1, 0.67); // drawn where the outside door now is: then between the windows beside it
  sinkRun(r, 'z1', 1.07, 2.0); occ.push(wallBox(r, 'z1', 1.53, 0.98, 0.6)); // hot metal area: sink, cupboards back to back, brazing hearth, forge under its hood
  for (const [x, z, t, d, w] of [[3.0, -29.655, LOOKS.e, 1.06, 1.23], [3.0, -28.47, LOOKS.e, 1.06, 1.11], [3.02, -29.31, 0, 0.87, 1.1], [3.02, -28.33, 0, 0.87, 0.83]]) put('lowCupboard', x, y, z, t, null, [d, 1, w]);
  put('hearth', 4.35, y, -29.33, LOOKS.s, null, [1.15, 1, 0.64]); atWall(r, 'x1', -30.22, 'hearth', y, '#ffffff', [0.62, 1, 0.9], 0.31); zone(r, 5.83, 7.65, -31.35, -29.09); put('lowCupboard', 5.02, y, -30.0, 0, null, [0.9, 1, 1.12]);
  runBox(r, 'x1', -29.03, -27.92, 0, 0.55, 0.1, 0.8, MACHINE.metal); runBox(r, 'x1', -29.03, -27.92, 0, 0.57, 0.8, 0.86, '#b9a790'); fb(7.4, y + 0.875, -28.2, 0.3, 0.03, 0.3, 0, PC.black);
  stops(r, occ, [['x0', -46.9], ['z0', 6.38], ['x0', -38.4], ['x0', -34.0], ['x1', -31.6]]);
  const b = handBasin(r, 'x1', -42.5, occ); if (b !== null) { occ.push(wallBox(r, 'x1', b, 0.5, 0.45)); gasOff(r, occ, 'x1', b, 1.75, 1.9); } board2(r, occ, 'x1', -45.92); doorSafety(r, 'x1', -44.3, occ);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['GR.018'] = (r) => { // wood machining and preparation between the two workshops
  const y = r.y, occ = [...doorFloor(r), [6.9, 7.65, -27.6, -20]], X = 2.467, D = occ.some((o) => boxHit(o, [0.18, 1.02, -27.5, -26.5])) ? 1.05 : 0.6; // the dust collector is drawn in the corner; moved in a little where the outside door is, 2 m of its way stay free
  for (const z of [-26.32, -23.72, -21.12]) atWall(r, 'x1', z, 'timberRack', y, null, [1.42, 1, z < -23 ? 1.05 : 0.92]);
  put('planer', 3.28, y, -23.34, LOOKS.s, null, [1.15, 1, 0.85]); floorLine(r, [[2.02, -25.62], [5.29, -25.62], [5.29, -24.62], [6.05, -24.62], [6.05, -22.95], [5.29, -22.95], [5.29, -21.97], [2.02, -21.97], [2.02, -22.95], [0.62, -22.95], [0.62, -24.62], [2.02, -24.62], [2.02, -25.62]]); put('bandsaw', 2.8, y, -27.02); zone(r, 1.53, 4.48, -27.6, -25.69); put('crossSaw', 3.13, y, -20.5, LOOKS.s); floorLine(r, [[1.98, -20.05], [1.98, -21.75], [4.22, -21.75], [4.22, -21.12], [6.05, -21.12], [6.05, -20.05]]);
  put('grinder', 0.5, y, -21.9); zone(r, 0.05, 1.8, -22.71, -21.35); atWall(r, 'x0', -23.8, 'cupboard', y, null, [0.95, 1, 0.78]); 
  put('duct', X, ceilOf(r) - 0.35, -23.725, Math.PI / 2, null, [8.75, 1, 1]); ductHangers([X, -27.3], [X, -20.3], ceilOf(r)); put('dustUnit', D, y, -27.1); trunk(r, [D, -26.02], [X, -26.02]); put('duct', D, ceilOf(r) - 0.35, -26.53, Math.PI / 2, null, [1.15, 1, 1]); // the trunk runs through both walls
  ductDown(r, X, -27.25, 0.4); ductDown(r, X, -23.6, 0.45); ductDown(r, X, -20.4, 0.95, 0.8);
  stops(r, occ, [['x0', -22.6], ['z0', 1.0], ['z1', 1.2]]); board2(r, occ, 'z1', 0.5); doorSafety(r, 'z1', 1.15, occ);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['GR.015'] = (r) => { // technology: eight three-sided benches for 24, worktops with small machines along two walls
  const y = r.y, occ = doorFloor(r), h = 0.84;
  occ.push(teachStore(r, 'z1', 21.38, 29.75, 25.57, 0.41, topicCell('ciorcad')), [14.5, 18.05, -42.5, -41.4]);
  teacherDesk(r, 29.48, -42.24, LOOKS.w, 0.93, 0.54, 28.6, -42.3);
  for (const [x, z] of [[17.91, -44.64], [20.06, -46.79], [21.63, -44.64], [23.64, -46.74], [25.49, -44.64], [27.21, -46.69], [29.26, -44.64], [31.13, -46.67]]) {
    put('techPod', x, y, z); for (const [u, v] of [[-0.88, -0.46], [0.86, -0.46], [0, 1.07]]) setStool(x + u, y, z + v, lookAt2(u, v, 0, 0), r.code, '#4a5560');
  }
  put('turnLathe', 16.25, y, -48.8, LOOKS.n, null, [1, 1, 0.79]); zone(r, 14.77, 17.58, -49.2, -47.69); put('sander', 18.2, y, -48.6, LOOKS.n); zone(r, 17.33, 19.09, -49.2, -47.13); put('laserCutter', 19.7, y, -48.6, LOOKS.n);
  baseRun(r, 'z0', 20.38, 21.77, { d: 0.63, h, up: false }); baseRun(r, 'z0', 21.79, 33.95, { d: 0.77, h, up: false, gaps: [[25.4, 26.6]] }); baseRun(r, 'x1', -48.43, -41.42, { d: 0.9, h, up: false, gaps: [[-46.0, -44.9]] });
  for (const [n, x, s] of [['benchDrill', 20.77, 1], ['vacFormer', 21.45, 0.9], ['vacFormer', 22.49, 1], ['benchDrill', 23.11, 1.1], ['benchDrill', 28.24, 1], ['stripHeater', 28.99, 1], ['benchDrill', 29.92, 1], ['stripHeater', 30.72, 1], ['stripHeater', 31.68, 1.05], ['vacFormer', 32.75, 1]]) put(n, x, y + h, -48.78, LOOKS.n, null, s);
  for (const z of [-48.05, -47.38, -46.75]) put('scrollSaw', 33.5, y + h, z, LOOKS.e); put('printer3d', 33.5, y + h, -46.2, LOOKS.e); for (const z of [-43.92, -42.3]) put('benchDrill', 33.6, y + h, z, LOOKS.e, null, 1.1); zone(r, 32.22, 33.95, -44.85, -42.98); zone(r, 32.22, 33.95, -42.98, -41.6);
  put('bandsaw', 15.05, y, -46.5); zone(r, 14.5, 16.61, -47.47, -45.0); put('ductDrop', 14.75, y + 0.4, -47.0, 0, null, [1, ceilOf(r) - y - 0.4, 1]); put('mill', 15.0, y, -42.0, LOOKS.s, null, [0.85, 0.92, 0.6]); put('laserCutter', 15.95, y, -41.8, LOOKS.s, '#dfe6ea', [1.1, 1, 0.8]); put('folder', 17.25, y, -41.8, LOOKS.s, null, [1, 1, 1.15]);
  stops(r, occ, [['z0', 14.75], ['z0', 18.95], ['x1', -44.0], ['x0', -46.4], ['z1', 16.4]]);
  const b = handBasin(r, 'z1', 21.0, occ); if (b !== null) occ.push(wallBox(r, 'z1', b, 0.5, 0.45)); board2(r, occ, 'z1', 32.8); doorSafety(r, 'z1', 20.2, occ);
  dressSpecial(r, occ);
};

// ---- graphics and music ------------------------------------------------------------------------------------------------
SPECIAL_ROOMS['GR.008'] = (r) => { // technical graphics: 24 drawing desks in three rows, the wings turned towards the board
  const y = r.y, S = side(r, 'z1'), R = mulberry32(8), col = '#2f63a8', occ = doorFloor(r), bags = [];
  const place = (x, z, rot, back) => { put('drawDesk', x, y, z, rot); const [cx, cz] = lp(x, z, rot, -back, 0); setChair(cx, y, cz, rot, col, true, r.code); if (R() < 0.6) bags.push([...lp(cx, cz, rot, 0, 0.36 * (R() < 0.5 ? -1 : 1)), rot + (R() - 0.5), Math.floor(R() * 4), cx, cz]); };
  for (const z of [-46.25, -44.44, -42.62]) for (const x of [59.89, 60.69, 61.5, 62.3]) place(x, z, LOOKS.n, 0.53);
  for (const [cx, zs, ux, uz] of [[57.6, [-46.28, -44.47, -42.64], 0.909, -0.417], [64.6, [-46.27, -44.45, -42.63], 0.907, 0.42]]) for (const z of zs) for (const k of [-0.403, 0.403]) place(cx + ux * k, z + uz * k, Math.atan2(-ux, -uz), 0.56);
  bags.forEach(([x, z, t, c, cx, cz], i) => { if (!bags.slice(0, i).some((q) => Math.hypot(q[0] - x, q[1] - z) < 0.4) && !SEATS.some((q) => q.room === r.code && Math.hypot(q.x - cx, q.z - cz) > 0.1 && Math.hypot(q.x - x, q.z - z) < 0.46)) put('bag', x, y, z, t, ['#1f2f4d', '#2b2b2b', '#7a2531', '#24486b'][c]); }); // beside the chairs, clear of one another
  const [bx, bz] = S.at(61.1); put('ifpd', bx, y + 0.95, bz, S.rot); signQuad(topicCell('teilgean'), bx, y + 1.45, bz - 0.093, S.rot, 1.66, 0.94, 'lit'); atWall(r, 'z1', 61.1, 'clock', y + 2.45);
  for (const a of [59.59, 62.61, 63.85]) atWall(r, 'z1', a, 'wboard', y + 0.9);
  STANDS.push({ x: 62.5, y, z: -40.45, h: S.rot, room: r.code });
  put('ldeskA', 65.72, y, -41.08, LOOKS.s); wood(66.44, -40.0, 0.62, 0.5); pcAt(66.25, y + 0.74, -41.05, LOOKS.s); put('swivel', 64.95, y, -40.2, LOOKS.s, '#2b3a4a');
  function wood(x, z, sx, sz) { fb(x, y + 0.726, z, sx, 0.028, sz, 0, PC.oak); fb(x, y + 0.356, z + sz / 2 - 0.02, sx, 0.712, 0.025, 0, PC.oak); } // the return reaches the wall
  atWall(r, 'x0', -42.28, 'cupboard', y, null, [1.2, 1, 1.2]); baseRun(r, 'x0', -41.58, -39.8, { d: 0.53, h: 0.78, up: false, top: PC.beech }); for (const [z, k] of [[-41.12, 1], [-40.25, 0.85]]) put('printer', 55.58, y + 0.78, z, 0, null, [0.95, k, k]);
  doorSafety(r, 'z1', 58.2, occ, null);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['GR.005'] = (r) => { // music: trapezoid tables in a horseshoe, two rows before them and two beside them, 30 chairs
  const y = r.y, occ = doorFloor(r), sit = (x, z, rot) => setChair(x, y, z, rot, '#b2423b', true, r.code);
  occ.push(teachStore(r, 'z0', 48.56, 53.91, 51.06, 0.38, topicCell('scala')), [58.4, 58.9, -36.85, -29.2]); put('swivel', 48.87, y, -35.92, LOOKS.n, '#2b3a4a'); put('digiPiano', 48.43, y, -35.17, 1.09); put('drumkit', 49.1, y, -33.5, -0.535); put('table', 51.53, y, -34.31, 0, PC.beech, [1.21, 1, 0.59]);
  for (const x of [50.15, 50.79, 51.44, 52.08, 52.75, 53.41]) sit(x, -32.78, LOOKS.s); for (const x of [51.02, 51.68, 52.33, 52.98, 53.63, 54.29]) sit(x, -31.8, LOOKS.s);
  for (const [x, z] of [[55.58, -34.45], [55.19, -33.93], [54.79, -33.42], [54.39, -32.89], [56.17, -33.7], [55.79, -33.19], [55.4, -32.63], [55.02, -32.11]]) sit(x, z, Math.atan2(0.61, -0.79));
  for (const x of [51.22, 52.11, 53.0, 53.92, 54.82]) sit(x, -30.24, LOOKS.s); for (const [x, z, rot] of [[49.48, -31.57, 0.64], [50.04, -30.82, 0.64], [56.08, -30.82, 2.5], [56.62, -31.53, 2.5], [57.15, -32.22, 2.5]]) sit(x, z, rot);
  const trap = (x, z, nx, nz) => put('trapTable', x, y, z, lookAt2(0, 0, nx, nz), PC.beech); // (nx, nz): where its long side looks
  [51.22, 52.11, 53.01, 53.91, 54.81].forEach((x, i) => trap(x, -30.84, 0, i % 2 ? -1 : 1)); trap(50.5, -31.21, -0.805, 0.593); trap(49.96, -31.93, 0.805, -0.593); trap(55.56, -31.21, 0.803, 0.596); trap(56.1, -31.93, -0.803, -0.596); trap(56.64, -32.65, 0.803, 0.596);
  for (const z of [-36.38, -35.48, -34.58]) atWall(r, 'x1', z, 'cupboard', y, null, [0.86, 1, 0.88]); for (const z of [-32.91, -31.85, -30.79, -29.74]) atWall(r, 'x1', z, 'shelving', y, null, [1.26, 1, 1.03]);
  doorSafety(r, 'z0', 56.4, occ, null);
  dressSpecial(r, occ);
};

// ---- science -------------------------------------------------------------------------------------------------------------
// L-shaped places in two rows of three, the third of each row the other way round. x: outer edge of the angle, z: front edge of the row
function furnishLabRoom(r, T) {
  const y = r.y, occ = doorFloor(r), seat = '#2e4a62';
  occ.push(teachStore(r, 'z0', T.store[0], T.store[1], T.board, 0.42, topicCell(T.lesson === 9 ? 'ph' : 'fotai')), wallBox(r, 'x0', -35.1, 3.5, 0.6), wallBox(r, 'x1', -33.0, 7.7, 0.65)); gasOff(r, occ, 'z0', T.gas, 1.5, 1.7); if (T.ext) waterOff(r, [], 'x1', T.aid - 0.58, 1.5); else waterOff(r, occ, 'z0', T.gas - 0.25, 1.5);
  teacherDesk(r, T.desk, -35.99, LOOKS.w, 0.8, 0.55, T.desk - 0.72, -35.95); put('demoTrolley', T.trolley, y, -35.72, LOOKS.s);
  for (const [z, xs] of T.rows) xs.forEach((x, i) => {
    const m = i === 2 ? -1 : 1; put(m > 0 ? 'labCorner' : 'labCornerM', x, y, z, m > 0 ? 0 : Math.PI);
    for (const dz of [-0.94, -0.34]) setStool(x - m * 0.27, y, z + dz, m > 0 ? LOOKS.w : LOOKS.e, r.code, seat); for (const dx of [0.89, 1.48]) setStool(x + m * dx, y, z + 0.255, LOOKS.s, r.code, seat);
  });
  T.tall.forEach((z, i) => atWall(r, 'x0', z, i === 1 ? 'glassCab' : 'cupboard', y, null, [i === 1 ? 1.3 : 1.12, 1, T.tallW])); atWall(r, 'z1', T.press, 'cupboard', y, null, [0.8, 1, 0.82]);
  const lab = { h: 0.92, top: PC.epoxy, front: '#d9ddde' }; for (const [a0, a1] of T.tops) baseRun(r, 'x1', a0, a1, { d: 0.63, ...lab }); wallRun(r, 'x1', ...T.tops[0], { d: 0.33 }); sinkRun(r, 'x1', ...T.sink, lab);
  for (const [x, w] of T.rads) atWall(r, 'z1', x, 'radiator', y, null, [1, 1, w]);
  const m = (T.sink[0] + T.sink[1]) / 2; atWall(r, 'x1', m, 'eyewash', y + 1.35); wallSign(r, 'x1', m, y + 1.98, safeCell('folcadh'), 0.2, 0.264);
  const p = T.tops[1]; wallSign(r, 'x1', Math.max(p[0] + 0.62, (p[0] + p[1]) / 2), y + 1.72, elementsCell(), 1.1, 0.68);
  if (T.ext) { atWall(r, 'z0', T.ext, 'extinguishers', y, null, 1, 0.02); atWall(r, 'z0', T.ext, 'fireBlanket', y + 1.35); occ.push(wallBox(r, 'z0', T.ext, 0.5, 0.34)); atWall(r, 'x1', T.aid, 'firstAidBox', y + 1.3); wallSign(r, 'x1', T.aid, y + 1.86, safeCell('garchabhair'), 0.2, 0.264); safety(r, 'z0', T.door, occ, ['suile']); } // little free wall beside the door: one above the other, first aid over the worktop
  else { const q = wallFit(r, 'z0', T.door, 'fireBlanket', 1.35, { w: 0.4, d: 0.16, top: 1.9, occ }); if (q !== null) occ.push(wallBox(r, 'z0', q, 0.42, 0.16)); doorSafety(r, 'z0', T.door, occ); }
  dressSpecial(r, occ, T);
}
SPECIAL_ROOMS['FR.127'] = (r) => furnishLabRoom(r, { store: [45.88, 51.24], board: 48.6, gas: 45.55, desk: 47.09, trolley: 48.59, lesson: 8, door: 52.2, tall: [-36.27, -35.12, -33.97], tallW: 1.14, press: 43.87,
  rows: [[-32.84, [45.33, 47.82, 52.82]], [-30.39, [45.35, 47.86, 52.82]]], tops: [[-36.85, -34.45], [-33.44, -31.16]], sink: [-34.44, -33.45], rads: [[49.15, 2.4], [52.75, 2.4]] });
SPECIAL_ROOMS['FR.128'] = (r) => furnishLabRoom(r, { store: [57.78, 63.19], board: 60.49, gas: 57.45, desk: 59.0, trolley: 60.49, lesson: 9, door: 65.2, ext: 65.43, aid: -32.7, tall: [-36.27, -35.13, -33.99], tallW: 1.14, press: 55.66,
  rows: [[-32.8, [57.06, 59.56, 64.62]], [-30.35, [57.1, 59.6, 64.62]]], tops: [[-36.85, -34.42], [-33.42, -29.22]], sink: [-34.41, -33.43], rads: [[60.8, 2.4], [64.5, 2.4]] });

// ---- art and clay ----------------------------------------------------------------------------------------------------------
const ART_TOP = '#f1ece0', artTable = (r, x, z, sx, sz) => put('table', x, r.y, z, 0, ART_TOP, [sx, 1.2, sz]);
SPECIAL_ROOMS['FR.111'] = (r) => {
  const y = r.y, occ = doorFloor(r), st = '#e0a526';
  occ.push(teachStore(r, 'x1', -41.47, -34.85, -38.18, 0.42, topicCell('roth')), [3.1, 7.65, -32.5, -31.85]); teacherDesk(r, 6.84, -41.2, LOOKS.s, 0.74, 0.52, 6.78, -40.5);
  for (const [x, zs] of [[2.75, [-42.97, -42.2, -40.27, -39.5, -37.53, -36.77, -34.81, -34.06]], [4.36, [-42.2, -40.27, -39.5, -37.53, -36.77, -34.81, -34.06]]]) for (const z of zs) artTable(r, x, z, 1.6, 0.76);
  for (const [z, rot] of [[-43.6, 'n'], [-41.59, 's'], [-40.88, 'n'], [-38.88, 's'], [-38.15, 'n'], [-36.15, 's'], [-35.42, 'n'], [-33.43, 's']]) for (const x of z < -43 ? [2.31, 3.15] : [2.31, 3.15, 3.93, 4.75]) setStool(x, y, z, LOOKS[rot], r.code, st);
  baseRun(r, 'x0', -44.3, -35.85, { d: 0.65, h: 0.84, up: false, top: '#e6e3dc', gaps: [[-42.0, -40.8]] }); for (const z of [-37.6, -36.45]) atWall(r, 'x0', z, 'sinkOne', y + 0.84, null, [1.1, 1, 0.92]);
  atWall(r, 'x0', -34.2, 'radiator', y, null, [1, 1, 2.0]); for (const x of [0.84, 2.33]) atWall(r, 'z1', x, 'planChest', y, null, [1.2, 1, 1.13]); pcBench(r, 'z1', 3.17, 7.52, 0.57, [3.7, 4.4, 5.09, 5.79, 6.48, 7.17], 0.24);
  doorSafety(r, 'x1', -41.2, occ, null);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['FR.111k'] = (r) => { // kiln in its guard under an extract hood, three wheels, clay table
  const y = r.y;
  put('kilnCage', 2.285, y, -47.45, LOOKS.n); put('kilnBody', 2.25, y, -47.45, LOOKS.n); hood(r, 2.25, -47.0, 1.36, 0.8, 1.95); for (const x of [4.4, 5.45, 6.5]) put('wheel', x, y, -46.85, LOOKS.s); fb(3.78, y + 0.005, -46.15, 0.22, 0.01, 0.22, 0, '#7d858b');
  artTable(r, 4.91, -44.85, 2.02, 1.04); setStool(3.65, y, -44.85, LOOKS.w, r.code, '#7b5ea7'); setStool(6.17, y, -44.87, LOOKS.e, r.code, '#7b5ea7'); for (const z of [-46.92, -45.9, -44.95]) atWall(r, 'x1', z, 'shelving', y, null, [1.13, 1, 0.94]); atWall(r, 'x0', -46.97, 'artSink', y, null, [0.85, 1, 0.74]);
  dressSpecial(r, []);
};
SPECIAL_ROOMS['FR.102'] = (r) => {
  const y = r.y, occ = doorFloor(r), st = '#3a8f9a';
  occ.push(teachStore(r, 'z1', 54.25, 60.87, 57.54, 0.44, topicCell('solas')), [51.25, 51.85, -44.4, -39.75]); teacherDesk(r, 60.56, -40.64, LOOKS.w, 0.8, 0.55, 59.75, -40.71);
  for (const x of [53.44, 54.2, 56.14, 56.9, 58.83, 59.6, 61.53, 62.29]) for (const z of x > 62 ? [-44.8] : [-44.8, -43.17]) artTable(r, x, z, 0.76, 1.62);
  for (const [x, rot] of [[52.82, 'w'], [54.8, 'e'], [55.53, 'w'], [57.51, 'e'], [58.23, 'w'], [60.2, 'e'], [60.91, 'w'], [62.91, 'e']]) for (const z of x > 62.5 ? [-45.23, -44.39] : [-45.23, -44.39, -43.61, -42.77]) setStool(x, y, z, LOOKS[rot], r.code, st);
  baseRun(r, 'z0', 55.25, 63.63, { d: 0.66, h: 0.84, up: false, top: '#e6e3dc', gaps: [[59.6, 60.8]] }); for (const x of [55.88, 57.0]) atWall(r, 'z0', x, 'sinkOne', y + 0.84, null, [1.1, 1, 0.92]);
  atWall(r, 'z0', 53.55, 'radiator', y, null, [1, 1, 2.0]); for (const z of [-46.72, -45.2]) atWall(r, 'x0', z, 'planChest', y, null, [1.14, 1, 1.15]); pcBench(r, 'x0', -44.37, -39.95, 0.58, [-43.81, -43.11, -42.4, -41.7, -41.0, -40.32], 0.24);
  doorSafety(r, 'z1', 54.2, occ, null);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['FR.102k'] = (r) => {
  const y = r.y;
  put('kilnCage', 66.75, y, -45.24, LOOKS.e, null, [1, 1, 1.01]); put('kilnBody', 66.72, y, -45.28, LOOKS.e); hood(r, 66.3, -45.28, 0.8, 1.36, 1.95); for (const z of [-43.11, -42.03, -41.0]) put('wheel', 66.15, y, z); fb(65.45, y + 0.005, -43.73, 0.22, 0.01, 0.22, 0, '#7d858b');
  artTable(r, 64.18, -42.6, 1.02, 2.02); setStool(64.17, y, -43.9, LOOKS.n, r.code, '#7b5ea7'); setStool(64.18, y, -41.33, LOOKS.s, r.code, '#7b5ea7'); for (const x of [64.26, 65.25, 66.24]) atWall(r, 'z1', x, 'shelving', y, null, [1.3, 1, 0.95]); atWall(r, 'z0', 66.3, 'artSink', y, null, [0.85, 1, 0.74]);
  dressSpecial(r, []);
};

// ---- home economics and textiles ---------------------------------------------------------------------------------------------
SPECIAL_ROOMS['FR.112'] = (r) => { // four double cooking islands, each with a table for six at its end; units along both end walls
  const y = r.y, occ = doorFloor(r), col = '#3a8f9a', worktop = { h: 0.9, front: UNIT.sage, top: '#7d6a58' };
  occ.push(teachStore(r, 'x1', -27.52, -20.89, -24.18, 0.42, topicCell('bia')), [7.0, 7.65, -18.2, -15.95], [6.4, 7.65, -31.5, -30.85]); teacherDesk(r, 6.82, -21.15, LOOKS.n, 0.8, 0.55, 6.8, -21.93); gasOff(r, occ, 'x1', -27.62, 1.5, 1.7);
  [[-28.47, -28.48, [-29.31, -27.67]], [-25.39, -25.41, [-26.25, -24.55]], [-22.29, -22.3, [-23.13, -21.47]], [-19.09, -19.1, [-19.93, -18.28]]].forEach(([z, t, c], i) => {
    put('cookSide', 1.775, y, z, LOOKS.s); put(i === 3 ? 'cookEasyM' : 'cookSideM', 1.775, y, z, LOOKS.n); put('cooker', 1.275, y, z - 0.03, LOOKS.s); if (i < 3) put('cooker', 1.275, y, z + 0.03, LOOKS.n); hood(r, 1.275, z, 0.66, 1.24, 1.95);
    for (const k of [-0.297, 0.297]) put('table', 3.785, y, t + k, 0, '#e9e4d8', [1.21, 1, 0.593]); put('table', 4.69, y, t, 0, '#e9e4d8', [0.6, 1, 1.186]);
    for (const x of [3.5, 4.07, 4.69]) { setChair(x, y, c[0], LOOKS.n, col, true, r.code); setChair(x, y, c[1], LOOKS.s, col, true, r.code); }
  });
  baseRun(r, 'z0', 0.1, 6.29, { ...worktop, gaps: [[2.26, 2.87], [5.07, 5.68]] }); baseRun(r, 'z1', 0.25, 7.09, { ...worktop, gaps: [[2.25, 2.87], [4.49, 5.11]] }); baseRun(r, 'x1', -18.18, -15.95, worktop);
  for (const [s, a] of [['z0', 2.565], ['z0', 5.375], ['z1', 2.56], ['z1', 4.8]]) { atWall(r, s, a, 'cooker', y + 0.003, null, 1, 0.008); const [hx, hz] = side(r, s).at(a, 0.26); hood(r, hx, hz, 0.6, 0.5, 1.6, 0.16); }
  for (const [s, a] of [['z0', 1.21], ['z0', 3.99], ['z1', 1.22], ['z1', 3.55], ['x1', -17.64]]) atWall(r, s, a, 'sinkOne', y + 0.9, null, [1.1, 1, 0.93]);
  for (const [s, a, b] of [['z0', 0.1, 2.2], ['z0', 2.93, 5.01], ['z0', 5.75, 6.29], ['z1', 0.25, 2.19], ['z1', 2.93, 4.43]]) wallRun(r, s, a, b, { front: UNIT.sage }); atWall(r, 'z0', 6.72, 'fridge', y); atWall(r, 'z0', 7.34, 'fridge', y);
  for (const z of [-30.05, -23.78, -17.57]) atWall(r, 'x0', z, 'radiator', y, null, [1, 1, 1.15]); board2(r, occ, 'z1', 6.4); doorSafety(r, 'x1', -20.5, occ, null);
  dressSpecial(r, occ);
};
SPECIAL_ROOMS['FR.109'] = (r) => { // textiles: machines along both side walls, three groups of tables for cutting and hand work
  const y = r.y, occ = doorFloor(r), col = '#c0392b', sit = (x, z, rot) => setChair(x, y, z, rot, col, true, r.code), white = '#e9e4d8';
  occ.push(teachStore(r, 'z1', 16.51, 20.49, 19.3, 0.32, topicCell('leine')), [20.4, 22.1, -41.95, -41.35], [25.4, 26.1, -49.1, -41.35], [14.55, 15.25, -49.1, -41.35]); sinkRun(r, 'z1', 20.5, 22.09, { d: 0.59 }); teacherDesk(r, 16.8, -42.1, LOOKS.e, 0.8, 0.54, 17.55, -42.07);
  for (const [s, d, m, c, rot] of [['x0', 0.66, 14.98, 15.59, LOOKS.e], ['x1', 0.68, 25.63, 25.05, LOOKS.w]]) {
    runBox(r, s, -49.08, -41.37, 0, d, 0.7, 0.73, PC.beech); runBox(r, s, -49.08, -41.37, 0.02, 0.04, 0.35, 0.7, PC.off); for (const z of [-49.06, -47.53, -45.99, -44.45, -42.9, -41.39]) runBox(r, s, z - 0.015, z + 0.015, 0.01, d - 0.02, 0, z < -49 || z > -41.5 ? 0.7 : 1.15, '#c9d2cf');
    for (const z of [-48.02, -46.52, -44.96, -43.42, -41.88]) { put('sewing', m, y + 0.73, z, rot, null, 1.05); sit(c, z - 0.12, rot); }
  }
  for (const x of [17.73, 20.33, 22.92]) {
    put('table', x, y, -47.56, 0, white, [1.21, 1, 0.59]); for (const k of [-0.302, 0.302]) put('table', x + k, y, -46.65, 0, white, [0.6, 1, 1.22]); put('table', x, y, -44.52, 0, white, [1.21, 1, 0.62]);
    for (const k of [-0.3, 0.3]) { sit(x + k, -48.08, LOOKS.n); sit(x + k, -45.07, LOOKS.n); } for (const z of [-46.95, -46.36]) { sit(x - 0.85, z, LOOKS.w); sit(x + 0.85, z, LOOKS.e); }
  }
  for (const x of [16.52, 24.06]) atWall(r, 'z0', x, 'radiator', y, null, [1, 1, 2.05]); doorSafety(r, 'z1', 24.9, occ, null);
  dressSpecial(r, occ);
};

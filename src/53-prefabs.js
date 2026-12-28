// ---------------------------------------------------------------------------
// Prefab library. Every prefab faces its local +x ("front"); y = 0 is the floor. Wall-mounted items have
// their back on the wall plane at x = 0 and stick out towards +x. White (#ffffff) parts take the tint
// given when the prefab is placed (e.g. chair shells, locker doors), other parts keep their own colours.
// Sizes follow the Department of Education room data sheets and furniture specifications where they exist.
// ---------------------------------------------------------------------------
const PC = {
  frame: '#3a3f44', steel: '#8d959b', chrome: '#c8ced2', white: '#ffffff', off: '#eeeeea', beech: '#d6b88c', oak: '#b88a5a',
  ply: '#e3cba3', black: '#1b1d1f', screen: '#11161c', rubber: '#26292c', red: '#c62828', green: '#1e7d4a', cream: '#f2efe6',
  blue: '#2f5f9a', grey: '#a4aaae', dark: '#2b2f33', yellow: '#e5b52a', orange: '#e0702e', epoxy: '#22272b', ceramic: '#f7f7f4',
};
function definePrefabs() {
  // ---- generic shapes used by the older box/cylinder furniture code ----
  prefab('unitBox', 'prop', (P) => P.box(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, PC.white));
  prefab('unitCyl', 'prop', (P) => P.cyl(0, 0, 0.5, -0.5, 0.5, PC.white, 10));
  prefab('pipeRun', 'prop', (P) => P.cylX(0, 0, 0.5, -0.5, 0.5, PC.white, 8)); // horizontal pipe along local x (scale [length, dia, dia])
  prefab('unitGlow', 'glow', (P) => P.box(-0.5, 0.5, -0.5, 0.5, -0.5, 0.5, PC.white));
  prefab('unitMirror', 'mirror', (P) => P.box(0, 0.01, -0.5, 0.5, -0.5, 0.5, PC.white));

  // ---- seating ----
  prefab('chair', 'prop', (P) => { // polypropylene shell on a steel frame (DoE size 6, seat 460 mm): waterfall front, curved back
    P.loft([[-0.19, 0.466, 0.444, 0.2], [-0.11, 0.454, 0.432, 0.21], [0.15, 0.461, 0.438, 0.208], [0.2, 0.44, 0.424, 0.196]]
      .map(([x, t, b, w]) => [[x, b, -w], [x, t, -w], [x, t, w], [x, b, w]]), PC.white);
    P.loft([[-0.205, 0.55, 0.835, 0.014], [-0.15, 0.522, 0.871, 0], [0.15, 0.522, 0.871, 0], [0.205, 0.55, 0.835, 0.014]].map(([z, y0, y1, f]) => {
      const x = (y) => -0.215 - (y - 0.69) * 0.12 + f;
      return [[x(y0) - 0.011, y0, z], [x(y1) - 0.011, y1, z], [x(y1) + 0.011, y1, z], [x(y0) + 0.011, y0, z]];
    }), PC.white);
    for (const [x, z] of [[0.17, 0.18], [0.17, -0.18], [-0.17, 0.18], [-0.17, -0.18]]) { P.rod(x, 0.44, z, x * 1.1, 0, z * 1.08, 0.012, PC.frame); }
    for (const z of [-0.17, 0.17]) { P.rod(-0.17, 0.43, z, -0.21, 0.6, z, 0.011, PC.frame); P.rod(-0.17, 0.425, z, 0.17, 0.425, z, 0.01, PC.frame); }
  });
  prefab('stool', 'prop', (P) => { // lab / art stool, 650 mm: moulded round seat, splayed tube legs, foot ring
    P.lathe(0, 0, [[0, 0.622], [0.165, 0.622], [0.18, 0.642], [0.168, 0.66], [0, 0.66]], PC.white, 8);
    for (const [x, z] of [[0.11, 0.11], [0.11, -0.11], [-0.11, 0.11], [-0.11, -0.11]]) { P.rod(x, 0.625, z, x * 1.52, 0, z * 1.52, 0.013, PC.frame); }
    const k = 0.11 * 1.33;
    P.pipe([[k, 0.24, k], [k, 0.24, -k], [-k, 0.24, -k], [-k, 0.24, k], [k, 0.24, k]], 0.01, PC.steel);
  });
  prefab('swivel', 'prop', (P) => { // task chair: five-star base on castors, gas lift, shaped seat and back, arms
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      P.rod(0, 0.105, 0, c * 0.29, 0.068, s * 0.29, 0.02, PC.black);
      P.box(c * 0.295 - 0.027, c * 0.295 + 0.027, 0, 0.05, s * 0.295 - 0.016, s * 0.295 + 0.016, PC.rubber);
    }
    P.loft([[0.082, 0.036], [0.2, 0.023]].map(([y, r]) => [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]]), PC.black); P.rod(0, 0.2, 0, 0, 0.43, 0, 0.028, PC.chrome);
    P.box(-0.12, 0.1, 0.42, 0.45, -0.11, 0.11, PC.black);
    P.loft([[-0.225, 0.512, 0.45, 0.225], [-0.14, 0.5, 0.444, 0.245], [0.18, 0.512, 0.45, 0.24], [0.23, 0.48, 0.452, 0.21]]
      .map(([x, t, b, w]) => [[x, b, -w], [x, t, -w], [x, t, w], [x, b, w]]), PC.white);
    P.loft([[0.57, 0.19, 0.04], [0.67, 0.225, 0.008], [0.95, 0.22, 0.006], [1.05, 0.17, 0.014]].map(([y, w, f]) => {
      const x = -0.245 - (y - 0.8) * 0.1 - f;
      return [[x - 0.022, y, -w], [x + 0.026, y, -w], [x + 0.026, y, w], [x - 0.022, y, w]];
    }), PC.white);
    P.rod(-0.2, 0.44, 0, -0.265, 0.66, 0, 0.03, PC.black);
    for (const z of [-0.262, 0.262]) { P.box(-0.12, 0.14, 0.645, 0.672, z - 0.03, z + 0.03, PC.black); P.rod(-0.02, 0.46, z * 0.9, 0.01, 0.65, z, 0.014, PC.black); }
  });
  prefab('beam3', 'prop', (P) => { // waiting area beam seating: three curved shells, each on a saddle of the beam
    P.box(-0.05, 0.05, 0.36, 0.4, -0.95, 0.95, PC.steel);
    for (const z of [-0.63, 0, 0.63]) { P.sheet([[0.25, 0.43], [0.21, 0.452], [-0.1, 0.434], [-0.19, 0.475], [-0.225, 0.6], [-0.262, 0.87]], [0.25, 0.265, 0.27, 0.27, 0.265, 0.23], 0.022, PC.white, z); P.box(-0.07, 0.07, 0.395, 0.432, z - 0.1, z + 0.1, PC.steel); }
    for (const z of [-0.85, 0.85]) { P.box(-0.25, 0.25, 0, 0.04, z - 0.04, z + 0.04, PC.steel); P.box(-0.03, 0.03, 0.04, 0.36, z - 0.03, z + 0.03, PC.steel); }
  });
  prefab('sofa', 'prop', (P) => { // two-seat, fabric: rounded arms, back and cushions
    P.slab(-0.42, 0.42, 0.1, 0.42, -0.72, 0.72, 0.03, PC.white);
    P.slab(-0.45, -0.22, 0.1, 0.82, -0.72, 0.72, 0.09, PC.white, 'z', 2);
    for (const s of [-1, 1]) P.slab(-0.45, 0.43, 0.1, 0.62, s * 0.7, s * 0.85, 0.06, PC.white, 'x', 2);
    for (const s of [-1, 1]) { P.slab(-0.24, 0.435, 0.4, 0.53, s * 0.005, s * 0.695, 0.045, PC.white, 'x'); P.rbox(-0.2, 0.66, s * 0.35, 0.12, 0.3, 0.64, 0, PC.white, 0, 0.14); }
    for (const [x, z] of [[0.35, 0.78], [0.35, -0.78], [-0.38, 0.78], [-0.38, -0.78]]) P.cyl(x, z, 0.022, 0, 0.1, PC.black, 6, 0.03);
  });
  prefab('armchair', 'prop', (P) => {
    P.slab(-0.4, 0.4, 0.1, 0.42, -0.28, 0.28, 0.03, PC.white); P.slab(-0.42, -0.2, 0.1, 0.85, -0.3, 0.3, 0.09, PC.white, 'z', 2);
    for (const s of [-1, 1]) P.slab(-0.42, 0.4, 0.1, 0.62, s * 0.27, s * 0.4, 0.055, PC.white, 'x', 2);
    P.slab(-0.22, 0.41, 0.4, 0.53, -0.268, 0.268, 0.045, PC.white, 'x'); P.rbox(-0.18, 0.68, 0, 0.12, 0.3, 0.5, 0, PC.white, 0, 0.14);
    for (const [x, z] of [[0.33, 0.33], [0.33, -0.33], [-0.36, 0.33], [-0.36, -0.33]]) P.cyl(x, z, 0.02, 0, 0.1, PC.oak, 6, 0.03);
  });
  prefab('beanbag', 'prop', (P) => { // slumped teardrop beanbag with a seat hollow
    P.lathe(0, 0, [[0, 0.005], [0.36, 0], [0.45, 0.1], [0.45, 0.22], [0.36, 0.37], [0.22, 0.43], [0.1, 0.38], [0, 0.37]], PC.white, 12, 1, 0.96);
    P.loft([[0.24, -0.4, -0.12, 0.27], [0.5, -0.41, -0.16, 0.24], [0.64, -0.36, -0.2, 0.17], [0.7, -0.3, -0.24, 0.07]].map(([y, a, b, w]) => [[a, y, -w], [b, y, -w], [b, y, w], [a, y, w]]), PC.white);
  });
  prefab('benchIn', 'prop', (P) => { // indoor social-area bench, beech on steel
    P.box(-0.2, 0.2, 0.42, 0.46, -0.9, 0.9, PC.beech);
    for (const z of [-0.75, 0.75]) { P.box(-0.17, 0.17, 0, 0.42, z - 0.02, z + 0.02, PC.frame); }
  });

  prefab('diner', 'prop', (P) => { // dining table with a bench on each side, 1900 x 1480 over the benches as drawn on the plan, slim steel frame
    P.slab(-0.375, 0.375, 0.705, 0.73, -0.95, 0.95, 0.04, PC.off);
    for (const s of [-1, 1]) P.slab(s * 0.45, s * 0.74, 0.44, 0.465, -0.95, 0.95, 0.04, '#3f8a8a');
    for (const z of [-0.8, 0.8]) { // clear of the feet of the people at the ends
      P.rod(-0.68, 0.425, z, 0.68, 0.425, z, 0.02, PC.frame);
      for (const s of [-1, 1]) { P.rod(s * 0.3, 0.705, z, s * 0.24, 0.43, z, 0.018, PC.frame); P.rod(s * 0.62, 0.42, z, s * 0.66, 0, z, 0.018, PC.frame); P.rod(s * 0.24, 0.42, z, s * 0.28, 0, z, 0.018, PC.frame); }
    }
    P.rod(0, 0.425, -0.8, 0, 0.425, 0.8, 0.016, PC.frame);
  });

  // ---- tables and desks ----
  prefab('desk1', 'prop', (P) => { // single student desk 700 x 500: beech top with rounded corners, steel frame, book tray, bag hook
    P.slab(-0.25, 0.25, 0.705, 0.73, -0.35, 0.35, 0.035, PC.beech);
    for (const [x, z] of [[0.21, 0.31], [0.21, -0.31], [-0.21, 0.31], [-0.21, -0.31]]) { P.box(x - 0.014, x + 0.014, 0, 0.705, z - 0.014, z + 0.014, PC.frame); }
    for (const z of [-0.31, 0.31]) P.box(-0.196, 0.196, 0.66, 0.705, z - 0.01, z + 0.01, PC.frame);
    P.box(-0.222, -0.198, 0.66, 0.705, -0.296, 0.296, PC.frame);
    P.box(-0.11, 0.2, 0.6, 0.612, -0.305, 0.305, PC.steel); P.box(0.188, 0.2, 0.612, 0.66, -0.296, 0.296, PC.steel); // book tray, open to the sitter
  });
  prefab('table', 'prop', (P) => { // 1.0 x 1.0 unit table (scaled), steel legs and top rails
    P.box(-0.5, 0.5, 0.705, 0.73, -0.5, 0.5, PC.white);
    for (const [x, z] of [[0.45, 0.45], [0.45, -0.45], [-0.45, 0.45], [-0.45, -0.45]]) P.box(x - 0.02, x + 0.02, 0, 0.705, z - 0.02, z + 0.02, PC.steel);
    for (const s of [-0.45, 0.45]) { P.box(-0.43, 0.43, 0.655, 0.705, s - 0.01, s + 0.01, PC.steel); P.box(s - 0.01, s + 0.01, 0.655, 0.705, -0.43, 0.43, PC.steel); }
  });
  prefab('tdesk', 'prop', (P) => { // teacher / office desk 1500 x 750: user sits on the -x side; drawer pedestal, modesty panel towards +x
    P.box(-0.375, 0.375, 0.72, 0.75, -0.75, 0.75, PC.oak);
    P.box(-0.35, 0.3, 0, 0.72, 0.3, 0.73, PC.off);
    for (const y of [0.1, 0.33, 0.55]) { P.box(-0.36, -0.35, y, y + 0.19, 0.32, 0.71, PC.grey); P.box(-0.38, -0.36, y + 0.13, y + 0.15, 0.45, 0.58, PC.chrome); }
    P.box(-0.35, 0.3, 0, 0.72, -0.74, -0.7, PC.oak);
    P.box(0.28, 0.31, 0.2, 0.72, -0.7, 0.3, PC.oak);
  });
  prefab('coffeeTable', 'prop', (P) => { P.box(-0.3, 0.3, 0.38, 0.42, -0.55, 0.55, PC.oak); for (const [x, z] of [[0.25, 0.5], [0.25, -0.5], [-0.25, 0.5], [-0.25, -0.5]]) P.box(x - 0.02, x + 0.02, 0, 0.38, z - 0.02, z + 0.02, PC.oak); });
  prefab('workstation', 'prop', (P) => { // SEN individual workstation: desk with high side screens
    P.box(-0.34, 0.33, 0.68, 0.71, -0.438, 0.438, PC.beech);
    for (const z of [-0.45, 0.45]) P.box(-0.34, 0.35, 0, 1.25, z - 0.012, z + 0.012, '#b7c9b5');
    P.box(-0.36, -0.34, 0, 1.25, -0.462, 0.462, '#b7c9b5');
  });

  // ---- storage ----
  prefab('cupboard', 'prop', (P) => { // tall press 1000 x 500 x 2000, two doors (back on the wall)
    P.box(0.04, 0.46, 0, 0.08, -0.48, 0.48, PC.dark); // recessed plinth
    P.box(0, 0.47, 0.08, 1.985, -0.5, 0.5, PC.white); // carcass
    P.box(0, 0.475, 1.985, 2.0, -0.5, 0.5, PC.grey); // top edge band
    for (const s of [-1, 1]) P.box(0.47, 0.49, 0.1, 1.965, s > 0 ? 0.003 : -0.497, s > 0 ? 0.497 : -0.003, PC.off); // doors, proud of the carcass
    P.box(0.47, 0.484, 0.1, 1.965, -0.003, 0.003, PC.grey); // shadow gap between the doors
    for (const z of [-0.035, 0.035]) P.box(0.49, 0.515, 0.82, 1.22, z - 0.008, z + 0.008, PC.chrome); // bar handles
    P.box(0.49, 0.5, 1.5, 1.56, 0.06, 0.12, PC.frame); // lock
  });
  prefab('lowCupboard', 'prop', (P) => { // 900 high, worktop
    P.box(0, 0.5, 0, 0.88, -0.5, 0.5, PC.white); P.box(0, 0.52, 0.88, 0.91, -0.5, 0.5, PC.beech);
    P.box(0.5, 0.505, 0.06, 0.86, -0.004, 0.004, PC.dark);
    for (const z of [-0.06, 0.06]) P.box(0.5, 0.52, 0.66, 0.8, z - 0.01, z + 0.01, PC.chrome);
  });
  prefab('filing', 'prop', (P) => { // four-drawer filing cabinet (back on wall)
    P.box(0, 0.62, 0, 1.32, -0.235, 0.235, PC.grey);
    for (let k = 0; k < 4; k++) { const y = 0.05 + k * 0.32; P.box(0.62, 0.625, y + 0.02, y + 0.3, -0.22, 0.22, PC.steel); P.box(0.62, 0.645, y + 0.2, y + 0.23, -0.07, 0.07, PC.chrome); }
  });
  // a tint would colour the carcass too, so each door colour is a prefab of its own
  for (const [name, col] of [['locker', '#41719f'], ['locker2', '#3f8580']]) prefab(name, 'prop', (P) => { // steel locker 300 x 450 x 1800, two compartments one above the other (the width drawn on the plans)
    P.box(0.015, 0.41, 0, 0.1, -0.14, 0.14, PC.dark);                 // plinth
    P.box(0, 0.432, 0.1, 1.8, -0.15, 0.15, '#dfe3e5');                // light grey carcass, its edges framing the doors
    P.box(0.432, 0.436, 0.109, 1.791, -0.1425, 0.1425, PC.dark);      // shadow gap round the doors
    for (const y of [0.112, 0.953]) {
      P.box(0.436, 0.446, y, y + 0.835, -0.1395, 0.1395, col);        // door
      P.box(0.446, 0.449, y + 0.75, y + 0.758, -0.07, 0.07, PC.dark); // louvre
      P.box(0.446, 0.46, y + 0.4, y + 0.48, 0.09, 0.118, PC.chrome);  // catch
      P.box(0.446, 0.449, y + 0.62, y + 0.65, -0.04, 0.04, '#e8e6da'); // number plate
    }
  });
  prefab('staffLocker', 'prop', (P) => { // four-tier staff locker, 300 wide
    P.box(0, 0.45, 0, 1.8, -0.15, 0.15, PC.white);
    for (let k = 1; k < 4; k++) P.box(0.45, 0.452, 0.45 * k - 0.006, 0.45 * k + 0.006, -0.14, 0.14, PC.dark);
    for (let k = 0; k < 4; k++) P.box(0.45, 0.47, 0.45 * k + 0.3, 0.45 * k + 0.36, 0.08, 0.11, PC.chrome);
  });
  prefab('pigeonholes', 'prop', (P) => { // staff pigeon-holes, 6 x 5 open compartments with post in most of them, 1.2 wide
    P.box(0, 0.02, 0.894, 1.906, -0.606, 0.606, PC.oak);
    for (let k = 0; k <= 6; k++) P.box(0.02, 0.33, k % 6 ? 0.9058 : 0.894, k % 6 ? 1.8942 : 1.906, -0.606 + k * 0.2, -0.594 + k * 0.2, k % 6 ? PC.ply : PC.oak);
    for (let k = 0; k <= 5; k++) P.box(0.02, 0.325, 0.8942 + k * 0.2, 0.9058 + k * 0.2, -0.594, 0.594, k % 5 ? PC.ply : PC.oak);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 3) % 4 !== 0) P.box(0.06, 0.31 - ((i + 2 * j) % 3) * 0.03, 0.9058 + j * 0.2, 0.92 + j * 0.2 + ((i + j) % 3) * 0.024, -0.58 + i * 0.2, -0.43 + i * 0.2, ['#f4f1e8', '#e7d9a8', '#cfe0ea'][(i + j) % 3]);
  });
  prefab('glassCab', 'prop', (P) => { // tall glazed cabinet (labs): open-framed sliding doors so the contents show
    P.box(0, 0.42, 0, 0.9, -0.5, 0.5, PC.white); P.box(0, 0.02, 0.9, 2.0, -0.5, 0.5, PC.off);
    for (const z of [-0.5, 0.48]) P.box(0.02, 0.42, 0.9, 2.0, z, z + 0.02, PC.white);
    P.box(0.02, 0.42, 1.96, 2.0, -0.48, 0.48, PC.white);
    for (const y of [1.2, 1.55]) P.box(0.02, 0.38, y, y + 0.015, -0.48, 0.48, '#cfe3e8');
    for (let k = 0; k < 6; k++) P.cyl(0.22, -0.38 + k * 0.15, 0.035, 1.215 + (k % 2) * 0.35, 1.33 + (k % 2) * 0.35, ['#8fb5c4', '#c9a04a', '#7fae8e'][k % 3], 6);
    for (const y of [0.9, 1.94]) P.box(0.4, 0.43, y, y + 0.025, -0.48, 0.48, PC.steel);
    for (const z of [-0.48, -0.012, 0.012, 0.465]) P.box(0.405, 0.425, 0.92, 1.94, z, z + 0.015, PC.steel);
    for (const z of [-0.011, 0.013]) P.box(0.425, 0.44, 1.3, 1.45, z, z + 0.012, PC.chrome); // pulls on the two middle stiles
    P.box(0.42, 0.425, 0.08, 0.86, -0.004, 0.004, PC.grey); for (const z of [-0.06, 0.045]) P.box(0.42, 0.44, 0.6, 0.76, z, z + 0.015, PC.chrome);
  });
  prefab('trophyCab', 'prop', (P) => { // foyer trophy and display cabinet: glazed front so the cups show
    P.box(0, 0.45, 0, 0.9, -0.9, 0.9, PC.oak); P.box(0, 0.45, 2.0, 2.05, -0.9, 0.9, PC.oak);
    P.box(0, 0.05, 0.9, 2.0, -0.9, 0.9, '#2f4858'); for (const z of [-0.9, 0.87]) P.box(0.05, 0.45, 0.9, 2.0, z, z + 0.03, PC.oak);
    for (const z of [-0.45, 0, 0.45]) P.box(0.42, 0.435, 0.9, 2.0, z - 0.01, z + 0.01, PC.chrome);
    for (const y of [1.25, 1.6]) P.box(0.05, 0.42, y, y + 0.012, -0.87, 0.87, '#cfe3e8');
    for (let k = 0; k < 9; k++) {
      const z = -0.7 + (k % 5) * 0.35, y = k < 5 ? 0.9 : 1.262;
      P.lathe(0.22, z, [[0, y], [0.05, y], [0.05, y + 0.04], [0.012, y + 0.05], [0.012, y + 0.11], [0.05, y + 0.15], [0.06, y + 0.22], [0, y + 0.2]], '#d4af37', 7);
    }
    for (let k = 0; k < 4; k++) P.rbox(0.2, 1.612 + 0.12, -0.6 + k * 0.4, 0.02, 0.24, 0.3, 0, ['#2e5a8a', '#d9d4c6', '#a33', '#1f6b45'][k], 0, 0.15);
  });

  // ---- boards, screens and teaching walls ----
  prefab('ifpd', 'prop', (P) => { // 75" interactive flat panel on a wall mount (screen content is a lit sign)
    P.box(0.02, 0.09, -0.02, 1.02, -0.88, 0.88, PC.black);
    P.box(0, 0.03, 0.3, 0.7, -0.3, 0.3, PC.steel);
    P.box(0.09, 0.1, -0.02, 0.0, -0.3, 0.3, PC.steel);
  });
  prefab('wboard', 'prop', (P) => { // 1.2 x 1.2 whiteboard module with aluminium frame and pen tray
    P.box(0, 0.02, 0, 1.2, -0.6, 0.6, PC.white);
    P.box(0, 0.035, 1.2, 1.22, -0.61, 0.61, PC.chrome); P.box(0, 0.035, -0.02, 0, -0.61, 0.61, PC.chrome);
    for (const z of [-0.61, 0.61]) P.box(0, 0.035, -0.02, 1.22, z - 0.01, z + 0.01, PC.chrome);
    P.box(0, 0.08, -0.06, -0.02, -0.55, 0.55, PC.chrome);
    for (const [z, c] of [[0.05, '#c62828'], [0.18, '#1565c0'], [0.31, '#1b1d1f'], [0.44, '#2e7d32']]) P.box(0.03, 0.05, -0.02, -0.005, z - 0.06, z + 0.06, c);
  });
  prefab('pinboard', 'prop', (P) => { // notice board 1200 x 900: fabric in a slim timber edge
    P.box(0, 0.015, 0, 0.9, -0.6, 0.6, PC.white);
    P.box(0, 0.022, 0.9, 0.915, -0.615, 0.615, PC.oak); P.box(0, 0.022, -0.015, 0, -0.615, 0.615, PC.oak);
    for (const z of [-0.6075, 0.6075]) P.box(0, 0.022, 0, 0.9, z - 0.0075, z + 0.0075, PC.oak);
  });
  prefab('monitor', 'prop', (P) => { // PC monitor: thin panel on a tilted neck, keyboard with key rows, mouse (screen is separate)
    P.box(-0.014, 0.0, 0.12, 0.445, -0.27, 0.27, PC.black);                                                     // 24 inch: 540 x 325
    P.slab(-0.042, -0.014, 0.17, 0.37, -0.18, 0.18, 0.05, PC.dark, 'x');
    P.loft([[0.008, -0.085, -0.06], [0.2, -0.06, -0.035]].map(([y, a, b]) => [[a, y, -0.028], [b, y, -0.028], [b, y, 0.028], [a, y, 0.028]]), PC.dark);
    P.box(-0.13, 0.02, 0, 0.01, -0.11, 0.11, PC.dark);
    P.box(0.12, 0.27, 0, 0.016, -0.22, 0.22, PC.dark);
    P.box(0.135, 0.255, 0.016, 0.022, -0.208, 0.205, PC.rubber);
    P.loft([[0.17, 0.012, 0.022], [0.21, 0.036, 0.03], [0.255, 0.016, 0.024]].slice(0, 3).map(([x, h, w]) => [[x, 0, 0.305 - w], [x, h, 0.305 - w * 0.7], [x, h, 0.305 + w * 0.7], [x, 0, 0.305 + w]]), PC.black);
  });
  prefab('laptop', 'small', (P) => { // open laptop, the user on the +x side: keys, touchpad, a page on the screen
    const up = [0, 1, 0], K = (x0, x1, z0, z1, y, c) => P.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], c, up);
    P.slab(0, 0.24, 0, 0.016, -0.17, 0.17, 0.012, PC.grey);
    K(0.036, 0.142, -0.155, 0.155, 0.0164, '#4a5056'); K(0.158, 0.226, -0.052, 0.052, 0.0164, '#8b9298');
    for (let r = 0; r < 5; r++) for (let k = 0; k < 12; k++) { if (r === 4 && k > 3 && k < 8) continue; const z = -0.152 + k * 0.0254; K(0.039 + r * 0.0204, 0.0565 + r * 0.0204, z, z + 0.0222, 0.0176, '#1d2023'); }
    K(0.1206, 0.1381, -0.0504, 0.0482, 0.0176, '#1d2023');
    P.sub(0.012, 0.014, 0, 0.25, 0, 0, (Q) => { // the lid
      const n = [1, 0, 0], F = (y0, y1, z0, z1, x, c) => Q.quad([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], c, n);
      Q.slab(-0.009, 0, -0.004, 0.226, -0.17, 0.17, 0.01, PC.dark, 'x');
      F(0.012, 0.216, -0.162, 0.162, 0.0006, '#a9c8e6'); F(0.204, 0.216, -0.162, 0.162, 0.0011, '#2f5f9a'); F(0.026, 0.196, -0.075, 0.132, 0.0011, '#ffffff');
      F(0.172, 0.186, -0.063, 0.05, 0.0016, '#2f5f9a'); for (let k = 0; k < 6; k++) F(0.04 + k * 0.02, 0.046 + k * 0.02, -0.063, k % 3 ? 0.12 : 0.06, 0.0016, '#9aa4ad'); F(0.03, 0.09, -0.15, -0.09, 0.0011, '#e5b52a');
    });
  });
  prefab('printer', 'prop', (P) => { P.box(-0.25, 0.25, 0, 0.3, -0.25, 0.25, PC.off); P.box(-0.2, 0.25, 0.3, 0.34, -0.2, 0.2, PC.dark); P.box(0.2, 0.3, 0.1, 0.13, -0.15, 0.15, PC.off); });
  prefab('copier', 'prop', (P) => { // floor-standing photocopier
    P.box(-0.33, 0.33, 0.05, 0.95, -0.3, 0.3, PC.off); P.box(-0.33, 0.33, 0.95, 1.15, -0.3, 0.3, PC.grey);
    P.box(-0.3, 0.3, 1.15, 1.18, -0.28, 0.28, PC.dark); P.box(0.2, 0.36, 0.98, 1.08, 0.1, 0.27, PC.dark);
    for (const y of [0.2, 0.45, 0.7]) P.box(0.33, 0.335, y, y + 0.2, -0.27, 0.27, PC.grey);
    for (const [x, z] of [[0.28, 0.25], [0.28, -0.25], [-0.28, 0.25], [-0.28, -0.25]]) P.cyl(x, z, 0.025, 0, 0.05, PC.black, 5);
  });
  prefab('stProjector', 'prop', (P) => { // short-throw projector over its screen: wall plate, boom with a stay, cradle, case with vents, the glass of the lens underneath
    P.box(0, 0.016, 0.04, 0.32, -0.1, 0.1, PC.steel); P.box(0.016, 0.06, 0.15, 0.25, -0.045, 0.045, PC.steel);
    P.box(0.04, 0.72, 0.175, 0.215, -0.028, 0.028, PC.off); P.rod(0.016, 0.3, 0, 0.3, 0.205, 0, 0.012, PC.steel);
    P.box(0.5, 0.7, 0.155, 0.176, -0.075, 0.075, PC.steel); for (const z of [-0.06, 0.06]) P.box(0.52, 0.68, 0.118, 0.156, z - 0.006, z + 0.006, PC.steel);
    P.slab(0.42, 0.8, -0.05, 0.12, -0.2, 0.2, 0.045, PC.off); P.slab(0.43, 0.79, -0.056, -0.05, -0.19, 0.19, 0.045, PC.grey);
    P.box(0.62, 0.755, -0.06, -0.056, -0.075, 0.075, PC.black); // the lens looks down and back at the wall
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) P.box(0.49 + k * 0.05, 0.52 + k * 0.05, 0.0, 0.07, s * 0.199, s * 0.202, PC.dark);
    P.box(0.799, 0.802, 0.02, 0.05, -0.14, -0.03, PC.dark); P.box(0.801, 0.804, 0.031, 0.039, -0.05, -0.042, '#69f0ae');
  });
  prefab('clock', 'small', (P) => { // wall clock: rim, face with twelve marks and hands at ten past ten
    P.cylX(0, 0, 0.15, -0.005, 0.035, PC.black, 14); P.disc(0.0355, 0, 0, 0.136, PC.off, 16); // 300 mm
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; P.disc(0.036, Math.cos(a) * 0.113, Math.sin(a) * 0.113, k % 3 ? 0.0065 : 0.012, PC.black, 4); }
    P.rbox(0.037, 0.023, 0.032, 0.003, 0.073, 0.011, 0, PC.black, 0.96); P.rbox(0.039, 0.025, -0.044, 0.003, 0.113, 0.007, 0, PC.black, -1.05);
  });

  // ---- sanitary (SDG 02-06) ----
  // wall-hung WC on an IPS duct panel with concealed cistern and dual-flush plate; the accessible WC gets a dark seat
  // and lid that contrast with the white pan (TGD M / SDG 02-06)
  const wcGeo = (seat) => (P) => {
    P.box(0, 0.2, 0, 1.12, -0.42, 0.42, PC.off);                       // IPS panel / duct
    P.box(0.2, 0.208, 0.95, 1.1, -0.12, 0.12, PC.chrome);              // flush plate
    P.disc(0.2085, 1.025, -0.048, 0.038, PC.steel, 8); P.disc(0.2085, 1.025, 0.052, 0.052, PC.steel, 8); // dual flush
    P.loft([[0.2, 0.19, 0.4, 0.15], [0.32, 0.22, 0.4, 0.165], [0.42, 0.25, 0.39, 0.14]].map(([x, y0, y1, w]) => [[x, y0, -w * 0.8], [x, y1, -w], [x, y1, w], [x, y0, w * 0.8]]), PC.ceramic); // wall-hung pan, back
    P.lathe(0.465, 0, [[0, 0.215], [0.11, 0.25], [0.165, 0.405], [0.128, 0.405], [0.09, 0.33], [0, 0.3]], PC.ceramic, 12, 1.12, 1.05); // bowl, hollow
    P.lathe(0.465, 0, [[0.175, 0.405], [0.172, 0.43], [0.118, 0.43], [0.112, 0.406]], seat, 12, 1.12, 1.05); // open seat ring
    P.box(0.22, 0.31, 0.405, 0.428, -0.12, 0.12, seat);                // hinge end of the seat
    P.loft([[0.43, 0.242, 0.12], [0.52, 0.236, 0.178], [0.74, 0.222, 0.172], [0.86, 0.214, 0.095]].map(([y, x, w]) => [[x - 0.01, y, -w], [x + 0.012, y, -w], [x + 0.012, y, w], [x - 0.01, y, w]]), seat); // lid up against the panel
  };
  prefab('wc', 'prop', wcGeo(PC.white));
  prefab('wcUA', 'prop', wcGeo('#26292c'));
  prefab('rollHolder', 'small', (P) => { P.box(0, 0.09, -0.06, 0.06, -0.08, 0.08, PC.chrome); P.cylZ(0.07, -0.02, 0.055, -0.06, 0.06, PC.ceramic, 10); });
  prefab('sanBin', 'small', (P) => { // sanitary disposal unit with flap lid and pedal
    P.loft([[0.02, 0.23, 0.095], [0.42, 0.24, 0.105]].map(([y, x, w]) => [[0.02, y, -w], [x, y, -w], [x, y, w], [0.02, y, w]]), PC.off);
    P.loft([[0.42, 0.24, 0.105], [0.47, 0.17, 0.095]].map(([y, x, w]) => [[0.02, y, -w], [x, y, -w], [x, y, w], [0.02, y, w]]), PC.grey);
    P.box(0.02, 0.22, 0, 0.02, -0.09, 0.09, PC.dark); P.box(0.22, 0.26, 0, 0.016, -0.04, 0.04, PC.dark);
  });
  prefab('basin', 'prop', (P) => { // one 600 mm bay of a solid-surface vanity with an inset bowl and a percussion tap
    P.holed(0, 0.55, -0.3, 0.3, 0.84, 0.31, 0, 0.165, 0.195, PC.off);
    P.lathe(0.31, 0, [[0.165, 0.84], [0.145, 0.8], [0.09, 0.783], [0, 0.781]], '#e6e9e9', 16, 1, 1.18);
    P.box(0.53, 0.55, 0.78, 0.84, -0.3, 0.3, PC.off); for (const z of [-0.3, 0.285]) P.box(0, 0.53, 0.78, 0.84, z, z + 0.015, PC.off);
    P.box(0.0, 0.52, 0.55, 0.78, -0.3, 0.3, PC.off);
    P.box(0, 0.015, 0.84, 0.94, -0.3, 0.3, PC.off);                                                             // upstand
    P.cyl(0.31, 0, 0.022, 0.781, 0.785, PC.steel, 8);                                                            // waste
    P.cyl(0.085, 0, 0.024, 0.84, 0.96, PC.chrome, 8); P.rod(0.085, 0.93, 0, 0.19, 0.925, 0, 0.016, PC.chrome); P.cyl(0.085, 0, 0.028, 0.96, 1.0, PC.chrome, 8);
  });
  prefab('basinUA', 'prop', (P) => { // accessible / ambulant basin with lever tap, bowl and trap under it
    P.holed(0, 0.45, -0.25, 0.25, 0.8, 0.26, 0, 0.14, 0.18, PC.ceramic);
    P.lathe(0.26, 0, [[0.14, 0.8], [0.12, 0.755], [0.07, 0.736], [0, 0.734]], '#e8ecec', 16, 1, 1.28);
    P.loft([[0.7, 0.3, 0.17], [0.734, 0.42, 0.23]].map(([y, x, w]) => [[0, y, -w], [x, y, -w], [x, y, w], [0, y, w]]), PC.ceramic);
    P.box(0.415, 0.45, 0.734, 0.8, -0.25, 0.25, PC.ceramic); for (const z of [-0.25, 0.22]) P.box(0, 0.415, 0.734, 0.8, z, z + 0.03, PC.ceramic); // hollow rim round the bowl
    P.cyl(0.06, 0, 0.02, 0.8, 0.9, PC.chrome, 8); P.rod(0.06, 0.87, 0, 0.17, 0.875, 0, 0.014, PC.chrome); P.rod(0.06, 0.905, 0, 0.19, 0.93, 0, 0.011, PC.chrome); // long lever
    P.pipe([[0.14, 0.72, 0], [0.14, 0.7, 0], [0, 0.7, 0]], 0.02, PC.chrome);
  });
  prefab('towelDisp', 'prop', (P) => { // paper towel dispenser with the next towel hanging out
    P.loft([[0, 0.09, 0.14], [0.06, 0.12, 0.15], [0.33, 0.12, 0.15], [0.36, 0.09, 0.14]].map(([y, x, w]) => [[0, y, -w], [x, y, -w], [x, y, w], [0, y, w]]), PC.off);
    P.box(0.119, 0.122, 0.1, 0.16, -0.025, 0.025, '#5d6b73'); P.box(0.092, 0.096, 0.012, 0.03, -0.1, 0.1, PC.dark);
    P.box(0.094, 0.1, -0.035, 0.022, -0.085, 0.085, '#f7f5ee');
  });
  prefab('soapDisp', 'small', (P) => { // soap dispenser: rounded case, window, push bar
    P.loft([[0, 0.075, 0.05], [0.04, 0.095, 0.058], [0.18, 0.09, 0.056], [0.2, 0.06, 0.045]].map(([y, x, w]) => [[0, y, -w], [x, y, -w], [x, y, w], [0, y, w]]), PC.off);
    P.box(0.092, 0.097, 0.06, 0.14, -0.015, 0.015, '#9fc3d6'); P.box(0.04, 0.1, -0.012, 0.006, -0.025, 0.025, PC.grey);
  });
  prefab('wasteBin', 'prop', (P) => { // open-topped office and classroom bin with a liner inside the rim
    P.lathe(0, 0, [[0, 0.004], [0.165, 0], [0.19, 0.64]], PC.white, 12);
    P.lathe(0, 0, [[0.19, 0.625], [0.197, 0.64], [0.197, 0.66], [0.17, 0.66], [0.155, 0.42], [0, 0.42]], PC.dark, 12);
  });
  prefab('grabRail', 'small', (P) => { P.cylZ(0.07, 0, 0.018, -0.3, 0.3, PC.white, 6); for (const z of [-0.3, 0.3]) { P.cylX(0, z, 0.018, 0, 0.085, PC.white, 6); P.disc(0.004, 0, z, 0.036, PC.white, 6); } }); // horizontal 600, tinted (contrasting)
  prefab('grabRailV', 'small', (P) => { P.cyl(0.07, 0, 0.018, -0.3, 0.3, PC.white, 6); for (const y of [-0.3, 0.3]) { P.cylX(y, 0, 0.018, 0, 0.085, PC.white, 6); P.disc(0.004, y, 0, 0.036, PC.white, 6); } });
  prefab('dropRail', 'small', (P) => { // drop-down support rail: wall hinge and a U of tube
    P.box(0, 0.05, -0.08, 0.08, -0.06, 0.06, PC.white); P.cylX(0, 0, 0.018, 0.04, 0.73, PC.white, 6);
    P.pipe([[0.73, 0, 0], [0.75, -0.02, 0], [0.73, -0.06, 0], [0.04, -0.06, 0]], 0.016, PC.white);
  });
  prefab('pullCordTop', 'small', (P) => { P.rod(0, 0, 0, 0, -1, 0, 0.004, PC.red); }); // cord above 2.4 m, scaled in y up to the ceiling rose
  prefab('ceilRose', 'small', (P) => { P.box(-0.06, 0.06, -0.012, 0, -0.06, 0.06, PC.off); });
  prefab('pullCord', 'small', (P) => { P.rod(0, 2.4, 0, 0, 0.08, 0, 0.004, PC.red); for (const y of [0.1, 0.9]) P.cyl(0, 0, 0.03, y - 0.02, y + 0.02, PC.red, 8); }); // emergency pull cord, bangles at 100 and 900 mm
  prefab('hooks', 'small', (P) => { // coat rail with five double hooks
    P.box(0, 0.02, -0.04, 0.04, -0.45, 0.45, PC.oak);
    for (let k = 0; k < 5; k++) { const z = -0.36 + k * 0.18; P.pipe([[0.02, 0.015, z], [0.065, 0.01, z], [0.078, 0.038, z]], 0.008, PC.chrome); P.rod(0.02, -0.01, z, 0.042, -0.035, z, 0.007, PC.chrome); }
  });
  prefab('cubWall', 'prop', (P) => P.box(-0.5, 0.5, 0, 1, -0.5, 0.5, PC.white)); // scaled partition (full height, solid)
  prefab('cubDoor', 'prop', (P) => { // 800 wide cubicle door leaf, hinge at z = 0, closing along +z; handle and indicator lock
    P.box(-0.02, 0.02, 0.0, 2.0, 0.0, 0.8, PC.white);
    for (const s of [-1, 1]) { P.rod(s * 0.055, 0.96, 0.69, s * 0.055, 1.06, 0.69, 0.011, PC.chrome); P.rod(s * 0.02, 1.01, 0.69, s * 0.055, 1.01, 0.69, 0.009, PC.chrome); }
    P.disc(0.021, 1.14, 0.71, 0.028, PC.chrome, 10); P.disc(0.022, 1.14, 0.71, 0.018, '#3f9b52', 8); // vacant / engaged indicator
    for (const y of [0.2, 1.0, 1.8]) P.box(-0.028, 0.028, y - 0.045, y + 0.045, -0.003, 0.022, PC.steel);
  });
  prefab('showerKit', 'prop', (P) => { // one level shower cubicle 900 x 1200: floor waste, side divider, privacy door, riser rail, head and mixer
    P.cyl(0, -0.05, 0.05, 0, 0.004, PC.steel, 10); P.cyl(0, -0.05, 0.032, 0.004, 0.0055, PC.dark, 8);
    P.box(-0.6, 0.6, 0.0, 2.0, 0.44, 0.47, PC.white);
    P.box(0.57, 0.6, 0.15, 1.85, -0.43, 0.2, PC.white); P.box(0.6, 0.63, 0.95, 1.1, -0.38, -0.35, PC.chrome); P.box(0.566, 0.604, 1.85, 1.9, -0.45, 0.45, PC.steel);
    P.rod(-0.57, 1.0, 0.0, -0.57, 1.92, 0.0, 0.012, PC.chrome); P.box(-0.6, -0.56, 1.75, 1.83, -0.04, 0.04, PC.chrome);
    P.rod(-0.57, 1.91, 0, -0.5, 1.92, 0, 0.012, PC.chrome); P.cyl(-0.47, 0, 0.065, 1.89, 1.925, PC.chrome, 10);      // arm and head
    P.box(-0.6, -0.55, 1.05, 1.2, -0.08, 0.08, PC.chrome); P.rod(-0.55, 1.12, 0.04, -0.5, 1.12, 0.04, 0.02, PC.chrome); // mixer and lever
    P.pipe([[-0.55, 1.07, -0.05], [-0.52, 0.85, -0.08], [-0.54, 1.2, -0.05], [-0.56, 1.76, -0.02]], 0.007, PC.steel);     // hose
  });
  prefab('levelShower', 'prop', (P) => { // level-access shower with fold-down seat, grab rails and a curtain on a rail that comes back to the wall at both ends (assisted users)
    P.box(-0.6, 0.6, 0, 0.012, -0.6, 0.6, '#c9d2d4'); P.cyl(-0.1, 0, 0.05, 0.012, 0.015, PC.steel, 8);
    P.box(-0.62, -0.58, 0.4, 0.52, -0.25, 0.25, PC.white); for (let k = 0; k < 4; k++) P.box(-0.57 + k * 0.108, -0.48 + k * 0.108, 0.47, 0.5, -0.22, 0.22, '#3d6fa8');
    for (const z of [-0.18, 0.18]) { P.rod(-0.585, 0.465, z, -0.16, 0.465, z, 0.012, PC.chrome); P.rod(-0.6, 0.25, z, -0.3, 0.46, z, 0.012, PC.chrome); }
    P.cylZ(-0.55, 1.0, 0.018, -0.5, 0.5, '#3d6fa8'); for (const z of [-0.5, 0.5]) P.cylX(1.0, z, 0.018, -0.62, -0.535, '#3d6fa8', 6);
    P.rod(-0.57, 1.0, 0, -0.57, 1.92, 0, 0.012, PC.chrome); P.box(-0.6, -0.56, 1.72, 1.79, -0.03, 0.03, PC.chrome); P.box(-0.6, -0.56, 1.04, 1.16, -0.07, 0.07, PC.chrome); P.rod(-0.57, 1.91, 0, -0.49, 1.92, 0, 0.012, PC.chrome); P.cyl(-0.46, 0, 0.065, 1.89, 1.925, PC.chrome, 10);
    P.pipe([[-0.57, 1.05, -0.08], [-0.53, 0.8, -0.1], [-0.56, 1.3, -0.06], [-0.57, 1.7, -0.02]], 0.007, PC.steel);
    P.pipe([[-0.6, 2.05, -0.585], [0.6, 2.05, -0.585], [0.6, 2.05, 0.585], [-0.6, 2.05, 0.585]], 0.014, PC.chrome);
    for (let k = 0; k < 5; k++) P.box(k % 2 ? 0.578 : 0.595, k % 2 ? 0.605 : 0.622, 0.35, 2.046, 0.17 + k * 0.08, 0.252 + k * 0.08, '#9fc3d6'); // curtain folds
  });
  prefab('changingBench', 'prop', (P) => { // DoE: benches and coat hooks for 30; 1.8 m module
    for (const x of [-0.19, -0.055, 0.08]) P.box(x, x + 0.11, 0.425, 0.46, -0.9, 0.9, PC.oak);
    for (const z of [-0.75, 0.75]) { for (const x of [-0.16, 0.16]) P.box(x - 0.02, x + 0.02, 0, 0.4, z - 0.02, z + 0.02, PC.steel); P.box(-0.18, 0.18, 0.4, 0.425, z - 0.02, z + 0.02, PC.steel); }
    P.box(-0.2, -0.17, 1.55, 1.65, -0.9, 0.9, PC.oak);
    for (let k = 0; k < 6; k++) { const z = -0.75 + k * 0.3; P.pipe([[-0.17, 1.62, z], [-0.1, 1.63, z], [-0.085, 1.66, z]], 0.009, PC.chrome); P.rod(-0.17, 1.58, z, -0.12, 1.555, z, 0.008, PC.chrome); }
  });
  prefab('changingTable', 'prop', (P) => { // height-adjustable changing bench 1600 long (assisted users)
    P.box(-0.36, 0.36, 0.72, 0.84, -0.8, 0.8, '#3d6fa8'); P.box(-0.33, 0.33, 0.66, 0.72, -0.78, 0.78, PC.grey);
    for (const z of [-0.55, 0.55]) P.box(-0.06, 0.06, 0, 0.66, z - 0.06, z + 0.06, PC.grey);
    P.box(-0.36, -0.3, 0.84, 1.0, -0.8, 0.8, PC.grey);
  });
  prefab('hoistTrack', 'small', (P) => { // ceiling track hoist (X-Y H-frame) with lifting cassette
    for (const z of [-1.2, 1.2]) P.box(-1.3, 1.3, -0.12, 0, z - 0.04, z + 0.04, PC.off);
    P.box(-0.05, 0.05, -0.16, -0.08, -1.2, 1.2, PC.off);
    P.box(-0.12, 0.12, -0.36, -0.16, 0.0, 0.2, '#d9d4c6'); P.rod(0, -0.36, 0.1, 0, -0.9, 0.1, 0.008, PC.dark); P.box(-0.2, 0.2, -0.92, -0.88, 0.05, 0.15, PC.dark);
  });

  // ---- safety, services and wayfinding (DoE / TGD Part B and M) ----
  prefab('extinguishers', 'prop', (P) => { // water and CO2 extinguishers (red bodies, EN 3) on a floor stand with ID plates
    P.box(0.03, 0.28, 0, 0.03, -0.25, 0.25, PC.dark); P.box(0.0, 0.03, 0, 0.7, -0.25, 0.25, PC.red); // stand 500 x 280
    for (const [z, band] of [[-0.12, '#f2f2f2'], [0.12, '#1b1d1f']]) {
      P.lathe(0.135, z, [[0.072, 0.03], [0.085, 0.045], [0.085, 0.55], [0.066, 0.6], [0.028, 0.625]], PC.red, 10);
      P.lathe(0.135, z, [[0.087, 0.44], [0.087, 0.52]], band, 10); P.lathe(0.135, z, [[0.087, 0.2], [0.087, 0.4]], '#f2efe6', 10); // colour band and instructions
      P.cyl(0.135, z, 0.024, 0.62, 0.688, PC.chrome, 6); P.box(0.105, 0.215, 0.685, 0.7, z - 0.012, z + 0.012, PC.black); P.box(0.115, 0.2, 0.66, 0.672, z - 0.01, z + 0.01, PC.black);
    }
    P.pipe([[0.15, 0.66, -0.12], [0.215, 0.6, -0.12], [0.23, 0.3, -0.12]], 0.011, PC.black); P.rod(0.23, 0.3, -0.12, 0.23, 0.25, -0.12, 0.016, PC.black);
    P.pipe([[0.15, 0.665, 0.12], [0.225, 0.66, 0.15]], 0.012, PC.black); P.loft([[0.66, 0.015], [0.34, 0.036]].map(([y, w]) => [[0.24 - w, y, 0.16 - w], [0.24 + w, y, 0.16 - w], [0.24 + w, y, 0.16 + w], [0.24 - w, y, 0.16 + w]]), PC.black); // CO2 horn
  });
  prefab('fireBlanket', 'small', (P) => { // fire blanket in its wall pack, with the two pull tapes
    P.slab(0, 0.08, 0, 0.3, -0.13, 0.13, 0.015, PC.red, 'x'); P.box(0.08, 0.082, 0.17, 0.26, -0.085, 0.085, PC.white);
    for (const z of [-0.05, 0.05]) P.box(0.03, 0.045, -0.07, 0.0, z - 0.012, z + 0.012, PC.black);
  });
  prefab('callPoint', 'small', (P) => { // break-glass call point: red body, white window with the press marks
    P.slab(0, 0.05, -0.045, 0.045, -0.045, 0.045, 0.008, PC.red, 'x'); P.box(0.05, 0.052, -0.03, 0.03, -0.03, 0.03, PC.off);
    P.disc(0.0525, 0, 0, 0.011, PC.black, 8); for (const s of [-1, 1]) { P.box(0.052, 0.0525, -0.002, 0.002, s * 0.016, s * 0.027, PC.black); P.box(0.052, 0.0525, s * 0.016, s * 0.027, -0.002, 0.002, PC.black); }
  });
  prefab('sounder', 'small', (P) => { P.cylX(0, 0, 0.06, 0, 0.035, PC.red, 8); P.cylX(0, 0, 0.048, 0.035, 0.065, PC.red, 8); P.cylX(0, 0, 0.026, 0.065, 0.08, '#ff6a5f', 6); }); // sounder with beacon
  prefab('exitBox', 'prop', (P) => P.box(-0.03, 0.03, -0.085, 0.085, -0.175, 0.175, PC.off)); // housing for an illuminated exit sign, 350 x 170
  prefab('aed', 'prop', (P) => { P.box(0, 0.14, 0, 0.44, -0.2, 0.2, '#11873f'); P.box(0.14, 0.145, 0.05, 0.39, -0.16, 0.16, '#d6efe0'); P.box(0.05, 0.13, 0.08, 0.3, -0.12, 0.12, '#f2c200'); });
  prefab('fountain', 'prop', (P) => { // stainless drinking-water point with bottle-fill recess (SDG 02-03 9.7)
    P.box(0, 0.18, 0, 1.3, -0.2, 0.2, '#c4cbcf');
    P.box(0.17, 0.181, 0.95, 1.25, -0.13, 0.13, '#8d959b');
    P.box(0.0, 0.38, 0.82, 0.9, -0.22, 0.22, '#d5dadd'); P.sph(0.24, 0.9, 0.06, 0.11, '#a6adb1', 1, 0.25, 1, 8, 3);
    P.cyl(0.3, 0.12, 0.015, 0.9, 0.98, PC.chrome, 6); P.box(0.16, 0.181, 0.6, 0.68, -0.12, 0.12, '#1565c0');
  });
  prefab('sanitiser', 'small', (P) => { P.box(-0.15, 0.15, 0, 0.04, -0.15, 0.15, PC.steel); P.cyl(0, 0, 0.022, 0.04, 1.05, PC.steel, 6); P.box(-0.07, 0.07, 1.05, 1.35, -0.09, 0.09, PC.off); P.box(0.07, 0.08, 1.2, 1.25, -0.03, 0.03, '#0b7dc4'); });
  prefab('smoke', 'small', (P) => { // ceiling smoke detector: stepped dome
    P.lathe(0, 0, [[0, -0.045], [0.04, -0.035], [0.056, -0.01], [0.056, 0]], PC.off, 10);
  });
  prefab('speaker', 'small', (P) => { P.lathe(0, 0, [[0, -0.011], [0.082, -0.011]], PC.grey, 12); P.lathe(0, 0, [[0.082, -0.013], [0.096, -0.01], [0.1, 0]], PC.off, 12); }); // 200 mm ceiling speaker
  prefab('wifi', 'small', (P) => { P.slab(-0.11, 0.11, -0.035, 0, -0.11, 0.11, 0.03, PC.off, 'y'); P.lathe(0, 0, [[0, -0.037], [0.012, -0.037]], '#4fc3f7', 6); });
  prefab('cctvDome', 'small', (P) => { P.cyl(0, 0, 0.08, -0.03, 0, PC.off, 10); P.sph(0, -0.03, 0, 0.07, '#2b3036', 1, 0.7, 1, 8, 4); });
  prefab('emLight', 'small', (P) => { P.box(0, 0.06, -0.05, 0.05, -0.17, 0.17, PC.off); P.box(0.06, 0.062, -0.03, 0.03, -0.14, 0.14, '#f4f8ff'); });
  prefab('evc', 'small', (P) => { P.box(0, 0.07, -0.13, 0.13, -0.11, 0.11, PC.off); P.box(0.07, 0.072, 0.06, 0.12, -0.1, 0.1, PC.red); P.box(0.07, 0.09, -0.08, 0.04, -0.03, 0.05, PC.dark); }); // refuge emergency voice communication
  prefab('radiator', 'prop', (P) => { // double-panel radiator, 1.0 long (scaled along z), 600 high, on brackets 50 off the wall
    P.box(0.05, 0.062, 0.15, 0.75, -0.5, 0.5, PC.off); P.box(0.112, 0.128, 0.15, 0.75, -0.5, 0.5, PC.off); // the two panels
    for (const z of [-0.3, 0, 0.3]) P.box(0.128, 0.134, 0.18, 0.72, z - 0.09, z + 0.09, '#e2e2dd'); // pressed ribs
    P.box(0.062, 0.112, 0.73, 0.735, -0.49, 0.49, '#777c7f');                                  // convector fins under the grille
    for (const x of [0.072, 0.102]) P.box(x - 0.004, x + 0.004, 0.75, 0.766, -0.49, 0.49, '#d9d9d3');
    for (const z of [-0.5, 0.49]) P.box(0.055, 0.125, 0.15, 0.77, z, z + 0.01, PC.off);          // end covers
    for (const z of [-0.485, 0.485]) { P.rod(0.087, 0, z, 0.087, 0.15, z, 0.01, PC.chrome); }
  });
  prefab('blindBox', 'prop', (P) => P.box(0, 0.09, -0.09, 0, -0.5, 0.5, PC.off));            // roller blind cassette, 1.0 long (scaled)
  prefab('blindFabric', 'prop', (P) => P.box(0.03, 0.04, -1, 0, -0.5, 0.5, PC.white));       // fabric drop, scaled [1, drop, width]
  prefab('blindBar', 'prop', (P) => P.box(0.024, 0.046, -0.022, 0.004, -0.5, 0.5, PC.off));            // the weight along its lower edge
  prefab('blindChain', 'small', (P) => { for (const d of [0, 0.03]) P.rod(0.07, 0, d, 0.07, -1, d, 0.0025, PC.off); });   // bead chain, scaled to its length
  prefab('bins3', 'prop', (P) => { // Green-Schools recycling, compost and general waste bins
    for (const [z, c] of [[-0.34, '#2e7d32'], [0, '#6d4c41'], [0.34, '#263238']]) { P.box(0.01, 0.35, 0, 0.62, z - 0.155, z + 0.155, c); P.box(0, 0.36, 0.62, 0.66, z - 0.165, z + 0.165, c); P.box(0.3, 0.361, 0.4, 0.5, z - 0.08, z + 0.08, '#f2f2f2'); } // back at x = 0, against the wall
  });
  prefab('signPlate', 'prop', (P) => P.box(0, 0.012, -0.5, 0.5, -0.5, 0.5, PC.white));     // backing plate for printed signs (scaled)
  prefab('matting', 'prop', (P) => P.box(-0.5, 0.5, 0, 0.012, -0.5, 0.5, '#3b3f44'));      // barrier matting with aluminium inserts (scaled)
  // ---- plants: real leaves (PGeo.foliage), 12-sided pots. plantPot has three looks, chosen by the place it stands at (PROP_LOOKS, 52-props.js) ----
  const potOf = (P, r, h, col) => { // tapered pot with a lip, soil 3 cm below it
    P.lathe(0, 0, [[r * 0.74, 0], [r, h]], col, 12); P.lathe(0, 0, [[r, h], [r - 0.018, h], [r - 0.022, h - 0.04]], col, 12); P.lathe(0, 0, [[r - 0.02, h - 0.035], [0, h - 0.025]], '#4a3527', 12);
  };
  prefab('plantPot', 'prop', (P) => { // upright blades with a pale edge (snake plant)
    potOf(P, 0.19, 0.34, '#d6d6cf'); const R = mulberry32(5);
    P.foliage((leaf) => { for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 0.028 * Math.sqrt(k); leaf(r * Math.cos(a), 0.31, -r * Math.sin(a), a + (R() - 0.5) * 0.9, 1.5 - r * 1.6, 0.16 + R() * 0.2, 0.8 - r * 2.6 - R() * 0.16, 0.027 + R() * 0.006, '#2d4f33', '#5d8d4f', [[0, 0.5], [0.4, 1], [0.8, 0.7], [1, 0]], 0.4, '#a9b45a'); } });
  });
  prefab('plantDragon', 'prop', (P) => { // look 2 of plantPot: three canes with heads of long arching leaves (dragon tree)
    potOf(P, 0.2, 0.35, '#b4694c'); const R = mulberry32(11), H = [[0.4, 0.5, 0.045], [2.5, 0.31, 0.085], [4.5, 0.14, 0.095]].map(([a, h, d]) => [Math.cos(a) * d, 0.32 + h, -Math.sin(a) * d, a]);
    for (const [x, y, z] of H) P.rod(x * 0.5, 0.3, z * 0.5, x, y + 0.02, z, 0.013, '#8f7a5c');
    P.foliage((leaf) => { for (const [x, y, z, a] of H) for (let k = 0; k < 16; k++) { const q = k / 15; leaf(x, y + 0.02 - q * 0.05, z, a + k * 2.4, 1.42 - q * 1.2, 0.8 + q * 0.7, 0.245 + R() * 0.035, 0.0185, k % 4 ? '#356834' : '#47793b', '#78a653', [[0, 0.6], [0.4, 1], [1, 0]]); } });
  });
  prefab('plantLeaf', 'prop', (P) => { // look 3 of plantPot: broad leaves with a midrib on three stems
    potOf(P, 0.185, 0.35, '#4b535a'); const R = mulberry32(23);
    P.foliage((leaf) => {
      for (let s = 0; s < 3; s++) {
        const b = s * 2.1 + 0.3, H = 0.36 + s * 0.13, lean = 0.1, top = [Math.cos(b) * lean, 0.32 + H, -Math.sin(b) * lean], n = 6 + s;
        P.rod(top[0] * 0.3, 0.31, top[2] * 0.3, ...top, 0.0055, '#5b6b3a');
        for (let k = 0; k < n; k++) { const t = 0.14 + 0.86 * (k / (n - 1)), q = 0.3 + 0.7 * t, tip = k === n - 1; leaf(top[0] * q, 0.31 + (H + 0.01) * t, top[2] * q, b + 0.6 + k * 2.4, tip ? 1.2 : 0.75, tip ? 0.6 : 1.35, tip ? 0.17 : 0.235 - t * 0.03 + R() * 0.015, tip ? 0.04 : 0.06, tip ? '#5b9244' : '#2b5a30', tip ? '#9cc468' : k % 3 ? '#4c8840' : '#5f9a4a', [[0, 0], [0.34, 1], [0.72, 0.78], [1, 0]], 0.3); }
      }
    });
  });

  // ---- science (labs and prep rooms) ----
  prefab('labIsland', 'prop', (P) => { // 2.4 x 1.2 student bench, epoxy top, central service spine (gas, power), cupboards both sides
    P.box(-0.54, 0.54, 0.0, 0.1, -1.2, 1.2, PC.dark); P.box(-0.6, 0.6, 0.1, 0.88, -1.2, 1.2, PC.off);
    P.box(-0.62, 0.62, 0.88, 0.92, -1.22, 1.22, PC.epoxy);
    P.box(-0.07, 0.07, 0.92, 1.18, -1.1, 1.1, '#cfd5d8');
    for (const z of [-0.8, -0.27, 0.27, 0.8]) for (const s of [-1, 1]) {
      P.box(s * 0.07, s * 0.075, 1.0, 1.08, z - 0.05, z + 0.05, '#f5f5f5');
      P.rod(s * 0.07, 1.07, z + 0.1, s * 0.12, 1.07, z + 0.1, 0.012, PC.chrome); P.rod(s * 0.12, 1.07, z + 0.1, s * 0.14, 1.035, z + 0.1, 0.008, PC.chrome); // gas tap with hose nozzle
      P.box(s * 0.095, s * 0.11, 1.082, 1.095, z + 0.085, z + 0.115, '#e0a800');
    }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { P.box(s * 0.6, s * 0.605, 0.12, 0.84, -1.18 + k * 0.6, -0.62 + k * 0.6, '#d9ddde'); P.box(s * 0.605, s * 0.62, 0.66, 0.79, -0.69 + k * 0.6 - (k % 2) * 0.42, -0.675 + k * 0.6 - (k % 2) * 0.42, PC.chrome); }
  });
  prefab('labBench', 'prop', (P) => { // 1.2 m perimeter bench module, epoxy top, cupboards with handles (back on wall)
    P.box(0, 0.54, 0, 0.1, -0.6, 0.6, PC.dark); P.box(0, 0.6, 0.1, 0.88, -0.6, 0.6, PC.off); P.box(0, 0.62, 0.88, 0.92, -0.6, 0.6, PC.epoxy);
    P.box(0.6, 0.605, 0.12, 0.84, -0.58, -0.01, '#d9ddde'); P.box(0.6, 0.605, 0.12, 0.84, 0.01, 0.58, '#d9ddde');
    for (const z of [-0.07, 0.07]) P.box(0.605, 0.625, 0.66, 0.79, z - 0.008, z + 0.008, PC.chrome);
    P.box(0, 0.06, 0.92, 1.05, -0.6, 0.6, '#cfd5d8');
  });
  prefab('labSink', 'prop', (P) => { // epoxy sink with swan-neck tap and eye-wash tap (sits in a bench top)
    P.box(0.12, 0.52, 0.88, 0.925, -0.28, 0.28, '#30363b'); P.box(0.17, 0.47, 0.924, 0.926, -0.22, 0.22, '#15191c');
    P.cyl(0.08, 0, 0.018, 0.92, 1.2, PC.chrome, 6); P.rod(0.08, 1.2, 0, 0.26, 1.24, 0, 0.016, PC.chrome); P.rod(0.26, 1.24, 0, 0.3, 1.12, 0, 0.014, PC.chrome);
    P.cyl(0.08, 0.2, 0.014, 0.92, 1.02, '#2e7d32', 6);
  });
  prefab('fumeCupboard', 'prop', (P) => { // 1.5 m fume cupboard, sash raised to working height, extract duct to the roof
    P.box(0, 0.8, 0, 0.9, -0.75, 0.75, PC.off); P.box(0, 0.82, 0.9, 0.95, -0.75, 0.75, PC.epoxy);
    P.box(0, 0.8, 0.95, 2.1, -0.75, -0.68, PC.off); P.box(0, 0.8, 0.95, 2.1, 0.68, 0.75, PC.off); P.box(0, 0.8, 2.1, 2.45, -0.75, 0.75, PC.off);
    P.box(0.78, 0.79, 1.55, 2.1, -0.68, 0.68, '#bcd7df'); P.box(0.76, 0.81, 1.5, 1.55, -0.68, 0.68, PC.steel); P.box(0.81, 0.82, 1.51, 1.54, -0.3, 0.3, PC.chrome);
    P.box(0.1, 0.12, 0.95, 2.1, -0.68, 0.68, '#e9ecec'); P.box(0.8, 0.805, 2.2, 2.4, 0.4, 0.62, '#79b8a6');
    for (const z of [-0.4, -0.2]) { P.rod(0.12, 1.2, z, 0.2, 1.2, z, 0.012, PC.chrome); P.box(0.19, 0.22, 1.18, 1.22, z - 0.02, z + 0.02, '#e0a800'); }
    for (const z of [-0.45, 0.02, 0.04, 0.45]) P.box(0.8, 0.805, 0.1, 0.82, z - 0.006, z + 0.006, PC.grey);
    P.cyl(0.35, 0, 0.16, 2.45, 3.2, PC.grey, 10);
  });
  prefab('eyewash', 'small', (P) => { P.box(0, 0.06, 0, 0.42, -0.16, 0.16, '#11873f'); P.box(0.06, 0.065, 0.28, 0.4, -0.1, 0.1, PC.white); for (const z of [-0.07, 0.07]) P.cyl(0.04, z, 0.035, 0.04, 0.24, '#e8f4fd', 8); });
  prefab('gasStop', 'small', (P) => { P.box(0, 0.04, -0.08, 0.08, -0.08, 0.08, '#f2c200'); P.cylX(0, 0, 0.035, 0.04, 0.07, PC.red, 10); });
  prefab('coshh', 'prop', (P) => { // yellow chemical store: two doors, handles, hazard diamonds, vent
    P.box(0, 0.5, 0, 1.8, -0.45, 0.45, '#f2c200'); P.box(0.5, 0.505, 0.05, 1.75, -0.003, 0.003, PC.dark);
    for (const z of [-0.06, 0.045]) P.box(0.5, 0.52, 0.9, 1.08, z, z + 0.015, PC.dark);
    for (const z of [-0.23, 0.23]) { P.rbox(0.502, 1.4, z, 0.004, 0.17, 0.17, 0, PC.red, Math.PI / 4); P.rbox(0.504, 1.4, z, 0.002, 0.12, 0.12, 0, PC.off, Math.PI / 4); P.box(0.505, 0.506, 1.37, 1.43, z - 0.012, z + 0.012, PC.black); P.box(0.5, 0.503, 0.15, 0.19, z - 0.1, z + 0.1, PC.dark); }
  });
  prefab('labFridge', 'prop', (P) => { P.box(0, 0.6, 0, 0.85, -0.3, 0.3, PC.off); P.box(0.6, 0.62, 0.6, 0.8, 0.18, 0.22, PC.grey); });
  prefab('shelving', 'prop', (P) => { // steel store shelving 1.0 x 0.45 x 2.0 with boxes and bottles
    for (const z of [-0.5, 0.5]) for (const x of [0.02, 0.43]) P.box(x - 0.015, x + 0.015, 0, 2.0, z - 0.015, z + 0.015, PC.steel);
    for (const y of [0.15, 0.6, 1.05, 1.5, 1.95]) P.box(0, 0.45, y - 0.012, y + 0.012, -0.5, 0.5, PC.grey);
    for (let k = 0; k < 6; k++) { const y = [0.162, 0.612, 1.062, 1.512][k % 4], z = -0.4 + (k * 0.153) % 0.8; P.box(0.06, 0.38, y, y + 0.2 + (k % 3) * 0.05, z - 0.08, z + 0.06, ['#c9a86b', '#8fa3b8', '#d0d0cc', '#b5c7a8'][k % 4]); }
  });

  // ---- home economics ----
  prefab('kitchenBay', 'prop', (P) => { // 2.4 m kitchen bay: base units, worktop, sink, cooker with hob, extract hood, wall cupboards
    P.box(0, 0.6, 0.1, 0.88, -1.2, 1.2, PC.off); P.box(0, 0.6, 0, 0.1, -1.2, 1.2, PC.dark);
    P.box(0, 0.62, 0.88, 0.92, -1.2, 1.2, '#7d6a58');
    for (let k = 0; k < 4; k++) P.box(0.6, 0.605, 0.14, 0.84, -1.18 + k * 0.6, -0.62 + k * 0.6, '#e7ecee');
    P.box(0.6, 0.61, 0.2, 0.82, 0.02, 0.58, PC.black); P.box(0.61, 0.62, 0.66, 0.68, 0.1, 0.5, PC.chrome);     // oven
    P.box(0.08, 0.56, 0.92, 0.925, 0.04, 0.56, PC.black);                                                     // hob
    for (const [x, z] of [[0.2, 0.17], [0.2, 0.43], [0.44, 0.17], [0.44, 0.43]]) P.cyl(x, z, 0.07, 0.925, 0.93, '#3a3a3a', 10);
    P.box(0.12, 0.5, 0.86, 0.925, -0.85, -0.35, '#b8bdbf'); P.box(0.15, 0.47, 0.924, 0.926, -0.82, -0.38, '#6e7477');   // sink
    P.cyl(0.08, -0.6, 0.016, 0.92, 1.15, PC.chrome, 6); P.rod(0.08, 1.15, -0.6, 0.25, 1.17, -0.6, 0.014, PC.chrome);
    P.box(0.05, 0.55, 1.62, 1.72, 0.02, 0.58, PC.steel); P.box(0.0, 0.22, 1.72, 2.4, 0.2, 0.4, PC.steel);        // hood + duct
    P.box(0, 0.35, 1.5, 2.2, -1.2, -0.02, PC.off); for (let k = 0; k < 2; k++) P.box(0.35, 0.355, 1.52, 2.18, -1.18 + k * 0.59, -0.62 + k * 0.59, '#e7ecee');
    P.box(0, 0.02, 0.92, 1.5, -1.2, 1.2, '#dfe6e8');                                                         // splashback
  });
  prefab('fridge', 'prop', (P) => { P.box(0, 0.65, 0, 1.85, -0.3, 0.3, PC.off); P.box(0.65, 0.655, 1.2, 1.22, -0.29, 0.29, PC.grey); for (const y of [0.9, 1.5]) P.box(0.65, 0.68, y, y + 0.25, 0.22, 0.25, PC.grey); });
  prefab('washer', 'prop', (P) => { P.box(0, 0.6, 0, 0.85, -0.3, 0.3, PC.off); P.cylX(0.42, 0.0, 0.19, 0.6, 0.63, '#a7b4ba', 16); P.cylX(0.42, 0.0, 0.14, 0.62, 0.64, '#2f3b43', 16); P.box(0.6, 0.61, 0.72, 0.8, -0.25, 0.1, PC.grey); });
  prefab('microwave', 'small', (P) => { P.box(0, 0.38, 0, 0.28, -0.25, 0.25, PC.off); P.box(0.38, 0.385, 0.04, 0.24, -0.22, 0.1, PC.black); P.box(0.38, 0.385, 0.04, 0.24, 0.13, 0.22, PC.grey); });
  prefab('boiler', 'small', (P) => { P.box(0, 0.2, 0, 0.42, -0.2, 0.2, PC.chrome); P.box(0.2, 0.205, 0.05, 0.1, -0.15, 0.15, PC.black); P.box(0.2, 0.24, 0.004, 0.024, -0.008, 0.008, PC.chrome); P.cyl(0.24, 0, 0.012, -0.05, 0.03, PC.black, 6); }); // wall-mounted water boiler
  prefab('kettle', 'small', (P) => { // jug kettle with spout, handle and base
    P.cyl(0, 0, 0.085, 0, 0.025, PC.dark, 8); P.lathe(0, 0, [[0.08, 0.025], [0.075, 0.15], [0.06, 0.205], [0, 0.22]], PC.off, 8);
    P.rod(0.05, 0.17, 0, 0.095, 0.2, 0, 0.018, PC.off); P.pipe([[-0.055, 0.19, 0], [-0.105, 0.185, 0], [-0.105, 0.07, 0], [-0.07, 0.06, 0]], 0.012, PC.dark);
  });
  prefab('dishwasher', 'prop', (P) => { P.box(0.05, 0.55, 0, 0.1, -0.3, 0.3, PC.dark); P.box(0, 0.6, 0.1, 0.85, -0.3, 0.3, PC.off); P.box(0.6, 0.605, 0.75, 0.82, -0.25, 0.25, PC.grey); });
  prefab('kitchenUnit', 'prop', (P) => { // 1.2 m base units, worktop and wall cupboard (no sink): the rest of a kitchen run
    P.box(0, 0.55, 0, 0.1, -0.6, 0.6, PC.dark); P.box(0, 0.6, 0.1, 0.88, -0.6, 0.6, PC.off); P.box(0, 0.62, 0.88, 0.92, -0.6, 0.6, '#7d6a58');
    P.box(0.6, 0.605, 0.72, 0.84, -0.58, 0.58, '#e7ecee'); P.box(0.6, 0.605, 0.14, 0.7, -0.58, -0.01, '#e7ecee'); P.box(0.6, 0.605, 0.14, 0.7, 0.01, 0.58, '#e7ecee');
    P.box(0, 0.35, 1.45, 2.15, -0.6, 0.6, PC.off); P.box(0.35, 0.355, 1.47, 2.13, -0.58, 0.58, '#e7ecee');
  });
  prefab('kitchenRun', 'prop', (P) => { // 1.2 m staff / SEN kitchen unit with sink, worktop and wall cupboard
    P.box(0, 0.55, 0, 0.1, -0.6, 0.6, PC.dark); P.box(0, 0.6, 0.1, 0.88, -0.6, 0.6, PC.off); P.box(0, 0.62, 0.88, 0.92, -0.6, 0.6, '#7d6a58');
    P.box(0.12, 0.5, 0.86, 0.925, -0.45, 0.05, '#b8bdbf'); P.cyl(0.08, -0.2, 0.016, 0.92, 1.12, PC.chrome, 6); P.rod(0.08, 1.12, -0.2, 0.25, 1.14, -0.2, 0.014, PC.chrome);
    P.box(0.6, 0.605, 0.14, 0.84, -0.58, -0.01, '#e7ecee'); P.box(0.6, 0.605, 0.14, 0.84, 0.01, 0.58, '#e7ecee');
    P.box(0, 0.35, 1.45, 2.15, -0.6, 0.6, PC.off); P.box(0.35, 0.355, 1.47, 2.13, -0.58, 0.58, '#e7ecee');
  });

  // ---- art ----
  prefab('easel', 'prop', (P) => { // easel: two front legs and a back leg to one head, a ledge with a lip, the board leaning on the legs
    for (const s of [-1, 1]) P.rod(0.25, 0.012, s * 0.3, 0.03, 1.66, s * 0.022, 0.018, PC.oak); P.rod(-0.35, 0.012, 0, 0.0, 1.62, 0, 0.016, PC.oak);
    P.box(-0.012, 0.048, 1.58, 1.7, -0.045, 0.045, PC.oak); P.box(0.11, 0.2, 0.79, 0.815, -0.35, 0.35, PC.oak); P.box(0.19, 0.2, 0.815, 0.83, -0.35, 0.35, PC.oak);
    P.rbox(0.13, 1.103, 0, 0.018, 0.58, 0.46, 0, PC.white, 0, 0.1325);
  });
  prefab('dryRack', 'prop', (P) => { P.box(-0.28, 0.28, 0, 1.6, -0.33, -0.3, PC.frame); P.box(-0.28, 0.28, 0, 1.6, 0.3, 0.33, PC.frame); for (let k = 0; k < 18; k++) P.box(-0.27, 0.27, 0.2 + k * 0.075, 0.205 + k * 0.075, -0.3, 0.3, PC.chrome); for (let k = 0; k < 6; k++) P.box(-0.2, 0.2, 0.207 + k * 0.225, 0.21 + k * 0.225, -0.28, 0.28, ['#f4e3c1', '#cde0f0', '#f6d3d3'][k % 3]); });
  prefab('planChest', 'prop', (P) => { P.box(0, 0.9, 0, 0.75, -0.65, 0.65, PC.oak); for (let k = 0; k < 6; k++) P.box(0.9, 0.905, 0.07 + k * 0.115, 0.165 + k * 0.115, -0.6, 0.6, PC.ply); for (let k = 0; k < 6; k++) P.box(0.905, 0.92, 0.1 + k * 0.115, 0.13 + k * 0.115, -0.1, 0.1, PC.chrome); });
  prefab('artSink', 'prop', (P) => { P.box(0, 0.6, 0, 0.82, -0.6, 0.6, PC.off); for (const z of [-0.3, 0.3]) { P.box(0.05, 0.605, 0.62, 0.9, z - 0.27, z + 0.27, PC.ceramic); P.box(0.1, 0.55, 0.899, 0.901, z - 0.22, z + 0.22, '#c3c9c9'); P.cyl(0.08, z, 0.016, 0.9, 1.12, PC.chrome, 6); P.rod(0.08, 1.12, z, 0.25, 1.14, z, 0.014, PC.chrome); } });
  prefab('kiln', 'prop', (P) => { // front-loading electric kiln (900 x 700) inside a protective mesh cage
    P.box(-0.35, 0.35, 0.1, 1.2, -0.45, 0.45, '#9aa1a6'); P.box(0.35, 0.37, 0.25, 1.1, -0.4, 0.4, '#8a9196'); P.box(0.37, 0.39, 0.6, 0.75, 0.32, 0.38, PC.dark);
    P.box(-0.3, 0.3, 0, 0.1, -0.4, 0.4, PC.dark); P.box(0.36, 0.4, 1.0, 1.15, -0.42, -0.25, PC.black);
    for (const [x, z] of [[-0.55, -0.65], [-0.55, 0.65], [0.6, -0.65], [0.6, 0.65]]) P.box(x - 0.02, x + 0.02, 0, 1.9, z - 0.02, z + 0.02, PC.frame);
    for (const y of [0.05, 0.95, 1.88]) { P.box(-0.55, 0.6, y, y + 0.02, -0.67, -0.63, PC.frame); P.box(-0.55, 0.6, y, y + 0.02, 0.63, 0.67, PC.frame); P.box(-0.57, -0.53, y, y + 0.02, -0.65, 0.65, PC.frame); }
    P.box(-0.55, 0.6, 1.9, 1.92, -0.65, 0.65, '#59606a');
  });
  prefab('wheel', 'prop', (P) => { // potter's wheel: tray, wheel head with a thrown pot, seat
    P.slab(-0.28, 0.28, 0.06, 0.45, -0.28, 0.28, 0.06, PC.grey); for (const [x, z] of [[0.22, 0.22], [0.22, -0.22], [-0.22, 0.22], [-0.22, -0.22]]) P.cyl(x, z, 0.025, 0, 0.06, PC.black, 6);
    P.lathe(0, 0, [[0.24, 0.45], [0.27, 0.53], [0.25, 0.53], [0.22, 0.46]], '#6d767b', 14); P.cyl(0, 0, 0.17, 0.45, 0.49, '#b8bdbf', 14);
    P.lathe(0, 0, [[0, 0.49], [0.07, 0.49], [0.095, 0.54], [0.065, 0.6], [0.055, 0.6], [0.075, 0.54], [0.05, 0.51], [0, 0.51]], '#b07a52', 10);
    P.slab(-0.55, -0.34, 0.36, 0.42, -0.2, 0.2, 0.05, PC.dark); for (const z of [-0.14, 0.14]) P.rod(-0.45, 0, z * 1.2, -0.45, 0.36, z, 0.018, PC.steel);
  });

  // ---- technology, construction studies and engineering ----
  prefab('workbench', 'prop', (P) => { // 2.4 x 1.2 woodwork bench: beech top, two vices each side, steel frame, under-shelf
    P.box(-0.6, 0.6, 0.82, 0.88, -1.2, 1.2, PC.beech);
    for (const [x, z] of [[0.5, 1.1], [0.5, -1.1], [-0.5, 1.1], [-0.5, -1.1]]) P.box(x - 0.03, x + 0.03, 0, 0.82, z - 0.03, z + 0.03, PC.frame);
    P.box(-0.55, 0.55, 0.18, 0.21, -1.15, 1.15, PC.frame); P.box(-0.5, 0.5, 0.21, 0.23, -1.1, 1.1, PC.ply);
    for (const s of [-1, 1]) for (const z of [-0.6, 0.6]) { P.box(s * 0.6, s * 0.68, 0.7, 0.88, z - 0.17, z + 0.17, PC.beech); P.rod(s * 0.68, 0.79, z, s * 0.8, 0.79, z, 0.012, PC.steel); P.box(s * 0.6 - 0.02, s * 0.6 + 0.02, 0.8, 0.85, z - 0.2, z + 0.2, PC.steel); }
  });
  prefab('pillarDrill', 'prop', (P) => { // bench-height pillar drill: cast base, column, slotted table, head, chuck and feed levers
    P.slab(-0.25, 0.25, 0, 0.05, -0.2, 0.2, 0.06, PC.dark); P.cyl(-0.12, 0, 0.045, 0.05, 1.65, PC.steel, 8);
    P.slab(-0.12, 0.25, 0.75, 0.79, -0.17, 0.17, 0.05, '#566a6e'); P.cyl(-0.12, 0, 0.07, 0.7, 0.8, '#3f6f5f', 8);
    P.slab(-0.2, 0.22, 1.4, 1.62, -0.15, 0.15, 0.06, '#3f6f5f'); P.slab(-0.18, 0.3, 1.62, 1.75, -0.11, 0.11, 0.08, '#566a6e');
    P.cyl(0.12, 0, 0.04, 1.32, 1.4, PC.chrome, 8); P.cyl(0.12, 0, 0.022, 1.24, 1.32, PC.steel, 6); P.rod(0.12, 1.24, 0, 0.12, 1.12, 0, 0.006, PC.chrome);
    P.cylZ(0.05, 1.48, 0.03, -0.2, -0.15, PC.steel); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2 + 0.5; P.rod(0.05, 1.48, -0.19, 0.05 + Math.cos(a) * 0.14, 1.48 + Math.sin(a) * 0.14, -0.19, 0.008, PC.chrome); P.sph(0.05 + Math.cos(a) * 0.14, 1.48 + Math.sin(a) * 0.14, -0.19, 0.022, PC.black, 1, 1, 1, 6, 4); }
    P.box(0.22, 0.235, 1.48, 1.56, -0.06, -0.01, '#2e7d32'); P.box(0.22, 0.24, 1.48, 1.56, 0.02, 0.07, PC.red);
  });
  prefab('bandsaw', 'prop', (P) => { // floor bandsaw: cabinet, table, two wheel housings, guarded blade
    P.slab(-0.3, 0.3, 0, 0.9, -0.25, 0.25, 0.05, '#3f6f5f'); P.slab(-0.35, 0.35, 0.9, 0.95, -0.35, 0.35, 0.03, '#566a6e');
    P.box(-0.2, 0.2, 0.95, 1.65, -0.32, -0.12, '#3f6f5f'); P.slab(-0.21, 0.21, 1.6, 1.85, -0.33, 0.13, 0.11, '#3f6f5f', 'x', 2);
    P.box(-0.004, 0.004, 0.95, 1.6, -0.006, 0.006, PC.chrome); P.box(-0.03, 0.03, 1.28, 1.6, -0.035, -0.01, PC.dark); P.box(-0.035, 0.035, 1.24, 1.3, -0.04, 0.03, PC.steel);
    P.torus(0.33, 0.62, -0.12, 0.08, 0.012, PC.black, 10, 0, Math.PI / 2); P.rod(0.3, 0.62, -0.12, 0.34, 0.62, -0.12, 0.02, PC.steel); P.rod(0.33, 0.54, -0.12, 0.33, 0.7, -0.12, 0.008, PC.black); P.rod(0.33, 0.62, -0.2, 0.33, 0.62, -0.04, 0.008, PC.black);
    P.box(0.3, 0.33, 0.6, 0.7, 0.1, 0.16, PC.red); P.box(0.3, 0.32, 0.72, 0.78, 0.1, 0.16, '#2e7d32'); P.box(0.3, 0.305, 0.15, 0.5, -0.18, 0.18, '#35604f');
  });
  prefab('lathe', 'prop', (P) => { // woodturning lathe: stand, bed bars, headstock, tailstock with handwheel, tool rest
    for (const z of [-0.9, 0.7]) { P.box(-0.2, 0.2, 0.04, 0.85, z + 0.03, z + 0.17, '#3f6f5f'); P.box(-0.25, 0.25, 0, 0.04, z, z + 0.2, PC.dark); }
    for (const x of [-0.08, 0.08]) P.box(x - 0.025, x + 0.025, 0.85, 0.92, -0.95, 0.95, '#566a6e');
    P.slab(-0.15, 0.15, 0.92, 1.18, -0.95, -0.6, 0.06, '#3f6f5f', 'z'); P.box(-0.07, 0.07, 0.92, 1.09, 0.6, 0.78, '#3f6f5f');
    P.cylZ(0, 1.05, 0.03, -0.6, -0.52, PC.chrome); P.cylZ(0, 1.05, 0.05, -0.52, 0.52, '#b07a52', 10); P.cylZ(0, 1.05, 0.02, 0.52, 0.6, PC.chrome);
    P.torus(0, 1.05, 0.83, 0.07, 0.01, PC.black, 10, 0); P.rod(0, 1.05, 0.78, 0, 1.05, 0.84, 0.015, PC.chrome); P.rod(-0.07, 1.05, 0.83, 0.07, 1.05, 0.83, 0.007, PC.black); P.rod(0, 0.98, 0.83, 0, 1.12, 0.83, 0.007, PC.black);
    P.box(0.05, 0.17, 0.92, 0.97, -0.12, 0.0, PC.dark); P.box(0.09, 0.11, 0.97, 1.03, -0.2, 0.14, PC.steel);
    P.box(0.15, 0.17, 1.0, 1.06, -0.85, -0.79, '#2e7d32'); P.box(0.15, 0.18, 1.0, 1.06, -0.75, -0.69, PC.red);
  });
  prefab('sander', 'prop', (P) => { // disc sander on a cabinet stand with a tilting table and dust port
    P.slab(-0.25, 0.25, 0, 0.85, -0.25, 0.25, 0.04, '#3f6f5f'); P.box(-0.3, 0.3, 0.85, 0.93, -0.4, 0.4, '#566a6e');
    P.cylX(1.15, -0.2, 0.2, 0.0, 0.06, '#c7a56a', 16); P.cylX(1.15, -0.2, 0.215, -0.04, 0.0, PC.dark, 16);
    P.box(0.06, 0.24, 1.0, 1.025, -0.4, 0.0, PC.steel); P.box(0.06, 0.1, 0.93, 1.0, -0.22, -0.18, PC.steel);
    P.slab(-0.22, 0.1, 0.93, 1.25, 0.02, 0.4, 0.07, '#3f6f5f', 'z'); P.cylZ(-0.06, 1.1, 0.04, 0.4, 0.42, PC.dark);
    P.box(0.25, 0.27, 0.6, 0.7, 0.1, 0.16, PC.red); P.box(0.25, 0.265, 0.72, 0.78, 0.1, 0.16, '#2e7d32');
  });
  prefab('metalLathe', 'prop', (P) => { // centre lathe: cabinet bases, chip tray, bed, headstock with chuck, saddle and handwheels
    for (const z of [-1.0, 0.55]) P.box(-0.26, 0.26, 0, 0.76, z, z + 0.45, '#4d5f73'); P.box(-0.3, 0.3, 0.76, 0.8, -1.0, 1.0, PC.steel);
    for (const x of [-0.08, 0.08]) P.box(x - 0.03, x + 0.03, 0.8, 0.95, -0.55, 1.0, '#5f7386');
    P.slab(-0.25, 0.25, 0.8, 1.35, -1.0, -0.55, 0.05, '#4d5f73', 'z'); P.cylZ(0, 1.1, 0.1, -0.55, -0.45, '#9aa1a6', 12); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; P.box(Math.cos(a) * 0.05 - 0.015, Math.cos(a) * 0.05 + 0.015, 1.085 + Math.sin(a) * 0.05, 1.115 + Math.sin(a) * 0.05, -0.45, -0.41, PC.dark); }
    P.box(-0.14, 0.2, 0.95, 1.02, -0.15, 0.1, '#4d5f73'); P.box(-0.03, 0.05, 1.02, 1.12, -0.07, 0.01, PC.dark); P.box(0.2, 0.26, 0.82, 0.98, -0.17, 0.12, '#4d5f73');
    P.box(-0.1, 0.1, 0.95, 1.14, 0.65, 0.85, '#4d5f73'); P.cylZ(0, 1.1, 0.025, 0.5, 0.65, PC.chrome);
    for (const [x, y, z] of [[0.3, 0.9, -0.06], [0.0, 1.1, 0.9]]) { P.rod(x, y - 0.07, z, x, y + 0.07, z, 0.007, PC.black); if (x) { P.torus(x, y, z, 0.07, 0.01, PC.black, 10, 0, Math.PI / 2); P.rod(0.26, y, z, 0.31, y, z, 0.012, PC.chrome); P.rod(x, y, z - 0.07, x, y, z + 0.07, 0.007, PC.black); } else { P.torus(x, y, z, 0.07, 0.01, PC.black, 10, 0); P.rod(x, y, 0.85, x, y, 0.9, 0.012, PC.chrome); P.rod(x - 0.07, y, z, x + 0.07, y, z, 0.007, PC.black); } }
    P.box(0.25, 0.27, 1.18, 1.26, -0.92, -0.84, '#2e7d32'); P.box(0.25, 0.28, 1.18, 1.26, -0.8, -0.72, PC.red);
  });
  prefab('hearth', 'prop', (P) => { // brazing hearth with extract hood (engineering hot-metal area)
    P.box(-0.45, 0.45, 0, 0.85, -0.6, 0.6, '#4d5f73'); P.box(-0.45, 0.45, 0.85, 0.95, -0.6, 0.6, '#8a6d5a');
    for (let k = 0; k < 10; k++) P.box(-0.35 + (k % 5) * 0.16, -0.25 + (k % 5) * 0.16, 0.95, 1.0, -0.45 + Math.floor(k / 5) * 0.4, -0.15 + Math.floor(k / 5) * 0.4, '#c7b8a4');
    P.box(-0.5, -0.45, 0.95, 1.8, -0.6, 0.6, '#59606a'); P.box(-0.5, 0.45, 1.8, 2.1, -0.65, 0.65, PC.steel); P.cyl(-0.1, 0, 0.15, 2.1, 3.0, PC.grey, 10);
  });
  prefab('dustUnit', 'prop', (P) => { // central dust collector: fan, cyclone and bins
    P.cyl(0, 0, 0.42, 0.95, 2.4, '#6f8c5a', 14); P.cyl(0, 0, 0.42, 0.55, 0.95, '#6f8c5a', 14, 0.15); P.cyl(0, 0, 0.32, 0, 0.55, PC.dark, 12);
    P.box(-0.3, 0.3, 2.4, 2.8, -0.3, 0.3, PC.grey); P.cyl(0, 0, 0.15, 2.8, 3.1, PC.grey, 10);
  });
  prefab('duct', 'prop', (P) => P.cylX(0, 0, 0.15, -0.5, 0.5, '#b8bfc4', 10));           // galvanised extract duct, 1 m (scaled along x)
  prefab('ductDrop', 'prop', (P) => P.cyl(0, 0, 0.08, 0, 1, '#b8bfc4', 8));              // vertical drop, 1 m (scaled in y)
  prefab('toolBoard', 'prop', (P) => { // shadow board with hand tools
    P.box(0, 0.02, 0, 1.0, -0.9, 0.9, '#e9e4d6');
    for (let k = 0; k < 12; k++) { const z = -0.75 + (k % 6) * 0.3, y = k < 6 ? 0.65 : 0.25; P.box(0.02, 0.035, y, y + 0.22, z - 0.03, z + 0.03, PC.dark); P.box(0.02, 0.04, y + 0.18, y + 0.24, z - 0.06, z + 0.06, ['#c62828', '#455a64', '#b07a52'][k % 3]); }
  });
  prefab('timberRack', 'prop', (P) => { P.box(0, 0.06, 0, 2.2, -1.2, 1.2, PC.frame); for (let k = 0; k < 4; k++) { const y = 0.4 + k * 0.5; for (const z of [-1, 0, 1]) P.box(0.06, 0.5, y - 0.03, y, z - 0.03, z + 0.03, PC.frame); for (let b = 0; b < 4; b++) P.box(0.1 + b * 0.09, 0.18 + b * 0.09, y, y + 0.05 + (b % 2) * 0.03, -1.15, 1.15, ['#d8b787', '#c9a370', '#e0c79b'][(b + k) % 3]); } });
  prefab('weldScreen', 'prop', (P) => { P.box(-0.02, 0.02, 0.05, 1.9, -0.9, 0.9, '#6d2a24'); for (const z of [-0.9, 0.9]) { P.box(-0.25, 0.25, 0, 0.04, z - 0.03, z + 0.03, PC.frame); P.box(-0.025, 0.025, 0, 1.95, z - 0.025, z + 0.025, PC.frame); } });
  prefab('eStop', 'small', (P) => { P.box(0, 0.06, -0.06, 0.06, -0.06, 0.06, '#f2c200'); P.cylX(0, 0, 0.035, 0.06, 0.1, PC.red, 10); });

  // ---- music ----
  prefab('piano', 'prop', (P) => { // upright piano: lid, fallboard, keyboard with black keys in twos and threes, pedals
    const C = '#1a1514';
    P.box(-0.3, 0.3, 0.04, 1.21, -0.73, 0.73, C); P.slab(-0.32, 0.33, 1.21, 1.25, -0.75, 0.75, 0.02, '#241b19');
    P.box(0.3, 0.55, 0.72, 0.77, -0.7, 0.7, C); P.box(0.3, 0.52, 0.77, 0.788, -0.66, 0.66, PC.off);
    for (let k = 0; k < 29; k++) if (![2, 6].includes(k % 7)) P.box(0.32, 0.43, 0.788, 0.8, -0.645 + k * 0.0445, -0.625 + k * 0.0445, PC.black);
    for (const z of [-0.685, 0.685]) { P.box(0.3, 0.55, 0.77, 0.83, z - 0.025, z + 0.025, C); P.box(0.47, 0.53, 0.06, 0.72, z - 0.025, z + 0.025, C); P.box(0.3, 0.55, 0, 0.06, z - 0.045, z + 0.045, C); }
    P.box(0.3, 0.31, 0.86, 1.12, -0.6, 0.6, '#241b19'); P.box(0.3, 0.36, 0.86, 0.875, -0.4, 0.4, C);
    for (const z of [-0.09, 0, 0.09]) P.box(0.3, 0.36, 0.08, 0.095, z - 0.015, z + 0.015, '#d4af37');
  });
  prefab('keyboard', 'prop', (P) => { // stage piano of 61 keys on an X stand, the player on the +x side
    for (const s of [-1, 1]) { P.rod(s * 0.02, 0.03, s * 0.42, s * 0.02, 0.75, -s * 0.42, 0.016, PC.black); P.box(-0.2, 0.2, 0, 0.03, s * 0.42 - 0.015, s * 0.42 + 0.015, PC.black); P.box(-0.17, 0.17, 0.735, 0.76, s * 0.42 - 0.015, s * 0.42 + 0.015, PC.black); }
    P.box(-0.2, 0.2, 0.76, 0.82, -0.6, 0.6, PC.black); P.slab(-0.2, 0.03, 0.82, 0.868, -0.6, 0.6, 0.02, PC.black, 'z'); for (const s of [-1, 1]) P.box(0.03, 0.2, 0.82, 0.845, s * 0.6, s * 0.43, PC.black);
    P.box(0.04, 0.195, 0.82, 0.838, -0.43, 0.43, PC.off);
    const top = (x0, x1, z0, z1, y, c) => P.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], c, [0, 1, 0]);
    for (let k = 1; k < 36; k++) { const z = 0.43 - k * 0.02389; top(0.04, 0.1955, z - 0.0009, z + 0.0009, 0.8385, '#6b6f72'); if (![0, 3].includes(k % 7)) { P.quad([[0.13, 0.838, z - 0.006], [0.13, 0.838, z + 0.006], [0.126, 0.848, z + 0.006], [0.126, 0.848, z - 0.006]], PC.black, [1, 0, 0]); top(0.04, 0.126, z - 0.006, z + 0.006, 0.848, PC.black); for (const s of [-1, 1]) P.quad([[0.04, 0.838, z + s * 0.006], [0.13, 0.838, z + s * 0.006], [0.126, 0.848, z + s * 0.006], [0.04, 0.848, z + s * 0.006]], PC.black, [0, 0, s]); } }
    top(-0.13, -0.03, -0.09, 0.09, 0.8688, '#4a6f86'); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) top(-0.1, -0.07, s * (0.15 + k * 0.05) - 0.014, s * (0.15 + k * 0.05) + 0.014, 0.8688, k % 3 ? '#565c61' : '#c62828');
  });
  prefab('drumkit', 'prop', (P) => { // five-drum kit, the player on the -x side: every drum on its own legs, the two toms on the post of the bass drum
    const RED = '#b0262f', C = PC.chrome;
    const drum = (Q, r, h, y = 0) => { Q.lathe(0, 0, [[0, y - h], [r, y - h], [r, y]], RED, 12); Q.lathe(0, 0, [[r + 0.006, y - 0.022], [r + 0.006, y + 0.004], [r - 0.01, y + 0.004]], C, 12); Q.lathe(0, 0, [[r - 0.01, y], [0, y]], '#f3f1ea', 12); };
    const tripod = (x, z, y0, y1, reach, a0 = 0) => { P.rod(x, 0.04, z, x, y1, z, 0.012, C); for (let k = 0; k < 3; k++) { const a = a0 + (k / 3) * Math.PI * 2; P.rod(x, y0, z, x + Math.cos(a) * reach, 0.009, z + Math.sin(a) * reach, 0.01, C); } };
    const cymbal = (x, y, z, r, tilt = 0) => P.sub(x, y, z, tilt, 0, 0, (Q) => { Q.lathe(0, 0, [[0, -0.003], [r, -0.003], [0.042, 0.014], [0.026, 0.032], [0, 0.035]], '#d4af37', 12); });
    P.turnX(0.29, 0, [[0.27, -0.2], [0.27, 0.2]], RED, 16); for (const s of [-1, 1]) { P.turnX(0.29, 0, s > 0 ? [[0.27, 0.19], [0.29, 0.19], [0.29, 0.225], [0.262, 0.225], [0.262, 0.212]] : [[0.262, -0.212], [0.262, -0.225], [0.29, -0.225], [0.29, -0.19], [0.27, -0.19]], '#241a18', 16); P.rod(0.12, 0.2, s * 0.24, 0.24, 0.008, s * 0.36, 0.01, C); }
    P.disc(0.212, 0.29, 0, 0.262, '#f3f1ea', 16); P.disc(0.213, 0.29, 0, 0.09, RED, 12); P.turnX(0.29, 0, [[0, -0.212], [0.262, -0.212]], '#e5e2d8', 16); // front head, crest, beater head
    P.box(-0.44, -0.23, 0, 0.018, -0.045, 0.045, C); P.sub(-0.33, 0.045, 0, 0.22, 0, 0, (Q) => Q.box(-0.12, 0.1, 0, 0.012, -0.04, 0.04, C)); P.rod(-0.24, 0.018, 0, -0.235, 0.22, 0, 0.01, C); // pedal
    P.rod(-0.02, 0.55, 0, -0.02, 0.84, 0, 0.016, C); // tom post with an arm to each side
    for (const s of [-1, 1]) { P.rod(-0.02, 0.8, 0, 0.0, 0.8, s * 0.06, 0.012, C); P.sub(-0.01, 0.89, s * 0.185, 0.24, 0, 0, (Q) => drum(Q, 0.13, 0.19)); }
    P.sub(-0.24, 0.66, -0.34, 0.06, 0, 0, (Q) => drum(Q, 0.178, 0.14)); tripod(-0.24, -0.34, 0.24, 0.52, 0.2, 0.4); for (let k = 0; k < 3; k++) { const a = 0.4 + (k / 3) * Math.PI * 2; P.rod(-0.24, 0.44, -0.34, -0.24 + Math.cos(a) * 0.17, 0.53, -0.34 + Math.sin(a) * 0.17, 0.009, C); } // snare on its basket
    P.sub(-0.27, 0.66, 0.46, 0.05, 0, 0, (Q) => drum(Q, 0.2, 0.38)); for (let k = 0; k < 3; k++) { const a = 0.5 + (k / 3) * Math.PI * 2; P.rod(-0.27 + Math.cos(a) * 0.206, 0.5, 0.46 + Math.sin(a) * 0.206, -0.27 + Math.cos(a) * 0.23, 0.006, 0.46 + Math.sin(a) * 0.23, 0.009, C); } // floor tom on three legs
    tripod(-0.1, -0.68, 0.22, 0.95, 0.19); cymbal(-0.1, 0.9, -0.68, 0.17); cymbal(-0.1, 0.865, -0.68, 0.17); // hi-hat
    tripod(0.3, -0.5, 0.26, 1.215, 0.24, 0.6); cymbal(0.3, 1.2, -0.5, 0.2, 0.16); tripod(0.2, 0.62, 0.26, 1.115, 0.24, 0.2); cymbal(0.2, 1.1, 0.62, 0.24, 0.12);
    tripod(-0.56, 0, 0.2, 0.47, 0.2, 0.3); P.lathe(-0.56, 0, [[0, 0.46], [0.15, 0.46], [0.17, 0.49], [0.165, 0.53], [0, 0.54]], PC.black, 12); // stool
  });
  prefab('guitar', 'prop', (P) => { // acoustic guitar on an A-frame stand
    P.pipe([[-0.12, 0.006, -0.1], [0, 0.3, 0], [-0.12, 0.006, 0.1]], 0.01, PC.black); P.rod(0, 0.3, 0, 0.11, 0.006, 0, 0.01, PC.black); P.box(-0.02, 0.1, 0.25, 0.27, -0.09, 0.09, PC.black);
    const half = [[0, 0.27], [0.11, 0.28], [0.17, 0.34], [0.18, 0.42], [0.14, 0.5], [0.11, 0.56], [0.135, 0.63], [0.13, 0.7], [0.08, 0.755], [0, 0.765]];
    for (let i = 1; i < half.length; i++) { const [[w0, y0], [w1, y1]] = [half[i - 1], half[i]]; P.loft([[y0, Math.max(w0, 0.004)], [y1, Math.max(w1, 0.004)]].map(([y, w]) => [[0.0, y, -w], [0.095, y, -w], [0.095, y, w], [0.0, y, w]]), '#a5652e'); }
    P.disc(0.0955, 0.6, 0, 0.045, '#241710', 12); P.box(0.095, 0.103, 0.39, 0.41, -0.07, 0.07, '#3b2a1e');
    P.box(0.07, 0.1, 0.7, 1.12, -0.025, 0.025, '#3b2a1e'); P.box(0.065, 0.085, 1.12, 1.25, -0.038, 0.038, '#a5652e');
    for (const y of [1.14, 1.18, 1.22]) for (const s of [-1, 1]) P.box(0.068, 0.082, y, y + 0.014, s * 0.038, s * 0.055, PC.chrome);
    for (const z of [-0.012, 0, 0.012]) P.rod(0.106, 0.4, z, 0.104, 1.12, z, 0.0012, PC.chrome);
  });
  prefab('musicStand', 'prop', (P) => { // folding feet, pole, a bracket that carries the desk
    P.cyl(0, 0, 0.012, 0.02, 1.17, PC.black, 5); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; P.rod(0, 0.14, 0, Math.cos(a) * 0.25, 0.007, Math.sin(a) * 0.25, 0.008, PC.black); }
    P.box(-0.016, 0.038, 1.13, 1.18, -0.022, 0.022, PC.black); P.rbox(0.03, 1.2, 0, 0.012, 0.3, 0.48, 0, PC.black, 0, 0.3); P.rbox(0.092, 1.063, 0, 0.05, 0.01, 0.48, 0, PC.black, 0, 0.3);
  });
  prefab('amp', 'prop', (P) => { P.box(-0.15, 0.15, 0, 0.55, -0.3, 0.3, PC.black); P.box(0.15, 0.155, 0.05, 0.45, -0.26, 0.26, '#3a3a3a'); P.box(0.0, 0.16, 0.47, 0.53, -0.26, 0.26, '#c9a04a'); });

  // ---- library ----
  prefab('displayStand', 'prop', (P) => { // double-sided book display: two boards leaning on each other, a ledge with a lip under each row of books
    for (const s of [-1, 1]) P.sub(s * 0.18, 0.75, 0, s * 0.22, 0, 0, (Q) => {
      Q.box(-0.015, 0.015, -0.765, 0.75, -0.45, 0.45, PC.oak);
      for (let k = 0; k < 3; k++) {
        const y = -0.56 + k * 0.43;
        Q.box(s * 0.015, s * 0.07, y - 0.016, y, -0.43, 0.43, PC.beech); Q.box(s * 0.06, s * 0.07, y, y + 0.02, -0.43, 0.43, PC.beech);
        for (let j = 0; j < 3; j++) {
          const z = -0.28 + j * 0.28, i = (k * 3 + j * 2 + (s > 0 ? 0 : 4)) % 7, h = 0.24 + (i % 3) * 0.025, w = 0.085 + (i % 2) * 0.012, x = s * 0.0424;
          Q.box(s * 0.0155, s * 0.04, y, y + h, z - w, z + w, '#efe9da'); Q.box(s * 0.04, s * 0.042, y, y + h, z - w, z + w, ['#2f5d7c', '#c49a3a', '#8c2f39', '#3f6b45', '#5b4a7a', '#d9d4c6', '#1f7f86'][i]);
          for (const [a, b, c, d] of [[0.72, 0.84, 0.7, 0], [0.62, 0.66, 0.5, 0], [0.16, 0.5, 0.62, 1]]) Q.quad([[x, y + h * a, z - w * c], [x, y + h * b, z - w * c], [x, y + h * b, z + w * c], [x, y + h * a, z + w * c]], d ? ['#e0c98a', '#4a7f9c', '#d98f5a', '#cfe0ea'][(i + k) % 4] : i === 5 ? '#33383c' : '#f7f3e6', [s, 0, 0]);
        }
      }
    });
    P.box(-0.04, 0.04, 1.472, 1.49, -0.45, 0.45, PC.oak); for (const z of [-0.38, 0.38]) P.box(-0.27, 0.27, 0.3, 0.33, z - 0.02, z + 0.02, PC.oak); // cap and the ties between the boards
  });
  prefab('globe', 'small', (P) => { // desk globe on a tilted meridian
    P.lathe(0, 0, [[0.085, 0], [0.085, 0.012], [0.02, 0.035], [0.012, 0.27]], PC.oak, 8);
    P.sph(0, 0.45, 0, 0.16, '#3d79b5', 1, 1, 1, 12, 8);
    for (const [a, b, r] of [[0.3, 0.55, 0.075], [0.55, 0.0, 0.06], [2.3, 0.35, 0.08], [3.9, -0.2, 0.07], [5.2, 0.6, 0.065]]) P.sph(Math.cos(a) * Math.cos(b) * 0.128, 0.45 + Math.sin(b) * 0.128, Math.sin(a) * Math.cos(b) * 0.128, r * 0.62, '#5c9c4a', 1, 1, 1, 6, 4);
    P.pipe([[0.0, 0.27, 0], [0.11, 0.31, 0], [0.165, 0.4, 0], [0.165, 0.5, 0], [0.11, 0.59, 0], [0.02, 0.625, 0]], 0.007, '#d4af37');
  });
  prefab('rug', 'prop', (P) => P.box(-0.5, 0.5, 0, 0.01, -0.5, 0.5, PC.white));

  // ---- PE hall (SDG 02-03 10.1) ----
  prefab('highBay', 'prop', (P) => { // lamp on a rod, hung from its top (section B-B: rim 1.83 m under the ceiling)
    P.cyl(0, 0, 0.05, -0.04, 0, '#d9dcdd', 8); P.cyl(0, 0, 0.011, -1.25, -0.04, '#c9cdcf', 5); P.cyl(0, 0, 0.09, -1.42, -1.24, '#c3c8ca', 10, 0.06);
    P.cyl(0, 0, 0.275, -1.83, -1.4, '#e6e8e8', 16, 0.1); P.cyl(0, 0, 0.25, -1.838, -1.828, '#fff6dc', 16);
  });
  prefab('shotClock', 'glow', (P) => { P.box(0, 0.15, -0.25, 0.25, -0.3, 0.3, '#20262c'); });
  prefab('netRoll', 'prop', (P) => { P.cylZ(0, 0, 0.12, -0.5, 0.5, '#e8ece9', 10); P.box(-0.02, 0.02, 0.12, 0.5, -0.5, 0.5, '#c9cfcb'); }); // divisional net, raised (scaled along z)
  prefab('matTrolley', 'prop', (P) => { P.box(-0.6, 0.6, 0.1, 0.14, -0.9, 0.9, PC.steel); for (let k = 0; k < 8; k++) P.box(-0.58, 0.58, 0.14 + k * 0.05, 0.19 + k * 0.05, -0.88, 0.88, ['#1f4e8c', '#2a64ad'][k % 2]); for (const [x, z] of [[0.5, 0.8], [0.5, -0.8], [-0.5, 0.8], [-0.5, -0.8]]) P.cyl(x, z, 0.05, 0, 0.1, PC.black, 6); });
  prefab('ballCage', 'prop', (P) => { // mesh ball cage on castors, the balls showing through the bars
    const S = '#a9b2b7';
    for (const [x, z] of [[-0.38, -0.38], [-0.38, 0.38], [0.38, -0.38], [0.38, 0.38]]) { P.box(x - 0.018, x + 0.018, 0.08, 1.0, z - 0.018, z + 0.018, S); P.cyl(x, z, 0.035, 0, 0.08, PC.black, 6); }
    for (const y of [0.1, 0.55, 0.99]) { P.box(-0.4, 0.4, y - 0.012, y + 0.012, -0.4, -0.376, S); P.box(-0.4, 0.4, y - 0.012, y + 0.012, 0.376, 0.4, S); P.box(-0.4, -0.376, y - 0.012, y + 0.012, -0.4, 0.4, S); P.box(0.376, 0.4, y - 0.012, y + 0.012, -0.4, 0.4, S); }
    for (const t of [-0.19, 0, 0.19]) { P.box(t - 0.006, t + 0.006, 0.1, 0.99, -0.392, -0.384, S); P.box(t - 0.006, t + 0.006, 0.1, 0.99, 0.384, 0.392, S); P.box(-0.392, -0.384, 0.1, 0.99, t - 0.006, t + 0.006, S); P.box(0.384, 0.392, 0.1, 0.99, t - 0.006, t + 0.006, S); }
    P.box(-0.37, 0.37, 0.09, 0.11, -0.37, 0.37, '#7d868b');
    for (let k = 0; k < 13; k++) { const t = k < 9 ? 0 : 1, q = t ? k - 9 : k, m = t ? 2 : 3; P.sph(((q % m) - (m - 1) / 2) * 0.235, 0.225 + t * 0.165, (Math.floor(q / m) - (m - 1) / 2) * 0.235, 0.115, ['#c8591f', '#f4f4f4', '#2a64ad', '#f2c200'][(k * 3 + t) % 4], 1, 1, 1, 9, 6); } });
  prefab('hurleyRack', 'prop', (P) => { P.box(0, 0.35, 0, 0.05, -0.9, 0.9, PC.frame); P.box(0, 0.35, 0.9, 0.95, -0.9, 0.9, PC.frame); for (const z of [-0.88, 0.88]) P.box(0, 0.05, 0.05, 0.9, z - 0.02, z + 0.02, PC.frame); for (let k = 0; k < 14; k++) { const z = -0.8 + k * 0.123; P.rbox(0.15, 0.5, z, 0.03, 0.95, 0.06, 0, '#d9b98a', 0, 0.06); P.rbox(0.16, 0.09, z, 0.05, 0.08, 0.1, 0, '#d9b98a'); } for (let k = 0; k < 6; k++) P.sph(0.2, 1.054, -0.7 + k * 0.28, 0.12, ['#1f4e8c', '#c62828', '#1b1d1f'][k % 3], 1, 0.9, 1, 7, 5); });
  prefab('benchPE', 'prop', (P) => { P.box(-0.14, 0.14, 0.27, 0.32, -1.8, 1.8, '#c99a5f'); for (const z of [-1.6, 0, 1.6]) P.box(-0.12, 0.12, 0, 0.27, z - 0.04, z + 0.04, '#c99a5f'); });
  prefab('tableTennis', 'prop', (P) => { // table tennis table folded upright on its trolley: white edge lines, legs, castors
    for (const s of [-1, 1]) {
      P.box(-0.75, 0.75, 0.18, 1.42, s * 0.02, s * 0.045, '#1f4e8c');
      for (const x of [-0.745, 0.725]) P.box(x, x + 0.02, 0.18, 1.42, s * 0.045, s * 0.047, PC.white); P.box(-0.75, 0.75, 1.39, 1.41, s * 0.045, s * 0.047, PC.white); P.box(-0.008, 0.008, 0.18, 1.39, s * 0.045, s * 0.047, PC.white);
    }
    for (const x of [-0.62, 0.62]) { P.box(x - 0.02, x + 0.02, 0.06, 0.95, -0.02, 0.02, PC.frame); P.box(x - 0.025, x + 0.025, 0.06, 0.1, -0.3, 0.3, PC.frame); for (const z of [-0.26, 0.26]) P.cylX(0.04, z, 0.04, x - 0.015, x + 0.015, PC.black); }
    P.box(-0.62, 0.62, 0.1, 0.13, -0.02, 0.02, PC.frame);
  });

  // ---- reception, dining and staff ----
  prefab('drinksFridge', 'glow', (P) => { P.box(0.13, 0.14, 0.2, 1.82, -0.28, 0.28, '#d8eef6'); }); // lit back of the chiller
  // reception / issue counter, visitors on its -x side: a 1100 transaction ledge with a lowered 760 section at the +z end, open
  // below for the knees of a wheelchair user (TGD M); staff worktop at 740 on the +x side with end panels and a drawer pedestal
  prefab('receptionDesk', 'prop', (P) => {
    P.box(-0.385, -0.35, 0, 0.1, -1.17, 0.44, PC.dark); P.box(-0.4, -0.36, 0.1, 1.08, -1.2, 0.45, PC.oak); // recessed plinth and front
    for (const z of [-0.65, -0.1]) P.box(-0.4015, -0.4, 0.1, 1.08, z - 0.003, z + 0.003, '#6f4d2e'); P.box(-0.404, -0.4, 0.93, 0.945, -1.2, 0.45, PC.steel); // joints and a steel inlay
    P.slab(-0.46, -0.12, 1.08, 1.12, -1.25, 0.47, 0.03, PC.off); P.slab(-0.46, 0.4, 0.74, 0.77, 0.45, 1.25, 0.04, PC.off); P.box(-0.36, 0.4, 0.72, 0.75, -1.2, 0.45, PC.off);
    for (const [z, x] of [[-1.18, -0.36], [1.18, -0.42]]) P.box(x, 0.4, 0, z < 0 ? 0.72 : 0.74, z - 0.02, z + 0.02, PC.oak); P.box(-0.4, 0.4, 0, 0.72, 0.43, 0.47, PC.oak); P.box(0.06, 0.09, 0, 0.74, 0.47, 1.16, PC.oak);
    P.box(0.02, 0.36, 0, 0.06, -1.1, -0.62, PC.dark); P.box(0.0, 0.38, 0.06, 0.72, -1.12, -0.6, PC.oak); // pedestal
    for (const [y0, y1] of [[0.075, 0.335], [0.345, 0.525], [0.535, 0.705]]) { P.box(0.38, 0.392, y0, y1, -1.11, -0.61, '#c39a6c'); P.box(0.392, 0.41, y1 - 0.05, y1 - 0.038, -0.94, -0.78, PC.chrome); }
  });
  prefab('leaflets', 'small', (P) => { // wall rack: four tiers of three stacks of leaflets, each tier behind a low lip
    P.box(0, 0.01, 0, 1.2, -0.25, 0.25, PC.chrome); for (const s of [-1, 1]) P.box(0.01, 0.1, 0, 1.2, s * 0.25, s * 0.242, PC.chrome);
    for (let k = 0; k < 4; k++) {
      const y = 0.012 + k * 0.29; P.box(0.01, 0.1, y - 0.012, y, -0.242, 0.242, PC.steel); P.box(0.092, 0.1, y, y + 0.055, -0.242, 0.242, PC.chrome);
      for (let j = 0; j < 3; j++) P.sub(0.06, y, -0.159 + j * 0.159, 0.19, 0, 0, (Q) => {
        const i = (k * 5 + j * 2) % 6, F = (y0, y1, z0, z1, c, x = 0.0138) => Q.quad([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], c, [1, 0, 0]);
        Q.box(-0.012, 0.012, 0.002, 0.225, -0.07, 0.07, '#f4f2ea'); F(0.004, 0.223, -0.069, 0.069, ['#2e7d32', '#1565c0', '#f3efe2', '#c62828', '#1f7f86', '#e0a526'][i], 0.0128);
        F(0.18, 0.206, -0.056, 0.04, i === 2 ? '#2f5f9a' : '#ffffff'); F(0.162, 0.17, -0.056, 0.02, i === 2 ? '#8d959b' : '#e8ecef'); F(0.07, 0.148, -0.056, 0.056, ['#a9c98f', '#cfe0ea', '#c49a3a', '#f0c9a0', '#dff0e2', '#fff3d6'][i]);
      });
    }
  });
  prefab('couch', 'prop', (P) => { P.box(-0.33, 0.33, 0.55, 0.65, -0.95, 0.95, '#3d6fa8'); P.rbox(0, 0.72, 0.8, 0.6, 0.1, 0.35, 0, '#3d6fa8', -0.4); for (const z of [-0.8, 0.8]) P.box(-0.25, 0.25, 0, 0.55, z - 0.04, z + 0.04, PC.steel); P.box(-0.3, 0.3, 0.2, 0.24, -0.85, 0.85, PC.steel); P.box(-0.31, 0.31, 0.65, 0.66, -0.7, 0.9, '#f2f2ee'); });
  prefab('wheelchair', 'prop', (P) => { // self-propelled wheelchair: spoked wheels with push rims, castors, footplates, push handles
    for (const s of [-1, 1]) {
      const z = s * 0.3;
      P.torus(-0.1, 0.3, z, 0.28, 0.022, PC.dark, 16, 0); P.torus(-0.1, 0.3, z + s * 0.03, 0.245, 0.008, PC.chrome, 16, 0);
      for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI; P.rod(-0.1 - Math.cos(a) * 0.27, 0.3 - Math.sin(a) * 0.27, z, -0.1 + Math.cos(a) * 0.27, 0.3 + Math.sin(a) * 0.27, z, 0.004, PC.steel); }
      P.cylZ(-0.1, 0.3, 0.025, z - 0.03, z + 0.03, PC.chrome); for (let k = 0; k < 4; k++) { const a = ((k + 0.5) / 2) * Math.PI, c = Math.cos(a), q = Math.sin(a); P.rod(-0.1 + c * 0.272, 0.3 + q * 0.272, z, -0.1 + c * 0.245, 0.3 + q * 0.245, z + s * 0.03, 0.006, PC.steel); }
      P.cylZ(0.3, 0.065, 0.065, s * 0.23 - 0.014, s * 0.23 + 0.014, PC.dark, 10); P.pipe([[0.3, 0.07, s * 0.23], [0.25, 0.2, s * 0.235], [0.22, 0.48, s * 0.235]], 0.012, PC.chrome);
      P.pipe([[-0.34, 0.94, s * 0.215], [-0.27, 0.92, s * 0.23], [-0.2, 0.48, s * 0.235], [0.22, 0.48, s * 0.235], [0.33, 0.108, s * 0.13]], 0.012, PC.chrome);
      P.box(0.29, 0.36, 0.1, 0.12, s * 0.04, s * 0.18, PC.dark); P.box(-0.12, 0.14, 0.64, 0.665, s * 0.23, s * 0.275, PC.dark); P.rod(0.1, 0.48, s * 0.25, 0.1, 0.65, s * 0.25, 0.01, PC.chrome);
    }
    P.box(-0.2, 0.22, 0.47, 0.52, -0.23, 0.23, '#1f2b3a'); P.rbox(-0.235, 0.72, 0, 0.03, 0.4, 0.45, 0, '#1f2b3a', 0, 0.1);
  });
  prefab('firstAidBox', 'small', (P) => { P.box(0, 0.12, 0, 0.35, -0.22, 0.22, '#11873f'); P.box(0.12, 0.125, 0.12, 0.23, -0.03, 0.03, PC.white); P.box(0.12, 0.125, 0.155, 0.195, -0.08, 0.08, PC.white); });
  prefab('panicBtn', 'small', (P) => { P.box(0, 0.03, -0.03, 0.03, -0.05, 0.05, PC.red); });

  // ---- special educational needs (SDG 02-04) ----
  prefab('softMat', 'prop', (P) => P.box(-0.5, 0.5, 0, 0.1, -0.5, 0.5, PC.white));       // padded floor mat 1 x 1 (scaled)
  prefab('wallPad', 'prop', (P) => P.box(0, 0.06, 0, 1, -0.5, 0.5, PC.white));          // padded wall panel 1 high x 1 wide (scaled)
  prefab('bubbleTube', 'glow', (P) => { P.cyl(0, 0, 0.1, 0.15, 1.95, '#9be7ff', 12); });
  prefab('bubbleBase', 'prop', (P) => { P.box(-0.35, 0.35, 0, 0.15, -0.35, 0.35, PC.white); P.cyl(0, 0, 0.12, 1.95, 2.0, PC.off, 12); });
  prefab('fibreOptic', 'glow', (P) => { P.cyl(0, 0, 0.1, 2.57, 2.6, '#8a8f94', 12); for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, r = 0.05 + (k % 3) * 0.05; P.rod(Math.cos(a) * 0.07, 2.575, Math.sin(a) * 0.07, Math.cos(a) * r * 3, 0.05 + (k % 4) * 0.08, Math.sin(a) * r * 3, 0.006, ['#ff80ab', '#80d8ff', '#b9f6ca', '#ffe57f'][k % 4]); } });
  prefab('quietDen', 'prop', (P) => { // quiet corner: a six-sided tent on crossed poles, its front held open, with a mat and cushions inside
    const at = (k, r, y) => [Math.cos(((k * 2 + 1) * Math.PI) / 6) * r, y, Math.sin(((k * 2 + 1) * Math.PI) / 6) * r], C = '#ece4d0', both = (p) => { P.quad(p, C); P.quad([...p].reverse(), '#d9cfb8'); };
    for (let k = 0; k < 6; k++) { const [x, , z] = at(k, 1, 0); P.rod(x * 0.735, 0.01, z * 0.735, -x * 0.05, 1.42, -z * 0.05, 0.014, PC.beech); }
    for (let k = 0; k < 5; k++) both([at(k, 0.735, 0.02), at(k + 1, 0.735, 0.02), at(k + 1, 0.07, 1.27), at(k, 0.07, 1.27)]); // five closed sides
    const [a, b] = [at(5, 0.735, 0.02), at(0, 0.735, 0.02)], m = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), top = [at(5, 0.07, 1.27), at(0, 0.07, 1.27)]; // the sixth: a closed top and two flaps tied back
    const s = m(a, top[0], 0.74), t = m(b, top[1], 0.74); both([s, t, top[1], top[0]]); both([a, m(a, b, 0.2), m(s, t, 0.4), s]); both([m(a, b, 0.8), b, t, m(s, t, 0.6)]);
    P.prism([0, 1, 2, 3, 4, 5].map((k) => { const p = at(k, 0.7, 0); return [p[0], p[2]]; }), 0, 0.035, '#7ec4a1');
    for (const [x, z, r, c, y] of [[-0.3, 0.2, 0.2, '#d1495b', 0.035], [-0.28, -0.24, 0.19, '#3f8a8a', 0.035], [0.12, 0.02, 0.17, '#e0a526', 0.035]]) P.lathe(x, z, [[0, y], [r * 0.85, y + 0.004], [r, y + 0.045], [r * 0.85, y + 0.085], [0, y + 0.1]], c, 9);
  });
  prefab('sensoryPanel', 'glow', (P) => { for (let k = 0; k < 9; k++) P.box(0, 0.03, 0.9 + Math.floor(k / 3) * 0.2, 1.08 + Math.floor(k / 3) * 0.2, -0.3 + (k % 3) * 0.2, -0.12 + (k % 3) * 0.2, ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ff6e40', '#b2ff59', '#18ffff', '#7c4dff'][k]); });


  // ---- student belongings and small classroom items (walk-only detail) ----
  prefab('bag', 'small', (P) => { // school bag: rounded body, front pocket, shoulder straps and top handle
    const sec = (rows, col) => P.loft(rows.map(([y, x0, x1, w]) => [[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]]), col);
    sec([[0, -0.085, 0.085, 0.14], [0.05, -0.1, 0.105, 0.16], [0.31, -0.1, 0.095, 0.15], [0.405, -0.07, 0.045, 0.085]], PC.white);
    sec([[0.035, 0.095, 0.14, 0.115], [0.21, 0.09, 0.16, 0.125], [0.265, 0.09, 0.115, 0.09]], PC.white);
    for (const z of [-0.075, 0.075]) P.pipe([[-0.075, 0.39, z * 0.7], [-0.115, 0.28, z], [-0.095, 0.05, z * 1.4]], 0.013, PC.dark);
    P.box(-0.045, -0.025, 0.4, 0.425, -0.035, 0.035, PC.dark);
  });
  prefab('copies', 'small', (P) => { // a textbook and a copybook beside it
    P.box(-0.099, 0.101, 0, 0.017, -0.145, 0.145, '#efe9da');
    P.box(-0.105, 0.105, 0.017, 0.02, -0.15, 0.15, '#2f5d7c'); 
    P.rbox(0.02, 0.006, 0.235, 0.2, 0.012, 0.15, 0.3, PC.white);
  });
  prefab('pencilCase', 'small', (P) => { // zipped pouch
    P.loft([[-0.1, 0.012, 0.028], [-0.075, 0.038, 0.048], [0.075, 0.038, 0.048], [0.1, 0.012, 0.028]].map(([z, w, h]) => [[-w, 0, z], [-w * 0.75, h, z], [w * 0.75, h, z], [w, 0, z]]), PC.white);
  });
  prefab('bottle', 'small', (P) => { // drinks bottle with shoulder, neck and screw cap
    P.lathe(0, 0, [[0, 0], [0.035, 0.004], [0.035, 0.165], [0.019, 0.215]], PC.white, 6);
    P.lathe(0, 0, [[0.023, 0.213], [0.023, 0.25], [0, 0.25]], PC.dark, 6);
  });
  prefab('mug', 'small', (P) => { // hollow mug with a handle
    P.lathe(0, 0, [[0, 0], [0.038, 0], [0.042, 0.008], [0.042, 0.1], [0.037, 0.1], [0.036, 0.014], [0, 0.014]], PC.white, 8);
    P.pipe([[0, 0.08, 0.04], [0, 0.072, 0.062], [0, 0.035, 0.06], [0, 0.025, 0.04]], 0.007, PC.white);
  });
  prefab('phone', 'small', (P) => { P.box(-0.08, 0.08, 0, 0.05, -0.1, 0.1, PC.dark); P.box(-0.06, 0.04, 0.05, 0.08, -0.11, 0.11, PC.black); });
  prefab('sewing', 'prop', (P) => { // sewing machine: bed, pillar, arm, head with needle, handwheel and spool
    P.slab(-0.1, 0.1, 0, 0.07, -0.2, 0.2, 0.03, PC.off); P.slab(-0.08, 0.02, 0.07, 0.3, 0.11, 0.2, 0.03, PC.off);
    P.slab(-0.075, 0.015, 0.22, 0.3, -0.19, 0.11, 0.03, PC.off, 'x'); P.box(-0.07, 0.01, 0.15, 0.22, -0.19, -0.13, PC.off);
    P.rod(-0.02, 0.08, -0.165, -0.02, 0.15, -0.165, 0.004, PC.chrome); P.box(-0.05, 0.01, 0.07, 0.074, -0.19, -0.13, PC.chrome);
    P.cylZ(-0.03, 0.22, 0.045, 0.2, 0.225, PC.steel, 10); P.cyl(-0.03, 0.05, 0.016, 0.3, 0.33, PC.red, 6); P.disc(0.0155, 0.26, 0.04, 0.022, '#5f7386', 8);
  });
  prefab('dressForm', 'prop', (P) => { // tailor's bust on a turned post
    P.lathe(0, 0, [[0.2, 0], [0.2, 0.02], [0.06, 0.045], [0.018, 0.06], [0.016, 0.99]], PC.oak, 8);
    P.lathe(0, 0, [[0, 0.975], [0.15, 0.98], [0.176, 1.06], [0.158, 1.13], [0.118, 1.22], [0.14, 1.3], [0.166, 1.37], [0.158, 1.43], [0.09, 1.49], [0.05, 1.515], [0.046, 1.565]], '#e8dcc6', 10, 0.74, 1); P.lathe(0, 0, [[0.05, 1.565], [0.04, 1.585], [0, 1.6]], PC.oak, 8);
  });
  prefab('ironBoard', 'prop', (P) => { // ironing board with a pointed end, crossed legs, iron on its rest
    P.prism([[-0.18, 0.65], [0.18, 0.65], [0.18, -0.28], [0.11, -0.54], [0, -0.65], [-0.11, -0.54], [-0.18, -0.28]], 0.865, 0.9, '#b3c7d6');
    P.rod(0, 0.866, -0.4, 0, 0.02, 0.35, 0.012, PC.steel); P.rod(0, 0.866, 0.35, 0, 0.02, -0.4, 0.012, PC.steel); for (const z of [-0.4, 0.35]) P.box(-0.16, 0.16, 0, 0.022, z - 0.011, z + 0.011, PC.steel);
    P.prism([[-0.055, 0.58], [0.055, 0.58], [0.05, 0.46], [0, 0.38], [-0.05, 0.46]], 0.9, 0.94, '#7fa8c9'); P.pipe([[0, 0.935, 0.565], [0, 0.99, 0.55], [0, 0.99, 0.46], [0, 0.935, 0.44]], 0.014, PC.dark);
  });
  // ---- fitness suite / PE lab ----
  prefab('treadmill', 'prop', (P) => { P.box(-0.38, 0.38, 0, 0.2, -0.9, 0.9, PC.dark); P.box(-0.3, 0.3, 0.2, 0.22, -0.8, 0.8, PC.black); for (const s of [-1, 1]) P.box(s * 0.35 - 0.03, s * 0.35 + 0.03, 0.2, 1.3, 0.75, 0.82, PC.dark); P.box(-0.4, 0.4, 1.25, 1.45, 0.7, 0.85, PC.dark); P.box(-0.25, 0.25, 1.3, 1.45, 0.66, 0.7, '#4fc3f7'); });
  prefab('exBike', 'prop', (P) => { // upright exercise bike: floor feet, flywheel housing, crank and pedals, saddle, handlebar
    for (const z of [-0.5, 0.5]) P.slab(-0.25, 0.25, 0, 0.05, z - 0.05, z + 0.05, 0.04, PC.dark);
    P.box(-0.04, 0.04, 0.05, 0.12, -0.5, 0.5, PC.dark);
    P.cylX(0.34, 0.18, 0.22, -0.05, 0.05, '#9aa1a6', 16); P.cylX(0.34, 0.18, 0.09, -0.06, 0.06, PC.dark, 10);
    P.rod(0, 0.1, -0.2, 0, 0.882, -0.275, 0.035, PC.dark); P.cylX(0.34, 0.02, 0.02, -0.08, 0.08, PC.steel, 6); P.rod(0, 0.1, 0.3, 0, 1.08, 0.4, 0.035, PC.dark); P.rod(0, 0.34, 0.18, 0, 0.45, -0.22, 0.03, PC.dark);
    P.loft([[-0.38, 0.09, 0.9], [-0.24, 0.07, 0.915], [-0.1, 0.028, 0.91]].map(([z, w, y]) => [[-w, y - 0.04, z], [-w, y, z], [w, y, z], [w, y - 0.04, z]]), PC.black);
    P.pipe([[-0.23, 1.1, 0.34], [-0.22, 1.12, 0.42], [0.22, 1.12, 0.42], [0.23, 1.1, 0.34]], 0.018, PC.black); P.box(-0.07, 0.07, 1.06, 1.14, 0.42, 0.46, PC.dark);
    for (const s of [-1, 1]) { P.rod(s * 0.07, 0.34, 0.02, s * 0.07, 0.34 + s * 0.13, 0.06, 0.012, PC.chrome); P.box(s * 0.07, s * 0.17, 0.33 + s * 0.13, 0.355 + s * 0.13, 0.02, 0.1, PC.black); }
  });
  prefab('rower', 'prop', (P) => { P.box(-0.1, 0.1, 0.2, 0.28, -1.1, 1.0, PC.steel); P.box(-0.2, 0.2, 0, 0.55, 0.85, 1.15, PC.dark); P.cylX(0.35, 1.0, 0.28, -0.08, 0.08, PC.black, 14); P.box(-0.15, 0.15, 0.28, 0.33, -0.4, -0.1, PC.black); P.box(-0.25, 0.25, 0.25, 0.35, 0.55, 0.7, PC.dark); });
  prefab('crossTrainer', 'prop', (P) => { // elliptical trainer, long axis along z, the user faces +z: base with a ramp, drive housing, console mast, two swing arms on one axle, each carrying its pedal beam
    for (const z of [-0.8, 0.78]) P.slab(-0.3, 0.3, 0, 0.07, z - 0.05, z + 0.05, 0.03, PC.dark); P.box(-0.045, 0.045, 0.03, 0.1, -0.8, 0.78, PC.dark);
    P.slab(-0.13, 0.13, 0.06, 0.6, 0.34, 0.8, 0.1, PC.dark, 'x', 2); P.cylX(0.33, 0.57, 0.17, -0.137, 0.137, '#8d959b', 14); // housing with the flywheel cover
    P.rod(0, 0.55, 0.62, 0, 1.24, 0.52, 0.036, PC.dark); P.sub(0, 1.3, 0.51, 0, 0.35, 0, (Q) => { Q.slab(-0.15, 0.15, -0.09, 0.09, -0.02, 0.025, 0.03, PC.black, 'z'); Q.box(-0.12, 0.12, -0.06, 0.06, -0.023, -0.02, '#3c6e8f'); }); // the screen faces the user
    P.cylX(0.95, 0.562, 0.02, -0.25, 0.25, PC.steel);
    for (const s of [-1, 1]) {
      const k = s > 0 ? 0.1 : -0.1; // one arm forward, the other back
      P.pipe([[s * 0.24, 1.6, 0.4 - k], [s * 0.235, 1.33, 0.47 - k * 0.6], [s * 0.235, 0.95, 0.562], [s * 0.2, 0.42, 0.5 + k]], 0.017, PC.steel); P.rod(s * 0.24, 1.6, 0.4 - k, s * 0.236, 1.38, 0.457 - k * 0.68, 0.0215, PC.black);
      P.pipe([[s * 0.2, 0.42, 0.5 + k], [s * 0.2, 0.22 + (s > 0 ? 0.07 : 0), -0.3], [s * 0.2, 0.15, -0.72]], 0.02, PC.steel); P.box(s * 0.2 - 0.07, s * 0.2 + 0.07, 0.245 + (s > 0 ? 0.07 : 0), 0.28 + (s > 0 ? 0.07 : 0), -0.5, -0.12, PC.black); // beam and tread
      P.cylX(0.14, -0.72, 0.045, s * 0.2 - 0.02, s * 0.2 + 0.02, PC.black, 8); P.box(s * 0.2 - 0.04, s * 0.2 + 0.04, 0.05, 0.096, -0.8, -0.55, PC.dark); // roller on its track
    }
  });
  prefab('weightBench', 'prop', (P) => { // flat bench, long axis along z: two feet, two posts, spine, pad in two parts
    P.slab(-0.13, 0.13, 0.42, 0.48, -0.62, 0.2, 0.025, '#1b1d1f', 'z'); P.slab(-0.13, 0.13, 0.42, 0.48, 0.225, 0.55, 0.025, '#1b1d1f', 'z'); P.box(-0.035, 0.035, 0.36, 0.42, -0.55, 0.5, PC.steel);
    for (const z of [-0.55, 0.5]) { P.box(-0.25, 0.25, 0, 0.05, z - 0.04, z + 0.04, PC.steel); P.box(-0.03, 0.03, 0.05, 0.36, z - 0.03, z + 0.03, PC.steel); }
  });
  prefab('swissBall', 'prop', (P) => { P.sph(0, 0.33, 0, 0.33, '#f4f4f4', 1, 1, 1, 12, 8); }); // tinted per ball
  prefab('kettlebells', 'prop', (P) => { // two-tier kettlebell rack (back on the wall)
    for (const y of [0.05, 0.42]) P.box(0, 0.4, y - 0.03, y, -0.6, 0.6, PC.dark);
    for (const z of [-0.6, 0.6]) P.box(0, 0.4, 0, 0.45, z - 0.025, z + 0.025, PC.dark);
    for (let k = 0; k < 10; k++) { const y = k < 5 ? 0.05 : 0.42, z = -0.48 + (k % 5) * 0.24, r = 0.07 + (k % 5) * 0.008, c = k % 5 === 4 ? '#b3402e' : PC.black; P.sph(0.2, y + r * 0.96, z, r, c, 1, 1, 1, 8, 5); const t = y + r * 1.6, h = y + 2 * r + 0.06; P.pipe([[0.2, t, z - 0.045], [0.2, h, z - 0.034], [0.2, h, z + 0.034], [0.2, t, z + 0.045]], 0.013, c); }
  });
  prefab('dumbbells', 'prop', (P) => { P.box(-0.3, 0.3, 0, 0.8, -0.53, -0.47, PC.dark); P.box(-0.3, 0.3, 0, 0.8, 0.47, 0.53, PC.dark); for (const y of [0.35, 0.75]) { P.rbox(0, y, 0, 0.5, 0.04, 1.06, 0, PC.dark, 0, 0.3); for (let k = 0; k < 5; k++) { const z = -0.4 + k * 0.2; P.cylZ(0.05, y + 0.06, 0.05, z - 0.08, z - 0.05, PC.black, 8); P.cylZ(0.05, y + 0.06, 0.05, z + 0.05, z + 0.08, PC.black, 8); P.cylZ(0.05, y + 0.06, 0.015, z - 0.06, z + 0.06, PC.chrome, 5); } } });
  // ---- data and comms ----
  prefab('serverRack', 'prop', (P) => { P.box(-0.4, 0.4, 0, 2.0, -0.3, 0.3, PC.black); for (let k = 0; k < 12; k++) P.box(0.4, 0.402, 0.2 + k * 0.14, 0.3 + k * 0.14, -0.25, 0.25, '#2b3036'); });
  prefab('serverLeds', 'glow', (P) => { for (let k = 0; k < 12; k++) for (let j = 0; j < 6; j++) if ((k * 5 + j * 3) % 4) P.box(0.402, 0.404, 0.24 + k * 0.14, 0.255 + k * 0.14, -0.2 + j * 0.05, -0.19 + j * 0.05, ['#69f0ae', '#40c4ff', '#ffd740'][(k + j) % 3]); });

  // ---- outdoors (school grounds; SDG 02-03 section 11, landscape plan 1020) ----
  prefab('parkBench', 'prop', (P) => { // timber-slat bench on steel frame with back
    for (let k = 0; k < 4; k++) P.box(-0.2 + k * 0.12, -0.1 + k * 0.12, 0.43, 0.47, -0.9, 0.9, '#9b7048');
    for (let k = 0; k < 3; k++) P.rbox(-0.25 - k * 0.012, 0.58 + k * 0.12, 0, 0.03, 0.09, 1.8, 0, '#9b7048', 0, -0.15);
    for (const z of [-0.75, 0.75]) { P.box(-0.25, 0.25, 0.4, 0.43, z - 0.03, z + 0.03, PC.frame); P.box(0.17, 0.22, 0, 0.43, z - 0.03, z + 0.03, PC.frame); P.box(-0.28, -0.22, 0, 0.92, z - 0.03, z + 0.03, PC.frame); }
  });
  prefab('picnic', 'prop', (P) => { // outdoor classroom picnic table with integrated benches
    P.box(-0.38, 0.38, 0.72, 0.76, -0.9, 0.9, '#a7774b');
    for (const s of [-1, 1]) { P.box(s * 0.62 - 0.14, s * 0.62 + 0.14, 0.43, 0.47, -0.9, 0.9, '#a7774b'); for (const z of [-0.7, 0.7]) P.rod(s * 0.3, 0.72, z, s * 0.78, 0.012, z, 0.03, '#8b6239'); }
    for (const z of [-0.7, 0.7]) P.box(-0.78, 0.78, 0.38, 0.43, z - 0.04, z + 0.04, '#8b6239');
  });
  prefab('litterBin', 'prop', (P) => { // street litter bin: ribbed body, domed lid and posting aperture
    P.lathe(0, 0, [[0.24, 0], [0.27, 0.05], [0.27, 0.72]], '#2b3d33', 12); P.lathe(0, 0, [[0.27, 0.9], [0.29, 0.92], [0.24, 0.98], [0, 1.0]], '#2b3d33', 12);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.52; P.rod(Math.cos(a) * 0.255, 0.72, Math.sin(a) * 0.255, Math.cos(a) * 0.255, 0.9, Math.sin(a) * 0.255, 0.022, '#2b3d33'); }
    P.lathe(0, 0, [[0.24, 0.7], [0.24, 0.9]], '#0c100e', 12); for (const y of [0.12, 0.66]) P.lathe(0, 0, [[0.273, y], [0.273, y + 0.04]], '#c9a04a', 12);
  });
  prefab('recycleBinX', 'prop', (P) => { P.box(-0.3, 0.3, 0, 1.0, -0.3, 0.3, PC.white); P.box(-0.32, 0.32, 1.0, 1.08, -0.32, 0.32, PC.white); P.box(0.3, 0.31, 0.7, 0.9, -0.15, 0.15, '#f2f2f2'); });
  prefab('bollard', 'prop', (P) => { P.cyl(0, 0, 0.08, 0, 0.95, '#2b3036', 10); P.cyl(0, 0, 0.082, 0.78, 0.84, '#e6e6e6', 10); });
  prefab('litBollard', 'prop', (P) => { P.cyl(0, 0, 0.1, 0, 0.9, '#3a4046', 10); P.cyl(0, 0, 0.105, 0.9, 0.95, '#3a4046', 10); });
  prefab('litBollardLamp', 'glow', (P) => { P.cyl(0, 0, 0.095, 0.72, 0.88, '#fff3d6', 10); });
  prefab('flagpole', 'prop', (P) => { P.cyl(0, 0, 0.055, 0, 8.0, '#f2f2f2', 8, 0.035); P.sph(0, 8.04, 0, 0.06, '#d4af37', 1, 1, 1, 6, 4); P.cyl(0, 0, 0.18, 0, 0.12, '#9aa1a6', 10); });
  prefab('treeStake', 'prop', (P) => { // two stakes and a belt from each to the ring round the trunk that stands between them
    for (const s of [-1, 1]) { P.lathe(0, s * 0.32, [[0.034, 0], [0.034, 1.21], [0, 1.23]], '#8b6b43', 6); P.box(-0.005, 0.005, 1.06, 1.1, s * 0.09, s * 0.344, '#23262a'); }
    P.lathe(0, 0, [[0.098, 1.055], [0.098, 1.105], [0.088, 1.105], [0.088, 1.055]], '#23262a', 7);
  });
  prefab('treeGrate', 'prop', (P) => { // cast iron grille 1500 x 1500 in square rings, bark mulch in the opening
    P.box(-0.73, 0.73, 0, 0.004, -0.73, 0.73, '#17191c'); P.cyl(0, 0, 0.27, 0.004, 0.012, '#4f3d2e', 12);
    for (const r of [0.33, 0.44, 0.55, 0.66, 0.75]) { const w = r > 0.7 ? 0.05 : 0.035; for (const s of [-1, 1]) { P.box(s > 0 ? r - w : -r, s > 0 ? r : w - r, 0.004, 0.02, -r, r, '#454a50'); P.box(w - r, r - w, 0.004, 0.02, s > 0 ? r - w : -r, s > 0 ? r : w - r, '#454a50'); } }
    for (const s of [-1, 1]) { P.box(s > 0 ? 0.3 : -0.73, s > 0 ? 0.73 : -0.3, 0.004, 0.019, -0.025, 0.025, '#454a50'); P.box(-0.025, 0.025, 0.004, 0.019, s > 0 ? 0.3 : -0.73, s > 0 ? 0.73 : -0.3, '#454a50'); }
  });
  prefab('planterX', 'prop', (P) => { // outdoor planter 1 x 2 m: two boards high with a cap; grasses, lavender, mounds of thyme and broad leaves
    for (const s of [-1, 1]) {
      P.box(-0.48, 0.48, 0, 0.5, s * 0.94, s * 0.98, '#a8754a'); P.box(s * 0.44, s * 0.48, 0, 0.5, -0.94, 0.94, '#a06d43'); P.box(-0.5, 0.5, 0.5, 0.54, s * 0.9, s, '#b98455'); P.box(s * 0.4, s * 0.5, 0.5, 0.54, -0.9, 0.9, '#b98455');
      P.quad([[s * 0.482, 0.245, -0.98], [s * 0.482, 0.257, -0.98], [s * 0.482, 0.257, 0.98], [s * 0.482, 0.245, 0.98]], '#6f4e30', [s, 0, 0]); P.quad([[-0.48, 0.245, s * 0.982], [-0.48, 0.257, s * 0.982], [0.48, 0.257, s * 0.982], [0.48, 0.245, s * 0.982]], '#6f4e30', [0, 0, s]);
    }
    P.quad([[-0.44, 0.48, -0.94], [0.44, 0.48, -0.94], [0.44, 0.48, 0.94], [-0.44, 0.48, 0.94]], '#4a3527', [0, 1, 0]);
    const R = mulberry32(31);
    for (const [x, z, r, c] of [[0.27, -0.8, 0.13, '#6f8f4a'], [-0.28, -0.05, 0.14, '#7c9a52'], [0.28, 0.14, 0.12, '#8a7f9c'], [-0.3, 0.8, 0.13, '#6f8f4a']]) P.sph(x, 0.485, z, r, c, 1, 0.6, 1, 7, 4);
    P.foliage((leaf) => {
      for (const [x, z] of [[-0.1, -0.66], [0.05, 0.02], [0.06, 0.7]]) for (let k = 0; k < 14; k++) { const a = k * 2.4 + z, q = k / 13; leaf(x + 0.04 * Math.cos(a), 0.47, z - 0.04 * Math.sin(a), a, 1.52 - q * 0.2, 0.35 + q * 0.75, 0.53 - q * 0.16 + R() * 0.05, 0.013, '#557a35', k % 3 ? '#a3b765' : '#cdc07c', [[0, 0.8], [0.5, 1], [1, 0]]); }
      for (const [x, z] of [[0.2, -0.36], [-0.27, -0.36], [0.27, 0.42], [-0.22, 0.38]]) for (let k = 0; k < 7; k++) {
        const a = k * 2.4 + x * 9, up = 1.45 - (k / 7) * 0.5, L = 0.25 + R() * 0.07, u = Math.cos(up) * L, v = Math.sin(up) * L;
        leaf(x, 0.47, z, a, up, 0, L, 0.007, '#7d9270', '#8fa383', [[0, 1], [1, 0.6]]); leaf(x + Math.cos(a) * u, 0.47 + v - 0.01, z - Math.sin(a) * u, a, up, 0, 0.11, 0.015, '#6a55a8', '#9b86d0', [[0, 0.5], [0.3, 1], [1, 0]]);
      }
      for (const [x, z] of [[-0.28, -0.82], [0.3, -0.12]]) for (let k = 0; k < 9; k++) { const q = k / 9; leaf(x, 0.47 + (1 - q) * 0.05, z, k * 2.4 + z, 1.25 - q * 0.7, 1.3, 0.2, 0.055, '#6d3b46', '#a35a62'); }
    });
  });
  // school garden raised bed 2.4 x 1.2 m: boards on corner posts, soil 4 cm below their edge; three looks with different crops
  const bedBox = (P) => {
    for (const s of [-1, 1]) { P.box(-0.6, 0.6, 0, 0.5, s * 1.2, s * 1.155, '#9a6f45'); P.box(s * 0.6, s * 0.555, 0, 0.5, -1.155, 1.155, '#a3774b'); P.quad([[s * 0.602, 0.24, -1.2], [s * 0.602, 0.25, -1.2], [s * 0.602, 0.25, 1.2], [s * 0.602, 0.24, 1.2]], '#6f4e30', [s, 0, 0]); P.quad([[-0.6, 0.24, s * 1.202], [-0.6, 0.25, s * 1.202], [0.6, 0.25, s * 1.202], [0.6, 0.24, s * 1.202]], '#6f4e30', [0, 0, s]); }
    P.quad([[-0.555, 0.46, -1.155], [0.555, 0.46, -1.155], [0.555, 0.46, 1.155], [-0.555, 0.46, 1.155]], '#4a3527', [0, 1, 0]);
  };
  const HEAD_LEAF = [[0, 0.35], [0.6, 1], [1, 0.5]]; // blunt leaf of lettuce, cabbage and chard
  prefab('raisedBed', 'prop', (P) => { // leeks and lettuce
    bedBox(P); const R = mulberry32(41);
    P.foliage((leaf) => {
      for (let i = 0; i < 9; i++) { const z = -1.0 + i * 0.25, b = 1.57 + (R() - 0.5) * 0.7; P.rod(-0.3, 0.44, z, -0.3, 0.56, z, 0.016, '#dfe6cd'); for (let k = 0; k < 5; k++) leaf(-0.3, 0.52 + k * 0.012, z, b + (k % 2) * Math.PI, 1.2 + k * 0.08, 1.3 - k * 0.22, 0.34 - k * 0.015, 0.023, '#7ba27b', '#3f6f58', [[0, 0.7], [0.4, 1], [1, 0]]); }
      for (let i = 0; i < 6; i++) { const z = -0.95 + i * 0.38, x = 0.2 + (i % 2) * 0.12, red = i % 3 === 1; for (let k = 0; k < 8; k++) { const q = k / 8; leaf(x, 0.455, z, k * 2.4 + i, 0.35 + q * 0.95, -0.55, 0.18 - q * 0.06, 0.075 - q * 0.015, red ? '#7f8f4a' : '#a9cf72', red ? '#8a3f4a' : '#7cb245', HEAD_LEAF); } }
    });
  });
  prefab('raisedBedB', 'prop', (P) => { // look 2 of raisedBed: cabbages and potatoes
    bedBox(P); const R = mulberry32(43);
    for (let i = 0; i < 5; i++) P.sph(-0.28, 0.53, -0.95 + i * 0.47, 0.085, i % 2 ? '#8db27c' : '#9dbf86', 1, 0.9, 1, 6, 4);
    P.foliage((leaf) => {
      for (let i = 0; i < 5; i++) for (let k = 0; k < 7; k++) leaf(-0.28, 0.46, -0.95 + i * 0.47, k * 0.9 + i, 0.42 + (k % 2) * 0.25, -0.7, 0.2, 0.075, '#a8c795', '#5f8f6e', HEAD_LEAF);
      for (let i = 0; i < 4; i++) { const z = -0.86 + i * 0.57, x = 0.26; for (let k = 0; k < 10; k++) { const q = k / 10, a = k * 2.4 + i; leaf(x + Math.cos(a) * 0.05 * q, 0.46 + (1 - q) * 0.13, z - Math.sin(a) * 0.05 * q, a, 0.95 - q * 0.35, 1.0, 0.2 + R() * 0.03, 0.05, '#2f6130', '#588f42'); } for (const a of [0.6, 2.7]) leaf(x, 0.6, z, a + i, 1.0, 0.2, 0.07, 0.02, '#e9e6f4', '#f7f5fb', [[0, 0.2], [0.7, 1], [1, 0.6]]); }
    });
  });
  prefab('raisedBedC', 'prop', (P) => { // look 3 of raisedBed: runner beans on canes and red chard
    bedBox(P); const R = mulberry32(47), Z = [-0.95, -0.32, 0.31, 0.94];
    for (const z of Z) for (const s of [-1, 1]) P.rod(-0.3 + s * 0.2, 0.44, z, -0.3 - s * 0.035, 1.72, z, 0.009, '#c2a466');
    P.rod(-0.3, 1.6, -1.05, -0.3, 1.6, 1.04, 0.009, '#c2a466');
    P.foliage((leaf) => {
      for (const z of Z) for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const t = (k + 0.3) / 7.2, x = -0.3 + s * (0.2 - 0.19 * t), y = 0.48 + t * 1.13, a = k * 2.4 + z * 5 + s; leaf(x, y, z, a, 0.75, 1.9, 0.19 + R() * 0.03, 0.078, '#35692f', '#66a044', [[0, 0.2], [0.35, 1], [1, 0]]); if (k % 3 === 1) leaf(x, y + 0.05, z, a + 1.5, 0.9, 0.4, 0.06, 0.02, '#c43a2e', '#e2543f', [[0, 1], [1, 0.4]]); if (k % 3 === 2) leaf(x, y, z, a - 1.4, -0.9, 0.6, 0.17, 0.008, '#5f9a3d', '#7db04f', [[0, 1], [1, 0]]); }
      for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) { // a coloured stalk each, the green blade from its end
        const z = -0.98 + i * 0.28, a = k * 1.7 + i * 0.8, up = 1.38 - (k % 2) * 0.28, L = 0.12 + R() * 0.03, u = Math.cos(up) * (L - 0.01), v = Math.sin(up) * (L - 0.01), c = i % 3 === 2 ? '#e0a83a' : '#b8304a';
        leaf(0.3, 0.455, z, a, up, 0, L, 0.011, c, c, [[0, 1], [1, 0.7]]); leaf(0.3 + Math.cos(a) * u, 0.455 + v, z - Math.sin(a) * u, a, up, 0.9, 0.19, 0.06, '#2f6b33', '#5f9a48', HEAD_LEAF);
      }
    });
  });
  prefab('polytunnel', 'prop', (P) => { // 3 x 6 m polytunnel: hoops, translucent cover, door end
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI, a1 = ((k + 1) / 12) * Math.PI;
      const x0 = Math.cos(a0) * 1.5, y0 = Math.sin(a0) * 2.0, x1 = Math.cos(a1) * 1.5, y1 = Math.sin(a1) * 2.0;
      P.rbox((x0 + x1) / 2, (y0 + y1) / 2, 0, Math.hypot(x1 - x0, y1 - y0) + 0.01, 0.03, 6.0, 0, '#e3ebe4', 0, Math.atan2(y1 - y0, x1 - x0));
    }
    for (const z of [-1.5, 0, 1.5]) for (let k = 0; k < 12; k++) { const a0 = (k / 12) * Math.PI, a1 = ((k + 1) / 12) * Math.PI; P.rod(Math.cos(a0) * 1.52, Math.sin(a0) * 2.02, z, Math.cos(a1) * 1.52, Math.sin(a1) * 2.02, z, 0.02, '#9aa1a6'); }
    for (const z of [-3.0, 3.0]) P.box(-1.5, 1.5, 0, 0.1, z - 0.04, z + 0.04, '#8b6b43');
    P.box(-0.45, 0.45, 0, 1.9, 3.0, 3.03, '#9a6f45');
  });
  prefab('compost', 'prop', (P) => { P.cyl(0, 0, 0.4, 0, 0.85, '#263238', 10, 0.3); P.cyl(0, 0, 0.32, 0.85, 0.92, '#263238', 10); });
  prefab('waterButt', 'prop', (P) => { P.cyl(0, 0, 0.32, 0.25, 1.15, '#2e5b3a', 12); P.box(-0.3, 0.3, 0, 0.25, -0.3, 0.3, '#5b4636'); P.box(0.3, 0.36, 0.35, 0.4, -0.03, 0.03, PC.black); });
  prefab('shed', 'prop', (P) => { // timber garden shed: boarded walls, felt roof on the walls, door with hinges and latch
    P.box(-0.9, 0.9, 0, 2.22, -1.2, 1.2, '#7b5a3c'); P.box(-1.05, 1.05, 2.22, 2.28, -1.3, 1.3, '#3b3f44');
    for (let k = 1; k < 9; k++) P.box(0.9, 0.903, 0, 2.22, -1.2 + k * 0.266, -1.19 + k * 0.266, '#63472f');
    P.box(0.9, 0.92, 0.05, 1.85, -0.45, 0.35, '#5d4630'); for (const y of [0.3, 1.55]) P.box(0.92, 0.93, y, y + 0.05, -0.45, -0.15, PC.black); P.box(0.92, 0.94, 0.95, 1.05, 0.24, 0.3, PC.black);
  });
  prefab('weatherStation', 'prop', (P) => { // school weather station: mast with anemometer and vane, Stevenson screen with louvres on its stand, rain gauge
    P.box(-0.12, 0.12, 0, 0.015, -0.12, 0.12, PC.grey); P.cyl(0, 0, 0.03, 0.015, 3.0, PC.grey, 8); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; P.rod(0, 3.0, 0, Math.cos(a) * 0.18, 3.0, Math.sin(a) * 0.18, 0.006, PC.grey); P.sph(Math.cos(a) * 0.18, 3.0, Math.sin(a) * 0.18, 0.035, PC.off, 1, 1, 1, 6, 4); }
    P.box(-0.25, 0.25, 2.7, 2.72, -0.015, 0.015, PC.grey); P.box(0.2, 0.3, 2.63, 2.79, -0.006, 0.006, PC.grey); P.sph(-0.25, 2.71, 0, 0.028, PC.grey, 1, 1, 1, 6, 4);
    P.box(0.52, 0.98, 1.0, 1.5, -0.28, 0.28, '#c9cdc9'); for (let k = 0; k < 6; k++) P.box(0.5, 1.0, 1.02 + k * 0.08, 1.075 + k * 0.08, -0.3, 0.3, PC.white); P.box(0.46, 1.04, 1.5, 1.55, -0.34, 0.34, PC.white); P.box(0.5, 1.0, 0.97, 1.0, -0.3, 0.3, PC.white);
    for (const [x, z] of [[0.55, -0.25], [0.55, 0.25], [0.95, -0.25], [0.95, 0.25]]) P.box(x - 0.025, x + 0.025, 0, 0.97, z - 0.025, z + 0.025, PC.white);
    P.lathe(-0.6, 0, [[0.07, 0], [0.07, 0.34], [0.08, 0.35], [0.072, 0.35], [0.02, 0.28], [0, 0.28]], '#2e7d32', 10);
  });
  prefab('sundial', 'prop', (P) => { // stone baluster with a round bronze plate; gnomon and hour lines are set for this latitude and for true north, so it tells the time by the sun of the model
    P.lathe(0, 0, [[0.25, 0], [0.25, 0.07], [0.19, 0.1], [0.15, 0.18], [0.13, 0.45], [0.15, 0.72], [0.2, 0.84], [0.3, 0.89], [0.32, 0.9], [0.32, 0.95], [0, 0.95]], '#c8c2b6', 14); P.lathe(0, 0, [[0.21, 0.95], [0.21, 0.962], [0, 0.962]], '#8d6e46', 20);
    const LAT = 0.9293, TN = 0.1854, dir = (b) => [-Math.sin(b + TN), Math.cos(b + TN)], [nx, nz] = dir(0), fx = -nx * 0.07, fz = -nz * 0.07; // true north lies 10.6 degrees from +z towards the east; the lines meet south of the middle
    for (let h = -6; h <= 6; h++) { // from six in the morning (west) to six in the evening
      const [dx, dz] = dir(Math.atan2(Math.sin(LAT) * Math.sin((h * Math.PI) / 12), Math.cos((h * Math.PI) / 12))), q = fx * dx + fz * dz, t1 = -q + Math.sqrt(q * q + 0.195 * 0.195 - 0.0049), t0 = h % 3 ? t1 - 0.05 : 0.03, w = h % 3 ? 0.0016 : 0.0026;
      P.quad([[fx + dx * t0 - dz * w, 0.9628, fz + dz * t0 + dx * w], [fx + dx * t1 - dz * w, 0.9628, fz + dz * t1 + dx * w], [fx + dx * t1 + dz * w, 0.9628, fz + dz * t1 - dx * w], [fx + dx * t0 + dz * w, 0.9628, fz + dz * t0 - dx * w]], '#2f2417', [0, 1, 0]);
    }
    P.sub(fx, 0.961, fz, 0, 0, -TN, (Q) => Q.prism([[0, 0], [0.125, 0], [0.125, 0.125 * Math.tan(LAT)], [0.105, 0.105 * Math.tan(LAT)], [0.09, 0.03]], -0.004, 0.004, '#6f5433', 'x')); // the style rises towards the pole
  });
  prefab('signpost', 'prop', (P) => { P.cyl(0, 0, 0.06, 0, 2.8, '#1f2f4d', 8); P.sph(0, 2.82, 0, 0.07, '#d4af37', 1, 1, 1, 6, 4); });
  prefab('postSign', 'prop', (P) => { for (const z of [-0.35, 0.35]) P.box(-0.04, 0.04, 0, 2.2, z - 0.04, z + 0.04, '#3a4046'); P.box(-0.03, 0.0, 1.2, 2.1, -0.45, 0.45, '#3a4046'); });
  prefab('noticeBoardX', 'prop', (P) => { for (const z of [-0.65, 0.65]) P.box(-0.05, 0.05, 0, 2.245, z - 0.05, z + 0.05, '#1f2f4d'); P.box(-0.06, 0.02, 1.0, 2.0, -0.6, 0.6, '#1f2f4d'); P.rbox(0, 2.25, 0, 0.35, 0.05, 1.45, 0, '#1f2f4d', 0, 0.2); });
  prefab('speedRamp', 'prop', (P) => { for (let k = 0; k < 8; k++) P.rbox(0, 0.03, -2.8 + k * 0.7 + 0.35, 0.6, 0.06, 0.7, 0, k % 2 ? '#f2c200' : '#1b1d1f'); });
  prefab('wallLight', 'prop', (P) => { P.box(0, 0.1, -0.08, 0.08, -0.12, 0.12, '#2b3036'); });
  prefab('wallLightLens', 'glow', (P) => P.box(0.1, 0.105, -0.05, 0.05, -0.09, 0.09, '#fff3d6'));
  prefab('cctvCam', 'prop', (P) => { // bullet camera: wall plate, arm, tilted body with a rain shield and a dark lens
    P.turnX(0, 0, [[0.05, 0], [0.05, 0.014], [0, 0.014]], PC.off, 10); P.rod(0.012, 0, 0, 0.09, -0.012, 0, 0.018, PC.off); P.rod(0.085, -0.01, 0, 0.1, -0.05, 0, 0.018, PC.off);
    P.sub(0.185, -0.07, 0, -0.32, 0, 0, (Q) => { Q.slab(-0.11, 0.1, -0.036, 0.036, -0.036, 0.036, 0.016, PC.off, 'x'); Q.box(-0.12, 0.128, 0.036, 0.043, -0.043, 0.043, PC.off); Q.turnX(0, 0, [[0.027, 0.1], [0.027, 0.106], [0, 0.103]], PC.black, 10); });
  });
  prefab('windChime', 'small', (P) => { // hung from its cord: disc, five tubes on threads, clapper with its sail
    P.rod(0, 0, 0, 0, -0.122, 0, 0.004, PC.dark); P.cyl(0, 0, 0.08, -0.14, -0.12, PC.oak, 10); P.rod(0, -0.14, 0, 0, -0.5, 0, 0.0025, PC.dark); P.cyl(0, 0, 0.026, -0.29, -0.275, PC.oak, 8); P.box(-0.004, 0.004, -0.56, -0.49, -0.026, 0.026, PC.oak);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2, x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.06; P.rod(x, -0.139, z, x, -0.166, z, 0.002, PC.dark); P.cyl(x, z, 0.01, -0.45 + k * 0.03, -0.164, PC.chrome, 6); }
  });
  prefab('birdTable', 'prop', (P) => { // feeding table on a braced post: tray with a rim and some seed, four corner posts, pitched roof with gables
    const T = '#8b6b43';
    P.box(-0.04, 0.04, 0, 1.4, -0.04, 0.04, T); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.rod(x * 0.035, 1.19, z * 0.035, x * 0.2, 1.405, z * 0.2, 0.017, T);
    P.box(-0.25, 0.25, 1.4, 1.42, -0.25, 0.25, '#a07c50'); for (const s of [-1, 1]) { P.box(-0.25, 0.25, 1.42, 1.45, s * 0.25, s * 0.232, T); P.box(s * 0.25, s * 0.232, 1.42, 1.45, -0.232, 0.232, T); } P.box(-0.12, 0.08, 1.42, 1.424, -0.09, 0.11, '#c9ad74');
    for (const x of [-0.215, 0.215]) { for (const z of [-0.21, 0.21]) P.box(x - 0.014, x + 0.014, 1.42, 1.68, z - 0.014, z + 0.014, T); P.prism([[-0.235, 1.66], [0.235, 1.66], [0, 1.822]], x - 0.008, x + 0.008, T, 'x'); }
    for (const s of [-1, 1]) P.rbox(0, 1.75, s * 0.13, 0.55, 0.03, 0.3, 0, '#5d4630', s * 0.6);
  });
  prefab('orienteer', 'prop', (P) => { // post of the orienteering course: timber, bevelled top; its small white and orange plaque is a sign (45-grounds.js)
    P.box(-0.045, 0.045, 0, 0.98, -0.045, 0.045, '#8b6b43'); P.box(-0.03, 0.03, 0.98, 1.0, -0.03, 0.03, '#a08055');
  });
  prefab('waterFeature', 'prop', (P) => { P.cyl(0, 0, 0.6, 0, 0.35, '#8d8a82', 14, 0.55); P.cyl(0, 0, 0.5, 0.3, 0.33, '#4f86a8', 14); P.cyl(0, 0, 0.12, 0.33, 0.75, '#8d8a82', 8); P.sph(0, 0.8, 0, 0.14, '#8d8a82', 1, 0.6, 1, 8, 4); });
  prefab('bicycle', 'prop', (P) => { // along local x, wheels on y 0; the frame takes the tint
    for (const x of [-0.52, 0.52]) { P.torus(x, 0.33, 0, 0.31, 0.022, '#141414', 14, 0); P.cylZ(x, 0.33, 0.025, -0.04, 0.04, '#777d82', 6); }
    const f = (ax, ay, bx, by) => P.rod(ax, ay, 0, bx, by, 0, 0.018, '#ffffff');
    f(-0.52, 0.33, -0.08, 0.3); f(-0.52, 0.33, -0.2, 0.78); f(-0.08, 0.3, -0.226, 0.842); f(-0.08, 0.3, 0.36, 0.76); f(-0.2, 0.76, 0.34, 0.8); f(0.34, 0.88, 0.52, 0.33);
    P.box(-0.34, -0.12, 0.83, 0.87, -0.05, 0.05, '#101010'); P.box(0.32, 0.36, 0.86, 0.98, -0.018, 0.018, '#101010'); P.box(0.3, 0.38, 0.96, 1.0, -0.27, 0.27, '#101010');
    P.cylZ(-0.08, 0.3, 0.07, -0.05, 0.05, '#2b3036', 8);
  });
  prefab('scooterRack', 'prop', (P) => { for (const z of [-0.97, 0.97]) P.box(-0.03, 0.03, 0, 0.6, z - 0.03, z + 0.03, '#2b3036'); for (const y of [0.12, 0.45, 0.54]) P.box(-0.02, 0.02, y, y + 0.05, -0.94, 0.94, '#2b3036'); for (let k = 0; k < 8; k++) P.box(0.02, 0.3, 0.45, 0.5, -0.89 + k * 0.25, -0.86 + k * 0.25, '#2b3036'); });
  prefab('eurobin', 'prop', (P) => { // 1100 litre wheeled refuse bin
    P.box(-0.55, 0.55, 0.15, 1.3, -0.65, 0.65, PC.white); P.rbox(0.0, 1.36, 0, 1.18, 0.1, 1.36, 0, PC.white, 0, 0.12);
    for (const [x, z] of [[0.45, 0.5], [0.45, -0.5], [-0.45, 0.5], [-0.45, -0.5]]) P.cyl(x, z, 0.08, 0, 0.15, PC.black, 8);
    P.box(0.55, 0.62, 1.0, 1.05, -0.5, 0.5, PC.steel);
  });
  prefab('slidingGate', 'prop', (P) => { // 6 m steel sliding gate rolling on its track, with drive cabinet
    P.box(0, 0.06, 0, 0.06, -3.2, 3.2, PC.steel); for (const z of [-2.5, 2.5]) P.cylX(0.098, z, 0.04, 0.005, 0.055, PC.dark, 10);
    for (const y of [0.15, 1.9]) P.box(-0.04, 0.04, y - 0.04, y + 0.04, -3.0, 3.0, '#2b3036');
    for (let k = 0; k <= 30; k++) P.box(-0.015, 0.015, 0.15, 1.95, -3.0 + k * 0.2 - 0.012, -3.0 + k * 0.2 + 0.012, '#2b3036');
    P.box(-0.15, 0.15, 0, 1.0, 3.15, 3.45, '#3a4046');
  });
}

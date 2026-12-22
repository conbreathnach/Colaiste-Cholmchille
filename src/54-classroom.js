// ---------------------------------------------------------------------------
// General classrooms, corridors and stairs: the small things that make each room its own (a jacket on a chair,
// a mug and marking on the teacher's desk), and the subject each room teaches so panel and displays agree.
// ---------------------------------------------------------------------------
// posters (see POSTERS in 57-signage.js) that go with each lesson panel 0..7 (LESSONS): Mata, Gaeilge, Stair, Tíreolaíocht, Béarla, Gnó, Creideamh, Fraincis
const THEME_POSTERS = [[1, 12], [0, 14], [3, 13], [4, 9], [5, 15], [13, 10], [11, 10], [6, 7]];
const JACKET_COLS = ['#2b3a55', '#5a1f2b', '#3d4a3a', '#1f1f23', '#7a4b2a', '#8f9aa3', '#274e6b'];
HOOK.prefabs.push(() => {
  // school jacket hung over a chair back (chair front is local +x, back rail at x = -0.215, top at 0.87)
  prefab('jacket', 'small', (P) => {
    P.box(-0.27, -0.235, 0.5, 0.9, -0.2, 0.2, PC.white);          // back panel hanging down the outside of the rail
    P.box(-0.235, -0.17, 0.84, 0.9, -0.2, 0.2, PC.white);         // collar over the top rail
    P.box(-0.2, -0.17, 0.66, 0.86, -0.2, 0.2, PC.white);          // front flap on the inside
    for (const z of [-0.215, 0.215]) P.box(-0.28, -0.24, 0.42, 0.84, z - 0.03, z + 0.03, PC.white); // sleeves hanging down
  });
});
function chairJacket(R, x, y, z, rot) {
  if (R() < 0.17) put('jacket', x, y, z, rot, JACKET_COLS[Math.floor(R() * JACKET_COLS.length)]);
}
// marking, a mug and a phone on the teacher's desk (desk top 0.75 m; the teacher sits on the -x side, the pc is at +0.12, +0.15)
function teacherDeskLife(R, x, y, z, rot) {
  const top = y + 0.75;
  { const [px, pz] = lp(x, z, rot, 0.0, -0.45); put('copies', px, top, pz, rot + (R() - 0.5) * 0.5, null); }
  if (R() < 0.8) { const [px, pz] = lp(x, z, rot, 0.1, -0.2); put('mug', px, top, pz, 0, ['#c0392b', '#2f63a8', '#e0e0e0', '#2e8b57'][Math.floor(R() * 4)]); }
  if (R() < 0.5) { const [px, pz] = lp(x, z, rot, -0.1, 0.55); put('phone', px, top, pz, rot + (R() - 0.5), null); }
}
// world boxes (for cornerPlant's occupied list) of the stretches `taken` on one wall
function takenBoxes(r, s, taken) { return taken.map(([a0, a1]) => wallBox(r, s, (a0 + a1) / 2, a1 - a0, 0.6)); }

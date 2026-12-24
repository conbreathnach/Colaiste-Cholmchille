// ---------------------------------------------------------------------------
// Signage, posters, screens and artwork, drawn into one canvas atlas. Signs are in Irish first, with English
// below: an all-Irish Gaeltacht school, and SDG 02-03 5.9 requires signage to meet the Official Languages Act.
// ---------------------------------------------------------------------------
const GA_NAMES = [
  [/Science lab/i, 'Saotharlann Eolaíochta', 'Science Laboratory'], [/Science prep/i, 'Seomra Ullmhúcháin', 'Science Preparation'],
  [/Chemical store/i, 'Stór Ceimiceán', 'Chemical Store'], [/Art room storage/i, 'Stór Ealaíne', 'Art Storage'], [/Art room/i, 'Seomra Ealaíne', 'Art Room'],
  [/kiln|Ceramics/i, 'Seomra na Tornóige', 'Kiln Room'], [/Home economics/i, 'Eacnamaíocht Bhaile', 'Home Economics'], [/Textiles/i, 'Seomra Teicstílí', 'Textiles'],
  [/Engineering/i, 'Innealtóireacht', 'Engineering'], [/Construction/i, 'Staidéar Foirgníochta', 'Construction Studies'],
  [/Technology prep/i, 'Seomra Meaisíní', 'Wood Machining & Prep'], [/Technology room/i, 'Teicneolaíocht', 'Technology'],
  [/Technical graphics/i, 'Grafaic Dhearaidh', 'Design & Comm. Graphics'], [/Multimedia/i, 'Seomra Ilmheán', 'Multimedia Room'],
  [/Music/i, 'Seomra Ceoil', 'Music Room'], [/Library/i, 'Leabharlann', 'Library'], [/Meditation/i, 'Seomra Machnaimh', 'Meditation Room'],
  [/Fitness/i, 'Seomra Aclaíochta', 'Fitness Suite'], [/Small classroom/i, 'Seomra Ranga Beag', 'Small Classroom'], [/classroom/i, 'Seomra Ranga', 'Classroom'],
  [/Vice principal/i, 'Oifig an Leas-Phríomhoide', "Deputy Principal's Office"], [/Principal/i, 'Oifig an Phríomhoide', "Principal's Office"],
  [/Reception/i, 'Fáiltiú', 'Reception'], [/Front office/i, 'Oifig Ghinearálta', 'General Office'], [/Meeting/i, 'Seomra Cruinnithe', 'Meeting Room'],
  [/Staff room/i, 'Seomra Foirne', 'Staff Room'], [/Kitchenette|Servery/i, 'Cistin', 'Kitchen'], [/Cloak/i, 'Seomra Cótaí', 'Cloakroom'],
  [/Photocopy/i, 'Seomra Fótachóipeála', 'Photocopy Room'], [/First aid/i, 'Seomra Garchabhrach', 'First Aid'], [/Guidance/i, 'Oifig Treorach', 'Guidance Office'],
  [/Pastoral/i, 'Oifig Tréadach', 'Pastoral Office'], [/HSCL/i, 'Oifig Teagmhála', 'Home School Liaison'], [/Parents/i, 'Seomra na dTuismitheoirí', "Parents' Room"],
  [/Resource/i, 'Seomra Acmhainní', 'Resource Room'], [/SEN office/i, 'Oifig RSO', 'SEN Office'], [/multi-sensory/i, 'Seomra Ilchéadfach', 'Multi-sensory Room'],
  [/Practical activities/i, 'Scileanna Saoil', 'Daily Living Skills'], [/SEN base|learning difficulties/i, 'Ionad Tacaíochta', 'SEN Base'],
  [/PE tutor control/i, 'Seomra Rialaithe', 'PE Control Room'], [/PE equipment/i, 'Stór Corpoideachais', 'PE Store'], [/Changing suite/i, 'Seomra Feistis', 'Changing Room'],
  [/Girls toilets/i, 'Leithris na gCailíní', "Girls' Toilets"], [/Boys toilets/i, 'Leithris na mBuachaillí', "Boys' Toilets"], [/Staff WC/i, 'Leithreas Foirne', 'Staff WC'],
  [/Visitors WC/i, 'Leithreas Cuairteoirí', 'Visitors WC'], [/Accessible/i, 'Leithreas Inrochtana', 'Accessible WC'], [/assisted shower/i, 'Cith Cuidithe', 'Assisted Shower'],
  [/shower|WC \/ changing/i, 'Cith agus Feistis', 'Shower & Changing'], [/GP hall/i, 'Halla Ilfheidhme', 'Multi-use Hall'], [/Dining/i, 'Bialann', 'Dining'],
  [/Atrium/i, 'Ceantar Sóisialta', 'Social Area'], [/Boiler/i, 'Seomra an Choire', 'Boiler Room'], [/Switch/i, 'Seomra Lasc', 'Switch Room'],
  [/DCC/i, 'Seomra Cumarsáide', 'Data Comms Room'], [/Plant/i, 'Seomra Gléasra', 'Plant Room'], [/GP room store/i, 'Stór an Halla', 'Hall Store'],
  [/Hoist/i, 'Ardaitheoir Earraí', 'Goods Hoist'], [/Office/i, 'Oifig', 'Office'], [/store|storage/i, 'Stór', 'Store'],
];
function gaName(r) { for (const [re, ga, en] of GA_NAMES) if (re.test(r.name)) return [ga, en]; return null; }

function plateCell(ga, en, code, kind = 'room') { // room sign 200 x 150: Irish large, over two lines where it is long, English below
  return signCell('plate|' + ga + '|' + en + '|' + kind, 168, 126, (c, w, h) => {
    const toilet = kind === 'wc', words = ga.split(' '), lines = [ga];
    roundRect(c, 1, 1, w - 2, h - 2, 8); c.fillStyle = toilet ? '#f4f6f6' : '#17324d'; c.fill();
    c.textBaseline = 'alphabetic';
    if (toilet) {
      pictoPerson(c, w / 2 - 4, 46, 34, '#17324d', /Cail|Girls/.test(ga + en) ? 'f' : /Buach|Boys/.test(ga + en) ? 'm' : /Inrochtana|Cuidithe|Accessible/.test(ga + en) ? 'wc' : 'u');
      c.textAlign = 'center'; c.fillStyle = '#17324d'; fitFont(c, ga, w - 16, 21, 600); c.fillText(ga, w / 2, 94);
      c.fillStyle = '#4d6377'; fitFont(c, en, w - 16, 14, 400); c.fillText(en, w / 2, 113); c.textAlign = 'left';
      return;
    }
    c.font = `600 25px ${SANS}`;
    if (words.length > 1 && c.measureText(ga).width > w - 26) { // break where the two lines come out most even
      const cuts = words.slice(1).map((q, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
      lines.splice(0, 1, ...cuts.sort((p, q) => Math.max(p[0].length, p[1].length) - Math.max(q[0].length, q[1].length))[0]);
    }
    c.fillStyle = '#ffffff';
    fitFont(c, lines.reduce((p, q) => (q.length > p.length ? q : p)), w - 26, 25, 600);
    lines.forEach((q, i) => c.fillText(q, 13, (lines.length > 1 ? 38 : 52) + i * 28));
    c.fillStyle = '#b9cadb'; fitFont(c, en, w - 26, 15, 400); c.fillText(en, 13, lines.length > 1 ? 96 : 84);
  });
}
function pictoPerson(c, x, y, s, col, kind) {
  c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round';
  if (kind === 'wc') { // wheelchair symbol
    c.beginPath(); c.arc(x + 2, y - s * 0.95, s * 0.16, 0, 7); c.fill();
    c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(x + 2, y - s * 0.7); c.lineTo(x, y - s * 0.15); c.lineTo(x + s * 0.5, y - s * 0.15); c.lineTo(x + s * 0.62, y + s * 0.3); c.stroke();
    c.lineWidth = s * 0.09; c.beginPath(); c.arc(x - s * 0.05, y + s * 0.12, s * 0.42, -0.3, 3.6); c.stroke();
    return;
  }
  c.beginPath(); c.arc(x, y - s * 0.95, s * 0.17, 0, 7); c.fill();
  if (kind === 'f') { c.beginPath(); c.moveTo(x - s * 0.15, y - s * 0.72); c.lineTo(x + s * 0.15, y - s * 0.72); c.lineTo(x + s * 0.38, y + s * 0.12); c.lineTo(x - s * 0.38, y + s * 0.12); c.closePath(); c.fill(); c.lineWidth = s * 0.13; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.12, y + s * 0.1); c.lineTo(x + k * s * 0.12, y + s * 0.62); c.stroke(); } }
  else { c.fillRect(x - s * 0.2, y - s * 0.72, s * 0.4, s * 0.75); c.lineWidth = s * 0.14; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.11, y); c.lineTo(x + k * s * 0.11, y + s * 0.62); c.stroke(); c.beginPath(); c.moveTo(x + k * s * 0.24, y - s * 0.64); c.lineTo(x + k * s * 0.3, y - s * 0.12); c.stroke(); } }
}
function runningMan(c, x, y, s, col) {
  c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = s * 0.16;
  c.beginPath(); c.arc(x + s * 0.18, y - s * 0.92, s * 0.15, 0, 7); c.fill();
  const P = (a, b) => [x + a * s, y + b * s];
  const line = (...pts) => { c.beginPath(); c.moveTo(...P(...pts[0])); for (const p of pts.slice(1)) c.lineTo(...P(...p)); c.stroke(); };
  line([0.08, -0.66], [-0.1, -0.15]); line([-0.1, -0.15], [0.2, 0.1], [0.15, 0.48]); line([-0.1, -0.15], [-0.32, 0.12], [-0.6, 0.18]);
  line([0.06, -0.58], [0.34, -0.38], [0.52, -0.5]); line([0.04, -0.56], [-0.22, -0.48], [-0.38, -0.66]);
}
function exitCell(dir = 'none') {
  return signCell('exit|' + dir, 300, 112, (c, w, h) => {
    c.fillStyle = '#078a3e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.fillRect(12, 14, 58, 84); c.fillStyle = '#078a3e'; c.fillRect(18, 20, 46, 78);
    runningMan(c, 110, 74, 62, '#ffffff');
    if (dir !== 'none') { c.fillStyle = '#fff'; c.save(); c.translate(w - 40, h / 2); if (dir === 'left') c.scale(-1, 1); c.beginPath(); c.moveTo(-22, -9); c.lineTo(4, -9); c.lineTo(4, -22); c.lineTo(26, 0); c.lineTo(4, 22); c.lineTo(4, 9); c.lineTo(-22, 9); c.closePath(); c.fill(); c.restore(); }
    c.fillStyle = '#fff'; c.textBaseline = 'middle'; fitFont(c, 'SLÍ AMACH', dir === 'none' ? 140 : 100, 30, 700); c.fillText('SLÍ AMACH', 150, 50);
    fitFont(c, 'EXIT', 80, 18, 500); c.fillText('EXIT', 150, 84);
  });
}
function safetyCell(kind) {
  const S = {
    extinguisher: ['#d71920', 'Múchtóir Dóiteáin', 'Fire Extinguisher'], aed: ['#078a3e', 'Díbhriseoir', 'AED Defibrillator'], eyewash: ['#078a3e', 'Folcadh Súl', 'Eye Wash'],
    goggles: ['#1f5fae', 'Caith Gloiní Cosanta', 'Wear Eye Protection'], refuge: ['#1f5fae', 'Limistéar Tearmainn', 'Refuge Area'], water: ['#1f78c1', 'Uisce Óil', 'Drinking Water'],
    alarm: ['#d71920', 'Aláram Dóiteáin', 'Fire Alarm'], nosmoking: ['#ffffff', 'Ná Caitear Tobac', 'No Smoking'], firstaid: ['#078a3e', 'Garchabhair', 'First Aid'],
  }[kind];
  return signCell('safety|' + kind, 140, 170, (c, w, h) => {
    c.fillStyle = S[0]; c.fillRect(0, 0, w, h);
    const ink = kind === 'nosmoking' ? '#222' : '#fff';
    c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineCap = 'round';
    const cx = w / 2, cy = 62;
    if (kind === 'extinguisher') { roundRect(c, cx - 16, cy - 26, 32, 64, 10); c.fill(); c.fillRect(cx - 6, cy - 40, 12, 16); c.beginPath(); c.moveTo(cx + 4, cy - 34); c.lineTo(cx + 26, cy - 30); c.stroke(); }
    else if (kind === 'aed' || kind === 'firstaid') { if (kind === 'firstaid') { c.fillRect(cx - 9, cy - 32, 18, 64); c.fillRect(cx - 32, cy - 9, 64, 18); } else { c.beginPath(); c.moveTo(cx, cy + 30); c.bezierCurveTo(cx - 60, cy - 10, cx - 20, cy - 50, cx, cy - 18); c.bezierCurveTo(cx + 20, cy - 50, cx + 60, cy - 10, cx, cy + 30); c.fill(); c.fillStyle = S[0]; c.beginPath(); c.moveTo(cx + 4, cy - 26); c.lineTo(cx - 12, cy + 2); c.lineTo(cx + 2, cy + 2); c.lineTo(cx - 6, cy + 24); c.lineTo(cx + 14, cy - 6); c.lineTo(cx, cy - 6); c.closePath(); c.fill(); } }
    else if (kind === 'eyewash') { c.beginPath(); c.ellipse(cx, cy - 6, 30, 16, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy - 6, 8, 0, 7); c.fill(); for (const k of [-16, 0, 16]) { c.beginPath(); c.moveTo(cx + k, cy + 18); c.lineTo(cx + k - 4, cy + 28); c.stroke(); } }
    else if (kind === 'goggles') { c.beginPath(); c.arc(cx, cy, 44, 0, 7); c.fillStyle = '#1f5fae'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 44, 0, 7); c.stroke(); c.fillStyle = '#fff'; roundRect(c, cx - 34, cy - 12, 30, 22, 8); c.fill(); roundRect(c, cx + 4, cy - 12, 30, 22, 8); c.fill(); c.fillRect(cx - 6, cy - 4, 12, 6); }
    else if (kind === 'refuge') { pictoPerson(c, cx - 6, cy + 10, 40, '#fff', 'wc'); }
    else if (kind === 'water') { c.beginPath(); c.moveTo(cx, cy - 36); c.bezierCurveTo(cx + 30, cy, cx + 26, cy + 30, cx, cy + 30); c.bezierCurveTo(cx - 26, cy + 30, cx - 30, cy, cx, cy - 36); c.fill(); }
    else if (kind === 'alarm') { c.beginPath(); c.moveTo(cx, cy - 34); c.bezierCurveTo(cx + 30, cy - 4, cx + 22, cy + 30, cx, cy + 30); c.bezierCurveTo(cx - 22, cy + 30, cx - 30, cy - 4, cx, cy - 34); c.fill(); }
    else if (kind === 'nosmoking') { c.strokeStyle = '#d71920'; c.lineWidth = 9; c.beginPath(); c.arc(cx, cy, 40, 0, 7); c.stroke(); c.fillStyle = '#222'; c.fillRect(cx - 30, cy - 6, 52, 12); c.beginPath(); c.moveTo(cx - 28, cy - 28); c.lineTo(cx + 28, cy + 28); c.stroke(); }
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    fitFont(c, S[1], w - 14, 17, 700); c.fillText(S[1], cx, 136);
    fitFont(c, S[2], w - 14, 13, 400); c.fillText(S[2], cx, 157); c.textAlign = 'left';
  });
}
const POSTERS = [
  ['#2e6b4f', 'Gaeilge', 'Bí ag caint!'], ['#1f4e8c', 'Matamaitic', 'y = x² − 2x + 1'], ['#5b3a8c', 'Eolaíocht', 'An tAdamh'], ['#8c3a2e', 'Stair', '1916 · 1922 · 1937'],
  ['#2b6f8f', 'Tíreolaíocht', 'Cuan na Gaillimhe'], ['#8a5a1e', 'Béarla', 'Read · Write · Think'], ['#1e3f8c', 'Fraincis', 'Bonjour !'], ['#6b2e5e', 'Ceol', 'Sean-nós'],
  ['#b3261e', 'Spórt', 'Peil Ghaelach'], ['#3f8a3a', 'Scoileanna Glasa', 'Athchúrsáil'], ['#d0587e', 'Bí Cineálta', 'Bí cineálta le chéile'], ['#2f7f86', 'Folláine', 'Aire duit féin'],
  ['#44515e', 'Clár Ama', '2026 – 2027'], ['#17324d', 'Rialacha na Scoile', 'Meas · Cothrom · Cairdeas'], ['#c06a1a', 'Seachtain na Gaeilge', 'Márta 2027'], ['#4b3b2a', 'Litríocht', 'Is fearr Gaeilge bhriste ná Béarla cliste'],
  ['#17324d', 'Fógraí', 'Notices'], ['#5b6670', 'Cruinniú Foirne', 'Dé Máirt 3.45'], ['#2a5d8f', 'Treoir Ghairme', 'CAO 2027'],
];
function posterCell(k) {
  k = ((k % POSTERS.length) + POSTERS.length) % POSTERS.length;
  const [bg, title, sub] = POSTERS[k];
  return signCell('poster|' + k, 128, 180, (c, w, h) => {
    c.scale(128 / 150, 180 / 212); w = 150; h = 212;
    const R = mulberry32(900 + k);
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h);
    c.fillStyle = bg; c.fillRect(0, 0, w, 58);
    c.fillStyle = '#fff'; fitFont(c, title, w - 16, 22, 700); c.fillText(title, 8, 36);
    c.fillStyle = bg; fitFont(c, sub, w - 16, 14, 600); c.fillText(sub, 8, 80);
    // body: a picture block and lines of text
    c.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) { c.fillStyle = ['#e8a33d', '#4fa3d1', '#7cbf6b', '#d46a6a', '#9b7fd1'][(i + k) % 5]; const x = 10 + R() * (w - 60), y = 92 + R() * 50, s = 14 + R() * 26; if (i % 2) c.fillRect(x, y, s, s); else { c.beginPath(); c.arc(x + s / 2, y + s / 2, s / 2, 0, 7); c.fill(); } }
    c.globalAlpha = 1; c.fillStyle = '#9aa1a6';
    for (let i = 0; i < 5; i++) c.fillRect(10, 160 + i * 9, (w - 20) * (0.55 + R() * 0.45), 4);
  });
}
function artCell(k) {
  return signCell('art|' + (k % 10), 180, 134, (c, w, h) => {
    const R = mulberry32(400 + (k % 10));
    if (k % 2 === 0) { // Connemara landscape: sky, hills, sea and stone walls
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ['#9cc3e6', '#f3c48b', '#b9b3d6'][k % 3]); g.addColorStop(0.6, '#e8eef0'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#6f8f7a'; c.beginPath(); c.moveTo(0, 70); for (let x = 0; x <= w; x += 20) c.lineTo(x, 55 + R() * 22); c.lineTo(w, h); c.lineTo(0, h); c.fill();
      c.fillStyle = '#4f7fa8'; c.fillRect(0, 84, w, 14);
      c.fillStyle = '#8fae5c'; c.fillRect(0, 98, w, h - 98); c.strokeStyle = '#7d7a72'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(R() * w, 100); c.lineTo(R() * w, h); c.stroke(); }
    } else { // abstract
      c.fillStyle = ['#f4efe4', '#1f2a36', '#fff7e0'][k % 3]; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#e63946', '#f4a261', '#2a9d8f', '#264653', '#e9c46a', '#8ab17d'][Math.floor(R() * 6)]; c.globalAlpha = 0.85; if (R() < 0.5) c.fillRect(R() * w, R() * h, 20 + R() * 60, 10 + R() * 50); else { c.beginPath(); c.arc(R() * w, R() * h, 10 + R() * 30, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
    }
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
  });
}
const LESSONS = [
  ['Matamaitic', 'Cothromóidí Líneacha', 'graph'], ['Gaeilge', 'An Aimsir Láithreach', 'table'], ['Stair', 'Éirí Amach na Cásca 1916', 'photo'], ['Tíreolaíocht', 'Aimsir agus Aeráid', 'map'],
  ['Béarla', 'Poetry: Seamus Heaney', 'lines'], ['Gnó', 'Buiséad an Teaghlaigh', 'bars'], ['Creideamh', 'Reiligiúin an Domhain', 'icons'], ['Fraincis', 'Les Saisons', 'icons'],
  ['Bitheolaíocht', 'Fótaisintéis', 'leaf'], ['Ceimic', 'Imoibrithe Ceimiceacha', 'bars'], ['Teicneolaíocht', 'Sábháilteacht sa Cheardlann', 'icons'], ['Innealtóireacht', 'Táthú agus Prásáil', 'photo'],
  ['Ealaín', 'Dath agus Solas', 'wheel'], ['Eacnamaíocht Bhaile', 'Bia Sláintiúil', 'wheel'], ['Teicstílí', 'Dearadh Faisin', 'photo'], ['Grafaic Dhearaidh', 'Peirspictíocht', 'cube'],
  ['Bord Bainistíochta', 'Clár an Chruinnithe', 'lines'], ['Ceol', 'Na Nótaí Ceoil', 'staff'], ['Fáilte!', 'An lá inniu', 'icons'],
];
function lessonCell(k) {
  k = ((k % LESSONS.length) + LESSONS.length) % LESSONS.length;
  const [subj, title, kind] = LESSONS[k];
  return signCell('lesson|' + k, 256, 146, (c, w, h) => {
    c.scale(256 / 320, 146 / 182); w = 320; h = 182;
    const R = mulberry32(700 + k);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#17324d'; c.fillRect(0, 0, w, 40);
    c.fillStyle = '#9fd3c7'; fitFont(c, subj, 130, 13, 600); c.fillText(subj, 10, 16);
    c.fillStyle = '#fff'; fitFont(c, title, w - 20, 19, 700); c.fillText(title, 10, 34);
    c.strokeStyle = '#17324d'; c.fillStyle = '#17324d'; c.lineWidth = 2;
    const X = 14, Y = 52, W2 = w - 28, H2 = h - 64;
    if (kind === 'graph') { c.beginPath(); c.moveTo(X + 10, Y + H2); c.lineTo(X + 10, Y); c.moveTo(X, Y + H2 - 10); c.lineTo(X + W2 * 0.55, Y + H2 - 10); c.stroke(); c.strokeStyle = '#d1495b'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 14, Y + H2 - 16); c.lineTo(X + W2 * 0.52, Y + 8); c.stroke(); c.fillStyle = '#17324d'; c.font = `600 18px ${SANS}`; c.fillText('y = 2x + 3', X + W2 * 0.6, Y + 40); c.font = `400 14px ${SANS}`; c.fillText('x = 4  →  y = 11', X + W2 * 0.6, Y + 70); }
    else if (kind === 'table') { c.font = `500 14px ${SANS}`; const rows = [['Briathar', 'Mé', 'Tú'], ['glan', 'glanaim', 'glanann tú'], ['ól', 'ólaim', 'ólann tú'], ['éist', 'éistim', 'éisteann tú']]; rows.forEach((row, i) => row.forEach((cell, j) => { c.fillStyle = i === 0 ? '#2e6b4f' : '#17324d'; c.fillText(cell, X + j * 95, Y + 18 + i * 28); })); c.strokeStyle = '#c8d0d6'; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(X, Y + 24 + (i - 1) * 28); c.lineTo(X + W2, Y + 24 + (i - 1) * 28); c.stroke(); } }
    else if (kind === 'photo') { c.fillStyle = '#c9c2b4'; c.fillRect(X, Y, W2 * 0.45, H2); c.fillStyle = '#8f8676'; c.fillRect(X + 10, Y + H2 * 0.5, W2 * 0.45 - 20, H2 * 0.4); for (let i = 0; i < 5; i++) { c.fillStyle = '#9aa1a6'; c.fillRect(X + W2 * 0.5, Y + 6 + i * 22, W2 * (0.3 + R() * 0.18), 6); } }
    else if (kind === 'map') { c.fillStyle = '#b8d9ec'; c.fillRect(X, Y, W2 * 0.5, H2); c.fillStyle = '#7fb069'; c.beginPath(); c.moveTo(X + 30, Y + 10); c.lineTo(X + 90, Y + 6); c.lineTo(X + 110, Y + 60); c.lineTo(X + 70, Y + H2 - 6); c.lineTo(X + 22, Y + 80); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = '#5a6b7a'; c.beginPath(); c.arc(X + W2 * 0.62 + i * 34, Y + 30, 12, 0, 7); c.fill(); c.fillRect(X + W2 * 0.62 + i * 34 - 2, Y + 44, 3, 14); } }
    else if (kind === 'bars') { for (let i = 0; i < 6; i++) { c.fillStyle = ['#1f4e8c', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#8ab17d'][i]; const bh = 20 + R() * (H2 - 30); c.fillRect(X + 20 + i * 44, Y + H2 - bh, 30, bh); } }
    else if (kind === 'icons') { for (let i = 0; i < 4; i++) { c.fillStyle = ['#e9c46a', '#2a9d8f', '#e76f51', '#7b5ea7'][i]; roundRect(c, X + i * 74, Y + 8, 62, 62, 10); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X + i * 74 + 31, Y + 39, 16, 0, 7); c.fill(); c.fillStyle = '#17324d'; c.font = `500 12px ${SANS}`; c.fillText(['Earrach', 'Samhradh', 'Fómhar', 'Geimhreadh'][i], X + i * 74 + 2, Y + 92); } }
    else if (kind === 'leaf') { c.fillStyle = '#7fb069'; c.beginPath(); c.ellipse(X + 80, Y + 55, 60, 30, -0.4, 0, 7); c.fill(); c.fillStyle = '#f4d35e'; c.beginPath(); c.arc(X + W2 - 30, Y + 20, 18, 0, 7); c.fill(); c.strokeStyle = '#d1495b'; c.lineWidth = 3; c.beginPath(); c.moveTo(X + W2 - 50, Y + 30); c.lineTo(X + 140, Y + 45); c.stroke(); c.fillStyle = '#17324d'; c.font = `600 14px ${SANS}`; c.fillText('CO₂ + H₂O → C₆H₁₂O₆ + O₂', X + 130, Y + 100); }
    else if (kind === 'wheel') { for (let i = 0; i < 12; i++) { c.fillStyle = `hsl(${i * 30},70%,55%)`; c.beginPath(); c.moveTo(X + 70, Y + 60); c.arc(X + 70, Y + 60, 52, (i / 12) * 6.283, ((i + 1) / 12) * 6.283); c.fill(); } c.fillStyle = '#17324d'; c.font = `500 13px ${SANS}`; ['Príomhdhathanna', 'Dathanna tánaisteacha', 'Dathanna teo / fuara'].forEach((t, i) => c.fillText('• ' + t, X + 140, Y + 30 + i * 26)); }
    else if (kind === 'cube') { c.lineWidth = 2; const p = [[90, 40], [170, 30], [220, 60], [140, 72]]; c.beginPath(); c.moveTo(...p[0]); p.forEach((q) => c.lineTo(...q)); c.closePath(); c.stroke(); for (const q of p) { c.beginPath(); c.moveTo(...q); c.lineTo(q[0], q[1] + 70); c.stroke(); } c.beginPath(); c.moveTo(90, 110); c.lineTo(140, 142); c.lineTo(220, 130); c.stroke(); c.strokeStyle = '#d1495b'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(90, 40); c.lineTo(20, 60); c.moveTo(220, 60); c.lineTo(300, 62); c.stroke(); c.setLineDash([]); }
    else if (kind === 'staff') { for (let s = 0; s < 2; s++) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(X, Y + 12 + s * 56 + i * 8); c.lineTo(X + W2, Y + 12 + s * 56 + i * 8); c.stroke(); } for (let i = 0; i < 10; i++) { const x = X + 30 + i * 26, y = Y + 14 + (i % 5) * 6 + (i > 4 ? 56 : 0); c.beginPath(); c.ellipse(x, y + 8, 6, 4.5, -0.4, 0, 7); c.fill(); c.fillRect(x + 4, y - 18, 2, 26); } }
    else { c.font = `400 14px ${SANS}`; for (let i = 0; i < 6; i++) { c.fillStyle = '#17324d'; c.fillRect(X, Y + 6 + i * 20, 6, 6); c.fillStyle = '#9aa1a6'; c.fillRect(X + 14, Y + 6 + i * 20, W2 * (0.4 + R() * 0.5), 6); } }
  });
}
function screenCell(kind) {
  return signCell('screen|' + kind, 200, 114, (c, w, h) => {
    if (kind === 'cctv') { for (let i = 0; i < 4; i++) { const x = (i % 2) * w / 2, y = Math.floor(i / 2) * h / 2; const g = c.createLinearGradient(0, y, 0, y + h / 2); g.addColorStop(0, '#5c6b73'); g.addColorStop(1, '#2d3438'); c.fillStyle = g; c.fillRect(x + 1, y + 1, w / 2 - 2, h / 2 - 2); c.fillStyle = '#8a9a9f'; c.fillRect(x + 8, y + 30, w / 2 - 16, 12); c.fillStyle = '#e0e0e0'; c.font = `500 8px ${SANS}`; c.fillText('CAM ' + (i + 1), x + 4, y + 10); } return; }
    if (kind === 'welcome') {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#17324d'); g.addColorStop(1, '#2e6b4f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; c.font = `400 17px "Uncial Antiqua", Georgia, serif`; c.fillText('Fáilte', 10, 26);
      c.font = `600 11px ${SANS}`; c.fillText('go Coláiste Cholmcille', 10, 44);
      c.fillStyle = '#cfe3d6'; c.font = `400 9px ${SANS}`; ['Dé Máirt 1 Nollaig', 'Cluiche peile 4.00 i.n.', 'Seachtain na Leabhar'].forEach((t, i) => c.fillText('• ' + t, 10, 66 + i * 14));
      c.fillStyle = '#e9c46a'; c.fillRect(w - 60, 14, 46, 46); c.fillStyle = '#17324d'; c.font = `700 16px ${SANS}`; c.fillText('10:15', w - 58, 44);
      return;
    }
    c.fillStyle = kind === 'cad' ? '#1d2733' : '#2b6cb0'; c.fillRect(0, 0, w, h);
    if (kind === 'cad') { c.strokeStyle = '#8fd3ff'; c.lineWidth = 1; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(20 + i * 18, 20); c.lineTo(60 + i * 12, 90); c.stroke(); } c.strokeStyle = '#ffd166'; c.strokeRect(110, 30, 60, 46); }
    else { c.fillStyle = '#f4f6f8'; c.fillRect(30, 16, 120, 70); c.fillStyle = '#17324d'; c.fillRect(30, 16, 120, 10); c.fillStyle = '#9aa1a6'; for (let i = 0; i < 4; i++) c.fillRect(38, 34 + i * 12, 70 + (i * 13) % 30, 5); }
    c.fillStyle = '#10151b'; c.fillRect(0, h - 10, w, 10);
  });
}
function periodicCell() {
  return signCell('periodic', 324, 200, (c, w, h) => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#17324d'; c.font = `700 14px ${SANS}`; c.fillText('An Tábla Peiriadach', 8, 16);
    const cell = 16.5, ox = 9, oy = 24;
    const cols = ['#f4a261', '#e9c46a', '#8ecae6', '#90be6d', '#cdb4db', '#ffafcc', '#bde0fe'];
    const has = (r, col) => (r === 0 ? col === 0 || col === 17 : r < 3 ? col < 2 || col > 11 : true);
    for (let r = 0; r < 7; r++) for (let k = 0; k < 18; k++) if (has(r, k)) { c.fillStyle = cols[k < 2 ? 0 : k < 12 ? 2 : k === 17 ? 6 : k > 12 ? 3 : 4]; c.fillRect(ox + k * (cell + 1), oy + r * (cell + 1), cell, cell); }
    for (let r = 0; r < 2; r++) for (let k = 0; k < 15; k++) { c.fillStyle = r ? '#ffafcc' : '#cdb4db'; c.fillRect(ox + (k + 2.5) * (cell + 1), oy + (7.4 + r) * (cell + 1), cell, cell); }
  });
}
function timetableCell() { // visual schedule for the SEN base
  return signCell('timetable', 360, 140, (c, w, h) => {
    c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#17324d'; c.font = `700 16px ${SANS}`; c.fillText('Clár an Lae', 10, 22);
    const items = [['Fáilte', '#e9c46a'], ['Léamh', '#2a9d8f'], ['Sos', '#f4a261'], ['Mata', '#1f4e8c'], ['Lón', '#90be6d'], ['Spórt', '#e76f51'], ['Abhaile', '#7b5ea7']];
    items.forEach(([t, col], i) => { const x = 8 + i * 50; roundRect(c, x, 34, 44, 72, 6); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#c8d0d6'; c.lineWidth = 2; c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x + 22, 60, 14, 0, 7); c.fill(); c.fillStyle = '#17324d'; fitFont(c, t, 40, 11, 600); c.fillText(t, x + 3, 98); });
  });
}
function scoreCell(kind) {
  if (kind === '24') return signCell('shot24', 100, 86, (c, w, h) => { c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b30'; c.font = `700 54px ${SANS}`; c.textAlign = 'center'; c.fillText('24', w / 2, 64); c.textAlign = 'left'; });
  return signCell('scoreboard', 300, 120, (c, w, h) => {
    c.fillStyle = '#0b0d10'; c.fillRect(0, 0, w, h);
    c.font = `600 15px ${SANS}`; c.fillStyle = '#e8e8e8'; c.textAlign = 'center';
    c.fillText('BAILE', 50, 24); c.fillText('CUAIRT', w - 50, 24); c.fillText('TRÉIMHSE 2', w / 2, 104);
    c.fillStyle = '#ff3b30'; c.font = `700 40px ${SANS}`; c.fillText('34', 50, 74); c.fillText('29', w - 50, 74);
    c.fillStyle = '#ffd60a'; c.font = `700 32px ${SANS}`; c.fillText('06:41', w / 2, 66); c.textAlign = 'left';
  });
}
function floorCell(lv) {
  const names = [['0', 'Urlár na Talún', 'Ground Floor'], ['1', 'An Chéad Urlár', 'First Floor'], ['2', 'An Dara hUrlár', 'Second Floor'], ['-1', 'Urlár Íochtarach', 'Lower Ground Floor']][lv];
  return signCell('floor|' + lv, 256, 96, (c, w, h) => {
    roundRect(c, 1, 1, w - 2, h - 2, 8); c.fillStyle = '#17324d'; c.fill();
    c.fillStyle = '#e9c46a'; c.font = `700 64px ${SANS}`; c.fillText(names[0], 16, 72);
    c.fillStyle = '#fff'; fitFont(c, names[1], 170, 24, 600); c.fillText(names[1], 70, 46); c.fillStyle = '#b9cadb'; fitFont(c, names[2], 170, 16, 400); c.fillText(names[2], 70, 70);
  });
}
function wayCell(id, lines) { // directional sign: [arrow, irish, english]
  return signCell('way|' + id, 300, 40 + lines.length * 34, (c, w, h) => {
    roundRect(c, 1, 1, w - 2, h - 2, 8); c.fillStyle = '#17324d'; c.fill();
    lines.forEach(([arrow, ga, en], i) => {
      const y = 22 + i * 34;
      c.fillStyle = '#e9c46a'; c.font = `700 22px ${SANS}`; c.fillText(arrow, 12, y + 12);
      c.fillStyle = '#fff'; fitFont(c, ga, 180, 18, 600); c.fillText(ga, 46, y + 6);
      c.fillStyle = '#b9cadb'; fitFont(c, en, 180, 12, 400); c.fillText(en, 46, y + 22);
      if (i < lines.length - 1) { c.fillStyle = '#2d4a66'; c.fillRect(10, y + 30, w - 20, 1); }
    });
  });
}
function flagCell(kind) {
  return signCell('flag|' + kind, 192, 96, (c, w, h) => {
    if (kind === 'ireland') { c.fillStyle = '#169b62'; c.fillRect(0, 0, w / 3, h); c.fillStyle = '#ffffff'; c.fillRect(w / 3, 0, w / 3, h); c.fillStyle = '#ff883e'; c.fillRect((2 * w) / 3, 0, w / 3 + 1, h); return; }
    if (kind === 'green') { c.fillStyle = '#1e8f3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, h / 2 - 6, 26, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w / 2, h / 2 - 6, 9, 17, 0.6, 0, 7); c.fill(); c.font = `700 11px ${SANS}`; c.textAlign = 'center'; c.fillText('SCOILEANNA GLASA', w / 2, h - 10); c.textAlign = 'left'; return; }
    c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(34, 22); c.lineTo(62, 22); c.lineTo(62, 52); c.quadraticCurveTo(48, 70, 34, 52); c.closePath(); c.fill();
    c.fillStyle = '#17324d'; c.fillRect(46, 26, 4, 30); c.fillRect(38, 34, 20, 4);
    c.fillStyle = '#fff'; c.font = `400 15px "Uncial Antiqua", Georgia, serif`; c.fillText('Coláiste', 74, 42); c.fillText('Cholmcille', 74, 62);
  });
}
function roadTextCell(text) { // white road marking text on transparent background
  return signCell('road|' + text, 256, 72, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#f4f4ef'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, text, w - 10, 58, 700); c.fillText(text, w / 2, h / 2 + 2); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; });
}
function baySymbolCell(kind) { // painted bay symbols
  return signCell('bay|' + kind, 96, 96, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = kind === 'ev' ? '#1e8f3c' : '#1f5fae'; roundRect(c, 4, 4, w - 8, h - 8, 6); c.fill();
    if (kind === 'ev') { c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(30, 28, 26, 40); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(44, 34); c.lineTo(36, 50); c.lineTo(44, 50); c.lineTo(40, 62); c.lineTo(52, 44); c.lineTo(44, 44); c.closePath(); c.fill(); c.beginPath(); c.moveTo(56, 40); c.lineTo(66, 40); c.lineTo(66, 70); c.stroke(); }
    else pictoPerson(c, 44, 60, 30, '#fff', 'wc');
  });
}
function yieldCell() { // GÉILL SLÍ (yield) sign face
  return signCell('yield', 140, 124, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#d71920'; c.beginPath(); c.moveTo(4, 6); c.lineTo(w - 4, 6); c.lineTo(w / 2, h - 4); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(22, 18); c.lineTo(w - 22, 18); c.lineTo(w / 2, h - 28); c.closePath(); c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.font = `700 15px ${SANS}`; c.fillText('GÉILL', w / 2, 40); c.font = `700 13px ${SANS}`; c.fillText('SLÍ', w / 2, 56); c.font = `600 10px ${SANS}`; c.fillText('YIELD', w / 2, 70); c.textAlign = 'left';
  });
}
function stopCell() { // STOP (RUS 027): white-edged red octagon
  return signCell('stop', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const oct = (r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.closePath(); c.fill(); };
    oct(63, '#ffffff'); oct(57, '#d71920');
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, 'STOP', 92, 40, 700); c.fillText('STOP', w / 2, h / 2 + 2);
  });
}
function noEntryCell() { // NO ENTRY (RUS 019): red disc with a white bar
  return signCell('noentry', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, 63, 0, 7); c.fill();
    c.fillStyle = '#d71920'; c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(w / 2 - 42, h / 2 - 11, 84, 22);
  });
}
function schoolSignCell() {
  return signCell('schoolsign', 420, 150, (c, w, h) => {
    c.fillStyle = '#17324d'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e9c46a'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(26, 34); c.lineTo(66, 34); c.lineTo(66, 78); c.quadraticCurveTo(46, 104, 26, 78); c.closePath(); c.fill();
    c.fillStyle = '#17324d'; c.fillRect(43, 40, 6, 44); c.fillRect(32, 52, 28, 6);
    c.fillStyle = '#fff'; c.font = `400 36px "Uncial Antiqua", Georgia, serif`; c.fillText('Coláiste Cholmcille', 82, 66);
    c.fillStyle = '#cfe3d6'; c.font = `500 17px ${SANS}`; c.fillText('Indreabhán, Co. na Gaillimhe', 84, 98);
    c.fillStyle = '#e9c46a'; c.font = `600 15px ${SANS}`; c.fillText('Fáilte · Welcome', 84, 126);
  });
}
function assemblyCell() {
  return signCell('assembly', 200, 230, (c, w, h) => {
    c.fillStyle = '#078a3e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff';
    for (const [x, y] of [[70, 70], [130, 70], [70, 130], [130, 130]]) { c.beginPath(); c.arc(x, y - 14, 9, 0, 7); c.fill(); c.fillRect(x - 8, y - 4, 16, 26); }
    c.strokeStyle = '#fff'; c.lineWidth = 5; for (const [x0, y0, x1, y1] of [[20, 20, 46, 46], [180, 20, 154, 46], [20, 180, 46, 154], [180, 180, 154, 154]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    c.textAlign = 'center'; fitFont(c, 'Pointe Cruinnithe', w - 16, 20, 700); c.fillText('Pointe Cruinnithe', w / 2, 200); fitFont(c, 'Assembly Point', w - 16, 14, 400); c.fillText('Assembly Point', w / 2, 220); c.textAlign = 'left';
  });
}
function controlCell(n) { // control plate of an orienteering post: number above the white and orange square cut from corner to corner
  return signCell(`orienteer${n}`, 60, 85, (c, w, h) => {
    c.fillStyle = '#f7f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2329'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 24px ${SANS}`; c.fillText(String(30 + n), w / 2, 16);
    const x = 8, y = 32, q = w - 16; c.fillStyle = '#e8641c'; c.beginPath(); c.moveTo(x, y + q); c.lineTo(x + q, y + q); c.lineTo(x + q, y); c.closePath(); c.fill(); c.strokeStyle = '#8a8f94'; c.lineWidth = 1; c.strokeRect(x, y, q, q);
  });
}
function sliCell() { // Slí na Sláinte walking route marker (Irish Heart Foundation), suggested in SDG 02-03 11.2(h)
  return signCell('sli', 110, 150, (c, w, h) => {
    c.fillStyle = '#1f5fae'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c200'; c.fillRect(0, 0, w, 46);
    c.fillStyle = '#1f5fae'; c.font = `700 15px ${SANS}`; c.fillText('Slí na', 8, 20); c.fillText('Sláinte', 8, 39);
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(56, 66, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(54, 76); c.lineTo(50, 104); c.lineTo(38, 126); c.moveTo(50, 104); c.lineTo(66, 124); c.moveTo(52, 84); c.lineTo(70, 96); c.moveTo(52, 84); c.lineTo(38, 96); c.stroke();
    c.fillStyle = '#fff'; c.font = `700 12px ${SANS}`; c.fillText('1 km', 70, 140);
  });
}
function noticeCell() {
  return signCell('noticeX', 220, 170, (c, w, h) => {
    c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h);
    const R = mulberry32(55);
    for (let i = 0; i < 5; i++) { const x = 8 + (i % 3) * 70, y = 10 + Math.floor(i / 3) * 80; c.fillStyle = ['#ffffff', '#fff3b0', '#d8ecff', '#ffd6d6', '#d9f2d9'][i]; c.fillRect(x, y, 62, 72); c.fillStyle = POSTERS[(i * 3) % POSTERS.length][0]; c.fillRect(x + 4, y + 4, 54, 14); c.fillStyle = '#9aa1a6'; for (let k = 0; k < 4; k++) c.fillRect(x + 4, y + 26 + k * 10, 30 + R() * 24, 4); }
  });
}

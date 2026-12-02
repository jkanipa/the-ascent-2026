// ═══════════════════════════════════════════════════════════════════════════
//  PROTOTYPE — "The Lab That Moved" (Base Camp).
//  A colleague builds the lab at Site A → it moves to a new building at Site B →
//  the building turns out unsafe and is demolished → the lab comes home and is
//  rebuilt, better → match cut: the sled tracks become the year's lab availability.
//  Everything in [brackets] is placeholder; edit LAB below.
// ═══════════════════════════════════════════════════════════════════════════
const LAB = {
  name: '[Lab name]',
  hero: '06', helpers: ['leader', '01', '10'],
  siteA: '[Base Camp lab]', siteB: '[Building B]',
  when: '[Month] – [Month] 2026  ·  [Site A] → [Site B] → [Site A]',
  captions: {
    build: '[Name 06] sets up the [HiL] lab  ·  [Month]',
    move: '[Month]  ·  the lab moves to [Building B]',
    unsafe: '[Month]  ·  [Building B] declared unsafe — to be demolished',
    back: 'Back to Base Camp',
  },
  headline: ['We built the lab twice —', 'and came home stronger.'],
  sign: 'MOVE TO  [BUILDING B]  →',
  what: ['[Lab moved to a new building', 'in [Month] to gain space.]', '[Building found unsafe in [Month].]'],
  impact: ['[NN] days of reduced capacity', '[N] HiL benches moved twice', '[N] releases re-planned'],
  how: ['[Temporary rigs kept tests running]', '[Staged move back over N weekends]', '[Lab rebuilt with upgrades]'],
  result: { big: '[NN] days', sub: '[from unsafe notice to lab back online]' },
  quote: '“[A line from the person who built it — twice.]”',
  quoteBy: '[Name 06]  ·  [Role]',
  chart: { y: 'LAB AVAILABILITY', move: '[Move to Building B]', unsafe: '[Building declared unsafe]', back: '[Back online · Month]', lost: '≈ [NN] bench-days lost',
    line: 'The journey, measured: every step showed up in lab time.', fixed: 'Home again — and stronger than before.' },
  deep: {
    timeline: [['[Month]', '[Lab established at Site A]'], ['[Month]', '[Lab moved to Building B]'], ['[Month]', '[Structural issue found; building declared unsafe]'],
      ['[Month]', '[Temporary rigs set up; tests prioritised]'], ['[Month]', '[Building demolished; lab moved back to Site A]'], ['[Month]', '[Lab rebuilt with upgrades, back online]']],
    metrics: [['[Lab availability]', '[NN] %', '[NN] %'], ['[Benches moved]', '[N]', '—'], ['[Days of reduced capacity]', '[NN]', '0'], ['[Upgrades added in the rebuild]', '—', '[N]']],
    lessons: ['[Check the ground before you build: site surveys before every move.]', '[Keep a portable fallback rig ready for any outage.]', '[Moving is a project: plan it with owners, dates and a rollback.]'],
  },
};

// ── timeline (seconds) ──
const LT = { dur: 63, build0: 1.0, build1: 7.4, lights1: 7.5, sign: 9.0, tear0: 10.6, tear1: 12.6, haul0: 13.0, haul1: 19.4,
  bBuild0: 19.4, bBuild1: 22.6, cheerB: 22.8, crack0: 24.4, tilt0: 25.6, tilt1: 27.6, tag: 27.4, shrug: 28.4, dem0: 30.2, dem1: 32.6,
  ret0: 33.2, ret1: 39.2, help0: 36.4, rebuild0: 40.0, rebuild1: 43.6, v2: 43.2, cheerA: 44.4, head: 40.4, cut: 46.6, morph: 48.2, chart: 49.6, panel: 53.6 };
const LBEATS = [[0, 'Site A'], [LT.tear0, 'The move'], [LT.crack0, 'Unsafe'], [LT.ret0, 'Coming home'], [LT.cut, 'The cost'], [LT.panel, 'The story']];

// ── world ──
const G = 880, LSZ = 175, LHARN = 77, HA = 1000, HB = 3350, PANB = 2350;
const LOOK = id => id === 'leader' ? LEADER.look : (TEAM.find(p => p.id === id) || TEAM[0]).look;
let LRIDGES = null, LSAS = null, BCRACKS = null, LSCENE = null, LTENTS = [];
function buildLab() {
  LRIDGES = [makeRidge(11, 610, 13, 170, 330, 190, 380, -200, 3800), makeRidge(23, 650, 16, 90, 200, 150, 300, -200, 4000), makeRidge(37, 690, 12, 40, 110, 200, 400, -200, 4400)];
  LSAS = makeSnowfield(4600, 110);
  if (PGL) LSCENE = { view: 'bc', ground: makeGround('moraine', PANB + 1400) };
  // Base Camp: expedition tents scattered over the moraine (world x, ground y, colour), far to near
  const rt = rng(303), cols = ['#e0a22c', '#e0a22c', '#d8662a', '#e0a22c', '#b83a2c', '#d8662a', '#3f6e52', '#e8b640'];
  LTENTS = [];
  for (let i = 0; i < 30; i++) { const y = 690 + Math.pow(rt(), 1.2) * 150, wx = i < 24 ? -500 + rt() * 2900 : 3800 + rt() * 900; if (Math.abs(wx - HA) < 230 && y > 780) continue;
    LTENTS.push({ wx, y, s: (y - HZ) * 0.42, col: cols[i % cols.length], side: 1 }); }
  LTENTS.sort((a, b) => a.y - b.y);
  const r = rng(77); BCRACKS = [];
  for (let k = 0; k < 7; k++) { const dir = k % 2 ? 1 : -1, pts = [[HB + (r() - 0.5) * 200, G - 18]]; let ang = (dir > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.5;
    for (let i = 0; i < 14; i++) { ang += (r() - 0.5) * 0.7; const p = pts[pts.length - 1]; pts.push([p[0] + Math.cos(ang) * 22, p[1] + Math.abs(Math.sin(ang)) * 9 + 3]); }
    BCRACKS.push({ pts, d: r() * 0.4 }); }
}
function camX(t) { return PANB * (io(seg(t, LT.haul0 + 0.2, LT.haul1 + 0.2)) - io(seg(t, LT.ret0 + 0.2, LT.ret1 + 0.2))); }
function heroX(t) {
  if (t < LT.haul0) return HA - 210;
  if (t < LT.ret0) return lerp(HA - 210, HB - 340, seg(t, LT.haul0, LT.haul1) * 0.85 + io(seg(t, LT.haul0, LT.haul1)) * 0.15);
  return lerp(HB - 340, HA - 200, seg(t, LT.ret0, LT.ret1) * 0.85 + io(seg(t, LT.ret0, LT.ret1)) * 0.15);
}
function hutProg(t) { return Math.max(io(seg(t, LT.build0, LT.build1)) * (1 - io(seg(t, LT.tear0, LT.tear1))), io(seg(t, LT.rebuild0, LT.rebuild1))); }
function bProg(t) { return io(seg(t, LT.bBuild0, LT.bBuild1)); }

// ── props ──
// a part of a structure that drops into place while prog passes [a, b]
const part = (prog, a, b) => { const u = clamp((prog - a) / (b - a)); return { a: io(u), dy: -46 * (1 - eo(u)) }; };
function hut(x, prog, lights, v2, t) {
  if (prog <= 0.001) return; const b = G - 18;
  X.save(); X.lineJoin = 'round';
  let p = part(prog, 0, 0.14); X.globalAlpha = p.a; X.fillStyle = '#4a3c30'; X.fillRect(x - 185, b - 12 + p.dy, 370, 14); X.fillStyle = '#6b5644'; X.fillRect(x - 185, b - 12 + p.dy, 370, 3);
  p = part(prog, 0.1, 0.3); X.globalAlpha = p.a; X.fillStyle = '#9aa1ab'; for (const dx of [-165, -58, 58, 165]) X.fillRect(x + dx - 4, b - 12 - 192 * p.a, 8, 192 * p.a);
  p = part(prog, 0.28, 0.5); if (p.a > 0) { X.globalAlpha = p.a; X.fillStyle = '#dde2ea'; X.fillRect(x - 168, b - 205 + p.dy, 336, 193);
    X.strokeStyle = 'rgba(120,130,150,0.5)'; X.lineWidth = 1; for (let k = 1; k < 6; k++) { X.beginPath(); X.moveTo(x - 168 + k * 56, b - 205 + p.dy); X.lineTo(x - 168 + k * 56, b - 12 + p.dy); X.stroke(); }
    // the cut-away: we see into the lab
    const wy = b - 170 + p.dy; X.fillStyle = '#1b2232'; X.fillRect(x - 130, wy, 230, 116);
    if (lights > 0) { const g = X.createLinearGradient(0, wy, 0, wy + 116); g.addColorStop(0, `rgba(255,214,160,${0.45 * lights})`); g.addColorStop(1, `rgba(255,190,120,${0.12 * lights})`); X.fillStyle = g; X.fillRect(x - 130, wy, 230, 116); } }
  p = part(prog, 0.45, 0.62); if (p.a > 0) { X.globalAlpha = p.a; const wy = b - 160 + p.dy;
    for (let k = 0; k < 3; k++) { const rx = x - 118 + k * 72; X.fillStyle = '#10141d'; X.fillRect(rx, wy, 54, 96); X.fillStyle = '#2a3142'; for (let j = 0; j < 6; j++) X.fillRect(rx + 4, wy + 6 + j * 15, 46, 10);
      for (let j = 0; j < 6; j++) for (let q = 0; q < 4; q++) { const on = lights > 0 && hsh(k * 50 + j * 7 + q + Math.floor(t * 3 + q)) > 0.35;
        X.fillStyle = on ? (q === 3 ? '#ffb347' : '#7dff9a') : '#3a4256'; X.fillRect(rx + 8 + q * 9, wy + 10 + j * 15, 4, 3); } }
    X.strokeStyle = '#d9b46a'; X.lineWidth = 1.4; X.globalAlpha = p.a * 0.8; X.beginPath(); X.moveTo(x - 64, wy + 30); X.quadraticCurveTo(x - 40, wy + 60, x - 10, wy + 32); X.stroke(); }
  p = part(prog, 0.6, 0.78); if (p.a > 0) { X.globalAlpha = p.a; X.fillStyle = '#8c2a22'; X.beginPath(); X.moveTo(x - 196, b - 202 + p.dy); X.lineTo(x + 196, b - 202 + p.dy); X.lineTo(x + 172, b - 240 + p.dy); X.lineTo(x - 172, b - 240 + p.dy); X.closePath(); X.fill();
    X.fillStyle = '#e8e2d4'; X.fillRect(x - 196, b - 204 + p.dy, 392, 4); X.fillStyle = GOLD; X.fillRect(x - 172, b - 241 + p.dy, 344, 2); }
  p = part(prog, 0.76, 0.92); if (p.a > 0) { X.globalAlpha = p.a; X.fillStyle = '#39404d'; X.fillRect(x + 118, b - 130 + p.dy, 40, 118); X.fillStyle = GOLD; X.fillRect(x + 150, b - 72 + p.dy, 3, 8);
    X.fillStyle = '#14161c'; X.fillRect(x - 110, b - 198 + p.dy, 200, 24); text(LAB.name, x - 10, b - 181 + p.dy, { font: F.mono(13, 400), color: GOLD_HI, align: 'center', a: p.a, noUnder: true }); }
  // the rebuild's upgrades
  if (v2 > 0) { p = part(v2, 0, 1); X.globalAlpha = p.a;
    X.fillStyle = '#1f3a66'; X.save(); X.translate(x - 60, b - 248 + p.dy); X.transform(1, 0, -0.35, 1, 0, 0); X.fillRect(-60, -22, 120, 22); X.strokeStyle = '#8fb6e8'; X.lineWidth = 0.8;
    for (let k = 1; k < 4; k++) { X.beginPath(); X.moveTo(-60 + k * 30, -22); X.lineTo(-60 + k * 30, 0); X.stroke(); } X.restore();
    X.strokeStyle = '#c9ccd2'; X.lineWidth = 2; X.beginPath(); X.moveTo(x + 130, b - 238 + p.dy); X.lineTo(x + 130, b - 300 + p.dy); X.stroke();
    if (Math.sin(t * 5) > 0) dotLight(x + 130, b - 302 + p.dy, 3, p.a, '255,90,70');
    X.fillStyle = GOLD; X.fillRect(x + 166, b - 110 + p.dy, 34, 20); text('v2', x + 183, b - 95 + p.dy, { font: F.mono(13, 400), color: '#14161c', align: 'center', a: p.a, noUnder: true });
    X.fillStyle = '#cfd5de'; X.fillRect(x + 196, b - 120 + p.dy, 90, 108); X.fillStyle = '#10141d'; X.fillRect(x + 210, b - 100 + p.dy, 60, 66); }
  X.restore();
  if (lights > 0 && prog > 0.9) { glow(x - 15, b - 112, 260, 'rgba(255,200,130,0.35)', lights); dotLight(x + 230, b - 150, 4, lights); }
}
// the new building: a three-storey concrete frame with ribbon glazing, bay by bay; tilt sinks it to the right; dem drops it top-first into rubble
function building(x, prog, tilt, dem, lights, flick, t) {
  if (prog <= 0.001) return; const b = G - 18, w = 460, h = 330, x0 = x - w / 2;
  if (dem > 0.55) rubble(x, b, io(seg(dem, 0.55, 1)));
  if (dem >= 1) return;
  X.save(); X.translate(x0, b); X.rotate(tilt); X.translate(0, tilt * 200);
  let p = part(prog, 0, 0.1); X.globalAlpha = p.a * (1 - io(seg(dem, 0.75, 1))); X.fillStyle = '#8f8b84'; X.fillRect(-14, -14 + p.dy, w + 28, 14); X.fillStyle = '#aaa69e'; X.fillRect(-14, -14 + p.dy, w + 28, 3);
  const cols = 4, rows = 3, pw = w / cols, ph = (h - 30) / rows, flk = flick > 0 && Math.sin(t * 37) > 0.2 ? 0.25 : 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, a0 = 0.3 + i * 0.045;
    p = part(prog, a0, a0 + 0.12); if (p.a <= 0) continue;
    const order = (rows - 1 - r) * cols + c, du = clamp((dem - order * 0.045) / 0.32), fall = 520 * ei(du);
    if (du >= 1) continue;
    X.save(); X.globalAlpha = p.a * (1 - du * 0.9); const px = c * pw, py = -14 - (r + 1) * ph + p.dy + fall;
    X.translate(px + pw / 2, py + ph / 2); X.rotate(du * (c % 2 ? 0.6 : -0.5)); X.translate(-pw / 2, -ph / 2);
    // concrete: columns and the floor slab, lit from the right
    const cg = X.createLinearGradient(0, 0, pw, 0); cg.addColorStop(0, '#b3afa7'); cg.addColorStop(1, '#d6d2ca'); X.fillStyle = cg; X.fillRect(0, 0, pw, ph);
    X.fillStyle = '#9b968e'; X.fillRect(0, ph - 9, pw, 9); X.fillStyle = 'rgba(255,255,255,0.35)'; X.fillRect(0, ph - 9, pw, 1.5);
    // glazing: the sky reflected, darker below; warm interior when the lights are on
    const gx = 8, gy = 10, gw = pw - 16, gh = ph - 26;
    const gg = X.createLinearGradient(0, gy, 0, gy + gh); gg.addColorStop(0, '#8ea3c2'); gg.addColorStop(0.45, '#4a5f82'); gg.addColorStop(1, '#232f45'); X.fillStyle = gg; X.fillRect(gx, gy, gw, gh);
    if (lights > 0 && hsh(i + 3) > 0.3) { const lg = X.createLinearGradient(0, gy, 0, gy + gh); lg.addColorStop(0, `rgba(255,214,160,${0.15 * lights * flk})`); lg.addColorStop(1, `rgba(255,190,120,${0.55 * lights * flk})`); X.fillStyle = lg; X.fillRect(gx, gy, gw, gh); }
    X.fillStyle = 'rgba(255,255,255,0.16)'; X.beginPath(); X.moveTo(gx + gw * 0.15, gy + gh); X.lineTo(gx + gw * 0.55, gy); X.lineTo(gx + gw * 0.75, gy); X.lineTo(gx + gw * 0.35, gy + gh); X.closePath(); X.fill();
    X.strokeStyle = '#3a4050'; X.lineWidth = 2; X.beginPath(); X.moveTo(gx + gw / 2, gy); X.lineTo(gx + gw / 2, gy + gh); X.stroke(); X.lineWidth = 1.5; X.strokeRect(gx, gy, gw, gh);
    X.fillStyle = 'rgba(0,0,0,0.25)'; X.fillRect(gx, gy + gh, gw, 2.5);
    if (r === 0 && c === 1) { X.fillStyle = '#2b3240'; X.fillRect(gx + 6, gy + 8, gw - 12, gh - 8); X.fillStyle = 'rgba(160,190,230,0.4)'; X.fillRect(gx + 8, gy + 10, gw / 2 - 10, gh - 12); }   // entrance
    X.restore(); }
  p = part(prog, 0.85, 0.96); const ra = p.a * (1 - io(seg(dem, 0, 0.2)));
  if (ra > 0) { X.globalAlpha = ra; X.fillStyle = '#c4c0b8'; X.fillRect(-10, -h - 16 + p.dy, w + 20, 18); X.fillStyle = '#9b968e'; X.fillRect(-10, -h + 0 + p.dy, w + 20, 2);
    X.strokeStyle = '#7c7870'; X.lineWidth = 1.5; for (let k = 0; k <= 12; k++) { X.beginPath(); X.moveTo(-6 + k * 39, -h - 16 + p.dy); X.lineTo(-6 + k * 39, -h - 34 + p.dy); X.stroke(); } X.beginPath(); X.moveTo(-6, -h - 34 + p.dy); X.lineTo(w + 6, -h - 34 + p.dy); X.stroke();   // roof railing
    X.fillStyle = '#8d939b'; X.fillRect(w - 120, -h - 48 + p.dy, 70, 32);                                                                                                         // rooftop plant
    X.fillStyle = '#14161c'; X.fillRect(w / 2 - 110, -h - 80 + p.dy, 220, 30);
    text(LAB.siteB, w / 2, -h - 59 + p.dy, { font: F.mono(15, 400), color: '#e8f2ff', align: 'center', a: ra, noUnder: true }); }
  X.restore();
}
// what is left after the demolition: broken slabs, blocks and bent rebar
function rubble(x, b, a) { if (a <= 0) return; const r = rng(818); X.save(); X.globalAlpha = a;
  X.fillStyle = 'rgba(20,18,16,0.3)'; X.beginPath(); X.ellipse(x, b + 4, 300, 22, 0, 0, 7); X.fill();
  X.fillStyle = '#7d7871'; X.beginPath(); X.moveTo(x - 280, b + 6); X.quadraticCurveTo(x - 120, b - 70 * a, x + 10, b - 84 * a); X.quadraticCurveTo(x + 150, b - 60 * a, x + 290, b + 6); X.closePath(); X.fill();
  for (let i = 0; i < 46; i++) { const u = r() * 2 - 1, px = x + u * 250, top = b - (1 - u * u) * 78 * a, py = top + r() * (b - top), sw = 14 + r() * 34, sh = 8 + r() * 16, ang = (r() - 0.5) * 1.2, tone = 150 + r() * 70;
    X.save(); X.translate(px, py); X.rotate(ang); X.fillStyle = `rgb(${tone},${tone - 4},${tone - 10})`; X.fillRect(-sw / 2, -sh / 2, sw, sh); X.fillStyle = 'rgba(0,0,0,0.25)'; X.fillRect(-sw / 2, sh / 2 - 3, sw, 3);
    if (r() > 0.75) { X.fillStyle = '#3d4a63'; X.fillRect(-sw / 2 + 3, -sh / 2 + 2, sw * 0.5, sh * 0.5); } X.restore(); }
  X.strokeStyle = '#6b4b36'; X.lineWidth = 1.8; for (let i = 0; i < 9; i++) { const px = x + (r() - 0.5) * 360, py = b - r() * 50 * a; X.beginPath(); X.moveTo(px, py); X.quadraticCurveTo(px + 10, py - 30, px + (r() - 0.5) * 40, py - 40 - r() * 20); X.stroke(); }
  X.restore(); }
function cracksB(p) { if (p <= 0) return; X.save(); X.lineCap = 'round';
  for (const c of BCRACKS) { const u = clamp((p - c.d) / (1 - c.d)); if (u <= 0) continue; const n = Math.max(2, Math.ceil(u * c.pts.length));
    X.strokeStyle = 'rgba(25,45,85,0.85)'; X.lineWidth = 2.4; pathOf(c.pts.slice(0, n)); X.stroke(); X.strokeStyle = 'rgba(160,200,240,0.6)'; X.lineWidth = 0.8; pathOf(c.pts.slice(0, n).map(q => [q[0] + 1, q[1] + 1.5])); X.stroke(); }
  X.restore(); }
function redTag(x, y, a, t) { if (a <= 0) return; const s = 1 + 0.6 * (1 - eo(clamp(a * 1.5)));
  X.save(); X.globalAlpha = clamp(a * 2); X.translate(x, y); X.rotate(-0.07); X.scale(s, s);
  X.fillStyle = '#c0392b'; X.fillRect(-120, -36, 240, 72); X.strokeStyle = '#fff'; X.lineWidth = 2; X.strokeRect(-112, -28, 224, 56); X.restore();
  X.save(); X.translate(x, y); X.rotate(-0.07); X.scale(s, s); text('UNSAFE', 0, 2, { font: F.sans(30, 500), ls: 8, color: '#fff', align: 'center', a: clamp(a * 2), noUnder: true });
  text('[to be demolished]', 0, 22, { font: F.mono(12), color: '#ffe5e0', align: 'center', a: clamp(a * 2), ph: '#ffe5e0' }); X.restore(); }
let DPUFF = null;
function dustPuff() { if (DPUFF) return DPUFF; DPUFF = document.createElement('canvas'); DPUFF.width = DPUFF.height = 128; const c = DPUFF.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(176,166,152,0.95)'); g.addColorStop(0.5, 'rgba(160,150,138,0.5)'); g.addColorStop(1, 'rgba(150,142,132,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return DPUFF; }
function dust(x, y, p, w = 520) { if (p <= 0 || p >= 1) return; X.save();
  for (let i = 0; i < 40; i++) { const r1 = hsh(i + 5), r2 = hsh(i + 55), u = clamp(p * 1.3 - r2 * 0.3), s = 60 + 160 * eo(u) * (0.6 + r1);
    X.globalAlpha = 0.6 * Math.sin(Math.PI * u); X.drawImage(dustPuff(), x + (r1 - 0.5) * w - s, y - 40 - u * 140 * r2 - s * 0.6, s * 2, s * 1.2); }
  X.restore(); }
function sled(x, crates, t) { const y = G - 6;
  X.save(); X.strokeStyle = '#6b4a2a'; X.lineWidth = 3.5; X.lineCap = 'round';
  X.beginPath(); X.moveTo(x - 80, y); X.lineTo(x + 70, y); X.quadraticCurveTo(x + 92, y, x + 92, y - 14); X.stroke();
  X.fillStyle = '#8a6a44'; X.fillRect(x - 78, y - 16, 150, 9); X.strokeStyle = '#5a4128'; X.lineWidth = 1; for (let k = 1; k < 6; k++) { X.beginPath(); X.moveTo(x - 78 + k * 25, y - 16); X.lineTo(x - 78 + k * 25, y - 7); X.stroke(); }
  [['RACK', -48, 0], ['I/O', 6, 0], ['CABLES', -22, 1]].forEach(([lab, dx, row], i) => { const u = clamp(crates * 3 - i); if (u <= 0) return; const e = eo(u), bx = x + dx - 27, by = y - 16 - (row + 1) * 40 - (1 - e) * 60;
    X.globalAlpha = io(u); X.fillStyle = '#b88a4a'; X.fillRect(bx, by, 54, 40); X.strokeStyle = '#7a5a2e'; X.lineWidth = 2; X.strokeRect(bx + 1, by + 1, 52, 38); X.beginPath(); X.moveTo(bx + 1, by + 1); X.lineTo(bx + 53, by + 39); X.stroke();
    X.globalAlpha = 1; text(lab, bx + 27, by + 24, { font: F.mono(10, 400), color: '#3a2a14', align: 'center', a: io(u), noUnder: true }); });
  X.restore(); }
function tracks(t) { X.save(); X.lineCap = 'round';
  const out = seg(t, LT.haul0, LT.haul1), back = seg(t, LT.ret0, LT.ret1), x0 = HA - 380, x1 = HB - 510;
  if (out > 0) { const xe = lerp(x0, x1, out); for (const dy of [18, 26]) { X.strokeStyle = 'rgba(110,135,175,0.45)'; X.lineWidth = 2; X.beginPath(); X.moveTo(x0, G + dy); X.lineTo(xe, G + dy); X.stroke(); } }
  if (back > 0) { const xs = x1 + 340, xe = lerp(xs, HA - 40, back); for (const dy of [40, 48]) { X.strokeStyle = 'rgba(110,135,175,0.45)'; X.lineWidth = 2; X.beginPath(); X.moveTo(xs, G + dy); X.lineTo(xe, G + dy); X.stroke(); } }
  X.restore(); }
function noticeBoard(x, a) { if (a <= 0) return; const s = eo(clamp(a * 1.4)); X.save(); X.globalAlpha = clamp(a * 2);
  X.fillStyle = '#6b4a2a'; X.fillRect(x - 4, G - 20 - 150 * s, 8, 150 * s); X.fillStyle = '#f4ecd8'; X.fillRect(x - 150, G - 20 - 190 * s, 300, 56 * s); X.strokeStyle = '#8c2a22'; X.lineWidth = 3; X.strokeRect(x - 146, G - 16 - 190 * s, 292, 48 * s);
  X.restore(); text(LAB.sign, x, G - 20 - 155 * s, { font: F.mono(16, 400), color: '#8c2a22', align: 'center', a: clamp(a * 2) * s, ph: '#2f6fa8' }); }

// ── the cast over time ──
function cast(t) {
  const out = [], hx = heroX(t);
  let pose = 'stand', keys = [[0, 'side', 1]];
  if (t > LT.build0 && t < LT.build1) pose = 'build';
  if (t > LT.build1 + 0.3 && t < LT.sign - 0.2) pose = 'cheer';
  if (t > LT.tear0 && t < LT.tear1) pose = 'build';
  if (t > LT.haul0 && t < LT.haul1) pose = 'haul';
  if (t > LT.bBuild0 + 0.3 && t < LT.bBuild1 - 0.2) pose = 'build';
  if (t > LT.cheerB && t < LT.cheerB + 1.3) pose = 'cheer';
  if (t > LT.tilt0 && t < LT.shrug - 0.3) pose = 'brace';
  if (t > LT.shrug && t < LT.shrug + 1.5) pose = 'shrug';
  if (t > LT.ret0 && t < LT.ret1) pose = 'haul';
  if (t > LT.rebuild0 && t < LT.rebuild1) pose = 'build';
  if (t > LT.cheerA && t < LT.cut) pose = 'cheer';
  keys.push([LT.build1 + 0.15, 'front'], [LT.sign - 0.1, 'side', 1], [LT.haul1 + 0.3, 'side', 1], [LT.cheerB - 0.2, 'front'], [LT.crack0 + 0.4, 'side', 1],
    [LT.shrug - 0.3, 'front'], [LT.dem0 - 0.4, 'back'], [LT.ret0 - 0.2, 'side', -1], [LT.ret1 + 0.3, 'side', 1], [LT.cheerA - 0.25, 'front']);
  out.push({ id: LAB.hero, L: LOOK(LAB.hero), x: hx, pose, f: faceAt(keys, t), ph: 0 });
  // helpers arrive for the rebuild
  [[HA - 400, 1], [HA - 520, 1], [HA + 300, -1]].forEach(([tx, d], i) => { const id = LAB.helpers[i], t0 = LT.help0 + i * 0.45, u = seg(t, t0, t0 + 3.2);
    if (u <= 0) return; const x = lerp(-260 - i * 120, tx, io(u) * 0.25 + u * 0.75);
    let p = u < 1 ? 'walk' : 'stand'; if (t > LT.rebuild0 + 0.1 * i && t < LT.rebuild1) p = 'build'; if (t > LT.cheerA) p = i === 0 ? 'wave' : 'cheer';
    const k = [[0, 'side', 1], [t0 + 3.2, 'side', d], [LT.cheerA - 0.2 + 0.1 * i, 'front']];
    out.push({ id, L: LOOK(id), x, pose: p, f: faceAt(k, t), ph: 1.3 + i }); });
  return out;
}
function sledX(t) { const hx = heroX(t); return t < LT.ret0 - 0.3 ? hx - 175 : hx + 175; }
function crateAmt(t) { return Math.max(seg(t, LT.tear0 + 0.6, LT.tear1 + 0.2) * (1 - seg(t, LT.bBuild1 - 1.1, LT.bBuild1 - 0.1)), seg(t, LT.dem1 - 0.4, LT.dem1 + 0.4) * (1 - seg(t, LT.rebuild0, LT.rebuild0 + 1.2))); }

// Base Camp props in world space; px() gives the perspective-correct x for something standing at screen y (far things pan slower)
function baseCamp(t, cx) {
  const px = (wx, y) => wx + (cx - 960) * (1 - Math.max(0, (y - HZ) / (GREF - HZ)));
  for (const q of LTENTS) if (q.y < 760) tent(px(q.wx, q.y), q.y, q.s, { col: q.col, side: q.side });
  messTent(px(1850, 748), 748, 40, { col: '#4a6683' });
  chorten(px(260, 808), 808, 116, t);
  for (const q of LTENTS) if (q.y >= 760) tent(px(q.wx, q.y), q.y, q.s, { col: q.col, side: q.side });
  prayerFlags(px(-380, 700), 700, px(-80, 744), 744, 10, t, 0.9, 0.7);
}
// ── the whole illustrated world at time t ──
function labWorld(t, view) {
  const cx = view ? view.cx : camX(t) + 960, z = view ? view.z : 1;
  X.save();
  const shk = t > LT.dem0 && t < LT.dem1 + 0.4 ? 6 * Math.sin(Math.PI * seg(t, LT.dem0, LT.dem1 + 0.4)) : (t > LT.tilt0 && t < LT.tilt1 ? 3 : 0);
  if (shk) X.translate(Math.sin(t * 83) * shk, Math.cos(t * 71) * shk * 0.6);
  if (z !== 1) { X.translate(960, 540); X.scale(z, z); X.translate(-960, -540); }
  // backdrop with parallax; widen it under zoom
  if (PGL) { X.save(); if (z < 1) { X.translate(960, 540); X.scale(1 / z, 1 / z); X.translate(-960, -540); } drawSky(t, LSCENE, cx - 960, z); X.restore(); drawLand(LSCENE, cx - 960, z); }
  else { X.save(); if (z < 1) { X.translate(960, 540); X.scale(1 / z, 1 / z); X.translate(-960, -540); } drawBackdrop(t, { ridges: LRIDGES, sas: [] }, cx - 960); X.restore(); }
  X.translate(960 - cx, 0);
  if (PGL) baseCamp(t, cx);
  // snowfield ripples in world space (illustrated fallback only)
  if (!PGL) { X.save(); X.lineCap = 'round'; for (const [x, y, len, r] of LSAS) { X.globalAlpha = 0.25 + r * 0.25; X.strokeStyle = r > 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(110,135,175,0.6)'; X.lineWidth = 0.8 + (y - 640) / 260;
    X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + len * 0.5, y - 4 - r * 6, x + len, y + 2); X.stroke(); } X.restore(); }
  tracks(t);
  cracksB(seg(t, LT.crack0, LT.tilt1) * (1 - seg(t, LT.dem1, LT.dem1 + 3) * 0.6));
  const lightsA = Math.max(io(seg(t, LT.lights1, LT.lights1 + 0.6)) * (1 - seg(t, LT.tear0, LT.tear0 + 0.4)), io(seg(t, LT.rebuild1 + 0.2, LT.rebuild1 + 0.8)) * 1.25);
  hut(HA, hutProg(t), lightsA, seg(t, LT.v2, LT.v2 + 1.2), t);
  const tilt = 0.045 * io(seg(t, LT.tilt0, LT.tilt1)), dem = seg(t, LT.dem0, LT.dem1);
  building(HB, bProg(t), tilt, dem, io(seg(t, LT.bBuild1, LT.bBuild1 + 0.5)), t > LT.tilt0 ? 1 : 0, t);
  redTag(HB - 40, G - 200 + tilt * 300, env(t, LT.tag, LT.dem0 + 0.6, 0.5, 0.5), t);
  dust(HB, G - 18, seg(t, LT.dem0 + 0.4, LT.dem1 + 1.4));
  noticeBoard(HA + 330, env(t, LT.sign, LT.tear1, 0.4, 0.5));
  // sled + rope + people
  const sx = sledX(t), sa = Math.max(env(t, LT.tear0 + 0.3, LT.bBuild1, 0.5, 0.6), env(t, LT.dem1 - 0.6, LT.rebuild0 + 1.4, 0.5, 0.6));
  const people = cast(t), hero = people[0];
  if (sa > 0) { X.save(); X.globalAlpha = sa; sled(sx, crateAmt(t), t); X.restore();
    const front = sx + (t < LT.ret0 - 0.3 ? 92 : -92), hy = G - LHARN;
    X.save(); X.globalAlpha = sa; X.lineCap = 'round'; for (const [col, w] of [['rgba(255,214,150,0.4)', 6], ['#d9b46a', 2.6]]) { X.strokeStyle = col; X.lineWidth = w; X.beginPath(); X.moveTo(front, G - 20); X.quadraticCurveTo((front + hero.x) / 2, G - 30, hero.x, hy); X.stroke(); } X.restore(); }
  // crates flying into the new building, and out of it
  const fin = seg(t, LT.bBuild1 - 1.1, LT.bBuild1 - 0.1); if (fin > 0 && fin < 1) for (let i = 0; i < 3; i++) { const u = clamp(fin * 1.6 - i * 0.3); if (u <= 0 || u >= 1) continue;
    const x = lerp(sx, HB - 60 + i * 50, u), y = lerp(G - 50, G - 120, u) - Math.sin(Math.PI * u) * 120; X.save(); X.globalAlpha = 1 - u * 0.6; X.fillStyle = '#b88a4a'; X.fillRect(x - 22, y - 16, 44, 32); X.restore(); }
  for (const m of people) climber(m.id, m.L, m.x, G, LSZ, { pose: m.pose, t, ph: m.ph, face: m.f.face, dir: m.f.dir, sx: m.f.sx, light: '255,226,190', ldir: 1, lamt: 0.36 });
  X.restore();
  snow(t, 0.25, 0.5);
}

// ── HUD: calendar + site label + captions ──
const DAYK = [[0, 1], [8, 21], [13, 30], [19.4, 34], [23, 60], [27.4, 140], [30, 150], [33, 170], [39.2, 176], [44, 190], [46.6, 200]];
function labHUD(t, a) { if (a <= 0) return;
  const day = Math.round(track(DAYK, t));
  text('DAY', 70, 70, { font: F.sans(11, 500), ls: 4, color: GOLD, a: a * 0.85 }); text(String(day), 112, 72, { font: F.mono(22, 400), color: IVORY, a });
  const atB = camX(t) > PANB * 0.5; text(atB ? 'SITE B  ·  ' + LAB.siteB : 'SITE A  ·  ' + LAB.siteA, 70, 96, { font: F.sans(11, 500), ls: 3, color: 'rgba(239,232,218,0.7)', a });
  const cap = (s, a0, a1) => { const ca = a * env(t, a0, a1, 0.6, 0.6); if (ca <= 0) return; const w = measure(s, F.serif(30, 400)) + 60;
    X.save(); X.globalAlpha = ca * 0.55; X.fillStyle = '#05080f'; X.fillRect(960 - w / 2, 958, w, 52); X.restore(); hair(960 - w / 2, 958, 960 + w / 2, 958, ca * 0.6, GOLD);
    text(s, 960, 993, { font: F.serif(30, 400), color: IVORY, align: 'center', a: ca, rev: seg(t, a0, a0 + 1.2) }); };
  cap(LAB.captions.build, LT.build0 + 0.6, LT.build1 - 0.2); cap(LAB.captions.move, LT.sign + 0.2, LT.tear1 - 0.1);
  cap(LAB.captions.unsafe, LT.tag - 0.6, LT.dem0 - 0.2); cap(LAB.captions.back, LT.ret0 + 0.4, LT.ret1 - 0.6);
}

// ── match cut: the sled tracks become the year's lab availability ──
const LCH = { x0: 260, x1: 1660, y0: 820, y1: 360 };
function avail(v) { const k = [[0, 1], [0.2, 1], [0.24, 0.45], [0.3, 1], [0.5, 1], [0.56, 0.25], [0.75, 0.25], [0.84, 1], [1, 1]];
  for (let i = 0; i < k.length - 1; i++) if (v <= k[i + 1][0]) { const u = (v - k[i][0]) / (k[i + 1][0] - k[i][0]); return lerp(k[i][1], k[i + 1][1], io(u)); } return 1; }
const chartP = v => [lerp(LCH.x0, LCH.x1, v), lerp(LCH.y0, LCH.y1, avail(v))];
function cutView(t) { const u = io5(seg(t, LT.cut, LT.morph)); return { cx: lerp(camX(t) + 960, 2150, u), z: lerp(1, 0.42, u) }; }
function trailPts(view) { const pts = [], toS = (wx, wy) => [960 + (wx - view.cx) * view.z, 540 + (wy - 540) * view.z];
  for (let i = 0; i <= 60; i++) { const v = i / 60; pts.push(v <= 0.5 ? toS(lerp(HA - 380, HB - 510, v * 2), G + 22) : toS(lerp(HB - 170, HA - 40, (v - 0.5) * 2), G + 44)); } return pts; }
function labCut(t) {
  const view = cutView(t);
  if (t < LT.morph + 0.3) labWorld(t, view);
  const dk = io(seg(t, LT.cut + 0.8, LT.morph + 0.2)); X.save(); X.globalAlpha = dk * 0.94; X.fillStyle = '#060b18'; X.fillRect(0, 0, 1920, 1080); X.restore();
  const ta = io(seg(t, LT.cut + 0.5, LT.morph)); if (ta <= 0) return;
  const m = io5(seg(t, LT.morph, LT.chart)), tp = trailPts(cutView(Math.min(t, LT.morph))), line = tp.map((p, i) => { const c = chartP(i / 60); return [lerp(p[0], c[0], m), lerp(p[1], c[1], m)]; });
  const fa = 1 - io(seg(t, LT.panel - 0.4, LT.panel + 0.4));
  const ga = io(seg(t, LT.chart - 0.6, LT.chart + 0.6)) * fa;
  if (ga > 0) { X.save(); X.globalAlpha = ga * 0.18; X.strokeStyle = '#9fb6d8'; X.lineWidth = 1;
    for (let i = 1; i <= 4; i++) { const y = lerp(LCH.y0, LCH.y1, i / 4); X.beginPath(); X.moveTo(LCH.x0, y); X.lineTo(LCH.x1, y); X.stroke(); } X.restore();
    hair(LCH.x0, LCH.y0, LCH.x1 + 20, LCH.y0, ga * 0.8, GOLD); hair(LCH.x0, LCH.y0, LCH.x0, LCH.y1 - 40, ga * 0.8, GOLD);
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].forEach((c, i) => text(c.toUpperCase(), lerp(LCH.x0, LCH.x1, (i + 0.5) / 12), LCH.y0 + 32, { font: F.mono(13), ls: 1, color: MUTE, align: 'center', a: ga }));
    text(LAB.chart.y, LCH.x0, LCH.y1 - 56, { font: F.sans(12, 500), ls: 4, color: GOLD_HI, a: ga });
    text('100 %', LCH.x0 - 14, LCH.y1 + 4, { font: F.mono(11), color: MUTE, align: 'right', a: ga }); text('0', LCH.x0 - 14, LCH.y0 + 4, { font: F.mono(11), color: MUTE, align: 'right', a: ga });
    // the lost capacity, hatched
    const full = Array.from({ length: 61 }, (_, i) => [lerp(LCH.x0, LCH.x1, i / 60), LCH.y1]);
    X.save(); X.globalAlpha = ga; pathOf(full.concat(line.slice().reverse()), true); X.fillStyle = 'rgba(255,110,60,0.16)'; X.fill(); X.clip();
    X.strokeStyle = 'rgba(255,140,90,0.4)'; X.lineWidth = 1; for (let x = 0; x < 2200; x += 14) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x - 600, 1080); X.stroke(); } X.restore();
    const ann = (v, s, y, col, t0) => { const p = chartP(v), aa = ga * io(seg(t, t0, t0 + 0.6)); if (aa <= 0) return; const up = y < p[1];
      hair(p[0], p[1] + (up ? -8 : 8), p[0], y + (up ? 8 : -18), aa * 0.7, col); text(s, p[0], y, { font: F.mono(14, 400), color: col, align: 'center', a: aa }); };
    ann(0.24, LAB.chart.move, chartP(0.24)[1] + 70, '#ffb48a', LT.chart); ann(0.5, LAB.chart.unsafe, LCH.y1 - 22, '#ffb48a', LT.chart + 0.5);
    ann(0.86, LAB.chart.back, LCH.y1 - 22, GOLD_HI, LT.chart + 1.6);
    text(LAB.chart.lost, chartP(0.66)[0], LCH.y1 + 120, { font: F.mono(18, 400), color: '#ffb48a', align: 'center', a: ga * io(seg(t, LT.chart + 1.0, LT.chart + 1.6)) }); }
  polyline(line, 1, { col: GOLD_HI, w: 2.6 + m, a: ta * fa, glow: 'rgba(255,214,150,0.8)', glowB: 14 });
  text(LAB.chart.line, 960, 170, { font: F.ital(44), color: IVORY, align: 'center', a: env(t, LT.chart + 0.2, LT.panel - 0.2, 0.8, 0.6), rev: seg(t, LT.chart + 0.2, LT.chart + 2.2) });
}

// ── story panel + deep dive ──
const LAB_STORY = { kicker: 'BASE CAMP  ·  THE LAB THAT MOVED', name: LAB.name, when: LAB.when,
  cols: [['01', 'WHAT HAPPENED', LAB.what], ['02', 'IMPACT', LAB.impact], ['03', 'HOW WE KEPT TESTING', LAB.how], ['04', 'RESULT', null]],
  result: LAB.result, team: [LAB.hero, ...LAB.helpers.filter(i => i !== 'leader')], quote: LAB.quote, quoteBy: LAB.quoteBy };
function buildLabDeep() {
  const pts = (w, h) => Array.from({ length: 61 }, (_, i) => { const v = i / 60; return `${(v * w).toFixed(1)},${(h - avail(v) * h * 0.95).toFixed(1)}`; }).join(' ');
  const svg = `<figure><svg viewBox="-4 -4 368 188"><line x1="0" y1="180" x2="360" y2="180" class="ax"/><line x1="0" y1="0" x2="0" y2="180" class="ax"/>
    <polygon points="0,9 360,9 ${pts(360, 180).split(' ').reverse().join(' ')}" class="gap"/><polyline points="${pts(360, 180)}" class="sim"/></svg><figcaption>Lab availability · Jan → Dec · ${phHTML(LAB.chart.lost)}</figcaption></figure>`;
  buildDeepPage({ kicker: 'Deep dive · Base Camp', title: 'The Lab That Moved', sub: [LAB.name, LAB.when], lead: LAB.headline.join(' '), timeline: LAB.deep.timeline,
    chartTitle: 'Lab availability', charts: svg, legend: '<i class="s"></i>Availability (share of benches running)', metrics: LAB.deep.metrics,
    team: [LAB.hero, ...LAB.helpers], teamTitle: 'Who built it', quote: LAB.quote, quoteBy: LAB.quoteBy, lessons: LAB.deep.lessons });
}

// ── frame ──
function labFrame(t, glc, scale) {
  t = clamp(t, 0, LT.dur);
  X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, X.canvas.width, X.canvas.height); X.setTransform(scale, 0, 0, scale, 0, 0);
  if (t < LT.cut) { labWorld(t); labHUD(t, io(seg(t, 0.8, 1.8)) * (1 - io(seg(t, LT.cut - 0.4, LT.cut))));
    const ha = env(t, LT.head, LT.cut + 0.3, 0.9, 0.6);
    if (ha > 0) { const tg = X.createLinearGradient(0, 0, 0, 320); tg.addColorStop(0, 'rgba(5,8,18,0.55)'); tg.addColorStop(1, 'rgba(5,8,18,0)'); X.save(); X.globalAlpha = ha; X.fillStyle = tg; X.fillRect(0, 0, 1920, 320); X.restore();
      text('BASE CAMP  ·  ' + LAB.when, 960, 96, { font: F.mono(13), ls: 3, color: GOLD_HI, align: 'center', a: ha });
      text(LAB.headline[0], 960, 170, { font: F.ital(58), color: IVORY, align: 'center', a: ha, rev: seg(t, LT.head, LT.head + 1.4) });
      text(LAB.headline[1], 960, 236, { font: F.ital(58), color: goldGrad(640, 200, 1280, 240, (t - LT.head - 1) * 0.4), align: 'center', a: ha, rev: seg(t, LT.head + 0.9, LT.head + 2.4) }); } }
  else if (t < LT.panel + 0.5) labCut(t);
  if (t >= LT.panel - 0.3) storyPanelGeneric(t, io(seg(t, LT.panel - 0.3, LT.panel + 0.5)), LT.panel, LAB_STORY, () => labWorld(LT.cut - 0.3));
  const fi = 1 - io(seg(t, 0, 1.2)), fo = io(seg(t, LT.dur - 1.0, LT.dur)), blk = Math.max(fi, fo);
  if (blk > 0) { X.save(); X.globalAlpha = blk; X.fillStyle = '#000'; X.fillRect(0, 0, 1920, 1080); X.restore(); }
  if (t > 1 && t < LT.dur - 2) text('PROTOTYPE  ·  [ice-blue brackets] = placeholder', 1848, 1050, { font: F.mono(11), ls: 1, color: 'rgba(232,226,214,0.45)', align: 'right', a: 0.8, noUnder: true });
}
const PROTO_LAB = { dur: LT.dur, beats: LBEATS, gl: true, init: buildLab, frame: labFrame, deep: buildLabDeep, poster: 22.9 };
var PROTO = PROTO_LAB;

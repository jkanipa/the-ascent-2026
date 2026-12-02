// ═══════════════════════════════════════════════════════════════════════════
//  PROTOTYPE — "The Crevasse": one challenge told in the new style.
//  Continuous flow (no chapter card) → illustrated character scene → match cut
//  into the engineering truth (sim vs bench) → story panel → deep dive (↓).
//  Everything in [brackets] is placeholder; edit CREV below.
// ═══════════════════════════════════════════════════════════════════════════
const CREV = {
  name: '[Challenge name]',
  when: '[Month] 2026  ·  [Pipeline]  ·  [Project]',
  headline: ['A gap no one could see —', 'until we stepped on it.'],
  what: ['[Plant-model torque drifted from', 'the real motor at high speed.]', '[Found in a HiL release run.]'],
  impact: ['[N] days of testing blocked', '[N] HiL benches idle', '[Release name] at risk'],
  how: ['[Task force formed in N days]', '[Re-identified motor parameters]', '[Added model-vs-bench regression]'],
  result: { big: '[NN]% → [N]%', sub: '[model-to-bench torque error]' },
  team: ['03', '05', '08', '12', '16'],
  quote: '“[A line from someone on the task force about the moment it clicked.]”',
  quoteBy: '[Name]  ·  [Role]',
  chart: {
    x: 'SPEED  [rpm]', y: 'TORQUE  [Nm]', sim: 'SIMULATED  ·  PLANT MODEL', meas: 'MEASURED  ·  HiL BENCH',
    delta: 'Δ [NN] Nm  @  [NNNN] rpm', after: 'ERROR  <  [N] %',
    line: 'Our model and the real machine disagreed — and no test could see it.',
    fixed: 'After the fix, model and motor move as one.',
  },
  deep: {
    timeline: [['[Week 1]', '[First HiL run shows torque mismatch above NNNN rpm]'], ['[Week 1]', '[Benches paused; task force of 5 formed]'],
      ['[Week 2]', '[Root cause: motor parameter set from an old sample]'], ['[Week 3]', '[Parameters re-identified on the bench; model updated]'],
      ['[Week 4]', '[Model-vs-bench regression added to the nightly run]']],
    metrics: [['[Torque error, high speed]', '[NN] %', '[N] %'], ['[HiL benches blocked]', '[N]', '0'], ['[Days to detect a mismatch]', '[NN]', '[1] (nightly)'], ['[Releases at risk]', '[N]', '0']],
    lessons: ['[Measure the plant, don’t assume it — every new sample gets a parameter check.]', '[A gap you can’t see is still a gap: compare model and bench every night.]', '[Small task force, clear owner, daily 15-minute sync.]'],
  },
};

// ── timeline (seconds) ──
const PT = { dur: 46, wipeIn: 6.0, swap: 7.3, walk0: 7.6, walkEnd: 12.2, crack: 12.3, head: 13.4, ladder: 15.0, place: 16.6, placed: 18.0, cross: 18.4,
  cut: 22.6, morph: 23.9, chart: 25.0, close: 28.4, closed: 30.2, panel: 31.2, exit: 41.6, swap2: 42.8 };
const BEATS = [[0, 'Arrive'], [PT.walk0, 'The crevasse'], [PT.cut, 'The gap'], [PT.close, 'The fix'], [PT.panel, 'The story'], [PT.exit, 'Onward']];

// ── the 3D world: rise above the clouds to Camp 2, and onward at the end ──
function protoWorld(t) {
  let pos, tgt, fl = 1.45;
  if (t < 20) { const u = io5(seg(t, 0, 8.5)) * 0.75 + seg(t, 0, 8.5) * 0.25;
    pos = mix3([-4.0, 2.05, 6.7], [-3.1, 2.3, 5.1], u); tgt = mix3([-1.0, 1.25, 2.45], [-1.0, 0.85, 2.45], u); }
  else { const u = io(seg(t, PT.swap2 - 0.6, PT.dur));
    pos = mix3([-2.2, 1.15, 4.0], [-1.6, 1.7, 3.3], u); tgt = mix3([0.1, 1.6, 1.4], [0.35, 2.2, 1.35], u); fl = 1.5; }
  const ex = t < 20 ? io(seg(t, 0, 1.6)) : 1 - io(seg(t, PT.dur - 1.6, PT.dur));
  return { t, cam: pos, tgt, fl, sun: sunDir(-0.25, 0.32), day: 0.6, storm: 0, flash: 0, cloud: 0.9, cloudH: 0.55, stars: 0, fog: 0.014,
    expo: 1.1 * ex, glow: 0, glowP: [0, 0, 0], glowC: [1, 0.45, 0.15] };
}
function altitude(t) { return t < 20 ? 6065 + 335 * io(seg(t, 0.4, 6.6)) : 6400 + 762 * io(seg(t, PT.swap2 - 0.4, PT.dur - 0.6)); }

// ── small helpers ──
const fmtAlt = a => Math.round(a).toLocaleString('en-US');
function wrap(str, font, maxW) { const words = str.split(' '), out = []; let line = '';
  for (const w of words) { const tr = line ? line + ' ' + w : w; if (measure(tr, font) > maxW && line) { out.push(line); line = w; } else line = tr; }
  if (line) out.push(line); return out; }
let PUFF = null;
function puff() { if (PUFF) return PUFF; PUFF = document.createElement('canvas'); PUFF.width = PUFF.height = 128; const c = PUFF.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(236,240,248,0.95)'); g.addColorStop(0.5, 'rgba(226,232,243,0.55)'); g.addColorStop(1, 'rgba(220,228,240,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128); return PUFF; }
// clouds passing the lens as the camera rises (k: 0..1 strength)
function cloudRise(t, k) { if (k <= 0) return; X.save();
  for (let i = 0; i < 46; i++) { const r1 = hsh(i + 401), r2 = hsh(i + 777), r3 = hsh(i + 999), z = 0.4 + r3;
    const y = (r2 * 1500 - 200) + t * 380 * z, x = r1 * 2200 - 140 + Math.sin(i) * 40, s = 380 * z + 200;
    X.globalAlpha = k * 0.55 * clamp(1 - (y - 900) / 600); X.drawImage(puff(), x - s, y - s * 0.6, s * 2, s * 1.2); }
  X.restore(); }
// a full-frame cloud wipe; p 0..1, fully covered at p=0.5
function cloudWipe(p) { if (p <= 0 || p >= 1) return; const k = Math.sin(Math.PI * p); X.save();
  for (let i = 0; i < 90; i++) { const r1 = hsh(i + 11), r2 = hsh(i + 222), r3 = hsh(i + 333);
    const x = 2400 * r1 - 240 + (0.5 - p) * 1800 * (0.6 + r3 * 0.8), y = r2 * 1240 - 80, s = 260 + r3 * 420;
    X.globalAlpha = Math.pow(k, 0.7) * (0.5 + 0.5 * r3); X.drawImage(puff(), x - s, y - s * 0.7, s * 2, s * 1.4); }
  const f = clamp((k - 0.62) / 0.3); if (f > 0) { X.globalAlpha = io(f); X.fillStyle = '#e3e9f2'; X.fillRect(0, 0, 1920, 1080); }
  X.restore(); }

// altimeter HUD; big: the full vertical scale, otherwise a corner readout
function altimeter(t, a, big = true) { if (a <= 0) return; const alt = altitude(t);
  if (!big) { text('ALT', 70, 70, { font: F.sans(11, 500), ls: 4, color: GOLD, a: a * 0.8 });
    text(fmtAlt(alt) + ' M', 112, 70, { font: F.mono(15, 400), ls: 1, color: IVORY, a });
    text('CAMP 2', 70, 94, { font: F.sans(11, 500), ls: 4, color: 'rgba(239,232,218,0.6)', a }); return; }
  const x = 104, cy = 540, ppm = 0.95; X.save(); X.globalAlpha = a;
  const g = X.createLinearGradient(0, 270, 0, 810); g.addColorStop(0, 'rgba(244,226,176,0)'); g.addColorStop(0.5, 'rgba(244,226,176,0.65)'); g.addColorStop(1, 'rgba(244,226,176,0)');
  X.fillStyle = g; X.fillRect(x, 270, 1, 540);
  for (let m = Math.floor((alt - 300) / 25) * 25; m <= alt + 300; m += 25) { const y = cy - (m - alt) * ppm, fa = clamp(1 - Math.abs(y - cy) / 270);
    if (fa <= 0) continue; X.globalAlpha = a * fa; X.fillStyle = GOLD_HI; X.fillRect(x - (m % 100 ? 6 : 14), y, m % 100 ? 6 : 14, 1);
    if (m % 100 === 0) { X.font = F.mono(11); X.textAlign = 'right'; X.fillStyle = 'rgba(239,232,218,0.7)'; X.fillText(fmtAlt(m), x - 22, y + 4); } }
  X.restore();
  diamond(x, cy, 5, a); hair(x + 8, cy, x + 40, cy, a * 0.8, GOLD_HI);
  text(fmtAlt(alt), x + 50, cy + 11, { font: F.mono(32, 300), color: IVORY, a }); text('M', x + 50 + measure(fmtAlt(alt), F.mono(32, 300)) + 8, cy + 11, { font: F.sans(13, 500), color: GOLD, a });
  text('ALTITUDE', x - 8, 250, { font: F.sans(11, 500), ls: 5, color: GOLD, a: a * 0.85 });
}
// a flag planted at Camp 2 on the 3D terrain
function campFlag(t, s, a) { if (a <= 0) return; const p = proj(ground(-1.0, 2.45, 0), s); if (!p) return;
  const k = clamp(2.3 / p.z, 0.4, 2.2), h = 120 * k, rise = eo(seg(a, 0, 1)), top = p.y - h * rise;
  X.save(); X.globalAlpha = a; X.strokeStyle = '#e9e2d0'; X.lineWidth = 2 * k; X.beginPath(); X.moveTo(p.x, p.y); X.lineTo(p.x, top); X.stroke();
  // cloth
  X.beginPath(); const w = 54 * k, ch = 30 * k; X.moveTo(p.x, top);
  for (let i = 0; i <= 12; i++) { const u = i / 12; X.lineTo(p.x + w * u, top + Math.sin(t * 6 - u * 5) * 4 * k * u); }
  for (let i = 12; i >= 0; i--) { const u = i / 12; X.lineTo(p.x + w * u, top + ch + Math.sin(t * 6 - u * 5 - 0.4) * 4 * k * u); }
  X.closePath(); X.fillStyle = goldGrad(p.x, top, p.x + w, top + ch); X.fill(); X.restore();
  glow(p.x, p.y, 60 * k, 'rgba(255,214,150,0.35)', a);
  const lx = p.x + w + 26, ly = top + 6; hair(p.x + w + 6, top + ch * 0.5, lx - 6, ly - 4, a * 0.6, GOLD_HI);
  text('CAMP 2', lx, ly + 4, { font: F.serif(40, 400), ls: 6, color: IVORY, a, rev: seg(a, 0.2, 1) });
  text('6,400 M  ·  [MONTH] 2026', lx + 2, ly + 32, { font: F.mono(13), ls: 2, color: GOLD_HI, a: a * 0.9, rev: seg(a, 0.4, 1) });
}

// ═══════════════════════════════════════════════════════════════════════════
//  THE ILLUSTRATED CREVASSE
// ═══════════════════════════════════════════════════════════════════════════
const WALK_Y = 870, CSZ = 178, HARN = 78;
const ROPE_TEAM = [{ id: 'leader', L: LEADER.look }, ...[2, 4, 7, 11, 15].map(i => ({ id: TEAM[i].id, L: TEAM[i].look }))];
const LINE_X = k => 868 - 106 * k, FAR_X = k => 1640 - 106 * k;
const CP0 = [950, 676], CP1 = [1112, 1110];
let RIDGES = null, CRACK = null, SAS = null;
function buildDiorama() {
  const ridge = (seed, base, n, h0, h1, w0, w1) => { const r = rng(seed), peaks = [];
    for (let i = 0; i < n; i++) peaks.push({ x: -150 + (i + 0.2 + r() * 0.6) * 2250 / n, h: lerp(h0, h1, r()), wl: lerp(w0, w1, r()), wr: lerp(w0, w1, r()) });
    const pts = []; for (let x = -200; x <= 2120; x += 6) { let m = 0;
      for (const k of peaks) { const d = x - k.x, w = d < 0 ? k.wl : k.wr, v = 1 - Math.abs(d) / w; if (v > 0) m = Math.max(m, k.h * Math.pow(v, 1.15)); }
      pts.push([x, base - m - 5 * Math.sin(x * 0.045 + seed) - 3 * Math.sin(x * 0.13 + seed * 2) - r() * 3]); }
    for (const k of peaks) { k.y = base - k.h; k.jag = Array.from({ length: 14 }, () => r()); }
    return { pts, peaks, base }; };
  RIDGES = [ridge(11, 610, 7, 170, 330, 190, 380), ridge(23, 650, 9, 90, 200, 150, 300), ridge(37, 690, 6, 40, 110, 200, 400)];
  // the crack: a jittered centre line with per-edge zigzags
  const r = rng(91), N = 56, d = norm([CP1[0] - CP0[0], CP1[1] - CP0[1], 0]), nrm = [-d[1], d[0]];
  let j = 0; CRACK = { N, d, nrm, c: [], jl: [], jr: [] };
  for (let i = 0; i <= N; i++) { const v = i / N; j = j * 0.7 + (r() - 0.5) * 9;
    CRACK.c.push([lerp(CP0[0], CP1[0], v) + nrm[0] * j, lerp(CP0[1], CP1[1], v) + nrm[1] * j]); CRACK.jl.push((r() - 0.5) * 2); CRACK.jr.push((r() - 0.5) * 2); }
  const r2 = rng(5); SAS = []; for (let i = 0; i < 46; i++) { const y = 660 + Math.pow(r2(), 1.4) * 420; SAS.push([r2() * 2100 - 90, y, 40 + (y - 640) * 0.9 * (0.4 + r2()), r2()]); }
}
function crackOpen(t) { return eo(seg(t, PT.crack, PT.crack + 0.9)); }
function crackEdges(o) { const L = [], R = [];
  for (let i = 0; i <= CRACK.N; i++) { const v = i / CRACK.N, w = o * (12 + 125 * v) * Math.pow(clamp(v * 6), 0.6), c = CRACK.c[i], z = (3 + 5 * v) * o;
    L.push([c[0] + CRACK.nrm[0] * (w + CRACK.jl[i] * z), c[1] + CRACK.nrm[1] * (w + CRACK.jl[i] * z)]);
    R.push([c[0] - CRACK.nrm[0] * (w + CRACK.jr[i] * z), c[1] - CRACK.nrm[1] * (w + CRACK.jr[i] * z)]); }
  return [L, R]; }
const pathOf = (pts, close) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); if (close) X.closePath(); };

function drawBackdrop(t) {
  const sky = X.createLinearGradient(0, 0, 0, 680); sky.addColorStop(0, '#0e1932'); sky.addColorStop(0.42, '#34496e'); sky.addColorStop(0.8, '#9c9fb0'); sky.addColorStop(1, '#e6cdaa');
  X.fillStyle = sky; X.fillRect(0, 0, 1920, 1080);
  glow(1480, 470, 520, 'rgba(255,214,160,0.45)', 1); glow(1480, 470, 140, 'rgba(255,240,210,0.7)', 1);
  const cols = [['#8e9bb6', '#aab3c6', 'rgba(250,238,220,0.85)'], ['#5f6f90', '#7c89a5', 'rgba(244,236,226,0.8)'], ['#3d4b6b', '#55648a', 'rgba(232,236,244,0.75)']];
  RIDGES.forEach((rd, li) => { const dx = -t * (2 + li * 3), [c0, c1, cap] = cols[li];
    X.save(); X.translate(dx, 0); const pts = rd.pts;
    const g = X.createLinearGradient(0, 300, 0, 700); g.addColorStop(0, c1); g.addColorStop(1, c0);
    X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.lineTo(2120, 1080); X.lineTo(-200, 1080); X.closePath(); X.fillStyle = g; X.fill();
    X.save(); X.clip();
    for (const k of rd.peaks) { const sb = k.y + k.h * (0.42 - li * 0.06);
      // sunlit right flank, shadowed left flank
      X.globalAlpha = 0.34; X.fillStyle = '#ffe2bc'; X.beginPath(); X.moveTo(k.x, k.y - 6); X.lineTo(k.x + k.wr * 1.05, rd.base + 10); X.lineTo(k.x + k.wr * 0.1, rd.base + 10); X.closePath(); X.fill();
      X.globalAlpha = 0.18; X.fillStyle = '#0b1430'; X.beginPath(); X.moveTo(k.x, k.y - 6); X.lineTo(k.x - k.wl * 0.12, rd.base + 10); X.lineTo(k.x - k.wl * 1.05, rd.base + 10); X.closePath(); X.fill();
      // snow cap with a ragged lower edge
      X.globalAlpha = 0.62; X.fillStyle = cap; X.beginPath(); X.moveTo(k.x - k.wl, 0);
      for (let j = 0; j <= 13; j++) { const u = j / 13, x = lerp(k.x - k.wl * 0.7, k.x + k.wr * 0.7, u); X.lineTo(x, sb + (k.jag[j] - 0.5) * k.h * 0.22 + Math.abs(u - 0.5) * k.h * 0.35); }
      X.lineTo(k.x + k.wr, 0); X.closePath(); X.fill(); }
    X.restore();
    X.globalAlpha = 0.9; X.strokeStyle = cap; X.lineWidth = 1.2; X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.stroke();
    X.restore();
    // haze between layers
    const hz = X.createLinearGradient(0, 520 + li * 60, 0, 720); hz.addColorStop(0, 'rgba(200,206,222,0)'); hz.addColorStop(1, `rgba(206,206,218,${0.35 - li * 0.08})`); X.fillStyle = hz; X.fillRect(0, 400, 1920, 320);
  });
  // the glacier
  X.beginPath(); X.moveTo(0, 668); X.quadraticCurveTo(960, 640, 1920, 672); X.lineTo(1920, 1080); X.lineTo(0, 1080); X.closePath();
  const gl = X.createLinearGradient(0, 640, 0, 1080); gl.addColorStop(0, '#f1ece6'); gl.addColorStop(0.35, '#d6dfeb'); gl.addColorStop(1, '#8ea3c2'); X.fillStyle = gl; X.fill();
  X.save(); X.lineCap = 'round';
  for (const [x, y, len, r] of SAS) { X.globalAlpha = 0.25 + r * 0.25; X.strokeStyle = r > 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(110,135,175,0.6)'; X.lineWidth = 0.8 + (y - 640) / 260;
    X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + len * 0.5, y - 4 - r * 6, x + len, y + 2); X.stroke(); }
  X.restore();
  // long warm light across the snow
  const sl = X.createLinearGradient(1900, 650, 500, 1080); sl.addColorStop(0, 'rgba(255,220,170,0.28)'); sl.addColorStop(1, 'rgba(255,220,170,0)'); X.fillStyle = sl; X.fillRect(0, 640, 1920, 440);
}
function drawCrack(t, o) {
  const pre = seg(t, PT.crack - 0.7, PT.crack);
  if (o <= 0.001) { if (pre > 0) { // hairline fracture racing outward from the walk line
      const v0 = (WALK_Y - CP0[1]) / (CP1[1] - CP0[1]), i0 = Math.max(0, Math.floor((v0 - 0.5 * eo(pre)) * CRACK.N)), i1 = Math.min(CRACK.N, Math.ceil((v0 + 0.55 * eo(pre)) * CRACK.N));
      X.save(); X.strokeStyle = 'rgba(30,50,90,0.85)'; X.lineWidth = 1.6; pathOf(CRACK.c.slice(i0, i1 + 1)); X.stroke(); X.restore(); }
    return; }
  const [L, R] = crackEdges(o), poly = L.concat(R.slice().reverse());
  X.save(); pathOf(poly, true); const g = X.createLinearGradient(CP0[0], CP0[1], CP1[0], CP1[1]); g.addColorStop(0, '#16305a'); g.addColorStop(1, '#040a18'); X.fillStyle = g; X.fill();
  X.clip();
  // far ice wall, sunlit blue, falling into darkness
  const wall = L.map((p, i) => [lerp(p[0], R[i][0], 0.45), lerp(p[1], R[i][1], 0.45) + 30 * o]);
  pathOf(L.concat(wall.slice().reverse()), true); const wg = X.createLinearGradient(0, 600, 0, 1080); wg.addColorStop(0, 'rgba(120,180,235,0.9)'); wg.addColorStop(1, 'rgba(30,70,130,0.4)'); X.fillStyle = wg; X.fill();
  X.strokeStyle = 'rgba(200,232,255,0.35)'; X.lineWidth = 1; for (let k = 1; k < 4; k++) { pathOf(L.map((p, i) => [lerp(p[0], wall[i][0], k / 4), lerp(p[1], wall[i][1], k / 4) + k * 6])); X.stroke(); }
  // chunks of the snow bridge tumbling in
  for (let i = 0; i < 46; i++) { const t0 = PT.crack + hsh(i + 50) * 1.1, age = t - t0; if (age < 0 || age > 1.6) continue;
    const vi = 0.25 + hsh(i + 70) * 0.7, k = Math.floor(vi * CRACK.N), side = i % 2 ? L : R, p = side[k];
    const x = lerp(p[0], CRACK.c[k][0], eo(clamp(age * 1.5))) + (hsh(i) - 0.5) * 10, y = p[1] + 320 * age * age + 10 * age, s = (3 + hsh(i + 9) * 9) * (1 - age * 0.4);
    X.globalAlpha = clamp(1 - age / 1.6); X.fillStyle = '#eef3fa'; X.fillRect(x - s / 2, y - s / 2, s, s * 0.8); }
  X.restore();
  // lips
  X.save(); X.lineJoin = 'round'; X.strokeStyle = '#e8f4ff'; X.lineWidth = 2.4; pathOf(L); X.stroke(); pathOf(R); X.stroke();
  X.strokeStyle = 'rgba(80,120,180,0.45)'; X.lineWidth = 6; X.globalAlpha = 0.5; pathOf(R.map(p => [p[0] + 4, p[1] + 3])); X.stroke(); X.restore();
}
function ladderAt(t) {
  if (t < PT.ladder) return null;
  const hy = WALK_Y - CSZ * 1.25, c1 = LINE_X(1) + 40, c2 = LINE_X(2) + 40;
  const over = [[c2 - 60, hy], [c1 + 60, hy]], fin = [[846, WALK_Y + 2], [1212, WALK_Y + 2]];
  const u = io(seg(t, PT.place, PT.placed)), a = io(seg(t, PT.ladder, PT.ladder + 0.4)), lift = (1 - a) * 40;
  const A = [lerp(over[0][0], fin[0][0], u), lerp(over[0][1] + lift, fin[0][1], u) - Math.sin(Math.PI * u) * 60];
  const B = [lerp(over[1][0], fin[1][0], u), lerp(over[1][1] + lift, fin[1][1], u) - Math.sin(Math.PI * u) * 90];
  return { A, B, a, flat: u };
}
function drawLadder(L) {
  if (!L) return; const { A, B, a, flat } = L, off = lerp(6, 12, flat), len = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.floor(len / 19);
  X.save(); X.globalAlpha = a; X.lineCap = 'round';
  if (flat > 0.9) { X.globalAlpha = a * 0.35; X.fillStyle = '#0a1430'; X.beginPath(); X.moveTo(A[0], A[1] + off + 6); X.lineTo(B[0], B[1] + off + 6); X.lineTo(B[0], B[1] + off + 14); X.lineTo(A[0], A[1] + off + 14); X.fill(); X.globalAlpha = a; }
  X.strokeStyle = '#59606e'; X.lineWidth = 4; for (let i = 1; i < n; i++) { const u = i / n, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u); X.beginPath(); X.moveTo(x, y - off); X.lineTo(x, y + off); X.stroke(); }
  for (const s of [-1, 1]) { X.strokeStyle = '#4a5160'; X.lineWidth = 7; X.beginPath(); X.moveTo(A[0], A[1] + s * off); X.lineTo(B[0], B[1] + s * off); X.stroke();
    X.strokeStyle = '#e4e9f0'; X.lineWidth = 3; X.beginPath(); X.moveTo(A[0], A[1] + s * off - 1); X.lineTo(B[0], B[1] + s * off - 1); X.stroke(); }
  // lashing where two ladders are tied together
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; X.strokeStyle = '#c0392b'; X.lineWidth = 2.2; for (let k = -2; k <= 2; k++) { X.beginPath(); X.moveTo(mx + k * 3, my - off - 2); X.lineTo(mx + k * 3 + 2, my + off + 2); X.stroke(); }
  X.restore();
}
// where each roped climber is, and what they're doing
function teamState(t) {
  return ROPE_TEAM.map((m, k) => {
    let x = LINE_X(k) - 620 * Math.pow(1 - seg(t, PT.walk0 - 0.4, PT.walkEnd - 0.1 * k), 1.35), pose = t < PT.walkEnd - 0.1 * k ? 'walk' : 'stand', y = WALK_Y;
    if (t > PT.crack + 0.05 * k && t < PT.crack + 2.6 + 0.15 * k) pose = 'brace';
    if (k === 1 || k === 2) { const e = env(t, PT.ladder - 0.2, PT.cross + 0.2 * k, 0.6, 0.6); x += 40 * e; if (t >= PT.ladder - 0.2 && t < PT.place) pose = 'carry'; else if (t >= PT.place && t < PT.placed) pose = 'brace'; }
    const tc = PT.cross + 0.55 * k, u = seg(t, tc, tc + 1.7);
    if (u > 0) { const x0 = LINE_X(k) + ((k === 1 || k === 2) ? 40 * env(tc, PT.ladder - 0.2, PT.cross + 0.2 * k, 0.6, 0.6) : 0);
      x = lerp(x0, FAR_X(k), io(u) * 0.3 + u * 0.7); pose = u < 1 ? 'walk' : (k === 0 ? 'wave' : 'stand');
      if (x > 846 && x < 1212) y -= 6; }
    return { ...m, x, y, pose, k };
  });
}
function drawRope(team) {
  X.save(); X.lineCap = 'round';
  for (let k = 0; k < team.length - 1; k++) { const a = team[k], b = team[k + 1], ax = a.x, bx = b.x, ay = a.y - HARN, by = b.y - HARN;
    const mx = (ax + bx) / 2, overGap = (Math.min(ax, bx) < 1100 && Math.max(ax, bx) > 957) ? 50 : 0, sag = 16 + Math.abs(ax - bx) * 0.06 + overGap;
    for (const [col, w, al] of [['rgba(255,214,150,0.4)', 8, 1], ['#d9b46a', 3.2, 1], ['#fff1cc', 1.2, 0.9]]) {
      X.strokeStyle = col; X.lineWidth = w; X.globalAlpha = al; X.beginPath(); X.moveTo(ax, ay); X.quadraticCurveTo(mx, Math.max(ay, by) + sag, bx, by); X.stroke(); } }
  X.restore();
}
// the whole illustrated scene at time t (positions frozen at tFreeze)
function diorama(t, tPose = t) {
  X.save();
  const shk = t > PT.crack && t < PT.crack + 1.6 ? 11 * (1 - seg(t, PT.crack, PT.crack + 1.6)) : 0;
  if (shk) X.translate(Math.sin(t * 83) * shk, Math.cos(t * 71) * shk * 0.7);
  drawBackdrop(t);
  drawCrack(tPose, crackOpen(tPose));
  const lad = ladderAt(tPose), team = teamState(tPose);
  if (lad && lad.flat > 0.85) drawLadder(lad);
  for (const m of team.slice().reverse()) climber(m.id, m.L, m.x, m.y, CSZ, { pose: m.pose, t, ph: m.k * 1.7, light: '255,226,190', ldir: 1, lamt: 0.38 });
  if (lad && lad.flat <= 0.85) drawLadder(lad);
  drawRope(team);
  // foreground drifts frame the shot
  for (const [x, y, rx, ry] of [[80, 1100, 520, 150], [1880, 1110, 560, 160]]) { const g = X.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, 'rgba(40,58,92,0.85)'); g.addColorStop(1, 'rgba(40,58,92,0)');
    X.save(); X.translate(x, y); X.scale(1, ry / rx); X.translate(-x, -y); X.fillStyle = g; X.fillRect(x - rx, y - rx, rx * 2, rx * 2); X.restore(); }
  snow(t, 0.35, 0.6);
  X.restore();
}

// ═══════════════════════════════════════════════════════════════════════════
//  THE MATCH CUT: crack lips → simulated vs measured torque
// ═══════════════════════════════════════════════════════════════════════════
const CH = { x0: 250, x1: 1670, y0: 880, y1: 300 };
const tauSim = v => { const sb = 0.32; return v < sb ? 1 : Math.pow(sb / v, 0.92) - 0.0 * v; };
const gapOf = v => 0.17 * io(seg(v, 0.28, 0.85)) * (1 - 0.25 * io(seg(v, 0.85, 1)));
function chartPt(v, which, cf) { const sim = tauSim(v) * 0.92, m = sim - gapOf(v) * cf; return [lerp(CH.x0, CH.x1, v), lerp(CH.y0, CH.y1, which ? m : sim)]; }
function cutXform(t) { const u = seg(t, PT.cut, PT.morph), z = 1 + 1.55 * ei(u) + 0.25 * u, ang = Math.atan2(CP1[1] - CP0[1], CP1[0] - CP0[0]);
  return { z, th: -ang * io5(u), c: [lerp(CP0[0], CP1[0], 0.5), lerp(CP0[1], CP1[1], 0.5)] }; }
const xf = (p, M) => { const dx = p[0] - M.c[0], dy = p[1] - M.c[1], c = Math.cos(M.th), s = Math.sin(M.th); return [960 + M.z * (c * dx - s * dy), 540 + M.z * (s * dx + c * dy)]; };
function matchCut(t) {
  const M = cutXform(t), u = seg(t, PT.cut, PT.morph);
  // the push: the whole scene rotates and dives toward the crack
  if (t < PT.morph + 0.2) { X.save(); X.translate(960, 540); X.rotate(M.th); X.scale(M.z, M.z); X.translate(-M.c[0], -M.c[1]); diorama(t, Math.min(t, PT.cut + 0.3)); X.restore(); }
  const dk = io(seg(t, PT.cut + 0.5, PT.morph)); X.save(); X.globalAlpha = dk; X.fillStyle = '#060b18'; X.fillRect(0, 0, 1920, 1080); X.restore();
  // edges → curves
  const m = io5(seg(t, PT.morph, PT.chart)), cf = 1 - io(seg(t, PT.close, PT.closed)) * 0.94, [L, R] = crackEdges(1), Mend = cutXform(PT.morph);
  const ea = io(seg(t, PT.cut + 0.6, PT.morph)); if (ea <= 0) return;
  const sim = [], mea = [];
  for (let i = 0; i <= CRACK.N; i++) { const v = i / CRACK.N, r = xf(R[i], t < PT.morph ? M : Mend), l = xf(L[i], t < PT.morph ? M : Mend);
    const cs = chartPt(v, 0, cf), cm = chartPt(v, 1, cf);
    sim.push([lerp(r[0], cs[0], m), lerp(r[1], cs[1], m)]); mea.push([lerp(l[0], cm[0], m), lerp(l[1], cm[1], m)]); }
  // grid + axes
  const ga = io(seg(t, PT.chart - 0.6, PT.chart + 0.6)) * (1 - io(seg(t, PT.panel - 0.4, PT.panel + 0.4)));
  if (ga > 0) { X.save(); X.globalAlpha = ga * 0.18; X.strokeStyle = '#9fb6d8'; X.lineWidth = 1;
    for (let i = 1; i <= 5; i++) { const y = lerp(CH.y0, CH.y1, i / 5); X.beginPath(); X.moveTo(CH.x0, y); X.lineTo(CH.x1, y); X.stroke(); }
    for (let i = 1; i <= 8; i++) { const x = lerp(CH.x0, CH.x1, i / 8); X.beginPath(); X.moveTo(x, CH.y0); X.lineTo(x, CH.y1); X.stroke(); } X.restore();
    hair(CH.x0, CH.y0, CH.x1 + 20, CH.y0, ga * 0.8, GOLD); hair(CH.x0, CH.y0, CH.x0, CH.y1 - 30, ga * 0.8, GOLD);
    text(CREV.chart.x, CH.x1 + 20, CH.y0 + 34, { font: F.mono(12), ls: 2, color: MUTE, align: 'right', a: ga });
    text(CREV.chart.y, CH.x0, CH.y1 - 46, { font: F.mono(12), ls: 2, color: MUTE, a: ga });
    // legend
    hair(CH.x0 + 420, CH.y1 - 52, CH.x0 + 456, CH.y1 - 52, ga, GOLD_HI, 2.5); text(CREV.chart.sim, CH.x0 + 468, CH.y1 - 47, { font: F.sans(12, 500), ls: 3, color: GOLD_HI, a: ga });
    hair(CH.x0 + 820, CH.y1 - 52, CH.x0 + 856, CH.y1 - 52, ga, PH, 2.5); text(CREV.chart.meas, CH.x0 + 868, CH.y1 - 47, { font: F.sans(12, 500), ls: 3, color: PH, a: ga }); }
  // the gap between them, hatched
  const fa = ea * (1 - io(seg(t, PT.panel - 0.4, PT.panel + 0.4)));
  X.save(); X.globalAlpha = fa; pathOf(sim.concat(mea.slice().reverse()), true);
  const warm = io(seg(t, PT.close, PT.closed)); X.fillStyle = `rgba(${Math.round(lerp(255, 217, warm))},${Math.round(lerp(110, 180, warm))},${Math.round(lerp(60, 106, warm))},${0.22 * (1 - m) + 0.2 * m})`; X.fill();
  X.clip(); X.strokeStyle = `rgba(255,140,90,${0.4 * (1 - warm)})`; X.lineWidth = 1; for (let x = 0; x < 2200; x += 14) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x - 600, 1080); X.stroke(); }
  X.restore();
  polyline(sim, 1, { col: GOLD_HI, w: 2.6 + m, a: fa, glow: 'rgba(255,214,150,0.8)', glowB: 14 });
  polyline(mea, 1, { col: m > 0.5 ? PH : '#dff1ff', w: 2.6 + m, a: fa, glow: 'rgba(169,210,242,0.8)', glowB: 14 });
  // the delta, then the fix
  const da = env(t, PT.chart + 0.4, PT.close + 0.6, 0.6, 0.5), vd = 0.8, ps = chartPt(vd, 0, cf), pm = chartPt(vd, 1, cf);
  if (da > 0) { X.save(); X.globalAlpha = da; X.strokeStyle = EMBER; X.lineWidth = 1.5; X.beginPath(); X.moveTo(ps[0] + 18, ps[1]); X.lineTo(ps[0] + 26, ps[1]); X.lineTo(pm[0] + 26, pm[1]); X.lineTo(pm[0] + 18, pm[1]); X.stroke(); X.restore();
    text(CREV.chart.delta, ps[0] + 40, (ps[1] + pm[1]) / 2 + 8, { font: F.mono(20, 400), color: '#ffb48a', a: da, rev: seg(t, PT.chart + 0.4, PT.chart + 1.6) }); }
  const la = env(t, PT.chart + 0.3, PT.close - 0.2, 0.8, 0.6);
  text(CREV.chart.line, 960, 170, { font: F.ital(46), color: IVORY, align: 'center', a: la, rev: seg(t, PT.chart + 0.3, PT.chart + 2.4) });
  // the fix: a gold pulse runs the curve and the gap seals
  const fx2 = seg(t, PT.close, PT.closed); if (fx2 > 0 && fx2 < 1) { const p = chartPt(fx2, 0, cf); dotLight(p[0], p[1], 5, Math.sin(Math.PI * fx2)); }
  const aa = env(t, PT.closed - 0.4, PT.panel + 0.2, 0.6, 0.6), pe = chartPt(0.8, 0, cf);
  if (aa > 0) { diamond(pe[0], pe[1] - 34, 6, aa); text(CREV.chart.after, pe[0] + 18, pe[1] - 27, { font: F.mono(22, 400), color: GOLD_HI, a: aa, rev: seg(t, PT.closed - 0.4, PT.closed + 0.8) });
    glow(pe[0], pe[1], 160, 'rgba(255,214,150,0.25)', aa); }
  text(CREV.chart.fixed, 960, 170, { font: F.ital(46), color: IVORY, align: 'center', a: env(t, PT.closed - 0.6, PT.panel + 0.2, 0.7, 0.5), rev: seg(t, PT.closed - 0.6, PT.closed + 1.2) });
}

// ═══════════════════════════════════════════════════════════════════════════
//  STORY PANEL
// ═══════════════════════════════════════════════════════════════════════════
let LIVE_HINT = false;
function storyPanel(t, a) {
  if (a <= 0) return;
  // background: the team on the far side, softened
  X.save(); X.globalAlpha = a; X.filter = 'blur(7px)'; diorama(t, PT.cut - 0.2); X.filter = 'none';
  X.fillStyle = 'rgba(5,8,18,0.68)'; X.fillRect(0, 0, 1920, 1080); X.restore();
  const r0 = PT.panel + 0.3;
  text('THE CREVASSE  ·  CHALLENGE 01', 960, 128, { font: F.sans(13, 500), ls: 6, color: GOLD, align: 'center', a: a * io(seg(t, r0, r0 + 0.8)) });
  text(CREV.name, 960, 196, { font: F.serif(58, 300), ls: 2, color: IVORY, align: 'center', a, rev: seg(t, r0 + 0.2, r0 + 1.6) });
  text(CREV.when, 960, 238, { font: F.mono(14), ls: 2, color: MUTE, align: 'center', a: a * io(seg(t, r0 + 0.8, r0 + 1.6)) });
  rule(960, 272, 380 * eo(seg(t, r0 + 0.6, r0 + 1.8)), a);
  const cols = [['01', 'WHAT HAPPENED', CREV.what], ['02', 'IMPACT', CREV.impact], ['03', 'HOW WE SOLVED IT', CREV.how], ['04', 'RESULT', null]];
  cols.forEach(([n, h, body], i) => { const x = 170 + i * 420, t0 = r0 + 1.4 + i * 1.1, ca = a * io(seg(t, t0, t0 + 0.7));
    if (ca <= 0) return;
    text(n, x, 360, { font: F.mono(13, 400), color: GOLD, a: ca }); text(h, x + 40, 360, { font: F.sans(13, 500), ls: 4, color: GOLD_HI, a: ca });
    hair(x, 380, x + 340 * eo(seg(t, t0, t0 + 0.9)), 380, ca * 0.6, GOLD);
    if (i < 3) { const ax = x + 372; X.save(); X.globalAlpha = ca * 0.7; X.strokeStyle = GOLD; X.lineWidth = 1.2; X.beginPath(); X.moveTo(ax - 6, 352); X.lineTo(ax, 357); X.lineTo(ax - 6, 362); X.stroke(); X.restore(); }
    if (body) body.forEach((ln, j) => text(ln, x, 432 + j * 40, { font: F.serif(27, 400), color: IVORY, a: ca, rev: seg(t, t0 + 0.2 + j * 0.25, t0 + 1.2 + j * 0.25) }));
    else { text(CREV.result.big, x, 470, { font: F.serif(64, 400), color: goldGrad(x, 420, x + 320, 480, (t - t0) * 0.5 % 2), a: ca, rev: seg(t, t0 + 0.2, t0 + 1.4) });
      text(CREV.result.sub, x, 516, { font: F.mono(14), ls: 1, color: MUTE, a: ca }); }
  });
  // the task force and a quote
  const t1 = r0 + 6.0, pa = a * io(seg(t, t1, t1 + 0.8));
  if (pa > 0) { text('TASK FORCE', 170, 668, { font: F.sans(12, 500), ls: 5, color: GOLD, a: pa });
    CREV.team.forEach((id, i) => { const m = TEAM.find(p => p.id === id) || TEAM[0], cx = 214 + i * 128, ba = a * io(seg(t, t1 + 0.15 * i, t1 + 0.15 * i + 0.6));
      bust(m.id, m.look, cx, 750, 46, ba); text(m.name, cx, 828, { font: F.mono(11), color: IVORY, align: 'center', a: ba, noUnder: true }); text(m.role, cx, 846, { font: F.mono(10), color: MUTE, align: 'center', a: ba * 0.8, noUnder: true }); });
    const qa = a * io(seg(t, t1 + 0.9, t1 + 1.8)), ql = wrap(CREV.quote, F.ital(32), 660);
    hair(1010, 690, 1010, 690 + ql.length * 44 + 30, qa * 0.6, GOLD);
    ql.forEach((ln, j) => text(ln, 1040, 724 + j * 44, { font: F.ital(32), color: IVORY, a: qa, rev: seg(t, t1 + 0.9, t1 + 2.6) }));
    text(CREV.quoteBy, 1040, 724 + ql.length * 44 + 14, { font: F.mono(13), ls: 2, color: GOLD_HI, a: qa }); }
  // deep-dive hint
  const ha = a * io(seg(t, t1 + 2.2, t1 + 3)) * (0.65 + 0.35 * Math.sin(t * 3));
  text(LIVE_HINT ? '↓   DEEP DIVE' : 'DEEP DIVE  ·  PRESS ↓ IN THE HTML', 960, 990, { font: F.sans(13, 500), ls: 6, color: GOLD_HI, align: 'center', a: ha });
}

// ═══════════════════════════════════════════════════════════════════════════
//  FRAME
// ═══════════════════════════════════════════════════════════════════════════
let PGL = null;
function protoFrame(t, glc, scale) {
  t = clamp(t, 0, PT.dur);
  const useGL = t < PT.swap + 0.05 || t > PT.swap2 - 0.05;
  glc.style.visibility = useGL ? 'visible' : 'hidden';
  let s = null; if (useGL) { s = protoWorld(t); PGL.draw(s); }
  X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, X.canvas.width, X.canvas.height); X.setTransform(scale, 0, 0, scale, 0, 0);
  if (t < PT.swap) {
    cloudRise(t, 1 - io(seg(t, 0.5, 4.2)));
    campFlag(t, s, io(seg(t, 2.4, 3.6)) * (1 - io(seg(t, 6.0, 6.8))));
    altimeter(t, io(seg(t, 0.6, 1.8)) * (1 - io(seg(t, 6.2, 7.0))));
    text('ABOVE THE CLOUDS  ·  THE ROUTE TO CAMP 2', 960, 1000, { font: F.sans(12, 500), ls: 6, color: 'rgba(244,226,176,0.8)', align: 'center', a: env(t, 1.4, 6.4, 1, 0.8) });
  } else if (t < PT.cut) {
    diorama(t);
    const ha = env(t, PT.head, PT.cut + 0.2, 0.9, 0.6);
    if (ha > 0) { const tg = X.createLinearGradient(0, 0, 0, 320); tg.addColorStop(0, 'rgba(5,8,18,0.55)'); tg.addColorStop(1, 'rgba(5,8,18,0)'); X.save(); X.globalAlpha = ha; X.fillStyle = tg; X.fillRect(0, 0, 1920, 320); X.restore();
      text('THE CREVASSE  ·  ' + CREV.when, 960, 96, { font: F.mono(13), ls: 3, color: GOLD_HI, align: 'center', a: ha });
      text(CREV.headline[0], 960, 170, { font: F.ital(58), color: IVORY, align: 'center', a: ha, rev: seg(t, PT.head, PT.head + 1.4) });
      text(CREV.headline[1], 960, 236, { font: F.ital(58), color: goldGrad(640, 200, 1280, 240, (t - PT.head - 1) * 0.4), align: 'center', a: ha, rev: seg(t, PT.head + 0.9, PT.head + 2.4) }); }
    altimeter(t, io(seg(t, PT.walk0, PT.walk0 + 1)) * (1 - io(seg(t, PT.cut - 0.4, PT.cut))), false);
  } else if (t < PT.panel + 0.5) {
    matchCut(t);
  }
  if (t >= PT.panel - 0.3 && t < PT.swap2) storyPanel(t, io(seg(t, PT.panel - 0.3, PT.panel + 0.5)));
  if (t > PT.swap2) {
    altimeter(t, io(seg(t, PT.swap2, PT.swap2 + 0.8)) * (1 - io(seg(t, PT.dur - 1.2, PT.dur))));
    const na = env(t, PT.swap2 + 0.6, PT.dur - 0.4, 0.9, 1.0);
    text('NEXT', 960, 470, { font: F.sans(13, 500), ls: 8, color: GOLD, align: 'center', a: na });
    text('CAMP 3', 960, 560, { font: F.serif(96, 300), ls: 18, color: IVORY, align: 'center', a: na, rev: seg(t, PT.swap2 + 0.6, PT.swap2 + 2.2) });
    text('[Regulations]', 960, 616, { font: F.ital(34), color: IVORY, align: 'center', a: na });
  }
  cloudWipe(seg(t, PT.wipeIn, PT.wipeIn + 2.6));
  cloudWipe(seg(t, PT.exit, PT.exit + 2.4));
  const blk = io(seg(t, PT.dur - 0.9, PT.dur)); if (blk > 0) { X.save(); X.globalAlpha = blk; X.fillStyle = '#000'; X.fillRect(0, 0, 1920, 1080); X.restore(); }
  if (t > 1 && t < PT.dur - 2) text('PROTOTYPE  ·  [ice-blue brackets] = placeholder', 1848, 1050, { font: F.mono(11), ls: 1, color: 'rgba(232,226,214,0.45)', align: 'right', a: 0.8, noUnder: true });
}

// ═══════════════════════════════════════════════════════════════════════════
//  DEEP DIVE (DOM page over the film) + PLAYER
// ═══════════════════════════════════════════════════════════════════════════
const phHTML = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\[[^\]]*\]/g, m => `<span class="ph">${m}</span>`);
function buildDeep() {
  const D = CREV.deep, el = document.getElementById('deep');
  const pts = (w, h, which, cf) => Array.from({ length: 61 }, (_, i) => { const v = i / 60, sim = tauSim(v) * 0.92, y = which ? sim - gapOf(v) * cf : sim; return `${(v * w).toFixed(1)},${(h - y * h * 0.95).toFixed(1)}`; }).join(' ');
  const svg = (cf, lab) => `<figure><svg viewBox="-4 -4 368 188"><line x1="0" y1="180" x2="360" y2="180" class="ax"/><line x1="0" y1="0" x2="0" y2="180" class="ax"/>
    <polygon points="${pts(360, 180, 0, cf)} ${pts(360, 180, 1, cf).split(' ').reverse().join(' ')}" class="gap${cf < 0.5 ? ' ok' : ''}"/>
    <polyline points="${pts(360, 180, 0, cf)}" class="sim"/><polyline points="${pts(360, 180, 1, cf)}" class="mea"/></svg><figcaption>${lab}</figcaption></figure>`;
  el.innerHTML = `<div class="in">
    <div class="k">Deep dive · Challenge 01</div><h1>The Crevasse</h1><div class="sub">${phHTML(CREV.name)} &nbsp;·&nbsp; ${phHTML(CREV.when)}</div>
    <div class="lead">${phHTML(CREV.headline.join(' '))}</div>
    <div class="grid">
      <section><h2>What happened</h2><ol class="tl">${D.timeline.map(([w, s]) => `<li><b>${phHTML(w)}</b><span>${phHTML(s)}</span></li>`).join('')}</ol></section>
      <section><h2>Model vs bench</h2><div class="charts">${svg(1, 'Before · ' + phHTML(CREV.chart.delta))}${svg(0.06, 'After · ' + phHTML(CREV.chart.after))}</div>
        <div class="legend"><i class="s"></i>Simulated (plant model) <i class="m"></i>Measured (HiL bench)</div></section>
      <section><h2>The numbers</h2><table><tr><th></th><th>Before</th><th>After</th></tr>${D.metrics.map(r => `<tr><td>${phHTML(r[0])}</td><td>${phHTML(r[1])}</td><td class="g">${phHTML(r[2])}</td></tr>`).join('')}</table></section>
      <section><h2>Task force</h2><div class="people" id="deep-people"></div></section>
      <section class="wide"><blockquote>${phHTML(CREV.quote)}<cite>${phHTML(CREV.quoteBy)}</cite></blockquote></section>
      <section class="wide"><h2>What we learned</h2><ul>${D.lessons.map(l => `<li>${phHTML(l)}</li>`).join('')}</ul></section>
    </div><div class="close">↑ or Esc &nbsp;·&nbsp; back to the film</div></div>`;
  const ppl = document.getElementById('deep-people');
  CREV.team.forEach(id => { const m = TEAM.find(p => p.id === id) || TEAM[0], c = document.createElement('canvas'); c.width = c.height = 168;
    const keep = X; X = c.getContext('2d'); bust(m.id, m.look, 84, 84, 78, 1); X = keep;
    const d = document.createElement('div'); d.className = 'p'; d.appendChild(c); d.insertAdjacentHTML('beforeend', `<b>${phHTML(m.name)}</b><span>${phHTML(m.role)}</span>`); ppl.appendChild(d); });
}

(() => {
  const stage = document.getElementById('stage'), glc = document.getElementById('gl'), fx = document.getElementById('fx');
  const audio = document.getElementById('score'), Q = new URLSearchParams(location.search), deep = document.getElementById('deep');
  let scale = 1, glScale = 1, live = false, playing = false, clock = 0, last = 0, muted = false, external = false, deepOpen = false;
  window.DUR = PT.dur;
  function layout() {
    const w = external ? 1920 : innerWidth, h = external ? 1080 : innerHeight, sw = Math.min(w, h * 16 / 9), sh = sw * 9 / 16;
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    const dpr = external ? 1 : Math.min(2, devicePixelRatio || 1); scale = sw * dpr / 1920;
    fx.width = Math.round(sw * dpr); fx.height = Math.round(sh * dpr); glc.width = Math.round(sw * dpr * glScale); glc.height = Math.round(sh * dpr * glScale);
  }
  window.render = t => { if (!external) { external = true; document.body.classList.add('render'); glScale = 1; layout(); } protoFrame(t, glc, scale); };
  const ticks = document.getElementById('bar');
  BEATS.forEach(([bt, name], i) => { if (!i) return; const d = document.createElement('div'); d.className = 'tick'; d.style.left = (bt / PT.dur * 100) + '%'; d.innerHTML = `<span>${name}</span>`; ticks.appendChild(d); });
  const fill = document.getElementById('fill'), time = document.getElementById('time'), fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const beatIdx = t => { let k = 0; BEATS.forEach(([bt], i) => { if (t >= bt - 0.01) k = i; }); return k; };
  function setTime(t) { clock = clamp(t, 0, PT.dur); if (audio && audio.src) { try { audio.currentTime = clock; } catch (e) {} } }
  function play(on) { playing = on; if (audio && audio.src) { if (on) audio.play().catch(() => {}); else audio.pause(); } last = performance.now(); }
  function openDeep(on) { deepOpen = on; deep.classList.toggle('on', on); if (on) { play(false); deep.scrollTop = 0; } else play(true); }
  let fpsAcc = 0, fpsN = 0;
  function loop(now) {
    if (external) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (playing) { if (audio && audio.src && !audio.paused && Math.abs(audio.currentTime - clock) < 0.5) clock = audio.currentTime; else clock += dt; if (clock >= PT.dur) { clock = PT.dur; play(false); } }
    protoFrame(clock, glc, scale);
    fpsAcc += dt; fpsN++; if (fpsAcc > 1.2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; const ns = fps < 26 ? Math.max(0.4, glScale - 0.1) : fps > 50 ? Math.min(1, glScale + 0.05) : glScale; if (ns !== glScale) { glScale = ns; layout(); } }
    fill.style.width = (clock / PT.dur * 100) + '%'; time.textContent = fmt(clock) + ' / ' + fmt(PT.dur);
    document.querySelectorAll('.tick').forEach((d, i) => d.classList.toggle('on', beatIdx(clock) === i + 1));
    requestAnimationFrame(loop);
  }
  function start() { if (live) return; live = true; LIVE_HINT = true; document.getElementById('start').classList.add('gone'); glScale = 0.8; layout(); setTime(0); play(true); last = performance.now(); requestAnimationFrame(loop); }
  document.getElementById('start').addEventListener('click', start);
  ticks.addEventListener('click', e => { const r = ticks.getBoundingClientRect(); setTime((e.clientX - r.left) / r.width * PT.dur); });
  deep.addEventListener('click', e => { if (e.target.closest('.close')) openDeep(false); });
  addEventListener('keydown', e => {
    if (!live) { if (e.key === ' ' || e.key === 'Enter') start(); return; }
    if (deepOpen) { if (e.key === 'ArrowUp' && deep.scrollTop < 4 || e.key === 'Escape') { e.preventDefault(); openDeep(false); } return; }
    const k = beatIdx(clock);
    if (e.key === ' ') { e.preventDefault(); play(!playing); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); openDeep(true); }
    else if (e.key === 'ArrowRight') setTime(BEATS[Math.min(BEATS.length - 1, k + 1)][0]);
    else if (e.key === 'ArrowLeft') setTime(clock - BEATS[k][0] > 2 ? BEATS[k][0] : BEATS[Math.max(0, k - 1)][0]);
    else if (e.key === 'Home') setTime(0);
    else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (e.key === 'm' || e.key === 'M') { muted = !muted; if (audio) audio.muted = muted; }
  });
  let idleT = 0; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => playing && document.body.classList.add('idle'), 2500); };
  addEventListener('mousemove', wake); addEventListener('keydown', wake); addEventListener('resize', () => { if (!external) layout(); });
  X = fx.getContext('2d'); PGL = makeGL(glc); WORLD = PGL; buildDiorama();
  const fonts = ["300 20px 'Cormorant Garamond'", "italic 300 20px 'Cormorant Garamond'", "400 20px 'Cormorant Garamond'", "400 20px 'Jost'", "500 20px 'Jost'", "300 20px 'JetBrains Mono'", "400 20px 'JetBrains Mono'"];
  Promise.all([...fonts.map(f => document.fonts.load(f)), loadPhotos()]).then(() => {
    layout(); buildDeep();
    if (Q.has('t')) window.render(+Q.get('t')); else protoFrame(14.5, glc, scale);
    window.READY = true;
  });
})();

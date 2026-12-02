// ═══════════════════════════════════════════════════════════════════════════
//  SCENES I — prologue, chapter cards, Base Camp, Pipelines, Camp 1
// ═══════════════════════════════════════════════════════════════════════════
// ── the "old slide": a deliberately ordinary corporate slide that gets cut open ──
function drawOldSlide(t) {
  X.save();
  X.fillStyle = '#ffffff'; X.fillRect(0, 0, 1920, 1080);
  X.fillStyle = '#1f4e9c'; X.fillRect(0, 0, 1920, 18); X.fillStyle = '#e8eef8'; X.fillRect(0, 1010, 1920, 70);
  X.font = "bold 58px Arial, Helvetica, sans-serif"; X.fillStyle = '#1f3d7a'; X.textAlign = 'left'; X.fillText('Plant Modeling – Year Review 2026', 140, 190);
  X.fillStyle = '#1f4e9c'; X.fillRect(140, 222, 1640, 3);
  const bl = ['Milestones achieved (see appendix)', 'Pipeline status: Component SiL, System SiL, Cluster HiL, Component HiL', 'Challenges & lessons learned', 'Regulatory compliance update', 'Team activities, kaizens & patents'];
  bl.forEach((b, i) => { const u = eo(seg(t, 0.15 + i * 0.22, 0.55 + i * 0.22)); if (u <= 0) return;
    X.globalAlpha = u; X.font = "34px Arial, Helvetica, sans-serif"; X.fillStyle = '#333'; X.fillText('•  ' + b, 170 - (1 - u) * 400, 330 + i * 88); });
  X.globalAlpha = 1;
  // the obligatory chart
  X.fillStyle = '#c9d3e3'; [120, 180, 150, 220, 260].forEach((h, i) => X.fillRect(1440 + i * 70, 900 - h, 46, h));
  X.fillStyle = '#9aa6b8'; X.fillRect(1420, 900, 380, 2);
  X.font = "20px Arial, Helvetica, sans-serif"; X.fillStyle = '#6b7890'; X.fillText('Internal  |  [Presenter]', 140, 1054); X.textAlign = 'right'; X.fillText('Slide 1 of 47', 1780, 1054);
  X.restore();
}
function sOldSlide(t) {
  if (t > PRO_OFF + 1.5) return;
  const cut = eo(seg(t, 2.35, 2.85));                     // the gold line slices across
  const open = ei(seg(t, 2.9, PRO_OFF + 0.9));            // halves pull apart
  const fall = (k) => { X.save();
    const dy = (k ? 1 : -1) * open * 720, rot = (k ? 1 : -1) * open * 0.05;
    X.translate(960, 540 + dy); X.rotate(rot); X.translate(-960, -540);
    X.beginPath(); X.rect(0, k ? 540 : 0, 1920, 540); X.clip(); X.globalAlpha = 1 - open * 0.5; drawOldSlide(t); X.restore(); };
  fall(0); fall(1);
  if (cut > 0) {
    const x1 = 1920 * cut;
    X.save(); X.shadowColor = 'rgba(255,200,110,1)'; X.shadowBlur = 22; X.fillStyle = '#c99a3e'; X.fillRect(0, 538.5, x1, 3); X.fillStyle = '#fff3d6'; X.fillRect(0, 539.4, x1, 1.2); X.restore();
    if (cut < 1) glow(x1, 540, 60, 'rgba(255,235,190,0.9)', 1);
  }
  // a whisper as the slide opens
  const wa = env(t, 3.0, PRO_OFF + 1.5, 0.5, 0.7);
  if (wa > 0) text('Not this year.', 960, 620, { font: F.ital(44, 300), color: IVORY, align: 'center', a: wa });
}
function sPrologue(t, s) {
  sOldSlide(t);
  if (t > T.c1 + 0.5 || t < 2.35) return;
  const tp = t - PRO_OFF;
  // the cut line stays, and rises into the skyline of the massif
  const climb = io(seg(tp, 0.9, 3.6)), fade = 1 - io(seg(tp, 4.6, 7.0));
  if (fade > 0 && t > 2.85) {
    const sky = skyline(s, 10);
    const pts = sky.map(([x, y]) => [x, lerp(540, y, climb)]);
    X.save(); X.globalAlpha = fade; X.strokeStyle = GOLD_HI; X.lineWidth = 1.3; X.shadowColor = 'rgba(244,210,140,0.9)'; X.shadowBlur = 10;
    X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.stroke(); X.restore();
    const top = proj(ground(...CAMPS.top, 0.0), s); if (top) glow(top.x, lerp(540, top.y, climb), 40, 'rgba(255,230,170,0.8)', fade * climb);
  }
  const t0 = PRO_OFF + 3.9;
  const a = env(t, t0, T.c1 - 0.2, 1.0, 1.0);
  if (a > 0) {
    const rv = seg(t, t0, t0 + 2.0);
    text(CONTENT.year, 960, 708, { font: F.sans(15, 400), ls: 14, color: GOLD_HI, align: 'center', a: a * io(seg(t, t0, t0 + 0.9)) });
    X.save(); X.font = F.serif(132, 300); X.letterSpacing = '38px'; const w = X.measureText(CONTENT.title).width; X.restore();
    text(CONTENT.title, 960 + 19, 840, { font: F.serif(132, 300), ls: 38, align: 'center', a, rev: rv, rise: 18, color: goldGrad(960 - w / 2, 760, 960 + w / 2, 850, seg(t, t0 + 1.2, t0 + 3.6)) });
    rule(960, 878, 330 * eo(seg(t, t0 + 1.2, t0 + 2.4)), a);
    text(CONTENT.team, 960, 920, { font: F.sans(15, 400), ls: 6, color: MUTE, align: 'center', a: a * io(seg(t, t0 + 1.6, t0 + 2.6)) });
  }
}
function sCards(t) {
  for (const c of CARDS) {
    const a = env(t, c.t, c.t + CARD_LEN, 0.5, 0.8); if (a <= 0) continue;
    const u = t - c.t, cy = 540;
    scrim(a, 960, 520, 820, 330, 0.55);
    rule(960, cy + 34, 300 * eo(seg(u, 0.0, 1.0)), a);
    text(c.n, 960, cy - 150, { font: F.ital(58, 300), color: GOLD_HI, align: 'center', a: a * io(seg(u, 0.3, 1.1)) });
    text('CHAPTER', 960, cy - 96, { font: F.sans(12, 500), ls: 9, color: GOLD, align: 'center', a: a * io(seg(u, 0.5, 1.3)) });
    X.save(); X.font = F.serif(104, 300); X.letterSpacing = '10px'; const w = X.measureText(c.title).width; X.restore();
    text(c.title, 960 + 5, cy - 14, { font: F.serif(104, 300), ls: 10, align: 'center', a, rev: seg(u, 0.5, 2.0), rise: 16, color: goldGrad(960 - w / 2, cy - 90, 960 + w / 2, cy, seg(u, 1.6, 3.6)) });
    text(c.sub, 960, cy + 92, { font: F.ital(34, 300), color: IVORY, align: 'center', a: a * io(seg(u, 1.4, 2.4)) });
    if (c.alt) text(c.alt, 960, cy + 146, { font: F.mono(14, 300), ls: 5, color: GOLD, align: 'center', a: a * io(seg(u, 1.9, 2.8)) });
  }
}
// small persistent chapter marker, top-left
function sMarker(t) {
  let c = null; for (const x of CARDS) if (t >= x.t + 0.4) c = x;
  if (!c || t > T.roster) return; const nx = CARDS[CARDS.indexOf(c) + 1];
  const a = io(seg(t, c.t + 0.4, c.t + 1.8)) * (1 - io(seg(t, T.roster - 1, T.roster))) * (nx ? 1 - io(seg(t, nx.t - 0.6, nx.t + 0.3)) : 1);
  text(c.n + '  ·  ' + c.title.toUpperCase(), 72, 78, { font: F.sans(12, 500), ls: 5, color: GOLD_HI, a: a * 0.9 });
  hair(72, 92, 72 + 44, 92, a * 0.7);
  if (c.alt) text(c.alt, 1848, 78, { font: F.mono(12), ls: 3, color: GOLD, align: 'right', a: a * 0.75 });
}
// lower-left caption block used across chapters
function caption(t, a0, a1, kicker, line, o = {}) {
  const a = env(t, a0, a1, 0.7, 0.7); if (a <= 0) return;
  const x = o.x ?? 72, y = o.y ?? 930, al = o.align || 'left';
  text(kicker, x, y - 54, { font: F.sans(12, 500), ls: 5, color: GOLD, align: al, a: a * io(seg(t, a0, a0 + 0.8)) });
  text(line, x, y, { font: F.ital(o.size || 44, 300), color: IVORY, align: al, a, rev: seg(t, a0 + 0.2, a0 + 1.6), rise: 10 });
}
const CAMP_NAMES = { c1: 'CAMP 1', c2: 'CAMP 2', c3: 'CAMP 3', sc: 'SOUTH COL', top: 'SUMMIT' };
function sBaseCamp(t, s) {
  if (t < T.c1 || t > T.c2 + 0.5) return;
  const R = projPts(ROUTE, s);
  // the base camp itself: tent lights on the glacier
  const bc = proj(ground(...CAMPS.bc, 0.01), s);
  const bcA = env(t, T.c1 + 3, T.gather + 0.5, 1.5, 1.0) + env(t, T.fire - 0.5, T.c2, 0.8, 0.8);
  if (bc) { const ts = clamp(0.006 * 1080 * s.fl / bc.z, 3, 26), cols = ['#e0a22c', '#d8662a', '#e0a22c', '#b83a2c'];
    for (let i = 0; i < 14; i++) { const r = rng(40 + i), x = bc.x + (r() - 0.5) * ts * 22, y = bc.y + (r() - 0.3) * ts * 3;
      tent(x, y, ts * (0.8 + 0.4 * r()), { col: cols[i % 4], lit: clamp(bcA) * 0.7 * (0.6 + 0.4 * Math.sin(t * 2 + i)), a: clamp(bcA + 0.4) * clamp((t - T.c1) / 2) }); } }
  // milestones: route + camps
  const mA = env(t, T.bcMile, T.bcScan + 0.4, 0.6, 0.6);
  if (mA > 0) {
    const pr = io(seg(t, T.bcMile + 0.3, T.bcMile + 4.5));
    polyline(R, pr, { a: mA * 0.9, col: GOLD_HI, w: 1.4, glow: 'rgba(244,210,140,0.8)', glowB: 8, dash: [1, 5] });
    const keys = ['c1', 'c2', 'c3', 'sc', 'top'];
    const offs = { c1: [-150, 40], c2: [-170, -40], c3: [190, 30], sc: [200, -30], top: [180, -70] };
    keys.forEach((k, i) => {
      const at = ROUTE_IDX[k] / (ROUTE.length - 1); const tin = T.bcMile + 0.3 + 4.2 * at;
      const q = proj(ROUTE[ROUTE_IDX[k]], s); if (!q) return;
      const a = mA * io(seg(t, tin, tin + 0.6)); const m = CONTENT.milestones[i];
      tag(q.x, q.y, offs[k][0], offs[k][1], m.id + '  ·  ' + CAMP_NAMES[k], m.text, a, seg(t, tin, tin + 1.6));
    });
    caption(t, T.bcMile + 0.2, T.bcScan - 0.2, 'BASE CAMP · THE PLAN', 'Five milestones, fixed on the mountain.');
  }
  // the scan: every problem, in plain sight
  const sA = env(t, T.bcScan, T.gather, 0.4, 0.9);
  if (sA > 0) {
    const sx = lerp(-60, 1980, io(seg(t, T.bcScan + 0.3, T.bcScan + 3.6)));
    X.save(); const g = X.createLinearGradient(sx - 260, 0, sx, 0); g.addColorStop(0, 'rgba(169,210,242,0)'); g.addColorStop(1, 'rgba(169,210,242,0.16)');
    X.globalAlpha = sA * (1 - seg(t, T.bcScan + 3.6, T.bcScan + 4.2)); X.fillStyle = g; X.fillRect(sx - 260, 0, 260, 1080); X.fillStyle = 'rgba(220,240,255,0.8)'; X.fillRect(sx, 0, 1, 1080); X.restore();
    const spots = [[-2.1, 3.6], [-1.6, 2.9], [-0.4, 1.9], [0.9, 1.6], [-1.2, 1.0], [0.3, 0.25]];
    const offs = [[-180, 70], [-200, -60], [-190, -110], [190, 60], [-150, -170], [170, -120]];
    spots.forEach(([x, z], i) => {
      const q = proj(ground(x, z, 0.02), s); if (!q) return;
      const tin = T.bcScan + 0.3 + 3.3 * clamp((q.x + 60) / 2040); const a = sA * io(seg(t, tin, tin + 0.3));
      const p = CONTENT.problems[i];
      X.save(); X.globalAlpha = a * 0.7; X.strokeStyle = PH; X.beginPath(); X.arc(q.x, q.y, 10 + 30 * eo(seg(t, tin, tin + 1.2)), 0, 7); X.globalAlpha = a * (1 - seg(t, tin, tin + 1.2)); X.stroke(); X.restore();
      tag(q.x, q.y, offs[i][0], offs[i][1], p.hz.toUpperCase(), p.text, a, seg(t, tin, tin + 1.4), { tcol: '#cfe6ff' });
    });
    caption(t, T.bcScan + 0.3, T.gather - 0.2, 'BASE CAMP · THE TERRAIN', 'And every problem, in plain sight.');
  }
}
// eighteen lights: gathering → campfire → dispersal
function sGathering(t, s) {
  if (t < T.gather - 1 || t > T.c2 + 0.5) return;
  const N = CONTENT.teamSize, cx = 960, cy = 640;
  const a = env(t, T.gather, T.fire + 0.2, 0.8, 0.8);
  if (a > 0) {
    scrim(a, 960, 330, 900, 220, 0.5);
    // the eighteen arrive and stand in an arc; the leader steps forward and speaks
    const spots = TEAM.map((m, i) => { const an = Math.PI * (0.96 + 1.08 * i / (N - 1)); const y = 860 + Math.sin(an) * 175, depth = clamp((y - 685) / 230);
      return { m, i, x: cx + Math.cos(an) * 760, y, size: 165 + 95 * depth, depth }; }).sort((p, q) => p.y - q.y);
    const ta = a * io(seg(t, T.gather, T.gather + 1.5)), tc = ['#e0a22c', '#d8662a', '#e0a22c', '#b83a2c', '#e0a22c'];
    for (let i = 0; i < 11; i++) { const x = 120 + i * 172 + (hsh(i + 60) - 0.5) * 60, y = 690 + hsh(i + 61) * 26; tent(x, y, 44 + hsh(i + 62) * 14, { col: tc[i % 5], lit: 0.55, a: ta * 0.85 }); }
    spots.forEach(sp => {
      const r = rng(200 + sp.i), sx = r() * 1920, sy = 700 + r() * 380;
      const u = io5(seg(t, T.gather + 0.1 + sp.i * 0.05, T.gather + 2.0 + sp.i * 0.05));
      const pf = io(seg(t, T.gather + 1.5 + sp.i * 0.05, T.gather + 2.4 + sp.i * 0.05));
      if (pf < 1) dotLight(lerp(sx, sp.x, u), lerp(sy, sp.y - sp.size * 0.6, u), 2.2, a * (0.4 + 0.6 * u) * (1 - pf));
      climber(sp.m.id, sp.m.look, sp.x, sp.y + (1 - pf) * 14, sp.size, { a: a * pf, t, ph: sp.i, pose: 'stand', light: '255,206,150', ldir: sp.x < cx ? 1 : -1, lamt: 0.42, dim: 0.28 - 0.12 * sp.depth });
    });
    const la = a * io(seg(t, T.gather + 2.0, T.gather + 3.0));
    glow(cx, 760, 260, 'rgba(255,210,150,0.22)', la);
    climber('leader', LEADER.look, cx, 1000 + (1 - la) * 20, 270, { a: la, t, pose: 'speak', light: '255,214,160', ldir: -1, lamt: 0.5, dim: 0.05 });
    text('THE LEADER GATHERS ALL ' + N, 960, 200, { font: F.sans(13, 500), ls: 8, color: GOLD, align: 'center', a: a * io(seg(t, T.gather + 0.5, T.gather + 1.5)) });
    text('“' + CONTENT.leader.quote + '”', 960, 286, { font: F.ital(46, 300), align: 'center', a, rev: seg(t, T.gather + 2.6, T.gather + 4.6), rise: 10, ul: 4 });
    text('— ' + CONTENT.leader.name, 960, 342, { font: F.sans(16, 400), ls: 4, color: MUTE, align: 'center', a: a * io(seg(t, T.gather + 4.2, T.gather + 5.0)), ph: PH });
    CONTENT.leader.pillars.forEach((p, i) => {
      const x = 960 + (i - 1) * 420, ta = a * io(seg(t, T.gather + 4.8 + i * 0.5, T.gather + 5.6 + i * 0.5));
      text(String(i + 1).padStart(2, '0'), x, 410, { font: F.mono(13), ls: 3, color: GOLD, align: 'center', a: ta });
      text(p.toUpperCase(), x, 444, { font: F.sans(17, 400), ls: 5, color: IVORY, align: 'center', a: ta });
      if (i < 2) hair(x + 210, 398, x + 210, 452, ta * 0.5);
    });
  }
  // campfire
  const fa = env(t, T.fire, T.c2 - 0.2, 1.0, 1.2);
  if (fa > 0) {
    const fx = 960, fy = 860;
    X.save(); const g = X.createLinearGradient(0, 560, 0, 1080); g.addColorStop(0, 'rgba(2,3,8,0)'); g.addColorStop(0.35, 'rgba(2,3,8,0.85)'); g.addColorStop(1, 'rgba(2,3,8,1)');
    X.globalAlpha = fa; X.fillStyle = g; X.fillRect(0, 560, 1920, 520); X.restore();
    const flick = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3);
    glow(fx, fy - 30, 620, 'rgba(255,120,40,0.22)', fa * flick); glow(fx, fy - 20, 220, 'rgba(255,170,80,0.35)', fa * flick);
    const disperse = io(seg(t, T.work + 0.5, T.c2 - 0.5));
    const seats = [];
    for (let i = 0; i < CONTENT.teamSize; i++) { const an = i / CONTENT.teamSize * Math.PI * 2 + Math.PI / 2 + Math.PI / 18; seats.push({ i, an, x: fx + Math.cos(an) * 480, y: fy - 10 + Math.sin(an) * 112, d: Math.sin(an) }); }
    seats.sort((a, b) => a.d - b.d);
    // back row first, then the fire, then the front row
    const drawSeat = st => { const size = 130 + 95 * (st.d + 1) / 2, m = TEAM[st.i];
      climber(m.id, m.look, st.x, st.y + 6, size, { a: fa * (1 - disperse), t, ph: st.i, pose: 'sit', light: '255,140,60', ldir: st.x < fx ? 1 : -1, lamt: 0.8 * flick, dim: 0.5 - 0.15 * (st.d + 1) / 2 }); };
    for (let i = 0; i < 9; i++) { const x = 150 + i * 205 + (hsh(i + 80) - 0.5) * 50, y = 700 + hsh(i + 81) * 20; tent(x, y, 52 + hsh(i + 82) * 12, { col: ['#e0a22c', '#d8662a', '#b83a2c'][i % 3], lit: 0.5 + 0.2 * Math.sin(t * 1.3 + i), a: fa * (1 - disperse) * 0.8 }); }
    seats.filter(x => x.d < 0).forEach(drawSeat);
    X.save(); X.globalAlpha = fa; X.fillStyle = '#120a06'; for (let k = -2; k <= 2; k++) { X.save(); X.translate(fx + k * 10, fy + 8); X.rotate(k * 0.12); X.fillRect(-40, -3, 80, 6); X.restore(); } X.restore();
    flames(t, fx, fy, 150, 300, 170, fa);
    seats.filter(x => x.d >= 0).forEach(drawSeat);
    embers(t, fx, fy - 60, 120, 700, 90, fa);
    const ft = 1 - io(seg(t, T.work - 0.6, T.work + 0.2));
    text('AROUND ONE FIRE', 960, 170, { font: F.sans(13, 500), ls: 8, color: GOLD, align: 'center', a: fa * io(seg(t, T.fire + 0.6, T.fire + 1.6)) * ft });
    text(CONTENT.campfire, 960, 236, { font: F.ital(40, 300), align: 'center', a: fa * ft, rev: seg(t, T.fire + 1.2, T.fire + 3.0), ul: 4 });
    // dispersal: lanterns rise from the seats and stream into four lines
    if (disperse > 0) {
      seats.forEach((st, k) => { const lane = st.i % 4, ex = 300 + lane * 440, ey = 520;
        const u = io5(seg(t, T.work + 0.4 + k * 0.04, T.c2 - 0.6));
        const x = lerp(st.x, ex, u), y = lerp(st.y - 40, ey - 260 * u * u, u);
        dotLight(x, y, 2, fa * (1 - seg(t, T.c2 - 1.2, T.c2 - 0.3))); });
      caption(t, T.work + 0.3, T.c2 - 0.1, 'THEN', 'Everyone got to work.', { x: 960, y: 300, align: 'center', size: 52 });
    }
  }
}
function sPipelinesOld(t, s) {
  if (t < T.pipes - 0.5 || t > T.c3 + 0.5) return;
  const a = env(t, T.pipes, T.c3, 0.6, 0.8);
  const cols = ['#f4e2b0', '#e7c983', '#d9b46a', '#c89a4e'];
  const bc = proj(ground(...CAMPS.bc, 0.02), s), c1 = proj(ground(...CAMPS.c1, 0.02), s);
  ROPES.forEach((rope, i) => {
    const t0 = T.pipes + 0.4 + i * 4.2, p = io(seg(t, t0, t0 + 3.0));
    const pts = projPts(rope, s);
    const head = polyline(pts, p, { a: a * 0.95, col: cols[i], w: 2.2, glow: 'rgba(244,200,120,0.9)', glowB: 10 });
    if (head && p < 1) dotLight(head[0], head[1], 3, a);
    // pulses travelling the finished ropes
    if (p >= 1) for (let k = 0; k < 3; k++) { const u = ((t - t0 - 3) * 0.22 + k / 3 + i * 0.13) % 1; const j = Math.floor(u * (pts.length - 1)); if (pts[j]) dotLight(pts[j][0], pts[j][1], 1.8, a * Math.sin(Math.PI * u)); }
    // label at rope midpoint
    const mid = pts[Math.floor(pts.length * (0.42 + i * 0.05))];
    if (mid) text(String(i + 1).padStart(2, '0'), mid[0] + 12, mid[1] - 10, { font: F.mono(13, 400), color: GOLD_HI, a: a * io(seg(t, t0 + 1.0, t0 + 1.8)) });
  });
  if (bc) { dotLight(bc.x, bc.y, 3, a); text('BASE CAMP', bc.x, bc.y + 34, { font: F.sans(12, 500), ls: 5, color: GOLD_HI, align: 'center', a }); }
  // cards column, right side
  CONTENT.pipelines.forEach((pl, i) => {
    const t0 = T.pipes + 0.4 + i * 4.2, ca = a * io(seg(t, t0, t0 + 0.9)), active = env(t, t0, t0 + 4.2, 0.3, 0.3) * (t < T.c1reach ? 1 : 0);
    const x = 1360, y = 250 + i * 150;
    X.save(); X.globalAlpha = ca * (0.18 + 0.3 * active); X.fillStyle = 'rgba(6,8,14,0.9)'; X.fillRect(x - 24, y - 52, 520, 128); X.restore();
    hair(x - 24, y - 52, x - 24, y + 76, ca * (0.35 + 0.65 * active), GOLD, 1.5);
    text(String(i + 1).padStart(2, '0') + '  ·  PIPELINE', x, y - 18, { font: F.sans(12, 500), ls: 5, color: GOLD, a: ca });
    text(pl.name, x, y + 22, { font: F.serif(44, 400), color: IVORY, a: ca, rev: seg(t, t0, t0 + 1.4) });
    text(pl.stat, x, y + 56, { font: F.mono(14), color: MUTE, a: ca * io(seg(t, t0 + 0.8, t0 + 1.8)) });
  });
  caption(t, T.pipes + 0.2, T.c1reach - 0.2, 'FOUR TEAMS · FOUR FIXED ROPES', 'Each team built its own pipeline.');
  // converge at camp 1
  const ra = env(t, T.c1reach, T.c3, 0.4, 0.8);
  if (c1 && ra > 0) {
    const u = seg(t, T.c1reach, T.c1reach + 2.2);
    X.save(); X.globalAlpha = ra * (1 - u); X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.arc(c1.x, c1.y, 8 + 140 * eo(u), 0, 7); X.stroke(); X.restore();
    dotLight(c1.x, c1.y, 4, ra); glow(c1.x, c1.y, 160, 'rgba(255,220,150,0.35)', ra);
    text('CAMP 1 REACHED  ·  ' + CONTENT.camp1Date, c1.x, c1.y - 40, { font: F.sans(14, 500), ls: 6, color: GOLD_HI, align: 'center', a: ra, rev: seg(t, T.c1reach, T.c1reach + 1.4), ph: PH });
    caption(t, T.c1reach + 0.4, T.c3 - 0.1, 'CAMP 1', 'Four pipelines. One route.', { x: 72 });
  }
}
function sCamp1(t, s) {
  if (t < T.storm - 0.5 || t > T.c4 + 0.5) return;
  const st = track(ENV.storm, t);
  snow(t, st * 1.0, 1.2);
  // lightning bolts, drawn on the strike frames
  BOLTS.forEach((b, i) => { const d = t - b; if (d >= 0 && d < 0.35) { const r = rng(i + 70); bolt(i + 70, 300 + r() * 1300, -20, 200 + r() * 1500, 380 + r() * 200, Math.exp(-d * 10) * (d < 0.06 ? 1 : 0.7)); } });
  // fire, left foreground
  const fa = env(t, T.storm + 0.5, T.tf + 1.5, 1.2, 1.5);
  if (fa > 0) { glow(330, 1040, 640, 'rgba(255,80,25,0.22)', fa); flames(t, 260, 1110, 380, 420, 200, fa * 0.75, 9); flames(t * 1.1, 640, 1120, 240, 260, 90, fa * 0.5, 21); embers(t, 420, 930, 700, 900, 120, fa, 7); }
  const la = env(t, T.storm + 1.0, T.tf, 0.6, 0.8);
  if (la > 0) {
    text('FIRE', 120, 340, { font: F.sans(13, 500), ls: 9, color: '#ffb07a', a: la });
    text(CONTENT.fire, 120, 392, { font: F.ital(40, 300), color: IVORY, a: la, rev: seg(t, T.storm + 1.2, T.storm + 3), ph: '#ffc9a0', ul: 4 });
    const lb = env(t, T.storm + 3.0, T.tf, 0.6, 0.8);
    text('STORM', 1800, 220, { font: F.sans(13, 500), ls: 9, color: '#cfe6ff', align: 'right', a: lb });
    text(CONTENT.storm, 1800, 272, { font: F.ital(40, 300), color: IVORY, align: 'right', a: lb, rev: seg(t, T.storm + 3.2, T.storm + 5), ul: 4 });
  }
  // task forces
  const ta = env(t, T.tf, T.clear + 0.3, 0.8, 0.8);
  if (ta > 0) {
    text('WE FORMED TASK FORCES', 960, 210, { font: F.sans(14, 500), ls: 9, color: GOLD, align: 'center', a: ta });
    CONTENT.taskForces.forEach((f, k) => {
      const cx = 960 + (k - 1) * 520, cy = 560, fa2 = ta * io(seg(t, T.tf + 0.6 + k * 0.6, T.tf + 1.6 + k * 0.6));
      const slots = [[-52, 0, 92], [0, -6, 92], [52, 0, 92], [-46, 72, 108], [0, 78, 108], [46, 72, 108]];
      for (let i = 0; i < 6; i++) { const idx = k * 6 + i, r = rng(300 + idx), [dx, dy, sz] = slots[i];
        const u = io5(seg(t, T.tf + 0.2 + idx * 0.04, T.tf + 2.2 + idx * 0.04));
        const px = cx + dx, py = cy + dy;
        if (u < 1) dotLight(lerp(r() * 1920, px, u), lerp(r() * 1080, py - sz * 0.6, u), 2.2, ta * (0.4 + 0.6 * u) * (1 - u));
        climber(TEAM[idx].id, TEAM[idx].look, px, py, sz, { a: ta * u, t, ph: idx, pose: 'stand', light: '200,220,255', ldir: dx < 0 ? -1 : 1, lamt: 0.35, dim: 0.3 }); }
      const prog = io(seg(t, T.tf + 2.5 + k * 0.4, T.tf + 7.5 + k * 0.4));
      X.save(); X.globalAlpha = fa2 * 0.25; X.strokeStyle = IVORY; X.beginPath(); X.arc(cx, cy, 132, 0, 7); X.stroke();
      X.globalAlpha = fa2; X.strokeStyle = GOLD_HI; X.lineWidth = 2; X.beginPath(); X.arc(cx, cy, 132, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); X.stroke(); X.restore();
      if (prog >= 1) text('RESOLVED', cx, cy - 150, { font: F.sans(12, 500), ls: 6, color: GOLD_HI, align: 'center', a: fa2 * io(seg(t, T.tf + 7.5 + k * 0.4, T.tf + 8.2 + k * 0.4)) });
      text(f.name.toUpperCase(), cx, cy + 172, { font: F.sans(15, 500), ls: 6, color: GOLD_HI, align: 'center', a: fa2 });
      text(f.mission, cx, cy + 212, { font: F.ital(30, 300), color: IVORY, align: 'center', a: fa2, rev: seg(t, T.tf + 1.0 + k * 0.6, T.tf + 2.6 + k * 0.6) });
    });
  }
  // clearing: route from camp 1 to camp 2
  const ca = env(t, T.clear, T.c4, 0.6, 0.6);
  if (ca > 0) {
    const pts = projPts(ROUTE.slice(ROUTE_IDX.c1, ROUTE_IDX.c2 + 1), s);
    const head = polyline(pts, io(seg(t, T.clear + 0.8, T.clear + 4.8)), { a: ca, col: GOLD_HI, w: 1.8, glow: 'rgba(244,210,140,0.9)' });
    if (head) for (let i = 0; i < 6; i++) dotLight(head[0] - i * 7, head[1] + i * 3, 1.6, ca * (1 - i * 0.12));
    const c2 = proj(ROUTE[ROUTE_IDX.c2], s); if (c2) text('CAMP 2  ·  ' + CONTENT.camp2Date, c2.x, c2.y - 30, { font: F.sans(13, 500), ls: 6, color: GOLD_HI, align: 'center', a: ca * io(seg(t, T.clear + 4.4, T.clear + 5.2)) });
    caption(t, T.clear + 0.3, T.c4 - 0.1, 'AFTER THE STORM', 'The weather broke. We moved up.');
  }
}

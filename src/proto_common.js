// ═══════════════════════════════════════════════════════════════════════════
//  PROTOTYPE COMMON — shared by every challenge prototype:
//  cloud wipes, illustrated mountains + snowfield, story panel, deep-dive page.
// ═══════════════════════════════════════════════════════════════════════════
let LIVE_HINT = false, PGL = null;
const pathOf = (pts, close) => { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); if (close) X.closePath(); };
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


// illustrated ridge line from explicit peaks; x0..x1 = world span
function makeRidge(seed, base, n, h0, h1, w0, w1, x0 = -200, x1 = 2120) { const r = rng(seed), peaks = [], span = x1 - x0 - 70;
  for (let i = 0; i < n; i++) peaks.push({ x: x0 + 50 + (i + 0.2 + r() * 0.6) * span / n, h: lerp(h0, h1, r()), wl: lerp(w0, w1, r()), wr: lerp(w0, w1, r()) });
  const pts = []; for (let x = x0; x <= x1; x += 6) { let m = 0;
    for (const k of peaks) { const d = x - k.x, w = d < 0 ? k.wl : k.wr, v = 1 - Math.abs(d) / w; if (v > 0) m = Math.max(m, k.h * Math.pow(v, 1.15)); }
    pts.push([x, base - m - 5 * Math.sin(x * 0.045 + seed) - 3 * Math.sin(x * 0.13 + seed * 2) - r() * 3]); }
  for (const k of peaks) { k.y = base - k.h; k.jag = Array.from({ length: 14 }, () => r()); }
  return { pts, peaks, base }; }
// wind-carved snow ripples across a world of the given width
function makeSnowfield(width, n) { const r2 = rng(5), out = []; for (let i = 0; i < n; i++) { const y = 660 + Math.pow(r2(), 1.4) * 420; out.push([r2() * width - 90, y, 40 + (y - 640) * 0.9 * (0.4 + r2()), r2()]); } return out; }
// sky, three parallax ridge layers and the snowfield. S: {ridges, sas}; pan: camera x in world px
function drawBackdrop(t, S, pan = 0) {
  const W = S.w || 1920;
  const sky = X.createLinearGradient(0, 0, 0, 680); sky.addColorStop(0, '#0e1932'); sky.addColorStop(0.42, '#34496e'); sky.addColorStop(0.8, '#9c9fb0'); sky.addColorStop(1, '#e6cdaa');
  X.fillStyle = sky; X.fillRect(0, 0, 1920, 1080);
  glow(1480, 470, 520, 'rgba(255,214,160,0.45)', 1); glow(1480, 470, 140, 'rgba(255,240,210,0.7)', 1);
  const cols = [['#8e9bb6', '#aab3c6', 'rgba(250,238,220,0.85)'], ['#5f6f90', '#7c89a5', 'rgba(244,236,226,0.8)'], ['#3d4b6b', '#55648a', 'rgba(232,236,244,0.75)']];
  S.ridges.forEach((rd, li) => { const dx = -t * (2 + li * 3) - pan * [0.12, 0.22, 0.36][li], [c0, c1, cap] = cols[li];
    X.save(); X.translate(dx, 0); const pts = rd.pts;
    const g = X.createLinearGradient(0, 300, 0, 700); g.addColorStop(0, c1); g.addColorStop(1, c0);
    X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.lineTo(pts[pts.length - 1][0], 1080); X.lineTo(pts[0][0], 1080); X.closePath(); X.fillStyle = g; X.fill();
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
  X.translate(-pan, 0);
  for (const [x, y, len, r] of S.sas) { if (x + len < pan - 50 || x > pan + 1970) continue; X.globalAlpha = 0.25 + r * 0.25; X.strokeStyle = r > 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(110,135,175,0.6)'; X.lineWidth = 0.8 + (y - 640) / 260;
    X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + len * 0.5, y - 4 - r * 6, x + len, y + 2); X.stroke(); }
  X.restore();
  // long warm light across the snow
  const sl = X.createLinearGradient(1900, 650, 500, 1080); sl.addColorStop(0, 'rgba(255,220,170,0.28)'); sl.addColorStop(1, 'rgba(255,220,170,0)'); X.fillStyle = sl; X.fillRect(0, 640, 1920, 440);
}

// ═══════════════════════════════════════════════════════════════════════════
//  STORY PANEL. SP: {kicker, name, when, cols: [[n, head, lines | null]], result: {big, sub}, team, quote, quoteBy}; bg(): draws the softened scene
// ═══════════════════════════════════════════════════════════════════════════
function storyPanelGeneric(t, a, T0, SP, bg) {
  if (a <= 0) return;
  // background: the team on the far side, softened
  X.save(); X.globalAlpha = a; X.filter = 'blur(7px)'; bg(); X.filter = 'none';
  X.fillStyle = 'rgba(5,8,18,0.68)'; X.fillRect(0, 0, 1920, 1080); X.restore();
  const r0 = T0 + 0.3;
  text(SP.kicker, 960, 128, { font: F.sans(13, 500), ls: 6, color: GOLD, align: 'center', a: a * io(seg(t, r0, r0 + 0.8)) });
  text(SP.name, 960, 196, { font: F.serif(58, 300), ls: 2, color: IVORY, align: 'center', a, rev: seg(t, r0 + 0.2, r0 + 1.6) });
  text(SP.when, 960, 238, { font: F.mono(14), ls: 2, color: MUTE, align: 'center', a: a * io(seg(t, r0 + 0.8, r0 + 1.6)) });
  rule(960, 272, 380 * eo(seg(t, r0 + 0.6, r0 + 1.8)), a);
  SP.cols.forEach(([n, h, body], i) => { const x = 170 + i * 420, t0 = r0 + 1.4 + i * 1.1, ca = a * io(seg(t, t0, t0 + 0.7));
    if (ca <= 0) return;
    text(n, x, 360, { font: F.mono(13, 400), color: GOLD, a: ca }); text(h, x + 40, 360, { font: F.sans(13, 500), ls: 4, color: GOLD_HI, a: ca });
    hair(x, 380, x + 340 * eo(seg(t, t0, t0 + 0.9)), 380, ca * 0.6, GOLD);
    if (i < 3) { const ax = x + 372; X.save(); X.globalAlpha = ca * 0.7; X.strokeStyle = GOLD; X.lineWidth = 1.2; X.beginPath(); X.moveTo(ax - 6, 352); X.lineTo(ax, 357); X.lineTo(ax - 6, 362); X.stroke(); X.restore(); }
    if (body) body.forEach((ln, j) => text(ln, x, 432 + j * 40, { font: F.serif(27, 400), color: IVORY, a: ca, rev: seg(t, t0 + 0.2 + j * 0.25, t0 + 1.2 + j * 0.25) }));
    else { text(SP.result.big, x, 470, { font: F.serif(64, 400), color: goldGrad(x, 420, x + 320, 480, (t - t0) * 0.5 % 2), a: ca, rev: seg(t, t0 + 0.2, t0 + 1.4) });
      text(SP.result.sub, x, 516, { font: F.mono(14), ls: 1, color: MUTE, a: ca }); }
  });
  // the task force and a quote
  const t1 = r0 + 6.0, pa = a * io(seg(t, t1, t1 + 0.8));
  if (pa > 0) { text('TASK FORCE', 170, 668, { font: F.sans(12, 500), ls: 5, color: GOLD, a: pa });
    SP.team.forEach((id, i) => { const m = TEAM.find(p => p.id === id) || TEAM[0], cx = 214 + i * 128, ba = a * io(seg(t, t1 + 0.15 * i, t1 + 0.15 * i + 0.6));
      bust(m.id, m.look, cx, 750, 46, ba); text(m.name, cx, 828, { font: F.mono(11), color: IVORY, align: 'center', a: ba, noUnder: true }); text(m.role, cx, 846, { font: F.mono(10), color: MUTE, align: 'center', a: ba * 0.8, noUnder: true }); });
    const qa = a * io(seg(t, t1 + 0.9, t1 + 1.8)), ql = wrap(SP.quote, F.ital(32), 660);
    hair(1010, 690, 1010, 690 + ql.length * 44 + 30, qa * 0.6, GOLD);
    ql.forEach((ln, j) => text(ln, 1040, 724 + j * 44, { font: F.ital(32), color: IVORY, a: qa, rev: seg(t, t1 + 0.9, t1 + 2.6) }));
    text(SP.quoteBy, 1040, 724 + ql.length * 44 + 14, { font: F.mono(13), ls: 2, color: GOLD_HI, a: qa }); }
  // deep-dive hint
  const ha = a * io(seg(t, t1 + 2.2, t1 + 3)) * (0.65 + 0.35 * Math.sin(t * 3));
  text(LIVE_HINT ? '↓   DEEP DIVE' : 'DEEP DIVE  ·  PRESS ↓ IN THE HTML', 960, 990, { font: F.sans(13, 500), ls: 6, color: GOLD_HI, align: 'center', a: ha });
}


// ═══════════════════════════════════════════════════════════════════════════
//  DEEP DIVE (DOM page over the film)
// ═══════════════════════════════════════════════════════════════════════════
const phHTML = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\[[^\]]*\]/g, m => `<span class="ph">${m}</span>`);
/** spec: {kicker, title, sub: [..], lead, timeline: [[when, what]], chartTitle, charts (html), legend (html), metrics: [[name, before, after]], team: [ids], quote, quoteBy, lessons: [..]} */
function buildDeepPage(D) {
  const el = document.getElementById('deep');
  el.innerHTML = `<div class="in">
    <div class="k">${phHTML(D.kicker)}</div><h1>${phHTML(D.title)}</h1><div class="sub">${D.sub.map(phHTML).join(' &nbsp;·&nbsp; ')}</div>
    <div class="lead">${phHTML(D.lead)}</div>
    <div class="grid">
      <section><h2>What happened</h2><ol class="tl">${D.timeline.map(([w, s]) => `<li><b>${phHTML(w)}</b><span>${phHTML(s)}</span></li>`).join('')}</ol></section>
      <section><h2>${phHTML(D.chartTitle)}</h2><div class="charts">${D.charts}</div><div class="legend">${D.legend || ''}</div></section>
      <section><h2>The numbers</h2><table><tr><th></th><th>Before</th><th>After</th></tr>${D.metrics.map(r => `<tr><td>${phHTML(r[0])}</td><td>${phHTML(r[1])}</td><td class="g">${phHTML(r[2])}</td></tr>`).join('')}</table></section>
      <section><h2>${phHTML(D.teamTitle || 'Task force')}</h2><div class="people" id="deep-people"></div></section>
      <section class="wide"><blockquote>${phHTML(D.quote)}<cite>${phHTML(D.quoteBy)}</cite></blockquote></section>
      <section class="wide"><h2>What we learned</h2><ul>${D.lessons.map(l => `<li>${phHTML(l)}</li>`).join('')}</ul></section>
    </div><div class="close">↑ or Esc &nbsp;·&nbsp; back to the film</div></div>`;
  const ppl = document.getElementById('deep-people');
  D.team.forEach(id => { const m = TEAM.find(p => p.id === id) || (id === 'leader' ? { id: 'leader', look: LEADER.look, name: '[Leader]', role: '[Role]' } : TEAM[0]), c = document.createElement('canvas'); c.width = c.height = 168;
    const keep = X; X = c.getContext('2d'); bust(m.id, m.look, 84, 84, 78, 1); X = keep;
    const d = document.createElement('div'); d.className = 'p'; d.appendChild(c); d.insertAdjacentHTML('beforeend', `<b>${phHTML(m.name)}</b><span>${phHTML(m.role)}</span>`); ppl.appendChild(d); });
}

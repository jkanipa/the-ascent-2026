// ═══════════════════════════════════════════════════════════════════════════
//  SCENES II — Camp 2 hazard field guide, Camp 3 regulations, manifest, summit
// ═══════════════════════════════════════════════════════════════════════════
const VB = { x: 150, y: 250, w: 760, h: 580 };   // vignette frame
function clipBox(fn) { X.save(); X.beginPath(); X.rect(VB.x, VB.y, VB.w, VB.h); X.clip(); fn(); X.restore(); }
// —— the six motion vignettes; u = local seconds 0..6, ok = 0..1 "overcome" phase ——
const VIG = {
  crevasse(u, ok, a) {
    const cx = VB.x + VB.w / 2, hz = VB.y + 170;
    X.save(); X.globalAlpha = a;
    const g = X.createLinearGradient(0, hz, 0, VB.y + VB.h); g.addColorStop(0, '#2a3346'); g.addColorStop(1, '#c9d6ea'); X.fillStyle = g; X.fillRect(VB.x, hz, VB.w, VB.h);
    X.strokeStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 14; i++) { const y = hz + Math.pow(i / 14, 2) * (VB.h - 170); X.beginPath(); X.moveTo(VB.x, y); X.lineTo(VB.x + VB.w, y); X.stroke(); }
    const open = eo(seg(u, 0.4, 2.2)) * 46;
    X.beginPath(); const r = rng(5); const pts = []; for (let i = 0; i <= 12; i++) { const y = lerp(hz, VB.y + VB.h, i / 12); pts.push([cx + (r() - 0.5) * 60 * (i / 12 + 0.2), y, (i / 12 + 0.15)]); }
    X.moveTo(pts[0][0], pts[0][1]); pts.forEach(p => X.lineTo(p[0] - open * p[2], p[1])); pts.slice().reverse().forEach(p => X.lineTo(p[0] + open * p[2], p[1])); X.closePath();
    const g2 = X.createLinearGradient(cx - 60, 0, cx + 60, 0); g2.addColorStop(0, '#071228'); g2.addColorStop(0.5, '#000'); g2.addColorStop(1, '#1d3d6e'); X.fillStyle = g2; X.fill();
    // ladder bridge
    const L = io(seg(u, 2.6, 3.6)), ly = lerp(hz, VB.y + VB.h, 0.55);
    if (L > 0) { X.strokeStyle = GOLD_HI; X.lineWidth = 2.5; X.shadowColor = GOLD; X.shadowBlur = 10; const w = 75 * L;
      X.beginPath(); X.moveTo(cx - w, ly - 8); X.lineTo(cx + w, ly - 8); X.moveTo(cx - w, ly + 8); X.lineTo(cx + w, ly + 8); for (let k = -4; k <= 4; k++) if (Math.abs(k * 17) < w) { X.moveTo(cx + k * 17, ly - 8); X.lineTo(cx + k * 17, ly + 8); } X.stroke(); }
    X.restore();
    if (ok > 0) dotLight(lerp(cx - 120, cx + 120, io(seg(u, 3.6, 5.4))), ly - 14, 3, a);
  },
  avalanche(u, ok, a) {
    X.save(); X.globalAlpha = a; const x0 = VB.x, y0 = VB.y + 60, x1 = VB.x + VB.w, y1 = VB.y + VB.h - 40;
    X.fillStyle = '#1a2233'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.lineTo(x0, y1); X.closePath(); X.fill();
    X.strokeStyle = 'rgba(230,238,255,0.5)'; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke();
    const along = (f) => [lerp(x0, x1, f), lerp(y0, y1, f)];
    // cascading snow
    X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 260; i++) { const r1 = hsh(i + 400), r2 = hsh(i * 3 + 9); const f = clamp((u - 0.3) * 0.32 - r1 * 0.35); if (f <= 0) continue;
      const ff = ok > 0 ? Math.min(f, 0.52 + r2 * 0.03) : f; const [x, y] = along(ff); X.globalAlpha = a * 0.5 * (1 - ff * 0.4); X.drawImage(tint('#dfe9ff'), x - 14 - r2 * 30, y - 30 - r2 * 70 * (1 - ff), 28 + r2 * 30, 28 + r2 * 30); }
    X.globalCompositeOperation = 'source-over';
    // dominoes = benches
    for (let k = 0; k < 9; k++) { const f = 0.25 + k * 0.075; const [x, y] = along(f); const hit = (u - 0.3) * 0.32 - 0.05 > f && !(ok > 0 && f > 0.55);
      const ang = hit ? -1.2 * io(clamp(((u - 0.3) * 0.32 - f) * 12)) : 0; X.save(); X.translate(x + 10, y - 2); X.rotate(Math.atan2(y1 - y0, x1 - x0) + ang);
      X.fillStyle = hit ? '#d0503a' : GOLD_HI; X.globalAlpha = a; X.fillRect(-3, -42, 7, 42); X.restore(); }
    if (ok > 0) { const [bx, by] = along(0.55); X.strokeStyle = GOLD_HI; X.lineWidth = 3; X.shadowColor = GOLD; X.shadowBlur = 14; X.globalAlpha = a * ok; X.beginPath(); X.moveTo(bx - 4, by - 70); X.lineTo(bx - 4, by + 6); X.stroke(); }
    X.restore();
  },
  thinair(u, ok, a) {
    const cx = VB.x + VB.w / 2, cy = VB.y + VB.h / 2, R = 190;
    const v = ok > 0 ? lerp(0.31, 1, eo(seg(u, 3.2, 4.6))) : lerp(1, 0.31, io(seg(u, 0.3, 2.8)));
    const breathe = 1 + 0.03 * Math.sin(u * 5.0);
    X.save(); X.globalAlpha = a;
    for (let i = 0; i < 60; i++) { const an = -Math.PI * 1.25 + i / 59 * Math.PI * 1.5; const on = i / 59 <= v;
      X.strokeStyle = on ? (v < 0.5 ? '#e0624a' : GOLD_HI) : 'rgba(239,232,218,0.15)'; X.lineWidth = 3;
      X.beginPath(); X.moveTo(cx + Math.cos(an) * R * breathe, cy + Math.sin(an) * R * breathe); X.lineTo(cx + Math.cos(an) * (R - 26) * breathe, cy + Math.sin(an) * (R - 26) * breathe); X.stroke(); }
    X.restore();
    text(Math.round(v * 100) + '', cx, cy + 34, { font: F.serif(120, 300), color: v < 0.5 ? '#f08a70' : IVORY, align: 'center', a });
    text('% O₂ · CAPACITY', cx, cy + 84, { font: F.mono(13), ls: 3, color: MUTE, align: 'center', a });
  },
  whiteout(u, ok, a) {
    const cols = 8, rows = 5, gx = VB.x + 80, gy = VB.y + 110, dx = (VB.w - 160) / (cols - 1), dy = (VB.h - 220) / (rows - 1);
    const fog = io(seg(u, 0.2, 2.0)), scanX = ok > 0 ? lerp(VB.x - 40, VB.x + VB.w + 40, io(seg(u, 3.0, 5.0))) : -1e9;
    X.save(); X.globalAlpha = a;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = gx + i * dx, y = gy + j * dy, seen = x < scanX;
      if (i < cols - 1) hair(x, y, x + dx, y + (hsh(i * 9 + j) > 0.5 ? dy * 0 : 0), a * (seen ? 0.7 : 0.25 * (1 - fog)), seen ? GOLD : IVORY);
      if (j < rows - 1 && hsh(i + j * 13) > 0.4) hair(x, y, x, y + dy, a * (seen ? 0.5 : 0.2 * (1 - fog)), seen ? GOLD : IVORY);
      dotLight(x, y, 3, a * (seen ? 1 : 0.6 * (1 - fog)), seen ? '255,226,170' : '220,230,245'); }
    X.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 40; k++) { const r1 = hsh(k + 77), r2 = hsh(k * 5 + 3); const x = VB.x + ((r1 * VB.w + u * 60 * (0.5 + r2)) % VB.w), y = VB.y + r2 * VB.h;
      X.globalAlpha = a * fog * 0.5 * (x < scanX ? 0.25 : 1); X.drawImage(tint('#c8d2e2'), x - 160, y - 110, 320, 220); }
    X.restore();
    if (ok > 0) hair(scanX, VB.y, scanX, VB.y + VB.h, a, GOLD_HI, 1.5);
  },
  icefall(u, ok, a) {
    const n = 7, m = 5, bw = VB.w / n, bh = (VB.h - 80) / m;
    X.save(); X.globalAlpha = a;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const r = hsh(i * 17 + j * 5 + 1), shake = ok > 0 ? 0 : Math.sin(u * 6 + r * 9) * 5 * seg(u, 0.4, 1.2);
      const drop = (r > 0.72 && ok === 0) ? io(seg(u, 1.2 + r, 2.2 + r)) * 60 : (r > 0.72 ? 60 : 0);
      const x = VB.x + i * bw + 4 + shake, y = VB.y + 40 + j * bh + 4 + drop;
      const g = X.createLinearGradient(x, y, x + bw, y + bh); g.addColorStop(0, '#dfe9f8'); g.addColorStop(1, '#6f86a8');
      X.globalAlpha = a * (r > 0.72 ? 0.35 : 0.9); X.fillStyle = g; X.fillRect(x, y, bw - 8, bh - 8); }
    X.restore();
    if (ok > 0) { const pts = []; for (let i = 0; i < n; i++) { let best = 0; for (let j = 0; j < m; j++) if (hsh(i * 17 + j * 5 + 1) <= 0.72) { best = j; break; } pts.push([VB.x + i * bw + bw / 2, VB.y + 40 + best * bh + bh / 2]); }
      const head = polyline(pts, io(seg(u, 3.0, 5.0)), { a, col: GOLD_HI, w: 3, glow: GOLD, glowB: 12 }); if (head) dotLight(head[0], head[1], 4, a); }
  },
  jet(u, ok, a) {
    X.save(); X.globalAlpha = a; X.strokeStyle = 'rgba(200,220,255,0.35)';
    for (let k = 0; k < 16; k++) { const y = VB.y + 40 + k * 16, off = (u * 600 * (1 + hsh(k) * 0.6)) % 300; X.setLineDash([60 + hsh(k + 3) * 90, 40]); X.lineDashOffset = -off; X.beginPath();
      for (let x = VB.x; x <= VB.x + VB.w; x += 20) X.lineTo(x, y + Math.sin(x * 0.01 + u * 2 + k) * 6); X.stroke(); }
    X.setLineDash([]); X.restore();
    const base = VB.y + VB.h - 40, dl = base - 150;
    for (let i = 0; i < 22; i++) { const x = VB.x + 30 + i * 32, r = hsh(i * 7 + 2);
      const over = ok > 0 ? 0 : (r > 0.6 ? 1 : 0) * seg(u, 0.5, 2.0);
      const hgt = ok > 0 ? lerp(150 + (r > 0.6 ? 70 : 0), 70 + r * 50, eo(seg(u, 3.0, 4.4))) : lerp(70 + r * 50, 150 + (r > 0.6 ? 70 : 0) + Math.sin(u * 8 + i) * 8, over);
      X.save(); X.globalAlpha = a; X.fillStyle = hgt > 150 ? '#e0624a' : GOLD; X.fillRect(x, base - hgt, 18, hgt); X.restore(); }
    hair(VB.x + 20, dl, VB.x + VB.w - 20, dl, a, '#f2ece0', 1); text('STEP DEADLINE', VB.x + VB.w - 24, dl - 10, { font: F.mono(12), ls: 2, color: MUTE, align: 'right', a });
  },
};
function sHazards(t, s) {
  if (t < T.hz - 0.5 || t > T.c5 + 0.3) return;
  CONTENT.hazards.forEach((h, i) => {
    const t0 = T.hz + i * T.hzEach, u = t - t0; const a = env(t, t0, t0 + T.hzEach, 0.5, 0.5); if (a <= 0) return;
    const ok = u >= 3.0 ? 1 : 0;
    X.save(); X.globalAlpha = a * 0.55; X.fillStyle = '#04060b'; X.fillRect(VB.x, VB.y, VB.w, VB.h); X.restore();
    scrim(a, 1380, 520, 640, 360, 0.7);
    clipBox(() => VIG[h.kind](u, ok, a));
    corners(VB.x - 14, VB.y - 14, VB.w + 28, VB.h + 28, a);
    text('HAZARD ' + String(i + 1).padStart(2, '0') + ' / 06', VB.x - 14, VB.y - 40, { font: F.mono(13), ls: 4, color: GOLD, a });
    const x = 1010;
    text(h.name, x, 330, { font: F.serif(96, 300), a, rev: seg(u, 0.1, 1.2), rise: 14, color: goldGrad(x, 260, x + 500, 330, seg(u, 0.8, 2.6)) });
    text(h.mountain, x, 384, { font: F.ital(32, 300), color: MUTE, a: a * io(seg(u, 0.5, 1.3)) });
    hair(x, 424, x + 700, 424, a * 0.35);
    text('IN PLANT MODELING', x, 476, { font: F.sans(12, 500), ls: 6, color: GOLD, a: a * io(seg(u, 0.9, 1.6)) });
    text(h.eng, x, 520, { font: F.serif(34, 400), color: IVORY, a, rev: seg(u, 1.0, 2.4), ul: 4 });
    text('HOW WE CROSSED IT', x, 604, { font: F.sans(12, 500), ls: 6, color: GOLD, a: a * io(seg(u, 2.8, 3.4)) });
    text(h.fix, x, 648, { font: F.serif(34, 400), color: IVORY, a: a * io(seg(u, 2.9, 3.4)), rev: seg(u, 3.0, 4.2), ul: 4 });
    const st = io(seg(u, 4.0, 4.5));
    if (st > 0) { X.save(); X.globalAlpha = a * st; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.strokeRect(x, 712, 190, 46); X.restore();
      text('✓  CROSSED', x + 95, 742, { font: F.sans(14, 500), ls: 6, color: GOLD_HI, align: 'center', a: a * st }); }
  });
  // summary
  const sa = env(t, T.hzSum, T.c5, 0.6, 0.6);
  if (sa > 0) { scrim(sa, 960, 520, 900, 260, 0.75);
    text('Six hazards. All crossed.', 960, 470, { font: F.serif(82, 300), align: 'center', a: sa, rev: seg(t, T.hzSum, T.hzSum + 1.4), color: goldGrad(600, 400, 1320, 480, seg(t, T.hzSum + 1, T.hzSum + 3)) });
    CONTENT.hazards.forEach((h, i) => { const x = 960 + (i - 2.5) * 220, ha = sa * io(seg(t, T.hzSum + 0.8 + i * 0.15, T.hzSum + 1.4 + i * 0.15));
      diamond(x, 560, 5, ha); text(h.name.toUpperCase(), x, 600, { font: F.sans(13, 500), ls: 5, color: IVORY, align: 'center', a: ha }); });
  }
}
function sRegs(t, s) {
  if (t < T.regs - 0.5 || t > T.c6 + 0.3) return;
  const a = env(t, T.regs, T.ready + 0.3, 0.8, 0.8);
  if (a > 0) {
    // translucent panel, left
    X.save(); X.globalAlpha = a * 0.6; const g = X.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, 'rgba(3,5,10,0.9)'); g.addColorStop(1, 'rgba(3,5,10,0)'); X.fillStyle = g; X.fillRect(0, 0, 1000, 1080); X.restore();
    text('THE ICE WALL', 120, 250, { font: F.sans(13, 500), ls: 9, color: GOLD, a });
    text('Proving the platform', 120, 318, { font: F.serif(64, 300), color: IVORY, a, rev: seg(t, T.regs, T.regs + 1.5) });
    const scanY = lerp(360, 900, io(seg(t, T.regs + 1.8, T.regs + 8.5)));
    CONTENT.regs.forEach((r, i) => {
      const y = 420 + i * 92, ra = a * io(seg(t, T.regs + 0.8 + i * 0.25, T.regs + 1.6 + i * 0.25)), done = scanY > y + 10;
      hair(120, y + 32, 820, y + 32, ra * 0.25);
      text(String(i + 1).padStart(2, '0'), 120, y, { font: F.mono(14), color: GOLD, a: ra });
      text(r, 180, y, { font: F.serif(32, 400), color: IVORY, a: ra });
      const ca = ra * io(seg(scanY, y + 10, y + 40));
      text(done ? 'COMPLIANT' : 'PENDING', 820, y, { font: F.sans(12, 500), ls: 5, color: done ? GOLD_HI : 'rgba(239,232,218,0.35)', align: 'right', a: done ? ca : ra * 0.8 });
    });
    if (t < T.regs + 8.8) { X.save(); X.globalAlpha = a; const g2 = X.createLinearGradient(0, scanY - 60, 0, scanY); g2.addColorStop(0, 'rgba(244,226,176,0)'); g2.addColorStop(1, 'rgba(244,226,176,0.12)'); X.fillStyle = g2; X.fillRect(110, scanY - 60, 720, 60); X.fillStyle = GOLD_HI; X.fillRect(110, scanY, 720, 1); X.restore(); }
    // capability ring + seal, right
    const cx = 1450, cy = 540, R = 200, p = io(seg(t, T.regs + 3, T.regs + 10));
    X.save(); X.globalAlpha = a * 0.25; X.strokeStyle = IVORY; X.lineWidth = 1; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.stroke();
    X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 3; X.shadowColor = GOLD; X.shadowBlur = 12; X.beginPath(); X.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2 * 0.94); X.stroke(); X.restore();
    for (let k = 0; k < 120; k++) { const an = k / 120 * Math.PI * 2; hair(cx + Math.cos(an) * (R + 14), cy + Math.sin(an) * (R + 14), cx + Math.cos(an) * (R + (k % 10 ? 20 : 30)), cy + Math.sin(an) * (R + (k % 10 ? 20 : 30)), a * 0.35); }
    const sealA = io(seg(t, T.regs + 11, T.regs + 11.5));
    text(CONTENT.capability, cx, cy + 30, { font: F.serif(110, 300), color: IVORY, align: 'center', a: a * (1 - sealA) * io(seg(t, T.regs + 3, T.regs + 4)), ph: PH, noUnder: true });
    text(CONTENT.capabilityLabel.toUpperCase(), cx, cy + R + 76, { font: F.sans(12, 500), ls: 4, color: MUTE, align: 'center', a: a * io(seg(t, T.regs + 3.5, T.regs + 4.5)) });
    if (sealA > 0) {
      const sc = 1 + 0.25 * (1 - eo(seg(t, T.regs + 11, T.regs + 11.6)));
      X.save(); X.translate(cx, cy); X.scale(sc, sc); X.globalAlpha = a * sealA;
      const g3 = X.createRadialGradient(0, -40, 10, 0, 0, 150); g3.addColorStop(0, '#f8e7b8'); g3.addColorStop(0.6, '#c99a4a'); g3.addColorStop(1, '#7a5520'); X.fillStyle = g3;
      X.beginPath(); for (let k = 0; k < 72; k++) { const an = k / 72 * Math.PI * 2, rr = k % 2 ? 150 : 158; X.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } X.closePath(); X.fill();
      X.strokeStyle = 'rgba(60,40,10,0.6)'; X.lineWidth = 1.5; X.beginPath(); X.arc(0, 0, 128, 0, 7); X.stroke(); X.beginPath(); X.arc(0, 0, 92, 0, 7); X.stroke();
      X.font = F.sans(13, 500); X.letterSpacing = '4px'; X.fillStyle = 'rgba(50,32,8,0.9)'; X.textAlign = 'center';
      const ring = 'PLATFORM CAPABILITY · VERIFIED · 2026 · ';
      for (let k = 0; k < ring.length; k++) { X.save(); X.rotate(k / ring.length * Math.PI * 2); X.fillText(ring[k], 0, -104); X.restore(); }
      X.restore();
      text(CONTENT.seal, cx, cy + 12 * sc, { font: F.ital(30, 500), color: '#3a2508', align: 'center', a: a * sealA, ph: '#2a4a6a', noUnder: true });
      if (t - (T.regs + 11) < 1.2) glow(cx, cy, 420, 'rgba(255,220,150,0.4)', a * (1 - seg(t, T.regs + 11, T.regs + 12.2)));
    }
  }
  caption(t, T.ready, T.c6 - 0.1, 'CAMP 3', 'Our platforms are ready for the summit.', { x: 960, y: 980, align: 'center' });
}
const ICONS = {
  kaizen(x, y, a) { X.save(); X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.arc(x, y, 22, 0.3, Math.PI * 1.7); X.stroke(); X.beginPath(); X.moveTo(x + 22 * Math.cos(0.3) - 8, y + 22 * Math.sin(0.3) - 6); X.lineTo(x + 22 * Math.cos(0.3), y + 22 * Math.sin(0.3)); X.lineTo(x + 22 * Math.cos(0.3) + 6, y + 22 * Math.sin(0.3) - 8); X.stroke(); X.restore(); },
  patent(x, y, a) { X.save(); X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.strokeRect(x - 16, y - 22, 32, 40); hair(x - 9, y - 10, x + 9, y - 10, a); hair(x - 9, y - 2, x + 9, y - 2, a); X.beginPath(); X.arc(x + 12, y + 16, 8, 0, 7); X.stroke(); X.restore(); },
  connect(x, y, a) { const P = [[x - 20, y + 12], [x, y - 18], [x + 20, y + 12]]; X.save(); X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.moveTo(...P[0]); X.lineTo(...P[1]); X.lineTo(...P[2]); X.closePath(); X.stroke(); X.restore(); P.forEach(p => dotLight(p[0], p[1], 3, a)); },
  flag(x, y, a) { X.save(); X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.moveTo(x - 12, y + 22); X.lineTo(x - 12, y - 22); X.lineTo(x + 18, y - 14); X.lineTo(x - 12, y - 6); X.stroke(); X.restore(); },
  flame(x, y, a) { X.save(); X.globalAlpha = a; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.moveTo(x, y + 22); X.bezierCurveTo(x - 22, y + 10, x - 10, y - 8, x, y - 24); X.bezierCurveTo(x + 10, y - 8, x + 22, y + 10, x, y + 22); X.stroke(); X.restore(); },
};
function sCarried(t, s) {
  if (t < T.carry - 0.5 || t > T.c7 + 0.3) return;
  const a = env(t, T.carry, T.c7, 0.6, 0.8);
  scrim(a, 960, 540, 1100, 420, 0.6);
  text('THE MANIFEST', 960, 250, { font: F.sans(13, 500), ls: 10, color: GOLD, align: 'center', a });
  rule(960, 280, 220 * eo(seg(t, T.carry, T.carry + 1.2)), a);
  CONTENT.carried.forEach((c, i) => {
    const x = 960 + (i - 2) * 340, t0 = T.carry + 1.0 + i * 1.3, ia = a * io(seg(t, t0, t0 + 1.0));
    ICONS[c.icon](x, 400, ia);
    const ph = /\[/.test(c.n);
    text(c.n, x, 560, { font: F.serif(ph ? 104 : 128, 300), align: 'center', a: ia, rev: seg(t, t0, t0 + 1.2), rise: 18, color: ph ? PH : goldGrad(x - 80, 470, x + 80, 560, seg(t, t0 + 0.5, t0 + 2.5)), noUnder: true });
    hair(x - 40, 606, x + 40, 606, ia * 0.6);
    text(c.label.toUpperCase(), x, 648, { font: F.sans(14, 500), ls: 5, color: IVORY, align: 'center', a: ia });
    if (i < 4) hair(x + 170, 380, x + 170, 660, ia * 0.25);
  });
  caption(t, T.carry + 8.5, T.c7 - 0.2, 'WHAT WE CARRIED', 'Everything we carried, we carried together.', { x: 960, y: 880, align: 'center' });
}
function sSummit(t, s) {
  if (t < T.summit - 0.5) return;
  const top = ROUTE_IDX.top, from = ROUTE_IDX.sc;
  const pts = projPts(ROUTE.slice(from, top + 1), s);
  const p = io(seg(t, T.summit + 0.5, T.summit + 7.0)), a = env(t, T.summit, T.roster + 0.5, 0.8, 1.2);
  if (pts.length > 1 && a > 0) {
    polyline(pts, p, { a: a * 0.5, col: GOLD_HI, w: 1.2, dash: [1, 4] });
    for (let i = 0; i < CONTENT.teamSize; i++) { const pp = clamp(p - i * 0.012); const n = pts.length - 1, k = Math.min(n - 1, Math.floor(pp * n)), f = pp * n - k;
      if (pp > 0) dotLight(lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f), 1.6, a); }
    const q = proj(ground(...CAMPS.top, 0.02), s);
    if (q) { const fl = io(seg(t, T.summit + 7.2, T.summit + 8.0));
      if (fl > 0) { X.save(); X.globalAlpha = a * fl; X.strokeStyle = GOLD_HI; X.lineWidth = 1.5; X.beginPath(); X.moveTo(q.x, q.y); X.lineTo(q.x, q.y - 46 * fl); X.stroke();
        X.fillStyle = GOLD_HI; X.beginPath(); X.moveTo(q.x, q.y - 46 * fl); X.lineTo(q.x + 26 + Math.sin(t * 6) * 2, q.y - 40 * fl); X.lineTo(q.x, q.y - 32 * fl); X.closePath(); X.fill(); X.restore();
        const ru = seg(t, T.summit + 7.2, T.summit + 10); X.save(); X.globalAlpha = a * (1 - ru); X.strokeStyle = GOLD_HI; X.beginPath(); X.ellipse(q.x, q.y, 20 + 400 * eo(ru), 6 + 110 * eo(ru), 0, 0, 7); X.stroke(); X.restore();
        glow(q.x, q.y, 260, 'rgba(255,220,160,0.35)', a * fl); }
      text('SUMMIT  ·  8,849 M', q.x, q.y + 46, { font: F.mono(13), ls: 4, color: GOLD_HI, align: 'center', a: a * io(seg(t, T.summit + 7.6, T.summit + 8.6)) * (1 - io(seg(t, T.summit + 11, T.summit + 12))) });
    }
  }
  const la = env(t, T.summit + 9.5, T.roster + 0.2, 1.0, 0.8);
  if (la > 0) { scrim(la, 960, 900, 700, 120, 0.55); }
  if (la > 0) text(CONTENT.summitLine, 960, 900, { font: F.ital(62, 300), align: 'center', a: la, rev: seg(t, T.summit + 9.5, T.summit + 11.5), color: goldGrad(600, 840, 1320, 900, seg(t, T.summit + 11, T.summit + 14)) });
  const ea = 0;
  if (ea > 0) { scrim(ea, 960, 520, 820, 220, 0.8); text(CONTENT.thanks, 960, 470, { font: F.serif(64, 300), color: IVORY, align: 'center', a: ea, rev: seg(t, T.end - 3.5, T.end - 1.8) });
    rule(960, 520, 260, ea); text(CONTENT.next, 960, 580, { font: F.sans(15, 400), ls: 7, color: GOLD_HI, align: 'center', a: ea * io(seg(t, T.end - 2.0, T.end - 1.0)) }); }
  // the hairline closes to a point
  // (closing hairline lives in sFinale)
}

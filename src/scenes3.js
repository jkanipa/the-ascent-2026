// ═══════════════════════════════════════════════════════════════════════════
//  SCENES III — the pipelines (fixed ropes), the roster, the finale
// ═══════════════════════════════════════════════════════════════════════════
const ROPE_COL = [['244,226,176', '#f4e2b0'], ['236,186,160', '#ecbaa0'], ['214,228,240', '#d6e4f0'], ['240,190,110', '#f0be6e']];
// a thick, layered, glowing rope with flowing strands
function ropeStroke(pts, p, k, a, t, w = 1) {
  if (p <= 0 || pts.length < 2) return null;
  const [rgb, hex] = ROPE_COL[k];
  const path = () => { const n = pts.length - 1, end = p * n, j = Math.floor(end), f = end - j; X.beginPath(); X.moveTo(...pts[0]);
    for (let i = 1; i <= Math.min(j, n); i++) X.lineTo(...pts[i]); let h = pts[Math.min(j, n)];
    if (j < n) { h = [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; X.lineTo(...h); } return h; };
  X.save(); X.lineCap = X.lineJoin = 'round';
  X.globalCompositeOperation = 'lighter';
  X.globalAlpha = a * 0.08; X.strokeStyle = `rgb(${rgb})`; X.lineWidth = 34 * w; path(); X.stroke();
  X.globalAlpha = a * 0.16; X.lineWidth = 16 * w; path(); X.stroke();
  X.globalCompositeOperation = 'source-over';
  X.globalAlpha = a * 0.9; X.strokeStyle = 'rgba(10,8,6,0.85)'; X.lineWidth = 8.5 * w; path(); X.stroke();     // dark rope body
  X.globalAlpha = a; X.strokeStyle = hex; X.lineWidth = 6 * w; path(); X.stroke();
  // twisted strands: two counter-moving dash patterns
  X.strokeStyle = 'rgba(255,250,235,0.95)'; X.lineWidth = 1.6 * w; X.setLineDash([3, 9]); X.lineDashOffset = -t * 70; path(); X.stroke();
  X.strokeStyle = `rgba(${rgb},0.9)`; X.globalAlpha = a * 0.7; X.setLineDash([2, 13]); X.lineDashOffset = t * 40 + 5; X.lineWidth = 2.4 * w; path(); X.stroke();
  X.setLineDash([]);
  const head = path(); X.restore(); return head;
}
function along(pts, u) { const n = pts.length - 1, e = clamp(u) * n, j = Math.min(n - 1, Math.floor(e)), f = e - j; return [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f), Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0])]; }
function sPipelines(t, s) {
  if (t < T.pipes - 0.5 || t > T.c3 + 0.5) return;
  const a = env(t, T.pipes, T.c3, 0.6, 0.8);
  const bc = proj(ground(...CAMPS.bc, 0.02), s), c1 = proj(ground(...CAMPS.c1, 0.02), s);
  const P = ROPES.map(r => projPts(r, s));
  // left-side vignette so the ropes glow against a darker glacier
  X.save(); X.globalAlpha = a * 0.45; const vg = X.createLinearGradient(0, 0, 1920, 0); vg.addColorStop(0, 'rgba(3,5,10,0.6)'); vg.addColorStop(0.6, 'rgba(3,5,10,0.1)'); vg.addColorStop(1, 'rgba(3,5,10,0.85)'); X.fillStyle = vg; X.fillRect(0, 0, 1920, 1080); X.restore();
  const SPAN = 4.2, t0s = [0, 1, 2, 3].map(i => T.pipes + 0.4 + i * SPAN);
  P.forEach((pts, i) => {
    const t0 = t0s[i], p = io(seg(t, t0, t0 + 3.2)), active = env(t, t0, t0 + SPAN, 0.3, 0.3) * (t < T.c1reach ? 1 : 0);
    const dim = t > t0 + SPAN && t < T.c1reach ? 0.75 : 1;
    const head = ropeStroke(pts, p, i, a * dim, t, 1 + 0.25 * active);
    if (head && p < 1) { glow(head[0], head[1], 70, `rgba(${ROPE_COL[i][0]},0.7)`, a); dotLight(head[0], head[1], 4, a); }
    // stage gates along the rope
    CONTENT.pipelines[i].stages.forEach((st, g) => {
      const u = 0.2 + g * 0.2; if (p < u) return;
      const [x, y, ang] = along(pts, u), lit = io(seg(t, t0 + 3.2 * u, t0 + 3.2 * u + 0.4));
      X.save(); X.translate(x, y); X.rotate(ang + Math.PI / 4); X.globalAlpha = a * lit; X.fillStyle = '#0a0c12'; X.fillRect(-8, -8, 16, 16);
      X.strokeStyle = ROPE_COL[i][1]; X.lineWidth = 2; X.strokeRect(-8, -8, 16, 16); X.restore();
      const la = a * lit * Math.max(active, (t > T.c1reach - 0.1 ? 0 : 0));
      if (la > 0.01) { const side = i < 2 ? -1 : 1, nx = -Math.sin(ang) * side, ny = Math.cos(ang) * side;
        hair(x + nx * 12, y + ny * 12, x + nx * 46, y + ny * 46, la, ROPE_COL[i][1]);
        text(String(g + 1).padStart(2, '0') + '  ' + st.toUpperCase(), x + nx * 54, y + ny * 54 + 5, { font: F.sans(14, 500), ls: 4, color: ROPE_COL[i][1], align: nx < 0 ? 'right' : 'left', a: la }); }
    });
    // data packets travelling the finished rope
    if (p >= 1) for (let k = 0; k < 5; k++) { const u = ((t - t0 - 3.2) * 0.16 + k / 5 + i * 0.07) % 1; const [x, y] = along(pts, u);
      const pa = a * Math.sin(Math.PI * u); glow(x, y, 26, `rgba(${ROPE_COL[i][0]},0.8)`, pa); X.save(); X.globalAlpha = pa; X.fillStyle = '#fffaf0'; X.beginPath(); X.arc(x, y, 3.2, 0, 7); X.fill(); X.restore(); }
    // number tag at the top end of each rope
    const tip = along(pts, 0.5);
    text(String(i + 1).padStart(2, '0'), tip[0] + (i < 2 ? -22 : 22), tip[1] + 8, { font: F.serif(30, 500), color: ROPE_COL[i][1], align: i < 2 ? 'right' : 'left', a: a * io(seg(t, t0 + 2.6, t0 + 3.4)) });
  });
  // anchors
  if (bc) { dotLight(bc.x, bc.y, 6, a); glow(bc.x, bc.y, 140, 'rgba(255,214,150,0.35)', a);
    text('BASE CAMP', bc.x, bc.y + 46, { font: F.sans(14, 500), ls: 6, color: GOLD_HI, align: 'center', a }); text('5,364 M', bc.x, bc.y + 70, { font: F.mono(12), ls: 3, color: GOLD, align: 'center', a: a * 0.8 }); }
  if (c1) { const ca = a * io(seg(t, t0s[0] + 3.0, t0s[0] + 3.8)); dotLight(c1.x, c1.y, 5, ca); }
  // team cards, right column
  CONTENT.pipelines.forEach((pl, i) => {
    const t0 = t0s[i], ca = a * io(seg(t, t0, t0 + 0.9)), active = env(t, t0, t0 + SPAN, 0.3, 0.3) * (t < T.c1reach ? 1 : 0);
    const x = 1300, y = 168 + i * 196, W = 560, H = 172;
    X.save(); X.globalAlpha = ca * (0.55 + 0.35 * active); X.fillStyle = 'rgba(5,7,12,0.92)'; X.fillRect(x, y, W, H);
    X.globalAlpha = ca * (0.25 + 0.75 * active); X.strokeStyle = ROPE_COL[i][1]; X.lineWidth = 1; X.strokeRect(x + 0.5, y + 0.5, W - 1, H - 1);
    X.fillStyle = ROPE_COL[i][1]; X.globalAlpha = ca; X.fillRect(x, y, 4, H); X.restore();
    text(String(i + 1).padStart(2, '0') + '  ·  PIPELINE', x + 30, y + 34, { font: F.sans(12, 500), ls: 5, color: ROPE_COL[i][1], a: ca });
    text(pl.name, x + 30, y + 80, { font: F.serif(46, 400), color: IVORY, a: ca, rev: seg(t, t0, t0 + 1.4) });
    text(pl.stat, x + 30, y + 114, { font: F.mono(14), color: MUTE, a: ca * io(seg(t, t0 + 0.8, t0 + 1.8)) });
    const members = TEAM.filter(m => m.pipe === i);
    members.forEach((m, k) => bust(m.id, m.look, x + 50 + k * 48, y + 142, 21, ca * io(seg(t, t0 + 1.0 + k * 0.12, t0 + 1.6 + k * 0.12)), ROPE_COL[i][1]));
    text(members.length + ' CLIMBERS', x + W - 26, y + 152, { font: F.mono(12), ls: 2, color: MUTE, align: 'right', a: ca * io(seg(t, t0 + 1.4, t0 + 2.0)) });
  });
  caption(t, T.pipes + 0.2, T.c1reach - 0.2, 'FOUR TEAMS · FOUR FIXED ROPES', 'Each team built its own pipeline.', { y: 1000 });
  // converge at camp 1
  const ra = env(t, T.c1reach, T.c3, 0.4, 0.8);
  if (c1 && ra > 0) {
    const u = seg(t, T.c1reach, T.c1reach + 2.2);
    X.save(); X.globalAlpha = ra * (1 - u); X.strokeStyle = GOLD_HI; X.lineWidth = 2; X.beginPath(); X.arc(c1.x, c1.y, 10 + 220 * eo(u), 0, 7); X.stroke(); X.restore();
    dotLight(c1.x, c1.y, 6, ra); glow(c1.x, c1.y, 240, 'rgba(255,220,150,0.45)', ra);
    text('CAMP 1 REACHED  ·  ' + CONTENT.camp1Date, c1.x, c1.y - 50, { font: F.sans(16, 500), ls: 6, color: GOLD_HI, align: 'center', a: ra, rev: seg(t, T.c1reach, T.c1reach + 1.4), ph: PH });
    caption(t, T.c1reach + 0.4, T.c3 - 0.1, 'CAMP 1', 'Four pipelines. One route.', { y: 1000 });
  }
}
function sRoster(t) {
  if (t < T.roster - 0.5 || t > T.end + 1) return;
  const a = env(t, T.roster, T.end + 0.6, 0.8, 0.9);
  scrim(a, 960, 600, 1300, 560, 0.75);
  text('THE EXPEDITION  ·  2026', 960, 104, { font: F.sans(13, 500), ls: 10, color: GOLD, align: 'center', a: a * io(seg(t, T.roster, T.roster + 0.8)) });
  text(CONTENT.thanks, 960, 168, { font: F.serif(56, 300), align: 'center', a, rev: seg(t, T.roster + 0.2, T.roster + 1.6), color: goldGrad(640, 110, 1280, 170, seg(t, T.roster + 1.4, T.roster + 3.4)) });
  // back row: climbers 10–18 · front row: 1–9 with the leader in the middle
  const back = TEAM.slice(9).map((m, k) => ({ m, x: 960 + (k - 4) * 196, y: 560, size: 196, k: k + 10 }));
  const frontIds = [...TEAM.slice(0, 4), LEADER, ...TEAM.slice(4, 9)];
  const front = frontIds.map((m, k) => ({ m, x: 960 + (k - 4.5) * 178, y: 900, size: m === LEADER ? 250 : 228, k }));
  const poses = ['cheer', 'wave', 'stand'];
  const draw = (row, isBack) => {
    row.forEach((f, j) => {
      const t0 = T.roster + 1.4 + (isBack ? 0.9 : 0) + j * 0.14, ia = a * io(seg(t, t0, t0 + 0.6)), rise = (1 - eo(seg(t, t0, t0 + 0.8))) * 26;
      const pose = f.m === LEADER ? 'flag' : (t > t0 + 1.5 ? poses[(f.k + j) % 3] : 'stand');
      climber(f.m.id, f.m.look, f.x, f.y + rise, f.size, { a: ia, t, ph: f.k, pose, light: '255,214,160', ldir: 1, lamt: 0.42, dim: isBack ? 0.18 : 0.04 });
      const nm = f.m === LEADER ? CONTENT.leader.name : f.m.name, rl = f.m === LEADER ? 'Expedition Lead' : f.m.role;
      text(nm, f.x, f.y + 30, { font: F.serif(f.m === LEADER ? 22 : 21, 400), align: 'center', a: ia, noUnder: true, ph: PH });
      text(rl.toUpperCase(), f.x, f.y + 52, { font: F.sans(10, 500), ls: 2.5, color: GOLD, align: 'center', a: ia * 0.85, ph: PH });
    });
    // one rope through the row, at harness height
    const rp = io(seg(t, T.roster + (isBack ? 3.4 : 2.6), T.roster + (isBack ? 5.4 : 4.6)));
    if (rp > 0) { const y = row[0].y - row[0].size * 0.43, x0 = row[0].x - 80, x1 = row[row.length - 1].x + 80;
      const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([lerp(x0, x1, u), y + Math.sin(u * Math.PI * row.length) * 7]); }
      polyline(pts, rp, { a: a * 0.85, col: GOLD_HI, w: 2, glow: 'rgba(244,210,140,0.7)', glowB: 8 }); }
  };
  draw(back, true); draw(front, false);
}
function sFinale(t) {
  if (t < T.end - 0.2) return;
  const a = env(t, T.end + 0.4, T.dur + 1, 1.0, 1.0) * (1 - io(seg(t, T.dur - 2.2, T.dur - 0.4)));
  scrim(a, 960, 540, 1100, 420, 0.8);
  X.save(); X.font = F.serif(118, 300); X.letterSpacing = '34px'; const w = X.measureText(CONTENT.title).width; X.restore();
  text(CONTENT.year, 960, 380, { font: F.sans(15, 400), ls: 14, color: GOLD_HI, align: 'center', a: a * io(seg(t, T.end + 0.4, T.end + 1.2)) });
  text(CONTENT.title, 960 + 17, 500, { font: F.serif(118, 300), ls: 34, align: 'center', a, rev: seg(t, T.end + 0.4, T.end + 2.2), rise: 16, color: goldGrad(960 - w / 2, 420, 960 + w / 2, 510, seg(t, T.end + 1.6, T.end + 4.2)) });
  rule(960, 540, 320 * eo(seg(t, T.end + 1.0, T.end + 2.2)), a);
  text(CONTENT.team, 960, 590, { font: F.sans(15, 400), ls: 6, color: MUTE, align: 'center', a: a * io(seg(t, T.end + 1.6, T.end + 2.4)) });
  text(CONTENT.next, 960, 690, { font: F.ital(36, 300), color: IVORY, align: 'center', a: a * io(seg(t, T.end + 2.4, T.end + 3.4)), ph: PH });
  // the hairline closes to a point
  const cl = seg(t, T.dur - 2.0, T.dur); if (cl > 0) { rule(960, 540, 320 * (1 - io(cl)), Math.sin(Math.PI * Math.min(1, cl * 1.2))); if (cl > 0.7) glow(960, 540, 40 * (1 - cl) / 0.3, 'rgba(255,230,180,0.9)', 1); }
}

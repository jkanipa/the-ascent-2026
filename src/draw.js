// ═══════════════════════════════════════════════════════════════════════════
//  DRAWING HELPERS (overlay canvas, 1920×1080 logical)
// ═══════════════════════════════════════════════════════════════════════════
const GOLD = '#d9b46a', GOLD_HI = '#f4e2b0', GOLD_LO = '#8f6c2e', IVORY = '#efe8da', MUTE = 'rgba(232,226,214,0.66)', PH = '#a9d2f2', EMBER = '#ff7a3c';
let X = null;   // 2D context
const F = {
  serif: (s, w = 300) => `${w} ${s}px 'Cormorant Garamond'`,
  ital: (s, w = 300) => `italic ${w} ${s}px 'Cormorant Garamond'`,
  sans: (s, w = 400) => `${w} ${s}px 'Jost'`,
  mono: (s, w = 300) => `${w} ${s}px 'JetBrains Mono'`,
};
function goldGrad(x0, y0, x1, y1, sheen = -1) {
  const g = X.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#b88f45'); g.addColorStop(0.45, GOLD_HI); g.addColorStop(0.55, '#e7c983'); g.addColorStop(1, '#9d7535');
  if (sheen >= 0 && sheen <= 1) { const a = clamp(sheen - 0.06), b = clamp(sheen + 0.06);
    const g2 = X.createLinearGradient(x0, y0, x1, y1); g2.addColorStop(0, '#b88f45'); g2.addColorStop(a, '#d9b46a'); g2.addColorStop(sheen, '#fffaf0'); g2.addColorStop(b, '#d9b46a'); g2.addColorStop(1, '#9d7535'); return g2; }
  return g;
}
// split "[...]" placeholders out of a string
function parts(str) { const out = []; const re = /\[[^\]]*\]/g; let i = 0, m; while ((m = re.exec(str))) { if (m.index > i) out.push([str.slice(i, m.index), 0]); out.push([m[0], 1]); i = m.index + m[0].length; } if (i < str.length) out.push([str.slice(i), 0]); return out; }
/**
 * Text with staggered per-letter reveal. o: {font, color, align, ls (letter-spacing px), a (alpha), rev (0..1 reveal), rise, ph (placeholder colour), glow}
 */
function text(str, x, y, o = {}) {
  const a = o.a ?? 1; if (a <= 0.001) return 0;
  X.save(); X.font = o.font || F.sans(16); X.letterSpacing = (o.ls || 0) + 'px'; X.textBaseline = o.base || 'alphabetic';
  const W = X.measureText(str).width - (o.ls || 0);
  let x0 = o.align === 'center' ? x - W / 2 : o.align === 'right' ? x - W : x;
  const rev = o.rev ?? 1, n = str.length, rise = o.rise ?? 10;
  if (o.glow) { X.shadowColor = o.glow; X.shadowBlur = o.glowB || 18; }
  let cx = x0, idx = 0;
  for (const [s, ph] of parts(str)) {
    const col = ph ? (o.ph || PH) : (o.color || IVORY);
    if (rev >= 1) { X.globalAlpha = a; X.fillStyle = col; X.fillText(s, cx, y);
      if (ph && !o.noUnder) { const w = X.measureText(s).width - (o.ls || 0); X.globalAlpha = a * 0.45; X.fillRect(cx, y + 5 + (o.ul || 0), w, 1); } }
    else for (let k = 0; k < s.length; k++) {
      const u = clamp(rev * (n + 8) / 8 - (idx + k) / 8);
      const pre = X.measureText(s.slice(0, k)).width;
      X.globalAlpha = a * io(u); X.fillStyle = col; X.fillText(s[k], cx + pre, y + (1 - eo(u)) * rise);
    }
    cx += X.measureText(s).width; idx += s.length;
  }
  X.restore(); return W;
}
function measure(str, font, ls = 0) { X.save(); X.font = font; X.letterSpacing = ls + 'px'; const w = X.measureText(str).width - ls; X.restore(); return w; }
function hair(x0, y0, x1, y1, a = 1, col = GOLD, w = 1) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = col; X.lineWidth = w; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.restore(); }
// a hairline that fades at both ends
function rule(cx, y, half, a = 1) { if (a <= 0 || half <= 0) return; X.save(); const g = X.createLinearGradient(cx - half, 0, cx + half, 0);
  g.addColorStop(0, 'rgba(217,180,106,0)'); g.addColorStop(0.5, 'rgba(244,226,176,1)'); g.addColorStop(1, 'rgba(217,180,106,0)');
  X.globalAlpha = a; X.fillStyle = g; X.fillRect(cx - half, y - 0.5, half * 2, 1); X.restore(); }
function glow(x, y, r, col, a = 1) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = a;
  const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); }
function dotLight(x, y, r, a = 1, col = '255,226,170') { glow(x, y, r * 6, `rgba(${col},0.35)`, a); X.save(); X.globalAlpha = a; X.fillStyle = `rgb(${col})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore(); }
// dark scrim behind text (radial or band)
function scrim(a, cx = 960, cy = 540, rx = 900, ry = 420, k = 0.6) { if (a <= 0) return; X.save(); X.globalAlpha = a * k; X.translate(cx, cy); X.scale(1, ry / rx);
  const g = X.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(3,4,9,0.95)'); g.addColorStop(0.6, 'rgba(3,4,9,0.6)'); g.addColorStop(1, 'rgba(3,4,9,0)'); X.fillStyle = g; X.fillRect(-rx, -rx, rx * 2, rx * 2); X.restore(); }
// corner-bracket frame
function corners(x, y, w, h, a = 1, L = 22) { if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = GOLD; X.lineWidth = 1; X.beginPath();
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { X.moveTo(cx + sx * L, cy); X.lineTo(cx, cy); X.lineTo(cx, cy + sy * L); }
  X.stroke(); X.restore(); }
function diamond(x, y, r, a = 1, fill = GOLD_HI) { X.save(); X.globalAlpha = a; X.fillStyle = fill; X.beginPath(); X.moveTo(x, y - r); X.lineTo(x + r, y); X.lineTo(x, y + r); X.lineTo(x - r, y); X.closePath(); X.fill(); X.restore(); }
// polyline drawn up to fraction p, with a glowing head
function polyline(pts, p, o = {}) {
  if (p <= 0 || pts.length < 2) return null;
  const n = pts.length - 1, end = p * n, k = Math.floor(end), f = end - k;
  X.save(); X.globalAlpha = o.a ?? 1; X.strokeStyle = o.col || GOLD_HI; X.lineWidth = o.w || 1.5; X.lineJoin = X.lineCap = 'round';
  if (o.dash) X.setLineDash(o.dash);
  if (o.glow) { X.shadowColor = o.glow; X.shadowBlur = o.glowB || 12; }
  X.beginPath(); X.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= Math.min(k, n); i++) X.lineTo(pts[i][0], pts[i][1]);
  let head = pts[Math.min(k, n)];
  if (k < n) { head = [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]; X.lineTo(head[0], head[1]); }
  X.stroke(); X.restore(); return head;
}
function projPts(arr, s) { const out = []; for (const p of arr) { const q = proj(p, s); if (q) out.push([q.x, q.y]); } return out; }
// a little label with leader line (used on the mountain)
function tag(x, y, dx, dy, title, body, a, rev = 1, o = {}) {
  if (a <= 0) return;
  const lx = x + dx, ly = y + dy, right = dx >= 0;
  hair(x, y, lx, ly, a * 0.8, GOLD); hair(lx, ly, lx + (right ? 1 : -1) * 26, ly, a * 0.8, GOLD);
  diamond(x, y, 4, a);
  const tx = lx + (right ? 36 : -36), al = right ? 'left' : 'right';
  text(title, tx, ly - 6, { font: F.sans(13, 500), ls: 3.2, color: o.tcol || GOLD_HI, align: al, a, rev });
  if (body) text(body, tx, ly + 20, { font: F.mono(15), ls: 0.3, color: IVORY, align: al, a, rev, noUnder: true });
}
// tiny seated / standing climber silhouette (rim lit from a point)
function figure(x, y, s, lit, a = 1, pose = 0) {
  X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s);
  X.fillStyle = '#07080c';
  X.beginPath(); X.ellipse(0, -30 - pose * 8, 6.5, 7, 0, 0, 7); X.fill();                   // head (hood)
  X.beginPath(); X.moveTo(-11, -22 - pose * 8); X.quadraticCurveTo(0, -27 - pose * 8, 11, -22 - pose * 8); X.lineTo(15, 2); X.quadraticCurveTo(0, 6, -15, 2); X.closePath(); X.fill(); // body/parka
  X.beginPath(); X.ellipse(0, 3, 17, 5, 0, 0, 7); X.fill();                                   // seated base
  if (lit > 0) { X.globalAlpha = a * lit; X.strokeStyle = 'rgba(255,150,70,0.9)'; X.lineWidth = 1.6;
    X.beginPath(); X.ellipse(0, -30 - pose * 8, 6.5, 7, 0, -0.3, 1.6); X.stroke();
    X.beginPath(); X.moveTo(10, -20 - pose * 8); X.lineTo(14.5, 1); X.stroke(); }
  X.restore();
}
// flames: deterministic additive particles
let SPR = null;
function sprite() {
  if (SPR) return SPR; SPR = document.createElement('canvas'); SPR.width = SPR.height = 64; const c = SPR.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return SPR;
}
const tinted = {};
function tint(col) { if (tinted[col]) return tinted[col]; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.drawImage(sprite(), 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 64, 64); return (tinted[col] = c); }
function flames(t, cx, cy, w, h, n = 140, amt = 1, seed = 1) {
  if (amt <= 0) return; X.save(); X.globalCompositeOperation = 'lighter';
  const cols = ['#fff2c8', '#ffc25a', '#ff7a2c', '#d8381a', '#5a1a10'];
  for (let i = 0; i < n; i++) {
    const r1 = hsh(i * 3 + seed), r2 = hsh(i * 7 + seed + 11), r3 = hsh(i * 13 + seed + 5), life = 0.7 + r2 * 0.9;
    const age = ((t * (0.9 + r3 * 0.4) + r1 * life * 4) % life) / life;
    const xo = (r1 - 0.5) * w * (1 - age * 0.7) + Math.sin(t * 5 + i) * 6 * age;
    const x = cx + xo, y = cy - age * h * (0.6 + r3 * 0.6) * (1 - Math.abs(r1 - 0.5) * 0.9);
    const size = (1 - age) * (18 + r2 * 26) * Math.min(2.2, w / 120);
    const ci = Math.min(4, Math.floor(age * 4.4 + r3 * 0.6));
    X.globalAlpha = amt * (1 - age) * (ci < 1 ? 0.3 : 0.5); X.drawImage(tint(cols[ci]), x - size, y - size, size * 2, size * 2);
  }
  X.restore();
}
function embers(t, cx, cy, spread, rise, n, amt = 1, seed = 3) {
  if (amt <= 0) return; X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r1 = hsh(i + seed * 101), r2 = hsh(i * 5 + seed), life = 3 + r2 * 4;
    const age = ((t + r1 * life * 3) % life) / life;
    const x = cx + (r1 - 0.5) * spread + Math.sin(t * (0.8 + r2) + i) * 30 * age, y = cy - age * rise;
    const a = amt * Math.sin(Math.PI * age) * (0.5 + 0.5 * Math.sin(t * 9 + i * 3));
    X.globalAlpha = clamp(a); X.fillStyle = age < 0.5 ? '#ffd18a' : '#ff8a3a'; X.fillRect(x, y, 2, 2);
  }
  X.restore();
}
// wind-driven snow streaks
function snow(t, amt, wind = 1) {
  if (amt <= 0) return; X.save(); X.strokeStyle = 'rgba(230,238,255,0.9)'; X.lineCap = 'round';
  for (let i = 0; i < 700; i++) {
    const r1 = hsh(i + 7), r2 = hsh(i * 3 + 1), r3 = hsh(i * 11 + 2), z = 0.3 + r3 * 0.7, sp = 900 * z;
    const x = ((r1 * 2400 + t * sp * 1.4 * wind) % 2400) - 240, y = ((r2 * 1300 + t * sp * 0.55) % 1300) - 110;
    X.globalAlpha = amt * (0.18 + 0.5 * z) * (i % 3 === 0 ? 1 : 0.6); X.lineWidth = 0.6 + z * 1.6;
    X.beginPath(); X.moveTo(x, y); X.lineTo(x - 26 * z * wind, y - 10 * z); X.stroke();
  }
  X.restore();
}
function bolt(seed, x0, y0, x1, y1, a) {
  if (a <= 0) return; const r = rng(seed); X.save(); X.globalCompositeOperation = 'lighter';
  const path = (xa, ya, xb, yb, depth, w) => {
    const pts = [[xa, ya]], n = 14; for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(xa, xb, u) + (r() - 0.5) * 90 * (1 - u * 0.4), lerp(ya, yb, u) + (r() - 0.5) * 20]); } pts.push([xb, yb]);
    X.lineWidth = w; X.beginPath(); X.moveTo(...pts[0]); for (const p of pts) X.lineTo(...p); X.stroke();
    if (depth > 0) for (let k = 0; k < 2; k++) { const s = pts[3 + Math.floor(r() * 8)]; path(s[0], s[1], s[0] + (r() - 0.5) * 300, s[1] + 120 + r() * 200, depth - 1, w * 0.5); }
  };
  X.shadowColor = 'rgba(170,200,255,1)'; X.shadowBlur = 30; X.strokeStyle = `rgba(225,235,255,${a})`; path(x0, y0, x1, y1, 2, 3);
  X.restore();
}

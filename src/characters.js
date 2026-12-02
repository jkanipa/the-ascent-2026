// ═══════════════════════════════════════════════════════════════════════════
//  CHARACTERS — illustrated climbers drawn in code.
//  Every look is a plain object (see TEAM in people.js): skin, hair, hairCol,
//  suit, trim, pants, hat, goggles, glasses, beard, fabric.
//  Units: 100 = full standing height, feet at (0,0), up is negative y.
// ═══════════════════════════════════════════════════════════════════════════
const SKIN = ['#f3cfb0', '#e3b08a', '#c98f62', '#a76c45', '#7e4c2e', '#5b3621'];
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255)); return `rgb(${f(r)},${f(g)},${f(b)})`; };
let OC = null, OX = null;
function poseOf(pose, t, ph = 0) {
  const s = Math.sin, br = s(t * 2.2 + ph) * 0.6;                     // breathing
  const P = { dy: 0, bob: br * 0.35, arms: [[0.16, 0.12], [0.16, 0.12]], sit: false, tilt: 0, prop: null };
  if (pose === 'speak') { P.arms = [[0.2, 0.1], [0.95 + 0.25 * s(t * 1.9 + ph), 0.85 + 0.3 * s(t * 2.7 + ph)]]; P.tilt = 0.06 * s(t * 1.3); }
  if (pose === 'wave') P.arms = [[0.16, 0.12], [2.35, 0.35 + 0.4 * s(t * 7 + ph)]];
  if (pose === 'cheer') { const k = 0.12 * s(t * 5 + ph); P.arms = [[2.55 + k, 0.2], [2.55 - k, 0.2]]; P.bob = Math.abs(s(t * 5 + ph)) * -1.5; }
  if (pose === 'sit') { P.dy = 17; P.sit = true; P.arms = [[0.38, -0.95], [0.38, -0.95]]; P.tilt = 0.04 * s(t * 0.9 + ph); }
  if (pose === 'flag') { P.arms = [[0.16, 0.12], [0.55, 1.25]]; P.prop = 'flag'; }
  if (pose === 'walk') { const w = Math.sin(t * 7 + ph); P.legs = [0.26 * w, -0.26 * w]; P.arms = [[0.22 - 0.12 * w, 0.15], [0.22 + 0.12 * w, 0.15]]; P.bob = -Math.abs(w) * 1.6; }
  if (pose === 'brace') { P.arms = [[1.25 + 0.1 * s(t * 3), 0.35], [1.25 - 0.1 * s(t * 3), 0.35]]; P.legs = [-0.14, 0.14]; P.tilt = -0.1; }
  if (pose === 'carry') { P.arms = [[1.55, 0.55], [1.55, 0.55]]; const w = Math.sin(t * 7 + ph); P.legs = [0.2 * w, -0.2 * w]; P.bob = -Math.abs(w) * 1.2; }
  if (pose === 'axe') { P.arms = [[0.16, 0.12], [0.28, 0.55]]; P.prop = 'axe'; }
  return P;
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function body(c, L, P, t, id) {
  const by = P.dy + P.bob, skin = SKIN[L.skin ?? 2] || L.skin, suit = L.suit || '#2c4a7a', trim = L.trim || '#e8e2d4';
  const pants = L.pants || '#1c2130', boots = L.boots || '#2a1d14', glove = L.glove || '#16181d', pack = L.pack || '#3a3127';
  c.lineCap = c.lineJoin = 'round';
  // backpack
  c.fillStyle = pack; rrect(c, -17.5, -74 + by, 35, 33, 6); c.fill();
  c.fillStyle = shade(pack, 0.15); c.beginPath(); c.ellipse(0, -76 + by, 14, 4.5, 0, 0, 7); c.fill();
  // legs
  if (!P.sit) {
    [-1, 1].forEach((sx, i) => {
      const ang = P.legs ? P.legs[i] : 0; c.save(); c.translate(sx * 7, -42 + by); c.rotate(ang); c.translate(-sx * 7, 42 - by);
      c.fillStyle = pants; c.beginPath(); c.moveTo(sx * 0.8, -42 + by); c.lineTo(sx * 13.2, -42 + by); c.quadraticCurveTo(sx * 13.4, -26, sx * 12.4, -8); c.lineTo(sx * 2.4, -8); c.quadraticCurveTo(sx * 1.6, -26, sx * 0.8, -42 + by); c.closePath(); c.fill();
      c.strokeStyle = shade(pants, 0.12); c.lineWidth = 0.7; c.beginPath(); c.moveTo(sx * 3.5, -24); c.quadraticCurveTo(sx * 7.5, -22.5, sx * 11.5, -24); c.stroke();
      const bx = sx * 7.1; c.fillStyle = boots; rrect(c, bx - 6.3, -9, 12.6, 9, 3); c.fill();
      c.fillStyle = shade(boots, -0.4); c.fillRect(bx - 6.3, -2, 12.6, 2); c.fillStyle = L.bootTrim || '#c9a24a'; c.fillRect(bx - 6.3, -7.5, 12.6, 1.2);
      c.restore(); });
    c.strokeStyle = shade(pants, -0.35); c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -40 + by); c.lineTo(0, -30); c.stroke();
  } else {
    c.fillStyle = pants;
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 8.5, -24, 7.5, 6.5, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(sx * 4.5, -20); c.lineTo(sx * 14, -20); c.lineTo(sx * 13, -7); c.lineTo(sx * 5.5, -7); c.closePath(); c.fill(); }
    for (const sx of [-1, 1]) { const bx = sx * 9.3; c.fillStyle = boots; rrect(c, bx - 6.3, -9, 12.6, 9, 3); c.fill();
      c.fillStyle = shade(boots, -0.4); c.fillRect(bx - 6.3, -2, 12.6, 2); c.fillStyle = L.bootTrim || '#c9a24a'; c.fillRect(bx - 6.3, -7.5, 12.6, 1.2); }
  }
  // torso — the down suit
  const tY = -73 + by;
  c.fillStyle = suit; c.beginPath(); c.moveTo(-15.5, tY + 3); c.quadraticCurveTo(-16, tY - 1, -11, tY - 1.5); c.lineTo(11, tY - 1.5); c.quadraticCurveTo(16, tY - 1, 15.5, tY + 3);
  c.lineTo(15, tY + 33); c.quadraticCurveTo(0, tY + 38, -15, tY + 33); c.closePath(); c.fill();
  c.save(); c.clip();
  c.strokeStyle = shade(suit, -0.32); c.lineWidth = 0.9; for (let k = 1; k <= 4; k++) { const y = tY + k * 6.6; c.beginPath(); c.moveTo(-16, y); c.quadraticCurveTo(0, y + 2.4, 16, y); c.stroke(); }
  c.fillStyle = trim; c.beginPath(); c.moveTo(-16, tY - 2); c.lineTo(16, tY - 2); c.lineTo(16, tY + 5); c.quadraticCurveTo(0, tY + 9, -16, tY + 5); c.closePath(); c.fill();   // shoulder yoke
  c.fillStyle = shade(trim, -0.2); c.fillRect(-0.7, tY + 2, 1.4, 30);                                                                                                   // zipper
  c.restore();
  // harness + gold buckle
  c.fillStyle = '#17181c'; c.fillRect(-15, -43 + by, 30, 3.4); c.fillStyle = '#d9b46a'; rrect(c, -2.6, -43.6 + by, 5.2, 4.6, 1); c.fill();
  // arms (puffy sleeves, cuffs, gloves)
  P.arms.forEach(([a, e], i) => {
    const sx = i ? 1 : -1, S = [sx * 13.2, -69.5 + by], E = [S[0] + sx * 17 * Math.sin(a), S[1] + 17 * Math.cos(a)], W = [E[0] + sx * 15 * Math.sin(a + e), E[1] + 15 * Math.cos(a + e)];
    c.strokeStyle = suit; c.lineWidth = 8.6; c.beginPath(); c.moveTo(...S); c.lineTo(...E); c.lineTo(...W); c.stroke();
    c.strokeStyle = shade(suit, -0.3); c.lineWidth = 0.8; c.beginPath(); c.moveTo(E[0] - 3, E[1]); c.lineTo(E[0] + 3, E[1]); c.stroke();
    c.strokeStyle = trim; c.lineWidth = 8.8; c.beginPath(); c.moveTo(lerp(E[0], W[0], 0.82), lerp(E[1], W[1], 0.82)); c.lineTo(W[0], W[1]); c.stroke();
    c.fillStyle = glove; c.beginPath(); c.arc(W[0] + sx * 0.5 * Math.sin(a + e), W[1] + 2.5 * Math.cos(a + e), 4.3, 0, 7); c.fill();
    if (i === 1 && P.prop === 'flag') { const g = [W[0], W[1] + 2]; c.strokeStyle = '#d9b46a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(g[0], g[1] + 14); c.lineTo(g[0], g[1] - 46); c.stroke();
      const wv = Math.sin(t * 6) * 2; c.fillStyle = '#d9b46a'; c.beginPath(); c.moveTo(g[0], g[1] - 46); c.quadraticCurveTo(g[0] + 12, g[1] - 44 + wv, g[0] + 24, g[1] - 42); c.lineTo(g[0] + 24, g[1] - 30); c.quadraticCurveTo(g[0] + 12, g[1] - 32 + wv, g[0], g[1] - 33); c.closePath(); c.fill(); }
    if (i === 1 && P.prop === 'axe') { const g = [W[0], W[1] + 2]; c.strokeStyle = '#2a2a2e'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(g[0], g[1] - 4); c.lineTo(g[0] + 2, g[1] + 26); c.stroke();
      c.strokeStyle = '#c9ccd2'; c.lineWidth = 2; c.beginPath(); c.moveTo(g[0] - 6, g[1] - 5); c.lineTo(g[0] + 7, g[1] - 3); c.stroke(); }
  });
  // collar
  if (L.hat !== 'hijab') { c.fillStyle = shade(trim, -0.1); c.beginPath(); c.ellipse(0, tY - 1, 9.5, 3.8, 0, 0, 7); c.fill(); }
  // head
  c.save(); const hy = -86 + by; c.translate(0, hy); c.rotate(P.tilt);
  const hc = L.hairCol || '#1b1612';
  if (L.hat === 'hijab') { c.fillStyle = L.fabric || '#6b3d6e'; c.beginPath(); c.ellipse(0, 1, 12.5, 14, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(0, 22, 12, 4); c.lineTo(10, 14); c.quadraticCurveTo(0, 18, -10, 14); c.closePath(); c.fill(); }
  if (['long', 'curly'].includes(L.hair) && L.hat !== 'hijab') { c.fillStyle = hc; c.beginPath(); if (L.hair === 'long') { c.moveTo(-10.5, -4); c.quadraticCurveTo(-13, 12, -9, 17); c.lineTo(9, 17); c.quadraticCurveTo(13, 12, 10.5, -4); c.closePath(); }
    else { for (let k = 0; k < 9; k++) { const an = Math.PI * (0.95 + k * 0.14); c.moveTo(0, 0); c.arc(Math.cos(an) * 9.5, Math.sin(an) * 9.5 + 1, 4.4, 0, 7); } } c.fill(); }
  if (L.hair === 'bun' && L.hat !== 'hijab' && !['beanie', 'helmet', 'hood'].includes(L.hat)) { c.fillStyle = hc; c.beginPath(); c.arc(0, -12.5, 4.6, 0, 7); c.fill(); }
  if (L.hair === 'pony' && L.hat !== 'hijab') { c.fillStyle = hc; c.beginPath(); c.ellipse(8.5, 6, 3, 9, -0.35, 0, 7); c.fill(); }
  if (L.hat === 'hood') { c.fillStyle = shade(L.suit || '#444', -0.15); c.beginPath(); c.ellipse(0, 0.5, 13, 14.2, 0, 0, 7); c.fill(); c.fillStyle = '#d8cfc0'; c.beginPath(); c.ellipse(0, 0.5, 11.4, 12.6, 0, 0, 7); c.fill(); }
  c.fillStyle = skin; c.fillRect(-3.4, 7, 6.8, 5);                                          // neck
  c.beginPath(); c.ellipse(-8.8, 1, 1.8, 2.6, 0, 0, 7); c.ellipse(8.8, 1, 1.8, 2.6, 0, 0, 7); c.fill();   // ears
  c.beginPath(); c.ellipse(0, 0, 8.6, 10.2, 0, 0, 7); c.fill();
  const im = PHOTOS[id];
  if (im) { c.save(); c.beginPath(); c.ellipse(0, 0, 8.6, 10.2, 0, 0, 7); c.clip(); const sc = Math.max(17.2 / im.width, 20.4 / im.height) * 1.15; c.drawImage(im, -im.width * sc / 2, -im.height * sc / 2 - 1, im.width * sc, im.height * sc); c.restore(); }
  else {
    c.fillStyle = 'rgba(214,110,96,0.22)'; c.beginPath(); c.ellipse(-4.6, 3.2, 2.2, 1.4, 0, 0, 7); c.ellipse(4.6, 3.2, 2.2, 1.4, 0, 0, 7); c.fill();   // cheeks
    const blink = (Math.sin(t * 0.9 + (id.length + id.charCodeAt(0)) * 1.7) > 0.985) ? 0.25 : 1;
    c.fillStyle = '#1d1512'; c.beginPath(); c.ellipse(-3.4, 0, 1.15, 1.45 * blink, 0, 0, 7); c.ellipse(3.4, 0, 1.15, 1.45 * blink, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(-3.0, -0.5, 0.38, 0, 7); c.arc(3.8, -0.5, 0.38, 0, 7); c.fill();
    c.strokeStyle = shade(hc, 0.05); c.lineWidth = 0.9; c.beginPath(); c.moveTo(-5, -3.2); c.quadraticCurveTo(-3.4, -4.2, -1.8, -3.4); c.moveTo(1.8, -3.4); c.quadraticCurveTo(3.4, -4.2, 5, -3.2); c.stroke();
    c.strokeStyle = shade(skin, -0.3); c.lineWidth = 0.8; c.beginPath(); c.moveTo(0.2, 1); c.quadraticCurveTo(1.1, 3.4, -0.2, 3.8); c.stroke();
    c.strokeStyle = '#7a3b2e'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-2.4, 6); c.quadraticCurveTo(0, 7.6, 2.4, 6); c.stroke();
  }
  if (L.beard) { c.fillStyle = hc; c.beginPath(); c.moveTo(-8.4, 1.5); c.quadraticCurveTo(-8, 10.5, 0, 11.2); c.quadraticCurveTo(8, 10.5, 8.4, 1.5); c.quadraticCurveTo(6, 8.4, 2.6, 7.6); c.quadraticCurveTo(0, 6.8, -2.6, 7.6); c.quadraticCurveTo(-6, 8.4, -8.4, 1.5); c.fill(); }
  if (L.glasses) { c.strokeStyle = '#141414'; c.lineWidth = 0.9; c.beginPath(); c.arc(-3.5, 0, 2.7, 0, 7); c.moveTo(6.2, 0); c.arc(3.5, 0, 2.7, 0, 7); c.moveTo(-0.8, -0.3); c.lineTo(0.8, -0.3); c.stroke(); }
  // hair front / hats
  if (L.hat !== 'hijab' && L.hat !== 'hood') {
    c.fillStyle = hc;
    if (L.hair === 'bald') { c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(-2.5, -7.5, 3.5, 1.6, -0.3, 0, 7); c.fill(); }
    else if (L.hair === 'buzz') { c.globalAlpha = 0.85; c.beginPath(); c.ellipse(0, -3.5, 8.9, 7.4, 0, Math.PI, 0); c.fill(); c.globalAlpha = 1; }
    else { c.beginPath(); c.moveTo(-9.2, 1); c.quadraticCurveTo(-10, -11, 0, -11.2); c.quadraticCurveTo(10, -11, 9.2, 1); c.quadraticCurveTo(7.5, -5, 3, -5.8);
      if (L.hair === 'curly') c.quadraticCurveTo(0, -3.5, -3, -5.8); else c.quadraticCurveTo(-2, -7.5, -5, -5); c.quadraticCurveTo(-8, -3, -9.2, 1); c.fill(); }
  }
  if (L.hat === 'beanie') { const bc = L.hatCol || trim; c.fillStyle = bc; c.beginPath(); c.ellipse(0, -5.5, 9.6, 8.4, 0, Math.PI, 0); c.fill(); c.fillStyle = shade(bc, -0.2); rrect(c, -10, -7, 20, 4.4, 2); c.fill();
    c.fillStyle = shade(bc, 0.25); c.beginPath(); c.arc(0, -14.8, 3.1, 0, 7); c.fill(); }
  if (L.hat === 'helmet') { const hcol = L.hatCol || '#e9e4d8'; c.fillStyle = hcol; c.beginPath(); c.ellipse(0, -4.6, 10.2, 9.2, 0, Math.PI, 0); c.fill(); c.fillRect(-10.2, -5.2, 20.4, 1.8);
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-3.5, -10, 3.6, 1.4, -0.3, 0, 7); c.fill(); c.fillStyle = '#c9a24a'; c.fillRect(-1, -13.6, 2, 8); }
  if (L.goggles && L.hat !== 'hijab') { c.fillStyle = '#1a1a1d'; c.fillRect(-9.8, -8.2, 19.6, 2.2); const g = c.createLinearGradient(-6, -10, 6, -5); g.addColorStop(0, '#f6e3a8'); g.addColorStop(0.5, '#c98c34'); g.addColorStop(1, '#6b3d1e');
    c.fillStyle = g; rrect(c, -7.6, -10.4, 7, 5, 2); c.fill(); rrect(c, 0.6, -10.4, 7, 5, 2); c.fill(); }
  c.restore();
}
/**
 * Draw a climber. x,y = feet on screen; size = standing height in px.
 * o: { pose, t, ph, a, light: [r,g,b], ldir: -1|1, lamt, dim, shadow, bust: {r} }
 */
function climber(id, L, x, y, size, o = {}) {
  const a = o.a ?? 1; if (a <= 0.001 || size < 4) return;
  const s = size / 100, W = Math.ceil(84 * s), H = Math.ceil(130 * s), ox = W / 2, oy = 120 * s;
  if (!OC) { OC = document.createElement('canvas'); OX = OC.getContext('2d'); }
  if (OC.width < W || OC.height < H) { OC.width = Math.max(OC.width, W); OC.height = Math.max(OC.height, H); }
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, OC.width, OC.height); OX.globalCompositeOperation = 'source-over'; OX.globalAlpha = 1;
  OX.setTransform(s, 0, 0, s, ox, oy);
  const P = poseOf(o.pose || 'stand', o.t || 0, o.ph || 0);
  body(OX, L, P, o.t || 0, id);
  // lighting pass, only on the figure's pixels
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.globalCompositeOperation = 'source-atop';
  const v = OX.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(255,255,255,0.07)'); v.addColorStop(0.55, 'rgba(0,0,0,0.05)'); v.addColorStop(1, 'rgba(0,0,0,0.42)'); OX.fillStyle = v; OX.fillRect(0, 0, W, H);
  if (o.dim) { OX.fillStyle = `rgba(6,9,20,${o.dim})`; OX.fillRect(0, 0, W, H); }
  if (o.light) { const d = o.ldir || 1, g = OX.createLinearGradient(d > 0 ? W : 0, 0, d > 0 ? W * 0.35 : W * 0.65, 0);
    g.addColorStop(0, `rgba(${o.light},${o.lamt ?? 0.55})`); g.addColorStop(1, `rgba(${o.light},0)`); OX.fillStyle = g; OX.fillRect(0, 0, W, H); }
  OX.globalCompositeOperation = 'source-over'; OX.setTransform(1, 0, 0, 1, 0, 0);
  if (o.shadow !== false && !o.bust) { X.save(); X.globalAlpha = a * 0.45; const g = X.createRadialGradient(x, y, 0, x, y, size * 0.3); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    X.fillStyle = g; X.save(); X.translate(x, y); X.scale(1, 0.18); X.translate(-x, -y); X.fillRect(x - size * 0.3, y - size * 0.3, size * 0.6, size * 0.6); X.restore(); X.restore(); }
  X.save(); X.globalAlpha = a; X.drawImage(OC, 0, 0, W, H, x - ox, y - oy, W, H); X.restore();
}
// a head-and-shoulders bust inside a gold ring
function bust(id, L, cx, cy, r, a = 1, ring = GOLD_HI) {
  if (a <= 0.001) return;
  X.save(); X.globalAlpha = a; X.beginPath(); X.arc(cx, cy, r, 0, 7); const g = X.createRadialGradient(cx, cy - r * 0.4, 0, cx, cy, r); g.addColorStop(0, '#2a3248'); g.addColorStop(1, '#0b0e18'); X.fillStyle = g; X.fill(); X.clip();
  const size = r * 4.3; climber(id, L, cx, cy + size * 0.86 - r * 0.02 + r * 0.25, size, { a: 1, shadow: false, bust: true, light: '255,220,170', lamt: 0.25 });
  X.restore();
  X.save(); X.globalAlpha = a; X.strokeStyle = ring; X.lineWidth = Math.max(1, r * 0.07); X.beginPath(); X.arc(cx, cy, r, 0, 7); X.stroke(); X.restore();
}

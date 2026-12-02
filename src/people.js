// ═══════════════════════════════════════════════════════════════════════════
//  PEOPLE — the eighteen, plus the leader.
//  Each climber is an illustrated character (look below). Optional: drop a
//  face photo into team/01.jpg … team/18.jpg or team/leader.jpg and run
//  python3 build.py; it then becomes that character's face.
// ═══════════════════════════════════════════════════════════════════════════
// Each climber's look — edit to match the real person:
//   skin 0–5 (light → deep) · hair: short | long | bun | pony | curly | buzz | bald · hairCol
//   suit / trim / pants (outfit colours) · hat: none | beanie | helmet | hood | hijab (+ fabric colour)
//   goggles · glasses · beard (1 = yes)
const LOOKS = [
  { skin: 2, hair: 'short', hairCol: '#1b1612', suit: '#b23a2e', trim: '#e8e2d4', hat: 'beanie', hatCol: '#2c2f38', glasses: 1 },
  { skin: 0, hair: 'long', hairCol: '#c9a25e', suit: '#2c4a7a', trim: '#d9b46a', goggles: 1 },
  { skin: 4, hair: 'curly', hairCol: '#16110e', suit: '#d9822b', trim: '#2a2a2e', beard: 1 },
  { skin: 1, hair: 'bun', hairCol: '#3b2617', suit: '#1f6b5c', trim: '#e8e2d4', goggles: 1 },
  { skin: 3, hair: 'short', hairCol: '#16110e', suit: '#c9a24a', trim: '#3a3f4a', hat: 'helmet', beard: 1 },
  { skin: 2, hair: 'long', hat: 'hijab', fabric: '#6b3d6e', suit: '#e8e2d4', trim: '#6b3d6e' },
  { skin: 0, hair: 'buzz', hairCol: '#9a958f', suit: '#3a3f4a', trim: '#d9822b', glasses: 1, beard: 1 },
  { skin: 5, hair: 'pony', hairCol: '#16110e', suit: '#9c2f4f', trim: '#e8e2d4' },
  { skin: 1, hair: 'short', hairCol: '#6b4325', suit: '#2c4a7a', trim: '#c9a24a', hat: 'beanie', hatCol: '#b23a2e' },
  { skin: 3, hair: 'long', hairCol: '#16110e', suit: '#d9822b', trim: '#e8e2d4', glasses: 1 },
  { skin: 0, hair: 'short', hairCol: '#8a3b1e', suit: '#1f6b5c', trim: '#d9b46a', hat: 'hood', beard: 1 },
  { skin: 4, hair: 'bun', hairCol: '#16110e', suit: '#b23a2e', trim: '#2a2a2e', goggles: 1 },
  { skin: 2, hair: 'bald', hairCol: '#2a1d14', suit: '#c9a24a', trim: '#2c4a7a', beard: 1, glasses: 1 },
  { skin: 1, hair: 'curly', hairCol: '#3b2617', suit: '#6b3d6e', trim: '#e8e2d4', hat: 'beanie', hatCol: '#e8e2d4' },
  { skin: 5, hair: 'buzz', hairCol: '#16110e', suit: '#e8e2d4', trim: '#b23a2e', hat: 'helmet', hatCol: '#d9822b' },
  { skin: 0, hair: 'pony', hairCol: '#c9a25e', suit: '#3a3f4a', trim: '#d9b46a', goggles: 1 },
  { skin: 3, hair: 'short', hairCol: '#16110e', suit: '#9c2f4f', trim: '#c9a24a', glasses: 1 },
  { skin: 2, hair: 'long', hairCol: '#3b2617', suit: '#2c4a7a', trim: '#e8e2d4', hat: 'beanie', hatCol: '#c9a24a' },
];
const TEAM = LOOKS.map((look, i) => ({
  id: String(i + 1).padStart(2, '0'),
  name: `[Name ${String(i + 1).padStart(2, '0')}]`,
  role: '[Role]',
  pipe: i < 5 ? 0 : i < 10 ? 1 : i < 14 ? 2 : 3,      // which pipeline team (Component SiL, System SiL, Cluster HiL, Component HiL)
  look,
}));
const LEADER = { id: 'leader', look: { skin: 2, hair: 'short', hairCol: '#2a1d14', suit: '#7a1f1a', trim: '#d9b46a', pants: '#14161c', goggles: 1, bootTrim: '#d9b46a' } };
const PHOTOS = {};   // id -> HTMLImageElement
function loadPhotos() {
  const src = window.TEAM_PHOTOS || {};
  return Promise.all(Object.entries(src).map(([k, url]) => new Promise(res => {
    const im = new Image(); im.onload = () => { PHOTOS[k] = im; res(); }; im.onerror = () => res(); im.src = url; })));
}
/** a portrait medallion. id: '01'…'18' or 'leader'. o: {ring, glow, label, sub, warm} */
function portrait(id, x, y, r, a = 1, o = {}) {
  if (a <= 0.001 || r < 1) return;
  X.save(); X.globalAlpha = a;
  if (o.glow) glow(x, y, r * 2.4, 'rgba(255,214,150,0.28)', a * o.glow);
  X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip();
  const im = PHOTOS[id];
  if (im) {
    const s = Math.max(2 * r / im.width, 2 * r / im.height) * 1.02, w = im.width * s, h = im.height * s;
    X.drawImage(im, x - w / 2, y - h / 2 - r * 0.06, w, h);
    // cinematic grade: cool shadows, warm key from the fire / sun side
    const g = X.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, 'rgba(255,190,120,0.16)'); g.addColorStop(1, 'rgba(10,16,40,0.38)');
    X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r);
  } else {
    const g = X.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, '#2a3550'); g.addColorStop(1, '#0a0e1a');
    X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r);
    // silhouette: head and shoulders, rim lit
    X.fillStyle = '#5d6a86'; X.globalAlpha = a * 0.55;
    X.beginPath(); X.ellipse(x, y - r * 0.18, r * 0.30, r * 0.36, 0, 0, 7); X.fill();
    X.beginPath(); X.ellipse(x, y + r * 0.78, r * 0.72, r * 0.52, 0, Math.PI, 0); X.fill();
    X.globalAlpha = a;
    if (r > 26) { X.font = F.mono(Math.max(9, r * 0.2), 400); X.letterSpacing = '1px'; X.textAlign = 'center'; X.fillStyle = PH; X.globalAlpha = a * 0.85;
      X.fillText(id === 'leader' ? 'LEAD' : id, x, y + r * 0.72); }
  }
  X.restore();
  // ring
  X.lineWidth = Math.max(1, r * 0.045); X.strokeStyle = o.ring || GOLD_HI; X.globalAlpha = a; X.beginPath(); X.arc(x, y, r, 0, 7); X.stroke();
  if (r > 30) { X.lineWidth = 0.8; X.globalAlpha = a * 0.45; X.beginPath(); X.arc(x, y, r + 6, 0, 7); X.stroke(); }
  X.restore();
  if (o.label) text(o.label, x, y + r + (o.ly || 30), { font: F.serif(o.ls || 24, 400), color: IVORY, align: 'center', a, noUnder: true });
  if (o.sub) text(o.sub, x, y + r + (o.ly || 30) + 24, { font: F.sans(11, 500), ls: 3, color: GOLD, align: 'center', a: a * 0.9, noUnder: true });
}

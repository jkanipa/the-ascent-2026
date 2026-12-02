// ═══════════════════════════════════════════════════════════════════════════
//  SCENERY — the realistic layer under the illustrated scenes:
//  · the real 3D massif (the shared WebGL world) seen from a fixed viewpoint,
//    rendered into the GL canvas and copied into the 2D layer (so zooms, blurs
//    and fades apply to it like everything else)
//  · a painted foreground glacier in true perspective: wind-packed snow, or the
//    rocky moraine of Base Camp, with stones and snow patches
//  · expedition dome tents, a mess tent, prayer flags and the puja altar
// ═══════════════════════════════════════════════════════════════════════════
const VIEWS = {
  bc: { cam: [-0.2, 0.10, 13.0], aim: [0, 0], fl: 1.5, sun: [0.2, 0.25], day: 0.62, fog: 0.012, haze: '224,214,214' },   // Base Camp, looking up the glacier
  c2: { cam: [-3.9, 0.8, 5.8], aim: [0.1, 1.0], fl: 1.3, sun: [0.1, 0.3], day: 0.62, fog: 0.014, haze: '214,222,236' },   // the Western Cwm, towards Camp 2
};
const GROUND_TOP = 588, HZ = 610, GREF = 880;   // ground layer top, perspective horizon, the line the cast stands on (screen y)

function viewState(t, V, pan = 0, zoom = 1) {
  const c = [V.cam[0], PGL.height(V.cam[0], V.cam[2]) + V.cam[1], V.cam[2]];
  const yaw = Math.atan2(V.aim[1] - c[2], V.aim[0] - c[0]) + pan * 0.12 / (V.fl * 1080);   // a slow pan: far peaks drift, the ground slides
  const dx = Math.cos(yaw), dz = Math.sin(yaw);
  return { t, cam: c, tgt: [c[0] + dx * 10, c[1] + 10 * 190 / (1080 * V.fl), c[2] + dz * 10], fl: V.fl * zoom,
    sun: sunDir(V.sun[0], V.sun[1]), day: V.day, storm: 0, flash: 0, cloud: 0, cloudH: 0.6, stars: 0, fog: V.fog, expo: 1.12,
    glow: 0, glowP: [0, 0, 0], glowC: [0, 0, 0] };
}

// ── value noise for the painted ground ──
const _vh = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = _vh(i, j), b = _vh(i + 1, j), c = _vh(i, j + 1), d = _vh(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const mixc = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** kind 'snow' | 'moraine'; span = widest stretch of world the camera pans across (px) */
function makeGround(kind, span = 0) {
  const x0 = -260, W = Math.ceil(1920 + 520 + span * 1.85), H = 1560 - GROUND_TOP;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const S = 2, w2 = Math.ceil(W / S), h2 = Math.ceil(H / S), lo = document.createElement('canvas'); lo.width = w2; lo.height = h2;
  const lg = lo.getContext('2d'), img = lg.createImageData(w2, h2), d = img.data, snowy = kind === 'snow';
  const far = snowy ? [226, 228, 236] : [206, 199, 198], mid = snowy ? [208, 218, 234] : [132, 124, 117], near = snowy ? [168, 186, 214] : [88, 82, 77], snowC = [222, 228, 238];
  for (let j = 0; j < h2; j++) {
    const y = GROUND_TOP + j * S, dep = Math.max(2.5, y - HZ + 4), Z = 2600 / dep, nr = clamp((y - HZ) / (1080 - HZ));   // 0 at the horizon, 1 at the frame bottom (rows below the frame are for zoom-outs)
    const dX = S * 1.3 / dep, dZ = 2600 * S / (dep * dep), base = nr < 0.35 ? mixc(far, mid, sstep(0, 0.35, nr)) : mixc(mid, near, sstep(0.35, 1, nr)), fade = clamp((y - GROUND_TOP) / 28);
    for (let i = 0; i < w2; i++) {
      const Xw = (x0 + i * S - 960) / dep * 1.3, k = (j * w2 + i) * 4;
      // band-limit each octave: fade it out where it would alias (near the horizon a pixel spans a lot of ground)
      const oc = (fx, fz, n) => 0.5 + (n - 0.5) * clamp(1.5 - 2 * Math.max(fx * dX, fz * dZ));
      const n1 = oc(0.55, 0.35, vnoise(Xw * 0.55, Z * 0.35)), n2 = oc(2.1, 1.4, vnoise(Xw * 2.1 + 7, Z * 1.4)), sas = oc(1.1, 7, vnoise(Xw * 1.1 + 3, Z * 7.0)), grit = oc(26, 26, vnoise(Xw * 26, Z * 26));
      const n3 = oc(6, 4, vnoise(Xw * 6 + 1, Z * 4));
      let col;
      if (snowy) { const l = 1 + (n1 - 0.5) * 0.12 + (n2 - 0.5) * 0.07 + (sas - 0.5) * 0.07 * nr;
        col = [base[0] * l - 6 * (1 - n1), base[1] * l - 3 * (1 - n1), base[2] * l + 4 * (1 - n1)]; }
      else { const l = 1 + (n2 - 0.5) * 0.38 + (grit - 0.5) * 0.3 * nr + (Math.random() - 0.5) * 0.06 * clamp((dep - 60) / 200);
        col = [base[0] * l + 8 * n1, base[1] * l + 4 * n1, base[2] * l];
        const sp = sstep(0.62, 0.7, n1 * 0.5 + n2 * 0.3 + n3 * 0.2); if (sp > 0) col = mixc(col, mixc(snowC, far, 1 - nr), sp * 0.92); }
      d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255 * fade;
    }
  }
  lg.putImageData(img, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(lo, 0, 0, W, H);
  const r = rng(snowy ? 17 : 29), P = (y) => y - GROUND_TOP;
  const stones = [];
  if (!snowy) {   // stones and boulders of the moraine: upright sprites placed per frame (see drawGround)
    for (let i = 0; i < W * 0.55; i++) { const y = HZ + 3 + (1560 - HZ - 3) * Math.pow(r(), 1.7), dep = y - HZ, sz = dep * (0.018 + 0.075 * Math.pow(r(), 3));
      if (sz >= 0.7) stones.push({ wx: x0 + r() * W, y, s: sz, v: Math.floor(r() * 24) }); }
    stones.sort((a, b) => a.y - b.y);
  } else {        // wind-carved sastrugi and the odd ice lump
    g.lineCap = 'round';
    for (let i = 0; i < W * 0.05; i++) { const y = HZ + 6 + (1080 - HZ) * Math.pow(r(), 1.3), dep = y - HZ, x = r() * W, len = dep * (0.6 + r() * 1.6);
      g.globalAlpha = 0.12 + 0.2 * r(); g.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.95)' : 'rgba(96,122,168,0.7)'; g.lineWidth = 0.6 + dep / 140;
      g.beginPath(); g.moveTo(x, P(y)); g.quadraticCurveTo(x + len * 0.5, P(y) - 2 - dep * 0.02, x + len, P(y) + 1); g.stroke(); }
    g.globalAlpha = 1;
  }
  return { c, x0, stones, bottom: snowy ? 'rgb(160,178,208)' : 'rgb(84,78,73)' };
}
// 24 stone sprites (lit from the upper right, contact shadow, some with a cap of snow); 96×64, base at y≈46
let STONES = null;
function stoneSprites() {
  if (STONES) return STONES; STONES = []; const r = rng(5150);
  for (let v = 0; v < 24; v++) { const c = document.createElement('canvas'); c.width = 96; c.height = 64; const g = c.getContext('2d');
    const x = 48, y = 46, s = 20, tone = 62 + r() * 80, n = 6 + Math.floor(r() * 4), flat = 0.5 + r() * 0.3;
    g.fillStyle = 'rgba(18,16,14,0.38)'; g.beginPath(); g.ellipse(x + 6, y + 1, s * 1.25, s * 0.26, 0, 0, 7); g.fill();
    g.beginPath(); for (let k = 0; k < n; k++) { const an = Math.PI * 2 * k / n + r() * 0.3, rr = s * (0.72 + 0.34 * r()); const px = x + Math.cos(an) * rr, py = y - s * flat + Math.sin(an) * rr * flat; k ? g.lineTo(px, Math.min(py, y + 1)) : g.moveTo(px, Math.min(py, y + 1)); }
    g.closePath(); const gr = g.createLinearGradient(x + s, y - s * 1.4, x - s * 0.6, y + 2); gr.addColorStop(0, `rgb(${tone + 58},${tone + 50},${tone + 40})`); gr.addColorStop(0.5, `rgb(${tone},${tone - 4},${tone - 10})`); gr.addColorStop(1, `rgb(${tone * 0.5},${tone * 0.5},${tone * 0.54})`);
    g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(20,18,16,0.25)'; g.lineWidth = 1; g.stroke();
    if (v % 5 === 0) { g.save(); g.clip(); g.fillStyle = 'rgba(238,242,248,0.92)'; g.beginPath(); g.ellipse(x - 2, y - s * flat * 1.85, s * 0.8, s * 0.32, 0, 0, 7); g.fill(); g.restore(); }
    STONES.push(c); }
  return STONES;
}
/** the ground: one perspective shear (exact for a flat plane: rows slide by depth as the camera pans), then the stones standing on it */
function drawGround(Gd, pan = 0, span = 1920, maxY = 1084) {
  const k = -pan / (GREF - HZ);
  X.save(); X.transform(1, 0, k, 1, -k * HZ, 0); X.drawImage(Gd.c, Gd.x0, GROUND_TOP); X.restore();
  if (!Gd.stones.length) return; const spr = stoneSprites(), lo = 960 - span / 2 - 80, hi = 960 + span / 2 + 80;
  for (const st of Gd.stones) { if (st.y > maxY + 20) break; const x = st.wx - pan * (st.y - HZ) / (GREF - HZ); if (x < lo || x > hi) continue;
    const w = st.s * 4.8, h = w * 64 / 96; X.drawImage(spr[st.v], x - w / 2, st.y - h * 46 / 64, w, h); }
}
/** the rendered massif, in screen space (zoom < 1 widens the lens) */
function drawSky(t, S, pan = 0, zoom = 1) {
  PGL.draw(viewState(t, VIEWS[S.view], pan, zoom));
  const gc = PGL.gl.canvas; X.drawImage(gc, 0, 0, gc.width, gc.height, 0, 0, 1920, 1080);
}
/** the painted ground + haze + light, in the scene's frame (so it zooms with the world). S: {view, ground} */
function drawLand(S, pan = 0, zoom = 1) {
  const V = VIEWS[S.view], span = 1920 / Math.min(1, zoom);
  X.fillStyle = S.ground.bottom; X.fillRect(-4000, 1556, 10000, 1600);          // below the frame, for zoom-outs
  drawGround(S.ground, pan, span, zoom >= 1 ? 1084 : 540 + 540 / zoom + 8);
  const hz = X.createLinearGradient(0, HZ - 34, 0, HZ + 46); hz.addColorStop(0, `rgba(${V.haze},0)`); hz.addColorStop(0.45, `rgba(${V.haze},0.38)`); hz.addColorStop(1, `rgba(${V.haze},0)`);
  X.fillStyle = hz; X.fillRect(-4000, HZ - 34, 10000, 80);
  const sl = X.createLinearGradient(1900, 640, 400, 1080); sl.addColorStop(0, 'rgba(255,214,168,0.16)'); sl.addColorStop(1, 'rgba(255,214,168,0)'); X.fillStyle = sl; X.fillRect(-4000, GROUND_TOP, 10000, 2000);
  const vb = X.createLinearGradient(0, 860, 0, 1080); vb.addColorStop(0, 'rgba(8,12,24,0)'); vb.addColorStop(1, 'rgba(8,12,24,0.32)'); X.fillStyle = vb; X.fillRect(-4000, 860, 10000, 220);
  X.fillStyle = 'rgba(8,12,24,0.32)'; X.fillRect(-4000, 1080, 10000, 2200);
  if (zoom >= 1) for (const s of [-1, 1]) { const x = s < 0 ? 0 : 1920, eg = X.createLinearGradient(x, 0, x - s * 340, 0); eg.addColorStop(0, 'rgba(8,12,24,0.24)'); eg.addColorStop(1, 'rgba(8,12,24,0)'); X.fillStyle = eg; X.fillRect(s < 0 ? 0 : 1580, GROUND_TOP, 340, 492); }
}
function drawRealBackdrop(t, S, pan = 0) { drawSky(t, S, pan); drawLand(S, pan); }

// ── expedition dome tent. (x, y) = centre of the base line; s = height px; o: {col, lit 0..1, side ±1 (sun side), a, door: 'closed'|'open'} ──
function tent(x, y, s, o = {}) {
  const col = o.col || '#e2a02c', w = s * 1.0, h = s, side = o.side ?? 1, a = o.a ?? 1, lit = o.lit || 0; if (a <= 0) return;
  X.save(); X.globalAlpha = a; X.lineCap = X.lineJoin = 'round';
  X.fillStyle = 'rgba(24,28,40,0.35)'; X.beginPath(); X.ellipse(x - side * w * 0.12, y + s * 0.02, w * 1.25, s * 0.1, 0, 0, 7); X.fill();
  // guy lines (behind)
  X.strokeStyle = 'rgba(40,36,34,0.5)'; X.lineWidth = Math.max(0.5, s * 0.012);
  for (const sx of [-1, 1]) { X.beginPath(); X.moveTo(x + sx * w * 0.72, y - h * 0.62); X.lineTo(x + sx * w * 1.55, y + s * 0.01); X.stroke(); }
  // the dome
  const dome = () => { X.beginPath(); X.moveTo(x - w, y); X.bezierCurveTo(x - w, y - h * 0.78, x - w * 0.5, y - h, x, y - h); X.bezierCurveTo(x + w * 0.5, y - h, x + w, y - h * 0.78, x + w, y); X.closePath(); };
  dome(); const gr = X.createLinearGradient(x + side * w, y - h, x - side * w, y); gr.addColorStop(0, shade(col, 0.22)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, -0.42));
  X.fillStyle = gr; X.fill();
  X.save(); dome(); X.clip();
  // fly-sheet seams along the crossing poles
  X.strokeStyle = shade(col, -0.45); X.lineWidth = Math.max(0.6, s * 0.022);
  X.beginPath(); X.moveTo(x - w * 0.98, y); X.quadraticCurveTo(x - w * 0.15, y - h * 1.32, x + w * 0.62, y); X.stroke();
  X.beginPath(); X.moveTo(x - w * 0.62, y); X.quadraticCurveTo(x + w * 0.15, y - h * 1.32, x + w * 0.98, y); X.stroke();
  // hem band and the shaded underside
  X.fillStyle = shade(col, -0.55); X.fillRect(x - w, y - h * 0.09, w * 2, h * 0.09);
  // frost on the crown
  const fr = X.createRadialGradient(x + side * w * 0.2, y - h, 0, x + side * w * 0.2, y - h, w * 0.7); fr.addColorStop(0, 'rgba(255,255,255,0.35)'); fr.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = fr; X.fillRect(x - w, y - h, w * 2, h);
  X.restore();
  // door: a zipped arch, or open with a lit inside
  const dx = x - side * w * 0.12;
  X.beginPath(); X.moveTo(dx - w * 0.36, y); X.quadraticCurveTo(dx - w * 0.06, y - h * 1.05, dx + w * 0.3, y); X.closePath();
  if (o.door === 'open' || lit > 0) { X.fillStyle = '#1b1612'; X.fill(); if (lit > 0) { X.fillStyle = `rgba(255,186,104,${0.85 * lit})`; X.fill(); } }
  else { X.fillStyle = shade(col, -0.18); X.fill(); X.strokeStyle = shade(col, -0.55); X.lineWidth = Math.max(0.5, s * 0.014); X.beginPath(); X.moveTo(dx - w * 0.03, y - h * 0.5); X.lineTo(dx - w * 0.03, y); X.stroke(); }
  // stones holding the edge down
  X.fillStyle = '#6f6a63'; for (let k = 0; k < 5; k++) { const sx = x - w + k * w * 0.5, rs = s * (0.05 + 0.03 * _vh(k, Math.floor(x))); X.beginPath(); X.ellipse(sx, y - rs * 0.4, rs * 1.3, rs, 0, 0, 7); X.fill(); }
  X.restore();
  if (lit > 0) glow(x, y - h * 0.4, s * 1.8, 'rgba(255,186,110,0.4)', lit * a);
}
// a long canvas mess tent (ridge roof)
function messTent(x, y, s, o = {}) {
  const col = o.col || '#46607e', w = s * 2.4, h = s, a = o.a ?? 1, lit = o.lit || 0; if (a <= 0) return;
  X.save(); X.globalAlpha = a; X.lineJoin = 'round';
  X.fillStyle = 'rgba(24,28,40,0.35)'; X.beginPath(); X.ellipse(x, y + s * 0.03, w * 1.15, s * 0.12, 0, 0, 7); X.fill();
  X.fillStyle = shade(col, -0.25); X.fillRect(x - w, y - h * 0.55, w * 2, h * 0.55);                                            // wall
  X.beginPath(); X.moveTo(x - w * 1.06, y - h * 0.5); X.lineTo(x - w * 0.9, y - h); X.lineTo(x + w * 0.9, y - h); X.lineTo(x + w * 1.06, y - h * 0.5); X.closePath();
  const gr = X.createLinearGradient(0, y - h, 0, y - h * 0.5); gr.addColorStop(0, shade(col, 0.25)); gr.addColorStop(1, col); X.fillStyle = gr; X.fill();      // roof
  X.strokeStyle = shade(col, -0.45); X.lineWidth = Math.max(0.6, s * 0.02); for (let k = 1; k < 6; k++) { const px = x - w + k * w / 3; X.beginPath(); X.moveTo(px, y - h * 0.55); X.lineTo(px, y); X.stroke(); }
  X.fillStyle = lit > 0 ? `rgba(255,190,110,${0.3 + 0.6 * lit})` : '#1d1a17'; X.fillRect(x - w * 0.12, y - h * 0.46, w * 0.24, h * 0.46);   // door
  X.restore();
  if (lit > 0) glow(x, y - h * 0.4, s * 3, 'rgba(255,186,110,0.35)', lit * a);
}
// ── prayer flags: blue, white, red, green, yellow, on a sagging line ──
const PF = ['#2c5aa6', '#efece4', '#c23a2e', '#2f8a55', '#eec03a'];
function prayerFlags(x0, y0, x1, y1, sag, t, a = 1, sz = 1) {
  if (a <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.floor(L / (15 * sz))), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2;
  const P = u => [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1];
  X.save(); X.globalAlpha = a; X.strokeStyle = 'rgba(52,44,38,0.85)'; X.lineWidth = 0.8 * sz; X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo(cx, cy, x1, y1); X.stroke();
  for (let i = 1; i < n; i++) { const p = P(i / n), q = P((i + 0.7) / n), wv = Math.sin(t * 5.5 + i * 1.3) * 3 * sz, hh = 13 * sz;
    X.fillStyle = PF[i % 5]; X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(q[0], q[1]); X.lineTo(q[0] + wv * 1.4, q[1] + hh); X.lineTo(p[0] + wv, p[1] + hh); X.closePath(); X.fill();
    X.fillStyle = 'rgba(0,0,0,0.12)'; X.beginPath(); X.moveTo(p[0] + wv * 0.6, p[1] + hh * 0.6); X.lineTo(q[0] + wv, q[1] + hh * 0.6); X.lineTo(q[0] + wv * 1.4, q[1] + hh); X.lineTo(p[0] + wv, p[1] + hh); X.closePath(); X.fill(); }
  X.restore();
}
// the stone puja altar every Base Camp builds, flag lines running out from its pole
function chorten(x, y, s, t, a = 1) {
  if (a <= 0) return; X.save(); X.globalAlpha = a;
  X.fillStyle = 'rgba(24,28,40,0.35)'; X.beginPath(); X.ellipse(x, y, s * 0.5, s * 0.06, 0, 0, 7); X.fill();
  const tier = (w, h, yb, c0) => { const gr = X.createLinearGradient(x + w, yb - h, x - w, yb); gr.addColorStop(0, shade(c0, 0.2)); gr.addColorStop(1, shade(c0, -0.35)); X.fillStyle = gr; X.beginPath(); X.moveTo(x - w, yb); X.lineTo(x - w * 0.9, yb - h); X.lineTo(x + w * 0.9, yb - h); X.lineTo(x + w, yb); X.closePath(); X.fill(); };
  tier(s * 0.36, s * 0.14, y, '#8a847b'); tier(s * 0.26, s * 0.12, y - s * 0.14, '#9a948a'); tier(s * 0.15, s * 0.1, y - s * 0.26, '#a39d93');
  X.strokeStyle = '#5a4630'; X.lineWidth = s * 0.018; X.beginPath(); X.moveTo(x, y - s * 0.3); X.lineTo(x, y - s); X.stroke();
  X.restore();
  const top = [x, y - s * 0.98];
  prayerFlags(top[0], top[1], x - s * 2.6, y - s * 0.02, s * 0.12, t, a, s / 120); prayerFlags(top[0], top[1], x + s * 2.4, y + s * 0.01, s * 0.12, t + 1, a, s / 120);
  prayerFlags(top[0], top[1], x - s * 1.3, y + s * 0.06, s * 0.08, t + 2, a, s / 130); prayerFlags(top[0], top[1], x + s * 1.2, y + s * 0.05, s * 0.08, t + 3, a, s / 130);
}

// ═══════════════════════════════════════════════════════════════════════════
//  PLAYER — live playback with chapters, and the frame-render contract
//  (window.DUR / window.render(t) / window.READY) used for the MP4 export.
// ═══════════════════════════════════════════════════════════════════════════
(() => {
  const stage = document.getElementById('stage'), glc = document.getElementById('gl'), fx = document.getElementById('fx');
  const audio = document.getElementById('score'), Q = new URLSearchParams(location.search);
  let GLW = null, scale = 1, glScale = 1, live = false, playing = false, clock = 0, last = 0, muted = false, external = false;
  // —— the master edit: main film + challenge scenes (src/edit.json), joined by cloud wipes ——
  const SEGS = (() => { let m = 0; return EDIT.map(s => { const o = { ...s, m0: m, m1: m + (s.b - s.a) }; m = o.m1; return o; }); })();
  const DURM = SEGS[SEGS.length - 1].m1, WIPE = 1.2, SRC = { lab: PROTO_LAB, crev: PROTO_CREV };
  const editAt = tg => { let k = SEGS.length - 1; for (let i = 0; i < SEGS.length; i++) if (tg < SEGS[i].m1) { k = i; break; } return { s: SEGS[k], lt: SEGS[k].a + (tg - SEGS[k].m0) }; };
  const masterOf = t => { for (const s of SEGS) if (s.src === 'main' && t >= s.a - 1e-6 && t <= s.b + 1e-6) return s.m0 + (t - s.a);
    for (let i = 1; i < SEGS.length; i++) if (SEGS[i].src === 'main' && SEGS[i].a > t) return SEGS[i - 1].m0; return DURM; };
  const CHM = CHAPTERS.map(c => masterOf(c.t));
  window.DUR = DURM;

  function layout() {
    const w = external ? 1920 : innerWidth, h = external ? 1080 : innerHeight;
    const sw = Math.min(w, h * 16 / 9), sh = sw * 9 / 16;
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    const dpr = external ? 1 : Math.min(2, devicePixelRatio || 1);
    scale = sw * dpr / 1920;
    fx.width = Math.round(sw * dpr); fx.height = Math.round(sh * dpr);
    glc.width = Math.round(sw * dpr * glScale); glc.height = Math.round(sh * dpr * glScale);
  }
  function mainFrame(t) {
    t = clamp(t, 0, T.dur); glc.style.visibility = 'visible';
    const s = worldState(t);
    GLW.draw(s);
    const [, bl] = expoBlur(t);
    glc.style.filter = bl > 0.05 ? `blur(${(bl * (fx.width / 1920)).toFixed(2)}px)` : 'none';
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, fx.width, fx.height); X.setTransform(scale, 0, 0, scale, 0, 0);
    // letterbox hairlines (cinema frame)
    sPrologue(t, s); sBaseCamp(t, s); sGathering(t, s); sPipelines(t, s); sCamp1(t, s); sHazards(t, s); sRegs(t, s); sCarried(t, s); sSummit(t, s); sRoster(t); sFinale(t);
    sMarker(t);
    const blk = io(seg(t, T.dur - 1.4, T.dur)); if (blk > 0) { X.save(); X.globalAlpha = blk; X.fillStyle = '#000'; X.fillRect(0, 0, 1920, 1080); X.restore(); }
    // placeholder legend
    const la = 0.55 * (1 - seg(t, T.roster - 2, T.roster)) * seg(t, T.c1 + 1, T.c1 + 3);
    if (la > 0) text('[ ice-blue brackets ]  =  placeholder  ·  edit CONTENT in src/film.js', 1848, 1040, { font: F.mono(11), ls: 1, color: 'rgba(232,226,214,0.5)', align: 'right', a: la, noUnder: true });
  }
  function frame(tg) {
    tg = clamp(tg, 0, DURM); const e = editAt(tg);
    if (e.s.src === 'main') mainFrame(e.lt);
    else { glc.style.filter = 'none'; if (e.s.src === 'lab') glc.style.visibility = 'hidden'; SRC[e.s.src].frame(e.lt, glc, scale); }
    for (let i = 1; i < SEGS.length; i++) { const b = SEGS[i].m0; if (Math.abs(tg - b) < WIPE) cloudWipe((tg - b + WIPE) / (2 * WIPE)); }
  }
  // —— external (frame-by-frame) rendering ——
  window.render = (t) => {
    if (!external) { external = true; document.body.classList.add('render'); glScale = 1; layout(); }
    frame(t);
  };
  // —— live playback ——
  const ticks = document.getElementById('bar');
  CHAPTERS.forEach((c, i) => { if (!i) return; const d = document.createElement('div'); d.className = 'tick'; d.style.left = (CHM[i] / DURM * 100) + '%';
    d.innerHTML = `<span>${CARDS[i - 1].n} · ${c.name}</span>`; ticks.appendChild(d); });
  const fill = document.getElementById('fill'), time = document.getElementById('time');
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function setTime(t) { clock = clamp(t, 0, DURM); if (audio && audio.src) { try { audio.currentTime = clock; } catch (e) {} } }
  function play(on) { playing = on; if (audio && audio.src) { if (on) audio.play().catch(() => {}); else audio.pause(); } last = performance.now(); }
  function chapterIdx(t) { let k = 0; CHM.forEach((m, i) => { if (t >= m - 0.01) k = i; }); return k; }
  let fpsAcc = 0, fpsN = 0;
  function loop(now) {
    if (external) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (playing) {
      if (audio && audio.src && !audio.paused && Math.abs(audio.currentTime - clock) < 0.5) clock = audio.currentTime; else clock += dt;
      if (clock >= DURM) { clock = DURM; play(false); }
    }
    frame(clock);
    // adaptive resolution for the ray-marched world
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 1.2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0;
      const ns = fps < 26 ? Math.max(0.4, glScale - 0.1) : fps > 50 ? Math.min(1, glScale + 0.05) : glScale;
      if (ns !== glScale) { glScale = ns; layout(); } }
    fill.style.width = (clock / DURM * 100) + '%'; time.textContent = fmt(clock) + ' / ' + fmt(DURM);
    document.querySelectorAll('.tick').forEach((d, i) => d.classList.toggle('on', chapterIdx(clock) === i + 1));
    requestAnimationFrame(loop);
  }
  function start() { if (live) return; live = true; LIVE_HINT = true; document.getElementById('start').classList.add('gone'); glScale = 0.75; layout(); setTime(0); play(true); last = performance.now(); requestAnimationFrame(loop); }
  document.getElementById('start').addEventListener('click', start);
  ticks.addEventListener('click', e => { const r = ticks.getBoundingClientRect(); setTime((e.clientX - r.left) / r.width * DURM); });
  // deep dive: ↓ during a challenge scene opens its page; ↑ / Esc returns
  const deep = document.getElementById('deep'); let deepOpen = false;
  function openDeep(on) { if (on) { const s = editAt(clock).s; if (!SRC[s.src]) return; SRC[s.src].deep(); deep.scrollTop = 0; play(false); } else play(true);
    deepOpen = on; deep.classList.toggle('on', on); }
  deep.addEventListener('click', e => { if (e.target.closest('.close')) openDeep(false); });
  addEventListener('keydown', e => {
    if (!live) { if (e.key === ' ' || e.key === 'Enter') start(); return; }
    if (deepOpen) { if (e.key === 'ArrowUp' && deep.scrollTop < 4 || e.key === 'Escape') { e.preventDefault(); openDeep(false); } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); openDeep(true); return; }
    const k = chapterIdx(clock);
    if (e.key === ' ') { e.preventDefault(); play(!playing); }
    else if (e.key === 'ArrowRight') setTime(CHM[Math.min(CHM.length - 1, k + 1)]);
    else if (e.key === 'ArrowLeft') setTime(clock - CHM[k] > 2 ? CHM[k] : CHM[Math.max(0, k - 1)]);
    else if (e.key === 'Home') setTime(0);
    else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (e.key === 'm' || e.key === 'M') { muted = !muted; if (audio) audio.muted = muted; }
  });
  let idleT = 0; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => playing && document.body.classList.add('idle'), 2500); };
  addEventListener('mousemove', wake); addEventListener('keydown', wake);
  addEventListener('resize', () => { if (!external) layout(); });

  // —— boot ——
  X = fx.getContext('2d');
  GLW = makeGL(glc); WORLD = GLW; PGL = GLW; buildWorld(); PROTO_CREV.init(); PROTO_LAB.init();
  const fonts = ["300 20px 'Cormorant Garamond'", "italic 300 20px 'Cormorant Garamond'", "400 20px 'Cormorant Garamond'", "400 20px 'Jost'", "500 20px 'Jost'", "300 20px 'JetBrains Mono'"];
  Promise.all([...fonts.map(f => document.fonts.load(f)), loadPhotos()]).then(() => {
    layout();
    if (Q.has('t')) { window.render(+Q.get('t')); }
    else frame(PRO_OFF + 5.5);   // poster frame behind the start screen
    window.READY = true;
  });
})();

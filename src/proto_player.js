// ═══════════════════════════════════════════════════════════════════════════
//  PROTOTYPE PLAYER — live playback, beats, deep dive (↓), and the frame-render
//  contract (window.DUR / render(t) / READY). Each prototype defines PROTO =
//  { dur, beats: [[t, name]], gl, init(), frame(t, glCanvas, scale), deep(), poster }.
// ═══════════════════════════════════════════════════════════════════════════
(() => {
  const stage = document.getElementById('stage'), glc = document.getElementById('gl'), fx = document.getElementById('fx');
  const audio = document.getElementById('score'), Q = new URLSearchParams(location.search), deep = document.getElementById('deep');
  let scale = 1, glScale = 1, live = false, playing = false, clock = 0, last = 0, muted = false, external = false, deepOpen = false;
  window.DUR = PROTO.dur;
  function layout() {
    const w = external ? 1920 : innerWidth, h = external ? 1080 : innerHeight, sw = Math.min(w, h * 16 / 9), sh = sw * 9 / 16;
    stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
    const dpr = external ? 1 : Math.min(2, devicePixelRatio || 1); scale = sw * dpr / 1920;
    fx.width = Math.round(sw * dpr); fx.height = Math.round(sh * dpr); glc.width = Math.round(sw * dpr * glScale); glc.height = Math.round(sh * dpr * glScale);
  }
  window.render = t => { if (!external) { external = true; document.body.classList.add('render'); glScale = 1; layout(); } PROTO.frame(t, glc, scale); };
  const ticks = document.getElementById('bar');
  PROTO.beats.forEach(([bt, name], i) => { if (!i) return; const d = document.createElement('div'); d.className = 'tick'; d.style.left = (bt / PROTO.dur * 100) + '%'; d.innerHTML = `<span>${name}</span>`; ticks.appendChild(d); });
  const fill = document.getElementById('fill'), time = document.getElementById('time'), fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const beatIdx = t => { let k = 0; PROTO.beats.forEach(([bt], i) => { if (t >= bt - 0.01) k = i; }); return k; };
  function setTime(t) { clock = clamp(t, 0, PROTO.dur); if (audio && audio.src) { try { audio.currentTime = clock; } catch (e) {} } }
  function play(on) { playing = on; if (audio && audio.src) { if (on) audio.play().catch(() => {}); else audio.pause(); } last = performance.now(); }
  function openDeep(on) { deepOpen = on; deep.classList.toggle('on', on); if (on) { play(false); deep.scrollTop = 0; } else play(true); }
  let fpsAcc = 0, fpsN = 0;
  function loop(now) {
    if (external) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (playing) { if (audio && audio.src && !audio.paused && Math.abs(audio.currentTime - clock) < 0.5) clock = audio.currentTime; else clock += dt; if (clock >= PROTO.dur) { clock = PROTO.dur; play(false); } }
    PROTO.frame(clock, glc, scale);
    fpsAcc += dt; fpsN++; if (fpsAcc > 1.2) { const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; const ns = fps < 26 ? Math.max(0.4, glScale - 0.1) : fps > 50 ? Math.min(1, glScale + 0.05) : glScale; if (ns !== glScale) { glScale = ns; layout(); } }
    fill.style.width = (clock / PROTO.dur * 100) + '%'; time.textContent = fmt(clock) + ' / ' + fmt(PROTO.dur);
    document.querySelectorAll('.tick').forEach((d, i) => d.classList.toggle('on', beatIdx(clock) === i + 1));
    requestAnimationFrame(loop);
  }
  function start() { if (live) return; live = true; LIVE_HINT = true; document.getElementById('start').classList.add('gone'); glScale = 0.8; layout(); setTime(0); play(true); last = performance.now(); requestAnimationFrame(loop); }
  document.getElementById('start').addEventListener('click', start);
  ticks.addEventListener('click', e => { const r = ticks.getBoundingClientRect(); setTime((e.clientX - r.left) / r.width * PROTO.dur); });
  deep.addEventListener('click', e => { if (e.target.closest('.close')) openDeep(false); });
  addEventListener('keydown', e => {
    if (!live) { if (e.key === ' ' || e.key === 'Enter') start(); return; }
    if (deepOpen) { if (e.key === 'ArrowUp' && deep.scrollTop < 4 || e.key === 'Escape') { e.preventDefault(); openDeep(false); } return; }
    const k = beatIdx(clock);
    if (e.key === ' ') { e.preventDefault(); play(!playing); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); openDeep(true); }
    else if (e.key === 'ArrowRight') setTime(PROTO.beats[Math.min(PROTO.beats.length - 1, k + 1)][0]);
    else if (e.key === 'ArrowLeft') setTime(clock - PROTO.beats[k][0] > 2 ? PROTO.beats[k][0] : PROTO.beats[Math.max(0, k - 1)][0]);
    else if (e.key === 'Home') setTime(0);
    else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (e.key === 'm' || e.key === 'M') { muted = !muted; if (audio) audio.muted = muted; }
  });
  let idleT = 0; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => playing && document.body.classList.add('idle'), 2500); };
  addEventListener('mousemove', wake); addEventListener('keydown', wake); addEventListener('resize', () => { if (!external) layout(); });
  X = fx.getContext('2d'); if (PROTO.gl) { PGL = makeGL(glc); WORLD = PGL; } else glc.style.display = 'none'; PROTO.init();
  const fonts = ["300 20px 'Cormorant Garamond'", "italic 300 20px 'Cormorant Garamond'", "400 20px 'Cormorant Garamond'", "400 20px 'Jost'", "500 20px 'Jost'", "300 20px 'JetBrains Mono'", "400 20px 'JetBrains Mono'"];
  Promise.all([...fonts.map(f => document.fonts.load(f)), loadPhotos()]).then(() => {
    layout(); PROTO.deep();
    if (Q.has('t')) window.render(+Q.get('t')); else PROTO.frame(PROTO.poster, glc, scale);
    window.READY = true;
  });
})();

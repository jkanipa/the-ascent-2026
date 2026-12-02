// ═══════════════════════════════════════════════════════════════════════════
//  CONTENT — edit everything in [square brackets]. Brackets render in ice blue
//  on screen so the team can see what is still a placeholder.
// ═══════════════════════════════════════════════════════════════════════════
const CONTENT = {
  title: 'THE ASCENT', year: '2026',
  team: 'Plant Modeling  ·  SiL & HiL Infrastructure  ·  eDrive',
  teamSize: 18,
  milestones: [
    { camp: 'Camp 1', id: 'M1', text: '[Milestone 1 — e.g. unified plant-model library]' },
    { camp: 'Camp 2', id: 'M2', text: '[Milestone 2 — e.g. nightly System SiL regression]' },
    { camp: 'Camp 3', id: 'M3', text: '[Milestone 3 — e.g. HiL cluster commissioned]' },
    { camp: 'South Col', id: 'M4', text: '[Milestone 4 — e.g. release-gate automation]' },
    { camp: 'Summit', id: 'M5', text: '[Milestone 5 — e.g. platform qualified for SOP]' },
  ],
  problems: [
    { hz: 'Crevasse', text: '[Model fidelity gaps]' },
    { hz: 'Icefall', text: '[Toolchain & version churn]' },
    { hz: 'Thin air', text: '[HiL rig capacity]' },
    { hz: 'Whiteout', text: '[No end-to-end traceability]' },
    { hz: 'Avalanche', text: '[Cascading interface breaks]' },
    { hz: 'Jet stream', text: '[Real-time timing overruns]' },
  ],
  leader: {
    name: '[Expedition Lead — Name]', role: 'Expedition Lead',
    quote: '[One line from the kickoff: why we strengthen our systems before we climb.]',
    pillars: ['Reach every milestone', 'Strengthen our systems', 'Climb as one rope'],
  },
  campfire: '[A campfire moment — a story, a name, a date]',
  pipelines: [
    { name: 'Component SiL', stat: '[NN] models  ·  [NNN] runs / night', stages: ['Model', 'Build', 'Simulate', 'Verdict'] },
    { name: 'System SiL', stat: '[NN] variants  ·  [NN]% auto-verdict', stages: ['Integrate', 'Variants', 'Regress', 'Report'] },
    { name: 'Cluster HiL', stat: '[N] rigs  ·  [NN] h / week on rig', stages: ['Deploy', 'Real-time', 'Rig run', 'Sign-off'] },
    { name: 'Component HiL', stat: '[NN] benches  ·  [NN] ECUs', stages: ['Bench', 'I/O', 'Fault inject', 'Verdict'] },
  ],
  camp1Date: '[Month 2026]',
  fire: '[Incident — e.g. HiL rig outage two weeks before release]',
  storm: '[Disruption — e.g. late requirement change across eDrive variants]',
  taskForces: [
    { name: 'Task Force Alpha', mission: '[Mission — e.g. restore rig uptime]' },
    { name: 'Task Force Bravo', mission: '[Mission — e.g. re-baseline models]' },
    { name: 'Task Force Charlie', mission: '[Mission — e.g. protect the release]' },
  ],
  camp2Date: '[Month 2026]',
  hazards: [
    { name: 'Crevasse', kind: 'crevasse', mountain: 'A hidden gap under fresh snow.',
      eng: '[Plant model ≠ real eDrive behaviour — fidelity gap]', fix: '[Correlation against test-bench data]' },
    { name: 'Avalanche', kind: 'avalanche', mountain: 'One slip that takes the whole slope.',
      eng: '[One interface change breaks many benches at once]', fix: '[Interface contracts & gated merges]' },
    { name: 'Thin Air', kind: 'thinair', mountain: 'Every breath is rationed.',
      eng: '[Scarce HiL rig time, compute and licences]', fix: '[Rig scheduling & SiL-first strategy]' },
    { name: 'Whiteout', kind: 'whiteout', mountain: 'You cannot see the rope ahead.',
      eng: '[No traceability from requirement to verdict]', fix: '[Result dashboards & trace links]' },
    { name: 'Icefall', kind: 'icefall', mountain: 'The ground moves while you cross it.',
      eng: '[Toolchain versions & ECU software drops keep shifting]', fix: '[Pinned toolchains & release trains]' },
    { name: 'Jet Stream', kind: 'jet', mountain: 'Winds that leave no margin.',
      eng: '[Real-time step overruns and jitter on HiL]', fix: '[Model partitioning & timing budgets]' },
  ],
  regs: ['[Regulation / standard A]', '[Functional-safety evidence B]', '[Homologation test set C]', '[Customer audit D]', '[Internal assessment E]'],
  capability: '[NN]%', capabilityLabel: 'Requirements verified on platform',
  seal: '[Assessment name]',
  carried: [
    { n: '[NN]', label: 'Kaizens', icon: 'kaizen' },
    { n: '[N]', label: 'Patents filed', icon: 'patent' },
    { n: '[NN]', label: 'Team connects', icon: 'connect' },
    { n: '[NN]', label: 'Team activities', icon: 'flag' },
    { n: '18', label: 'Team spirit · one rope', icon: 'flame' },
  ],
  summitLine: 'We reached the summit — together.',
  thanks: 'Thank you, team of eighteen.',
  next: 'Next ascent · 2027 · [Name the next peak]',
};

// ═══════════════════════════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════════════════════════
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const io = x => x * x * (3 - 2 * x);
const io5 = x => x * x * x * (x * (x * 6 - 15) + 10);
const eo = x => 1 - Math.pow(1 - x, 3);
const eo5 = x => 1 - Math.pow(1 - x, 5);
const ei = x => x * x * x;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hsh = (i) => { const r = rng(i * 9301 + 49297); r(); return r(); };
// fade-in/hold/fade-out envelope
const env = (t, a, b, fi = 0.6, fo = 0.6) => Math.min(io(seg(t, a, a + fi)), 1 - io(seg(t, b - fo, b)));
// piecewise track: keys [[t, v], ...], eased between keys
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t < t1) { const u = io((t - t0) / (t1 - t0)); return Array.isArray(v0) ? mix3(v0, v1, u) : lerp(v0, v1, u); }
  }
  return keys[keys.length - 1][1];
}

// ═══════════════════════════════════════════════════════════════════════════
//  TIMELINE
// ═══════════════════════════════════════════════════════════════════════════
const T = {
  pro: 0, c1: 12, bcMile: 17, bcScan: 25, gather: 32, fire: 40, work: 47,
  c2: 51, pipes: 56, c1reach: 76,
  c3: 80, storm: 85, tf: 96, clear: 106,
  c4: 113, hz: 118, hzEach: 6, hzSum: 154,
  c5: 158, regs: 163, ready: 181,
  c6: 185, carry: 190,
  c7: 206, summit: 211, roster: 229, end: 241, dur: 249,
};
const PRO_OFF = 3.4;   // the 'old slide' intro runs before the prologue hairline
const CHAPTERS = [
  { t: T.pro, name: 'Prologue' }, { t: T.c1, name: 'Base Camp' }, { t: T.c2, name: 'Pipelines' }, { t: T.c3, name: 'Camp 1' },
  { t: T.c4, name: 'Camp 2' }, { t: T.c5, name: 'Camp 3' }, { t: T.c6, name: 'What we carried' }, { t: T.c7, name: 'Summit' },
];
const CARDS = [
  { t: T.c1, n: 'I', title: 'Base Camp', sub: 'Where we named the mountain', alt: '5,364 M' },
  { t: T.c2, n: 'II', title: 'The Pipelines', sub: 'Four ropes, fixed from Base Camp to Camp 1', alt: '5,364 → 6,065 M' },
  { t: T.c3, n: 'III', title: 'Camp One', sub: 'Fire, and then the storm', alt: '6,065 M' },
  { t: T.c4, n: 'IV', title: 'Camp Two', sub: 'What the mountain threw at us', alt: '6,400 M' },
  { t: T.c5, n: 'V', title: 'Camp Three', sub: 'The ice wall of regulations', alt: '7,162 M' },
  { t: T.c6, n: 'VI', title: 'What We Carried', sub: 'The weight that made us stronger', alt: '' },
  { t: T.c7, n: 'VII', title: 'The Summit', sub: 'The last ridge, at first light', alt: '8,849 M' },
];
const CARD_LEN = 5;
// lightning strikes (Camp 1 storm)
const BOLTS = [86.3, 88.7, 91.2, 92.0, 94.6, 98.4, 102.7];

// ═══════════════════════════════════════════════════════════════════════════
//  WORLD: route on the real surface, camera shots, environment tracks
// ═══════════════════════════════════════════════════════════════════════════
let WORLD = null;   // set once GL is ready
const CAMPS = { bc: [-3.0, 5.2], c1: [-2.2, 3.05], c2: [-1.0, 2.45], c3: [0.35, 1.35], sc: [0.45, 0.6], top: [-0.02, -0.06] };
function ground(x, z, lift = 0.012) { return [x, WORLD.height(x, z) + lift, z]; }
function catmull(pts, n) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(pts[pts.length - 1]); return out;
}
let ROUTE = null, ROUTE_IDX = null, ROPES = null;
function buildWorld() {
  const keys = ['bc', 'c1', 'c2', 'c3', 'sc', 'top'];
  const pts = catmull(keys.map(k => CAMPS[k]), 40);
  ROUTE = pts.map(([x, z]) => ground(x, z, 0.02));
  ROUTE_IDX = Object.fromEntries(keys.map((k, i) => [k, i * 40]));
  // four ropes from BC to C1, offset sideways and joined at both ends
  const a = CAMPS.bc, b = CAMPS.c1, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L;
  ROPES = [-1.5, -0.5, 0.5, 1.5].map((o, r) => {
    const out = []; for (let i = 0; i <= 120; i++) { const u = i / 120, w = Math.pow(1 - u, 0.9) * o * 0.24 + Math.sin(Math.PI * u) * o * 0.06 + Math.sin(u * 9 + r * 2) * 0.03 * Math.sin(Math.PI * u);
      out.push(ground(a[0] + dx * u + nx * w, a[1] + dz * u + nz * w, 0.02)); } return out; });
}
// camera shots: each [t0, t1, from, to] with from/to = [pos, tgt, fl]
const SHOTS = [
  [0, 12, [[-7.4, 2.05, 14.2], [0, 2.55, 0], 1.75], [[-6.1, 2.3, 11.6], [0, 2.75, 0], 1.75]],
  [12, 32, [[-5.3, 1.45, 11.2], [-1.0, 1.7, 1.0], 1.5], [[-5.0, 1.5, 10.4], [-0.9, 1.8, 1.0], 1.5]],
  [32, 51, [[-4.9, 1.0, 10.0], [-0.8, 2.2, 0], 1.5], [[-4.8, 1.05, 9.7], [-0.8, 2.3, 0], 1.5]],
  [51, 80, [[-3.6, 1.3, 6.75], [-1.75, 0.5, 3.3], 1.25], [[-3.5, 1.25, 6.5], [-1.75, 0.55, 3.2], 1.25]],
  [80, 106, [[-4.4, 1.05, 6.1], [-1.6, 0.95, 2.6], 1.4], [[-4.1, 1.1, 5.6], [-1.4, 1.0, 2.4], 1.4]],
  [106, 113, [[-4.6, 1.8, 6.2], [-1.0, 1.3, 1.8], 1.45], [[-4.2, 2.0, 5.5], [-0.8, 1.5, 1.6], 1.45]],
  [113, 158, [[-3.2, 2.3, 5.0], [0, 3.0, 0], 1.6], [[-2.8, 2.4, 4.4], [0, 3.1, 0], 1.6]],
  [158, 185, [[-1.6, 2.25, 5.6], [0.7, 2.2, 1.5], 1.5], [[-1.3, 2.35, 5.1], [0.7, 2.3, 1.5], 1.55]],
  [185, 206, [[-9.5, 3.2, 11.5], [0, 2.5, 0], 1.7], [[-8.8, 3.1, 10.6], [0, 2.6, 0], 1.7]],
  [206, 232, [[-5.6, 1.9, 7.4], [0, 3.1, 0], 1.6], [[-2.3, 4.25, 3.0], [0, 3.75, 0], 1.6]],
  [232, 249, [[-2.3, 4.25, 3.0], [0, 3.75, 0], 1.6], [[-3.1, 4.6, 4.1], [0, 3.6, 0], 1.6]],
];
const sunDir = (az, el) => { const c = Math.cos(el); return [Math.cos(az) * c, Math.sin(el), Math.sin(az) * c]; };
const ENV = {
  day:   [[0, .14], [12, .18], [40, .14], [51, .45], [80, .4], [106, .5], [113, .62], [158, .7], [185, .28], [206, .22], [214, .38], [226, .6], [236, .62]],
  storm: [[84, 0], [86, 1], [100, .85], [106, .55], [110, 0]],
  cloud: [[0, .7], [12, 0], [51, .2], [78, .2], [84, 0], [108, 0], [113, .9], [158, .5], [185, .8], [206, .95]],
  cloudH:[[0, .75], [51, .45], [113, 1.4], [158, 1.2], [185, 1.0], [206, 1.55]],
  stars: [[0, 1], [10, .6], [12, 1], [51, .1], [80, 0], [185, .7], [206, .6], [216, 0]],
  fog:   [[0, .010], [51, .014], [80, .02], [113, .012], [206, .010]],
  sunAz: [[0, -0.7], [51, -0.4], [113, -0.2], [158, 0.05], [185, -0.9], [206, -0.85], [236, -0.75]],
  sunEl: [[0, -0.15], [51, 0.25], [113, 0.45], [158, 0.22], [185, -0.02], [206, -0.12], [216, 0.0], [232, 0.1]],
};
// exposure + blur: chapter cards and overlay-heavy scenes sink the world back
function expoBlur(t) {
  let ex = 1.0, bl = 0;
  ex *= 0.12 + 0.88 * io(seg(t, PRO_OFF + 1.0, PRO_OFF + 6.0));                          // the world fades up after the hairline
  for (const c of CARDS) { const k = env(t, c.t - 0.4, c.t + CARD_LEN, 0.9, 1.1); ex *= 1 - 0.55 * k; bl = Math.max(bl, 7 * k); }
  const dim = (a, b, e, b2) => { const k = env(t, a, b, 1.0, 1.0); ex *= 1 - e * k; bl = Math.max(bl, b2 * k); };
  dim(T.gather, T.fire - 0.3, 0.55, 9);
  dim(T.tf, T.clear, 0.35, 5);
  dim(T.hz, T.hzSum + 4, 0.5, 8);
  dim(T.carry, T.c7, 0.55, 9);
  dim(T.roster, T.dur + 2, 0.72, 10);
  ex *= 1 - 0.5 * track(ENV.storm, t);
  ex *= 1 - io(seg(t, T.dur - 2.5, T.dur));
  return [ex, bl];
}
function camAt(t) {
  let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x;
  const u = io5(seg(t, s[0], s[1])) * 0.7 + seg(t, s[0], s[1]) * 0.3;
  const c = { pos: mix3(s[2][0], s[3][0], u), tgt: mix3(s[2][1], s[3][1], u), fl: lerp(s[2][2], s[3][2], u) };
  // storm handheld
  const sk = track(ENV.storm, t) * 0.012;
  if (sk > 0) { c.pos = [c.pos[0] + Math.sin(t * 13.1) * sk + Math.sin(t * 29.7) * sk * 0.5, c.pos[1] + Math.sin(t * 17.3) * sk, c.pos[2]]; }
  return c;
}
let flashAt = 0;
function lightning(t) {
  let f = 0; for (const b of BOLTS) { const d = t - b; if (d >= 0 && d < 0.6) f = Math.max(f, Math.exp(-d * 9) * (d < 0.08 ? 1 : 0.6 + 0.4 * Math.sin(d * 60))); }
  return clamp(f);
}
function worldState(t) {
  const c = camAt(t);
  const fireGlow = env(t, T.fire - 0.5, T.c2 - 0.5, 1.5, 1.5);
  return {
    t, cam: c.pos, tgt: c.tgt, fl: c.fl,
    sun: sunDir(track(ENV.sunAz, t), track(ENV.sunEl, t)),
    day: track(ENV.day, t), storm: track(ENV.storm, t), flash: lightning(t),
    cloud: track(ENV.cloud, t), cloudH: track(ENV.cloudH, t), stars: track(ENV.stars, t), fog: track(ENV.fog, t),
    expo: expoBlur(t)[0] * 1.15, glow: fireGlow, glowP: ground(...CAMPS.bc, 0.05), glowC: [1.0, 0.45, 0.15],
  };
}
// world → screen (1920×1080 logical), same camera math as the shader
function proj(p, s) {
  const f = norm(sub(s.tgt, s.cam)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), d = sub(p, s.cam);
  const z = dot(d, f); if (z <= 0.01) return null;
  const x = dot(d, r) / z * s.fl, y = dot(d, u) / z * s.fl;
  return { x: 960 + x * 1080, y: 540 - y * 1080, z };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
// terrain skyline as seen from the camera (for the opening hairline)
function skyline(s, step = 8) {
  const out = [];
  const f = norm(sub(s.tgt, s.cam)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  for (let px = 0; px <= 1920; px += step) {
    const ux = (px - 960) / 1080; const dir = norm([f[0] * s.fl + r[0] * ux, 0, f[2] * s.fl + r[2] * ux]);
    let best = 1080;
    for (let d = 0.3; d < 30; d *= 1.02) {
      const x = s.cam[0] + dir[0] * d, z = s.cam[2] + dir[2] * d; if (Math.abs(x) > 15 || Math.abs(z) > 15) break;
      const pp = proj([x, WORLD.height(x, z), z], s); if (pp && pp.y < best) best = pp.y;
    }
    out.push([px, best]);
  }
  return out;
}

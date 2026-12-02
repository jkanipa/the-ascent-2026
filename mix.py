#!/usr/bin/env python3
"""Score + foley for The Ascent, synthesised from the same timeline as the picture.
Run with lemo-opuscar's venv:  $LIB/.venv/bin/python mix.py   ->  out/mix.wav
"""
import os, sys, pathlib
import numpy as np, soundfile as sf
LIB = os.environ.get("LIB", str(pathlib.Path(__file__).resolve().parent.parent / "repos" / "lemo-opuscar"))
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx
from sfx import SR, add, bp, lp, hp, noise, brown, thump, ding, whoosh, rumble, click, compress, limit

DUR = 249.0
N = int(DUR * SR)
L = np.zeros((2, N))
t = np.arange(N) / SR
rng = np.random.default_rng(7)

# timeline (mirrors src/film.js T)
T = dict(c1=12, bcMile=17, bcScan=25, gather=32, fire=40, work=47, c2=51, pipes=56, c1reach=76, c3=80, storm=85, tf=96,
         clear=106, c4=113, hz=118, hzSum=154, c5=158, regs=163, ready=181, c6=185, carry=190, c7=206, summit=211, roster=229, end=241)
CARDS = [12, 51, 80, 113, 158, 185, 206]
BOLTS = [86.3, 88.7, 91.2, 92.0, 94.6, 98.4, 102.7]
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def envk(keys):
    ks = np.array(keys, float)
    return np.interp(t, ks[:, 0], ks[:, 1])

def tone(freqs, d, harm=10, bright=0.6, det=0.0018, att=2.0, rel=3.0):
    """soft additive 'bowed' tone (several detuned voices), returns stereo"""
    n = int(d * SR); tt = np.arange(n) / SR; out = np.zeros((2, n))
    for f in freqs:
        for v, (dt, pan) in enumerate([(-det, -0.6), (0, 0), (det, 0.6)]):
            ph = rng.random() * 6.28; s = np.zeros(n)
            for h in range(1, harm + 1):
                if f * h > 9000: break
                s += np.sin(2 * np.pi * f * (1 + dt) * h * tt + ph * h + 0.3 * np.sin(2 * np.pi * 0.17 * tt + h)) * (bright ** (h - 1)) / h
            out[0] += s * (1 - pan) / 2; out[1] += s * (1 + pan) / 2
    e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, (d - tt) / rel))
    return out * e / max(1, len(freqs)) * 0.5

def put(x, at, g=1.0):
    i = int(at * SR); j = min(N, i + x.shape[-1])
    if j > i: L[:, i:j] += x[:, : j - i] * g

def bell(f, v=1.0, d=5.0, pan=0.0):
    n = int(d * SR); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * tt + 2.2 * np.exp(-tt * 2.5) * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * 1.1)
         + 0.35 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 2.6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 4))
    s *= v * 0.25 * np.minimum(1, tt / 0.004)
    return np.stack([s * (1 - pan) / 2, s * (1 + pan) / 2])

# ── 1. drone (D) under everything, breathing ──
dr = tone([mtof(38), mtof(45)], DUR, harm=8, bright=0.5, att=6, rel=5)
drone_env = envk([[0, .0], [2.4, .0], [3.4, .55], [12, .6], [51, .45], [84, .7], [106, .5], [113, .4], [158, .45], [185, .5], [203, .3], [205.5, .04], [210, .4], [232, .55], [241, .6], [246, .45], [249, 0]])
L += dr * drone_env * 0.9

# ── 2. harmony: chord pads per section ──
Dm, Bb, F, C, Gm, A, D, G, Eb = [50, 57, 62, 65], [46, 58, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64], [55, 58, 62, 67], [57, 61, 64, 69], [50, 57, 62, 66], [55, 59, 62, 67], [51, 58, 63, 67]
prog = [(4, Dm), (12, Bb), (20, F), (28, C), (36, Dm), (44, Bb), (51, F), (58, C), (65, Dm), (72, Bb), (80, Dm), (85, Eb), (92, Dm), (99, Eb),
        (106, Bb), (113, F), (121, C), (129, Dm), (137, Bb), (145, F), (153, C), (158, Gm), (166, Bb), (174, C), (181, A), (185, Dm), (192, Bb), (199, F), (203.5, None),
        (211, D), (217, G), (223, A), (229, D), (234, G), (238, A), (241, D), (249, None)]
pad_env = envk([[0, 0], [2.9, 0], [4.4, .35], [12, .5], [84, .5], [86, .7], [106, .55], [158, .6], [181, .7], [185, .5], [202, .4], [204, .0], [211, .3], [222, .9], [232, 1.0], [241, .95], [246, .6], [249, 0]])
for (a, ch), (b, _) in zip(prog, prog[1:]):
    if ch is None: continue
    x = tone([mtof(m) for m in ch], b - a + 2.5, harm=7, bright=0.45, att=2.2, rel=2.6)
    put(x, a, 0.55)
pad_mask = pad_env.copy()
# (pads were added into L directly; apply the section envelope by mixing a separate buffer would be cleaner — keep L as bus)
L *= np.clip(pad_mask * 0.6 + drone_env * 0.4 + 0.05, 0, 1.2)

# ── 3. pulse: frame drum during pipelines, storm, hazards ──
def drum_hits(a, b, bpm, v, pattern=(1, 0, .55, 0)):
    beat = 60 / bpm; k = 0; x = a
    while x < b:
        w = pattern[k % len(pattern)]
        if w: add(L, thump(v * w, f=58 + 6 * (k % 2)), x, 0.9, -0.1 + 0.2 * (k % 2))
        k += 1; x += beat / 2
drum_hits(56.4, 76, 72, .45)
drum_hits(85.2, 106, 96, .9, (1, 0, .6, .4, 1, 0, .6, 0))
drum_hits(118, 154, 72, .32, (1, 0, 0, 0))
drum_hits(163, 175, 72, .35, (1, 0, .4, 0))
drum_hits(213, 231, 64, .5, (1, 0, 0, 0, .6, 0, 0, 0))

# ── 4. bells on every gold event ──
def bells(at, notes, v=.8, gap=.11):
    for i, m in enumerate(notes): put(bell(mtof(m), v, pan=(-0.4 + 0.8 * i / max(1, len(notes) - 1))), at + i * gap)
bells(7.4, [74, 81, 86], .7, .35)
for c in CARDS: bells(c + 0.45, [81, 86], .55, .25)
for i in range(4): bells(56.4 + i * 4.2 + 3.0, [74 + [0, 2, 5, 7][i]], .6)
bells(76.0, [74, 78, 81, 86], .7, .12)
for i in range(6): bells(118 + i * 6 + 4.0, [86, 93], .45, .14)
bells(174.0, [62, 69, 74, 78, 81], 1.0, .07)
for i in range(5): bells(191 + i * 1.3, [81 + [0, 2, 4, 5, 7][i]], .5)
bells(218.2, [62, 66, 69, 74, 78, 81, 86], 1.0, .09)
for k in range(18): bells(229 + 1.6 + k * 0.22, [[74, 76, 78, 81, 83, 86][k % 6] + (12 if k >= 12 else 0)], .35)
bells(241.4, [62, 69, 74, 78, 81, 86], .9, .14)
# the old slide: a flat office 'click' per bullet, then the gold cut
for i in range(5): add(L, click(1.0, .35), 0.15 + i * 0.22, 0.4)
add(L, whoosh(.6, .9), 2.3, 0.7)
put(bell(mtof(86), 1.0, 6.0), 2.4, 0.9); put(bell(mtof(93), .7, 6.0, .3), 2.45, 0.7)
add(L, thump(1.0, f=40), 2.9, 1.0); add(L, rumble(3.0, .8), 2.95, 0.7)

# ── 5. foley ──
wind = hp(lp(brown(DUR), 900), 60); wind /= np.abs(wind).max()
wind_env = envk([[0, 0], [2.9, 0], [4, .25], [12, .35], [40, .2], [51, .2], [84, .3], [86, 1.0], [104, .8], [110, .2], [113, .25], [185, .2], [203, .1], [205.5, .02], [211, .3], [241, .15], [249, 0]])
L[0] += wind * wind_env * 0.22; L[1] += np.roll(wind, 2400) * wind_env * 0.22
gust = bp(noise(DUR), 300, 2500); gust /= np.abs(gust).max()
L += np.stack([gust, np.roll(gust, 1200)]) * envk([[84, 0], [86, .25], [104, .2], [108, 0]]) * 0.15
for b in BOLTS:
    add(L, sfx.crash(1.0) * 0.6, b, 0.6, rng.uniform(-.5, .5)); add(L, rumble(3.0, 1.0), b + 0.15, 0.9)
# fire crackle (campfire + camp 1 fire)
for a, b, dens in [(40.5, 50.5, 14), (85.5, 97.5, 20)]:
    for x in np.sort(rng.uniform(a, b, int((b - a) * dens))):
        add(L, click(rng.uniform(.5, 1.6), rng.uniform(.1, .45)), x, 0.35, rng.uniform(-.6, .6))
fireb = lp(noise(DUR), 500); fireb /= np.abs(fireb).max()
L += np.stack([fireb, fireb]) * envk([[40, 0], [41.5, .2], [49, .2], [51, 0], [85, 0], [86, .35], [96, .3], [99, 0]]) * 0.25
# whooshes on transitions, hazards and rope fixes
for c in CARDS: add(L, whoosh(1.0, .7), c - 0.35, 0.5)
for i in range(6): add(L, whoosh(.6, .5), 118 + i * 6 - 0.2, 0.35, (-1) ** i * .4)
for i in range(4): add(L, whoosh(.5, .4), 56.4 + i * 4.2, 0.3, .3)
add(L, thump(1.0, f=48), 174.0, 1.0)                      # the seal
add(L, thump(0.9, f=52), 218.2, 0.9)                      # the flag
for i in range(18): add(L, click(2.2, .25), 211.5 + i * 0.32, 0.25, -.5 + i / 18)   # footsteps on the last ridge

# ── master ──
L = np.nan_to_num(L)
L[0] = compress(L[0], thr=.3, ratio=3); L[1] = compress(L[1], thr=.3, ratio=3)
fade = np.minimum(1, t / 0.5) * np.minimum(1, np.maximum(0, (DUR - t) / 3.0))
L *= fade
L = L / max(1e-9, np.abs(L).max()) * 0.85
out = pathlib.Path(__file__).resolve().parent / "out" / "mix.wav"
out.parent.mkdir(exist_ok=True)
sf.write(out, L.T.astype(np.float32), SR)
print("wrote", out)

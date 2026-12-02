#!/usr/bin/env python3
"""Score + foley for the Crevasse prototype, synthesised from the same timeline as src/proto_crevasse.js (PT).
Run with lemo-opuscar's venv:  $LIB/.venv/bin/python proto_mix.py   ->  out/proto_mix.wav
"""
import os, sys, pathlib
import numpy as np, soundfile as sf
LIB = os.environ.get("LIB", str(pathlib.Path(__file__).resolve().parent.parent / "repos" / "lemo-opuscar"))
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
from sfx import SR, add, bp, lp, hp, noise, brown, thump, whoosh, rumble, crash, click, compress

PT = dict(dur=46, wipeIn=6.0, swap=7.3, walk0=7.6, walkEnd=12.2, crack=12.3, head=13.4, ladder=15.0, place=16.6, placed=18.0, cross=18.4,
          cut=22.6, morph=23.9, chart=25.0, close=28.4, closed=30.2, panel=31.2, exit=41.6, swap2=42.8)
N = int(PT['dur'] * SR); B = np.zeros((N, 2)); t = np.arange(N) / SR; rng = np.random.default_rng(3)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
envk = lambda keys: np.interp(t, *np.array(keys, float).T)

def pad(notes, a, b, g=1.0, bright=0.5, att=1.5, rel=2.0):
    n = int((b - a) * SR); tt = np.arange(n) / SR; out = np.zeros((n, 2))
    for m in notes:
        f = mtof(m)
        for dt, ch in [(-0.002, 0), (0.002, 1), (0, 0), (0, 1)]:
            s = sum(np.sin(2 * np.pi * f * (1 + dt) * h * tt + rng.random() * 6) * bright ** (h - 1) / h for h in range(1, 7))
            out[:, ch] += s
    e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, ((b - a) - tt) / rel))
    out *= (e * g * 0.05 / len(notes))[:, None]; i = int(a * SR); B[i:i + n] += out[:N - i]

def bell(f, at, v=1.0, pan=0.0, d=4.0):
    n = int(d * SR); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * tt + 2.0 * np.exp(-tt * 2.5) * np.sin(2 * np.pi * f * 3.5 * tt)) * np.exp(-tt * 1.2)
         + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 2.8)) * np.minimum(1, tt / 0.004)
    add(B, s * 0.22 * v, at, pan=pan)

def crunch(at, v=1.0, pan=0.0):   # boot in snow
    d = 0.11; x = bp(noise(d), 500, 3500) * np.exp(-np.arange(int(d * SR)) / SR * 30) * (0.6 + 0.4 * rng.random())
    add(B, x * 0.18 * v, at, pan=pan)

def clank(at, v=1.0, pan=0.0):    # aluminium ladder
    d = 0.9; tt = np.arange(int(d * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(523, 7), (1187, 9), (1893, 12), (2741, 16)])
    s += bp(noise(d), 1500, 6000) * np.exp(-tt * 40) * 2
    add(B, s * 0.08 * v, at, pan=pan)

# ── wind bed (always), stronger outside ──
w = lp(brown(PT['dur']), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t) ** 2)
wind = w * envk([[0, 0], [1.5, .5], [7, .55], [12, .35], [22.6, .3], [24, .05], [31, .1], [41.6, .3], [44, .5], [46, 0]]) * 0.25
B[:, 0] += wind; B[:, 1] += np.roll(wind, 2400)

# ── harmony ──
pad([38, 45, 50, 57], 0, 8.5, g=1.2, att=2.5)                            # D, open, ascending
pad([50, 57, 62, 65], 7.0, 12.6, g=1.0)                                  # Dm, the walk
pad([46, 53, 58, 61, 63], 12.6, 22.9, g=1.4, bright=0.6, att=0.8)        # tension after the crack
pad([38, 45], 12.3, 23.5, g=1.6, bright=0.4, att=0.3)
pad([50, 56, 62, 65], 23.9, 28.6, g=1.3, att=1.2)                        # the gap: unresolved
pad([50, 57, 62, 66, 69], 28.4, 41.8, g=1.3, bright=0.55, att=1.5)       # D major: the fix
pad([43, 50, 55, 59, 62], 41.6, 46, g=1.2, att=1.2)                      # G: onward

# ── foley along the picture ──
add(B, whoosh(1.4, 1.0), PT['wipeIn'] + 0.6, gain=0.5)
add(B, whoosh(1.4, 1.0), PT['exit'] + 0.5, gain=0.5)
for k in range(6):                                                       # the walk in
    for st in np.arange(PT['walk0'] - 0.2, PT['walkEnd'] - 0.1 * k, 0.449):
        crunch(st + k * 0.07, 0.8 - k * 0.08, pan=-0.5 + k * 0.08)
x = hp(noise(0.7), 1200) * np.linspace(0, 1, int(0.7 * SR)) ** 2         # the snow bridge creaks
add(B, x * 0.05, PT['crack'] - 0.7)
add(B, crash(1.0), PT['crack'], gain=0.7, pan=0.25); add(B, thump(1.0, 48), PT['crack'], gain=0.9); add(B, rumble(2.4, 1.0), PT['crack'], gain=0.6)
for i in range(14): add(B, bp(noise(0.08), 2000, 7000) * np.exp(-np.arange(int(0.08 * SR)) / SR * 50), PT['crack'] + 0.2 + rng.random() * 1.3, gain=0.05, pan=0.3)
clank(PT['ladder'] + 0.1, 0.7, -0.1); clank(PT['place'] + 0.3, 0.5, 0.1); clank(PT['placed'] - 0.05, 1.0, 0.2); add(B, thump(0.5, 90), PT['placed'] - 0.05, gain=0.4)
for k in range(6):                                                       # across the ladder
    tc = PT['cross'] + 0.55 * k
    for j, st in enumerate(np.arange(tc, tc + 1.7, 0.449)):
        frac = (st - tc) / 1.7
        if 0.22 < frac < 0.6: clank(st, 0.25, 0.1)
        else: crunch(st, 0.6, pan=-0.2 + frac * 0.6)
bell(mtof(74), PT['cross'] + 2.8 + 0.2, 0.35, 0.4)                       # the last one across
add(B, whoosh(1.3, 1.2), PT['cut'] - 0.1, gain=0.7)                       # the push into the crack
add(B, thump(1.0, 38), PT['morph'], gain=1.0); add(B, rumble(1.6, 0.8), PT['morph'], gain=0.3)
for i in range(10): add(B, click(1.6, 0.6), PT['chart'] - 0.4 + i * 0.09, gain=0.15)   # grid ticks in
x = np.sin(2 * np.pi * np.cumsum(np.linspace(300, 1400, int(1.8 * SR))) / SR) * np.linspace(0, 1, int(1.8 * SR)) ** 2   # rising shimmer as the gap seals
add(B, x * 0.04, PT['close'])
for m, p in [(62, -0.3), (66, 0.0), (69, 0.3), (74, 0.1)]: bell(mtof(m + 12), PT['closed'] + 0.05, 0.6, p)
r0 = PT['panel'] + 0.3
for i, m in enumerate([69, 71, 73, 74]): bell(mtof(m + 12), r0 + 1.4 + i * 1.1, 0.35, -0.4 + i * 0.27)
for i in range(5): bell(mtof(81 + [0, 2, 4, 7, 9][i]), r0 + 6.0 + 0.15 * i, 0.2, -0.5 + i * 0.25)
bell(mtof(62), PT['swap2'] + 0.6, 0.5, 0); bell(mtof(69), PT['swap2'] + 0.65, 0.35, 0.3)

B[:, 0] = compress(B[:, 0], thr=.3, ratio=3); B[:, 1] = compress(B[:, 1], thr=.3, ratio=3)
B *= np.minimum(1, np.maximum(0, (PT['dur'] - t) / 1.2))[:, None]
B /= max(1e-9, np.abs(B).max()) / 0.9
out = pathlib.Path(__file__).resolve().parent / "out" / "proto_mix.wav"; out.parent.mkdir(exist_ok=True)
sf.write(out, B.astype(np.float32), SR); print("wrote", out)

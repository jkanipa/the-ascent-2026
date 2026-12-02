#!/usr/bin/env python3
"""Score + foley for the Lab-move prototype, synthesised from the same timeline as src/proto_lab.js (LT).
Run with lemo-opuscar's venv:  $LIB/.venv/bin/python lab_mix.py   ->  out/lab_mix.wav
"""
import os, sys, pathlib
import numpy as np, soundfile as sf
LIB = os.environ.get("LIB", str(pathlib.Path(__file__).resolve().parent.parent / "repos" / "lemo-opuscar"))
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
from sfx import SR, add, bp, lp, hp, noise, brown, thump, whoosh, rumble, crash, click, compress

LT = dict(dur=63, build0=1.0, build1=7.4, lights1=7.5, sign=9.0, tear0=10.6, tear1=12.6, haul0=13.0, haul1=19.4, bBuild0=19.4, bBuild1=22.6, cheerB=22.8,
          crack0=24.4, tilt0=25.6, tilt1=27.6, tag=27.4, shrug=28.4, dem0=30.2, dem1=32.6, ret0=33.2, ret1=39.2, help0=36.4, rebuild0=40.0, rebuild1=43.6,
          v2=43.2, cheerA=44.4, head=40.4, cut=46.6, morph=48.2, chart=49.6, panel=53.6)
N = int(LT['dur'] * SR); B = np.zeros((N, 2)); t = np.arange(N) / SR; rng = np.random.default_rng(5)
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

def tap(at, v=1.0, pan=0.0):      # hammer on wood/metal
    d = 0.16; tt = np.arange(int(d * SR)) / SR
    s = (np.sin(2 * np.pi * 820 * tt) * np.exp(-tt * 40) + 0.5 * bp(noise(d), 1500, 5000) * np.exp(-tt * 70)) * (0.7 + 0.3 * rng.random())
    add(B, s * 0.12 * v, at, pan=pan)

def scrape(a, b, g=1.0):          # sled runners on snow
    x = bp(noise(b - a), 300, 1800); n = len(x); x = x * (0.6 + 0.4 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 0.9)))
    e = np.minimum(1, np.arange(n) / SR / 0.6) * np.minimum(1, (b - a - np.arange(n) / SR) / 0.6); add(B, x * e * 0.05 * g, a)

# wind bed
w = lp(brown(LT['dur']), 800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.09 * t) ** 2)
wind = w * envk([[0, 0], [1.5, .35], [24, .3], [30, .45], [33, .3], [46.6, .25], [48.5, .04], [53, .08], [61, .1], [63, 0]]) * 0.25
B[:, 0] += wind; B[:, 1] += np.roll(wind, 2400)

# harmony
pad([50, 57, 62, 66], 0, 9.5, g=1.0, att=2.5)                 # D: hopeful start
pad([55, 59, 62, 67], 8.0, 13.2, g=1.0)                       # G: the news
pad([50, 57, 62, 66, 69], 12.8, 24.6, g=1.1)                  # D: the move, the new place
pad([46, 53, 58, 61], 24.2, 33.6, g=1.4, bright=0.6, att=0.8) # Bb minor-ish: trouble
pad([38, 45], 25.6, 33.0, g=1.4, bright=0.4, att=0.5)
pad([43, 50, 55, 59], 33.0, 40.2, g=1.1, att=1.5)             # G: coming home
pad([50, 57, 62, 66, 69, 74], 39.8, 47.2, g=1.3, att=1.0)     # D: rebuilt, stronger
pad([47, 54, 59, 62], 47.0, 53.8, g=1.1, att=1.2)             # Bm: the cost
pad([50, 57, 62, 66, 69], 53.4, 63, g=1.2, att=1.5)           # D: the story

# foley
for k, at in enumerate(np.arange(LT['build0'] + 0.3, LT['build1'] - 0.2, 0.52)): tap(at, 1.0, -0.2)
bell(mtof(74), LT['lights1'], 0.5, 0.1); bell(mtof(78), LT['lights1'] + 0.12, 0.35, 0.3)
add(B, thump(0.4, 120), LT['sign'], gain=0.3)
for at in np.arange(LT['tear0'] + 0.2, LT['tear1'], 0.6): tap(at, 0.7, -0.1)
for i in range(3): add(B, thump(0.6, 90), LT['tear0'] + 0.9 + i * 0.55, gain=0.35)
scrape(LT['haul0'], LT['haul1'])
for at in np.arange(LT['bBuild0'] + 0.5, LT['bBuild1'] - 0.3, 0.38): tap(at, 0.6, 0.2)
for m in [69, 74, 78]: bell(mtof(m + 12), LT['bBuild1'] + 0.1, 0.35, 0.2)
x = hp(noise(1.6), 900) * np.linspace(0, 1, int(1.6 * SR)) ** 2; add(B, x * 0.05, LT['crack0'])           # creaking
add(B, rumble(2.2, 0.8), LT['tilt0'], gain=0.5); add(B, thump(0.8, 55), LT['tilt0'] + 0.2, gain=0.6)
add(B, thump(1.0, 160), LT['tag'], gain=0.4); add(B, click(0.8, 1.0), LT['tag'], gain=0.3)                  # the stamp
add(B, crash(1.0), LT['dem0'] + 0.4, gain=0.6); add(B, rumble(2.8, 1.0), LT['dem0'] + 0.3, gain=0.7)
for i in range(12): add(B, crash(0.4), LT['dem0'] + 0.5 + i * 0.17, gain=0.12, pan=-0.4 + 0.07 * i)
scrape(LT['ret0'], LT['ret1'], 0.8)
for at in np.arange(LT['rebuild0'] + 0.2, LT['rebuild1'], 0.27): tap(at, 0.7, rng.uniform(-0.5, 0.5))
for m, p in [(62, -0.3), (66, 0.0), (69, 0.3), (74, 0.1)]: bell(mtof(m + 12), LT['rebuild1'] + 0.3, 0.6, p)
add(B, whoosh(1.3, 1.1), LT['cut'] + 0.2, gain=0.6); add(B, thump(0.9, 40), LT['morph'], gain=0.8)
for i in range(10): add(B, click(1.6, 0.6), LT['chart'] - 0.4 + i * 0.09, gain=0.15)
r0 = LT['panel'] + 0.3
for i, m in enumerate([69, 71, 73, 74]): bell(mtof(m + 12), r0 + 1.4 + i * 1.1, 0.35, -0.4 + i * 0.27)

B[:, 0] = compress(B[:, 0], thr=.3, ratio=3); B[:, 1] = compress(B[:, 1], thr=.3, ratio=3)
B *= np.minimum(1, np.maximum(0, (LT['dur'] - t) / 1.2))[:, None]
B /= max(1e-9, np.abs(B).max()) / 0.9
out = pathlib.Path(__file__).resolve().parent / "out" / "lab_mix.wav"; out.parent.mkdir(exist_ok=True)
sf.write(out, B.astype(np.float32), SR); print("wrote", out)

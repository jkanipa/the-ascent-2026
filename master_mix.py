#!/usr/bin/env python3
"""Master soundtrack for the full film: joins the main score and the challenge-scene scores
following src/edit.json (the same edit the player uses), with crossfades and a whoosh at each join.
Run with lemo-opuscar's venv after mix.py, lab_mix.py and proto_mix.py:  $LIB/.venv/bin/python master_mix.py
"""
import os, sys, json, pathlib
import numpy as np, soundfile as sf
HERE = pathlib.Path(__file__).resolve().parent
LIB = os.environ.get("LIB", str(HERE.parent / "repos" / "lemo-opuscar"))
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
from sfx import SR, add, whoosh

SRC = {"main": "mix.wav", "lab": "lab_mix.wav", "crev": "proto_mix.wav"}
EDIT = json.loads((HERE / "src" / "edit.json").read_text())
FADE = 0.8   # seconds each side of a join
audio = {}
for k, f in SRC.items():
    x, sr = sf.read(HERE / "out" / f, always_2d=True); assert sr == SR, (f, sr); audio[k] = x
total = sum(s["b"] - s["a"] for s in EDIT)
M = np.zeros((int(total * SR) + SR, 2)); m0 = 0.0
for i, s in enumerate(EDIT):
    x = audio[s["src"]]; a = max(0.0, s["a"] - (FADE if i else 0)); b = s["b"] + (FADE if i < len(EDIT) - 1 else 0)
    seg = x[int(a * SR): int(b * SR)].copy(); n = len(seg); tt = np.arange(n) / SR
    g = np.ones(n)
    if i: g *= np.sin(0.5 * np.pi * np.clip(tt / (2 * FADE), 0, 1))
    if i < len(EDIT) - 1: g *= np.cos(0.5 * np.pi * np.clip((tt - (n / SR - 2 * FADE)) / (2 * FADE), 0, 1))
    at = m0 - (s["a"] - a); i0 = int(at * SR); M[i0:i0 + n] += seg * g[:, None]
    if i: add(M, whoosh(1.2, 1.0), m0 - 0.6, gain=0.35)
    m0 += s["b"] - s["a"]
M = M[: int(total * SR)]
M /= max(1e-9, np.abs(M).max()) / 0.9
out = HERE / "out" / "master_mix.wav"; sf.write(out, M.astype(np.float32), SR)
print(f"wrote {out}  ({total:.1f} s)")

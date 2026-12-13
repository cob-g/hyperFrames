"""Synthesise the lesson's sound palette (deterministic, original, no samples).

Writes 48 kHz / 24-bit WAVs to work/sfx/ and work/sfx/sfx.json with each sound's duration and
hit offset (seconds from file start to its transient or peak, used to place it 1-2 frames before
the visual hit). Peak-normalised to -6 dBFS; mix levels are set at placement.
Run: ~/.cache/hyperframes/align-venv/bin/python -I work/scripts/synth-sfx.py
"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "work/sfx"
OUT.mkdir(parents=True, exist_ok=True)
SR = 48000
META = {}


def t(d):
    return np.arange(int(d * SR)) / SR


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bandpass", fs=SR, output="sos"), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "lowpass", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "highpass", fs=SR, output="sos"), x)


def env_adsr(n, a, d, s_lvl, r, total):
    e = np.zeros(n)
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    S = max(0, n - A - D - R)
    seg = np.concatenate([np.linspace(0, 1, A, False) ** 2, 1 - (1 - s_lvl) * np.linspace(0, 1, D, False), np.full(S, s_lvl),
                          s_lvl * (1 - np.linspace(0, 1, R)) ** 2])
    e[: len(seg[:n])] = seg[:n]
    return e


def swept_noise(d, f0, f1, q=1.2, seed=0, curve=1.0):
    rng = np.random.default_rng(seed)
    n = int(d * SR)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 256
    for i in range(0, n, blk):
        p = (i / n) ** curve
        fc = f0 * (f1 / f0) ** p
        lo, hi = max(30, fc / (1 + q)), min(SR / 2 - 100, fc * (1 + q))
        seg = x[max(0, i - 2048): i + blk]
        y = bp(seg, lo, hi)
        out[i: i + blk] = y[-len(out[i: i + blk]):]
    return out


def fade(x, fi=0.003, fo=0.01):
    a, b = int(fi * SR), int(fo * SR)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def save(name, x, hit, note, stereo_width=0.0):
    x = fade(np.asarray(x, float))
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (-6 / 20)
    if stereo_width:
        d = int(0.0007 * SR)
        L, R = x, np.concatenate([np.zeros(d), x[:-d]])
        y = np.stack([L, R * (1 - stereo_width) + L * stereo_width], 1)
    else:
        y = np.stack([x, x], 1)
    raw = (np.clip(y, -1, 1) * (2 ** 23 - 1)).astype("<i4")
    b = bytearray()
    for v in raw.reshape(-1):
        b += int(v).to_bytes(4, "little", signed=True)[:3]
    p = OUT / f"{name}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s24le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(p)],
                   input=bytes(b), check=True)
    META[name] = {"file": f"work/sfx/{name}.wav", "duration": round(len(x) / SR, 4), "hit": hit, "note": note}


# 1-2. Soft whooshes (camera moves, scene changes). Peak at ~60 % of the file.
for name, d, f0, f1, seed in (("whoosh-a", 0.62, 300, 2600, 1), ("whoosh-b", 0.5, 1800, 380, 2)):
    x = swept_noise(d, f0, f1, 1.0, seed)
    n = len(x)
    pk = 0.6
    e = np.where(np.arange(n) < pk * n, (np.arange(n) / (pk * n)) ** 2.2, (1 - (np.arange(n) - pk * n) / ((1 - pk) * n)) ** 1.6)
    x = lp(x * e, 6000)
    save(name, x, round(pk * d, 3), "band-passed noise sweep, air movement", 0.4)

# 3. Pop (cards and icons springing in): pitch-dropping sine blip
tt = t(0.14)
f = 900 * np.exp(-tt * 18) + 260
ph = 2 * np.pi * np.cumsum(f) / SR
x = np.sin(ph) * np.exp(-tt * 34) + 0.25 * np.sin(2 * ph) * np.exp(-tt * 60)
x += 0.15 * hp(np.random.default_rng(3).standard_normal(len(tt)), 3000) * np.exp(-tt * 400)
save("pop", x, 0.004, "pitch-dropping sine blip")

# 4. Tick: the signature checklist sound (woody tick + soft bell partial)
tt = t(0.42)
x = 0.9 * np.sin(2 * np.pi * 2350 * tt) * np.exp(-tt * 140)
x += 0.6 * np.sin(2 * np.pi * 1180 * tt) * np.exp(-tt * 70)
x += 0.22 * np.sin(2 * np.pi * 3530 * tt) * np.exp(-tt * 18)  # bell tail
x += 0.25 * hp(np.random.default_rng(4).standard_normal(len(tt)), 4000) * np.exp(-tt * 900)
save("tick", x, 0.002, "two-tone woody tick with a short bell tail")

# 5. Stamp thud (every evidence moment)
tt = t(0.5)
f = 120 * np.exp(-tt * 25) + 52
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14)
nz = lp(np.random.default_rng(5).standard_normal(len(tt)), 900) * np.exp(-tt * 45)
slap = bp(np.random.default_rng(6).standard_normal(len(tt)), 1500, 5000) * np.exp(-tt * 160)
x = 1.0 * x + 0.8 * nz + 0.35 * slap
save("stamp", x, 0.004, "low thud, felt body and paper slap")

# 6. Mouse click (press + release)
def click(seed, lvl=1.0):
    tt = t(0.03)
    return lvl * (bp(np.random.default_rng(seed).standard_normal(len(tt)), 2500, 9000) * np.exp(-tt * 700)
                  + 0.5 * np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt * 500))
x = np.zeros(int(0.12 * SR))
c1, c2 = click(7), click(8, 0.6)
x[: len(c1)] += c1
o = int(0.065 * SR)
x[o: o + len(c2)] += c2
save("click", x, 0.001, "two-transient mouse click")

# 7. Swipe (wiping a gag away): short bright sweep
x = swept_noise(0.26, 900, 7000, 0.8, 9, 0.7)
n = len(x)
e = np.minimum(1, np.arange(n) / (0.15 * n)) ** 1.5 * np.exp(-np.maximum(0, np.arange(n) - 0.35 * n) / (0.18 * n))
save("swipe", hp(x * e, 500), 0.07, "fast bright noise sweep", 0.5)

# 8. Riser into the soft hit (title and end screen). Hit at the end of the riser.
d = 1.1
tt = t(d)
x = swept_noise(d, 200, 5000, 0.6, 10, 1.6) * (tt / d) ** 2.5
chord = sum(np.sin(2 * np.pi * fr * (1 + 0.6 * (tt / d) ** 2) * tt) for fr in (220, 277.2, 329.6)) / 3
x = x + 0.35 * chord * (tt / d) ** 3
save("riser", x, d, "noise and chord sweep up, peaks at its end", 0.5)
tt = t(1.6)
x = np.sin(2 * np.pi * (60 + 40 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 5)
x += 0.5 * lp(np.random.default_rng(11).standard_normal(len(tt)), 400) * np.exp(-tt * 12)
for fr, a in ((659.3, 0.18), (987.8, 0.12), (1318.5, 0.08)):
    x += a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 3.2)
save("soft-hit", x, 0.004, "soft low boom with a bell shimmer", 0.3)

# 9. Chime (start of each scene, audible chapter marker): two soft FM bells, E5 then B5
def bell(fr, d, idx=1.6, ratio=2.0):
    tt = t(d)
    m = idx * np.exp(-tt * 3) * np.sin(2 * np.pi * fr * ratio * tt)
    return np.sin(2 * np.pi * fr * tt + m) * np.exp(-tt * 3.4) * np.minimum(1, tt / 0.004)
x = np.zeros(int(1.5 * SR))
b1, b2 = bell(659.25, 1.5), bell(987.77, 1.3)
x += 0.8 * b1
o = int(0.11 * SR)
x[o: o + len(b2)] += 0.6 * b2[: len(x) - o]
save("chime", lp(x, 7000), 0.004, "two soft FM bells, E5 then B5", 0.3)

# 10. Soft keyboard key (thought bubbles), 6 variants; sequences are built at placement
for k in range(6):
    rng = np.random.default_rng(100 + k)
    tt = t(0.07)
    x = bp(rng.standard_normal(len(tt)), 1800 + 300 * k, 6000) * np.exp(-tt * 260)
    x += 0.5 * np.sin(2 * np.pi * (180 + 25 * k) * tt) * np.exp(-tt * 120)
    save(f"key-{k}", x * (0.85 + 0.03 * k), 0.002, "soft keyboard key")

# 11. Counter ticking (S00 one-off): mechanical ticks accelerating then settling, 2.0 s
d = 2.0
n = int(d * SR)
x = np.zeros(n)
times = []
tk = 0.0
while tk < d - 0.05:
    times.append(tk)
    p = tk / d
    tk += 0.11 - 0.085 * np.sin(np.pi * min(1, p * 1.15)) ** 0.8
for i, tk in enumerate(times):
    tt = t(0.03)
    c = (bp(np.random.default_rng(200 + i).standard_normal(len(tt)), 3000, 9000) * np.exp(-tt * 600) +
         0.6 * np.sin(2 * np.pi * 2900 * tt) * np.exp(-tt * 400))
    o = int(tk * SR)
    x[o: o + len(c)] += c[: n - o] * (0.7 + 0.3 * (i % 2))
save("counter-ticks", x, 0.0, f"{len(times)} mechanical ticks over 2 s")

# 12. Flatline tone (S09) and a single cricket (S09)
tt = t(1.6)
x = np.sin(2 * np.pi * 1000 * tt) * np.minimum(1, tt / 0.02) * np.minimum(1, (1.6 - tt) / 0.3)
save("flatline", 0.6 * x, 0.02, "1 kHz monitor flatline")
d = 0.9
x = np.zeros(int(d * SR))
for c in range(3):
    tt = t(0.06)
    ch = np.sin(2 * np.pi * 4600 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 70 * tt)) * np.sin(np.pi * tt / 0.06)
    o = int((0.05 + c * 0.11) * SR)
    x[o: o + len(ch)] += ch
save("cricket", x, 0.05, "three synthetic cricket chirps")

# 13. Cold-open glide: quiet ambient pad (A major add9), airy lift whoosh, subtle sparkle
d = 8.6
tt = t(d)
pad = np.zeros(len(tt))
for fr, amp in ((110.0, 0.5), (164.81, 0.35), (277.18, 0.28), (329.63, 0.25), (493.88, 0.14)):
    for det in (-0.6, 0.6):
        pad += amp * np.sin(2 * np.pi * (fr + det) * tt + fr)
air = lp(hp(np.random.default_rng(300).standard_normal(len(tt)), 1500), 6000) * 0.05
pad = lp(pad, 2400) * (1 + 0.08 * np.sin(2 * np.pi * 0.23 * tt)) + air
env = np.minimum(1, tt / 1.8) ** 2 * np.clip((d - tt) / 2.2, 0, 1) ** 1.5
save("ambient-pad", pad * env, 0.0, "quiet A-major add9 pad with air, slow swell, fades over its last 2.2 s", 0.6)
x = swept_noise(0.95, 500, 3200, 1.4, 301, 1.2)
n = len(x)
e = np.where(np.arange(n) < 0.58 * n, (np.arange(n) / (0.58 * n)) ** 2.6, (1 - (np.arange(n) - 0.58 * n) / (0.42 * n)) ** 2.0)
save("whoosh-air", lp(x * e, 5200), round(0.58 * 0.95, 3), "soft breathy noise swell for the lifts", 0.6)
x = np.zeros(int(0.7 * SR))
rng = np.random.default_rng(302)
for k in range(6):
    fr = float(rng.uniform(2600, 5400)); o = int((0.02 + k * 0.065 + rng.uniform(0, 0.02)) * SR)
    tt = t(0.4)
    ping = np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 14) * np.minimum(1, tt / 0.002)
    x[o: o + len(ping)] += ping[: len(x) - o] * (1 - k * 0.1)
x += 0.15 * hp(np.random.default_rng(303).standard_normal(len(x)), 7000) * np.exp(-np.arange(len(x)) / (0.18 * SR))
save("sparkle", x, 0.02, "six soft high pings with shimmer", 0.7)

# 14. Modern UI/motion palette for the cold-open lifts (explicit stereo)
def save_st(name, L, R, hit, note):
    m = max(np.abs(L).max(), np.abs(R).max()) + 1e-9
    L = fade(np.asarray(L, float) / m * 10 ** (-6 / 20)); R = fade(np.asarray(R, float) / m * 10 ** (-6 / 20))
    y = np.stack([L, R], 1)
    raw = (np.clip(y, -1, 1) * (2 ** 23 - 1)).astype("<i4")
    b = bytearray()
    for v in raw.reshape(-1):
        b += int(v).to_bytes(4, "little", signed=True)[:3]
    p = OUT / f"{name}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s24le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(p)], input=bytes(b), check=True)
    META[name] = {"file": f"work/sfx/{name}.wav", "duration": round(len(L) / SR, 4), "hit": hit, "note": note}

def pan(x, pos):  # pos -1 (left) .. +1 (right), equal power
    a = (pos + 1) * np.pi / 4
    return x * np.cos(a), x * np.sin(a)

# swish-up: bright, fast, rising band-pass sweep with a faint rising whistle, panning left to right
d = 0.42
x = swept_noise(d, 900, 7500, 0.7, 401, 0.8)
tt = t(d); n = len(x)
env = np.minimum(1, (tt / (0.62 * d)) ** 2.4) * np.clip((d - tt) / (0.38 * d), 0, 1) ** 1.3
whistle = 0.08 * np.sin(2 * np.pi * np.cumsum(700 + 1600 * (tt / d) ** 1.5) / SR)
x = hp(x * env + whistle * env, 400)
posv = np.linspace(-0.55, 0.55, n)
L, R = x * np.cos((posv + 1) * np.pi / 4), x * np.sin((posv + 1) * np.pi / 4)
save_st("swish-up", L, R, round(0.62 * d, 3), "bright rising swish, pans left to right")

# ui-pop: clean pitched pop (upward bend into the note), click transient, soft octave
def ui_pop(f0):
    tt = t(0.16)
    f = f0 * (0.6 + 0.4 * (1 - np.exp(-tt * 140)))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-tt * 28) + 0.22 * np.sin(2 * ph) * np.exp(-tt * 45)
    y += 0.25 * hp(np.random.default_rng(int(f0)).standard_normal(len(tt)), 5000) * np.exp(-tt * 900)
    return y * np.minimum(1, tt / 0.0015)
NOTE = {"A4": 440.0, "C#5": 554.37, "E5": 659.25, "A5": 880.0}
for nm, f0, pos in (("pop-e5", NOTE["E5"], -0.1), ("pop-a5", NOTE["A5"], 0.1), ("pop-cs5-left", NOTE["C#5"], -0.6), ("pop-e5-right", NOTE["E5"], 0.6)):
    L, R = pan(ui_pop(f0), pos)
    save_st(nm, L, R, 0.004, f"pitched UI pop {nm}")

# glass tap: short bright FM tink
tt = t(0.22)
m = 2.2 * np.exp(-tt * 30) * np.sin(2 * np.pi * 1760 * 3.5 * tt)
y = np.sin(2 * np.pi * 1760 * tt + m) * np.exp(-tt * 22) * np.minimum(1, tt / 0.001)
L, R = pan(hp(y, 900), 0.0)
save_st("glass-tap", L, R, 0.002, "short bright FM tap")

# sub-drop: modern low whoomp for the hero card (pitch falls 140 to 42 Hz) with a little air
tt = t(0.7)
f = 42 + 98 * np.exp(-tt * 9)
y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5.5) * np.minimum(1, tt / 0.004)
y += 0.18 * lp(np.random.default_rng(402).standard_normal(len(tt)), 900) * np.exp(-tt * 14)
L, R = pan(y, 0.0)
save_st("sub-drop", L, R, 0.004, "low whoomp, 140 to 42 Hz")

# digital shimmer: quick ascending A-major blips, ping-pong across the stereo field, short echo tail
dd = 0.9
L = np.zeros(int(dd * SR)); R = np.zeros(int(dd * SR))
for k, fr in enumerate((1760.0, 2217.5, 2637.0, 3520.0, 4434.9, 5274.0)):
    tt = t(0.12)
    b = np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 38) * np.minimum(1, tt / 0.0015) * (1 - 0.08 * k)
    o = int(k * 0.034 * SR)
    for ech, g in ((0.0, 1.0), (0.11, 0.35), (0.22, 0.12)):
        oo = o + int(ech * SR); side = (k + int(ech > 0)) % 2
        tgt = L if side == 0 else R
        tgt[oo: oo + len(b)] += g * b[: len(tgt) - oo]
save_st("digital-shimmer", L, R, 0.004, "ascending A-major blips, ping-pong, short echo")

json.dump(META, open(OUT / "sfx.json", "w"), indent=1)
print("\n".join(f"{k:14s} {v['duration']:.2f}s hit {v['hit']}" for k, v in META.items()))

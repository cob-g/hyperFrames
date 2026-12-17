"""Tempo, beat phase and bar grid of the music bed (numpy/scipy only). Writes work/music/grid.json."""
import json, subprocess, sys
import numpy as np
from scipy.signal import find_peaks
SRC = sys.argv[1]; OUT = sys.argv[2]
SR = 22050
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
dur = len(x) / SR
HOP, N = 256, 1024
frames = np.lib.stride_tricks.sliding_window_view(x, N)[::HOP] * np.hanning(N)
S = np.abs(np.fft.rfft(frames, axis=1))
S = np.log1p(100 * S)
flux = np.maximum(0, np.diff(S, axis=0)).sum(1)
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
fr = SR / HOP
# low band (kick) onset too
lo = np.maximum(0, np.diff(S[:, : int(150 / (SR / N))], axis=0)).sum(1)
ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
bpms = np.arange(60, 181, 0.1)
score = []
for b in bpms:
    lag = fr * 60 / b
    l0 = int(np.floor(lag)); f = lag - l0
    v = ac[l0] * (1 - f) + ac[l0 + 1] * f
    lag2 = 2 * lag; l2 = int(lag2); v2 = ac[l2] * (1 - (lag2 - l2)) + ac[l2 + 1] * (lag2 - l2)
    score.append(v + 0.5 * v2)
score = np.array(score)
order = np.argsort(-score)
cands = []
for i in order:
    if all(abs(bpms[i] - c) > 3 for c in cands): cands.append(round(float(bpms[i]), 1))
    if len(cands) == 4: break
bpm = cands[0]
# refine and find phase: maximise flux sum at beat times
best = None
for b in np.arange(bpm - 1.5, bpm + 1.5, 0.02):
    period = 60 / b
    for ph in np.arange(0, period, 0.005):
        t = np.arange(ph, dur - 0.05, period)
        idx = np.clip((t * fr).astype(int), 0, len(flux) - 1)
        s = flux[idx].mean()
        if best is None or s > best[0]: best = (s, b, ph)
_, bpm, phase = best
period = 60 / bpm
beats = np.arange(phase, dur, period)
# downbeat: which of 4 beat offsets has the strongest low-band onsets
lob = []
for k in range(4):
    t = beats[k::4]; idx = np.clip((t * fr).astype(int), 0, len(lo) - 1); lob.append(float(lo[idx].mean()))
db = int(np.argmax(lob))
bars = beats[db::4]
# loudness per bar (RMS dB) to see structure
rms = []
for i in range(len(bars) - 1):
    seg = x[int(bars[i] * SR): int(bars[i + 1] * SR)]
    rms.append(round(float(20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9)), 1))
res = {"file": SRC, "duration": round(dur, 3), "bpmCandidates": cands, "bpm": round(float(bpm), 3), "beatPeriod": round(period, 5),
       "firstBeat": round(float(phase), 4), "downbeatOffsetBeats": db, "lowBandByOffset": [round(v, 2) for v in lob],
       "bars": [round(float(b), 4) for b in bars], "barRmsDb": rms}
json.dump(res, open(OUT, "w"), indent=1)
print(json.dumps({k: v for k, v in res.items() if k not in ("bars",)}, indent=0)[:1500])
print("bars:", [round(b, 2) for b in bars[:12]], "...", len(bars))

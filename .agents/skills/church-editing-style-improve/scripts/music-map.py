"""Map a music track before using it as the bed: tempo and beat phase, bar length, section changes,
quiet breaks (a breath before a re-entry), chords every 4 s, and the level profile. Use it to choose
`bed.from`, so that the track's own moments land on the film's: its full entry on frame 0, or its
re-entry after a break on the payoff cut.

Usage (any python with numpy, e.g. the kit's align venv):
  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-editing-style-improve/scripts/music-map.py <audio-or-video> [--land TRACK_S=FILM_S]

--land prints the `from` that puts a track moment (say its re-entry at 60.09 s) on a film time (the
payoff cut at 50.77 s), plus where the track's first full beat then falls in the film.
Measurement shortlists; listen before choosing. Vocals: run speech recognition on the file. A
track that yields lyrics fights the voice.
"""
import subprocess, sys
import numpy as np

src = sys.argv[1]
land = next((a.split("=", 1)[1] if "=" in a else sys.argv[sys.argv.index(a) + 1] for a in sys.argv if a.startswith("--land")), None)
SR = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                 capture_output=True, check=True).stdout, dtype=np.float32)
dur = len(x) / SR
hop, n = 256, 1024
fr = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
sp = np.abs(np.fft.rfft(fr, axis=1)); f = np.fft.rfftfreq(n, 1 / SR); fps = SR / hop
lv = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
start = np.argmax(lv > lv.max() - 30) / fps
flux = np.maximum(0, np.diff(np.log1p(sp * 30), axis=0)).sum(1)
flux -= np.convolve(flux, np.ones(31) / 31, "same"); flux = np.maximum(flux, 0)
a0, a1 = int((start + 5) * fps), int(min(dur, start + 65) * fps)
e = flux[a0:a1] - flux[a0:a1].mean()
ac = np.correlate(e, e, "full")[len(e) - 1:]; ac /= ac[0] + 1e-9
lags = np.arange(len(ac)) / fps; m = (lags > 0.33) & (lags < 1.6)
P = lags[m][ac[m].argmax()]
ph = np.zeros(40)
for i, v in enumerate(flux):
    t = i / fps
    if start + 5 < t < dur - 2:
        ph[int(((t % P) / P) * 40) % 40] += v
phase = ph.argmax() / 40 * P
bar = max((k for k in (2, 4, 8)), key=lambda k: ac[int(round(k * P * fps))] if int(round(k * P * fps)) < len(ac) else 0)
print(f"{src}: {dur:.2f} s; music from {start:.2f} s")
print(f"beat {P:.3f} s = {60 / P:.1f} BPM (periodicity {ac[m].max():.2f}; above ~0.45 is an audible pulse); beat phase {phase:.3f} s; strongest grouping every {bar} beats = {bar * P:.2f} s")
band = (f > 60) & (f < 4000)
midi = np.round(69 + 12 * np.log2(f[band] / 440)).astype(int) % 12
win = int(fps); F = []
for i in range(0, len(sp) - win, win):
    s = sp[i:i + win, band].mean(0); c = np.bincount(midi, weights=s, minlength=12); c /= c.sum() + 1e-9
    F.append(np.concatenate([c, [(lv[i:i + win].mean() + 60) / 60, sp[i:i + win, f < 200].sum() / (sp[i:i + win].sum() + 1e-9)]]))
F = np.array(F); nov = []
for t in range(4, len(F) - 4):
    A, B = F[t - 4:t].mean(0), F[t:t + 4].mean(0)
    nov.append((1 - A @ B / np.linalg.norm(A) / np.linalg.norm(B), t))
nov.sort(reverse=True); picked = []
for v, t in nov:
    if all(abs(t - p) >= 5 for _, p in picked): picked.append((v, t))
    if len(picked) == 8: break
print("section changes (s): " + ", ".join(f"{t}" for _, t in sorted(picked, key=lambda z: z[1])))
q = 0.25; steps = np.arange(start, dur - q, q)
L = np.array([20 * np.log10(np.sqrt((x[int(t * SR):int((t + q) * SR)] ** 2).mean()) + 1e-9) for t in steps])
med = np.median(L); breaks = []
for i in range(1, len(L) - 1):
    if L[i] < med - 8 and L[i] <= L[i - 1] and L[i] <= L[i + 1]:
        back = next((steps[j] for j in range(i + 1, len(L)) if L[j] > med - 3), None)
        if not breaks or breaks[-1][1] != back:          # one entry per re-entry (an intro is one long dip)
            breaks.append((steps[i], back))
print("breaks (dip -> re-entry, s): " + (", ".join(f"{a:.2f} -> {b:.2f}" if b else f"{a:.2f}" for a, b in breaks[:10]) or "none"))
N = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
row = []
for t0 in np.arange(start, dur - 4, 4):
    s = x[int(t0 * SR):int((t0 + 4) * SR)]; S = np.abs(np.fft.rfft(s * np.hanning(len(s)))); ff = np.fft.rfftfreq(len(s), 1 / SR); bb = (ff > 55) & (ff < 1500)
    pc = np.bincount((np.round(69 + 12 * np.log2(ff[bb] / 440)).astype(int)) % 12, weights=S[bb] ** 2, minlength=12)
    row.append(f"{t0:5.1f} {'-'.join(N[k] for k in np.argsort(pc)[::-1][:3])}")
print("chords (top 3 pitch classes per 4 s):\n  " + "\n  ".join("  |  ".join(row[i:i + 4]) for i in range(0, len(row), 4)))
if land:
    ts, fs_ = (float(v) for v in land.split("="))
    frm = ts - fs_
    first = phase + np.ceil((frm - phase) / P) * P
    print(f"--land {ts}={fs_}: bed.from = {frm:.2f}; the track's first beat after it falls {first - frm:.3f} s into the film; "
          f"{'from is before the music starts' if frm < start else 'the music is already playing on frame 0'}")

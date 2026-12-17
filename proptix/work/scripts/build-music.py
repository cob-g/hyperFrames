"""Music bed stem for the whole lesson: the supplied track cut on bar lines, looped with short crossfades,
with each pass varied by section (brief section 11).

Plan entries: (timeline_start, track_bar_from, track_bar_to). Bars are 4 beats at the measured tempo
(work/music/grid.json). Each segment starts exactly on a timeline downbeat (title hit + k bars); joins get a
60 ms equal-power crossfade. The track's own ending (bar 34 to the end) is placed on the downbeat that lets it
resolve just before the end screen finishes.

Section treatments baked into the stem (so the passes differ):
  S06-S08  thinner: 2nd-order low-pass at 1.1 kHz, -2 dB          (1.2 s ramps)
  S11      pad only: low-pass at 380 Hz, -7 dB (filtered, very quiet) (2.0 s ramps)
  S12      the bed returns and lifts: +1.5 dB                       (1.5 s ramps)
  S13      the track's own ending, then a fade to silence at the last frame
Ducking under the narration, the 3 kHz dip and the gag drop-outs stay editable in FilmCraft (build-fc.py).
Writes work/audio/music-bed.wav (48 kHz stereo, 24-bit) and work/audio/music-plan.json.
Run with the align venv (numpy, scipy): ~/.cache/hyperframes/align-venv/bin/python -I work/scripts/build-music.py [end]
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt

ROOT = Path(__file__).resolve().parents[2]
SR = 48000
grid = json.load(open(ROOT / "work/music/grid.json"))
BAR = grid["beatPeriod"] * 4
B0 = grid["bars"][0]
END = float(sys.argv[1]) if len(sys.argv) > 1 else 485.4
TITLE_HIT = 8.27                 # music enters on the title hit (S00 has only the ambient bed before it)
FULL_FROM, FULL_TO = 10, 34      # loop section: bars 10..33
OUTRO_BAR = 34                   # the track's own ending: bar 34 to the end of the file
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "audio/music/alex-morgan-tech-circuit-data-stream-578473.mp3"),
                      "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2)
TRACK_END = len(x) / SR
bt = lambda k: B0 + k * BAR      # track time of bar k
db = lambda k: TITLE_HIT + k * BAR  # timeline time of downbeat k
outro_len = TRACK_END - bt(OUTRO_BAR)
# the outro starts on the latest downbeat that lets the ending finish before the lesson does
k_out = math.floor((END - 1.0 - outro_len - TITLE_HIT) / BAR)
OUTRO_AT = db(k_out)

plan, t, first = [], TITLE_HIT, True
while True:
    a, b = (0, FULL_TO) if first else (FULL_FROM, FULL_TO)
    bars_left = round((OUTRO_AT - t) / BAR)
    if bars_left <= 0: break
    if b - a > bars_left: b = a + bars_left          # last pass is cut on a bar line
    plan.append({"timelineStart": round(t, 4), "trackBarFrom": a, "trackBarTo": b, "trackFrom": round(bt(a), 4), "trackTo": round(bt(b), 4)})
    t += (b - a) * BAR
    first = False
plan.append({"timelineStart": round(OUTRO_AT, 4), "trackBarFrom": OUTRO_BAR, "trackBarTo": "end", "trackFrom": round(bt(OUTRO_BAR), 4), "trackTo": round(TRACK_END, 4)})

n = int((END + 1) * SR)
out = np.zeros((n, 2), np.float32)
XF = int(0.06 * SR)
for i, s in enumerate(plan):
    seg = x[int(s["trackFrom"] * SR): int(s["trackTo"] * SR) + (XF if i < len(plan) - 1 else 0)].copy()
    if i > 0:
        seg[:XF] *= np.sin(np.linspace(0, np.pi / 2, XF))[:, None]
    if i < len(plan) - 1:
        seg[-XF:] *= np.cos(np.linspace(0, np.pi / 2, XF))[:, None]
    o = int(s["timelineStart"] * SR) - (XF // 2 if i > 0 else 0)
    m = min(len(seg), n - o)
    out[o: o + m] += seg[:m]
out = out[: int(END * SR)].astype(np.float64)

# ---- section treatments (smooth weight envelopes)
T = np.arange(len(out)) / SR
def window(t0, t1, ramp):
    w = np.clip((T - (t0 - ramp / 2)) / ramp, 0, 1) * np.clip(((t1 + ramp / 2) - T) / ramp, 0, 1)
    return 0.5 - 0.5 * np.cos(np.pi * w)          # raised-cosine ramps
S = json.load(open(ROOT / "work/scenes.json"))["scenes"]
lp1 = sosfiltfilt(butter(2, 1100, "low", fs=SR, output="sos"), out, axis=0)
lp2 = sosfiltfilt(butter(2, 380, "low", fs=SR, output="sos"), out, axis=0)
w1 = window(S["s06"][0], S["s08"][1], 1.2)
w2 = window(S["s11"][0], S["s11"][1], 2.0)
w0 = 1 - w1 - w2
gain_db = -2.0 * w1 - 7.0 * w2 + 1.5 * window(S["s12"][0], OUTRO_AT, 1.5)
mix = (out * w0[:, None] + lp1 * w1[:, None] + lp2 * w2[:, None]) * (10 ** (gain_db / 20))[:, None]
# fade to silence over the last 1.4 s (the ending has already resolved by then)
fade = np.clip((END - T) / 1.4, 0, 1) ** 2
mix *= fade[:, None]
p = ROOT / "work/audio/music-bed.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(p)],
               input=mix.astype(np.float32).tobytes(), check=True)
downbeats = [round(db(k), 4) for k in range(int((END - TITLE_HIT) / BAR) + 1)]
json.dump({"bar": BAR, "titleHit": TITLE_HIT, "outroAt": round(OUTRO_AT, 4), "trackEnd": TRACK_END, "segments": plan,
           "treatments": {"lowpass1100_minus2dB": [S["s06"][0], S["s08"][1]], "lowpass380_minus7dB": [S["s11"][0], S["s11"][1]],
                          "lift_plus1_5dB": [S["s12"][0], OUTRO_AT], "fadeOut": [END - 1.4, END]},
           "timelineDownbeats": downbeats}, open(ROOT / "work/audio/music-plan.json", "w"), indent=1)
print(p, [(s["timelineStart"], s["trackBarFrom"], s["trackBarTo"]) for s in plan], "outro ends", round(OUTRO_AT + outro_len, 2))

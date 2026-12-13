"""Write out/chapters.txt and out/cue-sheet.md from the scene table, the placed cues and the music plan.
Run after build-fc.py.  Usage: python3 work/scripts/build-docs.py <fc-name>
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
name = sys.argv[1] if len(sys.argv) > 1 else "proptix-lesson01-v1"
S = json.load(open(ROOT / "work/scenes.json"))["scenes"]
TITLES = {"s00": "Cold open", "s01": "Welcome", "s02": "Execution", "s03": "Five outcomes", "s04": "One connected environment",
          "s05": "Five Launch lessons", "s06": "Orbit", "s07": "Journey layers", "s08": "Proptix workspace", "s09": "Weekly rhythm",
          "s10": "Right support", "s11": "First practical action", "s12": "Before Lesson 2", "s13": "End screen"}
def tc(t):  # mm:ss:ff at 30 fps
    f = round(t * 30); return f"{f // 1800:02d}:{f // 30 % 60:02d}:{f % 30:02d}"
def mmss(t):
    s = int(t + 1e-6); return f"{s // 60:02d}:{s % 60:02d}"

lines = ["Proptix Operator, Lesson 01: Welcome to Operator", "Chapters (start of each scene; mm:ss, then mm:ss:ff at 30 fps)", ""]
for k in sorted(S):
    lines.append(f"{mmss(S[k][0])}  {k.upper()} {TITLES[k]}    ({tc(S[k][0])})")
(ROOT / "out/chapters.txt").write_text("\n".join(lines) + "\n")

cues = json.load(open(ROOT / f"work/fc/{name}-placed-cues.json"))
mp = json.load(open(ROOT / "work/audio/music-plan.json"))
auto = json.load(open(ROOT / f"work/fc/{name}-music-automation.json"))
scene_of = lambda t: next(k for k in sorted(S) if S[k][0] <= t < S[k][1] or k == "s13")
md = ["# Cue sheet: Proptix Operator, Lesson 01", "",
      "Every music and sound cue with its timecode (mm:ss:ff at 30 fps, timeline of the delivered file).",
      "Sound times are the visual hit each sound serves; the sound's own peak sits 1.5 frames earlier.",
      "Levels are the clip gains in the FilmCraft project (`work/fc/" + name + ".fcproj`) before the master stage.", "",
      "## Music", "",
      "Track: `audio/music/alex-morgan-tech-circuit-data-stream-578473.mp3` (client-supplied, 108.8 bpm measured, 2.205 s bars), "
      "cut on bar lines with 60 ms equal-power crossfades. Clip gain " + str(json.load(open(ROOT / "work/audio/mix-settings.json"))["musicClipGainDb"]) +
      " dB, ducked 10 dB under every narration phrase (350 ms down, 450 ms up), 3 dB dip at 3 kHz.", "",
      "| Timecode | Cue | Detail |", "|---|---|---|",
      f"| 00:00:00 | Ambient pad (cold open) | quiet synthesised pad under the page glide, into the riser |"]
for s in mp["segments"]:
    md.append(f"| {tc(s['timelineStart'])} | Music: bars {s['trackBarFrom']} to {s['trackBarTo']} | track {s['trackFrom']:.2f}-{s['trackTo']:.2f} s |")
tr = mp["treatments"]
md += [f"| {tc(tr['lowpass1100_minus2dB'][0])} | Thinner bed (S06-S08) | low-pass 1.1 kHz, -2 dB, until {tc(tr['lowpass1100_minus2dB'][1])} |",
       f"| {tc(tr['lowpass380_minus7dB'][0])} | Pad only (S11) | low-pass 380 Hz, -7 dB, until {tc(tr['lowpass380_minus7dB'][1])} |",
       f"| {tc(tr['lift_plus1_5dB'][0])} | Bed returns and lifts (S12) | +1.5 dB until the ending |",
       f"| {tc(mp['outroAt'])} | The track's own ending (S12-S13) | resolves at {tc(mp['outroAt'] + mp['trackEnd'] - mp['segments'][-1]['trackFrom'])} |",
       f"| {tc(tr['fadeOut'][0])} | Fade to silence | ends on the last frame |"]
for a, b in auto["gagDropouts"]:
    md.append(f"| {tc(a)} | Drop-out for a 'not' gag ({scene_of(a).upper()}) | silent until the downbeat at {tc(b)} |")
md += ["", "## Sound effects", "", "All synthesised for this lesson (see `audio/CREDITS.md`). Accents (whooshes, swish, swipe, stamp, chime, soft hit, sub drop) are at least 1 s apart and never peak on a key word (checked by `work/scripts/build-cues.py`).", "",
       "| # | Timecode | Scene | Sound | Level (dB) | Track | What it marks | Word |", "|---|---|---|---|---|---|---|---|"]
for i, c in enumerate(sorted(cues, key=lambda c: c["visualHit"]), 1):
    md.append(f"| {i} | {tc(c['visualHit'])} | {scene_of(c['visualHit']).upper()} | {c['sound']} | {c['gainDb']} | {c.get('track', '')} | {c['note']} | {c.get('anchor', '')} |")
(ROOT / "out/cue-sheet.md").write_text("\n".join(md) + "\n")
print("out/chapters.txt, out/cue-sheet.md:", len(cues), "sound cues")

"""Measure the music bed under narration and in gaps, in final-mix terms.
Exports the music stem solo from a copy of the FilmCraft project (master chain included), then
reports short-term (3 s) loudness at the centre of every narration phrase and every gap >= 1.4 s.
Usage: python3 check-mix.py <project.fcproj> <end>"""
import json, subprocess, shutil, sys, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
F = "/Users/cob/Projects/filmcraft/target/macos-package/bin/filmcraft-cli"
proj, END = Path(sys.argv[1]), float(sys.argv[2])
tmp = proj.with_name("_musiconly.fcproj"); shutil.copy(proj, tmp)
lines = [json.dumps({"id": "mixer.setStrip", "params": {"strip": s, "muted": s != "A2"}}) for s in ("A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10")]
(ROOT / "work/fc/_m.jsonl").write_text("\n".join(lines))
subprocess.run([F, "--project", str(tmp), "run", str(ROOT / "work/fc/_m.jsonl"), "--compact", "--save"], capture_output=True)
wav = ROOT / "work/audio/_music-solo.wav"
subprocess.run([F, "--project", str(tmp), "export", str(wav), "--start", "0", "--end", str(END), "--format", "wav"], capture_output=True)
log = ROOT / "work/audio/_st.txt"
subprocess.run(["ffmpeg", "-nostats", "-v", "error", "-i", str(wav), "-af", f"ebur128=metadata=1,ametadata=print:key=lavfi.r128.S:file={log}", "-f", "null", "-"])
st, t = {}, None
for line in log.read_text().splitlines():
    m = re.search(r"pts_time:([\d.]+)", line)
    if m: t = round(float(m.group(1)), 1); continue
    m = re.search(r"lavfi.r128.S=([-\d.]+)", line)
    if m and t is not None: st[t] = float(m.group(1))
W = [w for w in json.load(open(ROOT / "work/vo-words.json"))["words"] if w["start"] < END]
phr = []
for w in W:
    if phr and w["start"] - phr[-1][1] < 1.4: phr[-1][1] = w["end"]
    else: phr.append([w["start"], w["end"]])
def at(t):  # short-term window ending 1.5 s after t, i.e. centred on t
    k = round(min(t + 1.5, END), 1); return st.get(k)
under = [(round(x, 1), at(x)) for a, b in phr for x in [a + 1.5 + 2 * k for k in range(int((b - a - 2) / 2) + 1)] if x < b - 0.5]
gaps = [(round(b, 1), at((b + c) / 2)) for (a, b), (c, d) in zip(phr, phr[1:]) if c - b >= 1.4]
vals = [v for _, v in under if v is not None]
print("music under narration (short-term LUFS, centre of each phrase):", under)
print(f"  range {min(vals):.1f} to {max(vals):.1f}")
print("music in gaps:", gaps)

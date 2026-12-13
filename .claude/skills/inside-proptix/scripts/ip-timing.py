#!/usr/bin/env python3
"""Place the chosen voice takes on the timeline and time every word.

  python3 .claude/skills/inside-proptix/scripts/ip-timing.py <project-dir>

Reads work/lines.json ({"lines": [{"id", "take", "at", "text"}], "duration"}), and for each line:
  1. converts work/vo/<take> to assets/audio/vo-<id>.wav (48 kHz mono s16),
  2. writes a rough even-spaced transcript (work/vo/<id>.rough.json) and force-aligns it with the kit's MMS aligner
     (church-text-effect/scripts/align-words.py, venv ~/.cache/hyperframes/align-venv) -> work/vo/<id>.aligned.json,
  3. writes work/timing.json (absolute word times) and the VOICE block of index.html (one track, no overlaps).
Warns when a line runs into the next one or past the film's duration. Re-run after changing a take or an `at`.
"""
import json, os, re, subprocess, sys
from pathlib import Path

if len(sys.argv) < 2:
    sys.exit(__doc__)
proj = Path(sys.argv[1]).resolve()
skill = Path(__file__).resolve().parent.parent
kit = skill.parent.parent.parent
align = kit / ".claude/skills/church-text-effect/scripts/align-words.py"
if not align.exists():
    align = kit / ".agents/skills/church-text-effect/scripts/align-words.py"
venv_py = Path.home() / ".cache/hyperframes/align-venv/bin/python"
cfg = json.loads((proj / "work/lines.json").read_text())
duration = float(cfg.get("duration", 0))
vo = proj / "work/vo"
out_lines, voice_tags, problems = [], [], []

def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())

for i, line in enumerate(cfg["lines"]):
    lid, take, at = line["id"], line["take"], float(line["at"])
    src = vo / take
    if not src.exists():
        sys.exit(f"missing take {src}")
    wav = proj / f"assets/audio/vo-{lid}.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-ac", "1", "-ar", "48000", "-sample_fmt", "s16", str(wav)], check=True)
    d = dur(wav)
    words = line["text"].split()
    span = max(d - 0.4, 0.1) / len(words)
    rough = vo / f"{lid}.rough.json"
    rough.write_text(json.dumps({"words": [{"text": w, "start": 0.2 + k * span, "end": 0.2 + (k + 1) * span} for k, w in enumerate(words)]}))
    aligned = vo / f"{lid}.aligned.json"
    subprocess.run([str(venv_py), "-I", str(align), str(wav), str(rough), "--out", str(aligned)], check=True, capture_output=True)
    aw = json.loads(aligned.read_text())["words"]
    abs_words = [{"text": w["text"], "start": round(at + w["start"], 3), "end": round(at + w["end"], 3)} for w in aw]
    out_lines.append({"id": lid, "file": take, "at": at, "words": abs_words})
    voice_tags.append(f'  <audio id="vo-{lid}" src="assets/audio/vo-{lid}.wav" data-start="{at}" data-track-index="10" data-volume="1"></audio>')
    end = at + d
    nxt = cfg["lines"][i + 1]["at"] if i + 1 < len(cfg["lines"]) else None
    if nxt is not None and end > float(nxt):
        problems.append(f"{lid}: audio ends {end:.2f}s, after next line starts {nxt}s (same voice track: move `at`)")
    if duration and end > duration:
        problems.append(f"{lid}: audio ends {end:.2f}s, past the film duration {duration}s")
    print(f"{lid}: {take} at {at:.2f}s, {d:.2f}s long, {len(aw)} words, first '{aw[0]['text']}' {abs_words[0]['start']:.2f}s, last ends {abs_words[-1]['end']:.2f}s")

(proj / "work/timing.json").write_text(json.dumps({"duration": duration, "lines": out_lines}, indent=1, ensure_ascii=False))
idx = proj / "index.html"
html = idx.read_text()
block = "<!-- VOICE:BEGIN (written by ip-timing.py) -->\n" + "\n".join(voice_tags) + "\n  <!-- VOICE:END -->"
html, n = re.subn(r"<!-- VOICE:BEGIN[^>]*-->[\s\S]*?<!-- VOICE:END -->", block, html)
if n:
    idx.write_text(html)
else:
    print("index.html has no VOICE markers: add the <audio> tags yourself:\n" + "\n".join(voice_tags))
for p in problems:
    print("WARN", p)
print(f"wrote work/timing.json ({sum(len(l['words']) for l in out_lines)} words)")

"""Place the narration files on the timeline (whole, unaltered) -> work/audio/narration-<range>.wav (48 kHz mono, 24-bit).
Usage: python3 build-narration.py [end_seconds]"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
tl = json.load(open(ROOT / "work/timeline.json"))
end = float(sys.argv[1]) if len(sys.argv) > 1 else tl["total"]
parts = [p for p in tl["parts"] if p["start"] < end]
ins, flt = [], []
for i, p in enumerate(parts):
    ins += ["-i", str(ROOT / p["file"])]
    ms = round(p["start"] * 1000)
    flt.append(f"[{i}]adelay={ms}:all=1[d{i}]")
mix = "".join(f"[d{i}]" for i in range(len(parts)))
flt.append(f"{mix}amix=inputs={len(parts)}:normalize=0:duration=longest,apad,atrim=0:{end},aformat=sample_rates=48000:channel_layouts=mono[o]")
out = ROOT / f"work/audio/narration-0-{end:g}.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[o]", "-c:a", "pcm_s24le", str(out)], check=True)
print(out)

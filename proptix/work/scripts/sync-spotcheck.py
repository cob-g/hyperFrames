"""Keyword sync spot check on the rendered file: for 20 key words, extract the frames 2 frames before the
word's onset, on the onset frame, and 2 and 8 frames after, then tile them (one row per word) for review.
Usage: python3 work/scripts/sync-spotcheck.py <video.mp4> <out.jpg>
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw
ROOT = Path(__file__).resolve().parents[2]
V, OUT = sys.argv[1], sys.argv[2]
K = json.loads(re.search(r"window.K = (\{.*?\});", (ROOT / "hf/timing.js").read_text(), re.S).group(1))
KEYS = [("p1_direction", "Direction icon"), ("p2_execution", "Execution"), ("p2_both", "Both count stamp"), ("p3_situation", "Outcome 1"),
        ("p3_90", "Outcome 2: 90-day"), ("p4_coaching", "Coaching card"), ("p4_strategy", "Strategy tag"), ("p5_first", "Lesson 1 row"),
        ("p5_orbit", "Lesson 4 row: Orbit"), ("p6_learning", "Satellite: Learning"), ("p6_7day", "7-day deal cycle"), ("p7_stride", "STRIDE layer"),
        ("p7_delivery", "Property B"), ("p8_outcome", "90-day outcome card"), ("p8_milestone", "Next milestone tab"), ("p9_most", "Loop node 1"),
        ("p10_dealclinic", "Card lands: Deal Clinic"), ("p10_technical", "Card lands: Technical support"), ("p11_confirm", "Confirm tags"), ("p12_90", "90-day plan chip")]
OFFS = [-2, 0, 2, 8]
W, H = 384, 216
sheet = Image.new("RGB", (W * len(OFFS) + 260, H * len(KEYS)), (255, 255, 255))
d = ImageDraw.Draw(sheet)
rows = []
with tempfile.TemporaryDirectory() as td:
    for r, (k, label) in enumerate(KEYS):
        onset = K[k]; f0 = round(onset * 30)
        d.text((8, r * H + 8), f"{label}\n{k}\nonset {onset:.3f} s\nframe {f0}", fill=(0, 0, 0))
        for c, o in enumerate(OFFS):
            f = f0 + o; p = Path(td) / f"{r}-{c}.png"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{f / 30:.4f}", "-i", V, "-frames:v", "1", "-vf", f"scale={W}:{H}", str(p)], check=True)
            sheet.paste(Image.open(p), (260 + c * W, r * H))
        rows.append({"key": k, "label": label, "onset": onset, "onsetFrame": f0})
sheet.save(OUT, quality=85)
json.dump(rows, open(Path(OUT).with_suffix(".json"), "w"), indent=1)
print(OUT, "columns: -2 f, onset, +2 f, +8 f")

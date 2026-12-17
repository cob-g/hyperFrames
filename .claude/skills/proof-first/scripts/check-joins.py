"""Listen to every join of a proof-first render: unprompted Whisper over each re-sequenced join, printed next to what
the transcript says there, so a clipped line end ("...seamless process." without "I did all of this") or a stray word
from the neighbouring line shows up. Joins where the two differ much are marked CHECK; listen to those.

This caught the 2026-12-14 cut-tool drift (02 v2: ~14 bad joins; v3/v4: all 34 clean). Run it on every render.

usage: ~/.cache/hyperframes/align-venv/bin/python -I check-joins.py <render.mp4> <work/cutmap.json> <assets/transcript.json> [pre] [post]
       (from the project folder; pre/post = seconds heard before/after each join, default 1.4 / 1.2)"""
import difflib, json, os, re, subprocess, sys, tempfile

if len(sys.argv) < 4:
    sys.exit(__doc__)
import mlx_whisper

media, cutmap, trans = sys.argv[1:4]
pre = float(sys.argv[4]) if len(sys.argv) > 4 else 1.4
post = float(sys.argv[5]) if len(sys.argv) > 5 else 1.2
joins = json.load(open(cutmap))["segJoins"]
words = json.load(open(trans))["words"]
norm = lambda s: re.sub(r"[^a-z0-9' ]", " ", s.lower()).split()
flagged = 0
with tempfile.TemporaryDirectory() as tmp:
    for j in [0.0] + joins:
        a = max(0.0, j - pre)
        wav = os.path.join(tmp, "w.wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{j + post - a:.3f}", "-i", media,
                        "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
        r = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-mlx", language="en",
                                   condition_on_previous_text=False, temperature=0.0)
        heard = " ".join(s["text"].strip() for s in r["segments"])
        want = " ".join(w["text"] for w in words if a - 0.05 <= w["start"] < j + post)
        ratio = difflib.SequenceMatcher(None, norm(heard), norm(want)).ratio()
        mark = "CHECK" if ratio < 0.6 else "ok   "
        flagged += mark == "CHECK"
        print(f"{mark} {j:7.2f}  heard: {heard}\n              text : {want}", flush=True)
print(f"\n{len(joins) + 1} joins, {flagged} to listen to (CHECK). Whisper mishears names and numbers: a CHECK is a "
      f"prompt to listen, not a verdict.")

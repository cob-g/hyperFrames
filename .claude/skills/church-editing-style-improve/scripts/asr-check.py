"""Unprompted speech recognition of a file or part of it, for checks only: a clip whose first word
looks missing from the transcript (the reel's opening "Ang" was found this way), or the final mix
(every line must be heard as said). Nothing here feeds the captions; they come from the aligned words.

Usage (the kit's alignment venv, which has mlx_whisper):
  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-editing-style-improve/scripts/asr-check.py <file> [--lang tl] [--from S] [--to S]

Prints one line per segment with its times (in the file's own seconds when --from is given). Whisper
large-v3 (MLX), no prompt and no previous-text conditioning, so it cannot copy the transcript.
"""
import os, subprocess, sys, tempfile

args = sys.argv[1:]
if not args or args[0] in ("-h", "--help"):
    sys.exit(__doc__)
def opt(k, d=None):
    return args[args.index(k) + 1] if k in args else d
src, lang = args[0], opt("--lang", "tl")
t0, t1 = opt("--from"), opt("--to")
try:
    import mlx_whisper
except ImportError:
    sys.exit("missing mlx_whisper: ~/.cache/hyperframes/align-venv/bin/python -m pip install mlx-whisper")

with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, "check.wav")
    cut = (["-ss", t0] if t0 else []) + (["-to", t1] if t1 else [])
    subprocess.run(["ffmpeg", "-v", "error", "-y", *cut, "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    r = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-mlx", language=lang,
                               condition_on_previous_text=False, temperature=0.0)
base = float(t0 or 0)
for s in r["segments"]:
    print("%8.2f-%8.2f %s" % (s["start"] + base, s["end"] + base, s["text"].strip()))

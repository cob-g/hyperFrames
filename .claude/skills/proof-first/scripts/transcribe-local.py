"""Transcribe a raw recording on this Mac with MLX Whisper (large-v3-turbo, word timestamps): free, nothing is uploaded.
This is what Ryan batch 1 used. Force-align the result afterwards (church-text-effect/scripts/align-words.py) so every
word lands on its sound; the cutting tools and the captions read the aligned file.

ElevenLabs Scribe is the kit's default when the owner chooses it (docs/TOOLS-AND-API-KEYS.md); then skip this.

usage: ~/.cache/hyperframes/align-venv/bin/python -I transcribe-local.py <raw.mp4> <out.json> [language=en]
       writes {text, segments[{start, end, text, words[{text, start, end, probability}]}]}, the input align-words.py takes"""
import json, os, subprocess, sys, tempfile

if len(sys.argv) < 3:
    sys.exit(__doc__)
import mlx_whisper

src, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "en"
with tempfile.TemporaryDirectory() as tmp:
    wav = os.path.join(tmp, "a.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    r = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language=lang,
                               word_timestamps=True, condition_on_previous_text=False)
for s in r["segments"]:   # the batch-1 shape: each word as {text, start, end, probability}
    s["words"] = [{"text": w["word"].strip(), "start": w["start"], "end": w["end"], "probability": w.get("probability")}
                  for w in s.get("words", [])]
segs = [{k: s[k] for k in ("start", "end", "text", "words")} for s in r["segments"]]
json.dump({"text": r["text"], "segments": segs}, open(out, "w"), ensure_ascii=False)
n = sum(len(s.get("words", [])) for s in r["segments"])
print(f"wrote {out}: {len(r['segments'])} segments, {n} words")

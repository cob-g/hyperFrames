"""check_take.py CHUNKDIR TAKE -> JSON line: wpm, word diffs (per-line large-v3 transcripts joined), Proptix readings."""
import sys, json, re, subprocess, difflib, os, tempfile
C, T = sys.argv[1], sys.argv[2]; wav = f"{C}/{T}.wav"; HF = "/Users/cob/HyperFrames"
lines = open(f"{C}/script.txt").read().strip().split("\n")
words = " ".join(lines).replace("—", " ").split()
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ar", "16000", "-ac", "1", f"{C}/{T}.16k.wav"], check=True)
d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]))
json.dump({"words": [{"text": w, "start": i*d/len(words), "end": (i+1)*d/len(words)} for i, w in enumerate(words)]}, open(f"{C}/{T}.rough.json", "w"))
subprocess.run([os.path.expanduser("~/.cache/hyperframes/align-venv/bin/python"), "-I", f"{HF}/.claude/skills/church-text-effect/scripts/align-words.py", wav, f"{C}/{T}.rough.json", "--out", f"{C}/{T}.aligned.json"], capture_output=True, cwd=HF)
W = json.load(open(f"{C}/{T}.aligned.json"))["words"]
speech = W[-1]["end"] - W[0]["start"]; wpm = len(words) * 60 / speech
norm = lambda t: re.sub(r"[^a-z0-9' ]", " ", t.lower().replace("’", "'").replace("90-day", "ninety day").replace("90 day", "ninety day").replace("lesson 2", "lesson two").replace("lesson 3", "lesson three").replace("-", " ")).split()
tmp = tempfile.mkdtemp(); i = 0; heard = []; pauses = []
for k, l in enumerate(lines):
    n = len(l.replace("—", " ").split()); ws = W[i:i+n]; i += n
    if i < len(W): pauses.append(round(W[i]["start"] - ws[-1]["end"], 2))
    a, b = max(0, ws[0]["start"] - 0.25), ws[-1]["end"] + 0.25; clip = f"{tmp}/l{k}.wav"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(a), "-to", str(b), "-i", f"{C}/{T}.16k.wav", clip], check=True)
    out = ""
    for _ in range(3):
        out = subprocess.run(["whisper-cli", "-m", os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-large-v3.bin"), "-f", clip, "-nt", "-np"], capture_output=True, text=True).stdout.strip()
        if out: break
    heard.append(out)
ref, hyp = norm(" ".join(lines)), norm(" ".join(heard))
brand_ok = lambda h: re.fullmatch(r"prop ?(tix|tics|ticks|tic)", h) is not None
diffs, brands = [], []
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
    if op == "equal": continue
    r, h = " ".join(ref[i1:i2]), " ".join(hyp[j1:j2])
    if r == "proptix": brands.append(h); continue
    if op == "insert" and hyp[j1:j2] == ref[max(0, i1-(j2-j1)):i1]: continue  # boundary duplicate from clip padding
    diffs.append(f"«{r}»→«{h}»")
brands_bad = [b for b in brands if not brand_ok(b)]
print(json.dumps({"take": T, "len": round(d, 2), "wpm": round(wpm, 1), "diffs": diffs, "proptix_variants": brands, "proptix_bad": brands_bad, "pauses": pauses}))

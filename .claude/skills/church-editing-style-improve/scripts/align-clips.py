"""Re-time every clip's words by CTC forced alignment, so each caption word pops on the frame the
speaker starts it.

Whisper's attention word times run early inside continuous speech. On the Beyond Ordinary sermon
reel, 81 of 96 words were early: median 240 ms, worst 1.7 s. Several were put before a pause the
speaker takes. The box-flash captions then read ahead of the voice and feel rushed. This aligns
each clip's words to its own audio with MMS (MahmoudAshraf/mms-300m-1130-forced-aligner, 20 ms
frames, Latin letters, any Latin-script language including Tagalog and Taglish).

Usage (the kit's alignment venv; the model downloads once, about 1.3 GB):
  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-editing-style-improve/scripts/align-clips.py <project>
  (if transformers is missing: <venv>/bin/python -m pip install "transformers>=4.40,<5")

Reads assets/footage/shots.json and <id>.words.raw.json from extract-shots.mjs, and writes
<id>.words.json (clip time, with each word's first vowel as "nucleus"). Only the kept range of each
clip (plus 0.12 s) is aligned, because the handles hold neighbouring speech.

- Missing words and hand fixes both go in assets/footage/word-fixes.json:
  { "add":   [ { "clip": "k01", "word": "Ang", "start": 0.55, "why": "heard by ASR on the clip alone" } ],
    "fixes": [ { "clip": "k08", "word": "Service", "start": 0.67, "why": "..." } ] }
  - "add": a word the transcript missed, at a rough clip time. "Ang" was added when speech
    recognition on the clip alone heard it. The aligner places only the words it is given, and
    re-extracting regenerates the raw lists, so additions live here.
  - "fixes": corrections applied after alignment.
  Use one when ct-audit --voice flags a word, typically one starting with a soft 's'/'h' after a breath.
- Report: every word's shift is written to review/alignment.txt.
"""
import json, os, re, subprocess, sys, unicodedata
import numpy as np

try:
    import torch
    from transformers import Wav2Vec2ForCTC
    from huggingface_hub import snapshot_download
except ImportError as e:
    sys.exit(f"missing {e.name}: <venv>/bin/python -m pip install \"transformers>=4.40,<5\" (torch is needed too)")

P = os.path.abspath(sys.argv[1])
FOOT = os.path.join(P, "assets", "footage")
SR, HOP, PAD = 16000, 320, 0.12
path = snapshot_download("MahmoudAshraf/mms-300m-1130-forced-aligner")
model = Wav2Vec2ForCTC.from_pretrained(path).eval()
vocab = json.load(open(os.path.join(path, "vocab.json")))
BLANK = vocab["<blank>"]


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    w = "".join(c for c in w if not unicodedata.combining(c)).replace("’", "'")
    return re.sub(r"[^a-z']", "", w).strip("'")


def audio(clip, t0, t1):
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-to", f"{t1:.3f}", "-i", os.path.join(FOOT, f"{clip}.mov"),
                        "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()


def emissions(x):
    x = (x - x.mean()) / (x.std() + 1e-7)
    with torch.inference_mode():
        return torch.log_softmax(model(torch.from_numpy(x)[None]).logits[0], -1).numpy()


def force_align(em, tokens):
    ext = [BLANK]
    for t in tokens:
        ext += [t, BLANK]
    S, T = len(ext), em.shape[0]
    NEG = -1e30
    dp = np.full((T, S), NEG); bp = np.zeros((T, S), dtype=np.int8)
    e = em[:, ext]
    dp[0, 0], dp[0, 1] = e[0, 0], e[0, 1]
    can_skip = np.array([s >= 2 and ext[s] != BLANK and ext[s] != ext[s - 2] for s in range(S)])
    for t in range(1, T):
        stay = dp[t - 1]
        step = np.concatenate([[NEG], dp[t - 1, :-1]])
        skip = np.where(can_skip, np.concatenate([[NEG, NEG], dp[t - 1, :-2]]), NEG)
        best = np.stack([stay, step, skip]); k = best.argmax(0)
        dp[t] = best[k, np.arange(S)] + e[t]; bp[t] = k
    s = S - 1 if dp[-1, S - 1] >= dp[-1, S - 2] else S - 2
    frames = [[] for _ in tokens]
    for t in range(T - 1, -1, -1):
        if ext[s] != BLANK:
            frames[(s - 1) // 2].append(t)
        s -= int(bp[t, s])
    return frames


FIXES = json.load(open(os.path.join(FOOT, "word-fixes.json"))) if os.path.exists(os.path.join(FOOT, "word-fixes.json")) else {}
ADDS = FIXES.get("add", [])
report = []
for sh in json.load(open(os.path.join(FOOT, "shots.json"))):
    clip = sh["id"]
    words = json.load(open(os.path.join(FOOT, f"{clip}.words.raw.json")))["words"]
    # Words the transcript missed (word-fixes.json "add"), placed at a rough time; the aligner places them exactly.
    words = sorted(words + [{"text": a["word"], "start": a["start"], "end": a.get("end", a["start"] + 0.2)} for a in ADDS if a["clip"] == clip], key=lambda w: w["start"])
    t0, t1 = sh["in"] - PAD, sh["out"] + PAD
    em = emissions(audio(clip, t0, t1))
    toks, owner, isv = [], [], []
    for i, w in enumerate(words):
        for c in norm(w["text"]):
            if c in vocab:
                toks.append(vocab[c]); owner.append(i); isv.append(c in "aeiouy")
    fr = force_align(em, toks) if toks else []
    first, last, vowel = {}, {}, {}
    for k, i in enumerate(owner):
        if fr[k]:
            first[i] = min(first.get(i, 10 ** 9), min(fr[k])); last[i] = max(last.get(i, -1), max(fr[k]))
            if isv[k] and i not in vowel:
                vowel[i] = min(fr[k])
    out = []
    for i, w in enumerate(words):
        st = t0 + first[i] * HOP / SR if i in first else w["start"]
        en = t0 + (last[i] + 1) * HOP / SR if i in first else w["end"]
        nu = t0 + vowel.get(i, first.get(i, 0)) * HOP / SR if i in first else st
        out.append({"text": w["text"], "start": round(st, 3), "end": round(en, 3), "nucleus": round(nu, 3)})
        report.append(f"{clip} {w['text']:<16} input {w['start']:7.3f}  aligned {st:7.3f}  shift {1000 * (st - w['start']):+6.0f} ms")
    json.dump({"aligner": "mms-300m-1130-forced-aligner (CTC, 20 ms)", "words": out}, open(os.path.join(FOOT, f"{clip}.words.json"), "w"), indent=1)

for fx in FIXES.get("fixes", []):
    f = os.path.join(FOOT, f"{fx['clip']}.words.json")
    j = json.load(open(f))
    w = next(w for w in j["words"] if w["text"].strip(".,?!") == fx["word"])
    report.append(f"{fx['clip']} {w['text']:<16} hand fix {w['start']:.3f} -> {fx['start']:.3f}")
    w["start"] = fx["start"]
    json.dump(j, open(f, "w"), indent=1)

os.makedirs(os.path.join(P, "review"), exist_ok=True)
open(os.path.join(P, "review", "alignment.txt"), "w").write("\n".join(report) + "\n")
shifts = np.array([float(r.split("shift")[1].split()[0]) for r in report if "shift" in r])
if len(shifts):
    a = np.abs(shifts)
    print(f"{len(shifts)} words aligned: median |shift| {np.median(a):.0f} ms, 90th pct {np.percentile(a, 90):.0f} ms, max {a.max():.0f} ms; "
          f"early in the input by >=100 ms: {int((shifts >= 100).sum())}. Report: review/alignment.txt")

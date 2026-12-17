"""Re-time a transcript's words by CTC forced alignment, so every caption word pops on the frame
the speaker starts it.

Whisper-style word times (attention/DTW timestamps) can run early inside continuous speech: on the
"Beyond Ordinary" sermon edit, 81 of 96 words were early, median 240 ms and up to 1.7 s, which made
the box-flash captions feel rushed. This aligns the same words to the audio with MMS
(MahmoudAshraf/mms-300m-1130-forced-aligner: 20 ms frames, Latin letters, any language written in
Latin script, including Tagalog and Taglish). Aligned starts land within about 20 ms of the audible
onset (measured against the voice's energy rise after silences).

Usage (the kit's alignment venv; the model downloads once, about 1.3 GB):
  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/church-text-effect/scripts/align-words.py \
      <media> <transcript.json> --out <aligned.json> [--max-chunk 60]
If transformers is missing: ~/.cache/hyperframes/align-venv/bin/python -m pip install "transformers>=4.40,<5"

The transcript may be {words:[...]}, a flat list, or Whisper {segments:[{words:[...]}]}; its times
must be in the media's time (roughly right is enough: they only choose where to cut long media into
chunks, at its widest pauses). The output is {words:[{text,start,end,nucleus}]} (nucleus: the first
vowel, for reference). Every word keeps its text exactly. A shift report goes to stdout.
"""
import argparse, json, re, subprocess, sys, unicodedata
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("media"); ap.add_argument("transcript")
ap.add_argument("--out", required=True)
ap.add_argument("--max-chunk", type=float, default=60.0, help="seconds of audio aligned in one pass")
ap.add_argument("--pad", type=float, default=0.3, help="seconds of audio kept around each chunk's words")
a = ap.parse_args()

try:
    import torch
    from transformers import Wav2Vec2ForCTC
    from huggingface_hub import snapshot_download
except ImportError as e:
    sys.exit(f"missing {e.name}: install with  <venv>/bin/python -m pip install \"transformers>=4.40,<5\"  (torch is needed too)")

SR, HOP = 16000, 320
path = snapshot_download("MahmoudAshraf/mms-300m-1130-forced-aligner")
model = Wav2Vec2ForCTC.from_pretrained(path).eval()
vocab = json.load(open(f"{path}/vocab.json"))
BLANK = vocab["<blank>"]


def load_words(f):
    j = json.load(open(f))
    if isinstance(j, dict) and "segments" in j:
        ws = [w for s in j["segments"] for w in s.get("words", [])]
    else:
        ws = j if isinstance(j, list) else j.get("words", [])
    out = []
    for w in ws:
        if w.get("type", "word") != "word":
            continue
        t = str(w.get("text", w.get("word", ""))).strip()
        if t and w.get("start") is not None:
            out.append({"text": t, "start": float(w["start"]), "end": float(w.get("end", w["start"]))})
    return out


def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    w = "".join(c for c in w if not unicodedata.combining(c)).replace("’", "'")
    return re.sub(r"[^a-z']", "", w).strip("'")


def audio(t0, t1):
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0, t0):.3f}", "-to", f"{t1:.3f}", "-i", a.media,
                        "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()


def emissions(x):
    x = (x - x.mean()) / (x.std() + 1e-7)
    with torch.inference_mode():
        return torch.log_softmax(model(torch.from_numpy(x)[None]).logits[0], -1).numpy()


def force_align(em, tokens):
    """Viterbi over [blank, c1, blank, ..., cN, blank]; the frames each token occupies."""
    ext = [BLANK]
    for t in tokens:
        ext += [t, BLANK]
    S, T = len(ext), em.shape[0]
    if T < len(tokens):
        raise ValueError("a chunk's audio is shorter than its letters; check the transcript times")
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


words = load_words(a.transcript)
if not words:
    sys.exit("no words in the transcript")
# Chunks: cut long media at its widest pauses so each pass stays under --max-chunk seconds.
chunks, cur = [], [0]
for i in range(1, len(words)):
    if words[i]["end"] - words[cur[0]]["start"] > a.max_chunk:
        gaps = [(words[j]["start"] - words[j - 1]["end"], j) for j in cur[1:]] or [(0, i)]
        _, cut = max(gaps)
        chunks.append([k for k in cur if k < cut]); cur = [k for k in cur if k >= cut]
    cur.append(i)
chunks.append(cur)

out, shifts = [dict(w) for w in words], []
for ch in chunks:
    t0 = words[ch[0]]["start"] - a.pad
    t1 = words[ch[-1]]["end"] + a.pad
    if ch[0] > 0:
        t0 = max(t0, (words[ch[0] - 1]["end"] + words[ch[0]]["start"]) / 2)
    if ch[-1] + 1 < len(words):
        t1 = min(t1, (words[ch[-1]]["end"] + words[ch[-1] + 1]["start"]) / 2)
    t0 = max(0.0, t0)
    em = emissions(audio(t0, t1))
    toks, owner, isv = [], [], []
    for i in ch:
        for c in norm(words[i]["text"]):
            if c in vocab:
                toks.append(vocab[c]); owner.append(i); isv.append(c in "aeiouy")
    if not toks:
        continue
    fr = force_align(em, toks)
    first, last, vowel = {}, {}, {}
    for k, i in enumerate(owner):
        if fr[k]:
            first[i] = min(first.get(i, 10 ** 9), min(fr[k])); last[i] = max(last.get(i, -1), max(fr[k]))
            if isv[k] and i not in vowel:
                vowel[i] = min(fr[k])
    for i in ch:
        if i in first:
            st = t0 + first[i] * HOP / SR
            out[i] = {"text": words[i]["text"], "start": round(st, 3), "end": round(t0 + (last[i] + 1) * HOP / SR, 3),
                      "nucleus": round(t0 + vowel.get(i, first[i]) * HOP / SR, 3)}
            shifts.append(1000 * (st - words[i]["start"]))

json.dump({"aligner": "mms-300m-1130-forced-aligner (CTC, 20 ms)", "source": a.transcript, "words": out},
          open(a.out, "w"), indent=1)
s = np.abs(np.array(shifts))
print(f"{len(shifts)}/{len(words)} words aligned in {len(chunks)} pass(es); shift from the input times: "
      f"median {np.median(s):.0f} ms, 90th percentile {np.percentile(s, 90):.0f} ms, max {s.max():.0f} ms. "
      f"Early in the input by >=100 ms: {sum(x >= 100 for x in shifts)}; late: {sum(x <= -100 for x in shifts)}.")
print(f"wrote {a.out}")

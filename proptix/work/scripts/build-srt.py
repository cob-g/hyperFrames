"""Captions (SRT) from the force-aligned words. Not burned in.

Max 2 lines, about 42 characters per line; cues break at sentence ends, commas before long
phrases, or pauses over 0.45 s. Brand terms per the brief: Proptix, STRIDE, Orbit, Deal Clinic,
Operator, Launch, Enterprise Circle. Usage: python3 build-srt.py <out.srt> [end_seconds]
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1]); END = float(sys.argv[2]) if len(sys.argv) > 2 else 1e9
W = [w for w in json.load(open(ROOT / "work/vo-words.json"))["words"] if w["start"] < END]
toks = [w["text"] for w in W]
# multi-word house style
joined = " ".join(toks)
for a, b in (("deal clinic", "Deal Clinic"), ("enterprise circle", "Enterprise Circle"), ("Operator launch", "Operator Launch"),
             ("things–", "things:")):
    joined = joined.replace(a, b)
toks = joined.split(" ")
assert len(toks) == len(W)
MAXL = 42
CONJ = {"and", "or", "but", "rather", "then", "so", "even", "while", "because", "if"}
WEAK = {"a", "an", "the", "of", "to", "and", "or", "your", "you", "is", "in", "on", "for", "with", "can", "be", "will", "we", "it's", "my", "are"}
def fits(ix):
    ws = [toks[j] for j in ix]
    if len(" ".join(ws)) <= MAXL: return True
    return any(len(" ".join(ws[:k])) <= MAXL and len(" ".join(ws[k:])) <= MAXL for k in range(1, len(ws)))
cues, cur = [], []
i = 0
while i < len(W):
    if cur and not fits(cur + [i]):
        # back up from a weak ending to the last comma or strong word
        cut = None
        for k in range(len(cur) - 1, max(0, len(cur) - 7), -1):
            if toks[cur[k]][-1] in ",;:": cut = k + 1; break
            if re.sub(r"[^a-z]", "", toks[cur[k]].lower()) in CONJ and k >= 2: cut = k; break
        if cut is None:
            cut = len(cur)
            while cut > 2 and re.sub(r"[^a-z']", "", toks[cur[cut - 1]].lower()) in WEAK: cut -= 1
        cues.append(cur[:cut]); cur = cur[cut:]
        continue
    cur.append(i)
    w, nxt = W[i], (W[i + 1] if i + 1 < len(W) else None)
    text = " ".join(toks[j] for j in cur)
    gap = (nxt["start"] - w["end"]) if nxt else 9
    if nxt is None or gap > 0.9 or toks[i][-1] in ".?!" or (gap > 0.45 and len(text) > 14) or (toks[i][-1] in ",:;" and len(text) > 50):
        cues.append(cur); cur = []
    i += 1
if cur: cues.append(cur)
def tc(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); se, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{se:02d},{ms:03d}"
def wrap(ws):
    s = " ".join(ws)
    if len(s) <= MAXL: return s
    best = None
    for k in range(1, len(ws)):
        a, b = " ".join(ws[:k]), " ".join(ws[k:])
        if len(a) <= MAXL and len(b) <= MAXL:
            score = abs(len(a) - len(b)) - (8 if ws[k - 1][-1] in ",.:;" else 0)
            if best is None or score < best[0]: best = (score, a + "\n" + b)
    return best[1] if best else s
lines = []
for n, c in enumerate(cues, 1):
    s = W[c[0]]["start"]
    e = W[c[-1]]["end"] + 0.25
    if n < len(cues): e = min(e, W[cues[n][0]]["start"] - 0.04)
    e = max(e, s + 1.0)
    lines += [str(n), f"{tc(s)} --> {tc(e)}", wrap([toks[j] for j in c]), ""]
out.write_text("\n".join(lines))
print(out, len(cues), "cues")

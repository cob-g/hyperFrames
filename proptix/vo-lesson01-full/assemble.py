"""Assemble the full Lesson 01 VO from the picked takes: inserts, pace fixes, trims, loudness match, even gaps."""
import sys, json, subprocess, re, os, numpy as np, soundfile as sf
F = sys.argv[1]; OUT = os.path.expanduser("~/Desktop/Aussie-VO/lesson01-full-vo")
PICK = [("c01-welcome", "take3", 1, []), ("c02-execution", "take3", 1, []), ("c03-outcomes", "take1", 1, []),
        ("c04-connected", "take4", 1, []), ("c05-lessons", "take3", 1, []), ("c06-orbit", "take1", 1, []),
        ("c07-layers", "take2", 1.057, []), ("c08-workspace", "take3", 1, []), ("c09-rhythm", "take3", 1, []),
        ("c10-support", "take2", 1, [("line", 2, 1.0), ("line", 4, 1.0)]), ("c11-first-action", "take1", 0.957, []),
        ("c12a-wrapup", "take1", 0.939, [("word", "Remember:", 0.61)]), ("c12b-final-line", "take1", 1, []), ("c13-signoff", "take3", 1, [])]
GAP_AFTER = {"c12a-wrapup": 0.75, "c12b-final-line": 1.2}
def dbfs(x): return 20*np.log10(np.sqrt(np.mean(x**2)) + 1e-12)
def lufs(path):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])
proc = []
for c, t, tempo, ins in PICK:
    a, sr = sf.read(f"{F}/{c}/{t}.wav", dtype="float64"); assert sr == 24000
    W = json.load(open(f"{F}/{c}/{t}.aligned.json"))["words"]; L = open(f"{F}/{c}/script.txt").read().strip().split("\n")
    ends = np.cumsum([len(l.replace("—", " ").split()) for l in L]) - 1
    notes, pts = [], []
    for kind, key, target in ins:
        wi = ends[key-1] if kind == "line" else [w["text"] for w in W].index(key)
        g0, g1 = W[wi]["end"], W[wi+1]["start"]; add = target - (g1 - g0)
        if add <= 0.01: continue
        mid = (g0 + g1) / 2; m = int(mid*sr)
        pts.append((m, add)); notes.append(f"+{add:.2f}s silence at {mid:.2f}s (gap {g1-g0:.2f}→{target:.2f}s, background {dbfs(a[m-1200:m+1200]):.0f} dBFS)")
    for m, add in sorted(pts, reverse=True):
        a = np.concatenate([a[:m], np.zeros(int(add*sr)), a[m:]])
    tmp = f"{F}/{c}/_edit.wav"; sf.write(tmp, a, sr, subtype="FLOAT")
    if tempo != 1:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", f"atempo={tempo}", "-c:a", "pcm_f32le", f"{F}/{c}/_edit2.wav"], check=True)
        a, _ = sf.read(f"{F}/{c}/_edit2.wav", dtype="float64"); notes.append(f"atempo {tempo}")
    w = int(0.01*sr); env = np.array([np.sqrt(np.mean(a[j:j+w]**2)) for j in range(0, len(a)-w, w)])
    on = np.where(20*np.log10(env+1e-12) > -45)[0]; s0 = max(0, on[0]*w - int(0.12*sr)); s1 = min(len(a), (on[-1]+1)*w + int(0.15*sr))
    a = a[s0:s1]; sf.write(tmp, a, sr, subtype="FLOAT")
    proc.append((c, t, a, lufs(tmp), notes))
target = float(np.median([p[3] for p in proc]))
full, marks, pos = [], [], 0.0
for k, (c, t, a, L, notes) in enumerate(proc):
    a = a * 10**((target - L)/20); n = f"{k+1:02d}-" + re.sub(r"^c\d+[ab]?-", "", c)
    sf.write(f"{F}/{c}/_final24.wav", a, 24000, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{F}/{c}/_final24.wav", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s24le", f"{OUT}/{n}-48k.wav"], check=True)
    marks.append((n, t, pos, len(a)/24000, L, notes)); full.append(a); pos += len(a)/24000
    if k < len(proc)-1:
        g = GAP_AFTER.get(c, 1.1); full.append(np.zeros(int(g*24000))); pos += g
x = np.concatenate(full); pk = 20*np.log10(np.max(np.abs(x)))
if pk > -1.0: x *= 10**((-1.0 - pk)/20); pk = -1.0
sf.write(f"{F}/full24.wav", x, 24000, subtype="FLOAT")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"{F}/full24.wav", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s24le", f"{OUT}/proptix-lesson01-full-vo-48k.wav"], check=True)
print(f"chunk loudness matched to {target:.1f} LUFS; full peak {pk:.1f} dBFS; length {len(x)/24000:.2f}s")
for n, t, s, d, L, notes in marks: print(f"{s:7.2f}s  {n:18} {t}  {d:5.2f}s  {'; '.join(notes)}")
json.dump([{"file": f"{n}-48k.wav", "take": t, "start": round(s, 3), "dur": round(d, 3), "edits": notes} for n, t, s, d, L, notes in marks], open(f"{OUT}/timings.json", "w"), indent=1)

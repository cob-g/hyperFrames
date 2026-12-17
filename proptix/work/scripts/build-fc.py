"""Assemble the lesson in FilmCraft (headless 0.2.1 CLI) and export.

V1 scene renders; A1 narration (whole files, unaltered) with highpass 80 Hz, de-esser and 3:1
compression; A2 music bed (section treatments baked in by build-music.py) with a 3 kHz dip and volume automation (ducking with 350-450 ms ramps,
drop-outs for gags, returning on a downbeat); A3-A10 sound effects at their cue-sheet levels;
Mix bus limiter; C1 captions (sidecar, never burned in).
Usage: python3 build-fc.py <name> <end_seconds> <scene:start> ... [--export out.mp4] [--master out.mov]
"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
F = "/Users/cob/Projects/filmcraft/target/macos-package/bin/filmcraft-cli"
TPS = 254016000000
args = sys.argv[1:]
name, END = args[0], float(args[1])
scenes = [(a.split(":")[0], float(a.split(":")[1])) for a in args[2:] if ":" in a and not a.startswith("--")]
opt = {args[i]: args[i + 1] for i in range(len(args) - 1) if args[i].startswith("--")}
PROJ = ROOT / f"work/fc/{name}.fcproj"
MIX = json.load(open(ROOT / "work/audio/mix-settings.json"))

def run(lines, project=None, save=True, save_as=None):
    p = ROOT / "work/fc/_step.jsonl"
    p.write_text("\n".join(json.dumps(l) for l in lines))
    cmd = [F]
    if project: cmd += ["--project", str(project)]
    cmd += ["run", str(p), "--compact"]
    if save_as: cmd += ["--save-as", str(save_as)]
    elif save: cmd += ["--save"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = [json.loads(x) for x in r.stdout.splitlines() if x.startswith("{")]
    bad = [o for o in out if not o.get("ok")]
    if bad or r.returncode:
        print(r.stdout[-2000:], r.stderr[-2000:]); raise SystemExit("FilmCraft step failed")
    return out

tl = json.load(open(ROOT / "work/timeline.json"))
parts = [p for p in tl["parts"] if p["start"] < END - 0.1]
cues = [c for c in json.load(open(ROOT / "work/audio/cues.json"))["cues"] if c["start"] < END]
scene_files = [str(ROOT / f"work/renders/{s}-final.mov") for s, _ in scenes]
vo_files = [str(ROOT / p["file"]) for p in parts]
music = str(ROOT / "work/audio/music-bed.wav")
sfx_names = sorted({c["sound"] for c in cues})
sfx_files = [str(ROOT / f"work/sfx/{n}.wav") for n in sfx_names]
paths = scene_files + vo_files + [music] + sfx_files

# 1. project, sequence, import
out = run([{"id": "file.newProject", "params": {"name": name}},
           {"id": "file.newSequence", "params": {"name": "Proptix Operator Lesson 01", "width": 1920, "height": 1080, "fps": 30,
                                                   "sampleRate": 48000, "video": 2, "audio": 10}},
           {"id": "file.import", "params": {"paths": paths}}], save=False, save_as=PROJ)
items = dict(zip(paths, out[2]["result"]["items"]))

# 2. place everything
place, meta = [], []
for (s, t0), f in zip(scenes, scene_files):
    # exact frame ticks (TPS/30) so scene clips butt with no gap frame
    place.append({"id": "timeline.place", "params": {"item": items[f], "track": "V1", "time": round(t0 * 30) * (TPS // 30), "insert": False}}); meta.append(("scene", s))
for p, f in zip(parts, vo_files):
    place.append({"id": "timeline.place", "params": {"item": items[f], "track": "A1", "time": round(p["start"] * TPS), "insert": False}}); meta.append(("vo", p["part"]))
place.append({"id": "timeline.place", "params": {"item": items[music], "track": "A2", "time": 0, "insert": False}}); meta.append(("music", "bed"))
busy = {k: -1.0 for k in ("A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10")}
for c in cues:
    tr = next((k for k in busy if busy[k] <= c["start"] - 0.005), None)
    if tr is None: raise SystemExit(f"no free SFX track at {c['start']}")
    busy[tr] = c["start"] + c["duration"]; c["track"] = tr
    place.append({"id": "timeline.place", "params": {"item": items[str(ROOT / c['file'])], "track": tr, "time": round(c["start"] * TPS), "insert": False}})
    meta.append(("sfx", c))
out = run(place, project=PROJ)
clips = [o["result"]["clips"] for o in out]

# 3. levels, effects, automation, captions
steps = []
for (kind, m), cl in zip(meta, clips):
    if kind == "vo":
        steps.append({"id": "clip.audioGain", "params": {"clips": cl, "mode": "set", "db": MIX["voClipGainDb"]}})
    elif kind == "music":
        steps.append({"id": "clip.audioGain", "params": {"clips": cl, "mode": "set", "db": MIX["musicClipGainDb"]}})
    elif kind == "sfx":
        steps.append({"id": "clip.audioGain", "params": {"clips": cl, "mode": "set", "db": round(m["gainDb"] + 6 + MIX["sfxTrimDb"], 2)}})
ins = [("A1", "highpass", {"cutoff": 80.0}), ("A1", "deesser", {"frequency": 6500.0, "threshold": MIX["deessThresholdDb"], "reduction": 4.0}),
       ("A1", "single_band_compressor", {"threshold": MIX["compThresholdDb"], "ratio": 3.0, "attack": 8.0, "release": 140.0, "output": MIX["compMakeupDb"]}),
       ("A1", "hard_limiter", {"max": MIX["voLimiterDb"], "boost": 0.0, "lookahead": 7.0, "release": 80.0}),
       ("A2", "simple_eq", {"center": 3000.0, "q": 0.8, "boost": -3.0}),
       ("Mix", "hard_limiter", {"max": MIX["limiterCeilingDb"], "boost": MIX["masterBoostDb"], "lookahead": 7.0, "release": 120.0})]
slot = {}
for strip, eff, prm in ins:
    s_ = slot.get(strip, 0)
    steps.append({"id": "mixer.addInsert", "params": {"strip": strip, "effect": eff, "slot": s_}})
    steps.append({"id": "mixer.setInsert", "params": {"strip": strip, "slot": s_, "params": prm}})
    slot[strip] = s_ + 1
# ducking automation from the force-aligned words
W = [w for w in json.load(open(ROOT / "work/vo-words.json"))["words"] if w["start"] < END]
phr = []
for w in W:
    if phr and w["start"] - phr[-1][1] < MIX.get("duckMergeGap", 1.0): phr[-1][1] = w["end"]
    else: phr.append([w["start"], w["end"]])
DUCK, ATT, REL = MIX["duckDb"], 0.35, 0.45
pts = [(0.0, 0.0)]
for s, e in phr:
    pts += [(max(0, s - ATT - 0.05), 0.0), (s - 0.05, DUCK), (e + 0.1, DUCK), (e + 0.1 + REL, 0.0)]
def val(t):
    v = 0.0
    for a, b in zip(pts, pts[1:]):
        if a[0] <= t <= b[0]:
            return a[1] + (b[1] - a[1]) * ((t - a[0]) / (b[0] - a[0]) if b[0] > a[0] else 1)
    return v
mplan = json.load(open(ROOT / "work/audio/music-plan.json"))
gags = [g for g in MIX["gagDropouts"] if g[0] < END]
cut = []
for g0, g1 in gags:  # silence for the gag, back in on the next downbeat after it
    back = min(d for d in mplan["timelineDownbeats"] if d >= g1)
    cut.append((g0, back))
final = []
for t, v in sorted(pts):
    if any(a - 0.03 <= t <= b for a, b in cut): continue
    final.append((t, v))
for a, b in cut:
    final += [(a - 0.03, val(a - 0.03)), (a, -60.0), (b - 0.02, -60.0), (b, val(b))]
final.sort()
steps.append({"id": "mixer.writeAutomation", "params": {"strip": "A2", "lane": "volume", "points": [[round(t * TPS), round(v, 2)] for t, v in final]}})
srt = ROOT / opt.get("--srt", "out/style-proof/proptix-operator-lesson01-styleproof.srt")
steps.append({"id": "captions.import", "params": {"path": str(srt), "name": "English captions"}})
run(steps, project=PROJ)
json.dump({"gagDropouts": cut, "phrases": phr, "automation": final}, open(ROOT / f"work/fc/{name}-music-automation.json", "w"), indent=1)
json.dump(cues, open(ROOT / f"work/fc/{name}-placed-cues.json", "w"), indent=1)
print("project:", PROJ)

# 4. export
def export(dst, settings):
    r = subprocess.run([F, "--project", str(PROJ), "export", str(dst), "--start", "0", "--end", f"{END:.4f}", "--settings", json.dumps(settings)],
                       capture_output=True, text=True)
    print(r.stdout[-300:], r.stderr[-600:])
if "--export" in opt:
    export(ROOT / opt["--export"], {"bitrateKbps": 14000, "bitrateMode": "vbr2Pass"})
if "--master" in opt:
    export(ROOT / opt["--master"], {"proresProfile": "hq"})
if "--wav" in opt:
    export(ROOT / opt["--wav"], {})

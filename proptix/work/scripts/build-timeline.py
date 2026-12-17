"""Build the narration timeline from force-aligned word times.

Writes work/vo-words.json (every word in global timeline seconds), work/timeline.json (where each
narration file sits) and work/timing.md (scene table with key word times).

Narration files are placed whole (never trimmed, cut or retimed). The gap is file end to next file
start; 0.5 s by default, stretched (max 1.5 s) only where the brief needs a beat.
Run: python3 work/scripts/build-timeline.py   (from the proptix folder)
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
W = ROOT / "work"
FPS = 30

PARTS = [
    # name, scene id, scene title, audio file, gap BEFORE this file (s), why
    ("cold-open", "S00", "Cold open", "audio/cold-open-take3-48k.wav", 3.40, "pre-roll: fly-over, counter, bubble"),
    ("part01", "S01", "Welcome", "audio/part01-welcome-takeC-48k.wav", 1.50, "title hit + hold"),
    ("part02", "S02", "Execution", "audio/part02-execution-take4-48k.wav", 1.20, "bubble: So... more videos to watch?"),
    ("part03", "S03", "Five outcomes", "audio/part03-outcomes-take4-48k.wav", 0.50, ""),
    ("part04", "S04", "One connected environment", "audio/part04-connected-take2-48k.wav", 0.50, ""),
    ("part05", "S05", "Five Launch lessons", "audio/part05-lessons-take5-48k.wav", 1.20, "gag: 7-DAY CHALLENGE banner"),
    ("part06", "S06", "Orbit", "audio/part06-orbit-take6-beat-48k.wav", 0.50, "bubble sits in the take's own pause"),
    ("part07", "S07", "Journey layers", "audio/part07-layers-take3-line5fix-48k.wav", 1.00, "bubble: Wait, which level am I?"),
    ("part08", "S08", "Proptix workspace", "audio/part08-workspace-take7-48k.wav", 0.50, ""),
    ("part09", "S09", "Weekly rhythm", "audio/part09-rhythm-take3-48k.wav", 1.00, "bubble: So... meetings all week?"),
    ("part10", "S10", "Right support", "audio/part10-support-take4-beats-48k.wav", 1.00, "bubble: Who do I even ask?"),
    ("part11", "S11", "First practical action", "audio/part11-first-action-take7-48k.wav", 1.00, "calm push-in to the laptop"),
    ("part12", "S12", "Before Lesson 2", "audio/part12-wrapup-take6-finalfix-48k.wav", 0.80, "checklist moves to centre"),
]
END_SCREEN = 6.0
HEADLINES = {
    "S02": "Move from good intentions to consistent, evidence-led action.",
    "S03": "Finish with a clear starting position and a practical next move.",
    "S04": "Learn the process. Manage the work. Ask for support.",
    "S05": "A short activation sequence, not another seven-day challenge.",
    "S06": "Launch and Orbit connect; your property work continues throughout.",
    "S07": "Your level, your experience and your property stage are different things.",
    "S08": "A home for your plan, properties, commitments and evidence.",
    "S09": "Review your work, act on priorities, report evidence, repeat.",
    "S10": "Bring a defined question and the evidence behind it.",
    "S11": "Review your STRIDE profile and identify what needs confirming.",
    "S12": "One clear next step, not ten new tasks.",
}
# Caption spelling fixes (ASR -> house style). Brand terms per the brief.
FIX = [
    (r"^proptics$", "Proptix"), (r"^proptix$", "Proptix"), (r"^PropTix$", "Proptix"), (r"^Proptics$", "Proptix"),
    (r"^operator$", "Operator"), (r"^orbit$", "Orbit"), (r"^Stride$", "STRIDE"), (r"^stride$", "STRIDE"),
    (r"^launch$", "Launch"), (r"^deal$", None),
]
# Key phrases per part (looked up in the aligned words; first match after the previous key).
KEYS = {
    "cold-open": ["measured", "content", "consume"],
    "part01": ["Welcome to Operator", "direction", "next decision", "support available", "how the Operator experience works",
               "what we expect from you", "first meaningful action", "start from zero", "existing information", "what matters next"],
    "part02": ["execution", "not watching more content", "clarity", "action", "evidence", "Clarity means", "Action means",
               "Evidence means", "how busy you felt", "Some weeks", "decide not to proceed", "Both can represent sound progress"],
    "part03": ["five things", "situation and strategy", "90-day objective", "weekly operating rhythm", "support route",
               "owner and a date", "not simply because you've watched the videos", "move through the process quickly"],
    "part04": ["learning", "coaching", "Proptix is your working environment", "learning resources", "live support",
               "same story over and over", "real property records"],
    "part05": ["five focused lessons", "you are here", "confirm your strategy", "90-day execution plan", "Orbit supports",
               "activate your first actions", "framework", "They are not a waiting room", "keep progressing"],
    "part06": ["Orbit is the environment", "learning", "live sessions", "accountability", "coaching", "property decisions",
               "You do not need to finish", "need more opportunities", "7-day deal cycle", "have a live property",
               "execution resources", "next evidence-based step", "not how many modules"],
    "part07": ["three different ideas", "Operator is your membership", "Launch and Orbit", "STRIDE", "not competing progress bars",
               "operator in Orbit", "under investigation", "moving toward delivery", "right next action"],
    "part08": ["strategy", "90-day outcome", "current priorities", "active opportunities", "next actions", "captured once",
               "own analysis", "specific enough", "As workspace features become available", "not yet available"],
    "part09": ["meetings", "most important action", "research", "appropriate session", "review the evidence",
               "sustainable weekly rhythm", "frantic activity", "two weeks of silence", "measurable progress"],
    "part10": ["clear question", "sourcing", "deal clinic", "strategic change", "strategy review", "Funding", "qualified specialist",
               "Platform access", "technical support", "property record", "current assumptions", "documents you have",
               "decision you are trying to make", "real constraint", "reconstructing the background"],
    "part11": ["intentionally simple", "Open Proptix", "situation and strategy", "experience", "goals", "financial and capital position",
               "target markets", "current opportunities", "Confirm", "update", "mark anything uncertain", "manufacture answers",
               "truthful starting point"],
    "part12": ["what the operator experience is for", "where your property work is recorded", "ask for help",
               "Review your Proptix profile", "one near-term action you can own", "In Lesson 2", "you aren't measured",
               "consume", "repeatable way", "move forward"],
}


def norm(s):
    return re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))


def fix(t):
    core = re.sub(r"[^\w'-]", "", t)
    for pat, rep in FIX:
        if rep and re.match(pat, core):
            return t.replace(core, rep)
    return t


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / p)],
                                capture_output=True, text=True).stdout)


def tc(s):
    f = round(s * FPS)
    return f"{f // (60 * FPS):02d}:{(f // FPS) % 60:02d}:{f % FPS:02d}"


words, placements, t = [], [], 0.0
for name, sid, title, path, gap, why in PARTS:
    t += gap
    d = dur(path)
    aw = json.load(open(W / "align" / f"{name}.json"))["words"]
    asr = json.load(open(W / "transcribe" / name / "transcript.json"))
    placements.append({"part": name, "scene": sid, "title": title, "file": path, "start": round(t, 3), "end": round(t + d, 3),
                       "duration": round(d, 3), "gapBefore": gap, "gapReason": why,
                       "firstWord": round(t + aw[0]["start"], 3), "lastWordEnd": round(t + aw[-1]["end"], 3)})
    for i, w in enumerate(aw):
        txt = w["text"]
        if name == "part12" and norm(txt).replace("'", "") == "propertys":  # large-v3 cross-check hears "Proptix profile"
            txt = "Proptix"
        words.append({"text": fix(txt), "asr": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3),
                      "fileStart": w["start"], "fileEnd": w["end"], "part": name, "scene": sid, "i": i})
    t += d
ends = t
total = ends + END_SCREEN
json.dump({"fps": FPS, "note": "Global timeline seconds. start = force-aligned word onset (MMS CTC). Narration files placed whole.",
           "words": words}, open(W / "vo-words.json", "w"), indent=1)
json.dump({"fps": FPS, "parts": placements, "narrationEnd": round(ends, 3), "endScreen": {"start": round(ends, 3), "end": round(total, 3)},
           "total": round(total, 3)}, open(W / "timeline.json", "w"), indent=1)


def find(part, phrase, after):
    pw = [w for w in words if w["part"] == part]
    toks = [norm(x) for x in phrase.split()]
    for i in range(len(pw)):
        if pw[i]["start"] < after:
            continue
        if all(i + k < len(pw) and norm(pw[i + k]["text"]) == toks[k] for k in range(len(toks))):
            return pw[i], pw[i + len(toks) - 1]
    return None, None


lines = ["# Timing table: Proptix Operator, Lesson 01", "",
         f"Generated by `work/scripts/build-timeline.py` from force-aligned word onsets (`work/vo-words.json`). "
         f"Times are global timeline seconds and SMPTE-style `mm:ss:ff` at {FPS} fps. A graphic that illustrates a word lands on the "
         f"word's onset frame (tolerance ±2 frames).", "",
         f"Total: **{total:.2f} s ({int(total // 60)}:{total % 60:05.2f})**: narration {sum(p['duration'] for p in placements):.2f} s, "
         f"gaps {sum(p['gapBefore'] for p in placements) - PARTS[0][4]:.2f} s, cold-open pre-roll {PARTS[0][4]:.2f} s, end screen {END_SCREEN:.1f} s.", "",
         "## Scenes", "", "| Scene | Title | Start | End | Narration file | Gap before | Why |", "|---|---|---|---|---|---|---|"]
for i, p in enumerate(placements):
    s_start = 0.0 if i == 0 else p["start"] - p["gapBefore"] / 2 if False else p["start"]
    s_end = placements[i + 1]["start"] if i + 1 < len(placements) else ends
    if i == 0:
        s_start = 0.0
    lines.append(f"| {p['scene']} | {p['title']} | {s_start:.2f} ({tc(s_start)}) | {s_end:.2f} ({tc(s_end)}) | `{Path(p['file']).name}` | {p['gapBefore']:.2f} s | {p['gapReason']} |")
lines.append(f"| S13 | End screen | {ends:.2f} ({tc(ends)}) | {total:.2f} ({tc(total)}) | none | | |")
lines += ["", "Scene boundaries sit at the start of each narration file; the gap before a file belongs to the new scene "
          "(that is where its chime, bubble or gag plays).", ""]
for p in placements:
    lines += [f"## {p['scene']} {p['title']}", ""]
    if p["scene"] in HEADLINES:
        lines += [f"Headline: *{HEADLINES[p['scene']]}*", ""]
    lines += [f"File at {p['start']:.3f} s; first word {p['firstWord']:.3f}; last word ends {p['lastWordEnd']:.3f}.", "",
              "| Key word / phrase | Onset (s) | Frame | Phrase end (s) |", "|---|---|---|---|"]
    after = 0
    for k in KEYS.get(p["part"], []):
        a, b = find(p["part"], k, after)
        if a is None:
            a, b = find(p["part"], k, 0)
        if a is None:
            lines.append(f"| {k} | NOT FOUND | | |")
            continue
        after = a["start"]
        lines.append(f"| {k} | {a['start']:.3f} | {round(a['start'] * FPS)} ({tc(a['start'])}) | {b['end']:.3f} |")
    lines.append("")
(W / "timing.md").write_text("\n".join(lines))
print(f"total {total:.2f}s; narration end {ends:.2f}; words {len(words)}")
print("\n".join(l for l in lines if "NOT FOUND" in l) or "all keys found")

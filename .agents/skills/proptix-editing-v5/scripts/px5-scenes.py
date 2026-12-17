"""Transcribe and align a long HeyGen screen-recording voiceover scene by scene, and flag recording dropouts.

Usage (run with the align venv, it has numpy and the aligner's dependencies):
  ~/.cache/hyperframes/align-venv/bin/python -I px5-scenes.py assets/audio/vo-raw.wav \
      --out-dir assets/audio/scenes --script script/c*.txt [--model small.en] [--only 4,7]

What it does:
  1. Finds the scenes: speech separated by >= --min-gap s (default 2.0) under --silence-db (default -45 dB).
  2. Cuts each scene with --pad s (0.4) of padding, transcribes it (npx hyperframes transcribe) and force-aligns it
     on its own (church-text-effect/scripts/align-words.py). One whole-file pass drifts on a 10-minute recording
     and pulls scene-ending words across the gaps; scene by scene it does not.
  3. Drops words the ASR invents inside digital silence ("Thank you.", "1").
  4. DROPOUTS: lists every run of digital silence (exact zeros) >= --dropout s (0.25) inside a scene. HeyGen pauses
     inside a scene are never exactly silent, so such a run means the screen recording lost audio: a word there is
     clipped or missing. Ask the user for a HeyGen retake of that scene; never caption the ASR's guess.
  5. Merges everything into <out-dir>/../aligned.json (absolute times) and compares each scene with the script.
Re-run with --only N to redo single scenes (for example after splicing a retake into vo-raw.wav).
"""
import argparse, difflib, json, os, re, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALIGN = os.path.normpath(os.path.join(HERE, '../../church-text-effect/scripts/align-words.py'))
ap = argparse.ArgumentParser()
ap.add_argument('raw'); ap.add_argument('--out-dir', required=True); ap.add_argument('--script', nargs='*', default=[])
ap.add_argument('--model', default='small.en'); ap.add_argument('--silence-db', type=float, default=-45)
ap.add_argument('--min-gap', type=float, default=2.0); ap.add_argument('--pad', type=float, default=0.4)
ap.add_argument('--dropout', type=float, default=0.25); ap.add_argument('--only', default='')
ap.add_argument('--scene-zero', type=float, default=0.35, help='digital-silence runs this long also split scenes (HeyGen exports with short gaps)')
a = ap.parse_args()
os.makedirs(a.out_dir, exist_ok=True)

w = wave.open(a.raw); sr = w.getframerate(); ch = w.getnchannels()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16); w.close()
if ch > 1: x = x.reshape(-1, ch).mean(axis=1).astype(np.int16)
dur = len(x) / sr

# 1. scenes
fr = int(sr * 0.05); n = len(x) // fr
db = 20 * np.log10(np.sqrt((x[:n * fr].astype(float).reshape(n, fr) ** 2).mean(1)) / 32768 + 1e-12)
on = db > a.silence_db
runs, s = [], None
for i, v in enumerate(list(on) + [False]):
    if v and s is None: s = i
    if not v and s is not None: runs.append([s * 0.05, i * 0.05]); s = None
scenes = []
for r in runs:
    if scenes and r[0] - scenes[-1][1] < a.min_gap: scenes[-1][1] = r[1]
    else: scenes.append(r)
# zero runs (digital silence) for dropouts, short scene gaps and hallucination filtering
z = (x == 0).astype(np.int8)
edges = np.diff(np.concatenate([[0], z, [0]]))
zs, ze = np.where(edges == 1)[0] / sr, np.where(edges == -1)[0] / sr
zero_runs = [(s0, e0) for s0, e0 in zip(zs, ze) if e0 - s0 >= 0.1]
# Some HeyGen exports separate scenes with only ~0.5 s of digital silence: split there too. Such a split is checked
# below: if the word before it does not end a sentence, it is a dropout, not a scene gap.
split_at = []
for s0, s1 in scenes:
    cuts = [(zs0, ze0) for zs0, ze0 in zero_runs if s0 + 1 < zs0 and ze0 < s1 - 1 and ze0 - zs0 >= a.scene_zero]
    st = s0
    for zs0, ze0 in cuts: split_at.append((st, zs0)); st = ze0
    split_at.append((st, s1))
# pad each scene, but never across a short zero gap into the next scene's speech
zstarts = {round(zs0, 3) for zs0, _ in zero_runs}; zends = {round(ze0, 3) for _, ze0 in zero_runs}
scenes = [(round(max(0, s0 - (0.15 if round(s0, 3) in zends else a.pad)), 2), round(min(dur, s1 + (0.15 if round(s1, 3) in zstarts else a.pad)), 2))
          for s0, s1 in split_at if s1 - s0 > 0.3 or (round(s1, 3) in zstarts or round(s0, 3) in zends)]  # keep fragments cut by a zero gap: a lone clipped word is exactly what a dropout looks like
json.dump(scenes, open(os.path.join(a.out_dir, 'segments.json'), 'w'))
print(f'{len(scenes)} scenes in {dur:.1f} s')

def in_zero(t): return any(s0 <= t <= e0 for s0, e0 in zero_runs)

only = {int(v) for v in a.only.split(',') if v.strip()}
env = {**os.environ, 'HYPERFRAMES_NO_TELEMETRY': '1'}
ALL, report = [], []
for k, (s0, s1) in enumerate(scenes, 1):
    tag = f's{k:02d}'; wav_p = os.path.join(a.out_dir, f'{tag}.wav'); al_p = os.path.join(a.out_dir, f'al{k:02d}.json')
    if not only or k in only or not os.path.exists(al_p):
        o = wave.open(wav_p, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
        o.writeframes(x[int(s0 * sr):int(s1 * sr)].tobytes()); o.close()
        asr = os.path.join(a.out_dir, f'asr{k:02d}')
        subprocess.run(['npx', 'hyperframes', 'transcribe', wav_p, '--dir', asr, '--model', a.model, '--json'],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env, check=True)
        r = subprocess.run([sys.executable, '-I', ALIGN, wav_p, os.path.join(asr, 'transcript.json'), '--out', al_p],
                           capture_output=True, text=True)
        if r.returncode: sys.exit(f'{tag}: align failed\n{r.stderr[-2000:]}')
    W = json.load(open(al_p)); W = W['words'] if isinstance(W, dict) else W
    words, dropped = [], []
    for wd in W:
        if wd.get('start') is None: continue
        t0, t1 = wd['start'] + s0, wd['end'] + s0
        mid = (t0 + t1) / 2
        if in_zero(mid) and (t1 - t0 > 1.5 or re.fullmatch(r"[\d.,]+|thank|you\.?|thanks\.?", wd['text'].lower().strip(' .,'))):
            dropped.append(wd['text']); continue
        words.append({'text': wd['text'], 'start': round(t0, 3), 'end': round(t1, 3), 'scene': k})
    if not words: report.append((k, s0, s1, 0, [('no words: clipped audio between digital silence?',)], dropped)); continue
    first, last = words[0]['start'], words[-1]['end']
    drops = [(round(zs0, 2), round(ze0, 2)) for zs0, ze0 in zero_runs if first - 0.05 < zs0 and ze0 < last + 0.05 and ze0 - zs0 >= a.dropout]
    # a split on a short zero run is a scene gap only when the scene before it ends a sentence
    if k < len(scenes) and not re.search(r'[.?!]["\u201d\u2019\']?$', words[-1]['text']):
        drops.append(('cut mid-sentence after', words[-1]['text'], round(last, 2)))
    report.append((k, s0, s1, len(words), drops, dropped)); ALL += words

# Keep the ASR's word order (scenes are already in order). Never sort by time: the aligner can misplace a digit
# token ("90"), and sorting would move the word itself; px5-voice.py repairs the timing instead.
out = os.path.join(os.path.dirname(os.path.normpath(a.out_dir)), 'aligned.json')
json.dump({'words': ALL}, open(out, 'w'), indent=1)

# script comparison, located per scene
NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8',
       'nine': '9', 'ten': '10', 'twenty': '20', 'thirty': '30', 'ninety': '90'}
def toks(t): return [NUM.get(v, v) for v in (re.sub(r"[^a-z0-9']", '', u).strip("'") for u in re.split(r"[\s\-–—/]+", t.lower().replace('’', "'"))) if v]
heard = [(toks(wd['text']), wd['start']) for wd in ALL]
hflat, htime = [], []
for tk, t in heard:
    for v in tk: hflat.append(v); htime.append(t)
issues = {}
if a.script:
    sw = toks(' '.join(open(f).read() for f in sorted(a.script)))
    sm = difflib.SequenceMatcher(a=sw, b=hflat, autojunk=False)
    print(f'whole take vs script: ratio {sm.ratio():.3f} ({len(sw)} script words, {len(hflat)} heard)')
    for op, a1, a2, b1, b2 in sm.get_opcodes():
        if op == 'equal': continue
        t = htime[min(b1, len(htime) - 1)] if htime else 0
        k = next((i for i, (_, s0, s1, *_) in enumerate(report, 1) if s0 <= t <= s1), 0)
        issues.setdefault(k, []).append(f'{op} @{t:.1f}s script "{" ".join(sw[a1:a2])}" heard "{" ".join(hflat[b1:b2])}"')
print(f'{"scene":5} {"start":>7} {"end":>7} words  dropouts / invented / script differences')
flag = False
for k, s0, s1, nw, drops, dropped in report:
    line = f's{k:02d}   {s0:7.2f} {s1:7.2f} {nw:5d}'
    if drops: line += f'  DROPOUT {drops}'; flag = True
    if dropped: line += f'  invented {dropped}'
    print(line)
    for m in issues.get(k, []): print('        ', m)
print(f'wrote {out} ({len(ALL)} words)')
if flag: print('\nDROPOUTS FOUND: the recording lost audio inside a scene. Listen there and ask the user for a HeyGen retake of that scene.')

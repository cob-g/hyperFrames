"""Make a short preview project of the window [a, b] of a proof-first project, so one part of the edit can be rendered
for the owner without the full render (owner rule: preview clips before every full render).

It clones the project (APFS copy-on-write where possible; renders/ is left out), offsets the screen, cam (and cam.hd)
and voice by a, shifts the transcript and the cut joins, keeps only the beats you name, and sets the duration. The
fade-out is kept only when the window reaches the real end.

Pick a and b so every phrase the kept beats anchor to (t, until, words, lines, props) is spoken inside the window:
start a second or two before the beat, end after its `until`.

usage: python3 -I preview-window.py <project> <dest> <a> <b> <beat-index,...>
       (scripts/glimpses.sh runs this, then builds and renders each window)"""
import json, os, shutil, subprocess, sys

if len(sys.argv) != 6:
    sys.exit(__doc__)
P, dst = sys.argv[1], sys.argv[2]
a, b = float(sys.argv[3]), float(sys.argv[4])
keep = [int(x) for x in sys.argv[5].split(',') if x.strip()]
if b <= a:
    sys.exit(f'window end {b} must be after its start {a}')

full_plan = json.load(open(os.path.join(P, 'proof-plan.json')))
n = len(full_plan.get('beats', []))
bad = [i for i in keep if not 0 <= i < n]
if bad:
    sys.exit(f'beat index out of range (the plan has {n} beats): {bad}')

if os.path.exists(dst):
    shutil.rmtree(dst)
os.makedirs(dst)
for name in os.listdir(P):
    if name == 'renders':
        continue
    src = os.path.join(P, name)
    if subprocess.run(['cp', '-c', '-R', src, dst], capture_output=True).returncode != 0:   # -c = APFS clone (macOS)
        subprocess.run(['cp', '-R', src, dst], check=True)
os.makedirs(os.path.join(dst, 'renders'), exist_ok=True)

plan = json.load(open(os.path.join(dst, 'proof-plan.json')))
plan['beats'] = [plan['beats'][i] for i in keep]
plan['duration'] = round(b - a, 3)
plan['screen']['mediaStart'] = round((plan['screen'].get('mediaStart') or 0) + a, 3)
if plan.get('cam'):
    plan['cam']['mediaStart'] = round((plan['cam'].get('mediaStart') or 0) + a, 3)
plan['voiceStart'] = round((plan.get('voiceStart') or 0) + a, 3)
if b < full_plan['duration'] - 0.1:
    plan.pop('fadeOut', None)   # only the real end fades out
json.dump(plan, open(os.path.join(dst, 'proof-plan.json'), 'w'), indent=1, ensure_ascii=False)

tp = os.path.join(dst, plan.get('transcript') or 'assets/transcript.json')
t = json.load(open(tp))
# words run 8 s past the window: a beat's `until` phrase often ends just after b, and without it the beat fell back to
# t + 8 s (03 v3's stack card vanished mid-clip). The picture still ends at b.
t['words'] = [dict(w, start=round(w['start'] - a, 3), end=round(w['end'] - a, 3))
              for w in t['words'] if a - 0.01 <= w['start'] < b + 8]
json.dump(t, open(tp, 'w'))

cp = os.path.join(dst, 'work/cutmap.json')
if os.path.exists(cp):
    c = json.load(open(cp))
    c['joins'] = [dict(j, t=round(j['t'] - a, 3)) for j in c.get('joins', []) if a < j['t'] < b]
    c['segJoins'] = [round(j - a, 3) for j in c.get('segJoins', []) if a < j < b]
    c['duration'] = round(b - a, 3)
    json.dump(c, open(cp, 'w'))
print(f'{dst}: {b - a:.2f} s from {a} s, beats {[x["type"] for x in plan["beats"]]}')

"""Caption sync check on a FINISHED render: does every caption appear as its words are spoken, stay up until they are
finished, and read naturally? The spoken word times are measured independently from the render's own audio
(hyperframes transcribe + church-text-effect/scripts/align-words.py), not taken from the transcript the captions were
built from, so drift, A/V offset or a bad alignment shows up.

Usage (align venv):
  ~/.cache/hyperframes/align-venv/bin/python -I px5-qa-captions.py <project> <render.mp4> [--out review/qa-captions.json]

Per caption it reports:
  late       speech starts > 0.25 s before the caption appears
  early      the caption is up > 1.0 s before its first word
  cut        the caption leaves > 0.15 s before its last word ends
  brief      on screen < 0.8 s, or faster than 28 characters per second to read
  flicker    a blank gap of 0.04-0.2 s between two captions (a visible blink); back-to-back swaps (0 s) are the design
  (late and cut are confirmed against the audio waveform first: the measuring aligner can misplace a word)
  unmatched  fewer than 60 % of its words found in the audio (wrong text or missing speech)
"""
import argparse, difflib, html, json, os, re, statistics, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ALIGN = os.path.normpath(os.path.join(HERE, '../../church-text-effect/scripts/align-words.py'))
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('render'); ap.add_argument('--out', default='review/qa-captions.json')
a = ap.parse_args()
proj = os.path.abspath(a.project); render = os.path.abspath(a.render)

src = open(os.path.join(proj, 'index.html'), encoding='utf8').read()
cfg = json.loads(re.search(r'window\.PX_CONFIG = (\{.*?\});\n', src, re.S).group(1))
caps = {}
for m in re.finditer(r'<div[^>]*\bid="cap(\d+)"[^>]*\bclass="px-cap[^"]*"[^>]*>(.*?)</div>', src):
    caps[int(m.group(1))] = {'i': int(m.group(1)), 'text': html.unescape(re.sub(r'<[^>]+>', '', m.group(2))).strip()}
for op in cfg['ops']:
    mm = re.fullmatch(r'#cap(\d+)', op.get('sel', ''))
    if not mm or op.get('op') != 'fromTo': continue
    c = caps.get(int(mm.group(1)))
    if not c: continue
    o = op['to'].get('opacity')
    if o == 1 and 'in' not in c: c['in'] = op['t']
    if o == 0: c['out'] = op['t'] + op.get('d', 0.12)
caps = [c for c in sorted(caps.values(), key=lambda c: c.get('in', 1e9)) if 'in' in c and 'out' in c]

NUM = {'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8',
       'nine': '9', 'ten': '10', 'fifteen': '15', 'twenty': '20', 'thirty': '30', 'sixty': '60', 'ninety': '90'}
def toks(t): return [NUM.get(v, v) for v in (re.sub(r"[^a-z0-9']", '', u).strip("'") for u in re.split(r"[\s\-–—/]+", t.lower().replace('’', "'"))) if v]

tmp = tempfile.mkdtemp(prefix='px5qa-')
wav = os.path.join(tmp, 'render.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', render, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
env = {**os.environ, 'HYPERFRAMES_NO_TELEMETRY': '1'}
subprocess.run(['npx', 'hyperframes', 'transcribe', wav, '--dir', os.path.join(tmp, 'asr'), '--model', 'small.en', '--json'],
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env, check=True)
al = os.path.join(tmp, 'aligned.json')
r = subprocess.run([sys.executable, '-I', ALIGN, wav, os.path.join(tmp, 'asr', 'transcript.json'), '--out', al], capture_output=True, text=True)
W = json.load(open(al)) if r.returncode == 0 else json.load(open(os.path.join(tmp, 'asr', 'transcript.json')))
W = W['words'] if isinstance(W, dict) else W
heard, htime = [], []
for w in W:
    if w.get('start') is None: continue
    for v in toks(str(w.get('text', ''))): heard.append(v); htime.append((float(w['start']), float(w['end'])))

# energy envelope of the render audio, to confirm a timing flag against the waveform before reporting it
# use the voice stem when the project has one (the mix also carries effects, which are not speech)
_plan = json.load(open(os.path.join(proj, 'px-plan.json')))
_vsrc = os.path.join(proj, (_plan.get('voice') or {}).get('src', ''))
_vw = os.path.join(tmp, 'voice16.wav')
if os.path.isfile(_vsrc):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', _vsrc, '-ac', '1', '-ar', '16000', _vw], check=True)
else:
    _vw = wav
_w = wave.open(_vw); _sr = _w.getframerate(); _x = np.frombuffer(_w.readframes(_w.getnframes()), np.int16).astype(float); _w.close()
_fr = int(_sr * 0.02); _n = len(_x) // _fr
_db = 20 * np.log10(np.sqrt((_x[:_n * _fr].reshape(_n, _fr) ** 2).mean(1)) / 32768 + 1e-12)
def speech_in(t0, t1):
    i0, i1 = max(0, int(t0 / 0.02)), min(_n, int(t1 / 0.02))
    return i1 > i0 and float(np.percentile(_db[i0:i1], 80)) > -36   # speech-level sound present in the window

ctok, cown = [], []
for k, c in enumerate(caps):
    for v in toks(c['text']): ctok.append(v); cown.append(k)
sm = difflib.SequenceMatcher(a=ctok, b=heard, autojunk=False)
mapped = {}
for blk in sm.get_matching_blocks():
    for d in range(blk.size): mapped[blk.a + d] = blk.b + d

rows = []
for k, c in enumerate(caps):
    idx = [i for i, o in enumerate(cown) if o == k]
    hit = [mapped[i] for i in idx if i in mapped]
    row = {'i': c['i'], 'text': c['text'], 'in': round(c['in'], 2), 'out': round(c['out'], 2), 'flags': []}
    if not idx: continue
    if len(hit) < 0.6 * len(idx): row['flags'].append('unmatched'); rows.append(row); continue
    s0 = htime[min(hit)][0]; e1 = htime[max(hit)][1]
    row.update(spoken=[round(s0, 2), round(e1, 2)], lead=round(s0 - c['in'], 2), tail=round(c['out'] - e1, 2))
    if row['lead'] < -0.25 and speech_in(s0, c['in']): row['flags'].append('late')
    if row['lead'] > 1.0: row['flags'].append('early')
    if row['tail'] < -0.15 and speech_in(c['out'], e1): row['flags'].append('cut')
    dur = c['out'] - c['in']
    if dur < 0.8 or len(c['text']) / max(dur, 0.01) > 28: row['flags'].append('brief')
    rows.append(row)
for p, n in zip(caps, caps[1:]):
    gap = n['in'] - p['out']
    if 0.04 < gap < 0.2:   # a fully blank frame or more between two captions
        for row in rows:
            if row['i'] == n['i']: row['flags'].append('flicker')

leads = [r['lead'] for r in rows if 'lead' in r]
summary = {'captions': len(rows), 'matched': len(leads),
           'lead_median': round(statistics.median(leads), 2) if leads else None,
           'lead_p10_p90': [round(statistics.quantiles(leads, n=10)[0], 2), round(statistics.quantiles(leads, n=10)[-1], 2)] if len(leads) > 10 else None,
           'flags': {f: sum(f in r['flags'] for r in rows) for f in ['late', 'early', 'cut', 'brief', 'flicker', 'unmatched']}}
out = os.path.join(proj, a.out); os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump({'summary': summary, 'captions': rows}, open(out, 'w'), indent=1)
print('caption sync:', json.dumps(summary))
for row in rows:
    if row['flags']:
        print(f"  {','.join(row['flags']):18} cap{row['i']:<4} {row['in']:7.2f}-{row['out']:7.2f}s spoken {row.get('spoken')} lead {row.get('lead')} tail {row.get('tail')}: {row['text'][:60]}")

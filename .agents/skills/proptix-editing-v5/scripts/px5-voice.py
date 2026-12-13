"""Pace a raw voiceover the v5 way and write the voice + word transcript the builder reads.

Usage (numpy is in the align venv):
  ~/.cache/hyperframes/align-venv/bin/python -I px5-voice.py RAW.wav ALIGNED.json \
      --out-wav assets/audio/voice.wav --out-json assets/transcript.json \
      [--lead 0.6] [--break 1.4] [--break-over 2.5] [--tail 0.6] \
      [--land "We'll look at=5.25"] [--pause "specialist.=2.2"] [--report voice-report.json]

RAW.wav      16-bit PCM WAV (mono or stereo is fine; it is mixed to mono).
ALIGNED.json force-aligned words ([{text,start,end}] or {"words": [...]}) for RAW.wav
             (hyperframes transcribe, then church-text-effect/scripts/align-words.py).

Rules (the client-approved v5 pacing):
  * the voice starts after --lead seconds of silence;
  * every pause of --break-over seconds or more (a scene/chapter gap) becomes --break seconds, and so does every
    scene boundary marked by px5-scenes.py (words carry "scene"), however short the recorded gap;
  * every shorter pause is kept as spoken (natural pauses, never stretched);
  * --land PHRASE=T: the first word of PHRASE starts no earlier than T (the gap before it grows): use it so the
    first chapter's phrase lands just after the 5 s cover still ("We'll look at=5.25");
  * --pause WORD=S: the pause after the first word starting with WORD becomes S seconds (a silent quick check);
    --pause "SOME PHRASE=S": the pause after the phrase's last word (e.g. a 1.4 s chapter break inside a scene);
  * word order is forced monotonic first: the aligner can place a digit token ("90" for "ninety") after its
    neighbours, and cutting audio between out-of-order words replays audio (an audible stutter).
Audio is cut inside the pauses (half of the kept pause on each side), never inside a word.
"""
import argparse, json, re, sys, wave
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('raw'); ap.add_argument('aligned')
ap.add_argument('--out-wav', required=True); ap.add_argument('--out-json', required=True)
ap.add_argument('--lead', type=float, default=0.6)
ap.add_argument('--break', dest='brk', type=float, default=1.4)
ap.add_argument('--break-over', type=float, default=2.5)
ap.add_argument('--tail', type=float, default=0.6)
ap.add_argument('--land', action='append', default=[])
ap.add_argument('--pause', action='append', default=[])
ap.add_argument('--report')
a = ap.parse_args()

norm = lambda t: re.sub(r"[^a-z0-9']", '', t.lower().replace('’', "'"))
W = json.load(open(a.aligned)); W = W['words'] if isinstance(W, dict) else W
W = [{'text': str(w.get('text', w.get('word', ''))).strip(), 'start': float(w['start']), 'end': float(w['end']), **({'scene': w['scene']} if 'scene' in w else {})} for w in W
     if str(w.get('text', w.get('word', ''))).strip() and w.get('start') is not None and w.get('end') is not None]
if not W: sys.exit('no aligned words')

w = wave.open(a.raw)
sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
if sw != 2: sys.exit('RAW.wav must be 16-bit PCM (ffmpeg -c:a pcm_s16le)')
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).copy(); w.close()
if ch > 1: x = x.reshape(-1, ch).mean(axis=1).astype(np.int16)

# 1. spoken order
fixed = []
for i, wd in enumerate(W):
    p = W[i - 1] if i else None; n = W[i + 1] if i + 1 < len(W) else None
    bad = (p and wd['start'] < p['end'] - 0.01) or (n and wd['start'] > n['start'])
    if bad and p and n and n['start'] > p['end']:
        wd['start'], wd['end'] = p['end'], n['start']; fixed.append(wd['text'])
for i in range(1, len(W)):
    if W[i]['start'] < W[i - 1]['end'] - 0.011:
        W[i]['start'] = W[i - 1]['end']; W[i]['end'] = max(W[i]['end'], W[i]['start'] + 0.05); fixed.append(W[i]['text'])
print('reordered words fixed:', fixed or 'none')

# 2. targets
def find_phrase(ph):
    toks = [norm(t) for t in ph.split() if norm(t)]
    ns = [norm(wd['text']) for wd in W]
    for i in range(len(ns) - len(toks) + 1):
        if ns[i:i + len(toks)] == toks: return i
    sys.exit(f'phrase not found in the aligned words: "{ph}". Match the transcript, not the script (this voice\'s '
             f'"We\'ll" is often transcribed "You\'ll"); the first words are: {" ".join(w["text"] for w in W[:40])}')
land = {}
for spec in a.land:
    ph, t = spec.rsplit('=', 1); i = find_phrase(ph)
    if i == 0: sys.exit('--land cannot move the first word; use --lead')
    land[i - 1] = (ph, float(t))      # the gap AFTER word i-1
pause = {}
for spec in a.pause:
    wd, s = spec.rsplit('=', 1)
    if ' ' in wd.strip():   # a phrase: the pause after its last word (e.g. a chapter break inside a scene)
        i = find_phrase(wd); pause[i + len([t for t in wd.split() if norm(t)]) - 1] = float(s); continue
    key = norm(wd)
    hits = [i for i, x2 in enumerate(W) if norm(x2['text']).startswith(key)]
    if not hits: sys.exit(f'word not found: "{wd}"')
    pause[hits[0]] = float(s)

# 3. rebuild
pieces, newW, report = [], [], []
t_out = 0.0
def add_audio(s, e):
    global t_out
    seg = x[int(round(s * sr)):int(round(e * sr))]; pieces.append(seg); t_out += len(seg) / sr
def add_sil(d):
    global t_out
    n = int(round(max(0.0, d) * sr)); pieces.append(np.zeros(n, np.int16)); t_out += n / sr
add_sil(a.lead)
for i, wd in enumerate(W):
    s, e = wd['start'], wd['end']
    off = t_out - s
    newW.append({'text': wd['text'], 'start': round(s + off, 3), 'end': round(e + off, 3)})
    if i == len(W) - 1:
        add_audio(s, min(e + a.tail, len(x) / sr)); add_sil(e + a.tail - len(x) / sr); break
    nxt = W[i + 1]['start']; g = max(0.0, nxt - e)
    why = None
    if i in land:
        L = max(g, land[i][1] - (t_out + (e - s))); why = f'land "{land[i][0]}" at {land[i][1]} s'
    elif i in pause: L = pause[i]; why = 'pause'
    elif g >= a.break_over or (W[i].get('scene') is not None and W[i + 1].get('scene') not in (None, W[i]['scene'])):
        L = a.brk; why = 'chapter break'
    else: L = g
    keep = min(g, L)
    add_audio(s, e + keep / 2); add_sil(L - keep); add_audio(nxt - keep / 2, nxt)
    if abs(L - g) > 0.001:
        gap_start = newW[-1]['end']
        report.append({'after': wd['text'], 'why': why, 'was': round(g, 2), 'now': round(L, 2),
                       'gap': [round(gap_start, 3), round(gap_start + L, 3)]})
y = np.concatenate(pieces)
o = wave.open(a.out_wav, 'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.tobytes()); o.close()
json.dump({'words': newW}, open(a.out_json, 'w'), indent=1)
for r in report: print(f"  after {r['after']!r:16} {r['why']:<28} {r['was']:5.2f} -> {r['now']:5.2f} s   gap {r['gap'][0]:.2f}-{r['gap'][1]:.2f}")
print(f'voice {len(y) / sr:.2f} s, {len(newW)} words, first word at {newW[0]["start"]:.2f} s')
if a.report: json.dump({'fixed': fixed, 'gaps': report, 'duration': round(len(y) / sr, 3)}, open(a.report, 'w'), indent=1)

"""Find the hero's own voice lines (and announcer calls) in a match recording.

1. Separate voices from game sound with demucs (htdemucs, two stems), unless the stems exist.
2. Transcribe the voice stem locally with whisper.cpp at word level.
3. Group words into phrases, measure each phrase's voiced region on the stem's energy
   envelope (tight in/out points), its median pitch, and flag announcer vocabulary.

Writes <out>/voice-lines.json and prints a table. Hero lines are the ones NOT flagged as
announcer that sound like the hero (compare pitch with a line you are sure of). Before
typing a line on screen, confirm its wording with --confirm (re-transcribes the tight clip,
optionally with a --prompt that names the hero).

usage:
  python find_voice.py VIDEO --out DIR [--demucs-python PY] [--model large-v3]
  python find_voice.py --confirm DIR/stems/vocals.wav 625.9 629.3 [--prompt "Selena, the Abyss."]
"""
import argparse
import json
import os
import re
import subprocess
import sys

import numpy as np

ANNOUNCER = ['slain', 'kill', 'spree', 'turret', 'shut down', 'legendary', 'godlike', 'unstoppable', 'mega', 'savage',
             'first blood', 'great play', 'amazing', 'well played', 'perfect shot', 'superb', 'backup', 'back up', 'capture',
             'attack', 'watch your', 'request', 'retreat', 'gather', 'okay', 'understood', 'thanks', 'welcome', 'enemy', 'ally',
             'lord', 'inhibitor', 'defeat', 'victory', 'troops', 'battlefield', 'seconds', 'network', 'outplay', 'spotlight',
             'turtle', 'wiped out', 'destroyed', 'under attack']
MODELS = os.path.expanduser('~/.cache/hyperframes/whisper/models')


def sh(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def mono16k(src, dst):
    sh(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', dst])


def whisper_words(wav, model, prompt=None):
    of = wav[:-4] + '-words'
    cmd = ['whisper-cli', '-m', os.path.join(MODELS, f'ggml-{model}.bin'), '-f', wav, '-l', 'en', '-ojf', '-of', of, '-ml', '1', '-sow', '--no-prints']
    if prompt:
        cmd += ['--prompt', prompt]
    sh(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    d = json.load(open(of + '.json'))
    return [(s['offsets']['from'] / 1000, s['offsets']['to'] / 1000, s['text'].strip()) for s in d['transcription'] if s['text'].strip()]


def load16k(wav):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def voiced(db, a, b, th=-40, gap=0.08):
    """Voiced sub-regions [(start, end)] between a and b on a 10 ms dB envelope."""
    out, s, last = [], None, None
    for k in range(int(a * 100), min(int(b * 100), len(db))):
        t = k / 100
        if db[k] > th:
            s = t if s is None else s
            last = t
        elif s is not None and t - last > gap:
            out.append((s, last + 0.01))
            s = None
    if s is not None:
        out.append((s, last + 0.01))
    return out


def f0(x, a, b, sr=16000):
    seg, out = x[int(a * sr):int(b * sr)], []
    for i in range(0, len(seg) - 1024, 256):
        w = seg[i:i + 1024] * np.hanning(1024)
        if np.sqrt((w ** 2).mean()) < 0.01:
            continue
        ac = np.correlate(w, w, 'full')[1023:]
        lo, hi = int(sr / 500), int(sr / 90)
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] / ac[0] > 0.45:
            out.append(sr / k)
    return float(np.median(out)) if out else 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('--out')
    ap.add_argument('--demucs-python', default=sys.executable)
    ap.add_argument('--model', default='large-v3')
    ap.add_argument('--confirm', nargs=3, metavar=('VOCALS', 'T0', 'T1'))
    ap.add_argument('--prompt')
    a = ap.parse_args()

    if a.confirm:
        stem, t0, t1 = a.confirm[0], float(a.confirm[1]), float(a.confirm[2])
        clip = os.path.join(os.path.dirname(stem), f'confirm_{t0:.2f}.wav')
        sh(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-to', str(t1), '-i', stem, '-ac', '1', '-ar', '16000', clip])
        for m in ([a.model, 'medium.en'] if os.path.exists(os.path.join(MODELS, 'ggml-medium.en.bin')) else [a.model]):
            ws = whisper_words(clip, m, a.prompt)
            print(f"{m:10s} " + ' '.join(f'{w}[{t0 + s:.2f}]' for s, _, w in ws))
        return

    os.makedirs(a.out, exist_ok=True)
    stems = os.path.join(a.out, 'stems')
    vocals = os.path.join(stems, 'vocals.wav')
    if not os.path.exists(vocals):
        wav = os.path.join(a.out, 'match-44k.wav')
        sh(['ffmpeg', '-v', 'error', '-y', '-i', a.video, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'pcm_s16le', wav])
        dev = 'mps' if sys.platform == 'darwin' else 'cpu'
        sh([a.demucs_python, '-m', 'demucs', '--two-stems=vocals', '-n', 'htdemucs', '-d', dev, '-o', os.path.join(a.out, 'sep'), wav])
        sep = os.path.join(a.out, 'sep', 'htdemucs', 'match-44k')
        os.makedirs(stems, exist_ok=True)
        os.replace(os.path.join(sep, 'vocals.wav'), vocals)
        os.replace(os.path.join(sep, 'no_vocals.wav'), os.path.join(stems, 'no_vocals.wav'))
        os.remove(wav)
    v16 = os.path.join(a.out, 'vocals-16k.wav')
    mono16k(vocals, v16)
    words = whisper_words(v16, a.model)
    x = load16k(v16)
    n = len(x) // 160
    db = 20 * np.log10(np.sqrt((x[:n * 160].reshape(n, 160) ** 2).mean(1)) + 1e-9)

    phrases, cur = [], None
    for s, e, w in words:
        if cur and s - cur['end'] <= 0.6 and len(cur['words']) < 18:
            cur['end'] = e
            cur['words'].append([w, round(s, 2)])
        else:
            if cur:
                phrases.append(cur)
            cur = {'start': s, 'end': e, 'words': [[w, round(s, 2)]]}
    if cur:
        phrases.append(cur)
    for p in phrases:
        p['text'] = re.sub(r'\s+([,.!?])', r'\1', ' '.join(w for w, _ in p['words']))
        p['announcer'] = any(k in p['text'].lower() for k in ANNOUNCER)
        p['voiced'] = [[round(s, 2), round(e, 2)] for s, e in voiced(db, p['start'] - 0.3, p['end'] + 0.4)]
        p['f0'] = round(f0(x, p['start'], p['end']))
        p['start'], p['end'] = round(p['start'], 2), round(p['end'], 2)
    json.dump({'video': a.video, 'vocals': vocals, 'model': a.model, 'phrases': phrases}, open(os.path.join(a.out, 'voice-lines.json'), 'w'), indent=1)
    for p in phrases:
        tag = 'ANN ' if p['announcer'] else 'HERO'
        print(f"{p['start']:8.2f}-{p['end']:8.2f} {tag} f0 {p['f0']:4d}  {p['text'][:110]}")
    print(f"{len(phrases)} phrases -> {os.path.join(a.out, 'voice-lines.json')}")


if __name__ == '__main__':
    main()

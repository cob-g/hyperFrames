"""Tape-style game audio that follows the picture's time map exactly
(analysis/timeline.json from plates.py): slow motion pitches down, the rewind
plays backwards, freezes go silent. Writes assets/audio/game-audio.wav (48 kHz stereo).

usage (from the project folder, with the skill's venv python):
  python game_audio.py [no_vocals.wav] [--vocals vocals.wav]
--vocals adds the voice stem only where the picture runs at real time (|speed - 1| < 0.05),
muted over the source ranges of cues in voice-cues.src.json (voices.py places those).
Pass the voice-free stem (demucs no_vocals.wav) so hero lines and announcer calls are
placed only by tools/voices.py, never doubled or pitched by the time map.
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

ROOT = os.getcwd()  # run from the project folder
SR = 48000
plan = json.load(open(os.path.join(ROOT, 'edit-plan.json')))
tl = json.load(open(os.path.join(ROOT, 'analysis/timeline.json')))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src_path = args[0] if args else json.load(open(os.path.join(ROOT, 'edit.json')))['source']
vocals_path = sys.argv[sys.argv.index('--vocals') + 1] if '--vocals' in sys.argv else None

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src_path, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True, check=True).stdout
src = np.frombuffer(raw, np.float32)

fr = np.array(tl['frames'], float)
fps = tl['fps']
N = int(round(plan['duration'] * SR))
t = np.arange(N) / SR
ft = np.arange(len(fr)) / fps
st = np.interp(t, ft, fr[:, 0])          # source time for every output sample
sp = np.interp(t, ft, fr[:, 1])          # playback speed (negative = rewind)
pos = st * SR
i0 = np.clip(np.floor(pos).astype(np.int64), 0, len(src) - 2)
w = pos - np.floor(pos)
out = src[i0] * (1 - w) + src[i0 + 1] * w

gain = np.clip(np.abs(sp) / 0.12, 0, 1)  # freezes fall silent
# Per-role level: the strobe intro and slow outro are mostly rumble.
for c in plan['clips']:
    a, b = int(c['start'] * SR), int(c['end'] * SR)
    gain[a:b] *= {'intro': 0.35, 'outro': 0.3, 'breath': 0.4}.get(c['role'], 1.0)
    # 4 ms fades at every clip join (the source time jumps there).
    r = int(0.004 * SR)
    gain[a:a + r] *= np.linspace(0, 1, r)
    gain[max(b - r, 0):b] *= np.linspace(1, 0, min(r, b))
out = (out * gain).astype(np.float32)

if vocals_path:
    rawv = subprocess.run(['ffmpeg', '-v', 'error', '-i', vocals_path, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                          capture_output=True, check=True).stdout
    voc = np.frombuffer(rawv, np.float32)
    vi = np.clip(i0, 0, len(voc) - 2)
    v = voc[vi] * (1 - w) + voc[vi + 1] * w
    vg = (np.abs(sp - 1) < 0.05).astype(np.float64)
    cues_file = os.path.join(ROOT, 'voice-cues.src.json')
    if os.path.exists(cues_file):
        for cue in json.load(open(cues_file))['cues']:
            a_, b_ = cue['src'][0] - 0.15, cue['src'][1] + 0.2
            vg[(st >= a_) & (st <= b_)] = 0
    k = int(0.02 * SR)
    vg = np.convolve(vg, np.ones(k) / k, mode='same')  # 20 ms ramps
    out = out + (v * vg * 0.9).astype(np.float32)
path = os.path.join(ROOT, 'assets/audio/game-audio.wav')
pcm = (np.clip(np.stack([out, out], 1), -1, 1) * 32767).astype('<i2')
with wave.open(path, 'wb') as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())
print(f'game-audio.wav {N / SR:.2f}s, peak {20 * np.log10(np.abs(out).max() + 1e-9):.1f} dBFS')

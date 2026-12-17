#!/usr/bin/env python3
"""Lift the reference's three card "bubble" pops (the cards popping up under the name, ~1.8-2.1 s) into
ref-bubble-1..3.wav, the exact sound the owner asked for on every card that pops up.

The reference's voice is exactly mono, so the side channel (L - R) holds a voice-free copy of the pops. This
script: side channel 1.70-2.30 s -> spectral subtraction of the rumble just before pop 1 (1.770-1.822 s) ->
band-limit 160 Hz-8 kHz -> onset at 12 % of each pop's envelope -> 115/115/130 ms windows, 3 ms in / 25 ms out
fades -> peak -1 dBFS, 48 kHz mono 16-bit.

The files are the reference creator's audio: they are written to raw-media/ryan-ref/ (gitignored, this machine
only) and copied into a project's assets/sfx/ by the builder. Never commit them or put them in a library.

  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/ryan-skills/scripts/lift-ref-bubbles.py \
      "<reference.mp4>" [--out raw-media/ryan-ref] [--t0 1.70]

Needs numpy (the kit's align venv has it). --t0 moves the whole window if a re-export shifted the reference.
"""
import sys, os, wave, subprocess, argparse
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('reference')
ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../raw-media/ryan-ref'))
ap.add_argument('--t0', type=float, default=1.70)
a = ap.parse_args()
REF, OUT, t0, sr = a.reference, os.path.abspath(a.out), a.t0, 48000
os.makedirs(OUT, exist_ok=True)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', '0.6', '-i', REF, '-ac', '2', '-ar', '48000', '-f', 's16le', '-'], capture_output=True).stdout
if not raw:
    sys.exit(f'lift-ref-bubbles: could not read audio from {REF}')
x = np.frombuffer(raw, dtype='<i2').astype(float).reshape(-1, 2) / 32768
S = (x[:, 0] - x[:, 1]) / 2
N, H = 1024, 256
win = np.hanning(N)

def stft(v):
    return np.array([np.fft.rfft(v[i:i + N] * win) for i in range(0, len(v) - N, H)])

def istft(X, n):
    y = np.zeros(n); wsum = np.zeros(n)
    for k, F in enumerate(X):
        i = k * H; y[i:i + N] += np.fft.irfft(F, N) * win; wsum[i:i + N] += win ** 2
    return y / np.maximum(wsum, 1e-6)

X = stft(S); f = np.fft.rfftfreq(N, 1 / sr)
# noise profile: the side channel just before pop 1 (1.770-1.822 s)
a0, b0 = int((1.770 - t0) * sr / H), int((1.822 - t0) * sr / H)
noise = np.mean(np.abs(X[a0:b0]) ** 2, axis=0)
G = np.maximum(1 - 2.5 * noise[None, :] / (np.abs(X) ** 2 + 1e-12), 0.06)   # spectral subtraction, floor -24 dB
G = np.sqrt(G); G[:, (f < 160) | (f > 8000)] = 0.0
Y = istft(X * G, len(S))
env = np.convolve(np.abs(Y), np.ones(240) / 240, 'same')

def onset(a, b):
    i0, i1 = int((a - t0) * sr), int((b - t0) * sr); seg = env[i0:i1]
    return i0 + np.argmax(seg > 0.12 * seg.max())

for n, (a, b) in enumerate([(1.83, 1.94), (1.93, 2.04), (2.03, 2.16)], 1):
    st = onset(a, b) - int(0.004 * sr); en = st + (int(0.115 * sr) if n < 3 else int(0.13 * sr)); seg = Y[st:en].copy()
    fi, fo = int(0.003 * sr), int(0.025 * sr)
    seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo) ** 2
    seg = seg / np.abs(seg).max() * 10 ** (-1 / 20)
    path = os.path.join(OUT, f'ref-bubble-{n}.wav')
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((seg * 32767).astype('<i2').tobytes()); w.close()
    print(f'{path}  starts {t0 + st / sr:.3f} s  {len(seg) / sr * 1000:.0f} ms')

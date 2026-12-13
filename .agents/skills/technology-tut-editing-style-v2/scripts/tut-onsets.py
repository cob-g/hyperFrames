#!/usr/bin/env python3
"""Measure real voice onsets (technology-tut-editing-style-v2).

  python3 tut-onsets.py <audio-or-video> <t1> [t2 ...] [--offset 0] [--window 0.9]
  python3 tut-onsets.py <audio> --env <start> <end>          # print the 20 ms envelope (0-100)

The forced aligner places words that start with a vowel or a hiss late: spelled letters ("S is", "R is",
"I is") came out 0.2-0.25 s late. For each expected time t, this prints every onset after silence in
[t - window, t + 0.4]. Put corrections in tut-plan.json captions.onsets ({"16.89": 16.64}) and move the
ring/step events to match. With --offset, t is voice time and the file is the render (voice delayed).
Use --env to place rings on spelled-out letters by eye (each burst is one letter).
"""
import math, struct, subprocess, sys

def env(src, start, dur, w):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(max(0, start)), '-t', str(dur), '-i', src, '-ac', '1',
                        '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    n = len(b) // 2; x = struct.unpack('<%dh' % n, b)
    e = [math.sqrt(sum(v * v for v in x[i:i + w]) / w) for i in range(0, n - w, w)]
    return e, max(e) or 1

def main():
    a = sys.argv[1:]
    if len(a) < 2:
        print(__doc__); sys.exit(1)
    src = a[0]
    if '--env' in a:
        i = a.index('--env'); s, e = float(a[i + 1]), float(a[i + 2])
        en, mx = env(src, s, e - s, 320)
        print(' '.join('%.2f:%d' % (s + k * 0.02, int(100 * v / mx)) for k, v in enumerate(en))); return
    off = float(a[a.index('--offset') + 1]) if '--offset' in a else 0.0
    win = float(a[a.index('--window') + 1]) if '--window' in a else 0.9
    skip = set()
    for flag in ('--offset', '--window'):
        if flag in a: skip |= {a.index(flag), a.index(flag) + 1}
    times = [float(x) for i, x in enumerate(a[1:], 1) if i not in skip]
    for t in times:
        s0 = t + off - win
        en, mx = env(src, s0, win + 0.4, 160)
        if off:   # render: a music bed fills the pauses, so look for a sharp rise instead of silence
            ons = [round(s0 + k * 0.01 - off, 2) for k in range(8, len(en)) if en[k] > 0.3 * mx and en[k] > 3 * (sum(en[k - 8:k]) / 8) and not (en[k - 1] > 0.3 * mx and en[k - 1] > 3 * (sum(en[k - 9:k - 1]) / 8))]
        else:
            ons = [round(s0 + k * 0.01 - off, 2) for k in range(8, len(en)) if en[k] > 0.15 * mx and max(en[k - 8:k]) < 0.05 * mx]
        print(f'{t:8.2f}  onsets: {ons or "none found (check --env)"}')

if __name__ == '__main__':
    main()

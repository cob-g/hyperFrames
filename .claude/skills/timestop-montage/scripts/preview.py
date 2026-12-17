"""Framing preview: for each clip, sample output frames every --every beats, grab the
source frame at its mapped time, draw the virtual-camera window on it (cyan box) and
tile the result. Cheap check for HUD in frame, action off-frame, or a bad anchor.

usage: python tools/preview.py edit.json [clip_id ...] [--every 1.0]
writes analysis/preview/<clip>.jpg
"""
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ['PLATES_EDIT'] = os.path.abspath(sys.argv[1])
import plates  # noqa: E402

E = plates.Edit(plates.EDIT)
every = float(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1.0
ids = [a for a in sys.argv[2:] if not a.startswith('--') and a != str(every)] or [c['id'] for c in E.clips]
out = os.path.join(plates.ROOT, 'analysis/preview')
os.makedirs(out, exist_ok=True)
TW = 480
for cid in ids:
    c = E.clip(cid)
    B0, _, _ = E.frame_range(c)
    tiles = []
    for b in np.arange(0, c['beats'] + 1e-6, every):
        b = min(b, c['beats'] - 1e-3)
        t = float(E.src_time(c, b)[0])
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', E.src, '-frames:v', '1', '-vf', f'scale={TW}:-1',
                              '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        th = len(raw) // (TW * 3)
        im = Image.frombytes('RGB', (TW, th), raw)
        d = ImageDraw.Draw(im)
        x0, y0, vw, vh = plates.window(E, c, b)
        s = TW / E.SW
        d.rectangle([x0 * s, y0 * s, (x0 + vw) * s, (y0 + vh) * s], outline=(0, 255, 255), width=2)
        d.rectangle([0, 0, 150, 16], fill=(0, 0, 0))
        d.text((3, 2), f'{cid} b{B0 + b:.1f} {(B0 + b) * E.beat:.2f}s src {t:.2f}', fill=(255, 255, 0))
        tiles.append(im)
    cols = 4
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * TW, rows * tiles[0].height), (20, 20, 20))
    for i, im in enumerate(tiles):
        sheet.paste(im, ((i % cols) * TW, (i // cols) * tiles[0].height))
    sheet.save(os.path.join(out, f'{cid}.jpg'), quality=82)
    print(f'{cid}: {len(tiles)} tiles')

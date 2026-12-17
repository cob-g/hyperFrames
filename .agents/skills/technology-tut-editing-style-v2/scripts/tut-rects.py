#!/usr/bin/env python3
"""Draw every rect from rects.json on its plate so you can check the coordinates by eye.

  python3 tut-rects.py <project> [rects=work/rects.json]

rects.json maps a name to { "plate": "<plate>", "r": [x0, y0, x1, y1] } in plate pixels (the crop size,
not the upscaled plate). Writes work/plates/rects_<plate>.png (uses clean_<plate>.png from tut-plates-v2.py).
"""
import json, os, sys
from PIL import Image, ImageDraw

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    P = os.path.abspath(sys.argv[1])
    R = json.load(open(os.path.join(P, sys.argv[2] if len(sys.argv) > 2 else 'work/rects.json')))
    by = {}
    for k, v in R.items(): by.setdefault(v['plate'], []).append((k, v['r']))
    for plate, items in by.items():
        base = os.path.join(P, 'work', 'plates', f'clean_{plate}.png')
        if not os.path.exists(base): base = os.path.join(P, 'work', 'plates', f'med_{plate}.png')
        im = Image.open(base).convert('RGB'); d = ImageDraw.Draw(im)
        for k, r in items:
            d.rectangle(r, outline=(255, 0, 0), width=2); d.text((r[0], r[3] + 2), k, fill=(255, 0, 0))
        dst = os.path.join(P, 'work', 'plates', f'rects_{plate}.png'); im.save(dst); print(dst)

if __name__ == '__main__':
    main()

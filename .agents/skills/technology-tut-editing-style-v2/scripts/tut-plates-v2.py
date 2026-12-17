#!/usr/bin/env python3
"""Make cursor-free, redacted, upscaled plates from a screen recording (technology-tut-editing-style-v2).

  python3 tut-plates-v2.py <project>            # reads <project>/work/plates.json

plates.json:
{
  "source": "2026-11-17 17-44-06.mov",           # relative to the project
  "crop": [1920, 984, 0, 37],                     # w, h, x, y: the app area only (no letterbox / recorder bars)
  "plates": { "strategy": [5, 31.4], "deal": [108, 162.8, 0.5] },   # name: [start, end, fps=1]
  "patches": [                                    # where the cursor sat still, copy the same pixels from a plate
    { "plate": "target", "from": "deal", "box": [912, 8, 1062, 80] },
    { "plate": "invest", "from": "deal", "box": [1074, 22, 1195, 75], "tintAt": [1080, 30] },
    { "plate": "target", "fill": [686, 450, 1232, 512], "colorAt": [660, 480], "why": "scoring status" }
  ],                                              # tintAt: multiply the copied (white-bg) label by the colour
                                                  # found at that pixel of the target plate (active pill)
                                                  # fill: paint a box with the page colour sampled at colorAt.
                                                  # v2 shows the whole app at base, so a transient loading
                                                  # indicator (spinner line, "0 of N scored") must go. Only
                                                  # for loading / progress UI; never hide real content.
  "redact": [[1538, 10, 1708, 78]],               # optional blur boxes on every plate. v2 prefers a fill with
                                                  # "plate": "*" for account names: base shows the whole app,
                                                  # so a blur blob would sit on screen the whole video
  "upscale": 2, "out": "assets/plates"
}

How it works: each page is a temporal median of its frames (ffmpeg tmedian), so a moving cursor vanishes.
tmedian needs 2r+1 frames: r = (n-1)//2. A cursor that never moves survives the median -> add a patch.
Writes <out>/<name>.png at crop size x upscale (Lanczos + mild unsharp) and work/plates/med_<name>.png.
"""
import json, os, shutil, subprocess, sys
from PIL import Image, ImageChops, ImageFilter

def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    P = os.path.abspath(sys.argv[1])
    cfg = json.load(open(os.path.join(P, 'work', 'plates.json')))
    src = os.path.join(P, cfg['source'])
    cw, ch, cx, cy = cfg['crop']
    work = os.path.join(P, 'work', 'plates'); os.makedirs(work, exist_ok=True)
    out = os.path.join(P, cfg.get('out', 'assets/plates')); os.makedirs(out, exist_ok=True)
    med = {}
    for name, seg in cfg['plates'].items():
        s, e = seg[0], seg[1]; fps = seg[2] if len(seg) > 2 else 1
        raw = os.path.join(work, 'raw', name)
        shutil.rmtree(raw, ignore_errors=True); os.makedirs(raw)
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(s), '-to', str(e), '-i', src, '-vf',
                        f'fps={fps},crop={cw}:{ch}:{cx}:{cy}', '-y', os.path.join(raw, '%03d.png')], check=True)
        n = len(os.listdir(raw))
        if n < 3:
            sys.exit(f'{name}: only {n} frames in {s}-{e}s; widen the segment or raise fps')
        r = (n - 1) // 2
        tm = os.path.join(work, 'tm'); shutil.rmtree(tm, ignore_errors=True); os.makedirs(tm)
        subprocess.run(['ffmpeg', '-v', 'error', '-framerate', '1', '-i', os.path.join(raw, '%03d.png'),
                        '-vf', f'tmedian=radius={r}', '-y', os.path.join(tm, '%03d.png')], check=True)
        first = sorted(os.listdir(tm))[0]
        mp = os.path.join(work, f'med_{name}.png'); shutil.copy(os.path.join(tm, first), mp)
        shutil.rmtree(tm)
        med[name] = Image.open(mp).convert('RGB')
        print(f'{name}: median of {n} frames ({s}-{e}s)')
    for pt in cfg.get('patches', []):
        if 'fill' in pt:
            box = tuple(pt['fill'])
            for name in (med if pt['plate'] == '*' else [pt['plate']]):
                dst = med[name]; col = dst.getpixel(tuple(pt['colorAt']))
                dst.paste(Image.new('RGB', (box[2] - box[0], box[3] - box[1]), col), box[:2])
                print(f"filled {name} {list(box)} with {col} ({pt.get('why', 'loading indicator')})")
            continue
        box = tuple(pt['box']); dst = med[pt['plate']]; piece = med[pt['from']].crop(box)
        if 'tintAt' in pt:
            fill = dst.getpixel(tuple(pt['tintAt']))
            piece = ImageChops.multiply(piece, Image.new('RGB', piece.size, fill))
        dst.paste(piece, box[:2])
        print(f"patched {pt['plate']} {list(box)} from {pt['from']}{' (tinted)' if 'tintAt' in pt else ''}")
    up = cfg.get('upscale', 2)
    for name, im in med.items():
        for box in cfg.get('redact', []):
            box = tuple(box); im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(9)), box[:2])
        big = im.resize((im.width * up, im.height * up), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        big.save(os.path.join(out, f'{name}.png'), optimize=True)
        im.save(os.path.join(work, f'clean_{name}.png'))
    print(f'wrote {len(med)} plates to {out} at {cw * up}x{ch * up}; check work/plates/clean_*.png for leftover cursors')

if __name__ == '__main__':
    main()

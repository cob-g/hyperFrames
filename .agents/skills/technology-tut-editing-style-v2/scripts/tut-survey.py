#!/usr/bin/env python3
"""Survey a screen recording before editing it (technology-tut-editing-style-v2, step 1).

  python3 tut-survey.py <recording> <outdir> [--every 3]

Prints the format and bitrate, the app's content bounds (letterbox / recorder strips to crop), every page
change (scene score), and writes contact sheets (one frame every N s, 5x4 per sheet, timestamped by
position) so you can read the whole recording. Needs ffmpeg/ffprobe and Pillow.
"""
import json, os, subprocess, sys

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if len(a) < 2:
        print(__doc__); sys.exit(1)
    src, out = a[0], a[1]
    every = float(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 3.0
    os.makedirs(out, exist_ok=True)
    pr = json.loads(run(['ffprobe', '-v', 'error', '-show_entries',
        'format=duration,bit_rate:stream=codec_type,codec_name,width,height,avg_frame_rate,channels',
        '-of', 'json', src]).stdout)
    fmt = pr['format']; dur = float(fmt['duration'])
    print(f"duration {dur:.2f}s  bitrate {int(fmt.get('bit_rate', 0)) / 1e6:.2f} Mbps")
    for s in pr['streams']:
        print('  ', {k: s[k] for k in s if k in ('codec_type', 'codec_name', 'width', 'height', 'avg_frame_rate', 'channels')})
    br = int(fmt.get('bit_rate', 0)) / 1e6
    if br and br < 4:
        print(f"  WARN low bitrate ({br:.2f} Mbps): UI text will be soft when zoomed; median plates + 2x Lanczos help, a re-record at >=20 Mbps fixes it")

    # content bounds from a mid frame: rows/cols that are not near-black
    from PIL import Image
    mid = os.path.join(out, 'mid.png')
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(dur / 2), '-i', src, '-frames:v', '1', mid])
    im = Image.open(mid).convert('L'); w, h = im.size
    def row_bright(y): return sum(im.getpixel((x, y)) for x in range(0, w, 16)) / len(range(0, w, 16))
    def col_bright(x): return sum(im.getpixel((x, y)) for y in range(0, h, 16)) / len(range(0, h, 16))
    top = next(y for y in range(h) if row_bright(y) > 200)
    bot = next(y for y in range(h - 1, -1, -1) if row_bright(y) > 200)
    left = next(x for x in range(w) if col_bright(x) > 120)
    right = next(x for x in range(w - 1, -1, -1) if col_bright(x) > 120)
    print(f"content bounds (light rows/cols): x {left}-{right}, y {top}-{bot}  ->  suggested crop {right - left + 1}:{bot - top + 1}:{left}:{top}")
    print("  (check: a dark-theme app needs these bounds set by hand)")

    # page changes
    r = run(['ffmpeg', '-i', src, '-vf', "fps=10,scale=480:-2,select='gt(scene\\,0.015)',metadata=print", '-an', '-f', 'null', '-'])
    cuts, t = [], None
    for line in r.stderr.splitlines():
        if 'pts_time:' in line: t = float(line.split('pts_time:')[1].split()[0])
        if 'scene_score=' in line and t is not None:
            cuts.append((t, float(line.split('scene_score=')[1]))); t = None
    print('page changes (t, score):')
    for t, s in cuts: print(f"   {t:7.2f}  {s:.3f}")

    # contact sheets
    run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', f'fps=1/{every},scale=480:-2,tile=5x4', os.path.join(out, 'sheet%02d.png')])
    sheets = sorted(f for f in os.listdir(out) if f.startswith('sheet'))
    print(f"contact sheets: {len(sheets)} in {out} (frame k of sheet n is at {every}*(20*(n-1)+k) s)")

if __name__ == '__main__':
    main()

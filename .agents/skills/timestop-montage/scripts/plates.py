"""Clean retimed gameplay plates from edit.json: beat-grid time map (timemap.py), a virtual
camera (per-clip "zoom" keys [beat, z, cx, cy]), lens edge blur + vignette, HUD scrubs in
source pixels, shop/overlay rejection, motion blur when fast, optical-flow frames
(minterpolate) in slow motion. Effects and type live in index.html, so plates stay clean.

usage (with the skill's venv python):
  python tools/plates.py [--edit path/edit.json] [clip_id ...]   render plates, then join
  python tools/plates.py [--edit path/edit.json] --plan          only write the resolved plan
Outputs go next to the edit file (its folder is the project root). A 9:16 edit uses a
virtual camera: per-clip "zoom" keys [beat, z, cx, cy] (the skill's format, smoothstep eased)
pick a moving window from the full-resolution source.

Writes assets/clips/plates/<id>.mp4, assets/clips/gameplay.mp4 (joined, silent),
analysis/timeline.json (per output frame: source time, speed, clip) and the
resolved plan (edit-plan.json + edit-plan.js) that index.html and the audio tools read.
"""
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timemap import Edit  # noqa: E402

if '--edit' in sys.argv:
    os.environ['PLATES_EDIT'] = os.path.abspath(sys.argv[sys.argv.index('--edit') + 1])
EDIT = os.environ.get('PLATES_EDIT') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'edit.json')
ROOT = os.path.dirname(EDIT)
PLATES = os.path.join(ROOT, 'assets/clips/plates')
W, H = 1920, 1080


def crop_box(E):
    """Centre 16:9 crop of the full source frame, in source pixels."""
    cw = E.SH * W / H
    x0 = (E.SW - cw) / 2
    return x0, cw


def to_out_xy(E, xy):
    x0, cw = crop_box(E)
    return [round((xy[0] * E.SW - x0) / cw * W, 1), round(xy[1] * H, 1)]


def needed_intervals(E, clip):
    ivs = []
    for p in clip['pieces']:
        lo, hi = E.piece_bounds(clip, p)
        bs = np.clip(np.linspace(lo - 0.05, hi + 0.05, 600), lo, hi - 1e-6)
        ts = E.src_time(clip, bs)
        ivs.append([float(np.nanmin(ts)) - 0.08, float(np.nanmax(ts)) + 0.08])
    ivs.sort()
    merged = [ivs[0]]
    for a, b in ivs[1:]:
        if a <= merged[-1][1] + 0.05:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    return merged


def decode(E, clip, cache):
    """Decode the clip's source intervals (cropped + scaled to 1920x1080) into a memmap."""
    x0, cw = crop_box(E)
    vf = f'crop={int(round(cw))}:{E.SH}:{int(round(x0))}:0,scale={W}:{H}:flags=lanczos,showinfo'
    fb = W * H * 3
    all_ts = []
    with open(cache, 'wb') as fout:
        for a, b in needed_intervals(E, clip):
            a = max(a, 0)
            proc = subprocess.Popen(['ffmpeg', '-v', 'info', '-hide_banner', '-ss', f'{a:.4f}', '-i', E.src, '-t', f'{b - a:.4f}',
                                     '-map', '0:v:0', '-vf', vf, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                    stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            import threading
            err = []
            th = threading.Thread(target=lambda: err.append(proc.stderr.read()))
            th.start()
            n = 0
            while True:
                buf = proc.stdout.read(fb)
                if len(buf) < fb:
                    break
                fout.write(buf)
                n += 1
            proc.wait()
            th.join()
            pts = np.array([float(x) for x in re.findall(rb'pts_time:\s*([0-9.eE+-]+)', err[0])][:n]) + a
            k, pad = 9, 4  # smooth screen-recorder timestamp jitter (as the skill does)
            if n > k:
                left = pts[0] - (pts[1:pad + 1] - pts[0])[::-1]
                right = pts[-1] + (pts[-1] - pts[-pad - 1:-1])[::-1]
                pts = np.convolve(np.concatenate([left, pts, right]), np.ones(k) / k, mode='valid')
            all_ts.append(pts)
    ts = np.concatenate(all_ts)
    return np.memmap(cache, dtype=np.uint8, mode='r').reshape(len(ts), H, W, 3), ts


def shop_mask(E, mm):
    """The skill's MLBB shop detector (dark navy panel over the left/centre), mapped into the crop."""
    x0, cw = crop_box(E)
    rx0, ry0, rx1, ry1 = 0.10, 0.147, 0.55, 0.855
    X0, X1 = int(max((rx0 * E.SW - x0) / cw * W, 0)), int((rx1 * E.SW - x0) / cw * W)
    Y0, Y1 = int(ry0 * H), int(ry1 * H)
    bad = np.zeros(len(mm), bool)
    for i in range(len(mm)):
        a = mm[i, Y0:Y1:8, X0:X1:8].astype(np.int16)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        bad[i] = ((a.max(-1) < 85) & (b > r + 4) & (b >= g - 6)).mean() > 0.55
    return bad | np.roll(bad, 1) | np.roll(bad, -1)


def render_clip(cid):
    E = Edit(EDIT)
    if E.portrait or E.clip(cid).get('zoom'):
        return render_clip_camera(E, cid)
    clip = E.clip(cid)
    B0, f0, f1 = E.frame_range(clip)
    bs = (np.arange(f0, f1) / E.fps) / E.beat - B0
    dl = 0.25 / (E.fps * E.beat)
    tc, ta, tb = E.src_time(clip, bs), E.src_time(clip, bs - dl), E.src_time(clip, bs + dl)
    speed = (E.src_time(clip, bs + 0.02) - E.src_time(clip, bs - 0.02)) / (0.04 * E.beat)

    cache = os.path.join(E.work, f'plate_{cid}.raw')
    mm, ts = decode(E, clip, cache)
    bad = shop_mask(E, mm)
    good = np.where(~bad)[0]
    runs, s = [], 0
    for e in list(np.where(np.diff(ts) < 0)[0]) + [len(ts) - 1]:
        runs.append((s, e + 1))
        s = e + 1

    def findex(t):
        best = None
        for a, b in runs:
            seg = ts[a:b]
            if seg[0] - 0.05 <= t <= seg[-1] + 0.05:
                return a + float(np.interp(t, seg, np.arange(b - a)))
            d = min(abs(t - seg[0]), abs(t - seg[-1]))
            if best is None or d < best[0]:
                best = (d, a + (0 if abs(t - seg[0]) < abs(t - seg[-1]) else b - a - 1))
        return float(best[1])

    def frame(i):
        i = int(min(max(i, 0), len(mm) - 1))
        if not bad[i]:
            return mm[i]
        j = np.searchsorted(good, i)
        p, n = good[max(j - 1, 0)], good[min(j, len(good) - 1)]
        return mm[p if abs(i - p) <= abs(n - i) else n]

    os.makedirs(PLATES, exist_ok=True)
    out = os.path.join(PLATES, f'{cid}.mp4')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(E.fps),
                            '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                            '-g', '30', '-bf', '0', '-r', str(E.fps), out], stdin=subprocess.PIPE)
    for k in range(len(bs)):
        fa, fb_, fc = findex(ta[k]), findex(tb[k]), findex(tc[k])
        span = abs(fb_ - fa)
        if span >= 1.0:  # fast: motion blur across the shutter interval
            m = int(min(5, np.floor(span) + 1))
            acc = None
            for i in np.linspace(min(fa, fb_), max(fa, fb_), m):
                r = frame(int(round(i))).astype(np.uint16)
                acc = r if acc is None else acc + r
            img = (acc // m).astype(np.uint8)
        else:  # slow: blend the two nearest frames
            i0 = int(np.floor(fc))
            w = fc - i0
            if w < 0.06 or i0 + 1 >= len(mm):
                img = frame(i0)
            elif w > 0.94:
                img = frame(i0 + 1)
            else:
                w8 = int(w * 256)
                img = ((frame(i0).astype(np.uint16) * (256 - w8) + frame(i0 + 1).astype(np.uint16) * w8) >> 8).astype(np.uint8)
        enc.stdin.write(np.ascontiguousarray(img).tobytes())
    enc.stdin.close()
    enc.wait()
    del mm
    os.remove(cache)
    return cid, len(bs), int(bad.sum())


def resolve_plan(E):
    """Global-time plan for index.html and the audio tools."""
    starts, total = E.clip_starts()
    fps, beat = E.fps, E.beat
    clips, frames = [], []
    for c in E.clips:
        B0, f0, f1 = E.frame_range(c)
        bs = (np.arange(f0, f1) / fps) / beat - B0
        tc = E.src_time(c, bs)
        sp = (E.src_time(c, bs + 0.02) - E.src_time(c, bs - 0.02)) / (0.04 * beat)
        for k in range(len(bs)):
            frames.append([round(float(tc[k]), 5), round(float(sp[k]), 4)])
        g = lambda b: round((B0 + b) * beat, 4)  # noqa: E731
        slow, run = [], None
        for k in range(len(bs)):
            s = 0.02 < abs(sp[k]) < 0.6
            if s and run is None:
                run = k
            if (not s or k == len(bs) - 1) and run is not None:
                if k - run > 6:
                    slow.append([round((f0 + run) / fps, 4), round((f0 + k) / fps, 4), round(float(np.abs(sp[run:k]).min()), 2)])
                run = None
        imps = []
        for im in E.impacts(c):
            d = {'t': g(im['b']), 's': im.get('s', 1.0), 'invert': bool(im.get('invert')), 'lines': bool(im.get('lines'))}
            if 'xy' in im:
                d['xy'] = project(E, c, im['b'], im['xy']) if (E.portrait or c.get('zoom')) else to_out_xy(E, im['xy'])
            if 'src' in im:
                d['src'] = im['src']
            imps.append(d)
        texts = []
        for t in c.get('texts', []):
            t = dict(t)
            t['t'] = g(E.beat_of_src(c, t['src']) if 'src' in t else t['b'])
            texts.append(t)
        d = {k: c[k] for k in ('id', 'role', 'beats', 'kill', 'edit_n', 'flameshot', 'label', 'labels', 'chapter') if k in c}
        d.update(start=round(f0 / fps, 4), end=round(f1 / fps, 4), startBeat=B0, impacts=imps, slow=slow, texts=texts)
        # match clock: source seconds sampled every 0.5 s of output (freezes hold, slow motion crawls)
        d['clock'] = [[round((f0 + k) / fps, 3), round(float(tc[k]), 2)] for k in range(0, len(bs), max(1, fps // 2))]
        if c.get('hold'):
            d['hold'] = True
        for key in ('xy', 'fs_xy'):
            if key in c:
                if E.portrait or c.get('zoom'):
                    majors = [i['b'] for i in E.impacts(c) if i.get('s', 1) >= 1]
                    minors = [i['b'] for i in E.impacts(c) if i.get('s', 1) < 1]
                    pick = (majors[-1:] if key == 'xy' else minors[:1]) or majors[-1:] or [0.0]
                    hb = pick[0]
                    d[key] = project(E, c, hb, c[key])
                    ks = np.arange(0, len(bs), 3)
                    d[key.replace('xy', 'track')] = [[round((f0 + k) / fps, 4), *project(E, c, bs[k], c[key])] for k in ks]
                else:
                    d[key] = to_out_xy(E, c[key])
        for key in ('freeze', 'rewind', 'replay'):
            if key in c:
                d[key] = [g(c[key][0]), g(c[key][1])]
        clips.append(d)
    plan = {'bpm': E.bpm, 'beat': beat, 'fps': fps, 'totalBeats': total, 'duration': round(total * beat, 4),
            'player': E.player, 'clips': clips,
            # optional per-edit sound settings, read by score.mjs and mix.mjs
            'score': E.cfg.get('score', {}), 'sfx': E.cfg.get('sfx', []), 'mix': E.cfg.get('mix', {})}
    with open(os.path.join(ROOT, 'edit-plan.json'), 'w') as f:
        json.dump(plan, f, indent=1)
    with open(os.path.join(ROOT, 'edit-plan.js'), 'w') as f:
        f.write('// Generated by tools/plates.py from edit.json — do not edit by hand.\nwindow.PLAN = ' + json.dumps(plan) + ';\n')
    os.makedirs(os.path.join(ROOT, 'analysis'), exist_ok=True)
    with open(os.path.join(ROOT, 'analysis/timeline.json'), 'w') as f:
        json.dump({'fps': fps, 'frames': frames}, f)
    return plan


# --------------------------------------------------------------------------- virtual camera (any aspect)
def kf(keys, b):
    """Keyframes [[b, z, cx, cy]] with smoothstep easing (as the skill's kf_interp)."""
    kb = [k[0] for k in keys]
    if b <= kb[0]:
        return tuple(keys[0][1:4])
    if b >= kb[-1]:
        return tuple(keys[-1][1:4])
    i = int(np.searchsorted(kb, b, side='right') - 1)
    a, c = keys[i], keys[i + 1]
    u = (b - a[0]) / max(c[0] - a[0], 1e-9)
    e = u * u * (3 - 2 * u)
    return tuple(a[j] + (c[j] - a[j]) * e for j in range(1, 4))


def window(E, clip, b):
    """Source-pixel window (x0, y0, w, h) the virtual camera shows at local beat b."""
    z, cx, cy = kf(clip['zoom'], b) if clip.get('zoom') else (1.0, 0.5, 0.5)
    vw, vh = E.base_vw / z, E.base_vh / z
    pcx = min(max(cx * E.SW, vw / 2), E.SW - vw / 2)
    pcy = min(max(cy * E.SH, vh / 2), E.SH - vh / 2)
    return pcx - vw / 2, pcy - vh / 2, vw, vh


def project(E, clip, b, xy):
    """A source-frame point (fractions) in output pixels at local beat b."""
    x0, y0, vw, vh = window(E, clip, b)
    return [round((xy[0] * E.SW - x0) / vw * E.W, 1), round((xy[1] * E.SH - y0) / vh * E.H, 1)]


def render_clip_camera(E, cid):
    from PIL import Image, ImageFilter
    import threading
    clip = E.clip(cid)
    B0, f0, f1 = E.frame_range(clip)
    bs = (np.arange(f0, f1) / E.fps) / E.beat - B0
    dl = 0.25 / (E.fps * E.beat)
    tc, ta, tb = E.src_time(clip, bs), E.src_time(clip, bs - dl), E.src_time(clip, bs + dl)
    wins = [window(E, clip, b) for b in bs]
    # Even offset and width: ffmpeg's crop silently rounds both down for yuv420p,
    # which would break the raw-frame stride below.
    bx0 = int(max(min(w[0] for w in wins) - 4, 0)) & ~1
    bx1 = int(min(max(w[0] + w[2] for w in wins) + 6, E.SW))
    bw = (bx1 - bx0) & ~1

    cache = os.path.join(E.work, f'plate_{cid}.raw')
    os.makedirs(E.work, exist_ok=True)
    fb = bw * E.SH * 3
    all_ts = []
    with open(cache, 'wb') as fout:
        for a, b in needed_intervals(E, clip):
            a = max(a, 0)
            proc = subprocess.Popen(['ffmpeg', '-v', 'info', '-hide_banner', '-ss', f'{a:.4f}', '-i', E.src, '-t', f'{b - a:.4f}',
                                     '-map', '0:v:0', '-vf', f'crop={bw}:{E.SH}:{bx0}:0,showinfo', '-fps_mode', 'passthrough',
                                     '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            err = []
            th = threading.Thread(target=lambda: err.append(proc.stderr.read()))
            th.start()
            n = 0
            while True:
                buf = proc.stdout.read(fb)
                if len(buf) < fb:
                    break
                fout.write(buf)
                n += 1
            proc.wait()
            th.join()
            pts = np.array([float(x) for x in re.findall(rb'pts_time:\s*([0-9.eE+-]+)', err[0])][:n]) + a
            k, pad = 9, 4
            if n > k:
                left = pts[0] - (pts[1:pad + 1] - pts[0])[::-1]
                right = pts[-1] + (pts[-1] - pts[-pad - 1:-1])[::-1]
                pts = np.convolve(np.concatenate([left, pts, right]), np.ones(k) / k, mode='valid')
            all_ts.append(pts)
    ts = np.concatenate(all_ts)
    mm = np.memmap(cache, dtype=np.uint8, mode='r').reshape(len(ts), E.SH, bw, 3)

    # The skill's shop detector, on whatever part of its region the band covers.
    rx0, rx1 = max(int(0.10 * E.SW) - bx0, 0), min(int(0.55 * E.SW) - bx0, bw)
    bad = np.zeros(len(mm), bool)
    if E.overlay.get('mlbb_shop', True) and rx1 - rx0 > 100:
        for i in range(len(mm)):
            q = mm[i, int(0.147 * E.SH):int(0.855 * E.SH):8, rx0:rx1:8].astype(np.int16)
            r, g, b_ = q[..., 0], q[..., 1], q[..., 2]
            bad[i] = ((q.max(-1) < 85) & (b_ > r + 4) & (b_ >= g - 6)).mean() > 0.55
        bad = bad | np.roll(bad, 1) | np.roll(bad, -1)
    for lo, hi in E.skip_src:
        bad |= (ts >= lo) & (ts <= hi)
    good = np.where(~bad)[0]
    runs, s0 = [], 0
    for e in list(np.where(np.diff(ts) < 0)[0]) + [len(ts) - 1]:
        runs.append((s0, e + 1))
        s0 = e + 1

    def findex(t):
        best = None
        for a, b in runs:
            seg = ts[a:b]
            if seg[0] - 0.05 <= t <= seg[-1] + 0.05:
                return a + float(np.interp(t, seg, np.arange(b - a)))
            d = min(abs(t - seg[0]), abs(t - seg[-1]))
            if best is None or d < best[0]:
                best = (d, a + (0 if abs(t - seg[0]) < abs(t - seg[-1]) else b - a - 1))
        return float(best[1])

    def region(i, x0, x1):
        i = int(min(max(i, 0), len(mm) - 1))
        if bad[i]:
            j = np.searchsorted(good, i)
            p, n = good[max(j - 1, 0)], good[min(j, len(good) - 1)]
            i = p if abs(i - p) <= abs(n - i) else n
        return mm[i, :, x0:x1]

    # Optical-flow caches for slow motion: frame blending ghosts fast projectiles at
    # 0.1-0.5x, so slow windows sample motion-interpolated frames (ffmpeg minterpolate).
    FLOW_FPS = 400
    speed = (E.src_time(clip, bs + 0.02) - E.src_time(clip, bs - 0.02)) / (0.04 * E.beat)
    slow = (np.abs(speed) > 0.02) & (np.abs(speed) < 0.5) & bool(E.cfg.get('flow', True))
    flows, k = [], 0
    while k < len(bs):
        if not slow[k]:
            k += 1
            continue
        k1 = k
        while k1 + 1 < len(bs) and slow[k1 + 1]:
            k1 += 1
        lo, hi = float(np.nanmin(tc[k:k1 + 1])) - 0.03, float(np.nanmax(tc[k:k1 + 1])) + 0.03
        fpath = os.path.join(E.work, f'flow_{cid}_{len(flows)}.raw')
        with open(fpath, 'wb') as fo:
            subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{lo:.4f}', '-i', E.src, '-t', f'{hi - lo:.4f}', '-map', '0:v:0', '-vf',
                            f'crop={bw}:{E.SH}:{bx0}:0,fps=100,minterpolate=fps={FLOW_FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1',
                            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=fo, check=True)
        fm = np.memmap(fpath, dtype=np.uint8, mode='r')
        fm = fm.reshape(len(fm) // (E.SH * bw * 3), E.SH, bw, 3)
        flows.append((k, k1, lo, fm, fpath))
        k = k1 + 1
    flow_at = {}
    for k0, k1, lo, fm, _ in flows:
        for kk in range(k0, k1 + 1):
            flow_at[kk] = (fm, int(min(max(round((tc[kk] - lo) * FLOW_FPS), 0), len(fm) - 1)))

    os.makedirs(PLATES, exist_ok=True)
    out = os.path.join(PLATES, f'{cid}.mp4')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{E.W}x{E.H}', '-r', str(E.fps),
                            '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p',
                            '-g', '30', '-bf', '0', '-r', str(E.fps), out], stdin=subprocess.PIPE)
    sharpen = ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2)
    # HUD scrub: screen-space UI (toasts, item notices) blurred out in source pixels.
    scrub = [(sc['src'][0], sc['src'][1], sc['box']) for sc in E.cfg.get('scrub', [])]

    def scrubbed(reg, x0, t):
        for a, b, (sx0, sy0, sx1, sy1) in scrub:
            if not (a - 0.05 <= t <= b + 0.05):
                continue
            lx0, lx1 = max(sx0 - bx0 - x0, 0), min(sx1 - bx0 - x0, reg.shape[1])
            if lx1 - lx0 < 4:
                continue
            reg = np.array(reg)
            patch = Image.fromarray(reg[sy0:sy1, lx0:lx1])
            pw, phh = patch.size
            soft = patch.resize((max(1, pw // 8), max(1, phh // 8)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(2)).resize((pw, phh), Image.BILINEAR)
            # feathered edge so the scrub never shows a box
            fy = np.minimum(np.arange(phh), np.arange(phh)[::-1])[:, None] / 10
            fx = np.minimum(np.arange(pw), np.arange(pw)[::-1])[None, :] / 14
            m = np.clip(np.minimum(fx, fy), 0, 1)[..., None]
            reg[sy0:sy1, lx0:lx1] = (np.asarray(soft, np.float32) * m * 0.92 + reg[sy0:sy1, lx0:lx1] * (1 - m)).astype(np.uint8)
        return reg
    lens = E.cfg.get('lens')
    if lens:
        yy, xx = np.mgrid[0:E.H, 0:E.W].astype(np.float32)
        rr = np.sqrt(((xx - E.W / 2) / (E.W / 2)) ** 2 + ((yy - E.H / 2) / (E.H / 2)) ** 2)
        edge = np.clip((rr - lens.get('start', 0.62)) / (lens.get('full', 1.15) - lens.get('start', 0.62)), 0, 1)[..., None] ** 1.4
        vig = (1 - lens.get('vignette', 0.45) * np.clip((rr - 0.55) / 0.85, 0, 1) ** 1.6)[..., None]
        small = (E.W // 4, E.H // 4)
        blur_r = lens.get('blur', 5)
    for k in range(len(bs)):
        wx, wy, vw, vh = wins[k]
        x0 = int(max(np.floor(wx) - bx0 - 2, 0))
        x1 = int(min(np.ceil(wx + vw) - bx0 + 2, bw))
        fa, fb_, fc = findex(ta[k]), findex(tb[k]), findex(tc[k])
        span = abs(fb_ - fa)
        if k in flow_at:
            fm, j = flow_at[k]
            reg = np.array(fm[j, :, x0:x1])
        elif span >= 1.0:
            m = int(min(5, np.floor(span) + 1))
            acc = None
            for i in np.linspace(min(fa, fb_), max(fa, fb_), m):
                r = region(int(round(i)), x0, x1).astype(np.uint16)
                acc = r if acc is None else acc + r
            reg = (acc // m).astype(np.uint8)
        else:
            i0 = int(np.floor(fc))
            w = fc - i0
            if w < 0.06 or i0 + 1 >= len(mm):
                reg = np.array(region(i0, x0, x1))
            elif w > 0.94:
                reg = np.array(region(i0 + 1, x0, x1))
            else:
                w8 = int(w * 256)
                reg = ((region(i0, x0, x1).astype(np.uint16) * (256 - w8) + region(i0 + 1, x0, x1).astype(np.uint16) * w8) >> 8).astype(np.uint8)
        fx0 = wx - bx0 - x0
        if scrub:
            reg = scrubbed(reg, x0, tc[k])
        img = Image.fromarray(reg).resize((E.W, E.H), Image.BICUBIC, box=(fx0, wy, fx0 + vw, wy + vh)).filter(sharpen)
        if lens:
            soft = img.resize(small, Image.BILINEAR).filter(ImageFilter.GaussianBlur(blur_r)).resize((E.W, E.H), Image.BILINEAR)
            a = np.asarray(img, np.float32)
            a = (a * (1 - edge) + np.asarray(soft, np.float32) * edge) * vig
            img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        enc.stdin.write(img.tobytes())
    enc.stdin.close()
    enc.wait()
    del mm
    os.remove(cache)
    for *_, fpath in flows:
        os.remove(fpath)
    return cid, len(bs), int(bad.sum())


def join(E):
    lst = os.path.join(PLATES, 'list.txt')
    with open(lst, 'w') as f:
        f.write('\n'.join(f"file '{os.path.join(PLATES, c['id'] + '.mp4')}'" for c in E.clips))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart',
                    os.path.join(ROOT, 'assets/clips/gameplay.mp4')], check=True)


if __name__ == '__main__':
    E = Edit(EDIT)
    plan = resolve_plan(E)
    print(f"plan: {plan['totalBeats']} beats, {plan['duration']} s")
    if '--plan' in sys.argv:
        sys.exit(0)
    skip = {sys.argv.index('--edit') + 1} if '--edit' in sys.argv else set()
    ids = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and i not in skip] or [c['id'] for c in E.clips]
    with ProcessPoolExecutor(max_workers=3) as ex:
        for cid, n, nbad in ex.map(render_clip, ids):
            print(f'{cid:8s} {n} frames, {nbad} shop/overlay source frames replaced')
    join(E)
    shutil.rmtree(E.work, ignore_errors=True)
    print('gameplay.mp4 joined')

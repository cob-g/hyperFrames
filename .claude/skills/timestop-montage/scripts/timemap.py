"""Beat-grid time map for an edit.json (the montage EDL format).

Every clip is `beats` long on a fixed BPM grid. A clip's `pieces` map output beats to source
seconds: a `speed` piece integrates speed keyframes [[beat, x-speed], ...] around an
`anchor` [local_beat, source_seconds]; an `ease` piece moves smoothly from src0 to src1
(rewinds). Speed 0 holds a frame (time-stop). Impacts are given in local beats (`b`) or
source seconds (`src`).
"""
import json
import os
import subprocess

import numpy as np


def smootherstep(u):
    u = np.clip(u, 0, 1)
    return u * u * u * (u * (u * 6 - 15) + 10)


def probe_dims(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                          '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout.strip()
    w, h = out.split(',')[:2]
    return int(w), int(h)


class Edit:
    def __init__(self, path):
        self.path = os.path.abspath(path)
        cfg = json.load(open(self.path))
        self.cfg = cfg
        base = os.path.dirname(self.path)
        self.src = cfg['source'] if os.path.isabs(cfg['source']) else os.path.join(base, cfg['source'])
        self.bpm = float(cfg.get('bpm', 100))
        self.beat = 60.0 / self.bpm
        self.fps = int(cfg.get('fps', 60))
        fmt = cfg.get('format', '16:9')
        self.W, self.H = {'16:9': (1920, 1080), '9:16': (1080, 1920)}.get(fmt, tuple(cfg.get('size', (1920, 1080))))
        self.portrait = self.H > self.W
        self.SW, self.SH = cfg['source_size'] if 'source_size' in cfg else probe_dims(self.src)
        aspect = self.W / self.H
        if self.SW / self.SH >= aspect:
            self.base_vw, self.base_vh = self.SH * aspect, float(self.SH)
        else:
            self.base_vw, self.base_vh = float(self.SW), self.SW / aspect
        wd = cfg.get('work_dir', 'work')
        self.work = wd if os.path.isabs(wd) else os.path.join(base, wd)
        os.makedirs(self.work, exist_ok=True)
        self.player = cfg.get('player', {})
        self.overlay = cfg.get('overlay_rejection', {'mlbb_shop': True})
        self.skip_src = cfg.get('skip_src', [])
        self.clips = []
        for c in cfg['clips']:
            c = dict(c)
            c.setdefault('role', 'kill')
            for p in c['pieces']:
                p.setdefault('type', 'speed')
                p.setdefault('b0', None)
                p.setdefault('b1', None)
            self.clips.append(c)
        self._cum = {}

    def clip(self, cid):
        return next(c for c in self.clips if c['id'] == cid)

    def clip_starts(self):
        starts, b = {}, 0.0
        for c in self.clips:
            starts[c['id']] = b
            b += c['beats']
        return starts, b

    def frame_range(self, clip):
        b0 = self.clip_starts()[0][clip['id']]
        return b0, int(round(b0 * self.beat * self.fps)), int(round((b0 + clip['beats']) * self.beat * self.fps))

    def piece_bounds(self, clip, p):
        lo = p['b0'] if p.get('b0') is not None else 0.0
        hi = p['b1'] if p.get('b1') is not None else float(clip['beats'])
        return lo, hi

    def _table(self, clip, p):
        key = (clip['id'], id(p))
        if key not in self._cum:
            kb = np.array([k[0] for k in p['speed']], float)
            ks = np.array([k[1] for k in p['speed']], float)
            lo, hi = self.piece_bounds(clip, p)
            grid = np.linspace(min(lo, p['anchor'][0]) - 1, max(hi, p['anchor'][0]) + 1, 40001)
            s = np.interp(grid, kb, ks)
            cum = np.concatenate([[0], np.cumsum((s[1:] + s[:-1]) * 0.5 * np.diff(grid))]) * self.beat
            cum -= np.interp(p['anchor'][0], grid, cum)
            self._cum[key] = (grid, cum)
        return self._cum[key]

    def src_time(self, clip, b):
        """Source seconds for local beat(s) b of a clip (vectorized)."""
        b = np.atleast_1d(np.asarray(b, float))
        out = np.full_like(b, np.nan)
        ps = clip['pieces']
        for i, p in enumerate(ps):
            lo, hi = self.piece_bounds(clip, p)
            lo = -1e9 if i == 0 else lo
            hi = 1e9 if i == len(ps) - 1 else hi
            m = (b >= lo) & (b < hi)
            if not m.any():
                continue
            if p['type'] == 'speed':
                grid, cum = self._table(clip, p)
                out[m] = p['anchor'][1] + np.interp(b[m], grid, cum)
            else:
                u = (b[m] - p['b0']) / (p['b1'] - p['b0'])
                out[m] = p['src0'] + (p['src1'] - p['src0']) * smootherstep(u)
        return out

    def beat_of_src(self, clip, t):
        bs = np.linspace(0, clip['beats'], 4000)
        ts = self.src_time(clip, bs)
        idx = np.where(np.diff(np.sign(ts - t)) != 0)[0]
        if len(idx) == 0:
            return float(bs[np.argmin(np.abs(ts - t))])
        i = idx[0]
        return float(bs[i] + (bs[i + 1] - bs[i]) * (t - ts[i]) / (ts[i + 1] - ts[i] + 1e-12))

    def impacts(self, clip):
        out = []
        for im in clip.get('impacts', []):
            im = dict(im)
            if 'src' in im:
                im['b'] = self.beat_of_src(clip, im['src'])
            out.append(im)
        return out


def summary(E):
    _, total = E.clip_starts()
    print(f'total {total:g} beats = {total * E.beat:.2f}s @ {E.bpm:g} BPM, {E.W}x{E.H} {E.fps}fps')
    for c in E.clips:
        b0, _, _ = E.frame_range(c)
        ts = E.src_time(c, np.linspace(0, c['beats'], 300))
        print(f"{c['id']:9s} {c['role']:7s} beats {b0:6.1f}-{b0 + c['beats']:6.1f}  src {ts[0]:8.2f} -> {ts[-1]:8.2f}"
              f"  (range {np.nanmin(ts):.2f}..{np.nanmax(ts):.2f})  impacts {[round(i['b'], 2) for i in E.impacts(c)]}")


if __name__ == '__main__':
    import sys
    summary(Edit(sys.argv[1]))

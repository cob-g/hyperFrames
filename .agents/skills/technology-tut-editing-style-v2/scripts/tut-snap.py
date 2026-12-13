#!/usr/bin/env python3
"""Snap highlight rects to the real element edges (technology-tut-editing-style-v2).

  python3 tut-snap.py <project> [--check]

Reads <project>/work/rects.json. Every rect with a "snap" field is measured on its clean plate
(work/plates/clean_<plate>.png, plate pixels) and its "r" is replaced by the exact bounds; the rough box
you drew is kept as "approx" (and is what later runs search in). Modes:

  "box"   a bordered element (button, input, card, map): the outermost border lines inside approx
          (a line counts when it is "contrast" levels darker than the page, default 45; faint card
          and input borders need 6-12).
          The ring is drawn ON that border (hug), with the element's own corner "radius" (default 6).
  "fill"  a filled element (active tab pill, coloured button): the area that differs from the page.
          Hugged, radius default 8. Edges are sub-pixel (the anti-aliased rim counts by its coverage);
          for a fully round pill give "radius": 20. The builder insets every hugging ring 1 px
          ("inset" per rect) so the stroke covers the rim: no light sliver between ring and pill.
  "ink"   text or an icon + label: the bounding box of the ink, padded by "pad" (default 6) and
          rounded by "radius" (default 8). With "words": true the left/right edges snap to the nearest
          word gap, so a ring never cuts a letter in half.
  "like"  {"like": "tabT", "snap": "ink"}: measure the ink, then give it the same padding the "like"
          rect's hug has around its own ink (e.g. inactive tabs ring like the active tab pill).

Writes rects.json back (with "hug" / "radius" filled in) and work/plates/snap_<plate>.png showing the
final rings, which you must look at. --check only prints the measurements.
"""
import json, os, sys
from PIL import Image, ImageDraw

def lum(p): return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]

def bg_of(im, box):
    x0, y0, x1, y1 = box; px = []
    for x in range(x0, x1, 2): px += [im.getpixel((x, y0)), im.getpixel((x, y1 - 1))]
    for y in range(y0, y1, 2): px += [im.getpixel((x0, y)), im.getpixel((x1 - 1, y))]
    px.sort(key=lum); return px[len(px) // 2]

def diff(p, q): return max(abs(p[i] - q[i]) for i in range(3))

def snap_box(im, box, contrast=45):
    x0, y0, x1, y1 = box; bg = bg_of(im, box); w, h = x1 - x0, y1 - y0
    dark = lambda p: lum(bg) - lum(p) > contrast
    cols = [x for x in range(x0, x1) if sum(dark(im.getpixel((x, y))) for y in range(y0, y1)) >= 0.45 * h]
    rows = [y for y in range(y0, y1) if sum(dark(im.getpixel((x, y))) for x in range(x0, x1)) >= 0.45 * w]
    if not cols or not rows: return None
    return [cols[0], rows[0], cols[-1] + 1, rows[-1] + 1]

def snap_fill(im, box):
    x0, y0, x1, y1 = box; bg = bg_of(im, box)
    pts = [(x, y) for y in range(y0, y1) for x in range(x0, x1) if diff(im.getpixel((x, y)), bg) > 10]
    if not pts: return None
    xs = sorted(p[0] for p in pts); ys = sorted(p[1] for p in pts)
    k = max(1, len(xs) // 200)                 # ignore stray pixels
    L, T, R, B = xs[k], ys[k], xs[-k] + 1, ys[-k] + 1
    # Sub-pixel edges: a pill's anti-aliased rim pixel is only partly covered, and counting it whole put the
    # ring up to 2 px off the pill with a white sliver between (owner, scoreboard "7.7/10"). The fill colour
    # is the commonest interior colour; each rim pixel's coverage moves the edge by its fraction.
    from collections import Counter          # the fill is the commonest colour (text and rim are fewer)
    q = Counter(tuple(v // 6 * 6 for v in im.getpixel(p)) for p in pts)
    fill = q.most_common(1)[0][0]
    full = max(1, diff(fill, bg))
    cov = lambda p: min(1.0, diff(im.getpixel(p), bg) / full)
    def edge(lo, hi, line_lo, line_hi, along_x, first):
        # walk in from the outer side over the rim pixels (coverage < 0.95), summing what is uncovered;
        # take the line where the shape reaches furthest out
        best = None
        for t in range(line_lo, line_hi):
            e = lo if first else hi
            rng = range(lo, min(hi, lo + 4)) if first else range(hi - 1, max(lo, hi - 4) - 1, -1)
            for u in rng:
                c = cov((u, t) if along_x else (t, u))
                if c >= 0.95: break
                e += (1 - c) if first else -(1 - c)
            if best is None or (e < best if first else e > best): best = e
        return best
    L2 = edge(L, R, T, B, True, True); R2 = edge(L, R, T, B, True, False)
    T2 = edge(T, B, L, R, False, True); B2 = edge(T, B, L, R, False, False)
    return [round(L2, 1), round(T2, 1), round(R2, 1), round(B2, 1)]

def snap_ink(im, box, words=False):
    x0, y0, x1, y1 = box; bg = bg_of(im, box)
    ink = lambda p: diff(p, bg) > 40
    colink = [sum(ink(im.getpixel((x, y))) for y in range(y0, y1)) for x in range(x0, x1)]
    rowink = [sum(ink(im.getpixel((x, y))) for x in range(x0, x1)) for y in range(y0, y1)]
    cs = [i for i, c in enumerate(colink) if c]; rs = [i for i, c in enumerate(rowink) if c]
    if not cs or not rs: return None
    L, R = x0 + cs[0], x0 + cs[-1] + 1
    if words:
        # snap each side to the nearest gap of >= 4 empty columns (a word space), searching the full row
        W = im.width
        def empty(x): return x < 0 or x >= W or not any(ink(im.getpixel((x, y))) for y in range(y0, y1))
        def gap_at(x): return all(empty(x + k) for k in range(4))
        def nearest(x, direction):
            for d in range(0, 60):
                for xx in ((x - d, x + d) if direction == 0 else (x - d,) if direction < 0 else (x + d,)):
                    if gap_at(xx): return xx
            return x
        gl = nearest(box[0], 0); L = gl + 4
        while L < W and empty(L): L += 1
        gr = nearest(box[2] - 4, 0); R = gr
        while R > L and empty(R - 1): R -= 1
    return [L, y0 + rs[0], R, y0 + rs[-1] + 1]

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    P = os.path.abspath(sys.argv[1]); check = '--check' in sys.argv
    path = os.path.join(P, 'work', 'rects.json'); R = json.load(open(path))
    plates = {}
    def plate(n):
        if n not in plates:
            f = os.path.join(P, 'work', 'plates', f'clean_{n}.png')
            plates[n] = Image.open(f).convert('RGB')
        return plates[n]
    order = sorted(R, key=lambda k: 1 if R[k].get('like') else 0)   # "like" rects after their models
    for k in order:
        v = R[k]; mode = v.get('snap')
        if not mode: continue
        approx = v.get('approx', v['r']); im = plate(v['plate'])
        if mode == 'box': r = snap_box(im, approx, v.get('contrast', 45)); hug = True; rad = v.get('radius', 6); pad = 0
        elif mode == 'fill': r = snap_fill(im, approx); hug = True; rad = v.get('radius', 8); pad = 0
        else:
            r = snap_ink(im, approx, v.get('words', False)); hug = bool(v.get('like')); rad = v.get('radius', 8); pad = v.get('pad', 6)
        if r is None: print(f'{k}: nothing found in {approx} ({mode}); left as is'); continue
        if v.get('like'):
            # the model's letters, measured where the model is NOT filled (this rect's plate), so a pill
            # background does not count as ink
            m = R[v['like']]; mi = snap_ink(plate(v['plate']), m.get('approx', m['r']))
            mr = m['r']; px = [mi[0] - mr[0], mi[1] - mr[1], mr[2] - mi[2], mr[3] - mi[3]]
            r = [r[0] - px[0], mr[1], r[2] + px[2], mr[3]]          # same pad, same height as the model
            rad = m.get('radius', 8); pad = 0
        elif pad: r = [r[0] - pad, r[1] - pad, r[2] + pad, r[3] + pad]
        print(f'{k:10s} {mode:4s} {approx} -> {r}  radius {rad}{"  hug" if hug else ""}')
        if not check:
            v['approx'] = approx; v['r'] = r; v['hug'] = True; v['radius'] = rad
    if check: return
    json.dump(R, open(path, 'w'), indent=1)
    by = {}
    for k, v in R.items(): by.setdefault(v['plate'], []).append((k, v))
    for n, items in by.items():
        im = plate(n).copy(); d = ImageDraw.Draw(im)
        for k, v in items:
            d.rounded_rectangle(v['r'], radius=v.get('radius', 8), outline=(29, 109, 232), width=2)
            d.text((v['r'][0], v['r'][3] + 3), k, fill=(220, 0, 0))
        im.save(os.path.join(P, 'work', 'plates', f'snap_{n}.png'))
    print('wrote rects.json and work/plates/snap_<plate>.png; look at them')

if __name__ == '__main__':
    main()

"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
1. Cursor patches: from another plate (same place), from a scrolled frame (offset), or from the same row
   further right where the row is uniform (empty card / box).
2. The snapshot scrolls 273 px for one frame (100.45 s, work/plates/med_snaplow1.png) before Next: Location:
   stitch its lower rows under the snapshot; 200 px of page colour under the buttons let the camera lift
   them above the captions.
3. Pad every plate to the same height."""
from PIL import Image
SHIFT, PAD = 273, 200; H = 1080 + SHIFT + PAD
# (target, source, box in target px, source dx, source dy)
PATCH = [
 ('q1', 'q1', (532, 1003, 600, 1076), 468, 0, 'cursor below answer D (row is empty card further right)'),
 ('q2', 'q1', (207, 667, 262, 740), 0, 0, 'cursor on radio A', (474, 703)),
 ('q3', 'q1', (207, 765, 262, 837), 0, 0, 'cursor on radio B', (709, 801)),
 ('q4', 'q1', (207, 765, 262, 837), 0, 0, 'cursor on radio B', (651, 801)),
 ('q5', 'q1', (207, 765, 262, 837), 0, 0, 'cursor on radio B', (631, 801)),
 ('q5sel', 'q5low', (208, 971, 256, 1020), 0, -84, 'cursor on the selected radio D (from the scrolled frame)'),
 ('location', 'snaplow', (222, 1000, 345, 1072), 0, -186, 'cursor on "What\'s Next?": the same heading from the snapshot page (same x, 87 px lower in page terms)'),
 ('snapshot', 'snaplow', (1495, 1000, 1580, 1075), 0, -273, 'cursor right of the second Strategic Fit line (from the scrolled frame)'),
 ('snaplow', 'snaplow', (1495, 1005, 1585, 1072), -400, 0, 'cursor right of the buttons (empty page)'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    load = lambda n: Image.open(f'{d}/{pre}{n}.png').convert('RGB')
    ims = {n: load(n) for n in ('q1', 'q2', 'q3', 'q4', 'q5', 'q5sel', 'q5low', 'snapshot', 'location')}
    sl = Image.open('work/plates/med_snaplow1.png').convert('RGB')
    ims['snaplow'] = sl if scale == 1 else sl.resize((sl.width * 2, sl.height * 2), Image.LANCZOS)
    src = {k: v.copy() for k, v in ims.items()}
    for ent in PATCH:
        t, s, (x0, y0, x1, y1), dx, dy, why = ent[:6]
        b = tuple(v * scale for v in (x0 + dx, y0 + dy, x1 + dx, y1 + dy))
        piece = src[s].crop(b)
        if len(ent) > 6:
            # a hovered answer has a faint grey fill: keep only the radio's ring from the clean plate and
            # lay it on the target's own background, so no lighter square shows around it
            bgc = src[t].getpixel((ent[6][0] * scale, ent[6][1] * scale))
            base = Image.new('RGB', piece.size, bgc)
            mask = piece.convert('L').point(lambda v: 0 if v > 238 else min(255, (250 - v) * 4))
            base.paste(piece, (0, 0), mask); piece = base
        ims[t].paste(piece, (x0 * scale, y0 * scale))
    W = ims['q1'].width
    top, low = ims['snapshot'], ims['snaplow']
    tall = Image.new('RGB', (W, H * scale), low.getpixel((W // 2, low.height - 3)))
    tall.paste(top, (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, 1080 * scale)), (0, 1080 * scale))
    # the app's floating chat button is pinned to the window: keep only the copy in the scrolled frame's
    # rows? no: both copies are stitching artifacts at the wrong place, clear them
    for yy in (1030, 1080 + SHIFT - 50):
        tall.paste(tall.crop((1700 * scale, yy * scale, 1770 * scale, (yy + 50) * scale)), (1850 * scale, yy * scale))
    tall.save(f'{d}/{pre}snapshot.png')
    for n in ('q1', 'q2', 'q3', 'q4', 'q5', 'q5sel', 'location'):
        im = ims[n]; out = Image.new('RGB', (W, H * scale), im.getpixel((W // 2, im.height - 3))); out.paste(im, (0, 0)); out.save(f'{d}/{pre}{n}.png')
print('patched, stitched, padded to', H)

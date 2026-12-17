"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The Strategy page scrolls 523 px at ~36 s. Patch each frame's resting cursor, stitch one tall plate (the
scrolled frame's rows up to 1062: below that the recording cuts the "reassess" link in half), pad 140 px
of page colour, clear the floating chat button's stitched copies."""
from PIL import Image
SHIFT, CUT, PAD = 523, 1062, 140; H = 1080 + (CUT - (1080 - SHIFT)) + PAD
PATCH = [  # (target, source, box in target px, source dy, why)
 ('top', 'topa', (750, 370, 830, 440), 0, 'cursor on the divider under Strategy Analysis (early frames: cursor elsewhere)'),
 ('low', 'top', (745, 485, 835, 556), SHIFT, 'cursor on "now" in the Containment line'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    ims = {n: Image.open(f'{d}/{pre}{n}.png').convert('RGB') for n in ('top', 'topa', 'low')}
    src = {k: v.copy() for k, v in ims.items()}
    for t, s, (x0, y0, x1, y1), dy, why in PATCH:
        ims[t].paste(src[s].crop(tuple(v * scale for v in (x0, y0 + dy, x1, y1 + dy))), (x0 * scale, y0 * scale))
    W = ims['top'].width; top, low = ims['top'], ims['low']
    tall = Image.new('RGB', (W, H * scale), low.getpixel((300 * scale, 1058 * scale)))
    tall.paste(top, (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, CUT * scale)), (0, 1080 * scale))
    for yy in (1028,):   # floating chat button from the top frame (pinned to the window): artifact mid-page
        tall.paste(tall.crop((1735 * scale, yy * scale, 1805 * scale, (yy + 52) * scale)), (1850 * scale, yy * scale))
    tall.paste(Image.new('RGB', (80 * scale, 40 * scale), low.getpixel((300 * scale, 1058 * scale))), (1840 * scale, (1080 + CUT - (1080 - SHIFT) - 30) * scale))  # chat button's top sliver at the cut
    tall.save(f'{d}/{pre}page.png')
print('stitched', H)

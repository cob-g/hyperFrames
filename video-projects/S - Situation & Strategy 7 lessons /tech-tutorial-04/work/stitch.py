"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The page scrolls 151 px at ~37 s (to show Save My Base / Next: Strategy). Patch each frame's resting cursor
from the other, stitch one tall plate (+200 px of page colour so the buttons can sit above the captions),
and clear the floating chat button's stitched copies."""
from PIL import Image
SHIFT, PAD = 151, 200; H = 1080 + SHIFT + PAD
PATCH = [  # (target, source, box in target px, source dy, why)
 ('top', 'low', (922, 152, 1036, 196), -SHIFT, 'cursor on the hovered Location step label'),
 ('low', 'top', (745, 482, 835, 562), SHIFT, 'cursor right of Driving time preference'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    ims = {n: Image.open(f'{d}/{pre}{n}.png').convert('RGB') for n in ('top', 'low')}
    src = {k: v.copy() for k, v in ims.items()}
    for t, s, (x0, y0, x1, y1), dy, why in PATCH:
        ims[t].paste(src[s].crop(tuple(v * scale for v in (x0, y0 + dy, x1, y1 + dy))), (x0 * scale, y0 * scale))
    W = ims['top'].width; top, low = ims['top'], ims['low']
    tall = Image.new('RGB', (W, H * scale), low.getpixel((W // 2, low.height - 3)))
    tall.paste(top, (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, 1080 * scale)), (0, 1080 * scale))
    for yy in (1028, 1080 + SHIFT - 52):   # floating chat button, pinned to the window: both copies are artifacts
        tall.paste(tall.crop((1735 * scale, yy * scale, 1805 * scale, (yy + 52) * scale)), (1850 * scale, yy * scale))
        tall.paste(tall.crop((1735 * scale, yy * scale, 1805 * scale, (yy + 52) * scale)), (1780 * scale, yy * scale))
    tall.save(f'{d}/{pre}page.png')
print('stitched', H)

"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
Strategy page: top (0-20 s), scrolled 523 px (closed selector, 45-63 s), scrolled with the selector open
(24-42 s); Situation snapshot (64-80 s). Patch resting cursors, stitch two tall Strategy plates ("page" with
the selector closed, "open" with it open) and pad every plate to one height."""
from PIL import Image
SHIFT, CUT, PAD = 523, 1062, 140; H = 1080 + (CUT - (1080 - SHIFT)) + PAD
PATCH = [  # (target, source, box, source dx, source dy, why)
 ('top', 'top2', (745, 495, 835, 550), 0, 0, 'cursor on "time." (the later visit has the cursor elsewhere)'),
 ('low', 'low', (910, 922, 1002, 1002), 86, 0, 'cursor inside the strategy selector (white interior further right)'),
 ('open', 'open', (910, 922, 1002, 1002), 86, 0, 'cursor inside the strategy selector'),
 ('situation', 'top', (690, 138, 800, 206), 0, 0, 'hovered Situation step label + cursor (same stepper on the Strategy page)'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    ims = {n: Image.open(f'{d}/{pre}{n}.png').convert('RGB') for n in ('top', 'top2', 'low', 'open', 'situation')}
    src = {k: v.copy() for k, v in ims.items()}
    for t, s, (x0, y0, x1, y1), dx, dy, why in PATCH:
        ims[t].paste(src[s].crop(tuple(v * scale for v in (x0 + dx, y0 + dy, x1 + dx, y1 + dy))), (x0 * scale, y0 * scale))
    W = ims['top'].width; bg = ims['low'].getpixel((300 * scale, 1058 * scale))
    for name, low in (('page', ims['low']), ('open', ims['open'])):
        tall = Image.new('RGB', (W, H * scale), bg)
        tall.paste(ims['top'], (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, CUT * scale)), (0, 1080 * scale))
        tall.paste(tall.crop((1735 * scale, 1028 * scale, 1805 * scale, 1080 * scale)), (1850 * scale, 1028 * scale))   # chat button artifact
        tall.paste(Image.new('RGB', (80 * scale, 40 * scale), bg), (1840 * scale, (1080 + CUT - (1080 - SHIFT) - 30) * scale))
        tall.save(f'{d}/{pre}{name}.png')
    sit = ims['situation']; out = Image.new('RGB', (W, H * scale), sit.getpixel((W // 2, sit.height - 3))); out.paste(sit, (0, 0)); out.save(f'{d}/{pre}situation.png')
print('stitched', H)

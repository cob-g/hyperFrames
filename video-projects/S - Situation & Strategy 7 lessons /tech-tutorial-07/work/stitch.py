"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder): cursor patches.
The page scrolls about a full screen to the form, so the top and the form are separate plates (crossfade).
'copy' patches take blank pixels from the same row further right; 'row' patches rebuild each row from one
clean column (the select boxes are uniform across: border lines and white interior)."""
from PIL import Image
PATCH = [
 ('top', 'copy', (745, 345, 835, 455), 260, 'cursor right of the "Coaching Pact — East" title'),
 ('low', 'copy', (745, 480, 835, 560), 260, 'cursor right of the reset-word bullet'),
 ('accopen', 'row', (268, 678, 420, 748), 470, 'cursor inside the Accountability Style select'),
 ('tough', 'row', (310, 784, 420, 855), 470, 'cursor inside the Tough Talk Level select'),
 ('accopen', 'row', (384, 662, 430, 678), 470, 'cursor shadow right of the label'),
 ('tough', 'row', (352, 768, 430, 784), 470, 'cursor shadow right of the label'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    for t, kind, (x0, y0, x1, y1), arg, why in PATCH:
        im = Image.open(f'{d}/{pre}{t}.png').convert('RGB')
        if kind == 'copy':
            im.paste(im.crop(tuple(v * scale for v in (x0 + arg, y0, x1 + arg, y1))), (x0 * scale, y0 * scale))
        else:
            px = im.load()
            for y in range(y0 * scale, y1 * scale):
                c = px[arg * scale, y]
                for x in range(x0 * scale, x1 * scale): px[x, y] = c
        im.save(f'{d}/{pre}{t}.png')
# 120 px of page colour under every plate, so the form can be framed 120 px higher (consent clear of captions)
PADH = 120
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    for n in ('top', 'low', 'accopen', 'tough'):
        im = Image.open(f'{d}/{pre}{n}.png').convert('RGB')
        if im.height != 1080 * scale: continue
        out = Image.new('RGB', (im.width, (1080 + PADH) * scale), im.getpixel((im.width // 2, im.height - 3)))
        out.paste(im, (0, 0)); out.save(f'{d}/{pre}{n}.png')
print('patched, padded')

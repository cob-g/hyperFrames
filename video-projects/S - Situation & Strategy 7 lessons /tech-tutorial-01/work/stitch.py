"""Project step after tut-plates-v2.py: the recording scrolls the Situation page down 246 px at ~96 s.
Stitch the scrolled plate's bottom rows under the Situation plate (one tall plate the camera can scroll),
and pad every other plate to the same height (the padding is never on screen: those pages stay at base)."""
from PIL import Image
SHIFT = 246; H = 1080 + SHIFT
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    top = Image.open(f'{d}/{pre}situation.png').convert('RGB'); low = Image.open(f'{d}/{pre}sitlow.png').convert('RGB')
    W = top.width; tall = Image.new('RGB', (W, H * scale), top.getpixel((W // 2, top.height - 2)))
    tall.paste(top, (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, 1080 * scale)), (0, 1080 * scale))
    tall.save(f'{d}/{pre}situation.png')
    for n in ('personality', 'location', 'strategy', 'coach'):
        im = Image.open(f'{d}/{pre}{n}.png').convert('RGB')
        if im.height == H * scale: continue
        out = Image.new('RGB', (W, H * scale), im.getpixel((W // 2, im.height - 2))); out.paste(im, (0, 0)); out.save(f'{d}/{pre}{n}.png')
print('stitched', H)

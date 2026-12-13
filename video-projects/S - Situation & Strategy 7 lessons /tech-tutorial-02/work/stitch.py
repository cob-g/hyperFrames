"""Project step after tut-plates-v2.py (run both at once: python3 work/stitch.py).
1. Cursor patches the plate script cannot do (copied from another plate, some with a scroll offset).
2. The result page scrolls 271 px (~97 s): stitch its lower rows under the top plate, so the camera can
   scroll. 200 px of page colour go under the buttons: the scroll can then lift the buttons above the
   caption pill (that strip sits under the captions).
3. Pad every plate to the same height."""
from PIL import Image
SHIFT, PAD = 271, 200; H = 1080 + SHIFT + PAD
# (target, source, box in target px, source offset dy)
PATCH = [
 ('q1', 'q12', (470, 1005, 575, 1078), 0, 'cursor at the bottom'),
 ('q5', 'q1', (216, 598, 266, 648), 0, 'cursor on radio A'),
 ('q12', 'q1', (216, 598, 266, 648), 0, 'cursor on radio A'),
 ('q19', 'q1', (216, 598, 266, 648), 0, 'cursor on radio A'),
 ('q30', 'q1', (216, 598, 266, 648), 0, 'cursor on radio A'),
 ('q30sel', 'q30x', (216, 598, 266, 648), 0, 'cursor on the selected radio A (q30x: after the cursor left)'),
 ('strategy', 'result', (1165, 150, 1262, 196), 0, 'hovered Strategy label + cursor'),
 ('result', 'reslow', (1565, 995, 1655, 1078), -SHIFT, 'cursor (from the scrolled frame)'),
 ('reslow', 'result', (745, 505, 835, 595), SHIFT, 'cursor (from the top frame)'),
]
for scale, d, pre in ((1, 'work/plates', 'clean_'), (2, 'assets/plates', '')):
    load = lambda n: Image.open(f'{d}/{pre}{n}.png').convert('RGB')
    ims = {n: load(n) for n in ('q1', 'q5', 'q12', 'q19', 'q30', 'q30sel', 'q30x', 'result', 'reslow', 'situation', 'strategy')}
    src = {k: v.copy() for k, v in ims.items()}
    for t, s, (x0, y0, x1, y1), dy, why in PATCH:
        b = tuple(v * scale for v in (x0, y0 + dy, x1, y1 + dy))
        ims[t].paste(src[s].crop(b), (x0 * scale, y0 * scale))
    W = ims['q1'].width
    top, low = ims['result'], ims['reslow']
    tall = Image.new('RGB', (W, H * scale), low.getpixel((W // 2, low.height - 3)))
    tall.paste(top, (0, 0)); tall.paste(low.crop((0, (1080 - SHIFT) * scale, W, 1080 * scale)), (0, 1080 * scale))
    # the app's floating chat button is pinned to the window, so stitching shows it twice: take the
    # mid-page copy from the scrolled frame (no button there) and clear the one under the buttons
    tall.paste(low.crop((1850 * scale, (1030 - SHIFT) * scale, W, (1080 - SHIFT) * scale)), (1850 * scale, 1030 * scale))
    tall.paste(Image.new('RGB', ((1920 - 1850) * scale, 45 * scale), low.getpixel((W - 120 * scale, low.height - 60 * scale))), (1850 * scale, 1306 * scale))
    tall.save(f'{d}/{pre}result.png')
    # Situation: the cursor rests on its "Next: Location" button for the whole visit, so the frame sits
    # 120 px lower on page colour (from its row 8, below the stepper card's edge); at base the button
    # falls below the frame and the text stays clear of the presenter bubble
    sit = ims['situation']; DY = 120
    out = Image.new('RGB', (W, H * scale), sit.getpixel((W // 2, 40 * scale)))
    out.paste(sit.crop((0, 8 * scale, W, sit.height)), (0, (DY + 8) * scale)); out.save(f'{d}/{pre}situation.png')
    for n in ('q1', 'q5', 'q12', 'q19', 'q30', 'q30sel', 'strategy'):
        im = ims[n]; out = Image.new('RGB', (W, H * scale), im.getpixel((W // 2, im.height - 3))); out.paste(im, (0, 0)); out.save(f'{d}/{pre}{n}.png')
print('patched, stitched, padded to', H)

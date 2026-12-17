"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from
8 to ~88 s, so:
- top (0.5-7.8 s) and mys (93-106 s, My Suburbs) are bar-free; account name filled.
- typed: the mys plate with the "4556" field and its suggestion list (53-60 s) lifted from under the bar
  (frame y - 65 = page y), full width, page rows 635-1015.
- cards (20-30.5 s): bar rows rebuilt from the card row just below (white card body with its side borders);
  the cursor right of the cards filled white.
- 200 px of page colour below every plate. 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
L = lambda n: Image.open(D % n).convert('RGB')
top, mys, tr, cr = L('top'), L('mys'), L('typedraw'), L('cardsraw')
for im in (top, mys, tr, cr):
    if im.height != 1080: raise SystemExit('run tut-plates-v2.py first (plates already padded)')
SH = 65
typed = mys.copy(); typed.paste(tr.crop((0, 635 + SH, 1800, 1080)), (0, 635))   # x < 1800: not the floating chat button
row = cr.crop((0, 72, 1920, 73))
for y in range(0, 72): cr.paste(row, (0, y))
cr.paste(Image.new('RGB', (100, 90), (255, 255, 255)), (1745, 975))
# the Buderim header (name + pills) sat under the bar: the top plate shows the same card header at the page
# bottom (card border at 1025 there, at 9 here, from IQR's 89 px offset as on the scoreboard lesson)
cr.paste(top.crop((150, 1016, 1780, 1080)), (150, 0))
for n, im in (('top', top), ('cards', cr), ('mys', mys), ('typed', typed)):
    out = Image.new('RGB', (1920, 1280), im.getpixel((960, 1077)))
    out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, 2560), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

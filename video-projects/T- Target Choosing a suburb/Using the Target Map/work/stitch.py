"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from
2.5 to 96 s, so:
- top (97-104.5 s, no bar): the fixed cursor haze on "50" of the status line comes from the scoreboard
  lesson's clean plate; the map's "-" button (hover grey) from the zoomed plate's plain one.
- zoom: the top plate with the map box replaced by the zoomed-in map (44.5-64.5 s), lifted from under the bar
  (frame y - 65 = page y); its "+" button (cursor on it) from the top plate's plain one.
- cards (16.5-29 s): the bar rows rebuilt from the page row just below; the fixed cursor haze in the Gross
  Yield cell covered from the DOM cell's empty area; the real cursor right of the cards filled white.
- 200 px of page colour below every plate. 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
L = lambda n: Image.open(D % n).convert('RGB')
top, zr, cr = L('top'), L('zoomraw'), L('cardsraw')
for im in (top, zr, cr):
    if im.height != 1080: raise SystemExit('run tut-plates-v2.py first (plates already padded)')
SH = 65
sb = Image.open('../Reading the suburb scoreboard/work/plates/clean_top.png').convert('RGB')
top.paste(sb.crop((690, 414, 780, 512)), (690, 414))
top.paste(zr.crop((1706, 571 + SH, 1754, 604 + SH)), (1706, 571))          # plain "-" button
zoom = top.copy()
zoom.paste(zr.crop((150, 520 + SH, 1770, 1015)), (150, 520))                # zoomed map (frame -> page)
zoom.paste(top.crop((1706, 535, 1754, 571)), (1706, 535))                   # plain "+" button
row = cr.crop((0, 75, 1920, 76))
for y in range(0, 75): cr.paste(row, (0, y))
cr.paste(cr.crop((290, 425, 380, 500)), (690, 425))
cr.paste(Image.new("RGB", (72, 120), (255, 255, 255)), (1790, 950))
for n, im in (('top', top), ('zoom', zoom), ('cards', cr)):
    out = Image.new('RGB', (1920, 1280), im.getpixel((960, 1077)))
    out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, 2560), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

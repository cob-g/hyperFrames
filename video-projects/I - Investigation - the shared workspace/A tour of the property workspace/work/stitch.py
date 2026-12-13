"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (0.2-2.0 s): the only bar-free stretch; account name filled, chat button removed.
- sel (35.3-43 s, the property selector open, under the "ChatGPT started debugging this browser" bar): the page
  shifted up 65 px (measured by row matching), rows above the bar shadow and below the frame from top; the
  cursor resting in the selector field (it never moved) covered with the same empty field area from top."""
from PIL import Image, ImageFilter, ImageChops
D = 'work/plates/clean_%s.png'
top = Image.open(D % 'top').convert('RGB'); raw = Image.open(D % 'selraw').convert('RGB')
def rowdiff(s):
    a = top.crop((160, 200, 1760, 470)); b = raw.crop((160, 200 + s, 1760, 470 + s))
    return sum(ImageChops.difference(a, b).convert('L').getdata())
S = min(range(55, 76), key=rowdiff); print('shift', S, rowdiff(S))
sel = top.copy(); sel.paste(raw.crop((0, S + 8, 1920, 1080)), (0, 8))
sel.paste(top.crop((900, 500, 1020, 575)), (900, 500))
sel.paste(sel.crop((1080, 575, 1200, 605)), (900, 575))           # its faint halo below the field (same row, 180 px right)       # the resting cursor (field interior)
for im in (top, sel):
    im.paste(Image.new('RGB', (172, 66), im.getpixel((1525, 46))), (1540, 14))   # account name
    im.paste(Image.new("RGB", (80, 100), (255, 255, 255)), (1840, 980))           # chat button
for n, im in (('top', top), ('sel', sel)):
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

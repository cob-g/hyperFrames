"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (0.5-11.5 s) and open (92.8-96 s, the New stage open): both bar-free, no cursor.
- each: account name filled with the nav colour, chat button removed."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
for n in ('top', 'open'):
    im = Image.open(D % (n + '0')).convert('RGB')
    im.paste(Image.new('RGB', (172, 66), im.getpixel((1525, 46))), (1540, 14))   # account name
    im.paste(Image.new('RGB', (80, 100), (255, 255, 255)), (1840, 980))           # chat button
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

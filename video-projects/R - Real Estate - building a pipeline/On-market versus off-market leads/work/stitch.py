"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- on (0.5-5.7 s) and off (77.5-99 s): bar-free; account name filled by tut-plates-v2.
- open: the off plate with the off-market focus dropdown open, lifted from 33-76 s (under the "ChatGPT
  started debugging this browser" bar: page y = frame y - 65), field and list only."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
off = Image.open(D % 'off').convert('RGB'); raw = Image.open(D % 'openraw').convert('RGB')
op = off.copy(); op.paste(raw.crop((400, 560 + 65, 740, 940 + 65)), (400, 560))
for n, im in (('on', Image.open(D % 'on').convert('RGB')), ('off', off), ('open', op)):
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

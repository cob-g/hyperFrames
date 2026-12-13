"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (1-23 s): the cursor sits on the Execute tab; that tab comes from Tutorial 08's clean nav.
- b (75-113.5 s, the whole Buderim card): the cursor sits between Resale Losses and Market Absorption; that
  block comes from plate a (25-73 s), where the same card is 344 px higher and the cursor is elsewhere.
- 200 px of page colour below every plate. 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
T08 = '../../S - Situation & Strategy 7 lessons /tech-tutorial-08/work/plates/clean_snapshot.png'
P = {n: Image.open(D % n).convert('RGB') for n in ('top', 'b')}
for im in P.values():
    if im.height != 1080: raise SystemExit('run tut-plates-v2.py first (plates already padded)')
P['top'].paste(Image.open(T08).convert('RGB').crop((1396, 0, 1532, 96)), (1396, 0))
a = Image.open(D % 'a').convert('RGB'); OFF = 344
P['b'].paste(a.crop((690, 420 - OFF, 790, 505 - OFF)), (690, 420))
for n, im in P.items():
    out = Image.new('RGB', (1920, 1280), im.getpixel((960, 1077)))
    out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, 2560), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (0.5-6.8 s, before the browser's debugging bar appeared): the cursor sits on "50" in the
  "Showing 29 of 50 suburbs" line; that block comes from the scoreboard lesson's clean top plate (same page,
  same position).
- cards (146-166 s, bar gone): the cursor between Gross Yield and the Land size row is covered with the same
  rows 330 px to the right (empty cell / row space).
- 200 px of page colour below every plate. 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
SB = '../Reading the suburb scoreboard/work/plates/clean_top.png'
P = {n: Image.open(D % n).convert('RGB') for n in ('top', 'cards')}
for im in P.values():
    if im.height != 1080: raise SystemExit('run tut-plates-v2.py first (plates already padded)')
sb = Image.open(SB).convert('RGB')
P["top"].paste(sb.crop((690, 414, 780, 512)), (690, 414))
c = P['cards']; c.paste(c.crop((1012, 420, 1102, 500)), (682, 420))
for n, im in P.items():
    out = Image.new('RGB', (1920, 1280), im.getpixel((960, 1077)))
    out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, 2560), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

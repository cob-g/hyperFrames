"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (0.5-7.6 s, before the browser's "ChatGPT started debugging this browser" bar appeared): the cursor
  sits on the Execute tab; that tab is taken from Tutorial 08's snapshot plate (same app, same nav position).
- c1 / c2 (the suburb cards, two scroll positions): the debugging bar (rows 0-62) is rebuilt from a clean
  row just below it (page colour above Buderim; the Kiels card's sides on c2); the cursor is filled with the
  card colour (c1) or covered from the same row further left (c2).
- every plate gets 200 px of page colour below. 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
T08 = '../../S - Situation & Strategy 7 lessons /tech-tutorial-08/work/plates/clean_snapshot.png'
P = {n: Image.open(D % n).convert('RGB') for n in ('top', 'c1', 'c2')}
for im in P.values():
    if im.height != 1080: raise SystemExit('run tut-plates-v2.py first (plates already padded)')
nav = Image.open(T08).convert('RGB')
P['top'].paste(nav.crop((1396, 0, 1532, 96)), (1396, 0))
for n, src, top in (('c1', 83, 83), ('c2', 72, 72)):
    im = P[n]; row = im.crop((0, src, 1920, src + 1))
    for y in range(0, top): im.paste(row, (0, y))
# the agent's second cursor (grey arrow at 1465, 48 in the bar) leaves a halo down to row ~84 on c2's On Market cell
P['c2'].paste(P['c2'].crop((1235, 0, 1315, 86)), (1435, 0))
c1 = P['c1']; c1.paste(Image.new('RGB', (110, 105), c1.getpixel((1500, 990))), (1560, 935))
c2 = P['c2']; c2.paste(c2.crop((1290, 930, 1379, 1040)), (1590, 930))
# the glow's last trace behind "+0.71": light pixels back to the row's white (text pixels untouched)
px = c2.load()
for y in range(935, 1036):
    for x in range(1679, 1724):
        p = px[x, y]
        if min(p) > 200 and max(p) - min(p) > 2: px[x, y] = (255, 255, 255)
PADH = 200
for n, im in P.items():
    out = Image.new('RGB', (1920, 1080 + PADH), im.getpixel((960, 1077)) if n == 'top' else (255, 255, 255))
    out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, out.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

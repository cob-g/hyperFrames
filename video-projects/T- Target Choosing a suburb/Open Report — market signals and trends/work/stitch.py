"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from 8
to 111 s.
- report: one tall page stitched from 5 scroll positions: w0 (0.5-7.8 s, no bar, page y = frame y) and
  w1-w4 (bar: page y = frame y - 65 + scroll; scrolls 0, 486, 1026, 1404 by row matching). Each page row comes
  from the position where it sits highest on screen. Right-margin cursor and the floating chat button removed.
- top (111.5-118 s, bar gone, page scrolled back up to Download PDF): the browser left a focus ring on the
  Situation tab and dropped Target's active pill; the nav row is taken from the "At a Glance" lesson's clean
  plate of the same page (offset measured: +2 px x, +1 px y). Account name filled.
Both padded to the same height; 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
WIN = {'w0': (0, 0), 'w1': (65, 0), 'w2': (65, 486), 'w3': (65, 1026), 'w4': (65, 1404)}   # (bar, scroll)
P = {n: Image.open(D % n).convert('RGB') for n in WIN}
H = 1404 + 1080 - 65
rep = Image.new('RGB', (1920, H), (255, 255, 255))
for p in range(H):
    best = None
    for n, (bar, s) in WIN.items():
        y = p - s + bar
        lo = bar + 8 if bar else 0
        if lo <= y < 1060 and (best is None or y < best[1]): best = (n, y)
    if best is None: best = ('w4', min(1079, p - 1404 + 65))
    rep.paste(P[best[0]].crop((0, best[1], 1920, best[1] + 1)), (0, p))
WHITE = (255, 255, 255)
rep.paste(Image.new('RGB', (130, H), WHITE), (1660, 0))
rep.paste(Image.new('RGB', (70, H), WHITE), (1850, 0))
top = Image.open(D % 'w6').convert('RGB')
ag = Image.open('../Open Report — At a Glance/work/plates/clean_report.png').convert('RGB')
top.paste(ag.crop((2, 1, 1920, 97)), (0, 0))
top.paste(Image.new('RGB', (70, 60), WHITE), (1850, 1020))
HP = H + 420
for n, im in (('report', rep), ('top', top)):
    out = Image.new('RGB', (1920, HP), WHITE); out.paste(im, (0, 0)); out.save(D % n)
    out.resize((3840, HP * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('report', H, 'padded to', HP)

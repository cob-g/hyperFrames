"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from
13 s to the end. One tall report page is stitched from the 5 recorded scroll positions: w0 (0.5-12.8 s, no
bar, page y = frame y) and w1-w4 (bar: page y = frame y - 65 + scroll; scrolls 0, 432, 810, 1026, measured
by row matching). Each page row comes from the position where it sits highest on screen. The cursor (right
margin, and w1's in the Livability note) and the floating chat button are removed; the account name is
outside these views. Padded below so the camera can frame the last section above the captions."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
WIN = {'w0': (0, 0), 'w1': (65, 0), 'w2': (65, 432), 'w3': (65, 810), 'w4': (65, 1026)}   # (bar, scroll)
P = {n: Image.open(D % n).convert('RGB') for n in WIN}
H = 1026 + 1080 - 65
rep = Image.new('RGB', (1920, H), (255, 255, 255))
for p in range(H):
    best = None
    for n, (bar, s) in WIN.items():
        y = p - s + bar
        lo = bar + 8 if bar else 0
        if lo <= y < 1060 and not (n == 'w1' and 620 <= y <= 690) and (best is None or y < best[1]): best = (n, y)
    if best is None: best = ('w4', min(1079, p - 1026 + 65))
    rep.paste(P[best[0]].crop((0, best[1], 1920, best[1] + 1)), (0, p))
WHITE = (255, 255, 255)
rep.paste(Image.new('RGB', (130, H), WHITE), (1660, 0))      # cursor in the right margin
rep.paste(Image.new('RGB', (70, H), WHITE), (1850, 0))       # floating chat button
HP = H + 420
out = Image.new('RGB', (1920, HP), WHITE); out.paste(rep, (0, 0)); out.save(D % 'report')
out.resize((3840, HP * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/report.png')
print('report', H, 'padded to', HP)

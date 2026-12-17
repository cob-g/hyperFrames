"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from 6
to 101 s. One tall Real Estate page is stitched from 6 scroll positions: w0 (0.5-5.8 s, no bar) and w5
(101.5-124 s, no bar) plus w1-w4 (bar: page y = frame y - 65 + scroll); scrolls 0, 0, 594, 1350, 2268, 2268
(row matching). Each page row comes from the position where it sits highest on screen. Cursors (right
margin) and the floating chat button removed; account name filled."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
WIN = {'w0': (0, 0), 'w1': (65, 0), 'w2': (65, 594), 'w3': (65, 1350), 'w4': (65, 2268), 'w5': (0, 2268)}
P = {n: Image.open(D % n).convert('RGB') for n in WIN}
H = 2268 + 1080
rep = Image.new('RGB', (1920, H), (255, 255, 255))
for p in range(H):
    best = None
    for n, (bar, s) in WIN.items():
        y = p - s + bar
        lo = bar + 8 if bar else 0
        hi = 1080 if n == 'w5' else 1060
        if lo <= y < hi and (best is None or y < best[1]): best = (n, y)
    rep.paste(P[best[0]].crop((0, best[1], 1920, best[1] + 1)), (0, p))
WHITE = (255, 255, 255)
rep.paste(Image.new('RGB', (172, 66), rep.getpixel((1525, 46))), (1540, 14))
EXTRA = [(1765, 2120, 1840, 2200), (1845, 3290, 1920, 3348)]   # cursor right of card 1; floating chat button
for b in EXTRA: rep.paste(Image.new('RGB', (b[2] - b[0], b[3] - b[1]), WHITE), b[:2])
px = rep.load()                                   # the cursor glow's tint beside the container border: tinted -> white
for y in range(2110, 2210):
    for x in range(1740, 1770):
        r, g, b = px[x, y]
        if b - r > 3 and min(r, g, b) > 200: px[x, y] = WHITE
HP = H + 300
out = Image.new('RGB', (1920, HP), WHITE); out.paste(rep, (0, 0)); out.save(D % 'page')
out.resize((3840, HP * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/page.png')
print('page', H, 'padded to', HP)

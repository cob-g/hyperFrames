"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px, pushes the page down) is on screen from
~11 s to the end, i.e. over the whole report. It only pushes the page, so:
- report: one tall page stitched from the 8 recorded scroll positions (frame y - 65 + scroll = page y),
  scrolls measured by matching rows: w1 0, w2 594, w3 1134, w7 1566, w4 1620, w5 2214, w6 3186, w8 3398.
  Each page row comes from the position where it sits highest on screen (away from the bottom edge). The
  cursor (fixed at screen x ~1720, right margin) and the floating chat button are filled with page white;
  the account name in the nav filled. The camera moves down this page as the recording scrolled.
- gen ("Generating interpretation...", 15.3-16.7 s): bar removed the same way (scroll 0).
- cards (0.5-10.5 s): no bar; account name filled by tut-plates-v2.
- every plate is padded to the report's height with page colour; 2x plates rebuilt from the patched 1x."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
SH = 65
SC = {'w1': 0, 'w2': 594, 'w3': 1134, 'w7': 1566, 'w4': 1620, 'w5': 2214, 'w6': 3186, 'w8': 3398}
W = {n: Image.open(D % n).convert('RGB') for n in SC}
H = SC['w8'] + 1080 - SH
rep = Image.new('RGB', (1920, H), (255, 255, 255))
for p in range(H):
    best = None
    for n, s in SC.items():
        y = p - s + SH
        if SH + 8 <= y < 1060 and (best is None or y < best[1]): best = (n, y)   # +8: skip the bar's shadow edge
    if best is None:
        n, s = 'w8', SC['w8']; best = (n, min(1079, p - s + SH))
    rep.paste(W[best[0]].crop((0, best[1], 1920, best[1] + 1)), (0, p))
WHITE = (255, 255, 255)
rep.paste(Image.new('RGB', (130, H - 120), WHITE), (1660, 120))        # cursor in the right margin
rep.paste(Image.new('RGB', (48, 52), WHITE), (424, 528))                # cursor left of "Key Metrics" (w1)
px = rep.load()                                                          # and its glow: light pixels to white
for y in range(495, 610):
    for x in range(395, 474):
        if min(px[x, y]) > 190: px[x, y] = WHITE
rep.paste(Image.new('RGB', (70, H - 120), WHITE), (1850, 120))         # floating chat button
rep.paste(Image.new('RGB', (172, 66), rep.getpixel((1525, 46))), (1540, 14))   # account name
gen_raw = Image.open(D % 'gen').convert('RGB')
gen = Image.new('RGB', (1920, 1080), WHITE); gen.paste(gen_raw.crop((0, SH, 1920, 1080)), (0, 0))
gen.paste(Image.new('RGB', (172, 66), gen.getpixel((1525, 46))), (1540, 14))
gen.paste(Image.new('RGB', (80, 80), WHITE), (418, 515))                # cursor
cards = Image.open(D % 'cards').convert('RGB')

def close_disclaimer(out):
    """The page ends 2 rows into the disclaimer's second line (the bar pushed the last 65 px off screen): the
    letter tails lost rows 4413-4414 and the box had no bottom. Each tail is restored from the SAME letter in
    line 1 (same font, line pitch 21 px): line-2 tails found at row 4412 (comma, g, y, p) are paired by the
    text with line-1 tails at row 4391 (comma 1347, g 654, y 1140, p 555); only their rows 4413-4414 are copied.
    The box is closed with its own text-free row and its own top edge mirrored."""
    px = out.load()
    X0, X1 = 472, 1445
    for y in range(4413, 4438): out.paste(out.crop((X0, 4370, X1, 4371)), (X0, y))      # box body
    for k in range(6): out.paste(out.crop((X0 - 2, 4356 + k, X1 + 2, 4357 + k)), (X0 - 2, 4437 - k))  # soft bottom edge
    TPL = {',': 1347, 'g': 654, 'y': 1140, 'p': 555}
    TAILS = [(565, ','), (607, 'g'), (709, 'y'), (810, 'p'), (920, 'g'), (1049, 'g'), (1056, 'p'), (1077, 'p'), (1105, 'y')]
    for c, ch in TAILS:
        t = TPL[ch]
        for dx in range(-4, 6):
            for yy in (4413, 4414):
                p = px[t + dx, yy - 21]
                if sum(p) / 3 < 246: px[c + dx, yy] = p

HP = H + 420                                                             # room to frame the last actions + disclaimer above the captions
for n, im in (('report', rep), ('gen', gen), ('cards', cards)):
    out = Image.new('RGB', (1920, HP), WHITE if n != 'cards' else im.getpixel((960, 1077)))
    out.paste(im, (0, 0))
    if n == 'report': close_disclaimer(out)
    out.save(D % n)
    out.resize((3840, HP * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('report', H, 'plates padded to', HP)

"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The browser's "ChatGPT started debugging this browser" bar (65 px) is on screen from 5 to 96 s. The card is
shown as one tall page (scroll 0 and 486, by row matching) in two versions, because the recording clicks the
photo carousel from 1/35 to 2/35:
- p1 (photo 1): page rows < 900 from w0 (0.5-4.6 s, no bar), the rest from w2 (21-25.5 s, bar: page y =
  frame y - 65 + 486).
- p2 (photo 2): page rows < 486 from w0, the rest from w6 (97-110.7 s, no bar, scroll 486).
Right-margin cursor and floating chat button removed (the view starts below the nav: no account name)."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
WHITE = (255, 255, 255)
L = lambda n: Image.open(D % n).convert('RGB')
w0, w2, w6 = L('w0'), L('w2'), L('w6')
H = 486 + 1080
def build(split, low, low_bar):
    out = Image.new('RGB', (1920, H), WHITE)
    for p in range(H):
        if p < split: src, y = w0, p
        elif p - 486 + low_bar < 1060: src, y = low, p - 486 + low_bar
        else: src, y = w6, p - 486                    # below the bar frame's reach: same rows, no bar
        y = min(max(y, 0), 1079)
        out.paste(src.crop((0, y, 1920, y + 1)), (0, p))
    out.paste(Image.new('RGB', (158, H), WHITE), (1762, 0))     # cursor + floating chat button (page starts below the nav)
    return out
HP = H + 300
for n, im in (('p1', build(900, w2, 65)), ('p2', build(486, w6, 0))):
    o = Image.new('RGB', (1920, HP), WHITE); o.paste(im, (0, 0)); o.save(D % n)
    o.resize((3840, HP * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('p1, p2', H, HP)

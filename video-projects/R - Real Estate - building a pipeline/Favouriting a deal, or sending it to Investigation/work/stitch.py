"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- card (0.3-6.9 s) and inv (88-138 s): bar-free (account name filled on inv by tut-plates-v2).
- mp (My Properties, 41-56.3 s, under the "ChatGPT started debugging this browser" bar): the cursor on
  "...all states supported" is replaced by the same line from the Investigation page (same font; +2 levels for
  its #FDFDFD panel), then the page is shifted up 65 px; account name filled; chat button removed."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
inv = Image.open(D % 'inv').convert('RGB'); raw = Image.open(D % 'mpraw').convert('RGB')
line = inv.crop((179, 358, 540, 388)).point(lambda v: min(255, v + 2))
raw.paste(Image.new('RGB', (380, 34), (255, 255, 255)), (165, 502)); raw.paste(line, (169, 504))
mp = Image.new('RGB', (1920, 1080), (255, 255, 255)); mp.paste(raw.crop((0, 65, 1920, 1080)), (0, 0))
mp.paste(Image.new('RGB', (172, 66), mp.getpixel((1525, 46))), (1540, 14))
px = mp.load()                                    # the cursor glow above / below the line: tinted -> white
for y in range(405, 495):
    for x in range(400, 580):
        r, g, b = px[x, y]
        if b - r > 2 and min(r, g, b) > 190: px[x, y] = (255, 255, 255)
mp.paste(Image.new('RGB', (80, 120), (255, 255, 255)), (1840, 950))
for n, im in (('card', Image.open(D % 'card').convert('RGB')), ('mp', mp), ('inv', inv)):
    if n == 'card': im.paste(Image.new('RGB', (80, 120), (255, 255, 255)), (1840, 1000))
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

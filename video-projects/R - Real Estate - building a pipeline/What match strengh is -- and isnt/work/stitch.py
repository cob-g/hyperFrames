"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The listing cards scroll in steps too large to overlap, so each scroll position is its own plate (the edit
cuts between them where the recording scrolled): A = w0 (0.5-5.6 s, no bar), B = w2 and C = w3 (under the
"ChatGPT started debugging this browser" bar: shifted up 65 px, the last 65 rows page white), D = w5
(96.5-107 s, no bar). The cursor in the right margin and the floating chat button are filled white."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
WHITE = (255, 255, 255)
MAP = {'A': 'w0', 'B': 'w2', 'C': 'w3', 'D': 'w5'}
for name, src in MAP.items():
    im = Image.open(D % src).convert('RGB')
    if src in ('w2', 'w3'):                       # drop the bar: shift the page up 65 px (all content kept)
        sh = Image.new('RGB', (1920, 1080), WHITE); sh.paste(im.crop((0, 65, 1920, 1080)), (0, 0)); im = sh
    im.paste(Image.new('RGB', (90, 1080), WHITE), (1762, 0)); im.paste(Image.new('RGB', (68, 100), WHITE), (1852, 980))
    im.save(D % name)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % name)
print('plates A-D')

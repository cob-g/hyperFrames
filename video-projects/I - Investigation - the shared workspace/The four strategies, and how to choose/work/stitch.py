"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- top (0.5-7.2 s, Renovation tab): the only bar-free stretch.
- nb / sub / hyb (New Build 31-43.3 s, Subdivision 44.5-54.7 s, Hybrid 56-99 s): under the "ChatGPT started
  debugging this browser" bar, shifted up (row-matched). The cursor rests on each active tab label the whole
  time: the label (and the cursor's glow) comes from a frame where the cursor had already moved on
  (43.5 s, 54.9 s, 101.6 s; work/plates/clean_*fix.png).
- rows under the shifted frame: from top (Hybrid's taller panel: top's lower rows moved down 40 px).
- every state: account name filled, chat button removed."""
from PIL import Image, ImageFilter, ImageChops
D = 'work/plates/clean_%s.png'
L = lambda n: Image.open(D % n).convert('RGB')
top = L('top0')
def shifted(raw, extra=0):
    def rd(s):
        a = top.crop((160, 200, 1760, 470)); b = raw.crop((160, 200 + s, 1760, 470 + s))
        return sum(ImageChops.difference(a, b).convert('L').getdata())
    S = min(range(55, 76), key=rd); print('shift', S)
    out = top.copy()
    if extra: out.paste(top.crop((0, 1015 - extra, 1920, 1080 - extra)), (0, 1015))
    out.paste(raw.crop((0, S + 8, 1920, 1080)), (0, 8)); return out
fixes = {'nb': ('nbraw', 'nbfix', 278, 528), 'sub': ('subraw', 'subfix', 512, 650), 'hyb': ('hybraw', 'hybfix', 645, 742)}
states = {'top': top}
for n, (raw, fx, x0, x1) in fixes.items():
    r = L(raw); f = L(fx); r.paste(f.crop((x0, 738, x1, 814)), (x0, 738))
    states[n] = shifted(r, 40 if n == 'hyb' else 0)
for n, im in states.items():
    im.paste(Image.new('RGB', (172, 66), im.getpixel((1525, 46))), (1540, 14))   # account name
    im.paste(Image.new('RGB', (80, 100), (255, 255, 255)), (1840, 980))           # chat button
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder). One tall page, 1920 x 2016:
rows 0-1080 from the state plate, rows 1080-2016 from det (the property details, 132-134 s: bar gone, drag
ghost gone), offset 936 measured by row matching.
- top (0.2-2.4 s): bar-free.
- sugg (22-42.5 s, the address suggestions) and sel (50-59.5 s, the selector open): under the "ChatGPT started
  debugging this browser" bar, shifted up 65 px (row-matched); a resting cursor in each field replaced by the
  same field's empty interior (sugg: 85 px right; sel: from top), halo cleared.
- every state: account name filled, chat button removed."""
from PIL import Image, ImageFilter, ImageChops
D = 'work/plates/clean_%s.png'
L = lambda n: Image.open(D % n).convert('RGB')
top, det = L('top0'), L('det'); OFF, H = 936, 2016
def shifted(raw):
    def rd(s):
        a = top.crop((160, 200, 1760, 470)); b = raw.crop((160, 200 + s, 1760, 470 + s))
        return sum(ImageChops.difference(a, b).convert('L').getdata())
    S = min(range(55, 76), key=rd); print('shift', S)
    out = top.copy(); out.paste(raw.crop((0, S + 8, 1920, 1080)), (0, 8)); return out
sr = L('suggraw'); sr.paste(sr.crop((480, 463, 535, 504)), (395, 463))      # resting cursor in the address field
sugg = shifted(sr)
for y in range(392, 462):                                                    # its halo: clone the clean column at x 332
    c = sugg.crop((332, y, 333, y + 1)).resize((268, 1)); sugg.paste(c, (340, y))
sel = shifted(L('selraw'))
sel.paste(top.crop((900, 500, 1020, 575)), (900, 500))                       # resting cursor in the selector
sel.paste(sel.crop((1080, 575, 1200, 605)), (900, 575))                      # its halo below the field
for n, st in (('top', top), ('sugg', sugg), ('sel', sel)):
    pg = Image.new('RGB', (1920, H), (255, 255, 255))
    pg.paste(det, (0, OFF)); pg.paste(st.crop((0, 0, 1920, 1080 if n == 'top' else 1015)), (0, 0))
    pg.paste(Image.new('RGB', (172, 66), pg.getpixel((1525, 46))), (1540, 14))  # account name
    pg.paste(Image.new('RGB', (80, 100), (255, 255, 255)), (1840, 980))        # chat button (state plates)
    pg.paste(Image.new('RGB', (80, 40), (255, 255, 255)), (1840, H - 40))      # chat button (details)
    pg.save(D % n)
    pg.resize((3840, H * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

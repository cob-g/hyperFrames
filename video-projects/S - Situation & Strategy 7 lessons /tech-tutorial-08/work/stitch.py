"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
The cursor rests on the active nav tab on every page (and on the stepper's Situation step on the snapshot).
- nav: the region around the active tab is taken from the snapshot plate (all tabs clean there, S active);
  for T / I / D / E the active pill is rebuilt from the snapshot's clean S pill (caps + a plain column)
  and the tab's own inactive label is multiplied onto it.
- snapshot stepper: the "Situation" label is taken from the strategy plate (same position; no hover pill).
- execute: the cut-off floating chat button sliver at the bottom right is filled with page colour.
- every plate gets 200 px of page colour below, so the Execute form can be framed higher.
Then the 2x plates are rebuilt from the patched 1x (Lanczos + mild unsharp, as tut-plates-v2.py)."""
from PIL import Image, ImageFilter
D = 'work/plates/clean_%s.png'
snap = Image.open(D % 'snapshot').convert('RGB'); sp = snap.load()
TABS = {'target': (820, 909), 'invest': (1070, 1201), 'deal': (1220, 1395), 'execute': (1414, 1513)}
CAP = 9; LC, RC, MID = 695, 800 - CAP + 1, 704
def nav_from_snapshot(im, x0, x1):
    im.paste(snap.crop((x0, 0, x1, 96)), (x0, 0))
plates = {n: Image.open(D % n).convert('RGB') for n in ('strategy', 'snapshot', 'target', 'invest', 'deal', 'execute')}
nav_from_snapshot(plates['strategy'], 680, 816)
for n, (x0, x1) in TABS.items():
    im = plates[n]; nav_from_snapshot(im, x0 - 16, x1 + 17); px = im.load()
    w = x1 - x0 + 1
    for y in range(8, 84):
        bg = sp[x0 - 10, y]
        for i in range(w):
            sx = LC + i if i < CAP else (RC + i - (w - CAP) if i >= w - CAP else MID)
            pill = sp[sx, y]; lab = sp[x0 + i, y]
            px[x0 + i, y] = tuple(max(0, min(255, round(p * l / max(b, 1)))) for p, l, b in zip(pill, lab, bg))
# snapshot stepper: Situation label without cursor / hover pill
plates['snapshot'].paste(plates['strategy'].crop((690, 138, 799, 206)), (690, 138))
# execute: floating chat button sliver
ex = plates['execute']; c = ex.getpixel((1840, 1075))
ex.paste(Image.new('RGB', (70, 30), c), (1850, 1050))
PADH = 200
for n, im in plates.items():
    if im.height != 1080: raise SystemExit("run tut-plates-v2.py first (plates already padded)")
    out = Image.new('RGB', (1920, 1080 + PADH), im.getpixel((960, 1077)))
    out.paste(im, (0, 0)); out.save(D % n)
    big = out.resize((out.width * 2, out.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    big.save('assets/plates/%s.png' % n)
print('patched, padded, upscaled')

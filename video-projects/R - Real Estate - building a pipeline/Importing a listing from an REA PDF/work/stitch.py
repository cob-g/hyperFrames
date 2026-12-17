"""Project step after tut-plates-v2.py (python3 work/stitch.py from this folder).
- re (0.4-3.4 s) and inv (89-161.5 s): bar-free; account name filled by tut-plates-v2.
- modal: the import window (20-61.5 s) sits under the "ChatGPT started debugging this browser" bar. The page
  behind it is the clean re plate darkened the way the app's overlay does (out = 0.6 * in + 8, measured), and
  the window (frame 707-1226 x 442-756) is pasted 65 px higher. The cursor on the window's left edge is
  replaced by the window's right edge, mirrored (the window is symmetric)."""
from PIL import Image, ImageFilter, ImageOps
D = 'work/plates/clean_%s.png'
re = Image.open(D % 're').convert('RGB'); raw = Image.open(D % 'modalraw').convert('RGB')
modal = re.point(lambda v: int(0.6 * v + 8))
box = raw.crop((707, 442, 1227, 757))
right = ImageOps.mirror(box.crop((box.width - 56, 0, box.width, box.height)))
box.paste(right.crop((0, 170, 56, 240)), (0, 170))
modal.paste(box, (707, 442 - 65))
for n, im in (('re', re), ('modal', modal), ('inv', Image.open(D % 'inv').convert('RGB'))):
    im.save(D % n)
    im.resize((3840, 2160), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2)).save('assets/plates/%s.png' % n)
print('ok')

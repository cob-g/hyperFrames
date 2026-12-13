# The calm base camera (v2)

## Why

The base tells the viewer where they are; an outline ring tells them where to look. The owner watched
v2.0 (43 moves, 25 zooms, up to 2.6x) and found the constant zooming dizzying: "highlighting it with a
border is enough". So v2 is **highlight first, zoom rarely**: the camera stays on the whole app and the
ring does the pointing. A zoom is the exception, kept for text too small to read at base.

## Rules

1. **Base = the whole app.** v2.2: `"base": [140, 1780]` crops the app's empty side margins and sits
   1.17x, anchored at the top, so the app fills the 1920 x 1080 frame edge to edge (with the header on
   and no `base`, the plate covers the 1920 x 984 stage at 1.0). It is where the camera lives; page
   changes happen at base.
2. **Highlight, do not zoom**, for anything readable at base: tabs, buttons, cards, headings, form
   fields, a map. The ring lands on the word that names it.
3. **Zoom only for small body text** (a phrase inside a paragraph, a one-line hint under ~18 px at
   base), and only when the voice dwells on it (a sentence or more). About one zoom per minute; never
   two in a row.
4. **Gentle**: at most 1.6x, 1.2 s in and 1.1 s out on a sine ease, no pans between zooms, no blur.
5. **Hold, then return**: `stay: true` keeps the zoom through the sentence; return to base when the
   voice moves on ("The question here is...", "Some ... are still being developed").
6. **Keep picture events coming at base**: with few camera moves, the rings, step labels and notes
   carry the change (v2.2 has no step labels or notes on screen, so rings and captions carry it). If the dry run reports a hold over 5.5 s, add a ring on what the voice is naming
   (for example all six tabs on "once you understand the sequence"), not a zoom.
7. Never zoom into the caption zone; the dry run warns when a ring sits behind the caption pill. At
   the cropped base the bottom ~62 plate px fall under the captions: if a named element sits there, a
   same-scale slide (`cam` box + `"s": <base scale>` + `stay`) lifts it clear without zooming.
8. **Rings hug the element** (v2.2): snap every rect with `tut-snap.py` so the ring sits on the
   button's own border and corner radius, not a padded box around it.

## Plan mechanics

- `{"t": 32.9, "cam": [150,120,1250,260], "stay": true}`: a zoom (rect name or inline box).
- `{"t": 37.75, "cam": "BASE"}`: the return (put the spoken reason in `"_"`).
- `camera: { "zoomDur": 1.2, "returnDur": 1.1, "ease": "sine.inOut", "returnEase": "sine.inOut",
  "hold": 2.4, "minBase": 0.9 }` (these are the defaults). A zoom without `stay` and without a following
  `BASE` returns automatically after `hold`.
- `maxZoom` defaults to 1.6.
- The dry run prints the zooms per minute; aim for about 1.

The STRIDE v2.2 lesson (110 s) has 1 zoom (the Target description), one same-scale slide at 23.4 s and
snapped rings throughout; v2.1 had 2 zooms (plan in `archive/v2.1/`).
v2.0's busier camera is archived in `video-projects/Technology-tutorial-v2/archive/v2.0/tut-plan.json`
(its plan sets the old fast values explicitly).

## Logo

The logo sits on white (cold open, recap, and the top bar when on), so use the version made for a light background.
AI-made or background-removed PNGs often carry a faint speckled fringe (alpha 1-47) that shows as blue
dust on white. Clean it once:

```python
from PIL import Image
im = Image.open(src).convert('RGBA')
a = im.getchannel('A').point(lambda v: 0 if v < 48 else v); im.putalpha(a)
im = im.crop(a.getbbox()); h = 144
im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save('assets/brand/logo.png')
```

Set `brand.logo` in the plan. The builder reads the PNG's aspect ratio for the cold-open and recap
copies, which are CSS backgrounds: three `<img>` tags with the same source trigger HyperFrames'
duplicate-media lint warning.

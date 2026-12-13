# Investigation: Adding any property by address (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/I - Investigation - the shared workspace/Adding any property by address"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Adding any property by address.mp4`) | 134.1 s, 1080p60, silent: Investigation page; "175 Lindsay Road" typed (15-19 s), suggestions open (21.5-43 s), the selector open (49.5-60 s), scroll to the property details (61 s on); the "ChatGPT started debugging this browser" bar 5.3-83 s; a stuck drag ghost of the address 61-131.5 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Adding any property by address.mp4`) | 45.8 s, vertical with bars (cropped to 816x1080); matches the owner's pasted script (shorter than the folder's .txt: the "recording shows / does not show" sentences are gone) |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- One tall page per state (1920 x 2016): the state's top 1080 rows + the property details from 132.2-134 s
  (bar and drag ghost gone), offset 936 row-matched, so the camera can glide down as the recording scrolled.
- Suggestions and selector states (under the bar): shifted up 65 px; the resting cursor in each field (and its
  halo) replaced by the field's own empty interior. Account name filled; chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | bring a property into Investigation ... not from a real estate scan | presenter card | OK |
| 5.3 | the area labelled Add Property by Address | "Add property by address" | OK |
| 9.0 | Enter an Australian address into the search field | the address field, then "175 Lindsay Road" typed with its suggestions (recorded) | OK |
| 11.8 | check any suggested matches carefully | the suggestion list | OK |
| 15.5 | unit numbers, street numbers and suburbs | "Unit 175, 3651 ...", the typed "175", then "175 Lindsay Road, Buderim" / "175 Lindsays Road, Boambee" | OK |
| 20.0 | An address that looks similar is not always the property you mean | Lindsay / Lindsays rows held | OK |
| 23.9 | Select Property for Investigation ... already in your workspace | the selector, opened (recorded), 175 Lindsay Road row | OK |
| 30.8 | Once selected ... check its details ... not verified automatically | the selector, then scroll to Property Overview ($4,500,000) and "Load full details" | OK |
| 37.4 | a reliable shortlist ... strategy and financial analysis ... right property | presenter card, chips; recap | OK |

## What I could not do

- No address import is completed in the recording (the owner's script no longer claims one).
- Recap "Next": "The four strategies, and how to choose" (folder order; confirm).

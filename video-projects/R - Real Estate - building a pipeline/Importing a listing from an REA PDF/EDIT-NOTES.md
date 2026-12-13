# Real Estate: Importing a listing from an REA PDF (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/Importing a listing from an REA PDF"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Importing a listing from an REA PDF.mp4`) | 161.7 s, 1080p60, silent: Real Estate page; the "Import from realestate.com.au PDF" window (19-62 s, no file uploaded); then Investigation (89 s on, "Add property by address", "175 Lindsay Road, Buderim QLD 4556"); the "ChatGPT started debugging this browser" bar from 4 to 88 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Importing REA PDF Listings to Proptix_1080p.mp4`) | 55.6 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.96 s in (frame-exact); first word at 0.20 s.
- Import window: the page behind it is the clean Real Estate plate darkened like the app's overlay
  (0.6 x + 8, measured); the window from under the bar pasted 65 px higher; a cursor on its left edge replaced
  by the mirrored right edge. Account name filled on every plate.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | a property outside a Proptix scan ... into your pipeline | presenter card, chips | OK |
| 6.3 | save a listing from realestate.com.au as a PDF | "Want to see more listings? Browse on REA, download the PDF brochure, then upload it here." | OK |
| 11.6 | choose Import from REA PDF | Import from REA PDF, click, the import window | OK |
| 14.3 | Choose PDF file ... then Import ... look up the property and add it to your pipeline | the window, Choose PDF file, Import (disabled), the window's text | OK |
| 26.3 | without uploading a file | Choose PDF file (amber) | OK |
| 31.4 | check the address: unit, street, suburb, state | presenter card, chips on their words | OK |
| 37.4 | a similar-looking address ... different property | Investigation: "Select property for investigation" (amber) | OK |
| 44.9 | the separate address entry workflow in Investigation | the Investigation tab, "Type Australian address" field | OK |
| 49.0 | accurate identification, not just an upload message | recap with the bubble; "Next: Favouriting a deal, or sending it to Investigation" | OK |

## v2 (owner feedback)

- 0:13: the ring around "Want to see more listings? ..." was squeezed between the buttons and Run again; it is
  now a row band (tint + left bar), which needs no outline room.
- 0:15: the "Import from REA PDF" ring stopped short of the button's right edge (measured on the text, not the
  faint border); re-measured on the border: x 611-839, y 552-595.

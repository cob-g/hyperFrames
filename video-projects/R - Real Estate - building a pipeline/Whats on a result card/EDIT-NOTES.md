# Real Estate: What's on a result card (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/Whats on a result card"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Whats on a result card.mp4`) | 110.9 s, 1080p60, silent: the first result card (175 Lindsay Road), scrolled; the photo carousel clicked from 1/35 to 2/35; the "ChatGPT started debugging this browser" bar from 5 to 96 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Whats on a result card.mp4`) | 63.4 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- One tall page in two versions (photo 1/35 and 2/35), stitched from bar-free frames where possible and the
  bar frames shifted 65 px; scrolls 0 and 486 by row matching. Cursor and floating chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | a result card from a real estate scan | presenter card | OK |
| 4.5 | key property information in one place | the card's summary | OK |
| 10.3 | property image, street view, additional photographs | photo, Street View, the carousel; recorded next-photo click (2/35) | OK |
| 15.7 | bedrooms, bathrooms, car spaces, land area, guide price | Beds/Bath/Car, Land Size, Price/Guide | OK |
| 24.2 | the short property-specific assessment | "How it fits your strategy" | OK |
| 28.6 | missing information ... verify | Condition "Unknown" (amber) | OK |
| 33.9 | match strength ... how closely it aligns with your strategy | Match Strength 88% | OK |
| 39.9 | don't treat it as a profitability score | presenter card, chip | OK |
| 42.9 | the two actions: Favourite This Deal, Analyse This Property | both buttons, then each | Partial: the listing is already "Favourited" in the recording |
| 56.8 | read a card confidently | recap with the bubble; "Next: What match strength is — and isn't" | OK |

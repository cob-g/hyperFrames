# Real Estate: Running your first scan (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/Running your first scan"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-22 08-42-41.mp4`) | 124.3 s, 1080p60, silent: the Real Estate page with results already loaded (suburb, market, Run again, map, 72 ranked listings, cards), scrolled down; the "ChatGPT started debugging this browser" bar from 6 to 101 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Running your first scan.mp4`) | 54.2 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- One tall page (3348 px) stitched from 6 scroll positions (two bar-free, four under the bar shifted 65 px;
  scrolls 0, 0, 594, 1350, 2268, 2268 by row matching). Cursor (right of card 1, with its glow), floating chat
  button and account name removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | Welcome to Real Estate ... favourited suburbs ... individual properties | presenter card, chips | OK |
| 9.1 | choose one of your selected suburbs | Suburb dropdown (Buderim), "one of the suburbs you shortlisted" | OK |
| 12.2 | check the market options and start the search | On-Market Listings / Off-Market Leads, Run again | Partial: no click; the results were already loaded |
| 16.2 | a ranked set of results with locations on a map | "Sage has found 72 on-market listings, ranked ...", the map | OK |
| 22.1 | progress messages ... a minute or longer ... waiting removed | presenter card, chips | Not recorded: no scan runs in the recording |
| 35.9 | what happens after a scan ... check listings are still available | the first result card (then amber) | OK |
| 42.6 | run another scan | Run again | OK |
| 45.6 | review a few relevant result cards | the first result card | OK |
| 49.6 | rather than the whole market at once | recap with the bubble; "Next: What's on a result card" | OK |

## What I could not do

- The recording opens with results already loaded: no click on Run again and no progress messages, so that
  part is told on the presenter card.
- "Next: What's on a result card" follows the next lesson folder; confirm.

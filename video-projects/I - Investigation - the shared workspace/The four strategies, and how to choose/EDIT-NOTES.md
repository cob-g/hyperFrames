# Investigation: The four strategies, and how to choose (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/I - Investigation - the shared workspace/The four strategies, and how to choose"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/The four strategies, and how to choose.mp4`) | 102 s, 1080p60: Investigation page, Renovation tab; the "ChatGPT started debugging this browser" bar from 8 s to the end; New Build clicked 30.25 s, Subdivision 43.75 s, Hybrid 55 s. Its own audio is never used |
| `assets/source/avatar-raw.mp4` (`~/Downloads/The four strategies, and how to choose.mp4`) | 62 s, vertical with bars (cropped to 816x1080); matches the owner's pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.26 s.
- Renovation from the bar-free 0.5-7.2 s. New Build / Subdivision / Hybrid under the bar: shifted up 65 px
  (row-matched). The cursor rests on each active tab label (with a glow): the label comes from a frame where
  the cursor had moved on (43.5 s, 54.9 s, 101.6 s). Hybrid's panel is 40 px taller: the rows below it are
  the Renovation plate's rows moved down 40 px.
- Account name filled; chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | One property can offer different ways to create value | presenter card | OK |
| 4.6 | four strategy tabs: Renovation, New Build or Construction, Subdivision, Hybrid | the tab row, then each tab on its word | OK |
| 10.9 | The Renovation tab ... cosmetic ... structural | Renovation, then Cosmetic / Structural rows (twice, with their detail lines) | OK |
| 22.2 | New Build ... building a new dwelling | New Build clicked (recorded), Knockdown & rebuild / Build on vacant land | OK |
| 25.0 | Subdivision ... how the land might be split | Subdivision clicked (recorded), "Create new lot(s) - Split land into separate titles" | OK |
| 28.1 | Hybrid ... combine ... renovating ... subdividing | Hybrid clicked (recorded), the options, then "Renovate existing dwelling", "Subdivide land" | OK |
| 35.0 | the Hybrid options are choices | "Choose all strategies you want to combine:" | OK |
| 39.7 | building on a new lot and selling the vacant lot are alternative exit paths | "Build new dwelling on new lot", "Sell vacant lot only", the Note | OK |
| 46.6 | Compare ... costs, approval requirements, time, funding and risk ... headline profit | presenter card, chips on their words | OK |
| 53.9 | The software helps you organise the options | the four tabs | OK |
| 56.7 | Site-specific feasibility and professional checks still matter | recap with the bubble; Next: Moving a property through the pipeline | OK |

## What I could not do

- No option is ticked or selected in the recording (each tab is only opened).

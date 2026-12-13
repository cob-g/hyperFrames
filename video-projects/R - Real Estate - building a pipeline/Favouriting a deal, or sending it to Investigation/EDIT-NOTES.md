# Real Estate: Favouriting a deal, or sending it to Investigation (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/Favouriting a deal, or sending it to Investigation"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Favouriting a deal, or sending it to Investigation.mp4`) | 138.4 s, 1080p60, silent: the 39 Power Road card (Favourite This Deal / Analyse This Property), Real Estate top, My Properties (pipeline "New 1", 175 Lindsay Road in New), then Investigation; the "ChatGPT started debugging this browser" bar from 7 to 87 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Favoriting vs Analyzing Your Property Results_1080p.mp4`) | 58.1 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.26 s.
- My Properties (under the bar): shifted up 65 px; a cursor on "...all states supported" replaced by the same
  line from the Investigation page (same font), its glow cleared; account name filled; chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | two options for a property that interests you | presenter card | OK |
| 5.4 | Favourite This Deal ... save and come back later | Favourite This Deal | OK |
| 11.0 | Analyse This Property ... numbers and strategy | Analyse This Property | OK |
| 19.8 | locate those options on a property card | both buttons | Partial: no click in the recording |
| 24.6 | saved properties in My Properties ... your pipeline ... New stage | My Properties, the pipeline "New 1", 175 Lindsay Road under "New" | OK |
| 33.5 | From Investigation ... the property workspace ... create value | Investigation tab, the property selector, "Choose how you want to create value" | OK |
| 39.7 | favourite = remember; analyse = Investigation; neither confirms suitable or profitable | presenter card, chips | OK |
| 52.1 | the next tutorial series: Investigation | recap with the bubble | OK |

## What I could not do

- The recap has no "Next" button: the next series is Investigation; tell me its first lesson's title.

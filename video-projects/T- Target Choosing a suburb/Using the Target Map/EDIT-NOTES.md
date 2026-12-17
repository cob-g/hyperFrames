# Target: Using the Target Map (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs "video-projects/T- Target
Choosing a suburb/Using the Target Map"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Using the Target Map.mp4`) | 104.7 s, 1080p60, silent: Target page; the "ChatGPT started debugging this browser" bar from 2.5 to 96 s; scroll to the cards (15.5-29.5 s), map zoomed in (43-65 s), zoomed out again |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Using the Target Map.mp4`) | 54.9 s, vertical 1080x1920 with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Top page plate from 97-104.5 s (bar gone). The zoomed-in map exists only under the bar: it is lifted from
  44.5-64.5 s (the bar pushes the page down 65 px exactly) into the clean page, map box only.
- Cards plate (16.5-29 s): bar rows rebuilt from the page row below (empty space above the Buderim card).
- Account name filled; a fixed cursor glow on the status line (from the scoreboard lesson's clean plate)
  and in the Gross Yield cell (empty cell area) removed; the real cursor on the map's "+" button and right of
  the cards removed; the map's "-" button shown in its plain state.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 1.1 | more than a table of scored suburbs ... a map view | presenter card, chips "Scored suburbs" / "Map view" | OK |
| 9.2 | Scroll between the map and the list | the map, then the list (recorded scroll), back | OK |
| 11.5 | the tier colours ... clusters of suburbs ... the home base pin | legend, the coloured suburbs, the blue home pin | OK |
| 19.1 | The list is useful when you're comparing numbers | the list, "7.7/10" and "7.2/10" | OK |
| 21.6 | which suburbs sit near each other, how they are positioned to your home base | the map, the cluster, the home pin | OK |
| 29.0 | roads, natural boundaries or neighbouring areas | recorded zoom-in: the M1, Eumundi Conservation Park, Yandina | OK |
| 33.9 | several adjacent suburbs could form one manageable research area | the coloured suburbs, then one adjacent group | OK |
| 41.0 | an apparently attractive suburb is farther away or harder to reach | the list, "7.7/10", then "16 min drive" / "18 min drive" (amber) | OK |
| 47.3 | Use the two views together | presenter card, chip | OK |
| 50.9 | the scoreboard does not replace practical local knowledge | recap with the bubble | OK |

## What I could not do

- Recap "Next" button: "Favouriting, and adding a suburb manually" (T.6, from the owner).

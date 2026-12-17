# Target: Open Report — At a Glance (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut). Rebuild:
`tut-plates-v2.py` on this project, then `build-tut-v2.mjs "video-projects/T- Target Choosing a suburb/Open
Report — At a Glance"` (no stitch step: the plate is clean).

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Open Report — At a Glance.mp4`) | 152.5 s, 1080p60, silent: the Buderim report (Back, Download PDF, At a Glance grid, Livability), static; the "ChatGPT started debugging this browser" bar from 5 to 114 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Open Report — At a Glance.mp4`) | 65.8 s, vertical 1080x1920 with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- Plate from 115-151.5 s (no bar, no cursor), identical to the bar-free start; account name filled.
- The click from the Target card into this report is not in the recording; the lesson starts on the report.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | Open Report ... unlike the written Interpret Suburb analysis ... data-led | presenter card, chips "Interpret Suburb: written analysis" / "Open Report: data-led" | OK |
| 8.8 | with its own PDF download | Download PDF | OK |
| 10.9 | the confidence field ... low confidence, take it seriously | Confidence, then amber | Partial: it reads "n/a" for Buderim, not "low" |
| 17.3 | headline price figures much less reliable | Median Price, Price Low / High | OK |
| 22.9 | the at-a-glance figures: median price ... absorption | gentle zoom on the grid; each cell on its word (ICSEA for "education and socio-economic context") | OK |
| 45.2 | You don't need to memorise every number ... when the evidence is thin | presenter card, chips | OK |
| 52.9 | the underlying figures | the whole grid | OK |
| 58.8 | download the PDF | Download PDF (no click in the recording) | OK |
| 61.2 | for your research file or to discuss with another professional | recap with the bubble | OK |

## What I could not do

- Recap "Next" button: "Open Report — livability, crime and hazard" (the owner's next lesson).

# Target: Open Report — market signals and trends (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut). Rebuild:
`tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs "video-projects/T-
Target Choosing a suburb/Open Report — market signals and trends"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Open Report — market signals and trends.mp4`) | 118.3 s, 1080p60, silent: Market Signals, then the Market Trends charts (median sale price, median weekly rent, number of sales), Demographics, then back to the top (Download PDF); the "ChatGPT started debugging this browser" bar from 8 to 111 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Open Report — market signals and trends.mp4`) | 66.6 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.20 s.
- One tall page (2419 px) stitched from 5 scroll positions (first bar-free; bar ones shifted 65 px; scrolls
  0, 486, 1026, 1404 by row matching); the camera moves where the recording scrolled. Cursors and the
  floating chat button removed.
- Top view (111.5-118 s, bar gone): the browser left a focus ring on the Situation tab and dropped Target's
  active pill; the nav row comes from the "At a Glance" lesson's clean plate of the same page (offset 2, 1 px).

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | testing the depth of a market, not a headline price | presenter card, chips | OK |
| 8.2 | realised resale growth, resales at a loss vs total, new dwellings and houses, investor rental share, price to salaries, affordability zones, forecast growth | Market Signals: each cell on its word | OK |
| 23.6 | resales at a loss alongside the total | "18 of 500" (amber) | OK |
| 27.7 | 5 of 20 vs hundreds; volume and confidence | presenter card, chips | OK |
| 38.9 | median sale price, median rent, number of sales ... over time | the three charts as the recording scrolled | OK |
| 48.5 | when a headline figure rests on limited trading | "Low numbers mean the price figures above are less reliable" (amber) | OK |
| 52.3 | share with a broker, lender or partner: Download PDF | the report top, Download PDF | OK |
| 58.6 | forecasts and derived figures are research inputs | recap with the bubble | OK |

## What I could not do

- The recap has no "Next" button: tell me the next lesson's title and I'll add it.

## v2 (owner feedback)

- 0:01-0:03: two sounds played 0.25 s apart (the card's swish, then the stage-in whoosh). Skill fix: no
  stage-in whoosh when a presenter card opens the lesson.
- The "Market Signals" ring hugged the heading text ("looks tight"). Text-only targets (Market Signals,
  Number of Sales, the low-volume note) now use the plain rectangle with `"ringPad": 14` (new builder option).
- 0:42-0:50, the charts: the rings hugged the plot area (title touching the top, date labels on the bottom
  edge). Each chart ring now frames the whole chart, title through axis labels, with `"ringPad": 16`; the
  rent and sales camera stops moved 30 px so the rings clear the top of the frame.

# Target: Reading the suburb scoreboard (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs "video-projects/T- Target
Choosing a suburb/Reading the suburb scoreboard"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-21 12-02-58.mp4`) | 106.9 s, 1080p60, silent: Target page with the map (0-8 s), then a browser bar "ChatGPT started debugging this browser" appears; scroll to the suburb cards (Buderim, Kiels Mountain, 23 s), further to Rosemount (54 s), back (78 s) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Understanding the eleven metrics_1080p.mp4`) | 57.3 s; despite the file name it is the scoreboard narration and matches the pasted script word for word |

## Source audit and fixes

- Account name / avatar: filled. Cursor on the Execute tab on the top page: that tab is taken from
  Tutorial 08's clean nav (same app, same position).
- The top page plate uses 0.5-7.6 s, before the debugging bar appeared.
- Cards: the debugging bar (rows 0-62) and the agent's grey second cursor are rebuilt from a clean row just
  below; the real cursor is removed (Kiels card: empty card area; Rosemount: the Hazards row, "+0.71" kept).
  Under the bar on the Kiels card sat its "Scoring Breakdown / Median" line, which the recording never shows.
- The two scroll positions are separate plates with a dissolve (the gap between them was never on screen).

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.4 | Once your situation profile is set, open Target ... strategy and search radius | presenter card, chips "Your strategy" / "Your search radius" | OK |
| 10.3 | You'll see a suburb scoreboard | the suburb cards (Buderim, Kiels Mountain), their header rows | OK |
| 12.5 | Each suburb receives a mark out of 10 and sits within a tier | Buderim, "7.7/10", "Tier 2" | OK |
| 16.0 | from Tier 1 through Tier 4 / a way of organising opportunity | the map legend (gentle zoom), then the coloured suburbs | OK |
| 22.7 | not a universal good suburb or bad suburb label | the legend | OK |
| 26.0 | A Tier 2 suburb may be a different kind of opportunity | "Tier 2" on both cards | OK |
| 31.3 | the data quality label ... "Data: medium" | "Data: medium" on both cards | OK |
| 37.1 | Where data is limited, treat the score with care, look at the evidence | the n/a metrics (amber), "7.7/10" (amber), the Scoring Breakdown | OK |
| 42.8 | Start by looking at the overall list | scroll down the list, Rosemount | OK |
| 44.8 | then choose a suburb ... the options on its card | Buderim, then Add to Favourites / Interpret Suburb / Open Report | Partial: no button is clicked in the recording |
| 50.8 | Don't make a decision from the scoreboard alone | presenter card, chip "Its job: choose which suburb to investigate" | OK |
| 53.2 | Its job is to help you decide which suburb deserves closer investigation | recap with the bubble | OK |

## What I could not do

- Every suburb card in the recording is Tier 2, so Tier 1, 3 and 4 appear only on the map legend.
- "Next: Renovation Scoring" in the recap follows the next lesson folder ("Why your breakdown says
  'Renovation Scoring'"); confirm the title.

## v2 (owner feedback): rings on the pills

The ring on "7.7/10" sat a little off the pill with a light sliver between. Skill fix: `tut-snap.py` "fill"
now measures sub-pixel edges (the pill's anti-aliased rim counted by its coverage, the fill colour taken as
the commonest interior colour), and every hugging ring is inset 1 plate px so its stroke covers the rim
(`"inset"` per rect overrides). Pills use radius 20 (fully round). All five pill rings re-checked at 3x.

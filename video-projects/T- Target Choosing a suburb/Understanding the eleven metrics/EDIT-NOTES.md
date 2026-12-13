# Target: Understanding the eleven metrics (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs "video-projects/T- Target
Choosing a suburb/Understanding the eleven metrics"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-21 13-15-30.mp4`) | 166.9 s, 1080p60, silent: Target page (0-23 s), scroll to the Buderim card (23-73 s), back up so the whole card shows under "Top Opportunities" (74-114 s), down again (114 s on) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Understanding Target Scoreboard Market Figures_1080p.mp4`) | 124.0 s, vertical 1080x1920 with black bars; matches the pasted script |

The avatar is vertical this time: its picture (1080x1428 between the bars) is cropped and scaled to 816x1080,
the same framing as the other lessons.

## Source audit and fixes

- Account name / avatar: filled. Cursor on the Execute tab on the top page: tab from Tutorial 08's clean nav.
- Buderim card plate (74-114 s): the cursor between Resale Losses and Market Absorption is replaced by the
  same block from the 25-73 s scroll position (the card 344 px higher, cursor elsewhere).

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 1.1 | The Target scoreboard ... median sale price, spread of property prices, capital growth | presenter card, three chips on their words | OK |
| 13.9 | The median gives you a starting point | "Median $1,215,000" | OK |
| 18.1 | The spread of property prices | IQR (the interquartile range) | Partial: IQR is n/a for Buderim |
| 25.8 | Growth indicates how prices have moved ... growth alone doesn't tell you | Price Growth (12m), then amber | Partial: n/a |
| 34.1 | Look at the scoring breakdown ... contribute to the total | "Scoring Breakdown", the factor rows, "7.71/10" | OK |
| 39.1 | land size, population, price, market conditions and hazards | gentle zoom, each row on its word | OK |
| 46.9 | Strong growth with a narrow / wide price spread | Price Growth and IQR in turn | OK |
| 54.8 | Some figures may appear as "not available" ... further research | IQR, Gross Yield, Price Growth (amber); Market Absorption; Open Report | OK |
| 61.1 | market heat and potential exit conditions | the metrics block | OK |
| 64.5 | days on market, absorption, vacancy and resales at a loss | DOM, Market Absorption, Vacancy Rate, Resale Losses on their words | OK |
| 70.6 | each figure explained, then "demand and supply" | DOM 31, Absorption 20.8%, Vacancy n/a; all four; Absorption, On Market | OK |
| 89.2 | resold at a loss, where that data is available | Resale Losses (n/a, amber), gentle zoom | Partial: n/a in this recording |
| 100.1 | doesn't forecast your outcome / a growing market | "7.71/10" (amber), Price Growth | OK |
| 106.9 | Taken together ... exit indicators ... deeper research | presenter card, four chips | OK |
| 119.8 | not to treat the software's score as a final buying instruction | recap with the bubble | OK |

## What I could not do

- IQR (spread), Price Growth, Gross Yield, Vacancy and Resale Losses are all n/a for Buderim in the
  recording, so those rings show the empty figure; a suburb with complete data would show real numbers.

## v2 (owner feedback)

- 0:16, the first card-to-bubble move: the card slid to the corner as a rectangle and only became a circle
  at the end. Cause: the bubble's clip ended in "123.0px"; GSAP could not blend toward a value with a
  trailing ".0" (the browser stores it as "123px"), so the clip jumped instead of morphing. Skill fix:
  `build-tut-v2.mjs` writes the clip values without trailing zeros. Checked in a headless browser and in the
  render (the clip now narrows to the circle during the move, like the other lessons).
- Recap "Next" button: "Next: Why your breakdown says "Renovation Scoring"" (the owner's next lesson).

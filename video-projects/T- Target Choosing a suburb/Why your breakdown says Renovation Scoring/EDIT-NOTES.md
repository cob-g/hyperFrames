# Target: Why your breakdown says "Renovation Scoring" (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs "video-projects/T- Target
Choosing a suburb/Why your breakdown says Renovation Scoring"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Why your breakdown says .mp4`) | 166.2 s, 1080p60, silent: Target page (0-7 s, then the "ChatGPT started debugging this browser" bar until 145 s), the suburb cards (75 s on; the bar is gone from 145 s) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Why your breakdown says .mp4`) | 43.8 s, vertical 1080x1920 with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Plates come only from the bar-free stretches: Target page 0.5-6.8 s, Buderim card 146-166 s.
- Account name / avatar: filled. Top page: the cursor on "50" in the "Showing 29 of 50 suburbs" line is
  replaced by the same block from the scoreboard lesson's clean plate. Cards: the cursor below Gross Yield is
  covered with the empty cell / row space from 330 px to the right.
- The heading in this recording reads "Scoring Breakdown" (as in the script), not "Renovation Scoring
  Breakdown"; the lesson title keeps the owner's name.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 1.1 | the detail behind a suburb's score ... Scoring Breakdown ... your chosen strategy ... renovation, subdivision and construction | presenter card; chips Renovation / Subdivision / Construction on their words | OK |
| 16.5 | Look at the Scoring Breakdown | "Scoring Breakdown" | OK |
| 18.2 | the factors contributing to the score you can see | the factor rows, then "7.71/10" | OK |
| 21.4 | someone else shares their score for the same suburb ... should not compare | "7.7/10", "Buderim, QLD 4556", "7.7/10" (amber) | OK |
| 26.3 | unless you're using the same strategy and assumptions | "Scoring Breakdown", then the factor rows (each row's condition) | OK |
| 29.3 | ask whether the scoring matches the project you intend ... strategy options elsewhere | presenter card, chips | OK |
| 38.1 | consider your strategy and assumptions before you compare scores | recap with the bubble | OK |

## What I could not do

- The recording shows the generic "Scoring Breakdown" heading; a recording where it reads "Renovation
  Scoring Breakdown" would match the lesson title exactly.
- The recap has no "Next" button: tell me the next lesson's title and I'll add it.

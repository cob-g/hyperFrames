# Target: Interpret Suburb — the deep read (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut). Rebuild:
`tut-plates-v2.py` on this project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs
"video-projects/T- Target Choosing a suburb/Interpret Suburb — the deep read"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Interpret Suburb — the deep read.mp4`) | 154 s, 1080p60, silent: Buderim card (0-11 s, no bar), click Interpret Suburb, "Generating interpretation..." (~15-17 s), the report (17 s on) scrolled in 8 steps; the "ChatGPT started debugging this browser" bar from ~11 s to the end |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Interpret Suburb — the deep read.mp4`) | 67.3 s, vertical 1080x1920 with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.26 s.
- Report: one tall page (4413 px) stitched from the 8 recorded scroll positions with the bar removed (scrolls
  measured by row matching: 0, 594, 1134, 1566, 1620, 2214, 3186, 3398); the camera moves down it where the
  recording scrolled. Cursors (right margin; left of "Key Metrics"), the floating chat button and the account
  name removed. "Generating interpretation..." screen: bar removed, cursor removed. Cards plate (no bar):
  account name filled.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | One of the most valuable features ... Interpret Suburb | presenter card | OK |
| 4.3 | Once you've selected a suburb, use this action ... beyond the headline scores | Buderim, Interpret Suburb, "7.7/10", recorded click | OK |
| 9.3 | a deeper analysis ... can take a little while to generate | "Generating interpretation..." | OK |
| 15.0 | We'll cut that waiting time ... work through the main sections | the report: header, Overall Renovator Verdict, Key Metrics | OK |
| 20.8 | comparable values by bedroom, buyer profile, what works, what to avoid, pipeline, risk flags, five next actions | the camera follows the recorded scroll; each section on its words | OK |
| 33.5 | pay particular attention to the what to avoid section | presenter card, chips | OK |
| 40.3 | what could go wrong or be mismatched for that market | WHAT TO AVOID column (rose) | OK |
| 44.5 | bring initial research together, but verify important facts | Next 5 Actions, then the AI-generated disclaimer (amber) | OK |
| 51.3 | next steps pointing to council records or external property data sources | Next 5 Actions; action 2 (Council), action 3 (valuer / comparables) | OK |
| 58.9 | a structured research starting point | recap with the bubble | OK |

## What I could not do

- Recap "Next" button: "Open Report — At a Glance" (from the owner).

## v2 (owner feedback)

- 0:51, the disclaimer: the page ends 2 rows into its second line (the bar pushed the last 65 px off screen),
  so the letter tails were clipped and the box had no bottom. The tails (comma, g, y, p) are restored from the
  same letters in line 1 (same font and size, line pitch 21 px) and the box is closed with its own body row
  and mirrored top edge (`work/stitch.py` close_disclaimer). The ring now traces the whole box.

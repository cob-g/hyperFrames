# Tutorial 06: Override or reassess (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card for spoken lists, bubble through the recap holding her last frame, no music). Rebuild:
`tut-plates-v2.py` on this project, then `python3 work/stitch.py` (from this folder), then
`build-tut-v2.mjs video-projects/tech-tutorial-06`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 21-19-32.mp4`) | 154.4 s, 1080p60, silent: Strategy page; scroll to the selector; selector opened (Renovation / Subdivision ✓ / Construction); the Situation snapshot (~64-80 s); back to Strategy |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.6_—_Override_or_Reassess_—_Enhanced_Narrated_Tutorial.mp4`) | 60.5 s; matches the pasted script |

## Source audit and fixes

- Account name / avatar: filled. Cursor on "time." at the top (patched from the later visit, 81-98 s), inside
  the strategy selector (patched from its own white interior), on the Situation step label (patched from the
  Strategy page's identical stepper).
- Strategy page stitched into tall plates (closed and open selector, 523 px scroll) as in Tutorial 05.
- The "My situation has changed — reassess my recommendation" link is cut in half at the bottom edge again,
  so the reassess half uses the Situation snapshot the recording visits next.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | two options ... overriding your recommended strategy and asking Proptix to reassess it | presenter card, chips "Override your strategy" / "Ask Proptix to reassess" | OK |
| 9.1 | An override is useful when you understand the recommendation | the recommendation sentence | OK |
| 12.2 | but want to select a different direction | recorded click: the strategy selector opens, its options ringed | OK |
| 15.0 | Your original profile remains in place | "Based on your current profile..." | OK |
| 17.5 | what strategy you want to use | "Subdivision ✓" | OK |
| 20.3 | rather than asking it to reconsider all your circumstances | "Already experienced ... override the recommendation" | OK |
| 24.4 | A reassessment is different. Use that when something meaningful has changed | the Situation snapshot, "Your Current Situation" | Partial: the reassess link itself is cut off in the recording |
| 29.2 | more capital, more available time or practical experience | Capital Access, Time Availability, Experience Level rows | OK |
| 37.1 | Update the relevant information so Proptix can recalculate its recommendation | "Your Current Situation", then "Strategic Recommendations for You" | OK |
| 41.7 | override as a choice about the direction ... reassess as a reset | presenter card, two chips | OK |
| 48.4 | Follow the options on this screen to see where each action lives | the strategy selector | Partial: the reassess link is cut off |
| 51.8 | ask whether your underlying situation has changed | the Situation step | OK |
| 56.8 | If it hasn't, an override may be the more appropriate action | recap with the bubble | OK |

## What I could not do

- The reassess link is half out of frame; scrolling a little further down when recording would show it.
- "Next: Part 5 · Coaching Pact" in the recap follows the page's "Next: Coaching Pact" button; confirm.

# Tutorial 05: Your strategy recommendation (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", bubble
through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this project, then
`python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs video-projects/tech-tutorial-05`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 20-37-18.mp4`) | 132.5 s, 1080p60, silent: the Strategy page (report at the top, one scroll at ~36 s to the recommendation, the strategy selector and Next: Coaching Pact) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.5_—_Part_4_—_Strategy_Recommendation_—_Enhanced_Narrated_Tutorial.mp4`) | 65.7 s; matches the pasted script |

## Source audit and fixes

- Account name / avatar: filled. Cursor on the divider under "Strategy Analysis" (patched from the first 9 s)
  and on "now" in the Containment line after the scroll (patched from the top frame).
- One tall plate (+140 px page colour). The recording cuts the "My situation has changed — reassess my
  recommendation" link in half at its bottom edge: those rows are left out (unreadable sliver).
- The report's small body text is read with one gentle zoom (1.54x) on "Why this lane fits me", used twice;
  the second time the camera re-frames behind the presenter card, so no move is seen.
- The selector shows "Subdivision" while the recommendation is "Renovation" (an earlier override in the demo
  account); the voice's "such as renovation, subdivision" uses both.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.4 | Proptix uses Sage to prepare a personalised strategy recommendation | presenter card | OK |
| 7.6 | the platform considers your personality archetype, time, capital, experience, confidence and goals | zoom on "Why this lane fits me": East archetype, Low hours, Moderate capital, Theory-only, medium confidence, Growth mindset, each on its word | OK |
| 16.4 | recommends a direction such as renovation, subdivision or construction | "Renovation" in the recommendation, then the strategy selector (Subdivision) | Partial: construction is not shown (the selector is closed) |
| 21.5 | Let's look at the report as a whole | the report heading | OK |
| 25.5 | who you are as an operator / strategic lane / why / how / practical next steps | Who I am as an operator, My strategic lane, Why this lane fits me, How we play it, Forward Intent | OK |
| 37.8 | a beginner is recommended renovation ... smaller number of moving parts | "Renovation", then the recommendation sentence | OK |
| 48.1 | The recommendation is guidance, not a command | presenter card | OK |
| 51.1 | understanding the assumptions behind it ... whether they match what you entered | the six profile words again | OK |
| 56.7 | If they do not, review your answers | the Personality, Situation, Location steps | OK |
| 59.7 | the difference between overriding your strategy and requesting a reassessment | the override text and the selector | Partial: the reassess link is cut off in the recording |

## What I could not do

- The "reassess my recommendation" link is half out of frame in the recording; a scroll a little further down
  would show it.
- "Next: override or reassess" in the recap follows the voice's next-tutorial line; confirm the title.

## v2 (owner feedback): no word rings on the paragraph

The two close-ups with word rings on "Why this lane fits me" (0:09-0:17 and 0:52-0:58) are gone. The intro
card now stays up through "...confidence and goals" with six chips building on their words (Personality
archetype, Time, Capital, Experience, Confidence, Goals); the "Guidance, not a command" card stays up through
"...whether they match what you entered" with two chips (Understand the assumptions / Check they match what
you entered). Camera re-framings happen behind the card. New skill option: `chipsRow`.

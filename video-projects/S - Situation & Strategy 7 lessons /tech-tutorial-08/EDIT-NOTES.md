# Tutorial 08: The Six Tab (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs video-projects/tech-tutorial-08`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-21 10-52-11.mp4`) | 140.6 s, 1080p60, silent: Strategy page (S tab, 0-26 s), click on the stepper's Situation (snapshot, 27-43 s), Target (loading, then the map scoring, 43-70 s), Investigation (71-88 s), Deal Zone (88-103 s), Execute (104-140 s). Real Estate is greyed and never opened |
| `assets/source/avatar-raw.mp4` (`~/Downloads/The_Six_Tab.mp4`) | 94.4 s; matches the pasted script |

## Source audit and fixes

- Account name / avatar: filled on every plate.
- The cursor rests on the active tab on every page. The nav around it is taken from the snapshot plate
  (no cursor in the nav there); the active pill for T / I / D / E is rebuilt from the clean S pill with the
  tab's own label laid on it (`work/stitch.py`).
- Snapshot: the cursor sits on the stepper's Situation step (hover pill); the label is taken from the
  Strategy page (same position), so the step shows without the hover pill.
- Target: the loading line "Showing 16 of 50 suburbs scored so far. Continuing evaluation..." is filled
  with the page colour; the "Scoring..." button stays.
- 200 px of page colour under every plate, so the Execute form is framed higher (prompt and reasoning
  options clear of the captions). Execute: the cut-off floating chat button sliver filled.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | Across the top of Proptix, you'll see six tabs. Together they spell STRIDE | presenter card "The six STRIDE tabs" | OK |
| 5.7 | S, T, R, I, D, E | a ring on each tab on its letter | OK |
| 10.3 | the framework that gives the platform its order / Each tab answers a different question | the whole tab row, then each tab in turn | OK |
| 17.8 | S is Situation. This is where Proptix learns about you | S tab, recorded click on the stepper's Situation, "Your Property Operator Snapshot" | OK |
| 22.1 | your circumstances, resources, goals, and the kind of opportunities | Your Current Situation, Capital Access, Primary Goal, Strategic Recommendations | OK |
| 27.4 | the starting point because everything that follows needs that context | the Situation step, then Location to Coaching Pact | OK |
| 31.6 | T is Target. Once your situation is set | T tab (click), the S tab in green | OK |
| 35.0 | you use Target to explore suburbs that may suit your profile and chosen strategy | the title, then the description (one ring, no word rings) | OK |
| 40.1 | where should I be looking? | the scored suburbs on the map | OK |
| 42.9 | R is Real Estate ... finding property opportunities | R tab, "Next step: Find real estate" (greyed) | OK |
| 47.5 | the tab may not yet be available | R tab (greyed), amber ring | OK |
| 52.1 | I is Investigation ... look more closely at an individual property | I tab (click), the lead line, the address input | OK |
| 59.5 | test the numbers rather than relying on an appealing listing | "No properties yet" | Partial: no property is added in the recording |
| 63.9 | D is Deal Zone and Offer ... open the Deal Zone ... Decision Made stage of your pipeline | D tab (click), the "No property selected" card, then its line | OK (empty state) |
| 72.9 | E is Execute ... a custom research tool | E tab (click), "E - Execute" and its description | OK |
| 78.9 | with instructions, a prompt and reasoning options | camera slides up: System instructions, User prompt, Reasoning effort | OK |
| 82.3 | The key idea is simple: move from left to right ... depend on information you've created earlier | presenter card, chips Situation ... Execute in order, then "Later steps use what you created earlier" | OK |
| 90.0 | Once you understand the sequence ... much easier | recap with the bubble | OK |

## What I could not do

- No property is investigated or opened in the Deal Zone in the recording, so those pages show their empty
  states.
- Recap "Start with: Situation" follows the voice's left-to-right advice; give me the next lesson's title
  if it should name it instead.

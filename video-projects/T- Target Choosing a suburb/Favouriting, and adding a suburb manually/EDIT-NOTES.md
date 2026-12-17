# Target: Favouriting, and adding a suburb manually (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this
project, then `python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs "video-projects/T- Target
Choosing a suburb/Favouriting, and adding a suburb manually"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Favouriting, and adding a suburb manually.mp4`) | 106.1 s, 1080p60, silent: Target page; the "ChatGPT started debugging this browser" bar from 8 to ~88 s; Buderim card already "Favourited" (19-31 s); My Suburbs opened (36 s); "4556" typed with suggestions Tanawha / Mons / Buderim (Added) / Kunda Park (52-60 s); My Suburbs without the bar (93-106 s) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Favouriting, and adding a suburb manually.mp4`) | 53.6 s, vertical 1080x1920 with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Bar-free plates: Target page 0.5-7.8 s, My Suburbs 93-106 s. The typed field + suggestions are lifted
  from under the bar (exactly 65 px lower) into the clean My Suburbs page (not the floating chat button).
- Cards (20-30.5 s): bar rows rebuilt; the Buderim header (name and pills) under the bar is taken from the
  Target page plate, where the same card header shows at the page bottom. Cursor right of the cards removed.
- Account name filled. The Real Estate tab and "Next step: Find real estate" are enabled in this recording.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 1.2 | keep a shortlist rather than repeatedly search the entire scoreboard | presenter card, chips | OK |
| 8.0 | Proptix lets you favourite suburbs | "Tip: Click 'Favourite' to save a suburb to your shortlist" | OK |
| 11.7 | Select the favourite control on a suburb you want to track | "Favourited" on Buderim, then its name | Partial: the click itself is not in the recording (already favourited) |
| 14.9 | then open your shortlist to see where it appears | ring + click on My Suburbs, My Suburbs, Buderim | OK |
| 17.7 | The real estate scan works from suburbs you've favourited ... on this list | Search Real Estate, Buderim, "My Suburbs" | OK |
| 26.1 | add a suburb manually by entering its name or postcode | the field, then "4556" with suggestions (recorded) | OK |
| 30.4 | a particular market ... check the details before you add it | Tanawha, "Buderim ✓ Added" (amber), "+ Add" | OK |
| 38.9 | remove it from the list | Buderim, then Remove | OK |
| 44.6 | a short, deliberate group of suburbs | presenter card, chip | OK |
| 49.5 | not an ever-growing collection | recap with the bubble | OK |

## What I could not do

- The favourite click and the Add click are not in the recording.
- Recap "Next" button: "Interpret Suburb — the deep read" (from the owner).

## v2 (owner feedback)

- Start: Sage sat waiting ~1 s on the intro card before her first word. The avatar picture and the voice are
  now both cut 0.92 s into the raw clip (frame-exact, 23 frames at 25 fps), so she is talking as the card
  lands; transcript and every plan time shifted by -0.92 (`"_headTrim"` in the plan). A frame of the cut clip
  matches the raw clip at +0.92 s. Skill: documented as the standard in `references/plan-format.md`.
- Dropdown (0:33-0:38): outline rings on the Tanawha and Buderim rows ran into the scrollbar and the field.
  They are now a soft row tint with a left accent bar (`"band": true`, new in `build-tut-v2.mjs`), blue for
  Tanawha, amber for "Buderim ✓ Added".

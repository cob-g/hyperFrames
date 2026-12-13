# Tutorial 04: Home base and travel range (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", bubble
through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this project, then
`python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs video-projects/tech-tutorial-04`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 20-10-23.mp4`) | 104.6 s, 1080p60, silent: the Location page with Pacific Paradise 4564 and 30 min already set; one scroll at ~37 s to show Save My Base / Next: Strategy |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.4_—_Part_3_—_Home_Base_and_Radius_—_Enhanced_Narrated_Tutorial-2.mp4`) | 71.4 s; matches the pasted script |

## Source audit and fixes

- Account name / avatar: filled. The cursor hovers the stepper's Location label at the top (patched from the
  scrolled frame) and rests beside "Driving time preference" after the scroll (patched from the top frame).
- One tall plate (top + scrolled rows, +200 px page colour); the floating chat button's stitched copies cleared.
- The recording is static: no typing in the search, no result picked, no driving time clicked, no Save My
  Base click (the button is grey: already saved), no Target page.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | Part three sets your project base and the area you're willing to travel | presenter card | OK |
| 6.5 | Start by searching for a suburb or postcode where you live, invest or plan to operate | ring on the search hint, then the home base field (Pacific Paradise 4564) | Partial: no search is typed in the recording |
| 12.2 | Select the appropriate result | ring on "Your selection" (Home base: Pacific Paradise QLD 4564) | Partial: the selection itself is not recorded |
| 14.1 | choose the maximum driving time you're comfortable with: 30, 60 or 120 minutes | "2. Driving time preference", its hint, then 30 / 60 / 120 on their numbers | Partial: no option is clicked |
| 21.0 | helps Proptix identify nearby suburbs within your preferred travel range | ring on the page's "We'll map nearby suburbs within your preferred travel range." | OK |
| 25.9 | Your location and strategy also help inform the suburbs suggested | the Location and Strategy steps | OK |
| 30.6 | A shorter travel range ... fewer suburbs / A longer range ... more possibilities, but longer drives | 30 min (blue), 120 min (blue, then amber) | OK |
| 42.0 | Think practically ... a renovation that needs regular site visits | presenter card | OK |
| 47.7 | A broader search isn't automatically better ... | 120 min (amber) | OK |
| 52.6 | Choose a base and travel range that fit your current circumstances | "Your selection" | OK |
| 56.4 | then select Save My Base | scroll, ring on Save My Base | Partial: no click in the recording (button already saved) |
| 58.5 | You can return to your profile and change these settings later | back up, the Location step | OK |
| 61.9 | an Add a suburb manually option in Target | ring on Target in the nav | Not recorded: the Target page and that option are not in this recording |
| 69.3 | We'll cover that in the Target tutorial | recap with the bubble | OK |

## What I could not do

- A recording that types a suburb, picks the result, clicks a driving time and Save My Base would let every
  step show the real action, not only the field.
- "Add a suburb manually" (Target) is not on screen; it belongs to the Target recording.
- "Next: Part 4 · Strategy" in the recap follows the page's "Next: Strategy" button; confirm the title.

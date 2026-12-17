# The six STRIDE tabs: edit notes

Sources (kept untouched): `2026-11-17 17-44-06.mov` (screen recording, 2:48.9, 1920x1080 60 fps) and
`proptix-0-2-six-stride-tabs-take4-natural-159wpm-48k.wav` (voiceover, 1:43.6). The narration was
transcribed locally (whisper medium.en) and force-aligned: `assets/transcript.json`, 264 words.

Skill route: `technology-tut-editing-style` (made from this edit). Plan: `tut-plan.json`; plates:
`work/plates.json`; rects: `work/rects.json`. Rebuild from the kit root with
`node .claude/skills/technology-tut-editing-style/scripts/build-tut.mjs video-projects/Technology-tutorial`
(never hand-edit `index.html`). The original one-off builder is in `archive/build-v1/`; the skill
reproduces its timeline and mix exactly.

## Source audit

| Check | Finding | What the edit does |
| --- | --- | --- |
| Baked-in overlays | Loom click cursor (grey circle) in every frame | Each page is a temporal median of its frames (cursor removed); 3 spots where the cursor sat still were patched from an identical region of another page (R tab, I pill interior, "Situation" step label) |
| Browser / OS chrome | Loom library page at 0:00-0:04.6 and 2:43-2:49 (another person's name and videos); black letterbox + grey strip | Not used; plates cropped to the app area (y 37-1021) |
| Account names / personal data | "Audrey Rey" + avatar in the top bar of every page | Blurred on every plate |
| Loading / blank states | Target page shows a progress bar 0:48-0:57, then "Scoring..." and "Showing 0 of 50 suburbs scored so far. Continuing evaluation..." for the whole map section | Progress bar never used; map shots framed below the status line; the move from text to map is motion-blurred |
| Empty states | Investigation: "No properties yet". Deal Zone: "No property selected" | Shown honestly (this is what the recording has) |
| Bitrate | ~400 kbps for 1080p60, text is soft | Plates median-denoised, 2x Lanczos + mild sharpen; zoom capped at 2.2x |
| Steps never recorded | Real Estate page, Execute page, any investigation numbers, any Deal Zone offer tools | See "What I could not do" |
| Timing | Recording is 65 s longer than the voice (different pace) | Picture is driven by the voice; plates are placed on the voice's words |

## Said vs shown

Times are voice times (add 1.6 s for the video, which opens on the viewer's question).

| Voice (s) | Said | In the recording | Shown in the edit | Match |
| --- | --- | --- | --- | --- |
| 0.2-8.3 | "six tabs ... they spell STRIDE, S-T-R-I-D-E" | Top bar with S/T/R/I/D/E tabs | Push into the tab bar; each tab outlined on its letter; S T R I D E rail lights in sync | OK |
| 9.2-15.9 | framework, "each tab answers a different question" | Same | All six tabs outlined | OK |
| 16.9-18.0 | "S is Situation" | No click on the S tab recorded; Situation tab content (step bar) visible | S tab outlined (no click shown) | Partial: S-tab click not recorded |
| 18.6-25.0 | learns about you, circumstances, resources, goals, opportunities | Click on "Situation" step (0:31.5) opens "Your Property Operator Snapshot" | Real click shown; Current Situation, Capital Access, Primary Goal, Strategic Recommendations outlined on their words | OK |
| 25.6-29.1 | starting point, "everything that follows" | Step bar: Personality, Situation, Location, Strategy, Coaching Pact | Situation step, then the steps after it outlined | OK |
| 30.0-31.1 | "T is Target" | Target tab click (0:47.5) | Real click shown, tab turns active | OK |
| 31.8-37.6 | explore suburbs that suit your profile and chosen strategy | "Your Target Suburbs" + description that says exactly this | Title and the three matching phrases outlined | OK |
| 38.2-40.4 | "where should I be looking?" | Map of the Sunshine Coast, but 0 of 50 suburbs scored | Map push-in; question as a label | Partial: no scored suburbs on the map |
| 41.3-51.0 | R is Real Estate, look for properties in tracked suburbs | **Real Estate never opened** (tab is greyed out) | R tab outlined; "My Suburbs" and "Next step: Find real estate" buttons on the Target page outlined | Mismatch: page missing |
| 51.7-58.7 | I is Investigation, a closer look at one property, relevant analysis | Investigation page click (1:26.5); empty state with address box | Real click; address field outlined | Partial: no property, no analysis |
| 59.3-63.5 | test the numbers, not an appealing listing | Nothing | Label "Test the numbers, not the listing" | Mismatch: no numbers on screen |
| 64.6-73.3 | D is Deal Zone, offer preparation, progressed through your pipeline | Deal Zone click (1:47.2); "No property selected. Pick a property from the Decision Made stage of your pipeline" | Real click; card and "Decision Made stage of your pipeline" outlined | Partial: no offer tools |
| 74.1-80.7 | some functions still being developed | Same empty card | Amber label; D tab outlined in amber | OK (statement) |
| 82.2-88.3 | E is Execute, coming later | **Execute never opened** (cursor only hovers) | E tab outlined in amber; "Coming later" label | Matches the claim; page not shown |
| 89.5-103.6 | move left to right, can't skip to the end, later stages depend on earlier | Tab bar | Tabs outlined left to right; rose "can't skip" and blue "build on earlier" labels; S and T outlined green on "earlier" | OK |

## Decisions

- Opening: a 1.6 s silent question card ("Six tabs across the top. What does each one do?"), then the
  voice. The question stays as the headline until step 1, so the first 5 s carry the viewer's question.
- The recording sits in a framed canvas; titles, step labels, notes and captions are all outside the app.
  The only marks on the app are outline rings (no fill, no see-through cards) and the click pulse.
- No live cursor anywhere. Clicks the recording really contains (Situation step, Target, Investigation,
  Deal Zone) are shown as a pulse on the element plus the real page change.
- Captions are the voice's exact words with product names fixed (Proptix, STRIDE, tab names), 2 lines max.
- Recap: three lines from the narration, held 4.3 s. "Up next: Lesson 0.3" is inferred from the file
  name ("proptix-0-2"); confirm the real next lesson title.
- Sound: Proptix UI sound palette (synthesized), original arranged bed (px-bed), voice-ducked, master
  -16 LUFS.

## What I could not do (and the source that would fix it)

1. **Real Estate page**: not in the recording (the tab is greyed out for this account). Record the Real
   Estate tab with at least one tracked suburb so it opens.
2. **Execute page**: not recorded. If it exists as a "coming later" screen, record a 3 s click on it.
3. **Investigation numbers**: the voice says "test the numbers"; the recording only has the empty
   address box. Record one example property added and its analysis visible.
4. **Target suburbs**: the map was still scoring (0 of 50). Record after scoring finishes so suburbs and
   tiers are visible.
5. **Deal Zone**: record with a property in "Decision Made" so the offer tools appear.
6. **S tab click**: the recording starts inside the Situation tab; record the click on S.
7. **Sharper text**: re-record at the display's native resolution with a high bitrate (at least
   20 Mbps), ideally at 1.25-1.5x browser zoom so 14 px UI text survives the zoom-ins.
8. **Account**: use a demo account name, or the blur stays.

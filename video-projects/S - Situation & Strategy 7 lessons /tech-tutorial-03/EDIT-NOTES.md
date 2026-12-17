# Tutorial 03: Your situation, five questions (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", bubble
through the recap holding her last frame, no music). Rebuild: `tut-plates-v2.py` on this project, then
`python3 work/stitch.py` (from this folder), then `build-tut-v2.mjs video-projects/tech-tutorial-03`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 19-17-11.mp4`) | 140.5 s, 1080p60, silent: Q1-Q5, the snapshot, Location |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.2_—_Part_1_—_Personality_—_Enhanced_Narrated_Tutorial-2.mp4`) | 74.6 s; despite the file name it is the Part 2 (Situation) narration, and it matches the pasted script word for word |

## Source audit and fixes

- Account name / avatar: filled on every plate that shows the nav.
- Cursor: on a radio on every question (only the radio ring is laid back on the answer's own hover colour);
  below answer D on Q1 and right of the Strategic Fit line on the snapshot (patched from empty rows / the
  scrolled frame); on the selected Q5 radio (from the scrolled frame, 84 px offset); on "What's Next?" on
  Location (the same heading copied from the snapshot page, same position).
- "See My Property Operator Summary": readable for one frame only (83.8 s, with the cursor on it), then a
  loading spinner. Not shown; the edit goes to the summary it opens.
- The snapshot scrolls 273 px for one frame (100.45 s) to show "Next: Location": stitched into one tall
  plate (+200 px of page colour so the button can sit above the captions). The floating chat button's
  stitched copies were cleared.
- Snapshot framing: 120 px down, so its title is at the top and both recommendations clear the captions.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | In part two, Proptix asks about your real-world situation | presenter card | OK |
| 5.0 | five questions covering how much time ... capital ... experience ... confidence ... main reason | "Question 1 of 5", then each question on its words (Q1-Q5) | OK |
| 18.9 | Let's move through the questions ... the type of information requested | Q1, its four answers ring in turn | OK |
| 22.9 | Your time and capital matter ... which strategies may be realistic | snapshot: Time / Capital rows, then Strategic Recommendations (Time Poor, Experience Poor) | OK |
| 30.2 | Your experience, confidence and goals ... where you are today | Experience / Confidence / Primary Goal rows | OK |
| 35.8 | Be realistic ... watched property courses but haven't completed a deal ... choose the option that reflects that | Q3, green ring on "Watched courses but never done a deal" | OK |
| 44.0 | It's a genuine starting point, not something to hide | snapshot, green ring on "Theory Only" | OK |
| 47.7 | Pay particular attention to the capital question ... cash, equity or finance you can genuinely access today | Q2, the question, then "(equity, cash, or private finance)" | OK |
| 56.0 | rather than what you might raise someday ... a more realistic picture | presenter card ("What you can access today") | OK |
| 62.0 | Once you've answered all five questions | Q5 answered, "100% Complete" | OK |
| 64.4 | select See My Property Operator Summary to review your snapshot | the snapshot, its title ringed | Partial: the button itself is never readable in the recording (spinner) |
| 68.7 | select Next: Location to continue to your home base and travel range | scroll, ring + recorded click on "Next: Location", Location page: "1. Home Base", "2. Driving time preference" | OK |

## What I could not do

- "See My Property Operator Summary" button: a re-record that pauses on it before clicking would let the edit
  ring and click it.
- "Next: Part 3 · Location" in the recap is inferred from the Next: Location button; confirm the title.

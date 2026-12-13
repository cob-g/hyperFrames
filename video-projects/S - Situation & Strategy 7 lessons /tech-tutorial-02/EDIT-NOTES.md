# Tutorial 02: The personality questionnaire (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", bubble
through the recap holding her last frame, no music). Plan started from
`templates/tut-plan.avatar.example.json`. Rebuild from the kit root:
`python3 .claude/skills/technology-tut-editing-style-v2/scripts/tut-plates-v2.py video-projects/tech-tutorial-02 && python3 video-projects/tech-tutorial-02/work/stitch.py`
(from the project folder for stitch.py), then `build-tut-v2.mjs video-projects/tech-tutorial-02`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/2026-11-20 18-50-33.mp4`) | 234 s, 1080p60, 0.62 Mbps, silent. Q1-Q30, Complete Assessment, result (East), report download, Situation, Strategy |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Proptix_S.2_—_Part_1_—_Personality_—_Enhanced_Narrated_Tutorial.mp4`) | 75.6 s, the same avatar and framing as Tutorial 01 |

## The narration is not the pasted script

The avatar reads an "Enhanced" version. From 39 s she says: "Once you've answered the questions, select
Complete Assessment. In some cases, Proptix may ask a few additional tiebreaker questions to help determine
your primary archetype. When you finish, you'll see your personality result, including your archetype, key
traits, property investment strengths, and potential blind spots. You can also select See my full property
operator report to download your report. When you're ready, select Next, Situation to continue. Your
archetype may also be reflected in your written strategy recommendation, which we'll explore in its own
tutorial." The pasted lines about a "See my property operator summary" button that moves you on are not in
the audio. The edit and captions follow what she says (the voice cannot be changed).

## Source audit and fixes

- Account name / avatar "Audrey Rey": filled on every plate.
- Cursor: rests on answer A's radio on every question (patched from Q1's clean radio); on the selected Q30
  radio (patched from 87.2 s, after the cursor left); at the bottom of Q1; on the hovered Strategy label;
  on empty space on both result frames (patched from each other, 271 px apart).
- The result page scrolls 271 px: stitched into one tall plate; 200 px of page colour under the buttons let
  the scroll lift the buttons above the captions. The app's floating chat button (pinned to the window)
  appeared twice in the stitch; both copies removed.
- Situation page: the cursor rests on "Next: Location" for the whole visit (no clean frame). The frame sits
  120 px lower on page colour, so at base that button falls below the frame.
- A browser download pop-up (file names) appears after the report click (105-117 s): never shown.
- Not used: the spinner on Complete Assessment, the loading between pages.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | The first part of your situation profile is the personality questionnaire | presenter card | OK |
| 4.5 | You'll see 30 questions | Q1, ring on "Question 1 of 30" | OK |
| 5.9 | your property operator style | ring on "Let's find your Property Operator Profile" | OK |
| 8.8 | described in Proptix as a compass archetype | ring on "See where you naturally point ... the direction ..." | Partial: the word "compass" is not on this page; the archetype letter (E) is shown at 48 s and 54 s |
| 11.7 | You are not being tested ... no correct personality | the four answers ring in turn | OK |
| 16.2 | how you prefer to make decisions | Q5 "You make decisions based on..." ringed | OK |
| 19.3 | and handle uncertainty | Q19 "When you don't know something, you..." ringed | OK |
| 21.0 | so the platform can communicate in a way that suits you | result page, ring on its message to you ("Okay — I've got a read on how you think...") | OK |
| 23.9 | and inform your strategy recommendation | Strategy page, "STRATEGY ORIENTATION" | OK |
| 26.4 | As you move through the questionnaire, read each prompt | Q12, progress bar, then the question | OK |
| 29.5 | and choose the option that feels most like you | Q30: the recorded click on A, A selected | OK |
| 33.2 | Don't spend time trying to predict ... defeat the purpose | presenter card | OK |
| 39.3 | select Complete Assessment | ring + click on Complete Assessment, result page | OK |
| 43.2 | Proptix may ask a few additional tiebreaker questions | result page, ring on its title | Not recorded: no tiebreaker questions appear in this run |
| 47.9 | to help determine your primary archetype | ring on the "E" badge | OK |
| 50.6 | your personality result, including your archetype, key traits, ... strengths, and potential blind spots | the result paragraph, the E, Key Traits, a scroll, Strengths, Weaknesses | Partial: the app labels blind spots "Weaknesses" |
| 59.8 | select See my full property operator report to download your report | ring + recorded click on the button | OK (the download itself is not shown) |
| 65.2 | select Next, Situation to continue | ring + click on "Next: Situation", the Situation page | OK |
| 69.1 | Your archetype may also be reflected in your written strategy recommendation | Strategy page, "STRATEGY ORIENTATION" | OK (the demo account's strategy text names a North archetype, not the East result, so that line is not ringed) |
| 73.3 | which we'll explore in its own tutorial | recap with the bubble | OK |

## What I could not do

- No tiebreaker questions in the recording. A run that triggers them would let that line show one.
- "Compass archetype": the word "compass" is not on screen anywhere in this recording.
- The demo account's strategy recommendation refers to a North archetype while this quiz returned East
  (it was generated from an earlier profile). Re-generating the strategy after the quiz would make them match.
- "Next: Part 2 · Situation" is inferred from the "Next: Situation" button; confirm the next lesson title.

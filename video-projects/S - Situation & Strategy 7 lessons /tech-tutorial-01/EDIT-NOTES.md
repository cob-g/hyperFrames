# Tutorial 01: Complete your situation profile (edit notes)

Skill: `technology-tut-editing-style-v2` (v2.2 look, plus the new `presenter` layer and `music: false`).
Rebuild from the kit root: `node .claude/skills/technology-tut-editing-style-v2/scripts/build-tut-v2.mjs video-projects/tech-tutorial-01`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (copy of `~/Movies/2026-11-20 17-31-10.mp4`) | 139 s, 1920x1080 60 fps, 0.66 Mbps, silent. The app at a large browser zoom, no browser chrome |
| `assets/source/avatar-raw.mp4` (copy of `~/Downloads/Tech_Tutorial_-_01.mp4`) | 64.1 s, 1920x1080 25 fps: an AI avatar presenter in an 814 px portrait on a pale background; its audio is the script, read exactly (no music in it) |
| `assets/audio/vo.wav` | the avatar's audio, the narration for the whole edit |
| `assets/video/avatar.mp4` | the avatar cropped to its 814x1080 portrait (x 553), silent, CRF 14 |

## How the avatar is edited

The avatar clip plays as one continuous video from the first word to the last, on the same clock as the
voice, so whenever she is on screen her lips match the words. The edit cuts between her and the app:

| Voice time | On screen | Why |
| --- | --- | --- |
| 0.0-7.85 | Presenter: "Complete your situation profile", "Not just an account form" | intro, direct address |
| 7.85-32.15 | App | she describes the profile, its five parts and the questions |
| 32.15-37.75 | Presenter: "Answer honestly / rather than selecting what sounds impressive" | the most important instruction |
| 37.75-60.45 | App | the example (capital, recommendations, wrong area), revisit, time / capital / experience |
| 60.45-63.75 | Presenter: "Up next: the first part of the quiz / Part 1 · Personality" | outro |

Background music: none (`"music": false`); UI effects (pops, the click, swishes on the cuts, recap checks) stay.

## Source audit

- Cursor: rests on each page's stepper label (hover highlight) and on the scrolled Situation page. Removed with
  median plates + label patches copied from a page where that label is not hovered.
- Account name and avatar "Audrey Rey" (top right): filled with the nav colour on every plate.
- Loading: "Analyzing your profile to recommend the best strategy..." skeleton at 39.6-41.2 s: not used.
- The Situation page scrolls 246 px at ~96 s: stitched into one tall plate (`work/stitch.py`), so the camera
  scrolls smoothly to "Strategic Recommendations" instead of jumping.
- Low bitrate (0.66 Mbps): small text is a little soft; the app is shown at 1.0x (no zoom), where it reads.
- The app runs edge to edge at this browser zoom (value pills at x 1890), so the base is the full width
  (`"base": [0, 0, 1920]`), not the v2.2 side crop, which would cut the pills.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | Before you start using Proptix ... complete your situation profile | presenter + title | OK |
| 6.1 | This isn't just an account form | presenter + rose chip "Not just an account form" | OK |
| 8.2 | Your answers influence which areas the platform shows you | Location page, ring on "Project Base & Travel Range" at "areas" | OK |
| 11.7 | and how it recommends you approach opportunities | Strategy page, ring on "STRATEGY ORIENTATION" at "recommends" | OK |
| 14.4 | The profile is organised into five parts | the five stepper steps ring in sequence on "five parts" | OK |
| 17.3 | personality | Personality page, Personality step ringed | OK |
| 18.6 | your situation | Situation page, Situation step | OK |
| 19.8 | home base and radius | Location page (title "Project Base & Travel Range"), Location step | Partial: the app labels this step "Location", not "home base and radius" |
| 21.5 | strategy recommendation | Strategy page, Strategy step | Partial: the step is labelled "Strategy" |
| 23.2 | and the coaching pact | Coaching Pact page, Coaching Pact step | OK |
| 24.9 | Allow yourself enough time to work through the questions | Personality page, ring on "Take the Quiz to Identify Your Property Operator Profile" | OK (the quiz questions themselves are not in the recording, only the result) |
| 28.4 | You do not need to know every answer perfectly | Situation snapshot, the five answer pills ring in sequence | OK |
| 32.5 | The most important instruction is to answer honestly ... | presenter + "Answer honestly" | OK |
| 38.0 | if you overstate the money available to you | Situation, amber ring on "Capital Access: Moderate" | OK |
| 41.5 | Proptix may show markets or opportunities outside your realistic buying range | scroll to "Strategic Recommendations for You", ring on the "Strategic Fit" line | OK |
| 46.7 | researching the wrong area | Location page, amber ring on the home base "Pacific Paradise 4564" | OK |
| 51.2 | your circumstances can change and the profile can be revisited | Coaching Pact page, Situation step ringed, then the recorded click back to Situation | OK |
| 56.4 | use your actual time, capital and experience | Time Availability, Capital Access, Experience Level rows ring on each word | OK |
| 60.7 | In the next tutorial, the first part of the quiz | presenter + "Part 1 · Personality" (first stepper step) | Inferred: confirm the next tutorial is the Personality quiz |

## What I could not do

- Steps 3 and 4 are named differently in the voice ("home base and radius", "strategy recommendation") than in
  the app ("Location", "Strategy"). The captions keep the script's words; the rings show the app's steps. A
  re-record or a UI label change would make them match.
- The quiz questions are not in the recording (only the Personality result page). A recording of the quiz
  would let "work through the questions" show an actual question.
- "Up next: Part 1 · Personality" is inferred from the stepper order; confirm the lesson title.

## v3: bubble top right, nod, name tag, bubble through the recap (local experiment)

Rebuild with the project's local builder (NOT the skill's, on the owner's request these three are not in
the skill yet): `node work/build-local.mjs .` from this folder, then the skill's `tut-deliver.sh`.

- Bubble moved to the empty top-right corner (where the account name was filled), so the app's own logo
  stays exactly as recorded (v2 re-set the logo beside a top-left bubble, which was noticeable).
- Nod: while in the bubble she leans 12 px and up to 5 deg toward each highlight as it lights up (at most one
  nod per 1.2 s).
- Name tag "Sage · Your guide" under the bubble (the owner called her Sage; change `pip.tag` if needed).
- The outro card is gone: the recap starts at 60.5 s (voice) and the bubble glides beside it, grown to
  290 px, while she says "In the next tutorial, we'll look at the first part of the quiz"; it fades as
  her clip ends. The "Next" button arrives on "first part of the quiz".

## v4: owner feedback on v3

- Nod removed (owner did not like it): `pip.nod` false.
- Name tag is just "Sage" (no "Your guide").
- Bubble through the recap kept.
- Sage stays to the end: `pip.holdLast` puts the clip's last frame (`assets/video/avatar-last.png`, a smile)
  under the video, so when her clip ends (64.08 s) the recap bubble holds on it instead of fading out.

## Now in the skill (owner: "the standard version for future avatar lessons")

The bubble (top right), the "Sage" tag, the bubble through the recap and `holdLast` are in
`technology-tut-editing-style-v2`; the nod is not. Rebuild with the skill again:
`node .claude/skills/technology-tut-editing-style-v2/scripts/build-tut-v2.mjs video-projects/tech-tutorial-01`
(identical timeline and mix to v4). The local builder is archived in `archive/build-local-v3-v4.mjs`.

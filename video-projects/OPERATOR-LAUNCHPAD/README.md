# OPERATOR LAUNCHPAD

Seven lessons for Proptix, all edited with the `proptix-editing-v5` skill (the client-approved v5 style:
silent cover still -> navy opener cards -> tutorial pages, navy caption pill, Sage's Australian VO, no music).

| Step | Lesson | Folder | Status |
| --- | --- | --- | --- |
| 1 | Welcome to Operator | `step-1-welcome-to-operator/` | **approved** (2026-11-18): `deliverables/operator-launchpad-lesson-01-v4.mp4` (7:22; new cover 2026-11-23, rest = approved v3) |
| 2 | Confirm Your Strategy and Readiness | `step-2-confirm-your-strategy/` | **approved**: `deliverables/operator-launchpad-lesson-02-v2.mp4` (9:47; new cover 2026-11-23, rest = approved v1) |
| 3 | Build Your 90-Day Execution Plan | `step-3-90-day-execution-plan/` | **approved**: `deliverables/operator-launchpad-lesson-03-v2.mp4` (10:46; new cover 2026-11-23, rest = approved v1) |
| 4 | How Orbit Works | `step-4-how-orbit-works/` | **approved**: `deliverables/operator-launchpad-lesson-04-v2.mp4` (10:23; new cover 2026-11-23, rest = approved v1) |
| 5 | Activate Your First Actions | `step-5-activate-first-actions/` | **approved**: `deliverables/operator-launchpad-lesson-05-v2.mp4` (9:49; new cover 2026-11-23, rest = approved v1) |
| 6 | | | |
| 7 | | | |

Earlier Lesson 02 ("Confirm your strategy") was delivered as v5 from
`../proptix-lesson02-client/proptix-lesson02-essential-tutorial-aus-v5.mp4`.

## Each step folder

- `source/`: the HeyGen screen recording (Sage), untouched.
- `script/c01.txt ...`: the script, one file per scene, used for the captions. `script/original/` keeps the
  script exactly as supplied when a caption had to follow what Sage actually says.
- `cover/cover.json` -> `assets/images/cover-still.png`: the lesson cover, generated in the v5 cover design with
  `.claude/skills/proptix-editing-v5/scripts/px5-cover.mjs` (pill "LESSON 0N").
- `assets/audio/`: `vo-raw.wav` (extracted), `scenes/` (per-scene transcription and alignment), `aligned.json`,
  `voice.wav` (paced), `voice-report.json`.
- `px-plan.json`: the lesson plan; `renders/`: drafts; `VERIFY.md`: what was checked.

## Making the next step

1. Make a project, then move it here: `npm run new-video -- step-N-<name>` and
   `mv video-projects/step-N-<name> video-projects/OPERATOR-LAUNCHPAD/`.
2. Follow `.claude/skills/proptix-editing-v5/SKILL.md`. Voice: `px5-scenes.py` (scene-by-scene transcription and
   alignment, invented-word removal, DROPOUT check, per-scene script diff), then `px5-voice.py` for the pacing.
3. Make the cover: copy step 1's `cover/cover.json`, change pill, title, desc, panel, rings, features.
4. Labels: series "OPERATOR LAUNCHPAD", lesson label "Operator Launchpad · Lesson 0N".

`deliverables/` holds the current delivered render and cover of each lesson; earlier versions stay in each step's
`renders/` and `cover/` folders. Use a new version number for every new render.

## 2026-11-23: new covers (dynamic composition), videos re-covered

The covers were remade with the dynamic composition of `px5-cover.mjs` (each lesson its own panel shape, heading,
rings, connectors and hero; see `cover/cover-v*.json`). In the videos only the opening cover changed: the first
~14 s were re-rendered from the project with the new `assets/images/cover-still.png` (old still kept as
`cover-still-pre-2026-11-23.png`), encoded with the original's exact x264 settings, and joined to the approved
video at its first keyframe after the cover. Everything after that keyframe is the approved file byte for byte
(video packets and the whole audio track), SPS/PPS identical, durations identical, full decode clean; the
re-rendered seconds between the cover and the join match the original at 51.6-52.6 dB PSNR.

# OPERATOR DEAL PATH

Lessons for the Proptix "EC Operator Deal Path", edited with the `proptix-editing-v5` skill (the same approved v5
style as `../OPERATOR-LAUNCHPAD` and `../7-Day Deal Cycle`: silent cover still -> navy opener cards -> tutorial
pages, navy caption pill, Sage's Australian VO, no music). Labels: series "OPERATOR DEAL PATH", lesson label
"Operator Deal Path · Lesson 0N", cover pill "LESSON 0N".

| Lesson | Stage | Folder | Status |
| --- | --- | --- | --- |
| 1 | Find | `lesson-01-find/` | v3 delivered: `deliverables/operator-deal-path-lesson-01-find-v3.mp4` (6:45), opening still ~3.4 s (no dead pause); v2 (6:47): status card no longer pops over the app (app fades, card pops, app returns), three-bucket focus is a hue ring (no blue bar); v1 kept |
| 2 | Assess | `lesson-02-assess/` | v5 delivered: `deliverables/operator-deal-path-lesson-02-assess-v5.mp4` (6:40), "Indicative" chip now pops at 1:50 on its own line (v4 showed it at 1:33); v4 = new cover; v2 = shorter opening still; v1 kept |
| 3 | Control | `lesson-03-control/` | v1 delivered: `deliverables/operator-deal-path-lesson-03-control-v1.mp4` (6:09); VO joined from two recordings |
| 4 | Fund | `lesson-04-fund/` | v1 delivered: `deliverables/operator-deal-path-lesson-04-fund-v1.mp4` (6:42) |
| 5 | Deliver | `lesson-05-deliver/` | v1 delivered: `deliverables/operator-deal-path-lesson-05-deliver-v1.mp4` (6:03); VO joined from two recordings |
| 6 | Exit | `lesson-06-exit/` | v1 delivered: `deliverables/operator-deal-path-lesson-06-exit-v1.mp4` (6:16); loops back to Lesson 01 Find |

`deliverables/` holds every delivered render and cover; never overwrite a render, use a new version number.
`Master Deliverables/` holds only the current set: the six videos and their covers.

## 2026-11-23: covers in the client's Deal Path design, videos re-covered

The covers now follow the client's own Deal Path covers (`px5-cover.mjs` `"layout": "dealpath"`: PROPTIX wordmark,
the phase name in the pill, a benefit title, one sentence, four rings, no feature strip) with each lesson's own
composition (`scene` find / assess / control / fund / deliver / exit). FIND, ASSESS, CONTROL and EXIT use the client's
titles and lines from their platform; FUND and DELIVER are written in the same style. The pill shows the phase, not
"LESSON 0N" (the client's platform numbers these lessons 2-7 of 8). Settings: each `cover/cover-v*.json`.
New current videos: Lesson 01 v4, 02 v3, 03 v2, 04 v2, 05 v2, 06 v2. Only the opening cover changed: the first ~12 s
were re-rendered with the new `assets/images/cover-still.png` (old still kept as `cover-still-pre-2026-11-23.png`),
encoded with the original's x264 settings and joined to the previous delivered version at its first keyframe after
the cover. After the join every video packet and the whole audio are byte-identical; SPS/PPS, frame count, duration
identical; full decode clean; re-rendered frames before the join 52.4-52.5 dB PSNR.

## 2026-11-23 (later): branding restored, only the right side dynamic

The owner rejected the Deal Path-design covers above ("bakit nawala ung branding"): the left side must stay as it
was (proptix.ai logo lockup, OPERATOR DEAL PATH, LESSON 0N pill, title, description, feature strip). New covers use
each lesson's original `cover/cover.json` text with only the right side changed (`"illustration": "corners"` plus the
lesson's scene): `cover/cover-v4.json` (Lessons 01-03) and `cover/cover-v3.json` (04-06).
New current videos: Lesson 01 v5, 02 v4, 03 v3, 04 v3, 05 v3, 06 v3, each spliced the same way from the version
before the rejected cover (01 v3, 02 v2, 03-06 v1): every video packet after the join and the whole audio
byte-identical; SPS/PPS, frame count and duration identical; full decode clean; re-rendered frames 52.4-52.5 dB
PSNR. The rejected videos (01 v4, 02 v3, 03-06 v2) were taken out of `deliverables/` and `Master Deliverables/`;
copies remain in each lesson's `renders/`.

## Each lesson folder

- `source/`: the HeyGen recording (Sage), untouched.
- `script/c01.txt ...`: one file per script paragraph (captions); `script/original/` keeps the script as supplied.
- `cover/cover.json` -> `assets/images/cover-still.png` (px5-cover.mjs).
- `assets/audio/`: `vo-raw-full.wav` (extracted), `vo-raw.wav` (trimmed after the last word), `scenes/`,
  `aligned.json`, `voice.wav` (paced), `voice-report.json`.
- `px-plan.json`, `renders/`, `review/QA-REPORT.md`, `VERIFY.md`.

## Making the next lesson

1. `npm run new-video -- lesson-0N-<stage>` and move the folder in here (the path has spaces: quote it).
2. Copy the recording into `source/` and the script into `script/original/` and `script/`, one file per paragraph.
3. Voice: `px5-scenes.py` (dropouts, missing paragraphs, script diff), then `px5-voice.py`
   (`--land "<chapter 1 phrase>=5.25"`, `--pause "<last words before a chapter>=1.4"` where two paragraphs share
   a HeyGen scene). Tell the owner at once if a retake is needed. Trim recorder clicks after the last word first.
4. Cover: copy Lesson 01's `cover/cover-v4.json`, change pill, title, desc, features, and give the right side its own
   `scene` and `composition` (the left side never changes).
5. Plan, build, snapshots, render, QA (px-audit, px5-qa-layout, px5-qa-captions, transcript check). See
   `.claude/skills/proptix-editing-v5/SKILL.md`.

# 7-DAY DEAL CYCLE

Seven daily lessons for Proptix, edited with the `proptix-editing-v5` skill (the same approved v5 style as
`../OPERATOR-LAUNCHPAD`: silent cover still -> navy opener cards -> tutorial pages, navy caption pill, Sage's
Australian VO, no music). Labels: series "7-DAY DEAL CYCLE", lesson label "7-Day Deal Cycle · Day 0N", cover pill "DAY 0N".

| Day | Lesson | Folder | Status |
| --- | --- | --- | --- |
| 1 | Define Your Property Buy Box | `day-01-property-buy-box/` | v1 delivered: `deliverables/7-day-deal-cycle-day-01-v1.mp4` (11:29) |
| 2 | Choose Your Target Market | `day-02-target-market/` | v1 delivered: `deliverables/7-day-deal-cycle-day-02-v1.mp4` (9:30) |
| 3 | Build Your First Shortlist | `day-03-first-shortlist/` | v3 delivered: `deliverables/7-day-deal-cycle-day-03-v3.mp4` (10:27), opener cards fixed (text spilled out in v1/v2); Daniel/Dominic note removed (v1 keeps it) |
| 4 | Analyse Your Priority Property | `day-04-preliminary-analysis/` | v3 delivered: `deliverables/7-day-deal-cycle-day-04-v3.mp4` (11:42), opener card says "renovation" (v2 "reno"); opener cards fixed (v1 text spilled out); two Daniel/Dominic notes removed |
| 5 | Speak With an Agent | `day-05-speak-with-an-agent/` | v2 delivered: `deliverables/7-day-deal-cycle-day-05-v2.mp4` (12:17), Prepare/Ask/Record/Act chips centred; v1 (12:17) has them off-centre top-left; paragraphs 12-14 from the retake |
| 6 | Complete a Feasibility | `day-06-complete-a-feasibility/` | v2 delivered: `deliverables/7-day-deal-cycle-day-06-v2.mp4` (11:41), step 10 cards redesigned (shorter, hue accent bar, no 1/2/3); v1 kept; captions show the example figures as numerals |
| 7 | Review and Set Your 30-Day Target | `day-07-review-and-30-day-target/` | v2 delivered: `deliverables/7-day-deal-cycle-day-07-v2.mp4` (10:36), opener card title fixed (v1 text spilled out) |

`deliverables/` holds every delivered render and cover; never overwrite a render, use a new version number.
`Master Deliverables/` holds only the current set: the seven videos, their covers, and the welcome and complete covers.

## 2026-11-23: new covers (dynamic composition), videos re-covered

Every cover was remade with the dynamic composition of `px5-cover.mjs` (each its own panel shape, heading, rings,
connectors and hero; settings in each `cover/cover-v*.json`). New current videos: Day 01 v2, Day 02 v2, Day 03 v4,
Day 04 v4, Day 05 v3, Day 06 v3, Day 07 v3. In each, only the opening cover changed: the first ~14-16 s were
re-rendered with the new `assets/images/cover-still.png` (old still kept as `cover-still-pre-2026-11-23.png`),
encoded with the original's x264 settings and joined to the previous delivered version at its first keyframe after
the cover. After the join every video packet and the whole audio track are byte-identical to that version; SPS/PPS,
frame count and duration identical; full decode clean; re-rendered frames before the join 51.8-52.6 dB PSNR.
The deliverable cover PNGs (days, welcome, complete) were replaced; earlier covers stay in each `cover/` folder.

## Making the next day

1. `npm run new-video -- day-0N-<name>` and move the folder in here (the folder name has spaces: quote the path).
2. Copy the recording into `source/`, the script into `script/original/`, one caption file per paragraph into `script/`.
3. Voice: `px5-scenes.py` (scene-by-scene alignment, DROPOUT check, script diff), then `px5-voice.py`
   (`--land "<first words of chapter 1>=5.25"`, plus `--pause "<last words before a chapter>=1.4"` where a chapter starts
   mid-scene). Tell the user at once if a dropout or a missing paragraph needs a HeyGen retake.
4. Cover: copy Day 01's `cover/cover.json`, change pill, title, desc, panel, rings, features; `px5-cover.mjs`.
5. Plan, build, snapshots, render, px-audit, whisper check of the final render. See
   `.claude/skills/proptix-editing-v5/SKILL.md` and `../OPERATOR-LAUNCHPAD/README.md`.

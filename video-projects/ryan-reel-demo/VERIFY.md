# VERIFY: ryan-reels demo (2026-11-28)

Built in one run with the ryan-reels skill: prep-reel -> reel-plan.json -> build-reel (dry clean) -> qa-reel -> render -> qa-reel --render.

- Source: Classic's cleaned cut (../ryan-full-edit/work/raw.clean.mp4, linked) + its fixed transcript. The raw export and its
  project copies were removed on 2026-11-27 (owner cleanup), so the reel uses the cut that already has silences and mistakes out.
- Cut (work/reel.json): 5 lines in his order (proof, status, all AI, realism, prompt), 14 ranges, 47.97 s + 3 s hold = 50.9 s.
- Bubble: crop 148 at 864,415 (same as Classic); rounded square -> circle at 18.87 s -> rounded square at 35.33 s (the cut joins
  land in Classic's circle stretch and back); the mask switches on those frames.
- Beats: hook, counter ($500, white flash), progress, compare, phones (gold exit), checks, callout, prompt, end card. Each format once.
- qa-reel (build): 0 errors, 0 warnings (dry run clean, formats, opening, pacing, exits, ending, sound, bubble, numbers, layout
  inspect, safe areas, lint 0/0, preflight). Fixed on the way: overlays moved into the app-card zone (they covered the captions),
  the prompt kicker's unsized icon (pushed the bar down), mid-sentence capitals at pause joins, the headline hidden under takeovers.
- Render renders/ryan-reel-demo-draft.mp4: 1080x1920, 50.90 s; qa-reel --render: no black/white frames, no pops, every takeover
  has content, -14.3 LUFS, -1.7 dBTP. Watched the 2 fps strips end to end. Measured, not listened to.

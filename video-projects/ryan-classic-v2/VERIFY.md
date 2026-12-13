# VERIFY: ryan-classic-v2 ("Classic v2")

Blind test of the `ryan-skills` skill: workflow steps 4-10 run from the skill's docs only (SKILL.md,
classic-recipe.md, plan-format.md, sound-map.md, teardown.md, the scripts). Steps 1-3 (transcribe, cut silences,
cut mistakes) were already done; inputs were `work/raw.clean.mp4` (linked), `work/source.mistakes-transcript.json`,
`work/source.mistakes-edl.json`, `work/CUT-REVIEW.md`, `work/approved-cuts.json`, and the result media
`assets/media/clip1-4.mp4`, `still1.png`, `still2.png` (linked). Nothing from video-projects/ryan-full-edit was opened
beyond those links. Nothing under `.claude/skills` or `.agents/skills` was changed.

## Deliverable

- `renders/classic-v2.mp4`: 465.20 s (7:45.2), H.264 1920x1080 30 fps, Apple AAC 192k 48 kHz stereo, 126.6 MB.
- `renders/classic-v2-render.mp4`: the HyperFrames render before the AAC remux (`--quality standard`).
- Loudness of the delivered file (ffmpeg ebur128): -14.3 LUFS integrated, true peak -2.3 dBTP, LRA 7.2 LU.

## Steps run (local clock, 2026-11-28 PST)

| Step | What | Result | Time |
| --- | --- | --- | --- |
| 4 Prep | `work/prep.json` (spell Vidora/Vidura/Fedora/Vedora/Viddora -> Vidorra; merge "at clip one" -> @clip1, "at character" -> @character), `prep-ryan.mjs` | screen 1024x576 + 5.6 s hold, plan duration 465.2 s; ring box 862,414 151x150, cam crop 148 px at 864,415; rounded square, circle at 95.9 s, rounded square at 225.8 s; captions: 3x @clip1, 1x @character, 5 spellings, 7 joins, 4 caps, 1 join stop; screen.crop 0,0,852,479 | 25 s run (04:41) |
| 4 Look | `work/prep-check.png` | blue crop stops above the burned captions and left of the bubble; red box sits on the lime ring | |
| 5-6 Beats + plan | transcript read in full, result clips identified from frame strips (clip1/2 + still2 = bedroom grey tee, clip3/4 + still1 = night street black dress), app frames at each pin time, `ryan-plan.json` | 24 beats, 8 in the first minute | ~6 min (to 04:47) |
| 7 Dry run | `build-ryan.mjs --dry` | no warnings on the first try | |
| 8 Build + QA | build, `qa-ryan.mjs` | mix -14.3 LUFS / -2.4 dBTP; QA 0 errors, 1 warning (S1 hub ring) | ~2 min |
| 8 Extra look | own snapshots of every beat's filled-in state (`work/look/later-sheet.png`) | found the checks clip going black after 6 s (see Fixes); fixed, rebuilt, re-QA 0 errors | ~3 min (to 04:52) |
| 9 Render | `npx hyperframes render . -o renders/classic-v2-render.mp4 --quality standard` | 13,956 frames, 6 min 31 s | 04:52-04:58 |
| 9 Remux | `ffmpeg -i renders/classic-v2-render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac_at -b:a 192k -ar 48000 -movflags +faststart -shortest renders/classic-v2.mp4` | 3 s | |
| 10 Render QA | `qa-ryan.mjs --render renders/classic-v2.mp4` | 0 errors, 1 warning (same S1) | 1.5 min (05:00) |

## Beat list (resolved times; anchor = the plan's spoken phrase)

| Time | Len | Tier | Type | Fired by | On screen |
| --- | --- | --- | --- | --- | --- |
| 0:00.00 | 1.6 | takeover | hook | cold open, until "Ryan" | clip3, clip1, clip4, clip2 swaps |
| 0:01.62 | 1.7 | takeover | title | "Ryan" | AI UGC CREATOR / RYAN, 4 cards, white-flash exit |
| 0:05.70 | 5.2 | takeover | counter | "Today"; count on "almost $500" | TODAY · NOV 24, $0 -> $500, IN COMMISSION on "commission", BRAND NEW ACCOUNT on "brand new account", flash exit |
| 0:10.90 | 7.9 | overlay | progress | "I'm a silver creator" | Silver -> Gold, 2 WEEKS IN on "two weeks ago", $30 TO GO on "$30 away", gold lights on "gold" |
| 0:19.78 | 3.7 | takeover | compare | "any slideshows, organic posting" | Slideshows X on "slideshows", Organic posting (REC) X on "posting" |
| 0:23.44 | 3.1 | takeover | phones | "all AI content, 8 to 15 second videos" | gold phone, ALL AI CONTENT badge, 8s-15s slider on "8 to 15" |
| 0:27.37 | 19.9 | overlay | timeline | "a little bit about myself" | About Ryan / From code to content: Amazon Robotics (9 YRS, Prime Day service), Cybersecurity (3 YRS), E-commerce (~4 YRS), AI content (6-7 MO), each on its word |
| 0:48.62 | 6.0 | takeover | chapters | "I'm gonna break down... what I do, what I look for, how to go about it" | RYAN'S / MY AI UGC WORKFLOW, 3 cards on their phrases |
| 1:14.34 | 8.8 | pin | callout | "application called Vidorra" | VIDORRA / vidorra.io + arrow to the URL bar |
| 1:23.20 | 8.2 | takeover | hub | "They have everything from daily virals to TikTok posting... content calendar... all in one" | 3 features on their words, merge + ALL IN ONE on "all in one", gold exit |
| 1:42.98 | 6.3 | pin | section | "number one, motion control" | 01 MOTION CONTROL |
| 1:58.80 | 10.2 | pin | callout | "I would suggest to make a character" | MAKE YOUR OWN CHARACTER |
| 2:20.32 | 6.9 | pin | callout | "So cute..." (the example plays) | MOTION SWAP EXAMPLE / playing with its own audio |
| 2:57.66 | 5.2 | pin | callout | "was in my room... I just created the scene" | FILMED IN MY ROOM (added; not in Classic's list) |
| 3:07.10 | 13.7 | overlay | checks | "the realism outside... the shadow... the store sign... person in here... car... absolutely incredible" | street clip framed in gold, 4 ticks on their words, ABSOLUTELY INCREDIBLE stamp |
| 3:33.84 | 8.3 | pin | section | "So that's step one. Choose a clip." | STEP 1 · CHOOSE A CLIP |
| 4:35.58 | 11.1 | pin | callout | "it says sent, and within two seconds" | SENT WITHIN 2 SECONDS |
| 5:02.34 | 10.5 | overlay | prompt | "And in the directions... replace the person in @clip1... with @character" | prompt typed word by word, gold token chips, 2 notes |
| 6:05.21 | 6.5 | pin | callout | "wear it" | WEAR IT (added; not in Classic's list) |
| 6:31.43 | 4.4 | pin | callout | "all of your characters are saved" | CHARACTERS SAVED |
| 6:35.81 | 8.6 | takeover | vault | "a basically roster of AI characters, scenes, products, and images... use lifetime" | 4 tiles on their words, USE LIFETIME lock, gold exit |
| 7:16.03 | 5.6 | overlay | tip | "but something similar. So jacket for jacket, hoodie for hoodie, t-shirt for t-shirt" | 3 rows checked on their pairs |
| 7:26.58 | 4.2 | pin | callout | "about a minute to a minute and 20 seconds" | ABOUT 1 MIN TO 1:20 |
| 7:39.73 | 5.5 | pin | endslate | after "a character that you made." +0.3 | MY AI UGC WORKFLOW / THANKS FOR WATCHING, fade to black |

Numbers on screen vs speech (checked by hand; QA C9 only covers counters): $500 = "$500"; NOV 24 = "November
24th"; 2 weeks = "two weeks"; $30 = "$30"; 8s/15s = "8 to 15"; 9/3/~4 YRS = "nine years"/"three years"/"almost four
years"; 6-7 MO = "six to seven months"; 01 = "number one"; Step 1 = "step one"; 2 seconds = "two seconds"; 1 min to
1:20 = "a minute to a minute and 20 seconds". The phones slider's running clock (0:08-0:15) is a display of that range.

## QA (qa-ryan.mjs)

- After the build (and again after the fix): 0 errors, 1 warning: `[S1] #b9-hp shows from its beat's start (83.20 s)
  until its animation at 91.10 s` (the hub's pulse ring; the QA text says Classic has the same).
- After the render: 0 errors, the same 1 warning. R0 duration 465.20 s; R1 no black frames; R2 no stray white frames
  (2 planned flashes); R3 no one-frame pops; R4 every takeover has content; R5 true peak -2.3 dBFS, -14.3 LUFS;
  K1 preflight passed; K2 lint 0 errors (1 file-size warning, expected); C10 no text spills at 48 times.

## Fixes made in the project (skill untouched)

1. **Checks overlay showed an empty (black) clip frame from ~193 s to 200.8 s.** The result clips are 6.0 s; the
   checks overlay is 13.7 s, and the video ends mid-overlay. Not flagged by the builder, the dry run or the QA (R4
   only checks takeovers; the beat sheet frame is taken 1.6 s in). Fix: `assets/media/street-long.mp4` = clip3
   crossfaded (0.4 s) into clip4 and eased to 0.83x speed, 14.03 s; the checks beat points at it. Verified with
   snapshots at 188.5, 193.6, 196.5 and 200.4 s (`work/look/checks-sheet.png`).

## What was looked at (frames, by eye)

- `work/prep-check.png`; result clip strips (`work/look/clips.png`, `stills.png`); cropped app frames at every
  pin time (`work/look/frames.png`).
- `work/qa/beats-sheet.png` (24 frames) and my own snapshots of the filled-in states (`work/look/later-sheet.png`:
  counter landed, progress full, both X stamps, slider, all 4 timeline nodes, 3 chapter cards, hub merge, checks
  with stamp, typed prompt + notes, full vault, 3 tip rows, end slate).
- Render transition sheets: 03 title-out (light leak -> white flash -> app), 05 counter-out (flash -> progress
  card), 09 compare-out (drop -> gold phone rises), 17 hub-out (gold streaks), 23 vault-out (gold streaks),
  26 endslate-in (dim + blur). 2 fps strips 01, 02, 03, 13, 20 (first minute, timeline build, chapters, prompt
  typing, ending fade).

Seen and accepted (minor, builder behaviour): at the hub and vault gold exits the caption pill fades back in
~0.1 s (3 frames) before the takeover is gone, so a faint caption shows over the dark scene; the last caption
("a character that you made.") stays ~0.4 s into the end slate dim.

## Not done / not verified

- **Not watched in real time and not listened to.** Audio is measured only (loudness, true peak, cue list in
  `work/cues.json`: 104 sounds, 9 reference bubble pops, no zips, 1 riser into the counter's flash). Audio joins
  at the 7 cut points were not auditioned in this run.
- HyperFrames Studio was not opened; the page was checked with `hyperframes snapshot --describe false` frames.
- Caption words that may be mishearings, left as transcribed (not checked by ear): "AIGC" (6:53, maybe "AI UGC"),
  "see in the car that's going pretty crazy" (1:01), "recreate it in chat" (2:05).
- The plain word "character" is gold in 12 captions (see Known issues).

## Known issues for the owner

- Captions: the keyword "@character" also tints every plain "character" gold (the builder's keyword match strips
  the "@"). Left as is because the same prep config is the skill's own example.
- The progress card lights the gold coin on "gold" although he says he is still $30 away (the reference does
  this; kept).
- Two callouts were added beyond Classic's list: 2:57 "Filmed in my room" and 6:05 "Wear it" (claims / a named
  feature in otherwise pin-free stretches).

## Comparison with Classic (main session, 2026-11-28)
- Same cut, so the timelines line up: 76.8 % of frames are the same picture as Classic.mp4 (>= 35 dB PSNR); the rest
  differ only inside designed beats (wording, clip choice, a hub that ends ~1 s earlier, a pill position, 2 extra callouts).
- Beat-by-beat sheet checked by eye (v2 vs Classic at 24 moments): same 22 formats in the same order, same look, motion,
  placement, bubble, captions and end slate.
- To check with the owner: the "Filmed in my room" callout at 2:57 (he says "this was in my room... I just created the
  scene"); "character" turns gold in captions because the "@character" keyword matches without "@" (Classic does the same).
- The agent's "clip goes black" finding is a snapshot artefact: in renders a short clip FREEZES on its last frame (Classic's
  checks clip is frozen 194.9-200.9 s). Its 14 s chained clip here keeps it moving. qa-ryan now reports freezes (C13).

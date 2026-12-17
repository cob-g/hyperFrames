# Cue sheet: Proptix Operator, Lesson 01

Every music and sound cue with its timecode (mm:ss:ff at 30 fps, timeline of the delivered file).
Sound times are the visual hit each sound serves; the sound's own peak sits 1.5 frames earlier.
Levels are the clip gains in the FilmCraft project (`work/fc/proptix-lesson01-v1.fcproj`) before the master stage.

## Music

Track: `audio/music/alex-morgan-tech-circuit-data-stream-578473.mp3` (client-supplied, 108.8 bpm measured, 2.205 s bars), cut on bar lines with 60 ms equal-power crossfades. Clip gain -9.0 dB, ducked 10 dB under every narration phrase (350 ms down, 450 ms up), 3 dB dip at 3 kHz.

| Timecode | Cue | Detail |
|---|---|---|
| 00:00:00 | Ambient pad (cold open) | quiet synthesised pad under the page glide, into the riser |
| 00:08:08 | Music: bars 0 to 34 | track 0.01-74.98 s |
| 01:23:07 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 02:16:05 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 03:09:03 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 04:02:00 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 04:54:28 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 05:47:26 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 06:40:23 | Music: bars 10 to 34 | track 22.06-74.98 s |
| 07:33:21 | Music: bars 10 to 20 | track 22.06-44.11 s |
| 07:55:22 | Music: bars 34 to end | track 74.98-83.28 s |
| 03:25:02 | Thinner bed (S06-S08) | low-pass 1.1 kHz, -2 dB, until 05:15:26 |
| 06:34:16 | Pad only (S11) | low-pass 380 Hz, -7 dB, until 07:13:27 |
| 07:13:27 | Bed returns and lifts (S12) | +1.5 dB until the ending |
| 07:55:22 | The track's own ending (S12-S13) | resolves at 08:04:01 |
| 08:04:00 | Fade to silence | ends on the last frame |
| 00:51:12 | Drop-out for a 'not' gag (S02) | silent until the downbeat at 00:54:17 |
| 02:03:08 | Drop-out for a 'not' gag (S03) | silent until the downbeat at 02:07:10 |
| 02:37:22 | Drop-out for a 'not' gag (S04) | silent until the downbeat at 02:40:13 |
| 02:46:19 | Drop-out for a 'not' gag (S05) | silent until the downbeat at 02:49:07 |
| 04:23:00 | Drop-out for a 'not' gag (S07) | silent until the downbeat at 04:26:08 |
| 05:44:14 | Drop-out for a 'not' gag (S09) | silent until the downbeat at 05:50:02 |
| 07:30:14 | Drop-out for a 'not' gag (S12) | silent until the downbeat at 07:33:21 |

## Sound effects

All synthesised for this lesson (see `audio/CREDITS.md`). Accents (whooshes, swish, swipe, stamp, chime, soft hit, sub drop) are at least 1 s apart and never peak on a key word (checked by `work/scripts/build-cues.py`).

| # | Timecode | Scene | Sound | Level (dB) | Track | What it marks | Word |
|---|---|---|---|---|---|---|---|
| 1 | 00:00:02 | S00 | ambient-pad | -27 | A3 | S00 quiet ambient bed under the glide, fades into the riser |  |
| 2 | 00:00:13 | S00 | swish-up | -17 | A4 | S00 navigation bar lifts off the page (swish peaks as it rises) |  |
| 3 | 00:00:22 | S00 | pop-e5 | -20 | A4 | S00 headline line 1 lifts |  |
| 4 | 00:00:27 | S00 | pop-a5 | -20 | A5 | S00 headline line 2 lifts |  |
| 5 | 00:01:06 | S00 | glass-tap | -22 | A4 | S00 subline lifts |  |
| 6 | 00:01:18 | S00 | pop-cs5-left | -19 | A4 | S00 'Try For Free' lifts (left) |  |
| 7 | 00:01:22 | S00 | pop-e5-right | -19 | A5 | S00 'Request A Demo' lifts (right) |  |
| 8 | 00:02:09 | S00 | sub-drop | -15 | A4 | S00 hero card lifts (low whoomp) |  |
| 9 | 00:03:14 | S00 | digital-shimmer | -24 | A4 | S00 hero card settles into its hover |  |
| 10 | 00:08:08 | S00 | riser | -19 | A4 | S00 riser into title |  |
| 11 | 00:08:08 | S00 | soft-hit | -14 | A5 | S00 title hit: Welcome to Operator |  |
| 12 | 00:10:20 | S01 | chime | -16 | A3 | S01 chapter chime (cut to the desk) | gap after 'Operator.' |
| 13 | 00:16:23 | S01 | pop | -19 | A3 | S01 card: First pipeline | first |
| 14 | 00:19:11 | S01 | pop | -19 | A3 | S01 card: Existing opportunity | existing |
| 15 | 00:22:12 | S01 | pop | -18 | A3 | S01 cards merge: Same goal | same |
| 16 | 00:23:08 | S01 | whoosh-b | -21 | A3 | S01 cut to the icons |  |
| 17 | 00:24:23 | S01 | pop | -19 | A3 | S01 icon: Direction | direction |
| 18 | 00:25:28 | S01 | pop | -19 | A3 | S01 icon: Next decision | next decision |
| 19 | 00:27:12 | S01 | pop | -19 | A3 | S01 icon: Support | support |
| 20 | 00:29:12 | S01 | whoosh-a | -21 | A3 | S01 back to the desk |  |
| 21 | 00:31:00 | S01 | whoosh-b | -19 | A3 | S01 preview flash 04 How it works | p1_how |
| 22 | 00:33:12 | S01 | whoosh-b | -19 | A3 | S01 preview flash 09 What we expect | p1_expect |
| 23 | 00:36:09 | S01 | whoosh-b | -19 | A3 | S01 preview flash 11 Your first action | p1_firstaction |
| 24 | 00:39:15 | S01 | whoosh-a | -21 | A3 | S01 form slides in |  |
| 25 | 00:39:28 | S01 | pop | -24 | A3 | S01 form field 1 fills | start from zero |
| 26 | 00:40:06 | S01 | pop | -24 | A3 | S01 form field 2 fills | start from zero |
| 27 | 00:40:13 | S01 | pop | -24 | A3 | S01 form field 3 fills | start from zero |
| 28 | 00:40:20 | S01 | pop | -24 | A3 | S01 form field 4 fills | start from zero |
| 29 | 00:43:06 | S01 | whoosh-b | -21 | A3 | S01 back to the desk |  |
| 30 | 00:46:23 | S01 | pop | -17 | A3 | S01 corner checklist appears | what matters next |
| 31 | 00:47:10 | S02 | chime | -16 | A3 | S02 chapter chime | pause before 'The Operator' |
| 32 | 00:47:16 | S02 | key-4 | -21 | A4 | S02 bubble typing |  |
| 33 | 00:47:17 | S02 | key-5 | -21 | A5 | S02 bubble typing |  |
| 34 | 00:47:19 | S02 | key-0 | -21 | A4 | S02 bubble typing |  |
| 35 | 00:47:21 | S02 | key-1 | -21 | A5 | S02 bubble typing |  |
| 36 | 00:47:22 | S02 | key-2 | -21 | A4 | S02 bubble typing |  |
| 37 | 00:47:24 | S02 | key-3 | -23 | A5 | S02 bubble typing |  |
| 38 | 00:47:26 | S02 | key-4 | -21 | A4 | S02 bubble typing |  |
| 39 | 00:47:27 | S02 | key-5 | -21 | A5 | S02 bubble typing |  |
| 40 | 00:47:29 | S02 | key-0 | -21 | A4 | S02 bubble typing |  |
| 41 | 00:48:01 | S02 | key-1 | -21 | A5 | S02 bubble typing |  |
| 42 | 00:48:02 | S02 | key-2 | -23 | A4 | S02 bubble typing |  |
| 43 | 00:48:04 | S02 | key-3 | -21 | A5 | S02 bubble typing |  |
| 44 | 00:48:06 | S02 | key-4 | -21 | A4 | S02 bubble typing |  |
| 45 | 00:48:07 | S02 | key-5 | -21 | A5 | S02 bubble typing |  |
| 46 | 00:48:09 | S02 | key-0 | -21 | A4 | S02 bubble typing |  |
| 47 | 00:48:11 | S02 | key-1 | -21 | A5 | S02 bubble typing |  |
| 48 | 00:48:12 | S02 | key-2 | -21 | A4 | S02 bubble typing |  |
| 49 | 00:48:14 | S02 | key-3 | -23 | A5 | S02 bubble typing |  |
| 50 | 00:48:16 | S02 | key-4 | -21 | A4 | S02 bubble typing |  |
| 51 | 00:48:17 | S02 | key-5 | -21 | A5 | S02 bubble typing |  |
| 52 | 00:48:19 | S02 | key-0 | -23 | A4 | S02 bubble typing |  |
| 53 | 00:48:21 | S02 | key-1 | -21 | A5 | S02 bubble typing |  |
| 54 | 00:48:22 | S02 | key-2 | -21 | A4 | S02 bubble typing |  |
| 55 | 00:48:24 | S02 | key-3 | -21 | A5 | S02 bubble typing |  |
| 56 | 00:48:26 | S02 | key-4 | -21 | A3 | S02 bubble typing |  |
| 57 | 00:48:27 | S02 | key-5 | -21 | A4 | S02 bubble typing |  |
| 58 | 00:48:29 | S02 | key-0 | -21 | A3 | S02 bubble typing |  |
| 59 | 00:51:13 | S02 | pop | -16 | A3 | S02 gag: playlist slams in |  |
| 60 | 00:53:12 | S02 | click | -21 | A3 | S02 cursor deletes the playlist |  |
| 61 | 00:53:14 | S02 | swipe | -14 | A4 | S02 gag swiped away (6 frames) | after 'content' |
| 62 | 00:55:18 | S02 | whoosh-a | -21 | A3 | S02 cut to the tilted product macro |  |
| 63 | 00:55:29 | S02 | pop | -19 | A3 | S02 tag: Strategy | p2_strategy |
| 64 | 00:57:07 | S02 | pop | -19 | A3 | S02 tag: Opportunities | p2_opps |
| 65 | 00:59:18 | S02 | pop | -19 | A3 | S02 tag: Rhythm | p2_rhythm |
| 66 | 01:00:21 | S02 | whoosh-b | -21 | A3 | S02 cut to the three strips |  |
| 67 | 01:02:15 | S02 | pop | -19 | A3 | S02 strip: Clarity | p2_clarity |
| 68 | 01:03:21 | S02 | pop | -19 | A3 | S02 strip: Action | p2_action |
| 69 | 01:05:01 | S02 | pop | -19 | A3 | S02 strip: Evidence | p2_evidence |
| 70 | 01:05:20 | S02 | stamp | -15 | A3 | S02 evidence strip stamped | after 'evidence' |
| 71 | 01:10:21 | S02 | whoosh-a | -22 | A3 | S02 definition wipe: Action | peak before the word |
| 72 | 01:14:24 | S02 | whoosh-a | -22 | A3 | S02 definition wipe: Evidence | peak before the word |
| 73 | 01:21:05 | S02 | stamp | -15 | A3 | S02 evidence tray: document stamped | after 'felt' |
| 74 | 01:21:22 | S02 | pop | -18 | A3 | S02 decision card: Walking away from a deal: progress? | Some weeks |
| 75 | 01:23:01 | S02 | pop | -19 | A3 | S02 option: Progress a deal | progress a deal |
| 76 | 01:26:13 | S02 | pop | -19 | A3 | S02 option: Walk away | decide not to proceed |
| 77 | 01:28:04 | S02 | stamp | -14 | A3 | S02 decision answer stamps: Both count | Both |
| 78 | 01:31:08 | S03 | chime | -16 | A3 | S03 chapter chime | pause before 'By the end' |
| 79 | 01:33:27 | S03 | whoosh-b | -21 | A3 | S03 cut to the sidebar beside the laptop |  |
| 80 | 01:33:29 | S03 | pop | -24 | A4 | S03 five empty outcome slots | five things |
| 81 | 01:37:01 | S03 | pop | -19 | A3 | S03 outcome lands: Situation & strategy | p3_situation |
| 82 | 01:40:16 | S03 | tick | -22 | A3 | S03 profile check: reflected in Proptix | Proptix |
| 83 | 01:42:07 | S03 | whoosh-a | -25 | A3 | S03 camera angle change |  |
| 84 | 01:44:13 | S03 | pop | -19 | A3 | S03 outcome lands: One 90-day objective | p3_90 |
| 85 | 01:47:16 | S03 | pop | -19 | A3 | S03 outcome lands: Weekly rhythm | p3_weekly |
| 86 | 01:50:19 | S03 | whoosh-a | -25 | A3 | S03 camera angle change |  |
| 87 | 01:51:15 | S03 | pop | -19 | A3 | S03 outcome lands: Support route | p3_support |
| 88 | 01:55:18 | S03 | pop | -19 | A3 | S03 outcome lands: First action | p3_firstaction |
| 89 | 01:57:27 | S03 | pop-e5 | -23 | A3 | S03 action card: owner | owner |
| 90 | 01:58:24 | S03 | pop-a5 | -23 | A3 | S03 action card: date | date |
| 91 | 02:00:14 | S03 | tick | -23 | A3 | S03 outcome 1 turns into a check | complete |
| 92 | 02:00:17 | S03 | tick | -23 | A4 | S03 outcome 2 turns into a check | complete |
| 93 | 02:00:20 | S03 | tick | -23 | A5 | S03 outcome 3 turns into a check | complete |
| 94 | 02:00:23 | S03 | tick | -23 | A6 | S03 outcome 4 turns into a check | complete |
| 95 | 02:00:26 | S03 | tick | -23 | A7 | S03 outcome 5 turns into a check | complete |
| 96 | 02:02:26 | S03 | whoosh-b | -22 | A3 | S03 cut to the desk edge |  |
| 97 | 02:03:06 | S03 | sparkle | -20 | A3 | S03 gag: the '100% watched' trophy is offered | not simply |
| 98 | 02:04:15 | S03 | click | -20 | A3 | S03 gag: the cursor nudges the trophy |  |
| 99 | 02:05:08 | S03 | sub-drop | -17 | A3 | S03 gag: the trophy drops off the desk | after 'videos' |
| 100 | 02:07:03 | S03 | pop | -20 | A3 | S03 chip: Details current | current |
| 101 | 02:08:09 | S03 | pop | -20 | A3 | S03 chip: Plan clear | clear |
| 102 | 02:09:25 | S03 | whoosh-air | -18 | A3 | S03 speed streaks: move through quickly |  |
| 103 | 02:10:02 | S03 | pop | -22 | A4 | S03 corner checklist arrives |  |
| 104 | 02:10:19 | S03 | tick | -15 | A3 | S03 checklist box 1 ticks | after 'quickly' |
| 105 | 02:11:13 | S04 | chime | -16 | A3 | S04 chapter chime | pause before 'Your learning' |
| 106 | 02:12:02 | S04 | pop | -19 | A4 | S04 card: Learning | learning |
| 107 | 02:12:26 | S04 | pop | -21 | A4 | S04 tag: Property activity | property activity |
| 108 | 02:14:07 | S04 | pop | -19 | A3 | S04 card: Coaching | coaching |
| 109 | 02:15:15 | S04 | sparkle | -23 | A3 | S04 the line joins them | work together |
| 110 | 02:17:13 | S04 | glass-tap | -24 | A3 | S04 cards snap back together |  |
| 111 | 02:18:16 | S04 | whoosh-b | -22 | A3 | S04 cut: desk push-in |  |
| 112 | 02:18:16 | S04 | pop | -18 | A4 | S04 Proptix logo | Proptix |
| 113 | 02:20:26 | S04 | pop | -20 | A3 | S04 tag: strategy | p4_strategy |
| 114 | 02:21:15 | S04 | pop | -20 | A3 | S04 tag: opps | p4_opps |
| 115 | 02:22:13 | S04 | pop | -20 | A3 | S04 tag: analysis | p4_analysis |
| 116 | 02:23:04 | S04 | pop | -20 | A3 | S04 tag: plans | p4_plans |
| 117 | 02:23:23 | S04 | pop | -20 | A3 | S04 tag: actions | p4_actions |
| 118 | 02:24:27 | S04 | whoosh-a | -22 | A3 | S04 cut: learn / manage / ask |  |
| 119 | 02:24:29 | S04 | pop | -21 | A4 | S04 column: Learn the process | learning resources |
| 120 | 02:27:18 | S04 | pop | -22 | A3 | S04 column: Manage the work |  |
| 121 | 02:28:21 | S04 | pop | -21 | A3 | S04 column: Ask for support | live support |
| 122 | 02:30:02 | S04 | pop | -21 | A3 | S04 chip: membership | p4_membership |
| 123 | 02:31:24 | S04 | pop | -21 | A3 | S04 chip: decisionsw | p4_decisionsw |
| 124 | 02:32:25 | S04 | pop | -21 | A3 | S04 chip: blockers | p4_blockers |
| 125 | 02:34:15 | S04 | whoosh-b | -24 | A3 | S04 cut: voice puck |  |
| 126 | 02:37:22 | S04 | pop-e5 | -18 | A3 | S04 gag: the same story, copy 1 | same story over and over |
| 127 | 02:38:01 | S04 | pop-a5 | -18 | A3 | S04 gag: the same story, copy 2 | same story over and over |
| 128 | 02:38:16 | S04 | pop-e5 | -18 | A3 | S04 gag: the same story, copy 3 | same story over and over |
| 129 | 02:38:27 | S04 | pop-a5 | -18 | A3 | S04 gag: the same story, copy 4 | same story over and over |
| 130 | 02:39:03 | S04 | pop-e5 | -18 | A3 | S04 gag: the same story, copy 5 | same story over and over |
| 131 | 02:39:08 | S04 | pop-a5 | -18 | A4 | S04 gag: the same story, copy 6 | same story over and over |
| 132 | 02:39:14 | S04 | swipe | -15 | A3 | S04 gag: the copies collapse into one record | after 'over' |
| 133 | 02:39:21 | S04 | pop | -19 | A3 | S04 property record card |  |
| 134 | 02:40:07 | S04 | digital-shimmer | -24 | A3 | S04 the record is reviewed (scan) | review |
| 135 | 02:42:10 | S04 | pop | -20 | A3 | S04 chip: Updated | current |
| 136 | 02:44:13 | S04 | glass-tap | -21 | A3 | S04 more records stack behind | real property records |
| 137 | 02:45:26 | S04 | pop | -20 | A3 | S04 chip: Support | ask for support |
| 138 | 02:46:20 | S05 | chime | -16 | A3 | S05 chapter chime | pause before 'This Launch' |
| 139 | 02:46:20 | S05 | pop-a5 | -15 | A4 | S05 gag: 7-DAY CHALLENGE!!! slams in |  |
| 140 | 02:46:29 | S05 | glass-tap | -20 | A4 | S05 gag sticker: DAY 1 OF 7 |  |
| 141 | 02:47:04 | S05 | glass-tap | -20 | A5 | S05 gag sticker: NO DAYS OFF! |  |
| 142 | 02:48:03 | S05 | click | -21 | A4 | S05 gag: the cursor grabs the banner |  |
| 143 | 02:48:05 | S05 | swipe | -14 | A5 | S05 gag swiped away (6 frames) | before 'This' |
| 144 | 02:49:25 | S05 | whoosh-a | -22 | A3 | S05 the giant numbered list tilts in | five focused lessons |
| 145 | 02:49:25 | S05 | pop | -25 | A4 | S05 list row 1 (ghost) |  |
| 146 | 02:49:27 | S05 | pop | -25 | A5 | S05 list row 2 (ghost) |  |
| 147 | 02:49:29 | S05 | pop | -25 | A6 | S05 list row 3 (ghost) |  |
| 148 | 02:50:01 | S05 | pop | -25 | A4 | S05 list row 4 (ghost) |  |
| 149 | 02:50:03 | S05 | pop | -25 | A3 | S05 list row 5 (ghost) |  |
| 150 | 02:51:26 | S05 | pop | -19 | A3 | S05 lesson lands: 1 Welcome to Operator | p5_first |
| 151 | 02:52:20 | S05 | pop-e5 | -20 | A3 | S05 pin: You are here | you are here |
| 152 | 02:57:05 | S05 | pop | -19 | A3 | S05 lesson lands: 2 Confirm your strategy | p5_confirm |
| 153 | 03:01:22 | S05 | pop | -19 | A3 | S05 lesson lands: 3 90-day execution plan | p5_90 |
| 154 | 03:05:10 | S05 | pop | -19 | A3 | S05 lesson lands: 4 Orbit | p5_orbit |
| 155 | 03:09:22 | S05 | pop | -19 | A3 | S05 lesson lands: 5 Activate | p5_activate |
| 156 | 03:11:19 | S05 | whoosh-a | -25 | A3 | S05 camera eases back |  |
| 157 | 03:13:28 | S05 | whoosh-b | -24 | A3 | S05 the whole list in view | These lessons |
| 158 | 03:14:12 | S05 | sparkle | -22 | A3 | S05 the framework outline draws |  |
| 159 | 03:14:27 | S05 | pop | -21 | A4 | S05 label: Framework | framework |
| 160 | 03:15:15 | S05 | key-1 | -21 | A3 | S05 bubble typing |  |
| 161 | 03:15:17 | S05 | key-2 | -21 | A4 | S05 bubble typing |  |
| 162 | 03:15:19 | S05 | key-3 | -23 | A3 | S05 bubble typing |  |
| 163 | 03:15:20 | S05 | key-4 | -21 | A4 | S05 bubble typing |  |
| 164 | 03:15:22 | S05 | key-5 | -23 | A3 | S05 bubble typing |  |
| 165 | 03:15:24 | S05 | key-0 | -21 | A4 | S05 bubble typing |  |
| 166 | 03:15:25 | S05 | key-1 | -21 | A3 | S05 bubble typing |  |
| 167 | 03:15:27 | S05 | key-2 | -21 | A4 | S05 bubble typing |  |
| 168 | 03:15:29 | S05 | key-3 | -21 | A3 | S05 bubble typing |  |
| 169 | 03:16:00 | S05 | key-4 | -23 | A4 | S05 bubble typing |  |
| 170 | 03:16:02 | S05 | key-5 | -21 | A3 | S05 bubble typing |  |
| 171 | 03:16:04 | S05 | key-0 | -21 | A4 | S05 bubble typing |  |
| 172 | 03:16:05 | S05 | key-1 | -21 | A3 | S05 bubble typing |  |
| 173 | 03:16:07 | S05 | key-2 | -21 | A4 | S05 bubble typing |  |
| 174 | 03:16:09 | S05 | key-3 | -23 | A3 | S05 bubble typing |  |
| 175 | 03:16:10 | S05 | key-4 | -21 | A4 | S05 bubble typing |  |
| 176 | 03:16:12 | S05 | key-5 | -21 | A3 | S05 bubble typing |  |
| 177 | 03:16:14 | S05 | key-0 | -21 | A4 | S05 bubble typing |  |
| 178 | 03:16:15 | S05 | key-1 | -21 | A5 | S05 bubble typing |  |
| 179 | 03:16:17 | S05 | key-2 | -21 | A4 | S05 bubble typing |  |
| 180 | 03:16:19 | S05 | key-3 | -21 | A5 | S05 bubble typing |  |
| 181 | 03:16:20 | S05 | key-4 | -23 | A4 | S05 bubble typing |  |
| 182 | 03:16:22 | S05 | key-5 | -21 | A5 | S05 bubble typing |  |
| 183 | 03:16:24 | S05 | key-0 | -21 | A4 | S05 bubble typing |  |
| 184 | 03:16:26 | S05 | whoosh-a | -22 | A3 | S05 cut: Launch and your deal, side by side |  |
| 185 | 03:16:29 | S05 | pop | -25 | A4 | S05 Launch node 1 |  |
| 186 | 03:17:01 | S05 | pop | -25 | A5 | S05 Launch node 2 |  |
| 187 | 03:17:03 | S05 | pop | -25 | A6 | S05 Launch node 3 |  |
| 188 | 03:17:05 | S05 | pop | -25 | A3 | S05 Launch node 4 |  |
| 189 | 03:17:07 | S05 | pop | -25 | A4 | S05 Launch node 5 |  |
| 190 | 03:17:13 | S05 | pop-e5 | -21 | A3 | S05 pin: You |  |
| 191 | 03:17:24 | S05 | pop | -23 | A3 | S05 the second track draws | waiting room |
| 192 | 03:20:07 | S05 | pop | -19 | A3 | S05 card: Opportunity | opportunity |
| 193 | 03:21:13 | S05 | whoosh-air | -24 | A3 | S05 the deal keeps moving | keep progressing |
| 194 | 03:22:28 | S05 | pop | -20 | A3 | S05 chip: Support | relevant support |
| 195 | 03:24:07 | S05 | tick | -22 | A3 | S05 Launch node 1 completes | complete Launch |
| 196 | 03:24:11 | S05 | tick | -22 | A4 | S05 Launch node 2 completes | complete Launch |
| 197 | 03:24:15 | S05 | tick | -22 | A5 | S05 Launch node 3 completes | complete Launch |
| 198 | 03:24:19 | S05 | tick | -22 | A6 | S05 Launch node 4 completes | complete Launch |
| 199 | 03:24:23 | S05 | tick | -22 | A3 | S05 Launch node 5 completes | complete Launch |
| 200 | 03:25:04 | S06 | chime | -16 | A4 | S06 chapter chime | pause before 'Orbit' |
| 201 | 03:26:05 | S06 | sparkle | -21 | A3 | S06 the Orbit ring draws | Orbit |
| 202 | 03:29:05 | S06 | digital-shimmer | -23 | A3 | S06 a light travels the ring: week after week |  |
| 203 | 03:30:25 | S06 | pop | -20 | A3 | S06 satellite: learning | p6_learning |
| 204 | 03:31:14 | S06 | pop | -20 | A3 | S06 satellite: live | p6_live |
| 205 | 03:32:10 | S06 | pop | -20 | A3 | S06 satellite: accountability | p6_accountability |
| 206 | 03:33:07 | S06 | pop | -20 | A3 | S06 satellite: coaching | p6_coaching |
| 207 | 03:34:00 | S06 | pop | -20 | A3 | S06 satellite: property | p6_property |
| 208 | 03:35:06 | S06 | key-2 | -21 | A3 | S06 bubble typing |  |
| 209 | 03:35:07 | S06 | key-3 | -21 | A4 | S06 bubble typing |  |
| 210 | 03:35:09 | S06 | key-4 | -21 | A3 | S06 bubble typing |  |
| 211 | 03:35:11 | S06 | key-5 | -21 | A4 | S06 bubble typing |  |
| 212 | 03:35:11 | S06 | glass-tap | -21 | A5 | S06 spokes: come together |  |
| 213 | 03:35:12 | S06 | key-0 | -23 | A3 | S06 bubble typing |  |
| 214 | 03:35:14 | S06 | key-1 | -21 | A4 | S06 bubble typing |  |
| 215 | 03:35:16 | S06 | key-2 | -23 | A3 | S06 bubble typing |  |
| 216 | 03:35:17 | S06 | key-3 | -21 | A4 | S06 bubble typing |  |
| 217 | 03:35:19 | S06 | key-4 | -21 | A3 | S06 bubble typing |  |
| 218 | 03:35:21 | S06 | key-5 | -21 | A4 | S06 bubble typing |  |
| 219 | 03:35:22 | S06 | key-0 | -21 | A3 | S06 bubble typing |  |
| 220 | 03:35:24 | S06 | key-1 | -21 | A4 | S06 bubble typing |  |
| 221 | 03:35:26 | S06 | key-2 | -21 | A3 | S06 bubble typing |  |
| 222 | 03:35:27 | S06 | key-3 | -23 | A4 | S06 bubble typing |  |
| 223 | 03:35:29 | S06 | key-4 | -21 | A3 | S06 bubble typing |  |
| 224 | 03:36:01 | S06 | key-5 | -21 | A4 | S06 bubble typing |  |
| 225 | 03:36:02 | S06 | key-0 | -21 | A3 | S06 bubble typing |  |
| 226 | 03:36:04 | S06 | key-1 | -21 | A4 | S06 bubble typing |  |
| 227 | 03:36:06 | S06 | key-2 | -21 | A3 | S06 bubble typing |  |
| 228 | 03:36:07 | S06 | key-3 | -21 | A4 | S06 bubble typing |  |
| 229 | 03:36:09 | S06 | key-4 | -21 | A3 | S06 bubble typing |  |
| 230 | 03:36:11 | S06 | key-5 | -21 | A4 | S06 bubble typing |  |
| 231 | 03:36:12 | S06 | key-0 | -21 | A3 | S06 bubble typing |  |
| 232 | 03:36:14 | S06 | key-1 | -21 | A4 | S06 bubble typing |  |
| 233 | 03:36:16 | S06 | key-2 | -23 | A3 | S06 bubble typing |  |
| 234 | 03:36:17 | S06 | key-3 | -21 | A4 | S06 bubble typing |  |
| 235 | 03:36:19 | S06 | key-4 | -21 | A3 | S06 bubble typing |  |
| 236 | 03:36:21 | S06 | key-5 | -21 | A4 | S06 bubble typing |  |
| 237 | 03:36:22 | S06 | key-0 | -21 | A3 | S06 bubble typing |  |
| 238 | 03:36:24 | S06 | key-1 | -21 | A4 | S06 bubble typing |  |
| 239 | 03:36:25 | S06 | whoosh-b | -22 | A5 | S06 cut: the desk |  |
| 240 | 03:36:26 | S06 | key-2 | -21 | A3 | S06 bubble typing |  |
| 241 | 03:38:05 | S06 | pop | -20 | A3 | S06 card: Resources (partly done) | every resource |
| 242 | 03:39:23 | S06 | pop-a5 | -18 | A3 | S06 chip: Participate | participate |
| 243 | 03:41:13 | S06 | whoosh-a | -22 | A3 | S06 cut: the fork |  |
| 244 | 03:41:13 | S06 | pop | -21 | A4 | S06 fork: You |  |
| 245 | 03:42:00 | S06 | pop | -21 | A3 | S06 fork: Need more opportunities? |  |
| 246 | 03:44:06 | S06 | pop | -21 | A3 | S06 fork: 7-day deal cycle |  |
| 247 | 03:46:00 | S06 | pop | -21 | A3 | S06 fork: Sourcing |  |
| 248 | 03:46:21 | S06 | pop | -21 | A3 | S06 fork: Analysis |  |
| 249 | 03:48:22 | S06 | whoosh-air | -26 | A3 | S06 camera moves to the lower branch |  |
| 250 | 03:49:04 | S06 | pop | -21 | A4 | S06 fork: Have a live property? |  |
| 251 | 03:51:01 | S06 | pop | -21 | A3 | S06 fork: Execution resources |  |
| 252 | 03:52:11 | S06 | pop | -21 | A3 | S06 fork: Matched to its stage |  |
| 253 | 03:52:21 | S06 | tick | -23 | A3 | S06 the current stage lights |  |
| 254 | 03:53:27 | S06 | whoosh-b | -22 | A3 | S06 cut: modules vs the next step |  |
| 255 | 03:54:24 | S06 | tick | -25 | A3 | S06 module box 1 ticked |  |
| 256 | 03:55:04 | S06 | tick | -25 | A4 | S06 module box 2 ticked |  |
| 257 | 03:55:13 | S06 | tick | -25 | A3 | S06 module box 3 ticked |  |
| 258 | 03:55:23 | S06 | tick | -25 | A4 | S06 module box 4 ticked |  |
| 259 | 03:56:02 | S06 | tick | -25 | A3 | S06 module box 5 ticked |  |
| 260 | 03:56:12 | S06 | tick | -25 | A4 | S06 module box 6 ticked |  |
| 261 | 03:56:20 | S06 | swish-up | -18 | A5 | S06 arrow: Next evidence-based step | after 'next' |
| 262 | 03:56:22 | S06 | tick | -25 | A3 | S06 module box 7 ticked |  |
| 263 | 03:58:19 | S06 | swipe | -16 | A3 | S06 the tick boxes fall away | not how many modules |
| 264 | 04:01:02 | S07 | chime | -16 | A3 | S07 chapter chime | pause before 'It's helpful' |
| 265 | 04:01:10 | S07 | key-0 | -21 | A4 | S07 bubble typing |  |
| 266 | 04:01:12 | S07 | key-1 | -21 | A5 | S07 bubble typing |  |
| 267 | 04:01:13 | S07 | key-2 | -21 | A4 | S07 bubble typing |  |
| 268 | 04:01:15 | S07 | key-3 | -21 | A5 | S07 bubble typing |  |
| 269 | 04:01:17 | S07 | key-4 | -21 | A4 | S07 bubble typing |  |
| 270 | 04:01:18 | S07 | key-5 | -23 | A5 | S07 bubble typing |  |
| 271 | 04:01:20 | S07 | key-0 | -21 | A4 | S07 bubble typing |  |
| 272 | 04:01:22 | S07 | key-1 | -21 | A5 | S07 bubble typing |  |
| 273 | 04:01:23 | S07 | key-2 | -21 | A4 | S07 bubble typing |  |
| 274 | 04:01:25 | S07 | key-3 | -21 | A5 | S07 bubble typing |  |
| 275 | 04:01:27 | S07 | key-4 | -21 | A4 | S07 bubble typing |  |
| 276 | 04:01:28 | S07 | key-5 | -23 | A5 | S07 bubble typing |  |
| 277 | 04:02:00 | S07 | key-0 | -21 | A4 | S07 bubble typing |  |
| 278 | 04:02:02 | S07 | key-1 | -21 | A5 | S07 bubble typing |  |
| 279 | 04:02:03 | S07 | key-2 | -21 | A4 | S07 bubble typing |  |
| 280 | 04:02:05 | S07 | key-3 | -21 | A5 | S07 bubble typing |  |
| 281 | 04:02:07 | S07 | key-4 | -21 | A4 | S07 bubble typing |  |
| 282 | 04:02:08 | S07 | key-5 | -23 | A5 | S07 bubble typing |  |
| 283 | 04:02:10 | S07 | key-0 | -21 | A4 | S07 bubble typing |  |
| 284 | 04:02:12 | S07 | key-1 | -21 | A5 | S07 bubble typing |  |
| 285 | 04:02:13 | S07 | key-2 | -23 | A4 | S07 bubble typing |  |
| 286 | 04:02:15 | S07 | key-3 | -21 | A5 | S07 bubble typing |  |
| 287 | 04:02:17 | S07 | key-4 | -21 | A3 | S07 bubble typing |  |
| 288 | 04:04:02 | S07 | whoosh-air | -22 | A3 | S07 three layers float apart | three different ideas |
| 289 | 04:06:09 | S07 | glass-tap | -21 | A3 | S07 rack focus: operator | p7_operator |
| 290 | 04:09:11 | S07 | pop | -21 | A3 | S07 chip: Support available | support available |
| 291 | 04:11:18 | S07 | glass-tap | -21 | A3 | S07 rack focus: launch | p7_launch |
| 292 | 04:14:15 | S07 | pop | -21 | A3 | S07 chip: Enterprise Circle | enterprise circle |
| 293 | 04:17:05 | S07 | glass-tap | -21 | A3 | S07 rack focus: stride | p7_stride |
| 294 | 04:17:06 | S07 | pop-e5 | -26 | A4 | S07 STRIDE letter 1 | STRIDE |
| 295 | 04:17:08 | S07 | pop-e5 | -26 | A5 | S07 STRIDE letter 2 | STRIDE |
| 296 | 04:17:10 | S07 | pop-e5 | -26 | A6 | S07 STRIDE letter 3 | STRIDE |
| 297 | 04:17:12 | S07 | pop-e5 | -26 | A3 | S07 STRIDE letter 4 | STRIDE |
| 298 | 04:17:14 | S07 | pop-e5 | -26 | A4 | S07 STRIDE letter 5 | STRIDE |
| 299 | 04:17:17 | S07 | pop-e5 | -26 | A5 | S07 STRIDE letter 6 | STRIDE |
| 300 | 04:20:17 | S07 | whoosh-b | -24 | A3 | S07 all three layers in view; headline |  |
| 301 | 04:23:06 | S07 | counter-ticks | -21 | A3 | S07 gag: progress bars race | These are not competing progress bars |
| 302 | 04:26:05 | S07 | soft-hit | -16 | A3 | S07 gag: the bars freeze | after 'bars' |
| 303 | 04:28:05 | S07 | pop | -20 | A3 | S07 tag: Operator, in Orbit | Operator in Orbit |
| 304 | 04:29:18 | S07 | pop | -20 | A3 | S07 card: Property A, under investigation | under investigation |
| 305 | 04:31:24 | S07 | pop | -20 | A3 | S07 card: Property B, moving toward delivery | moving toward delivery |
| 306 | 04:33:20 | S07 | whoosh-air | -24 | A3 | S07 cards move to centre |  |
| 307 | 04:35:11 | S07 | sparkle | -22 | A3 | S07 the realities become visible | visible |
| 308 | 04:37:19 | S07 | pop | -20 | A3 | S07 chip: Next action (A) | right next action |
| 309 | 04:37:23 | S07 | pop | -20 | A3 | S07 chip: Next action (B) |  |
| 310 | 04:38:23 | S08 | chime | -16 | A3 | S08 chapter chime | pause before 'Your Proptix workspace' |
| 311 | 04:42:15 | S08 | pop | -19 | A3 | S08 card: strategy | p8_strategy |
| 312 | 04:44:06 | S08 | pop | -19 | A3 | S08 card: outcome | p8_outcome |
| 313 | 04:45:15 | S08 | pop | -19 | A3 | S08 card: priorities | p8_priorities |
| 314 | 04:47:05 | S08 | pop | -19 | A3 | S08 card: opps | p8_opps |
| 315 | 04:49:05 | S08 | pop | -19 | A3 | S08 card: actions | p8_actions |
| 316 | 04:50:18 | S08 | whoosh-air | -22 | A3 | S08 the cards dock together | together |
| 317 | 04:51:25 | S08 | whoosh-b | -22 | A3 | S08 cut: profile and strategy |  |
| 318 | 04:53:08 | S08 | click | -18 | A3 | S08 captured (shutter) | captured |
| 319 | 04:53:08 | S08 | glass-tap | -20 | A4 | S08 capture flash |  |
| 320 | 04:53:22 | S08 | pop | -20 | A3 | S08 chip: Captured once | once |
| 321 | 04:54:21 | S08 | tick | -21 | A3 | S08 chip: Up to date |  |
| 322 | 04:55:06 | S08 | pop | -22 | A3 | S08 cut: each property (record slides in) |  |
| 323 | 04:57:14 | S08 | click | -22 | A3 | S08 tab: analysis | p8_analysis |
| 324 | 04:58:09 | S08 | click | -22 | A3 | S08 tab: documents | p8_documents |
| 325 | 04:59:05 | S08 | click | -22 | A3 | S08 tab: status | p8_status |
| 326 | 05:00:02 | S08 | click | -22 | A3 | S08 tab: milestone | p8_milestone |
| 327 | 05:01:15 | S08 | whoosh-b | -22 | A3 | S08 cut: the vague task |  |
| 328 | 05:02:24 | S08 | digital-shimmer | -22 | A3 | S08 the task rewrites itself | specific enough |
| 329 | 05:03:04 | S08 | pop | -21 | A4 | S08 chip: Owner |  |
| 330 | 05:03:08 | S08 | pop | -21 | A4 | S08 chip: Due date |  |
| 331 | 05:04:09 | S08 | tick | -21 | A3 | S08 Done when | completion |
| 332 | 05:05:27 | S08 | whoosh-a | -22 | A3 | S08 cut: tiles |  |
| 333 | 05:06:29 | S08 | pop | -23 | A3 | S08 dotted tile 'Coming' 1 | become available |
| 334 | 05:07:01 | S08 | pop | -23 | A4 | S08 dotted tile 'Coming' 2 | become available |
| 335 | 05:07:03 | S08 | pop | -23 | A3 | S08 dotted tile 'Coming' 3 | become available |
| 336 | 05:09:01 | S08 | sparkle | -23 | A3 | S08 the tiles connect | more connected |
| 337 | 05:11:05 | S08 | glass-tap | -23 | A3 | S08 a Coming tile pulses | not yet available |
| 338 | 05:12:04 | S08 | whoosh-b | -22 | A3 | S08 cut: the desk |  |
| 339 | 05:13:02 | S08 | pop | -20 | A3 | S08 chip: Current Proptix tools | current Proptix tools |
| 340 | 05:14:02 | S08 | pop | -22 | A3 | S08 corner checklist arrives |  |
| 341 | 05:14:20 | S08 | pop | -20 | A3 | S08 chip: Agreed support process | agreed support process |
| 342 | 05:15:20 | S08 | tick | -15 | A3 | S08 checklist box 2 ticks | after 'process' |
| 343 | 05:15:28 | S09 | chime | -16 | A4 | S09 chapter chime | pause before 'You don't need' |
| 344 | 05:16:05 | S09 | key-1 | -21 | A3 | S09 bubble typing |  |
| 345 | 05:16:07 | S09 | key-2 | -21 | A5 | S09 bubble typing |  |
| 346 | 05:16:08 | S09 | key-3 | -21 | A3 | S09 bubble typing |  |
| 347 | 05:16:10 | S09 | key-4 | -21 | A5 | S09 bubble typing |  |
| 348 | 05:16:12 | S09 | key-5 | -21 | A3 | S09 bubble typing |  |
| 349 | 05:16:13 | S09 | key-0 | -23 | A5 | S09 bubble typing |  |
| 350 | 05:16:15 | S09 | key-1 | -21 | A3 | S09 bubble typing |  |
| 351 | 05:16:17 | S09 | key-2 | -21 | A5 | S09 bubble typing |  |
| 352 | 05:16:18 | S09 | key-3 | -21 | A3 | S09 bubble typing |  |
| 353 | 05:16:20 | S09 | key-4 | -21 | A5 | S09 bubble typing |  |
| 354 | 05:16:22 | S09 | key-5 | -21 | A3 | S09 bubble typing |  |
| 355 | 05:16:23 | S09 | key-0 | -21 | A5 | S09 bubble typing |  |
| 356 | 05:16:25 | S09 | key-1 | -21 | A3 | S09 bubble typing |  |
| 357 | 05:16:27 | S09 | key-2 | -21 | A5 | S09 bubble typing |  |
| 358 | 05:16:28 | S09 | key-3 | -23 | A3 | S09 bubble typing |  |
| 359 | 05:17:00 | S09 | key-4 | -21 | A5 | S09 bubble typing |  |
| 360 | 05:17:02 | S09 | key-5 | -21 | A3 | S09 bubble typing |  |
| 361 | 05:17:03 | S09 | key-0 | -21 | A5 | S09 bubble typing |  |
| 362 | 05:17:05 | S09 | key-1 | -23 | A3 | S09 bubble typing |  |
| 363 | 05:17:07 | S09 | key-2 | -21 | A5 | S09 bubble typing |  |
| 364 | 05:17:08 | S09 | key-3 | -21 | A3 | S09 bubble typing |  |
| 365 | 05:17:10 | S09 | key-4 | -21 | A5 | S09 bubble typing |  |
| 366 | 05:17:12 | S09 | key-5 | -21 | A3 | S09 bubble typing |  |
| 367 | 05:17:13 | S09 | key-0 | -21 | A4 | S09 bubble typing |  |
| 368 | 05:18:16 | S09 | counter-ticks | -22 | A3 | S09 a week fills with meetings | all week |
| 369 | 05:19:29 | S09 | whoosh-air | -23 | A4 | S09 the meetings pop down to four |  |
| 370 | 05:20:10 | S09 | glass-tap | -22 | A5 | S09 four blocks remain |  |
| 371 | 05:22:06 | S09 | pop | -19 | A3 | S09 loop node: most | p9_most |
| 372 | 05:24:08 | S09 | whoosh-b | -24 | A3 | S09 cut: desk (research) |  |
| 373 | 05:25:29 | S09 | pop | -19 | A3 | S09 loop node: research | p9_research |
| 374 | 05:30:05 | S09 | pop | -19 | A3 | S09 loop node: session | p9_session |
| 375 | 05:31:21 | S09 | pop | -22 | A3 | S09 detail: decision | p9_decision |
| 376 | 05:32:28 | S09 | pop | -22 | A3 | S09 detail: second | p9_second |
| 377 | 05:34:06 | S09 | pop | -22 | A3 | S09 detail: specialist | p9_specialist |
| 378 | 05:36:02 | S09 | pop | -19 | A3 | S09 loop node: review | p9_review |
| 379 | 05:37:22 | S09 | pop | -22 | A3 | S09 detail: done | p9_done |
| 380 | 05:38:29 | S09 | pop | -22 | A3 | S09 detail: blocked | p9_blocked |
| 381 | 05:40:05 | S09 | pop | -22 | A3 | S09 detail: comes | p9_comes |
| 382 | 05:41:22 | S09 | whoosh-a | -22 | A3 | S09 cut: the activity graph |  |
| 383 | 05:44:16 | S09 | pop-a5 | -17 | A3 | S09 gag label: Frantic!! |  |
| 384 | 05:44:16 | S09 | counter-ticks | -17 | A4 | S09 gag: a frantic burst | frantic activity |
| 385 | 05:47:07 | S09 | flatline | -20 | A3 | S09 gag: two weeks of silence (flatline) | two weeks of silence |
| 386 | 05:48:14 | S09 | cricket | -22 | A4 | S09 gag: a single cricket |  |
| 387 | 05:50:09 | S09 | tick | -24 | A3 | S09 progress milestone 1 |  |
| 388 | 05:50:24 | S09 | tick | -24 | A3 | S09 progress milestone 2 |  |
| 389 | 05:51:09 | S09 | tick | -24 | A3 | S09 progress milestone 3 |  |
| 390 | 05:51:20 | S09 | pop | -20 | A4 | S09 label: Measurable progress | measurable progress |
| 391 | 05:51:24 | S09 | tick | -24 | A3 | S09 progress milestone 4 |  |
| 392 | 05:52:09 | S09 | tick | -24 | A3 | S09 progress milestone 5 |  |
| 393 | 05:53:07 | S09 | whoosh-air | -26 | A4 | S09 report pages fade |  |
| 394 | 05:55:16 | S10 | chime | -16 | A3 | S10 chapter chime | pause before 'The fastest way' |
| 395 | 05:55:24 | S10 | key-1 | -21 | A4 | S10 bubble typing |  |
| 396 | 05:55:26 | S10 | key-2 | -21 | A5 | S10 bubble typing |  |
| 397 | 05:55:27 | S10 | key-3 | -21 | A4 | S10 bubble typing |  |
| 398 | 05:55:29 | S10 | key-4 | -23 | A5 | S10 bubble typing |  |
| 399 | 05:56:01 | S10 | key-5 | -21 | A4 | S10 bubble typing |  |
| 400 | 05:56:02 | S10 | key-0 | -21 | A5 | S10 bubble typing |  |
| 401 | 05:56:04 | S10 | key-1 | -23 | A4 | S10 bubble typing |  |
| 402 | 05:56:06 | S10 | key-2 | -21 | A5 | S10 bubble typing |  |
| 403 | 05:56:07 | S10 | key-3 | -23 | A4 | S10 bubble typing |  |
| 404 | 05:56:09 | S10 | key-4 | -21 | A5 | S10 bubble typing |  |
| 405 | 05:56:11 | S10 | key-5 | -21 | A4 | S10 bubble typing |  |
| 406 | 05:56:12 | S10 | key-0 | -21 | A5 | S10 bubble typing |  |
| 407 | 05:56:14 | S10 | key-1 | -21 | A4 | S10 bubble typing |  |
| 408 | 05:56:16 | S10 | key-2 | -23 | A5 | S10 bubble typing |  |
| 409 | 05:56:17 | S10 | key-3 | -21 | A4 | S10 bubble typing |  |
| 410 | 05:56:19 | S10 | key-4 | -21 | A5 | S10 bubble typing |  |
| 411 | 05:56:21 | S10 | key-5 | -21 | A4 | S10 bubble typing |  |
| 412 | 05:56:22 | S10 | key-0 | -21 | A5 | S10 bubble typing |  |
| 413 | 06:00:09 | S10 | whoosh-a | -22 | A3 | S10 cut: four lanes |  |
| 414 | 06:00:10 | S10 | pop-e5 | -18 | A4 | S10 the question mark | clear question |
| 415 | 06:02:08 | S10 | pop | -21 | A3 | S10 question card appears (Deal Clinic) | p10_sourcing |
| 416 | 06:04:27 | S10 | pop-a5 | -18 | A3 | S10 question lands in its lane: Deal Clinic | p10_dealclinic |
| 417 | 06:06:16 | S10 | pop | -21 | A3 | S10 question card appears (Strategy review) | p10_strategic |
| 418 | 06:08:10 | S10 | pop-a5 | -18 | A3 | S10 question lands in its lane: Strategy review | p10_review |
| 419 | 06:10:05 | S10 | pop | -21 | A3 | S10 question card appears (Qualified specialist) | p10_funding |
| 420 | 06:14:20 | S10 | pop-a5 | -18 | A3 | S10 question lands in its lane: Qualified specialist | p10_specialist |
| 421 | 06:16:20 | S10 | pop | -21 | A3 | S10 question card appears (Technical support) | p10_platform |
| 422 | 06:19:07 | S10 | pop-a5 | -18 | A3 | S10 question lands in its lane: Technical support | p10_technical |
| 423 | 06:20:14 | S10 | whoosh-b | -22 | A3 | S10 cut: desk |  |
| 424 | 06:23:09 | S10 | tick | -17 | A3 | S10 bring: record | p10_record |
| 425 | 06:24:23 | S10 | tick | -17 | A3 | S10 bring: assumptions | p10_assumptions |
| 426 | 06:26:08 | S10 | tick | -17 | A3 | S10 bring: documents | p10_documents |
| 427 | 06:27:23 | S10 | tick | -17 | A3 | S10 bring: decision | p10_decision |
| 428 | 06:29:15 | S10 | whoosh-a | -22 | A3 | S10 cut: scattered pieces |  |
| 429 | 06:29:15 | S10 | pop | -26 | A4 | S10 puzzle piece 1 |  |
| 430 | 06:29:16 | S10 | pop | -26 | A5 | S10 puzzle piece 2 |  |
| 431 | 06:29:18 | S10 | pop | -26 | A6 | S10 puzzle piece 3 |  |
| 432 | 06:29:20 | S10 | pop | -26 | A4 | S10 puzzle piece 4 |  |
| 433 | 06:29:21 | S10 | pop | -26 | A5 | S10 puzzle piece 5 |  |
| 434 | 06:29:22 | S10 | pop | -26 | A6 | S10 puzzle piece 6 |  |
| 435 | 06:29:24 | S10 | pop | -26 | A3 | S10 puzzle piece 7 |  |
| 436 | 06:29:26 | S10 | pop | -26 | A4 | S10 puzzle piece 8 |  |
| 437 | 06:31:11 | S10 | glass-tap | -18 | A3 | S10 the real constraint lights | real constraint |
| 438 | 06:33:20 | S10 | pop-e5 | -18 | A3 | S10 the pieces become one record |  |
| 439 | 06:34:17 | S11 | chime | -19 | A3 | S11 chapter chime (soft) | pause before 'Your action' |
| 440 | 06:39:19 | S11 | pop | -22 | A3 | S11 chip: Open Proptix | Open Proptix |
| 441 | 06:41:02 | S11 | digital-shimmer | -22 | A3 | S11 the Situation & Strategy card settles in |  |
| 442 | 06:44:20 | S11 | tick | -26 | A3 | S11 field: experience | p11_experience |
| 443 | 06:45:20 | S11 | tick | -26 | A3 | S11 field: strategy | p11_strategy |
| 444 | 06:46:23 | S11 | tick | -26 | A3 | S11 field: goals | p11_goals |
| 445 | 06:47:20 | S11 | tick | -26 | A3 | S11 field: financial | p11_financial |
| 446 | 06:50:04 | S11 | tick | -26 | A3 | S11 field: targets | p11_targets |
| 447 | 06:51:11 | S11 | tick | -26 | A3 | S11 field: current | p11_current |
| 448 | 06:53:07 | S11 | tick | -20 | A3 | S11 tag: Confirm (1) | Confirm |
| 449 | 06:53:11 | S11 | tick | -20 | A4 | S11 tag: Confirm (2) | Confirm |
| 450 | 06:53:15 | S11 | tick | -20 | A5 | S11 tag: Confirm (3) | Confirm |
| 451 | 06:55:02 | S11 | pop | -21 | A3 | S11 tag: Update | update |
| 452 | 06:56:28 | S11 | pop | -21 | A3 | S11 tag: Uncertain | mark anything uncertain |
| 453 | 06:57:21 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 454 | 06:57:22 | S11 | key-4 | -21 | A4 | S11 bubble typing |  |
| 455 | 06:57:24 | S11 | key-5 | -21 | A3 | S11 bubble typing |  |
| 456 | 06:57:26 | S11 | key-0 | -21 | A4 | S11 bubble typing |  |
| 457 | 06:57:27 | S11 | key-1 | -23 | A3 | S11 bubble typing |  |
| 458 | 06:57:29 | S11 | key-2 | -21 | A4 | S11 bubble typing |  |
| 459 | 06:58:01 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 460 | 06:58:02 | S11 | key-4 | -23 | A4 | S11 bubble typing |  |
| 461 | 06:58:04 | S11 | key-5 | -21 | A3 | S11 bubble typing |  |
| 462 | 06:58:06 | S11 | key-0 | -23 | A4 | S11 bubble typing |  |
| 463 | 06:58:07 | S11 | key-1 | -21 | A3 | S11 bubble typing |  |
| 464 | 06:58:09 | S11 | key-2 | -21 | A4 | S11 bubble typing |  |
| 465 | 06:58:11 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 466 | 06:58:12 | S11 | key-4 | -21 | A4 | S11 bubble typing |  |
| 467 | 06:58:14 | S11 | key-5 | -21 | A3 | S11 bubble typing |  |
| 468 | 06:58:16 | S11 | key-0 | -23 | A4 | S11 bubble typing |  |
| 469 | 06:58:17 | S11 | key-1 | -21 | A3 | S11 bubble typing |  |
| 470 | 06:58:19 | S11 | key-2 | -21 | A4 | S11 bubble typing |  |
| 471 | 06:58:21 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 472 | 06:58:22 | S11 | key-4 | -21 | A4 | S11 bubble typing |  |
| 473 | 06:58:24 | S11 | key-5 | -23 | A3 | S11 bubble typing |  |
| 474 | 06:58:26 | S11 | key-0 | -21 | A4 | S11 bubble typing |  |
| 475 | 06:58:27 | S11 | key-1 | -21 | A3 | S11 bubble typing |  |
| 476 | 06:58:29 | S11 | key-2 | -23 | A4 | S11 bubble typing |  |
| 477 | 06:59:01 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 478 | 06:59:02 | S11 | key-4 | -21 | A4 | S11 bubble typing |  |
| 479 | 06:59:04 | S11 | key-5 | -21 | A3 | S11 bubble typing |  |
| 480 | 06:59:06 | S11 | key-0 | -21 | A4 | S11 bubble typing |  |
| 481 | 06:59:07 | S11 | key-1 | -21 | A3 | S11 bubble typing |  |
| 482 | 06:59:09 | S11 | key-2 | -21 | A4 | S11 bubble typing |  |
| 483 | 06:59:11 | S11 | key-3 | -21 | A3 | S11 bubble typing |  |
| 484 | 06:59:12 | S11 | key-4 | -21 | A4 | S11 bubble typing |  |
| 485 | 07:00:14 | S11 | key-0 | -21 | A3 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 486 | 07:00:15 | S11 | key-1 | -21 | A4 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 487 | 07:00:17 | S11 | key-2 | -21 | A3 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 488 | 07:00:18 | S11 | key-3 | -21 | A4 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 489 | 07:00:19 | S11 | key-4 | -21 | A3 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 490 | 07:00:21 | S11 | key-5 | -21 | A4 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 491 | 07:00:22 | S11 | key-0 | -21 | A3 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 492 | 07:00:23 | S11 | key-1 | -21 | A4 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 493 | 07:00:25 | S11 | key-2 | -21 | A3 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 494 | 07:00:26 | S11 | key-3 | -21 | A4 | S11 a suspiciously round figure fills itself in | manufacture answers |
| 495 | 07:00:29 | S11 | pop-a5 | -19 | A3 | S11 the figure shakes |  |
| 496 | 07:01:23 | S11 | click | -20 | A3 | S11 the cursor selects it |  |
| 497 | 07:01:26 | S11 | key-3 | -23 | A4 | S11 deleted |  |
| 498 | 07:01:29 | S11 | key-4 | -23 | A3 | S11 deleted |  |
| 499 | 07:02:01 | S11 | key-5 | -23 | A4 | S11 deleted |  |
| 500 | 07:02:03 | S11 | key-0 | -23 | A3 | S11 deleted |  |
| 501 | 07:02:05 | S11 | key-1 | -23 | A4 | S11 deleted |  |
| 502 | 07:02:07 | S11 | key-2 | -23 | A3 | S11 deleted |  |
| 503 | 07:02:20 | S11 | tick | -18 | A3 | S11 tag: To confirm |  |
| 504 | 07:07:26 | S11 | sparkle | -24 | A3 | S11 A truthful starting point | truthful starting point |
| 505 | 07:08:24 | S11 | whoosh-air | -24 | A4 | S11 pull back to the desk |  |
| 506 | 07:12:21 | S11 | pop | -22 | A3 | S11 chip: Reliable information | reliable information |
| 507 | 07:13:28 | S12 | chime | -16 | A3 | S12 chapter chime | pause before 'Before you move forward' |
| 508 | 07:14:02 | S12 | pop | -22 | A4 | S12 the checklist arrives |  |
| 509 | 07:15:13 | S12 | whoosh-air | -22 | A4 | S12 the checklist moves to centre |  |
| 510 | 07:18:20 | S12 | glass-tap | -24 | A3 | S12 checklist row lights: operator | p12_operator |
| 511 | 07:20:26 | S12 | glass-tap | -24 | A3 | S12 checklist row lights: where | p12_where |
| 512 | 07:23:24 | S12 | pop | -21 | A3 | S12 chip: Where to ask for help | ask for help |
| 513 | 07:25:02 | S12 | glass-tap | -24 | A3 | S12 checklist row lights: review | p12_review |
| 514 | 07:27:21 | S12 | pop | -21 | A3 | S12 chip: Questions to resolve | outstanding questions |
| 515 | 07:29:07 | S12 | key-5 | -21 | A3 | S12 bubble typing |  |
| 516 | 07:29:09 | S12 | key-0 | -21 | A4 | S12 bubble typing |  |
| 517 | 07:29:10 | S12 | key-1 | -21 | A3 | S12 bubble typing |  |
| 518 | 07:29:12 | S12 | key-2 | -23 | A4 | S12 bubble typing |  |
| 519 | 07:29:14 | S12 | key-3 | -21 | A3 | S12 bubble typing |  |
| 520 | 07:29:15 | S12 | key-4 | -21 | A4 | S12 bubble typing |  |
| 521 | 07:29:17 | S12 | key-5 | -21 | A3 | S12 bubble typing |  |
| 522 | 07:29:19 | S12 | key-0 | -21 | A4 | S12 bubble typing |  |
| 523 | 07:29:20 | S12 | key-1 | -23 | A3 | S12 bubble typing |  |
| 524 | 07:29:22 | S12 | key-2 | -21 | A4 | S12 bubble typing |  |
| 525 | 07:29:24 | S12 | key-3 | -21 | A3 | S12 bubble typing |  |
| 526 | 07:29:25 | S12 | key-4 | -21 | A4 | S12 bubble typing |  |
| 527 | 07:29:27 | S12 | key-5 | -21 | A3 | S12 bubble typing |  |
| 528 | 07:29:29 | S12 | key-0 | -21 | A4 | S12 bubble typing |  |
| 529 | 07:30:00 | S12 | key-1 | -21 | A3 | S12 bubble typing |  |
| 530 | 07:30:02 | S12 | key-2 | -23 | A4 | S12 bubble typing |  |
| 531 | 07:30:04 | S12 | key-3 | -21 | A3 | S12 bubble typing |  |
| 532 | 07:30:05 | S12 | key-4 | -21 | A4 | S12 bubble typing |  |
| 533 | 07:30:07 | S12 | key-5 | -21 | A3 | S12 bubble typing |  |
| 534 | 07:30:09 | S12 | key-0 | -21 | A4 | S12 bubble typing |  |
| 535 | 07:30:10 | S12 | key-1 | -21 | A3 | S12 bubble typing |  |
| 536 | 07:30:12 | S12 | key-2 | -21 | A4 | S12 bubble typing |  |
| 537 | 07:30:15 | S12 | pop-a5 | -15 | A3 | S12 gag: ten new tasks slam in |  |
| 538 | 07:30:18 | S12 | pop | -26 | A4 | S12 gag: task 1 |  |
| 539 | 07:30:19 | S12 | pop | -26 | A5 | S12 gag: task 2 |  |
| 540 | 07:30:21 | S12 | pop | -26 | A3 | S12 gag: task 3 |  |
| 541 | 07:30:22 | S12 | pop | -26 | A4 | S12 gag: task 4 |  |
| 542 | 07:30:24 | S12 | pop | -26 | A5 | S12 gag: task 5 |  |
| 543 | 07:30:25 | S12 | pop | -26 | A3 | S12 gag: task 6 |  |
| 544 | 07:30:27 | S12 | pop | -26 | A4 | S12 gag: task 7 |  |
| 545 | 07:30:28 | S12 | pop | -26 | A5 | S12 gag: task 8 |  |
| 546 | 07:31:00 | S12 | pop | -26 | A3 | S12 gag: task 9 |  |
| 547 | 07:31:01 | S12 | pop | -26 | A4 | S12 gag: task 10 |  |
| 548 | 07:31:27 | S12 | swipe | -15 | A3 | S12 gag: ten collapse to one | one near-term action |
| 549 | 07:32:13 | S12 | pop | -19 | A3 | S12 card: one near-term action |  |
| 550 | 07:33:21 | S12 | pop | -20 | A3 | S12 chip: Owner: You | own |
| 551 | 07:40:11 | S12 | whoosh-a | -20 | A3 | S12 card: Lesson 2 slides in | In Lesson 2 |
| 552 | 07:44:17 | S12 | pop | -20 | A3 | S12 chip: 90-day plan | 90-day plan |
| 553 | 07:46:09 | S12 | tick | -19 | A3 | S12 chip: Realistic | realistic |
| 554 | 07:47:26 | S12 | whoosh-b | -22 | A3 | S12 callback: the cold-open page |  |
| 555 | 07:49:18 | S12 | whoosh-air | -26 | A3 | S12 callback: the page recedes |  |
| 556 | 07:52:06 | S12 | sparkle | -22 | A3 | S12 the loop draws: a repeatable way |  |
| 557 | 07:53:21 | S12 | pop | -21 | A3 | S12 label: A repeatable way | repeatable way |
| 558 | 07:56:24 | S12 | soft-hit | -16 | A3 | S12 Decisions made | before 'decisions' |
| 559 | 07:57:03 | S12 | pop | -22 | A4 | S12 the checklist returns |  |
| 560 | 07:57:10 | S12 | tick | -16 | A4 | S12 Decisions made: 1 |  |
| 561 | 07:58:05 | S12 | glass-tap | -23 | A4 | S12 box 3 pulses under the cursor | move forward |
| 562 | 07:59:12 | S13 | riser | -19 | A5 | S13 riser into the end screen |  |
| 563 | 07:59:12 | S13 | soft-hit | -14 | A3 | S13 end screen: Complete this action |  |

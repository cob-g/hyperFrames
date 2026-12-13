# VERIFY: 07-short-one-anchor-avatar (ryan-reels, 9:16)

Deliverable: `renders/one-anchor-avatar-short.mp4`: 1080×1920, 0:38 (38.00 s), H.264 + Apple AAC 192k, faststart.
Cut from video 02 "Creating AI characters" (`assets/media/raw.clean.mp4` is a clone of that video's clean raw). Not requested by Ryan
by name: made to reach his 5 Shorts a day (see the batch README).

## Cut (`work/reel.json`, in this order)

- beginners: "I think for a lot of beginners..." → "...a whole bunch of characters."
- repetitive: "And to be very honest..." → "...the best pages out there,"
- anchor: "the best AI content on the market..." → "...throughout their portfolio."
- cassie: "So Cassie is my traditional..." → "...a nice week for me."

## Beats

- 0:00 hook: the same AI face three times (the idea itself); flash exit
- 0:05 callout Lots of characters? · 0:10 The best pages
- 0:15 phones: the finished video + her photo + sheet, badge "One anchor avatar" on "anchor avatar"
- 0:21 callout Cassie · 0:27 Most of my products · 0:31 section 1.7K this week
- 0:35 "Follow for more · Full video on the channel"

Headline (kicker + 2 lines) and his bubble stay on top; the app sits in the card; captions under it. No music.

## Checks

| Check | Result |
| --- | --- |
| `build-reel.mjs --dry` | every beat resolves on his words; no warnings |
| `qa-reel.mjs` (build) | 0 errors, 0 warnings |
| `qa-reel.mjs --render` | 0 errors, 0 warnings; **−14.1 LUFS, true peak −2.4 dBFS** |
| Eyes | `work/qa/beats-sheet.png` (every beat) + rendered frames across the whole Short |

## Fixed during review

Callout "A whole bunch of characters?" (1043 px) shortened to "Lots of characters?" to fit the 980 px frame. Caption "The" → "the" at the join.
The caption word fixes are made in `assets/transcript.json` (by word index). Re-running `prep-reel` rewrites that
file, so re-apply them after a re-prep.

Measured, not heard: listen once on headphones before posting. Post caption: `../packaging/PACKAGING.md`.

# VERIFY: 04-short-500-today (ryan-reels, 9:16)

Deliverable: `renders/500-today-short.mp4`: 1080×1920, 0:45 (44.89 s), H.264 + Apple AAC 192k, faststart.
Cut from video 03 "Viral TikTok fashion" (`assets/media/raw.clean.mp4` is a clone of that video's clean raw). Not requested by Ryan
by name: made to reach his 5 Shorts a day (see the batch README).

## Cut (`work/reel.json`, in this order)

- proof: "I've already made about $500..." → "...fashion niche on TikTok."
- fresh list: "And this is a fresh list..." → "...trending right now on TikTok."
- filtered: "The nice thing about the viral product section..." → "...to achieve results,"
- not guaranteed: "None of that is guaranteed..." → "...heavily saturated."

## Beats

- 0:00 payoff: his own phone frame ($494 on his screen) in a gold phone, $500 counts on "about", "2-2.5 hours of work" pill; flash exit
- 0:07 callout Fashion niche · 0:11 Fresh every morning
- 0:17 hub "Your list" (Daily → Top products · Top videos · Trending now), each on its word
- 0:28 callout Top 40, filtered · 0:37 section Not guaranteed
- 0:42 "Follow for more · Full video on the channel"

Headline (kicker + 2 lines) and his bubble stay on top; the app sits in the card; captions under it. No music.

## Checks

| Check | Result |
| --- | --- |
| `build-reel.mjs --dry` | every beat resolves on his words; no warnings |
| `qa-reel.mjs` (build) | 0 errors, 0 warnings |
| `qa-reel.mjs --render` | 0 errors, 0 warnings; **−14.1 LUFS, true peak −2.4 dBFS** |
| Eyes | `work/qa/beats-sheet.png` (every beat) + rendered frames across the whole Short |

## Fixed during review

Hub centre label shortened to "Daily": "Every morning" spilled out of the circle. Caption "None" → "none" at the join (it followed a comma).
The caption word fixes are made in `assets/transcript.json` (by word index). Re-running `prep-reel` rewrites that
file, so re-apply them after a re-prep.

Measured, not heard: listen once on headphones before posting. Post caption: `../packaging/PACKAGING.md`.

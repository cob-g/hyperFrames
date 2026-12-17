# VERIFY: 05-short-super-realistic (ryan-reels, 9:16)

Deliverable: `renders/super-realistic-short.mp4`: 1080×1920, 0:44 (44.43 s), H.264 + Apple AAC 192k, faststart.
Cut from video 03 "Viral TikTok fashion" (`assets/media/raw.clean.mp4` is a clone of that video's clean raw). Not requested by Ryan
by name: made to reach his 5 Shorts a day (see the batch README).

## Cut (`work/reel.json`, in this order)

- realism: "take a watch, super realistic..." → "...backdrop looks really good"
- messy is real: "One thing I want to point out..." → "...this looks realistic"
- freckles: "I love the freckles on her."

## Beats

- 0:00 hook: the AI robe stills (full, close-up, the character); flash exit
- 0:04 checks "The realism" beside the close-up: Pulling the string · Fabric twills · Hands + nails · Freckles
- 0:19 callout "What a mess?" · 0:26 This style works · 0:31 Too perfect looks fake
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

The finished clip in the app plays as recorded (his cursor is on it); the graphics use clean stills. Caption "good" → "good." at the join.
The caption word fixes are made in `assets/transcript.json` (by word index). Re-running `prep-reel` rewrites that
file, so re-apply them after a re-prep.

Measured, not heard: listen once on headphones before posting. Post caption: `../packaging/PACKAGING.md`.

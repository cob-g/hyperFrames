# VERIFY: 06-short-ai-did-the-work (ryan-reels, 9:16)

Deliverable: `renders/ai-did-the-work-short.mp4`: 1080×1920, 0:42 (42.13 s), H.264 + Apple AAC 192k, faststart.
Cut from video 02 "Creating AI characters" (`assets/media/raw.clean.mp4` is a clone of that video's clean raw). Not requested by Ryan
by name: made to reach his 5 Shorts a day (see the batch README).

## Cut (`work/reel.json`, in this order)

- proof: "I did all of this in probably about two minutes..." → "...do any work."
- ask: "I'm gonna say make me an eight second video" + "of my character Cassie ... in her bedroom"
- assistant done: "Cool, so the assistant is done..." → "...wrote a script for me." + "It already wrote the prompt for me."
- result: "This is how it turned out..." → "...Tap to shop it."

## Beats

- 0:00 hook: three of his AI stills; drop exit into 0:02 phones (the finished AI hoodie video + character sheet + photo), badge "About 2 minutes"
- 0:09 his request typed word by word, Cassie and sweatshirt as chips
- 0:20 Read my characters · 0:25 Added the product · 0:27 Wrote the script · 0:28 section Wrote the prompt
- 0:30 checks "The result" beside the finished video: Washed hoodie · Relaxed + oversized · Vintage wash · Kangaroo pocket; "Tap to shop" stamp
- 0:39 "Follow for more · Full video on the channel"

Headline (kicker + 2 lines) and his bubble stay on top; the app sits in the card; captions under it. No music.

## Checks

| Check | Result |
| --- | --- |
| `build-reel.mjs --dry` | every beat resolves on his words; no warnings |
| `qa-reel.mjs` (build) | 0 errors, 0 warnings |
| `qa-reel.mjs --render` | 0 errors, 0 warnings; **−14.1 LUFS, true peak −2.4 dBFS** |
| Eyes | `work/qa/beats-sheet.png` (every beat) + rendered frames across the whole Short |

## Fixed during review

Phones scene trimmed to under 6 s (was 7.0). Captions "Of" → "of" and "bedroom" → "bedroom." at the joins.
The caption word fixes are made in `assets/transcript.json` (by word index). Re-running `prep-reel` rewrites that
file, so re-apply them after a re-prep.

Measured, not heard: listen once on headphones before posting. Post caption: `../packaging/PACKAGING.md`.

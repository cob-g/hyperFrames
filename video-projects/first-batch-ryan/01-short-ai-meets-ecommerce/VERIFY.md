# VERIFY: 01 "When AI meets e-commerce" (vertical Short)

Deliverable: `renders/ai-meets-ecommerce-short.mp4`: 1080×1920, 38.03 s, H.264 + Apple AAC 192k, faststart.
Skill: `ryan-reels` (Classic Ryan style, vertical). Source: Ryan's 0:52 raw (`raw/` in the batch folder).

## Owner decisions applied

- Treated as a standalone vertical Short (not a cut-down of the long videos).
- The opening hook is the AI-girl clip he shows; the headline is his own words, "When *AI* meets / e-commerce".
- The 30% counter lands on "30% cheaper than Higgsfield".
- He says "30% off discount code" in the voice and captions; the end card reads only **"Comment Vidorra"**.
- No music; the reference bubble pop on rising cards; −14 LUFS.

## Edit

- Kept every line except one vague clause: "...and there is so much more interaction and capabilities than
  Higgsfield itself" (it repeats the Higgsfield comparison without a fact; dropping it saved about 5 s, toward the ~35 s
  target). **Restore:** in `work/reel.json`, change the `data` segment's `"to"` to that clause's last words, re-run
  `prep-reel.mjs`, `build-reel.mjs`, `qa-reel.mjs`, render.
- "30" at 48.8 s in the raw was transcribed without the "%"; both Whisper models heard "30% off" on the isolated clip, so
  `work/transcript-fixed.json` has "30%".
- His voice in this raw is very quiet (−44 LUFS); the mix brings it to −14.1 LUFS with true peak −2.2 dBFS.
- The phone notch covered the AI girl's eyes in the phones beat. Fixed by padding the second part of `ai.mp4` at the
  top; re-checked at 27.2 s.

## Checks

| Check | Result |
| --- | --- |
| `qa-reel.mjs` build | 0 errors, 0 warnings (C1-C12) |
| `qa-reel.mjs --render` | 0 errors, 0 warnings: R0 duration matches, R1 no black frames, R2 no stray white frames, R3 no one-frame pops, R4 every takeover has content, R5 −14.1 LUFS / TP −2.2 |
| Layout | C10: no text or card spills at 16 beat times; C12: headline, pills, bubble and captions inside the safe area |
| Eyes | hook-out sheet, counter in/out, hub in/out, phones in/out (notch fix), end card: one smooth gesture each, no pops |

Not yet done: a listen on phone speakers / earbuds by a person (the loudness is measured, not heard).

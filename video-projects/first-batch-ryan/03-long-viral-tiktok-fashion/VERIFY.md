# VERIFY: 03 "Viral TikTok fashion" (proof-first, 16:9)

Deliverable: `renders/viral-tiktok-fashion.mp4`: 1920×1080, 8:01 (481.40 s), H.264 + Apple AAC 192k, faststart.
Skill: `proof-first`. Every cut decision: `work/CUT-REVIEW.md`.

## Structure

| Time | Beat |
| --- | --- |
| 0:00 | **Proof first:** "I've already made about $500 in commission..." His own phone frame (he holds up his TikTok Shop screen, $494) sits in a gold phone, the $500 counts up on "about", "In commission" lands, and the "2-2.5 hours of work" pill follows. White-flash exit |
| 0:11 | "AI fashion on TikTok": his three promises as cards (The software · Viral products · Post to TikTok) over a wall of his AI stills |
| 0:19 / 0:38 / 2:36 / 5:38 / 6:28 | **Part 1** The software · **Part 2** Find viral products · **Part 3** Make the video · **Part 4** Post to TikTok · **Part 5** Edit + schedule |
| 0:51 | "Before Vidorra" stack: Claude + ChatGPT, Higgsfield, Daily Virals + EchoTik, Kalodata → one tool |
| 1:15-2:15 | Fresh list, filtered for saturation, top 3, "14 creators", all-time stats callouts |
| 3:14 | Tip "Wear what you sell": you film in a bathrobe → AI puts the product on |
| 3:31 | His Vidorra prompt typed on his words ("replace the person in @clip1 with @character"), note "@clip1 = me, filmed on my phone" |
| 4:56 | "The realism" checklist beside the finished clip: pulling the string, fabric twills, hands + nails, freckles... |
| 7:31 | Recap chips (AI content · Viral products · Post to TikTok) |
| 7:46-8:01 | Free-trial + 30% callouts, then "Thanks for watching" (2.8 s) |

## Checks

| Check | Result |
| --- | --- |
| `build-proof.mjs --dry` | every beat resolves on his words; no warnings after the point cards were re-anchored (3 were 3.8-4.5 s) |
| `qa-proof.mjs` (build) | 0 errors; 1 warning: lint "file too large" (same as the worked example) |
| Benchmark rules | P1 opens on the proof line · P2 frame 1 is the payoff scene · P3 5 point cards ≤ 3.2 s · P4 key-word highlight · P5 8.0 min · P6 longest gap after 1:00 = 22 s · P7 no name card · P8 end card 2.8 s |
| `qa-proof.mjs --render` | R0 481.40 s matches · R1 no black · R2 1 planned flash only · R3 no one-frame pops · R4 every takeover has content · R5 **−14.1 LUFS, true peak −2.4 dBFS** |
| Eyes | 13 transition sheets + strips in `work/qa/`; frames at 0.5 / 3 / 6.5 / 10 / 14 / 18 / 21 / 55 / 62 / 100 / 158 / 200 / 206 / 216 / 221 / 300 / 312 / 320 / 340 / 392 / 455 / 458 / 462 / 480 s |

Includes the `proof.css` overflow fix from video 02 (built after it), so the receded app shows clean card edges.

## Known, accepted

- The chapter cards list his three spoken promises; the video has five parts (Make the video + Edit/schedule are extra).
  It follows what he says in the intro, so it was left as is.
- The finished AI clip (4:56-5:38) plays as recorded, with his cursor on it. The cursor-removal pass left grey smudges,
  so it was not used on the real clip; the Short and the thumbnail use clean stills instead.
- The recap chips sit over the calendar's stat labels (the numbers stay readable).
- Measured, not heard: a person should listen to the joins once on headphones before upload.

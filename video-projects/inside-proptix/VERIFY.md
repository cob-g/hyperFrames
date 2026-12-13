# VERIFY: Inside Proptix, first-minute draft

Render: `renders/inside-proptix-first-minute-draft-v2.mp4` (1920x1080, 30 fps, 64.0 s). v1 kept for comparison.

| Check | Result |
| --- | --- |
| Preflight | passed |
| HyperFrames lint | 0 errors, 3 size warnings (caption track density x2, s1-open.html 396 lines) |
| Scene builds | s1-open (0-45) and s2-start (45-64) by Orca Codex workers (gpt-6.2-sol); their frame reviews in `snapshots/s1-open/VERIFY.md`, `snapshots/s2-start/VERIFY.md` |
| Black frames (blackdetect 0.03 s) | none |
| Loudness | -16.2 LUFS integrated, true peak -1.4 dBFS |
| Transitions | 14.6 pull, 22 host, 40.4 rings, 45.0 scene join, 52.2 app frame: frames inspected |
| Fix v1 -> v2 | v1 had ~0.3 s of empty navy at 45.0-45.3 (title cut, thread not yet drawn). v2: title clears 44.52, Scene 01 line settles to x 977, Scene 02 opens with the same line drawn (y 483). Checked at 44.7/44.95/45.0/45.05/45.2/45.5. Originals in `work/archive/` |

Known draft limits: temp Gemini en-AU voice; host is a silhouette placeholder; music bed and SFX synthesized (px-bed / px-sfx). Open notes: lower half sparse at ~47.5 s; host bubble overlaps the app's top-right corner in Scene 02.

## Photo replacement

- Project preflight passed. HyperFrames lint reported 0 errors and 3 existing warnings.
- Reviewed the [photo-pass contact sheet](snapshots/photo-pass/contact-sheet.jpg) at 0.5, 2.2, 3.8, 8.6, 12.8, 44.9 and 50.9 s. Roof and fence details stayed distinct through the opening push. The sign and its shadow sit on the grass, the windows read over the dimmed street, and the same weatherboard is visible in the $720,000 card.
- Reviewed the [45-second join](snapshots/photo-pass/join/contact-sheet.jpg) one frame before, on and after the cut. The 4 px cyan stroke occupied the same rows in all three frames and stayed centred on the y=483 path.
- The three Banksia Street originals are 1672 × 941. The 1920 × 1080 JPEGs and their prompts are documented in the [generation log](work/photo-gen.md). This pass used snapshots for verification. MP4 review is pending the coordinator's render.

## v3: photo-real houses (`renders/inside-proptix-first-minute-draft-v3.mp4`)

- Images: OpenAI via the Codex image tool (owner's choice; no Kie key, no Gemini, no stock). 7 generations total
  (Banksia front, street, angle: 3; listings: 3; sign: 1). Logs: `work/photo-gen*.md`, originals `work/photo-raw/`.
- s1-open: opening street plate, listing thumbnails, paused-course still, photo A-frame sign with HTML text + shadow.
  s2-start: $720,000 listing card uses banksia-front.jpg. Backups `work/archive/*.v2.html`.
- Lint 0 errors (3 size warnings); 64.0 s; -16.2 LUFS, -1.4 dBFS TP; no black frames.
- Inspected: 0.5/2.2/3.8 s street + sign (sign sits on the grass, text crisp), 8.6/12.8 s windows readable over the
  dimmed photo, course still, 44.9/45.0 join, 50.9 s listing card. Photos are 1672x941 originals upscaled to 1080p
  (slightly soft on full-screen stills; fine at draft quality).

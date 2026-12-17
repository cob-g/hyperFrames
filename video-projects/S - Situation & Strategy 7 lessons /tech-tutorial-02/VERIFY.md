# VERIFY: Tutorial 02, The personality questionnaire

Deliverable: `renders/personality-tut02-final.mp4`, 1:20.5, 1920x1080, 30 fps, H.264 10.2 Mbps CBR, AAC
256 kbps. Master: `renders/personality-tut02-master-crf10.mp4`.

## Structural gates
- preflight passed; `hyperframes lint` 0 errors, 0 warnings; `validate`: no console errors, 15 text
  elements pass WCAG AA.
- Dry run: 0 zooms, one same-scale scroll (result page). Warnings checked by eye: Complete Assessment and
  Next: Situation rings sit near the caption zone but the one-line caption pill does not reach them
  (snapshots 43.3 s, 67.9 s); the "Next: Situation partly outside the view" warning is the dry run looking
  ahead to the page change 0.6 s later.

## Measured on the final
- -15.8 LUFS integrated, true peak -1.5 dBFS, LRA 2.8 LU. Black frames: none. No background music.
- Lip sync: card at 3.0 / 36.5 s, bubble at 12 / 30 / 58 / 72 s and the recap bubble at 76 s match the
  source at 0.00 s (36.5 s within one 25 fps frame). Her last frame holds from the clip's end to 80.5 s.

## Visual review
- 25 snapshots plus close crops: no cursor, no account name, no download pop-up, no loading spinner; each
  ring on its element; captions one line at phrase breaks; the bubble never covers page text (the Situation
  frame sits 120 px lower to keep its text and the cursor-covered button clear).
- Seen: the jump from the scrolled result page to the Situation page happens inside the 0.28 s crossfade.

## Not verified by ear
Audio checked by measurement only.

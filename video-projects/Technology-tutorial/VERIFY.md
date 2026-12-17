# VERIFY: The six STRIDE tabs

Deliverable: `renders/stride-tabs-final.mp4`, 1:50.05, 1920x1080, 30 fps, H.264 High, video 10.0 Mbps
(constant; the CRF 10 master is only 2.1 Mbps because the picture is mostly static UI, so the extra bits
are padding, not detail), AAC 256 kbps from `assets/audio/mix.wav`.
Master: `renders/stride-tabs-master-crf10.mp4`. Review draft: `renders/stride-tabs-draft.mp4`.

## Structural gates
- `node ../../scripts/preflight.mjs .`: all checks passed.
- `npx hyperframes lint`: 0 errors, 0 warnings.
- `npx hyperframes validate`: no console errors, 61 text elements pass WCAG AA.
- Builder: no picture hold longer than 5.5 s; longest caption 88 characters (2 lines).

## Measured on the final
- Loudness -16.2 LUFS integrated, true peak -1.5 dBFS, LRA 3.2 LU.
- UI effects peak about 14 dB under the voice (sfx stem max -15 dBFS vs voice -1.1 dBFS before the master).
- Black frames: none (blackdetect d=0.05).
- Voice onsets in the render vs the timeline: S is 18.24 (ring 18.24), D is 66.11 (ring 66.25),
  E is 84.65 (ring 84.70). The aligner put "S is", "R is" and "I is" 0.2-0.25 s late; these were
  corrected from the waveform (`captions.onsets` in tut-plan.json). The spelled S-T-R-I-D-E letters were placed from the
  waveform envelope (5.62, 6.08, 6.58, 7.08, 7.68, 8.18 s voice time).

## Visual review (frames read)
- Snapshots at 37 moments plus a 1 fps strip of the whole draft, and 28 frames from the final
  (`review/`). Checked: outline on the named element, nothing over the caption pill, no clipping, no
  live cursor, captions 2 lines max, recap three lines + "Up next" held 4.3 s.
- Fixed after review: redaction blur showing at the frame edge (nav framing narrowed); the "0 of 50
  suburbs scored" loading line in the wide map shot (map framed below it, move motion-blurred); half-blank
  views after the Investigation and Deal Zone clicks (camera goes to content right after the click);
  duplicate "Recap" label; recap line wrap; kicker repeating the breadcrumb.

## Not verified by ear
I cannot listen. Audio joins were checked by measurement only (loudness, peaks, onset envelopes, duck
levels). Please listen to: the cold open swell, the chapter swishes, the pop density in the intro
(six rings in 0.5 s, thinned to two cues per 0.35 s), and the bed under the recap.

## Readiness tests
- Mute test: step label, S T R I D E rail, notes ("Where should I be looking?", "Coming later...") and
  captions carry every idea with sound off.
- Pause test: every pause shows the tab or element being discussed, except the source gaps listed in
  EDIT-NOTES.md (Real Estate, Execute, investigation numbers), where the tab itself is shown.
- Phone test: tab letters, buttons, headings and step labels render at 40-90 px. App body text in
  outlined phrases renders at 22-30 px (the source UI is 14-16 px and the recording is soft); it is
  readable on a 6-inch screen held at normal distance but not comfortable. A sharper re-record fixes it.

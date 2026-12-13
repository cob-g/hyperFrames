# VERIFY: Tutorial 01, Complete your situation profile

Deliverable: `renders/situation-profile-tut01-final.mp4`, 1:10.4, 1920x1080, 30 fps, H.264 10.0 Mbps CBR,
AAC 256 kbps. Master: `renders/situation-profile-tut01-master-crf10.mp4`.

## Structural gates
- preflight: all checks passed. `hyperframes lint`: 0 errors, 0 warnings. `validate`: no console errors,
  18 text elements pass WCAG AA.
- Builder dry run: no warnings (no ring outside its view or behind the caption pill, no hold > 5.5 s
  outside the presenter segments). Camera: 0 zooms, one same-scale scroll (41.35-45.65 s voice).

## Measured on the final
- -16.2 LUFS integrated, true peak -1.5 dBFS, LRA 2.8 LU. Black frames: none.
- No background music: the mix is voice + UI effects; 0.5 s pauses in the voice are silent (-40 dB).
- Lip sync: the avatar card in the render matches the source clip at the same voice time with 0.00 s
  offset at 3.0, 5.2, 35.0, 36.4 and 63.0 s video, and within one 25 fps frame at 64.5 s.

## Visual review
- 22 snapshots (`snapshots/`) and 4 frames from the final (`review/final_grid.png`). Checked: no cursor,
  no hover highlight, no account name, no loading skeleton; every ring on its element's edge
  (`work/plates/snap_*.png`); captions one line, broken at phrases; the Strategic Fit ring sits above the
  caption pill after the scroll; recap shows the logo, three lines and "Next".
- Seen: each cut between the avatar and the app is a 0.45 s crossfade, so for that moment the card and the
  app overlap.

## Not verified by ear
Audio checked by measurement only. Listen to the swish on each avatar cut and the pops on the rings.

---

# v2: talking bubble between presenter segments (2026-11-20)

Deliverable: `renders/situation-profile-tut01-v2-final.mp4`, 1:10.4, 1080p30, 10.2 Mbps, AAC 256 kbps
(v1 kept: `renders/situation-profile-tut01-final.mp4`).

- Owner's request: when the avatar leaves the centre she becomes a small round avatar in the top left and
  keeps talking. `presenter.pip`: the card morphs (0.85 s, power3.inOut) into a 172 px bubble at (22, 18),
  white rim + blue line, a blue halo that follows the voice level; it grows back for "Answer honestly".
  The outro fades out as before. `dock` covers the app's logo block with the header colour and sets the
  proptix.ai logo beside the bubble (scrolls away with the header during the scroll).
- lint 0/0; -16.2 LUFS, true peak -1.5 dBFS; no black frames.
- Lip sync: card at 5.2 / 36.4 s and bubble at 20.0 / 50.0 / 58.0 s match the source at 0.00 s; bubble at
  27.5 s within one 25 fps frame.
- Read: 16 snapshots plus a mid-morph frame and a full-size crop of the bubble. While she is in the bubble,
  it covers no step, button or highlight.

---

# v3: bubble top right, nod, name tag, bubble through the recap (2026-11-20, local builder)

Deliverable: `renders/situation-profile-tut01-v3-final.mp4`, 1:08.2, 1080p30, 10.2 Mbps, AAC 256 kbps
(v1 and v2 kept). Built with `work/build-local.mjs`; the skill is unchanged for these three features.

- lint 0/0; -16.0 LUFS, true peak -1.5 dBFS; no black frames. Builder warning "recap.at before the last
  word" is intended (the recap now plays under her last line).
- Lip sync: bubble at 20.0 / 55.6 s and the recap bubble at 64.0 s match the source at 0.00 s; 27.5 s
  within one 25 fps frame.
- Read: snapshots of the bubble, the nod (before / at / after), and the recap; full frames from the final.
  The app's logo is untouched; the bubble and tag sit over the empty top-right corner and the empty end of
  the step bar; nothing named is covered.

---

# v4: no nod, tag "Sage", Sage held to the last frame (2026-11-20, local builder)

Deliverable: `renders/situation-profile-tut01-v4-final.mp4`, 1:08.2, 1080p30, 10.2 Mbps, AAC 256 kbps.
- lint 0/0; -16.0 LUFS, true peak -1.5 dBFS; no black frames.
- Bubble lip sync at 20.0 / 45.0 / 56.0 s: 0.00 s offset.
- Ending: frames at 65.5, 65.75, 66.0 and 68.1 s show the recap bubble on her last frame (a smile) with
  no jump where the clip ends (64.08 s voice) and no fade-out; the "Sage" tag stays to the end.

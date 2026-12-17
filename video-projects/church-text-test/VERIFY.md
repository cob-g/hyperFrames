# VERIFY: church-text-effect skill test

Footage: may-shorts-19 raw clip (symlink), its Whisper word transcript. 1080x1920 at 30 fps.

- Builder: 9 phrases, 56 words, 1 hero; no warnings after re-planning to the lower anchor.
- `preflight.mjs`: all checks passed. `hyperframes lint`: 0 errors, 0 warnings.
- Draft render `renders/church-text-test-draft.mp4` (599 frames).
- `ct-audit.mjs`: 56/56 word boxes on their cue frames, every exit flash present, no black frames.
  Negative test: the same render against cues shifted 5 frames scores 6/56 and FAILs.
- Watched as frame tiles (not at full speed): box per word at its footprint, emphasis double
  flash, exit flash, hero surviving the 2nd flash frame then flying 5 frames with blur, inverted
  coral card, tight right-aligned stack, staircase with drift, colour exit to coral.
- Placement: the first plan used the headroom anchor and put type on the hair; the probe sheet
  showed no headroom in this framing, so the plan moved to the lower anchor on the dark shirt.
- Not done: full-speed viewing with sound; no listening pass.

# QA report: day-07-review-and-30-day-target-v2

## 1. Captions vs. voice (measured on the finished render)

- Captions checked: 310; matched to the spoken audio: 309.
- Timing: captions appear 0.06 s before the first word (median); 80 % of them between 0.06 and 0.08 s.
- Problems: late 0, early 0, cut off before the words end 0, too brief to read 1, blink between captions 0, wrong text 1.

  - CHECKED, fine: 1:02.8 cap33 (unmatched): "in Proptix:" lead None s, tail None s. Checked: whisper hears 'in proptics', so the matcher cannot pair it. Transcript timing: 'in Proptix.' spoken 62.88-63.42 s, caption 62.82-64.00 s: on time.
  - CHECKED, fine: 2:43.6 cap84 (brief): "Fifth," lead 0.06 s, tail 0.42 s. Checked: 'Fifth,' is one word followed by a 0.48 s pause in Sage's voice (-51 dB); the caption holds through the pause and changes as 'set a practical weekly rhythm' starts. Natural.

## 2. Motion and layout (every 0.25 s of the timeline, measured in the compiled page)

- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the caption area, no text spilling out of its card, no leftovers from a previous chapter.

## Verdict

PASS: nothing a viewer would notice was found (2 flag(s) checked by hand, see above).

# QA report: day-03-first-shortlist-v3

## 1. Captions vs. voice (measured on the finished render)

- Captions checked: 301; matched to the spoken audio: 298.
- Timing: captions appear 0.07 s before the first word (median); 80 % of them between 0.05 and 0.07 s.
- Problems: late 0, early 0, cut off before the words end 0, too brief to read 1, blink between captions 0, wrong text 3.

  - CHECKED, fine: 1:26.8 cap41 (unmatched): "and prioritise." lead None s, tail None s. Whisper spells it 'prioritize'; the caption appears 0.06 s before Sage says 'and' (86.83 s).
  - CHECKED, fine: 3:52.1 cap114 (unmatched): "B and C as placeholders for actual" lead None s, tail None s. Whisper merges 'B and C as' into 'B, and Cas'; the caption appears 0.06 s before Sage says 'B' (232.11 s) and stays until 'actual' ends.
  - CHECKED, fine: 4:57.0 cap144 (brief): "Fifth," lead 0.08 s, tail 0.42 s. A one-word step label ('Fifth,'), 0.78 s on screen at 8 characters per second: readable, same as 'First,' to 'Fourth,'.
  - CHECKED, fine: 6:13.3 cap182 (unmatched): "B and C with actual identifiers or" lead None s, tail None s. Whisper merges 'B and C with' into 'Band Cwith'; the caption appears 0.06 s before 'B' (373.35 s) and stays until 'or' ends.

## 2. Motion and layout (every 0.25 s of the timeline, measured in the compiled page)

- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the caption area, no text spilling out of its card, no leftovers from a previous chapter.

## Verdict

PASS: nothing a viewer would notice was found (4 flag(s) checked by hand, see above).

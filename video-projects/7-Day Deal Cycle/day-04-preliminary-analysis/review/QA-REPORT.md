# QA report: day-04-preliminary-analysis-v3

## 1. Captions vs. voice (measured on the finished render)

- Captions checked: 340; matched to the spoken audio: 340.
- Timing: captions appear 0.07 s before the first word (median); 80 % of them between 0.05 and 0.07 s.
- Problems: late 0, early 0, cut off before the words end 0, too brief to read 1, blink between captions 0, wrong text 0.

  - CHECKED, fine: 10:24.8 cap306 (brief): "do it," lead 0.06 s, tail 0.44 s. Two short words ('do it,' from 'who should do it,'), 0.78 s on screen at 8 characters per second: readable; it starts 0.06 s before the words.

## 2. Motion and layout (every 0.25 s of the timeline, measured in the compiled page)

- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the caption area, no text spilling out of its card, no leftovers from a previous chapter.

## Verdict

PASS: nothing a viewer would notice was found (1 flag(s) checked by hand, see above).

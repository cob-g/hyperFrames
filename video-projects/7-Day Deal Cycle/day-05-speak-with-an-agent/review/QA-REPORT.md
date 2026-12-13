# QA report: 7-Day Deal Cycle, Day 05 v2

## 1. Captions vs. voice (measured on the finished render)

- Captions checked: 370; matched to the spoken audio: 370.
- Timing: captions appear 0.06 s before the first word (median); 80 % of them between 0.06 and 0.08 s.
- Problems: late 0, early 1, cut off before the words end 0, too brief to read 5, blink between captions 0, wrong text 0.

  - CHECKED, fine: 5:34.2 cap166 (brief): "'What do you know about the property" lead 0.05 s, tail -0.03 s. Sage says this part of the prompt quickly (34 characters in 1.24 s); the caption changes exactly with her speech and the sentence continues on the next caption.
  - CHECKED, fine: 5:44.4 cap173 (brief): "Fifth:" lead 0.05 s, tail 0.41 s. One-word step label ('Fifth:'), 0.74 s, Sage pauses after it.
  - CHECKED, fine: 5:56.5 cap180 (brief): "or," lead 0.07 s, tail 0.39 s. One word ('or,') between two quoted follow-up prompts, 0.66 s; Sage pauses before and after it.
  - CHECKED, fine: 8:35.9 cap262 (brief): "Also," lead 0.08 s, tail 0.46 s. One word ('Also,'), 0.78 s, Sage pauses after it.
  - CHECKED, fine: 10:49.1 cap331 (early): "recontact; do not record a conversation" lead 1.18 s, tail 0.02 s. Whisper splits 'recontact' into 're contact', so the check timed it from 'do'; Sage says 're-contact' at 649.14 s, 0.06 s after the caption appears.
  - CHECKED, fine: 11:18.9 cap346 (brief): "assessment." lead 0.1 s, tail 0.34 s. One word ('assessment.') ending a sentence, 0.76 s, readable.

## 2. Motion and layout (every 0.25 s of the timeline, measured in the compiled page)

- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the caption area, no leftovers from a previous chapter.

## Verdict

PASS: nothing a viewer would notice was found (6 flag(s) checked by hand, see above).

# QA report: 7-Day Deal Cycle, Day 06 v2

## 1. Captions vs. voice (measured on the finished render)

- Captions checked: 335; matched to the spoken audio: 334.
- Timing: captions appear 0.06 s before the first word (median); 80 % of them between 0.06 and 0.07 s.
- Problems: late 0, early 0, cut off before the words end 0, too brief to read 3, blink between captions 0, wrong text 1.

  - CHECKED, fine: 2:52.3 cap84 (brief): "Fifth," lead 0.08 s, tail 0.4 s. Checked: 'Fifth,' is one word followed by a 0.46 s pause in Sage's voice (-44 dB); the caption holds through the pause and changes as 'save the work' starts. Natural.
  - CHECKED, fine: 3:39.5 cap109 (unmatched): "In Proptix," lead None s, tail None s. Checked: whisper hears 'in prop ticks', so the matcher cannot pair it. Transcript timing: 'In Proptix,' spoken 219.56-220.18 s, caption 219.50-220.64 s: on time.
  - CHECKED, fine: 4:01.6 cap121 (brief): "Now" lead 0.06 s, tail 0.42 s. Checked: 'Now,' is one word followed by a 0.84 s pause (-39 dB) before 'start with the acquisition'; the caption holds through the pause. Natural.
  - CHECKED, fine: 7:54.9 cap230 (brief): "Also" lead 0.06 s, tail 0.48 s. Checked: 'Also,' is one word with a 0.5 s breath before 'remember'; the caption changes exactly as 'remember' starts. Natural.

## 2. Motion and layout (every 0.25 s of the timeline, measured in the compiled page)

- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the caption area, no text spilling out of its card, no leftovers from a previous chapter.

## Verdict

PASS: nothing a viewer would notice was found (4 flag(s) checked by hand, see above).

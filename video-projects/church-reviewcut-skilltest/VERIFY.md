# Verification: the review-cut stage of church-editing-style-improve (2026-11-07)

This tests the service-recording stage added to the skill, using the Beyond Ordinary service (`2026-11-01 09-07-33.mp4`,
1 h 52 min). The approved review project (`reel-highlights-1101`) is the reference.

| Test | Result |
| --- | --- |
| `snap-cuts.mjs` on the original rough times | All 13 clip edges within 0.017 s (half a frame) of the approved review cut's `sourceStart`/`sourceEnd` |
| Clips found by their words (`say` + `near`) | Same cut points as from typed rough times, all 13 |
| `transcribe-service.mjs` on 33:30-35:10 | 175 words. 147 match the original transcript word and time (median difference 0 s). 17 s of compute |
| Loop repair on 15:00-22:30 (worship) | The first pass looped on "washed in the water" from about 19 min to the chunk's end. The `-mc 0` re-run recovered the host's prayer and announcements ("Hello, welcome po sa HPCI North Caloocan…") |
| The loop detector on the original first run's log | Flags the "Here I am to say that you're my God" loop (a 9-word phrase) |
| `review-cut.mjs` end to end (`review/selection.review-v1.json`) | Exit 0. 13 clips, 95 aligned words. `renders/church-reviewcut-skilltest-review.mp4` is 1080x1920, 30 fps, 62.1 s. The generated CUT-REVIEW.md has the approved review's arc, clips and reel times (0:00.0-1:01.5) |
| Frames (a mid frame of every shot, and the k09 walk at 1.6 fps) | The speaker is in frame in every shot; the lower-third is painted out; captions sit on the floor. In k09 the follow drifts to the right edge at the end (the `lag` warning, 0.75), which is fixed by `split` |
| The template selection (`--no-render`) | 14 of 14 shots match the approved edit's `ce-plan.example.json`: scales, the locked hook (x 0.565), and the k09 split (x 0.57) all equal, and every edge within half a frame. The exception is the last shot, which the edit ran 0.17 s into the handle for the closing fade |
| Re-cuts after a change | k02, k09 and k12 (their tails changed) were cut again; k01 was reused |

## Not done

- **Full transcription:** the 1 h 52 min service was not transcribed in full here. Two windows
  were tested; the full run is the same code over more chunks.
- **Review render:** the review render was not listened to in full. The joins come from the same
  snapped edges as the approved review.

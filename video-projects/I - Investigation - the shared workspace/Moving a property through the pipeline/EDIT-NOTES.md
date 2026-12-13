# Investigation: Moving a property through the pipeline (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/I - Investigation - the shared workspace/Moving a property through the pipeline"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Moving a property through the pipeline.mp4`) | 96.3 s, 1080p60: Investigation page; the "ChatGPT started debugging this browser" bar 12-92 s; the "New" stage opened at 45.5 s (one card, 175 Lindsay Road, with its "»" arrow). Its own audio is never used (the owner: mute any music in it) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Moving a property through the pipeline.mp4`) | 53.6 s, vertical with bars (cropped to 816x1080); matches the owner's pasted script (the folder's .txt has an extra "In the recording," before "opening a stage") |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- Plates only from the bar-free stretches: page 0.5-11.5 s, New stage open 92.8-96 s; no cursor in either.
- Account name filled; chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | Your pipeline ... a simple way to see what needs attention | presenter card | OK |
| 5.6 | The six stages are new ... decision made | the pipeline row, then each stage pill on its word | OK |
| 12.6 | Begin with new ... making contact ... contact made ... follow-up ... revisit | each pill again on its word | OK |
| 29.0 | without confusing them with live conversations | Making Contact, Contact Made, Follow Up together | OK |
| 31.0 | Decision made is for a property where you've resolved | Decision Made | OK |
| 34.8 | Opening a stage reveals property cards | New clicked, the stage opens (recorded), the card | OK |
| 37.4 | an arrow beside a card ... moving it forward | the "»" arrow | Partial: the recording does not click it or show a move |
| 40.9 | Treat each change as a real status update ... research before advancing | presenter card, chips | OK |
| 48.4 | so the pipeline supports decisions | recap with the bubble | OK |

## What I could not do

- No card is actually moved to another stage in the recording (every stage but New shows 0).
- Recap has no "Next" button (the owner: no next lesson for this one).

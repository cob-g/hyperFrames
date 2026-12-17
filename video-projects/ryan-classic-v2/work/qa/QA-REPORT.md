# Ryan-skills QA (2026-11-27 21:06)

Project: video-projects/ryan-classic-v2   (build only: run again with --render <file> after rendering)

## 0 error(s)

## 1 warning(s)
- warn  [S1] #b9-hp shows from its beat's start (83.20 s) until its animation at 91.10 s - intended? (Classic's hub ring does this and reads as the hub's edge)

## passed
- ok   [S1] no element shows before its entrance
- ok   [S2] element ids are unique
- ok   [S3] every tween target exists
- ok   [S4] no overlapping opacity tweens
- ok   [S5] all tweens start inside the composition
- ok   [S6] 11 media files present, every video has an id
- ok   [S6] no player borders on 7 clip/still edges
- ok   [C1] dry run clean: every beat and part resolves on its spoken words
- ok   [C2] each format used once (hook, title, counter, progress, compare, phones, timeline, chapters, callout x8, hub, section x2, checks, prompt, vault, tip, endslate)
- ok   [C3] 8 beats in the first minute
- ok   [C4] after the first minute: 5 designed beats, longest gap 115 s
- ok   [C5] every later takeover leaves on the gold light
- ok   [C6] ends on the end slate at 7:39 with 5.5 s to fade
- ok   [C7] 104 sounds; 9 bubble pops (the reference's own); no zips; risers only into flashes; no music
- ok   [C8] bubble follows the footage's 2 shape change(s)
- ok   [C9] every counter shows a number that is spoken on it
- ok   [C10] layout inspected at 48 beat times: no text or card spills (0 info notes: designed bleeds)
- ok   [C11] 24 beat frames in work/qa/beats + work/qa/beats-sheet.png: LOOK at every one (no text on the chart line or bubble, no clipped title, face centred)
- ok   [C13] no clip outlasts its media (no frozen clips)

Measured, not watched or heard: look at work/qa/beats-sheet.png (and the render sheets) and listen before delivering.

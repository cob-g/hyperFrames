# Target: Open Report — livability, crime and hazard (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut). Rebuild:
`tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs "video-projects/T-
Target Choosing a suburb/Open Report — livability, crime and hazard"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/Open Report — livability, crime and hazard.mp4`) | 105.7 s, 1080p60, silent: the Buderim report scrolled in 4 steps (Livability, Crime, Property Risks, Lifestyle); the "ChatGPT started debugging this browser" bar from 13 s to the end |
| `assets/source/avatar-raw.mp4` (`~/Downloads/Open Report — livability, crime and hazard.mp4`) | 68.7 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.22 s.
- One tall page (2041 px) stitched from the 5 scroll positions (first one bar-free; bar ones shifted 65 px;
  scrolls 0, 432, 810, 1026 by row matching); the camera moves where the recording scrolled. Cursors and the
  floating chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | what it may be like to live in the area ... environmental and physical considerations | presenter card, chips | OK |
| 9.9 | liveability scores ... benchmarked against the surrounding region ... not rankings against every suburb | Livability bars, "Scores are 0-100 against the Sunshine Coast benchmark" (then amber) | OK |
| 19.9 | crime section ... incident rates per 100,000 ... by category ... national comparison ... assessment | Crime, Suburb (per 100k), the category table, National / Vs National, the assessment column | OK |
| 31.4 | context, not a shortcut to a decision about a whole suburb | Verdict "Very low" (amber) | OK |
| 35.8 | flood and bushfire overlays ... suburb-level indicators | Property Risks, Flood Coverage, Bushfire Coverage, "not property-level risk" | OK |
| 40.9 | not a property-specific certificate ... its own checks | presenter card, chips | OK |
| 47.6 | transport, shops, hospitals, the beach, the distances, slope, steep blocks | Lifestyle: train, shop, hospital, beach, the distances, Median Slope, Steep Blocks; slope again in amber | OK |
| 60.4 | note where the information sits | recap with the bubble, "Next: Open Report — market signals and trends" | OK |

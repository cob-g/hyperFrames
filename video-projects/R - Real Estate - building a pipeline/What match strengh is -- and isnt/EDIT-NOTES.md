# Real Estate: What match strength is — and isn't (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/What match strengh is -- and isnt"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/What match strengh is -- and isnt.mp4`) | 107.3 s, 1080p60, silent: the listing cards scrolled in large steps (175 Lindsay Rd 88%, 39 Power Rd 85%, a 71% card, 49 Cumberland Way 62%); the "ChatGPT started debugging this browser" bar from 6 to 96 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/What match strengh is -- and isnt.mp4`) | 58.4 s, vertical with bars (cropped to 816x1080); matches the pasted script (the transcriber doubled "what" in "what to buy": removed) |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.24 s.
- The scroll steps are too large to overlap, so each position is its own plate (cuts where the recording
  scrolled): A and D bar-free; B and C under the bar, shifted up 65 px (all content kept, the last 65 rows page
  white, under the captions). Cursor and floating chat button removed.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | a high match strength ... still a poor investment | presenter card, chips | OK |
| 5.6 | how closely a listing aligns with your strategy | Match Strength 88% ("How closely this aligns with your strategy") | OK |
| 11.0 | a relevant signal, not a feasibility result, a valuation or a guarantee | presenter card, chips | OK |
| 17.4 | a 90% match that needs expensive work or a price well above market | 88%, Condition "Unknown" (amber), Price $4,500,000 (amber) | OK (example, not a claim about this listing) |
| 24.2 | test the numbers and risks | Analyse This Property | OK |
| 26.9 | a lower match might be worth exploring | a 71% card | OK |
| 31.9 | compare the range ... unusually cheap or inconsistent | 62% card; Price "N/A" (amber) | OK |
| 39.0 | the explanatory bullet points ... property-specific details ... as starting points | "How it fits your strategy", the details row, match + bullets | OK |
| 49.9 | make your own decision through investigation | Analyse This Property | OK |
| 52.0 | what to look at first, not what to buy | recap with the bubble; "Next: On-market versus off-market leads" | OK |

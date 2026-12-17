# Real Estate: On-market versus off-market leads (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/R - Real Estate - building a pipeline/On-market versus off-market leads"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/On-market versus off-market leads.mp4`) | 99.1 s, 1080p60, silent: Real Estate with On-Market Listings (0-6 s), switched to Off-Market Leads ("Find Off-Market Opportunities"), the off-market focus dropdown opened (33-76 s, every option "coming soon"); the "ChatGPT started debugging this browser" bar from 6 to 77 s |
| `assets/source/avatar-raw.mp4` (`~/Downloads/On-Market vs Off-Market Leads in Proptix_1080p.mp4`) | 43.0 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.26 s.
- Plates: On-Market (bar-free start) and Off-Market (bar-free end); the open dropdown is lifted from under the
  bar (65 px shift) into the clean Off-Market page. Account name filled.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.3 | two ideas: on-market listings and off-market leads | presenter card, chips | OK |
| 8.0 | on-market ... advertised through listing channels ... public information | On-Market Listings, "(realestate.com.au, domain, etc.)", Browse more on REA | OK |
| 16.1 | Off-market research is different | click Off-Market Leads, "Find Off-Market Opportunities" | OK |
| 18.2 | focus areas: long-held owner-occupiers, zoning or block advantage, DA fatigue | the focus dropdown; each option as a row band on its word | OK |
| 26.2 | marked as coming soon ... not yet available | "Off-market searches are coming soon." and the option list (amber) | OK |
| 31.6 | not an offer to sell, not a motivated owner | presenter card, chips | OK |
| 36.5 | verify ... whether an approach makes sense | recap with the bubble; "Next: Importing a listing from an REA PDF" | OK |

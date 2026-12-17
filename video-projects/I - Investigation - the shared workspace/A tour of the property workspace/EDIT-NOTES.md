# Investigation: A tour of the property workspace (edit notes)

Skill: `technology-tut-editing-style-v2`, avatar standard (presenter card + talking bubble "Sage", chips on
the card, bubble through the recap holding her last frame, no music; silent head cut; no stage whoosh).
Rebuild: `tut-plates-v2.py` on this project, then `python3 work/stitch.py`, then `build-tut-v2.mjs
"video-projects/I - Investigation - the shared workspace/A tour of the property workspace"`.

## Sources (raw files untouched)

| File | What it is |
| --- | --- |
| `assets/source/screen-raw.mp4` (`~/Movies/A tour of the property workspace.mp4`) | 94.1 s, 1080p60, silent: the Investigation page (pipeline, Add property by address, the property selector, strategy tabs, renovation types); the "ChatGPT started debugging this browser" bar from 2.2 s; pipeline "New" opened (~21-33 s), the selector opened (35-43.5 s), a stuck drag ghost "✓ 175 Lindsay Road" from 43.7 s, scroll to the Sage tip / steps / Renovation overview (69 s) |
| `assets/source/avatar-raw.mp4` (`~/Downloads/A tour of the property workspace.mp4`) | 52.8 s, vertical with bars (cropped to 816x1080); matches the pasted script |

## Source audit and fixes

- Silent head: avatar and voice both cut 0.92 s in (frame-exact); first word at 0.2 s.
- Top page plate: the only bar-free stretch (0.2-2.0 s); account name filled, chat button removed.
- Selector-open plate (35.3-43 s, under the bar): page shifted up 65 px (row-matched); the cursor resting in the
  selector field the whole time (and its faint halo) covered with the same empty field area from the top plate.
- Not used: everything after 43.7 s carries a stuck drag ghost of the selected address over the page (it covers
  the price on the lower Renovation overview), so the lower page is not shown.

## Said vs shown

| Voice | Words | Shown | Status |
| --- | --- | --- | --- |
| 0.2 | Welcome to the Investigation Workspace ... finding a property to deciding how to create value | presenter card, chips on their words | OK |
| 8.3 | Across the top, your property pipeline, from new through to decision made | the pipeline row, "New", "Decision Made" | OK |
| 13.3 | add an Australian address | the "Type Australian address" field | OK |
| 15.6 | or select a property you've already started investigating | the selector opens (recorded), 175 Lindsay Road row | OK |
| 18.9 | Once a property is selected ... your strategy | the selector, "Choose how you want to create value from this property" | OK |
| 23.2 | Renovation, new build, subdivision and hybrid ... separate paths | each tab on its word, then the tab row | Partial: only Renovation is open in the recording |
| 29.4 | Each one changes the kind of project | gentle zoom: Cosmetic / Structural renovation | OK |
| 32.5 | three connected decisions: which property, which strategy, what next | presenter card, three chips | OK |
| 40.2 | getting familiar with that layout ... each of those decisions | "Investigation", then pipeline, selector, tabs | OK |
| 47.0 | use the workspace with a clear purpose | recap with the bubble | OK |

## What I could not do

- Recap "Next": "Adding any property by address" (from the lesson folders; confirm the order).

## Layout note

- The usual corner bubble (1722, 12) sat on the pipeline's "Decision Made" chip on this page, so the bubble
  moves to the empty right margin under the pipeline: `pip.at` [1762, 178], `d` 144.

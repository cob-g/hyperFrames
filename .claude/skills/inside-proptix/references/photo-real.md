# Photo-real houses

The owner asked for real-looking houses instead of illustration, and chose **OpenAI image generation through
Codex's built-in image tool** (feature `image_generation`, on with the ChatGPT login; no API key). Not Kie.ai (its
key in `.env` was empty), not Gemini images, not stock footage. If the tool is unavailable, stop and ask the
owner; never switch provider on your own.

## The set (in `assets/photo/`, 1920x1080 JPG; originals 1672x941 in the project's `work/photo-raw/`)

| File | Content | Used |
| --- | --- | --- |
| `banksia-front.jpg` | 14 Banksia Street: pale grey-green 1970s weatherboard, dark corrugated hip roof, chimney, white picket fence, Colorbond side fence, jacaranda in flower left, gums and power lines behind | Scene 02 listing card; later scenes |
| `street-wide.jpg` | The same house from across the street: road and kerb foreground, brick neighbour right, power pole | Scene 01 opening plate, dimmed behind the tabs |
| `banksia-angle.jpg` | Same house, closer three-quarter | Scene 01 paused-course still; later scenes (Find, Assess) |
| `listing-1..3.jpg` | Brick veneer with garage; renovated sage Federation weatherboard; elevated Queenslander on stumps | Listing thumbnails (Scene 01; Real Estate results later) |
| `open-home-sign.png` + `-shadow.png` | Blank photo-real A-frame, transparent cut-out; face corners (116,64) (882,63) (824,1184) (54,1161); shadow at (-315,1040) from the sign origin, same scale | Lands at 2.0 s on the nature strip; "OPEN HOME / SAT 10:00" is HTML text |

New Banksia shots (renovated "after", kitchen, aerial with the 556 m2 block) must reference `banksia-front.jpg`
(or repeat its exact description) so it stays the same house. Keep the "Hypothetical scenario" / "Illustrative
figures" tags wherever it appears.

## Look rules for every prompt

- Australian suburb: weatherboard and brick veneer, Colorbond fences, jacaranda, gums, power poles with overhead
  lines, wide nature strips, terracotta or corrugated roofs.
- Photographic: natural colour, 35 mm, slight depth of field, warm late-afternoon light for the story house,
  bright listing daylight for listing photos. No HDR, no illustration look.
- Reject: people, number plates, readable house numbers, street-name signs, agency logos, garbled text, warped
  geometry, US houses (column porches, mailboxes, New England clapboard, snow).
- Never generate text: put any sign or label text on as HTML.

## Parallel split that worked (4 workers, about 15 minutes)

- Main: banksia-front -> street-wide -> banksia-angle (sequential, each referencing the last), then all edits to
  the scene that shows them (Scene 01).
- Helper A: three listing homes (parallel generations).
- Helper B: the sign + cut-out + shadow, reporting the face corners.
- Helper C: owns Scene 02; builds and lints the photo change first, then waits for `banksia-front.jpg`.
Budget cap across all: 14 generations; 7 were used. The Codex tool reports no credit figure: log prompts and
output ids in `work/photo-gen*.md`.

## Known limit

1672x941 originals upscaled to 1080p are slightly soft full screen. For the final master, generate at the
largest size the tool allows or sharpen and grain lightly; check at 100%.

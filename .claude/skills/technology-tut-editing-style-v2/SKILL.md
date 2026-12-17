---
name: technology-tut-editing-style-v2
description: Version 2 of the technology tutorial style. Edit a SaaS / software screen recording plus a separate voiceover into a full-screen product tutorial in HyperFrames, 1920x1080. The recording fills the whole frame (v2.2: no header, empty side margins cropped so the app sits a little closer; an optional top bar with logo, step badge, notes and rail is still available); only the caption pill sits over the app. The camera stays calm on a BASE (the whole app) and points with an outline ring that hugs the real element (the button's own border and corner radius, snapped from the plate) on the exact word the narrator names, plus a click pulse and the real page change for every recorded click; it zooms only rarely and gently (about once a minute, 1.6x, sine) for small body text, then returns to base. Cursor, loading indicators, account names and recorder pages are removed from cursor-free still plates built from the real frames. Opens on the logo and the viewer's question, ends on a logo recap with three lines and the next lesson, UI sound effects and an arranged bed, -16 LUFS, delivered at 10 Mbps. Use for "technology tutorial v2", "tech tut style v2", a full-screen SaaS tutorial, a calm tutorial that highlights instead of zooming, product walkthroughs, app tours, feature demos or onboarding videos from a screen recording and a script, or "like the STRIDE tabs v2 video". For the framed-card version (recording in a centred card) use technology-tut-editing-style.
---

# Technology tutorial editing style v2

Same contract as [technology-tut-editing-style](../technology-tut-editing-style/SKILL.md) (v1): the
viewer always sees the thing the voice names, outlined on the word, with nothing invented. v2 changes the
look and the camera. Built and approved on the Proptix "six STRIDE tabs" lesson
(`video-projects/Technology-tutorial-v2`); its full plan is
[templates/tut-plan.example.json](templates/tut-plan.example.json). v1 stays unchanged; never edit it to
build v2.

| | v1 | v2 |
| --- | --- | --- |
| Recording | centred card, 1340 px wide, page around it | fills the whole 1920x1080 frame; empty side margins cropped (`base`), no header (v2.2) |
| Labels | chrome row + step row above the card | v2.2: none on screen, captions carry the step names and notes; optional top bar (`header: true`) with logo, step badge, notes, rail |
| Captions | under the card | solid pill over the bottom of the app (the only overlay) |
| Camera | zoom to zoom, rarely wide | **calm base**: stays on the whole app, rings do the pointing; ~1 gentle zoom per minute for small text |
| Brand | text crumb | the brand logo on the cold open and recap (and in the top bar when it is on) |
| Personal data | blurred | filled with the nav colour (base shows the nav the whole time) |
| Loading lines | framed out | filled with the page colour (base shows the whole page) |

**Avatar / presenter lessons (standard, owner-approved on Tutorial 01 v4):** when the voice comes from a
talking-head video (an AI avatar or a host), use `"presenter"` with `"pip"`
([references/plan-format.md](references/plan-format.md) "Presenter" and "The talking bubble"): the clip
plays continuously in sync; she appears as a portrait card with a side title for the intro and the key
instruction, and between and after those she is a round talking bubble in the empty top-right corner
("Sage" name tag, voice-driven glow) while the app plays. The recap starts during her closing line; the
bubble glides beside it, grows, and holds her last frame to the end. `"music": false` (no background music;
UI effects stay). Full plan: [templates/tut-plan.avatar.example.json](templates/tut-plan.avatar.example.json).
Rejected by the owner: the bubble "nodding" toward highlights. Also standard (owner, Favouriting): cut the avatar's silent
head so she is already talking when the card lands (picture and voice cut at the same frame, plan times
shifted; [references/plan-format.md](references/plan-format.md) "Cut her silent head"), and highlight rows in a
dropdown or tight list with `"band": true` (tinted row + left bar), not an outline. Check every pill or badge
ring at 3x: it must sit on the pill with no light sliver. Text-only targets (headings, labels, notes) and borderless blocks such as charts (title through axis labels)
never hug: leave
`"hug"` off and give `"ringPad": 14` so the ring has breathing room (owner: a hugging ring on "Market Signals" "looks
tight"). When a presenter card opens the lesson, the builder drops the stage-in whoosh (the card's swish is
enough).

**Current look (v2.2, the owner's latest):** `"header": false` (no top bar), `"base": [140, 1780]`
(crop the app's empty side margins: base 1.17x, anchored at the top; if the app already runs edge to edge,
as at a large browser zoom, use `[0, 0, 1920]` so nothing is cut), rings snapped with
`scripts/tut-snap.py` so each one traces the real button, pill or input edge. The owner's words:
the header "is not needed", "maximize the space on the left and right", and a highlight should be "the
exact border of the button". The top bar (`"header": true`, v2.0/v2.1) stays available.

Read [references/tutorial-rules.md](references/tutorial-rules.md) (the owner's rules, with the v2
exceptions marked) and [references/base-camera.md](references/base-camera.md) (highlight first, zoom rarely: the owner found
frequent zooms dizzying) before planning. Load
[hyperframes](../hyperframes/SKILL.md) for the composition contract. The sound palette and bed are this skill's own
`scripts/px-sfx.mjs` and `scripts/px-bed.mjs`. Never hand-edit `index.html`; change the plan and rebuild.

## Workflow

1. **Project.** `npm run new-video -- <slug>`; raw recording and voice untouched; voice to
   `assets/audio/vo.wav`; the brand logo (PNG with transparency, for a light background) to
   `assets/brand/`. Trim it and drop the near-transparent fringe: alpha < 48 to 0, crop to the alpha
   box, 144 px tall (see "Logo" in [references/base-camera.md](references/base-camera.md)).
2. **Survey**: `python3 .claude/skills/technology-tut-editing-style-v2/scripts/tut-survey.py <recording> work/survey`.
3. **Transcribe, align, fix onsets** exactly as v1 (`tut-onsets.py` for letters and "X is" lines).
4. **Said vs shown** in `EDIT-NOTES.md` ([templates/EDIT-NOTES.template.md](templates/EDIT-NOTES.template.md)).
5. **Plates**: `work/plates.json` + `python3 scripts/tut-plates-v2.py <project>`. Because the base shows
   the whole app for seconds at a time, use `fill` patches (page or bar colour) for account names
   (`"plate": "*"`) and for transient loading lines ("0 of 50 scored", progress bars). Fill only
   loading / progress UI and personal data, never real content.
6. **Rects, snapped** (v2.2): rough boxes in `work/rects.json`, each with a `"snap"` mode (`box` for bordered
   buttons, inputs and cards, with `"contrast"` 6-14 for faint or disabled borders; `fill` for an active
   pill; `ink` for text, `"words": true` for a phrase inside a sentence; `"like": "tabT"` to give inactive
   tabs the active pill's shape). Run `python3 scripts/tut-snap.py <project>` and look at every
   `work/plates/snap_<plate>.png`: each ring must sit exactly on the element's edge. A rough box that
   reaches into the next word or button makes the ring swallow it; tighten the box and rerun.
7. **Plan** `tut-plan.json` ([references/plan-format.md](references/plan-format.md)). Start with the
   camera at `"BASE"` and leave it there: give every named thing a `ring` on its word. Add a zoom
   (`cam` + `"stay": true`, then a `"BASE"` cam when the voice moves on) only for small body text the
   voice dwells on, about one per minute. If the dry run reports a long hold, add a meaningful ring,
   not a zoom.
8. **Dry run**: `node .claude/skills/technology-tut-editing-style-v2/scripts/build-tut-v2.mjs <project> --dry`
   prints every camera move, zooms per minute and warnings: rings outside the view or under the
   caption zone, avoided regions on screen, holds over 5.5 s.
   **Said vs shown:** put the spoken words first in each ring / note / click / step event's `"_"` comment
   (up to the first `,` `;` `:` or `(`). The dry run warns when those words are not spoken within 1.5 s of
   the event, when they are also said within 40 s at a mention that has no event (the event may sit on the
   wrong mention: a proptix-editing-v5 chip once popped at 1:33 on an earlier "indicative" instead of its own
   line at 1:50), and when a `ringsAt` walk goes backwards. Check each against the transcript; once a
   repeated phrase is confirmed, add `#n` (which mention) to the comment to mark it checked.
9. **Build** (without `--dry`), then the gates.
10. **Deliver**: `bash .claude/skills/technology-tut-editing-style-v2/scripts/tut-deliver.sh <project> <slug>`.

## The style

| Element | Spec |
| --- | --- |
| Canvas | 1920x1080, 30 fps |
| Layout (v2.2) | no header; the plate fills 1920x1080 at base 1.17x (`base` [140, 1780], top anchored), the bottom ~62 plate px fall under the caption zone; cold open and recap carry the logo |
| Top bar (optional) | white, 96 px, hairline #DCE5F1 + soft shadow onto the recording. Logo 50 px tall at x 36; divider at 262; step badge 58 px navy #04213D (Poppins 32 letter) at 290; kicker Inter 700 16 tracking .16em #1556C4; title Poppins 700 34; notes right of centre (Inter 600 23 pill, tone colours as v1); step rail 44 px chips at the right |
| Stage | v2.2: the stage is the full 1920 x 1080; with the top bar on it is 1920 x (1080 - bar) under the bar. White behind the plate |
| Camera | base = whole app, where the camera lives; rare zooms fit the element into the safe area (x 40-1880, y 24 to 190 px above the viewport bottom), capped at 1.6x; sine.inOut 1.2 s in, 1.1 s out; no pans between zooms |
| Rings | snapped rects hug the element: drawn on its edge with its own corner radius, 3 px stroke outside, faint 4 px halo; unsnapped rects keep 7 px clearance, radius 10; rows in a dropdown or tight list use `"band": true` (tinted row + left bar) |
| Click | 54 px ring pulse on the control; plate dissolve 0.28 s, 0.12 s later |
| Captions | script text, 2 lines (88 chars), Inter 600 40 in a solid #1A334D pill 30 px above the bottom, max 1400 wide, product terms #7ED8FF |
| Cold open | logo 72 px, kicker, Poppins 84 question; then the stage scales in from 1.03 (and the bar drops in, when on) |
| Recap | inside the stage: logo, three green-check lines Poppins 600 50, navy "Up next" button, held 4.3 s |
| Sound | px-sfx palette: pop per ring, click, glide on zoom-ins, a softer "out" on base returns, swish per step, checks and resolve on the recap; px-bed -15 dB, ducked; master -16 LUFS / -1.5 dBTP |

## Gates before delivery

As v1 ([technology-tut-editing-style](../technology-tut-editing-style/SKILL.md) "Gates"), plus:

- Snapshot every base hold, not only the zooms: the whole app must show no cursor, no account name,
  no loading line, and nothing must sit under the caption pill that the voice is naming.
- Watch a 1 fps strip: the camera should sit still at base nearly all the time while rings move; count
  the zooms (dry run: zooms per minute, aim ~1) and make sure each one is on small text.
- Without the header (v2.2) there are no step labels or note pills: make sure the captions name each
  step and say each note's words, and tell the owner that trade-off; offer a small corner chip if they
  want labels back.
- Look at every `work/plates/snap_<plate>.png` and a full-size crop of each ring in the render: the ring
  must sit on the element's own border, not around it.
- With a presenter: compare render frames of the card AND the bubble (corner and recap) with the source
  clip at the same voice time (lips in sync, 0 offset), and check the last frames hold her face with no
  jump where the clip ends.
- Sparse pages (an empty Deal Zone) look blank at base: keep their base holds short and zoom to the
  content; report the empty state.

## Do not

- Do not edit v1 (`technology-tut-editing-style`) to get v2 behaviour.
- Do not put anything but the rings, click pulses and the caption pill over the app; labels, logo and notes
  go in the top bar when it is on, otherwise into the captions, cold open and recap.
- Do not fill or patch real content; fills are only for personal data and transient loading UI.
- Do not invent screens, data, labels or clicks; do not add voice lines.

## Files

- [scripts/build-tut-v2.mjs](scripts/build-tut-v2.mjs): plan to page, mix and `work/cues.json`; calm base camera; `--dry`.
- [scripts/tut-snap.py](scripts/tut-snap.py): snaps every highlight rect to the real element edge (box / fill / ink / like) and draws a check image.
- [scripts/tut-plates-v2.py](scripts/tut-plates-v2.py): median plates, copy / tint patches, `fill` patches (one plate or `"*"`), optional blur, 2x upscale.
- [scripts/tut-survey.py](scripts/tut-survey.py), [scripts/tut-rects.py](scripts/tut-rects.py), [scripts/tut-onsets.py](scripts/tut-onsets.py), [scripts/tut-deliver.sh](scripts/tut-deliver.sh): as v1.
- [assets/tut-kit-v2.css](assets/tut-kit-v2.css): stage, captions, cold open, recap, and the optional top bar.
- [templates/](templates/): the STRIDE v2 plan, plates (with fills) and rects; the avatar lesson plan
  (`tut-plan.avatar.example.json`, Tutorial 01 v4); the EDIT-NOTES template.
- [references/](references/): rules (v2 exceptions marked), plan format, the calm base camera and logo notes, the plate pipeline.

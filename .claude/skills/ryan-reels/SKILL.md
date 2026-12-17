---
name: ryan-reels
description: "ryan-reels: vertical YouTube Shorts, Instagram Reels and TikToks (1080x1920) in the Ryan style, in HyperFrames, in one run, laid out as the owner-approved 'split stage' (Short 01 v4, 2026-12-14). The app recording fills the top 1000 px, shot through a virtual camera that cuts and pushes to whatever he names (gold rings in the recording's own coordinates follow the page's scroll), a gold seam fills as the reel plays, big 1-3 word captions sit under it with the spoken word on a gold box, and his facecam is a large lime-ringed circle over his own room blurred, punching in on every jump cut. Opens on a full-frame hook (the subject's face, centred, from the first frame; clips swap on his words; the title in Inter 900 lands word by word; white flash into the split) and has one full-frame payoff (the result opens out of the app's player). Panel beats land on his words: typebar (URL + gold button), counter takeover (number + compare bars, gold-light exit), list card with toggles, rings, chips, a value popping out of the app, the comment-box CTA with rewards, and a 'COMMENT <word>' end card. Ryan sound (reference bubble pops, no zips or risers, no music, -14 LUFS). Includes the cut + media prep, a clip tool (centred 9:16 crops, resting cursor patched, slow-down, cursor/icon scan), the plan-driven builder that rebuilds v4 from its plan, and a QA layer with the Apple AAC remux. Use for 'Ryan reel', 'Ryan Short', 'vertical Ryan style', 'make a reel/Short/TikTok from this walkthrough', 'same as Short 01', or a 9:16 version of a Ryan-style video. For the 16:9 YouTube edit use ryan-skills."
---

# ryan-reels

The Ryan style for phones: 1080x1920, 30-60 s, one run. The default layout is the **split stage** the owner approved
on Short 01 v4 (`video-projects/first-batch-ryan/01-short-ai-meets-ecommerce-v2`, render
`renders/ai-meets-ecommerce-short-v4.mp4`, plan `split-plan.json`). The owner rejected the earlier card layout (a
headline, a small corner bubble, the whole app shrunk into a card): it read as "a bit off". It is kept only to rebuild
the Shorts made with it (see the end).

## The split stage

| Zone | y (px) | What sits there |
| --- | --- | --- |
| App panel | 0-1000 | the full recording, full bleed, through a **virtual camera**: it frames what he names (zoom 0.95-1.62), cuts on his joins, pushes slowly under long lines. Rings sit in the recording's coordinates, so they zoom with it. Panel beats (dark cards, navy takeovers) sit here only |
| Seam | ~1000 | a gold line that fills left to right as the reel plays (progress) |
| Captions | 1018-1142 | 1-3 words, Inter 900 78 px uppercase, the spoken word on a gold box, brand words gold; hidden under the full-frame moments |
| Face | 1150-1650 | his facecam as a 500 px circle with his lime ring, over his own room blurred under a navy tint; 1.0 / 1.13 punch-ins on every jump cut hide the joins |
| Bottom | 1650-1920 | nothing to read (the platform's caption and buttons) |

Full-frame moments, two per reel: the **hook** (0 to about 2.6 s) and the **payoff** (the result he shows opens out of
the app's player to fill the frame). Everything else keeps the face and captions on screen.

## One-run workflow

Commands from the repo root; `P=video-projects/<slug>`.

1. **Source.** The raw export, transcribed and force-aligned (ryan-skills step 2; the Short 01 transcript is
   `work/transcript-fixed.json` in git). Link it to `$P/assets/media/raw.mp4`.
2. **Pick the lines** (30-45 s): the hook line, then what he does in the app, the result, the CTA, in his order. Write
   `$P/work/reel.json` ([templates/reel.split.example.json](templates/reel.split.example.json),
   [references/reel-format.md](references/reel-format.md)); `hold` 3 s for the end card.
3. **Prep.** `node .claude/skills/ryan-reels/scripts/prep-reel.mjs $P` cuts the lines and writes `screen.mp4` (the full
   recording), `cam.mp4` (his bubble), `cam-bg.mp4` (his room, blurred), `voice.wav`, the caption words,
   `work/cutmap.json` (joins) and `split-plan.json`'s media fields, with the camera's keep-outs. **Look at
   `work/prep-check.png`**: his burned captions inside the red bottom band, his old bubble inside the red corner.
4. **Hook and payoff clips.** From the RAW (the app's player, his phone, a result), with
   `node .claude/skills/ryan-reels/scripts/clip-reel.mjs` (rules below). Look at each `-strip.png`.
5. **Plan.** Fill `split-plan.json`: the camera shots and the beats on his words
   ([references/split-format.md](references/split-format.md); v4's plan is
   [templates/split-plan.example.json](templates/split-plan.example.json)).
6. **Dry run.** `node .claude/skills/ryan-reels/scripts/build-split.mjs $P --dry`: every mark prints with the words
   spoken there. Fix every warning.
7. **Build + QA.** `node .claude/skills/ryan-reels/scripts/build-split.mjs $P`, then
   `node .claude/skills/ryan-reels/scripts/qa-split.mjs $P`. Snapshot the key frames
   (`npx hyperframes snapshot . --describe false --no-end -o work/snap --at ...`; `--describe false` keeps frames off
   external services) and **look at them**: faces, overflow, readable labels. When his bubble is small, give the
   face circle the local upscale: `proof-first/scripts/upscale-face.py` → `assets/media/cam-hd.mp4` (`face.src`).
8. **Viewer QA, before the render.** `node .claude/skills/ryan-reels/scripts/qa-viewer.mjs $P` checks the built page
   (headless Chrome, a screenshot every 0.25 s) and `mix.wav` for what a viewer would notice: rows, chips or text
   outside their card, cut off or off the frame, texts or cards over each other, a card sitting empty, captions
   missing or not on his word, no face / an off-centre face / text over the face in the hook, text hard to read on
   what is behind it, a one-frame flash in the media, dead air, and each cut join heard by Whisper. It writes
   `work/qa/viewer/REPORT.md`, `issues.png` (each problem frame with a red box) and `beats.png` (each card at its
   fullest). Fix every error, look at both pictures, and render only when it is clean.
9. **Render + finish** from the project dir: `npx hyperframes render . -o renders/<name>-render.mp4 --quality standard`,
   then `node .claude/skills/ryan-reels/scripts/qa-split.mjs $P --render renders/<name>-render.mp4 --out renders/<name>.mp4`
   (remuxes the audio with Apple AAC: the renderer's AAC lifts the true peak to about -1.5 dBTP). **Look at
   `work/qa/strip-hook.png` and every transition strip, the `... out` strips too**: a card is fullest just before it
   leaves, and that is where text and rows spill (an "in" strip shows it empty). Watch the reel, and record it in
   `$P/VERIFY.md`.

## The hook (owner rules, Short 01 rounds 2-3)

- **The subject's face, visible and centred, from the first frame**: open on eye contact when the footage has it. A
  headless crop or a subject 230 px off-centre was the owner's complaint. A video cut from an app's player is often
  cropped at the forehead: make a 2 fps contact sheet of the raw, find the stretch where the face is in frame, and
  check that the eyes are in frame on the first frame.
- Crop 9:16 centred on the face: 580-675 px wide from a 1920x1200 recording (1.6-1.86x). Check the yellow centre line
  in the clip's strip. Keep his old bubble and burned captions out of the crop.
- **Cursor and player icons.** `clip-reel.mjs --scan <raw> --at <s> --dur <s> --rect <player>` lists what stays
  still on screen and when. Patch a resting cursor with `--patch x,y,w,h@sx,sy` from plain texture just above it
  (test sources: one beside it copied a dark fold). `delogo` and `removelogo` smear on patterned clothes. Cut around
  a play icon (it pops when the video pauses). Start after any black frame (a player shows one where the video starts).
- 2-3 clips swapping on his words (`"when-0.05"`, `"meets-0.04"`). **Each clip runs 0.36 s past its swap** (the next
  pops in over it): build that into `--len`. One take can feed two clips; a slow-down to about 0.95x is not noticeable.
- No moving face in the raw? A still works: a portrait from the app pushed in on the face (`zoompan` 1.25x → 1.6x
  over the clip, Short 07 v2), or a clean frame of the result (Short 05 v2: the median of a still stretch removes a
  moving cursor; patch a play icon from a frame where the video loops).
- **A cursor over a MOVING result** (his cursor resting on a video that plays, Short 06 v2): `--patch` copies a static
  block and shows. Clean it frame by frame instead: `video-projects/first-batch-ryan/06-short-ai-did-the-work-v2/work/payoff-clean.py`
  (needs the align venv's numpy + scipy) masks the cursor's own shape from the median of the stretch, re-registers
  the mask on the cursor every frame, fills it by diffusion from its edge and adds the cloth's grain back. Check
  every frame with a 10 fps strip; a faint smudge where a hand passes the spot is the limit.
- Title: **Inter 900, as approved** (the owner turned down Anton, Playfair italic and Archivo Expanded mock-ups). The
  lead-in words 46 px tracked caps, the big lines 178 px (138 for a long last word), the subject's word gold, each word
  landing on its spoken word. The kicker chip sits just above the title (y 872), never on the face. The clips scale
  from their top edge (the builder does it) so the pop-ins never push the face out. White flash into the split stage.

## Camera and beats

- A shot puts a recording point at panel (540, 600) at zoom k. **Cut** on his joins (a jump cut is already there);
  **move** to what he names (0.5-1.2 s, power3.inOut) or drift slowly under a long line (sine.inOut). The camera never
  shows his burned captions or his old bubble (`screen.keepOut`: the builder warns, QA fails).
- When the page scrolls under him, follow it: a short camera move plus the ring's `moves` by the same distance.
- Each beat type once per reel (rings repeat); dark cards dim the app; navy takeovers slide up over the panel and leave
  on the gold light; under about 6.5 s; something designed (a beat or a camera cut) at least every ~12 s.
- What he says → beat: a site or name to type → `typebar`; the proof number → `counter`; things he lists one by one
  → `list`; a number or button he points at → `ring`; "same as X or Y" or details he points at → `chips`; a value on
  screen he reads → `pop`; a caution or aside → `note` (title on its word with `titleAt`); one of many ("they all use
  the same one") → `pick`; the result → `payoff`; "comment X..." → `comment`; after the last word → `endcard`
  ("FOLLOW FOR / MORE" with `tail: false` when he names no comment word).
- A word he says twice resolves to the first time: number it (`"right now#2"`). Read every `--dry` mark's words.
- The payoff opens when the player is really on screen: find the frame (a lightbox darkens the page; Short 07 v2
  opened 0.4 s early on a modal). A result that speaks keeps sync when `in` is the cut time of the media's first raw
  frame; give it `captions: true` (her words captioned) and `long: true` when it runs past 6.5 s.
- The builder estimates text width (Inter 900 letter widths for hook and payoff lines, chips rows, list rows) and
  warns before anything spills out of its card or the frame: fix every one (the owner has caught text spill before).
- Numbers equal what he says; words come from his words (no invented claims).

## Sound

The Ryan defaults, built in: the reference bubble pop on every rising card, one sound per element (shutter on hook
swaps, flash, whoosh on panel slides, check, draw on rings, cash, chime on the payoff, land on the end card), no zips,
no risers, no tick ladders, effects at -5 dB under a sidechain, **no music**, voice-first -14 LUFS, -2.5 dBTP limiter.

## The QA layer (qa-split.mjs)

The builder's warnings (camera keep-outs fail), formats once, a hook with clips that never start black, an end card,
no music, lint, and **the layout check** (`qa-layout.mjs`: the built page in headless Chrome every 0.5 s, every text,
chip and row measured against its card; a spill, clipped text or text off the frame fails. It caught Short 06 v2's
4th list row below its card, which the owner found in deliverables. A tab designed to sit outside its card carries
`data-qa-outside`); with `--render`: the Apple AAC remux, 1080x1920 at 30 fps, the length, no black frames, -14 LUFS ±
0.5, true peak ≤ -2.0 dBTP, a non-black first frame, and strips to look at (the hook at 8 fps, every transition from
`work/cues.json`, a 1 frame/s sheet). Lint and these checks never prove it looks right.

## Do not

- Do not shrink the app into a card or use the legacy card layout for a new reel unless the owner asks for it.
- Do not open on a headless, off-centre or black frame; do not show his cursor, a play icon, his old bubble or his
  burned captions; do not put the kicker or any label over the subject's face.
- Do not change the hook font from Inter 900 unless the owner asks.
- Do not repeat a format, add music, or end on anything but the end card.
- Do not hand-edit `index.html`: change `split-plan.json` and rebuild.
- The reference's bubble pops stay in the gitignored `raw-media/ryan-ref/` and each project's `assets/sfx/`.

## Legacy: the card layout

`build-reel.mjs`, `qa-reel.mjs`, `assets/reel-kit.css`, `reel-plan.json` ([references/reel-format.md](references/reel-format.md),
[templates/reel-plan.example.json](templates/reel-plan.example.json)): the headline + corner bubble + app-in-a-card
layout that batch 1's Shorts 04-07 and the demo `video-projects/ryan-reel-demo` were built with. Use it only to
rebuild those as they were; prep it with `"layout": "card"` in `work/reel.json`.

## Files

- [scripts/prep-reel.mjs](scripts/prep-reel.mjs): the lines → the cut, screen / voice / bubble / room, joins, caption
  fixes, the plan's media fields and camera keep-outs, `work/prep-check.png`.
- [scripts/clip-reel.mjs](scripts/clip-reel.mjs): full-frame 9:16 clips from the raw (centred crop, cursor patch,
  slow-down, first-frame check, strip) and `--scan` for a resting cursor or icon.
- [scripts/build-split.mjs](scripts/build-split.mjs): `split-plan.json` → `index.html`, the effects stem, the mix,
  `work/cues.json`.
- [scripts/qa-split.mjs](scripts/qa-split.mjs): the check layer, the remux, the strips.
- [scripts/qa-viewer.mjs](scripts/qa-viewer.mjs) (+ [scripts/face-detect.swift](scripts/face-detect.swift), Apple
  Vision, compiled on first use): the viewer QA before the render (step 8).
- [scripts/qa-layout.mjs](scripts/qa-layout.mjs): the on-screen layout check (spill, clipped, off-frame, overlap),
  run by qa-split; ported from proof-first's.
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sound palette (the same as ryan-skills', with the reference pops).
- [references/split-format.md](references/split-format.md): every plan field and beat.
- [templates/split-plan.example.json](templates/split-plan.example.json): Short 01 v4's plan (anchors are that
  transcript's words: replace them); [templates/reel.split.example.json](templates/reel.split.example.json): its cut.
  Its clips, from `raw/AI Meets E-Commerce with Vidora.mp4`, as clip-reel.mjs commands (faceA reproduces v4's file
  bit for bit; the others match within a pixel of crop height and a frame of timing):
  `faceA --at 40.88 --dur 1.31 --w 600 --x 975`, `faceB --at 39.30 --dur 0.975 --w 580 --x 925 --speed 0.946`,
  `faceC --at 39.934 --dur 1.041 --w 640 --x 925 --speed 0.946` (all three `--patch 1452,573,62,72@1452,477`; `--scan`
  finds that cursor at x 1460-1504, y 582-636), and the payoff `flaw --at 36.25 --dur 2.05 --w 675 --x 937 --sharpen 0`.

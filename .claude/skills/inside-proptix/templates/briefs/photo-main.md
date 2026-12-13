# Task: replace the cartoon houses in the first minute with photo-real AI images (OpenAI via the Codex image tool)

Project: `<PROJECT>` (HyperFrames, 1920x1080, 30 fps, 64 s draft).
The owner wants REAL-LOOKING houses instead of the flat illustration. No stock footage (no Pexels): every
house image is generated with OpenAI through the Codex image tool. Everything else in the edit (thread, windows, text, timing, captions,
audio) stays exactly as it is.

Read first: `DESIGN.md`, `SCRIPT-STORYBOARD.md` (concept "One Street. One Thread."; 14 Banksia Street is a
hypothetical dated weatherboard, 3 bed, 1 bath, 556 m2 block, guide $720,000, "dated kitchen, good bones"),
`compositions/s1-open.html`, `compositions/s2-start.html`, `snapshots/s1-open/contact-sheet-1.jpg`,
`snapshots/s2-start/contact-sheet.jpg`, and the skills `/Users/cob/HyperFrames/.agents/skills/hyperframes/SKILL.md`
and `/Users/cob/HyperFrames/.agents/skills/gsap/SKILL.md`.

## 1. Generate the images

- Use OpenAI image generation through your own built-in Codex image tool (feature image_generation, ChatGPT login; no API key). Never Kie.ai, Gemini or stock images. If the tool is unavailable, ask the coordinator; never switch providers.
- 16:9, as large as the tool allows (originals came out 1672x941; upscale to 1920x1080 locally). If the tool
  takes a reference image, use banksia-front for every later Banksia shot; otherwise repeat the same detailed
  house description. Run independent generations in parallel.
- Budget: at most 14 generations in total (including retries). Write each model, prompt,
  output id and output file to `work/photo-gen.md`.
- Look at every result yourself before using it. Reject: garbled text, warped geometry, extra windows/doors
  that make no sense, people, cars with plates, readable house numbers, street-name signs, real agency logos,
  American-style houses (no front porches with columns, no US mailboxes, no snow, no clapboard New England look).
- Australian look throughout: weatherboard and brick veneer homes, Colorbond fences, a jacaranda, power poles
  with overhead lines, wide nature strips, terracotta or corrugated iron roofs, warm late-afternoon golden-hour
  light, photographic (35 mm, natural colour, slight depth of field), no HDR, no illustration look.

Images (save under `assets/photo/`, JPG quality ~90, keep the originals under `work/photo-raw/`):

| File | What |
| --- | --- |
| `banksia-front.jpg` | THE hero house, 14 Banksia Street: a tired 1970s weatherboard 3-bed on a wide block, faded paint, original windows, a little overgrown garden, low fence, golden hour, eye-level from across the street. Generate this first. |
| `street-wide.jpg` | Wide golden-hour suburban street (the opening shot) with the SAME house (use banksia-front.jpg as the reference image) as the main house left-of-centre, neighbours either side, jacaranda, power lines, road and kerb in the foreground. Leave the front-yard area in front of the hero house clear (an open-home sign lands there as a graphic). |
| `banksia-angle.jpg` | Same house, closer three-quarter angle, golden hour (used later in the film; reference banksia-front.jpg). |
| `listing-1.jpg`, `listing-2.jpg`, `listing-3.jpg` | Three DIFFERENT Australian homes in real-estate listing photo style (bright daytime, front facade): a brick veneer, a renovated weatherboard, a Queenslander-style home. |
| `open-home-sign.png` | Optional: a plain blank A-frame real-estate sign, photo-real, on a plain background, cut out to transparent PNG (macOS Apple Vision cut-out is fine: see `/Users/cob/HyperFrames/.agents/skills/hype-mask-edit/` scripts). If it does not look real, keep the existing sign graphic but restyle it to sit naturally in the photo. Sign text ("OPEN HOME / SAT 10:00") is HTML text, never generated text. |

## 2. Put them in the edit

- `compositions/s1-open.html`: replace every use of `assets/s1/golden-hour-street.svg` (the opening street
  plate, the listing thumbnails, the course-video still) with the photos: `street-wide.jpg` as the opening
  plate (keep the slow camera push; a gentle 2.5D feel is welcome if it stays clean), `listing-1..3.jpg` in the
  listings window, a crop of `street-wide.jpg` or `banksia-angle.jpg` in the paused course video. Keep the
  dim/desaturate behind the 23-tabs chaos so the windows stay readable. Make the open-home sign land
  convincingly at 2.0 s in the front yard of the hero house. Keep all timings and every other beat.
- `compositions/s2-start.html`: the ghost listing card ($720,000, 3 bed, "Illustrative figures") uses
  `banksia-front.jpg` as its thumbnail instead of the drawn house.
- Do not edit `index.html`, `DESIGN.md`, the script or the audio. Keep the caption band (y > 880) free of key
  content and the top-left DRAFT chip area clear. Deterministic GSAP only; timelines keep filling their slots.
- Back up both compositions to `work/archive/s1-open.v2.html` and `work/archive/s2-start.v2.html` before editing.
  Leave `assets/s1/golden-hour-street.svg` on disk.

## 3. Verify and report

- From the project folder: `npx hyperframes lint` (zero errors; a lint error means the task failed) and
  `npx hyperframes snapshot --at 0.5,2.2,3.8,8.6,12.8,44.9,50.9 -o snapshots/photo-pass`. Look at every frame:
  photo sharp (not upscaled mush), no seams, sign sits on the ground with a believable shadow, windows readable
  over the dimmed photo, the scene 1 -> 2 join at 45.0 s still seamless (the cyan line stays at y 483).
- Do NOT render the MP4; the coordinator renders.
- Report with worker_done: files created/changed, the model used, generations and credits spent, the
  snapshot contact sheet path, lint result, and anything you were not happy with. If the image tool is unavailable, ask the coordinator instead of switching to another source.

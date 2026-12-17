---
name: inside-proptix
description: Build the "Inside Proptix" ~10-minute Australian MARKETING film (not a tutorial) in HyperFrames, 1920x1080 at 30 fps, the way its first minute was made on 4 Dec 2026. Concept "One Street. One Thread." - one cyan thread (#00B0F3) connects every part of Proptix (education, research, analysis, community, execution); one hypothetical investor, Sam, and one hypothetical property, 14 Banksia Street (a photo-real pale weatherboard with a jacaranda, same house in every shot), carry the story through question-led chapters ("Where do I start?"); a blonde host avatar (NOT Sage) with the Australian Mockingbird voice; evidence tags ("Hypothetical scenario", "Illustrative figures", "In development"); dry Aussie humour, no hype. Pipeline - script + storyboard aligned to the client's storyboard and technical workshop, temp Gemini en-AU voice + forced word alignment, a coordinator that splits scenes across parallel Orca Codex workers (gpt-6.2-sol, fast mode), photo-real houses from OpenAI's image tool inside Codex (no stock, no Kie, no Gemini images), a ducked original music bed + one-sound-per-event SFX + word-synced captions from one script, seamless thread hand-offs between scenes, render + QA (joins, black frames, loudness) + VERIFY.md. Use for "Inside Proptix", the Proptix marketing film or video, its next scenes or minutes, its cut-downs, or "same style as the Inside Proptix first minute".
---

# Inside Proptix: the marketing film

A premium Australian technology brand film for Proptix. It sells connection by showing it: one property travels
through every part of the platform and one line ties the parts together. Calm, confident, plain-spoken, honest.
It is a marketing film: creative and engaging, never a feature tour or a tutorial.

Reference project: `video-projects/inside-proptix/` (script, storyboard, first-minute build, renders, VERIFY.md).
Its `SCRIPT-STORYBOARD.md` is the main copy of the script; the online Claude Doc
(https://claude.ai/artifact/JyBdC2LrGqF4VxWdWpGGDx) is a client-facing copy without the timeline and needs sections.

Read before building: `references/concept.md` (story, tone, labels, what is real and what is hypothetical),
`references/pipeline.md` (the parallel build), `references/photo-real.md` (the house images), `references/gotchas.md`,
the project `DESIGN.md` (from `assets/DESIGN.template.md`), and the `hyperframes` and `gsap` skills. Also read
`MOTION_PHILOSOPHY.md` (root) once per session.

## Fixed decisions (do not change without the owner)

- **Host:** a blonde-haired avatar that is NOT Sage (Sage is the in-app AI assistant, brunette in the dashboard
  concept). Until the HeyGen render exists the host is a labelled silhouette placeholder ("HOST AVATAR · HeyGen
  render pending", "Your host / Name to confirm").
- **Voice:** the final film uses the client's Australian Mockingbird voice. Drafts use a temp Gemini en-AU voice
  (`en-au-tutor-3`) and say so on the DRAFT chip ("Draft · temp voice · host placeholder").
- **Images:** photo-real, AI-generated with OpenAI's image tool inside Codex (the owner's choice). No stock
  footage (no Pexels), no Kie.ai, no Gemini images. Reuse `assets/photo/` (14 Banksia Street front, wide street,
  angle; three listing homes; open-home sign) so the house stays the same across the film.
- **Platform:** real Proptix screens only (cursor-free plates or clean recordings): STRIDE (Situation, Target, Real
  Estate, Investigation, Deal Zone & Offer, Execute), The Circle, Member Network, Orbit: Live Sessions, Strategy &
  Coaching, Get Support, Academy. No real member names, faces, client addresses, debug bars or "n/a" data.
- **Palette and type:** brand navy #001D43 / #003877, blue #008AFA, cyan #00B0F3 (glow #7ED8FF); Outfit headlines,
  Inter labels and captions. Never the storyboard's provisional teal.
- **Deliverable:** a finished film (16:9 1080p master; captions burned in + SRT; cut-downs later). The client
  wants a finished video, not an editable project.

## Pipeline (one part of the film at a time)

1. **Scaffold** (new part or new project):
   `node .agents/skills/inside-proptix/scripts/ip-new.mjs video-projects/<slug> --duration <s> --title "<title>"`
   It copies DESIGN.md, fonts, GSAP, the logo, the photo set, the root `index.html` with VOICE / AUDIO-MIX /
   CAPTIONS markers, `work/lines.json`, `work/mix.json` and the worker brief templates. It never overwrites.
2. **Script lines:** take the part's lines from `SCRIPT-STORYBOARD.md` into `work/lines.json`
   (`{id, take, at, text}`; `at` = absolute start). Leave room for the visual beats the storyboard asks for.
3. **Temp voice** (from the project folder): `python3 .agents/skills/inside-proptix/scripts/ip-tts.py work/vo work/vo/l1.txt en-au-tutor-3:l1a en-au-tutor-3:l1b`
   (two takes per line). Check every take with whisper (`whisper-cli` medium.en and large-v3 in
   `~/.cache/hyperframes/whisper/models/`): "Proptix" must not come out as "PropTech"/"PropTik"; dropped words fail.
   Set `take` per line in `work/lines.json`.
4. **Timing:** `python3 .agents/skills/inside-proptix/scripts/ip-timing.py video-projects/<slug>`: converts takes to
   `assets/audio/vo-<id>.wav`, force-aligns every word (MMS), writes `work/timing.json` and the VOICE block. Fix
   every WARN (lines overlapping on the voice track or running past the end).
5. **Scene build in parallel (Orca):** the coordinator writes one brief per scene from `work/briefs/common.md` +
   a scene brief like `scene-example-s1.md`, mounts the scenes in `index.html` itself, then starts one Codex
   worker per scene (see `references/pipeline.md`). Workers own exactly one composition file each. Start images
   at the same time with the photo workers (main + helpers) when a part needs new pictures.
6. **Audio and captions:** list SFX cues in `work/sfx-cues.json` from the workers' reported beat times (one sound
   per event, kinds from px-sfx), set bed sections and key words in `work/mix.json`, then
   `node .agents/skills/inside-proptix/scripts/ip-audio-captions.mjs video-projects/<slug>`.
7. **Check, render, QA:** `node scripts/preflight.mjs video-projects/<slug>`, `npx hyperframes lint` (0 errors),
   look at every worker's contact sheet yourself, then from the project
   `npx hyperframes render -o renders/<name>-v<N>.mp4 -w 6 -q high --quiet` (64 s renders in about 40 s) and
   `node .agents/skills/inside-proptix/scripts/ip-qa.mjs video-projects/<slug> renders/<name>-v<N>.mp4 --at <hero times>`.
   Open `joins.png` and `heroes.png` and look; listen to the joins. Fix, render the next version under a new name,
   and record the evidence in the project `VERIFY.md`. A lint pass never proves the picture.

## Look rules that made the first minute work

- **The thread is the transition.** Every scene starts where the last one's thread ends: same y, same length
  (first minute: Scene 01 ends with the title clearing and the line settling to `M -40 483 H 977`; Scene 02 opens
  with that line already drawn). Never let a scene open on empty navy.
- Tangled thread = the problem (23 tabs, `feaso_FINAL_final_v7.xlsx` full of #REF!, a paused course, the
  brother-in-law's text, Inbox (237)); taut = Proptix. One thread on screen, never two.
- Real things land on the spoken word: rings on the named field, chips on each listed word, chapter cards on
  the question. Use the exact times from `work/timing.json`.
- Photo plates dim and cool behind UI so windows stay readable; full-colour golden hour only when the photo is
  the subject.
- Captions: one navy pill at the bottom, two lines at most, words light up as spoken, key words cyan. Keep
  y > 880 and the top-left 380x70 DRAFT corner clear in every scene.
- Labels stay on screen as long as their subject: "Illustrative figures" on every number, "Hypothetical
  scenario" on Sam and Banksia Street, "In development" on anything not live (comparable sales Stage B,
  contextual Sage Stage C, dashboard pilot).
- Music is a quiet original bed under the voice (ducks to -21 dB under speech, -13 dB in the clear); the final
  film may swap in a licensed track. SFX: soft pops, ticks, one thread "pluck", light whooshes. About -16 LUFS,
  true peak below -1 dBTP.

## Files

| Path | What |
| --- | --- |
| `scripts/ip-new.mjs` | Scaffold a project or part |
| `scripts/ip-tts.py` | Temp Gemini en-AU voice takes (key from env or `.env`, never printed) |
| `scripts/ip-timing.py` | Takes onto the timeline + forced word alignment -> `work/timing.json` + VOICE block |
| `scripts/ip-audio-captions.mjs` | Ducked bed + SFX stem + word-synced captions into `index.html` (uses px-bed / px-sfx from technology-tut-editing-style-v2) |
| `scripts/ip-qa.mjs` | Render checks (duration, loudness, black frames) + join and hero contact sheets |
| `assets/DESIGN.template.md` | Design rules every worker reads |
| `assets/photo/` | 14 Banksia Street (front, wide street, angle), three listing homes, cut-out open-home sign + shadow |
| `templates/index.template.html` | Root composition with markers |
| `templates/lines.example.json`, `mix.example.json`, `sfx-cues.example.json` | The first minute's voice lines, bed and cues |
| `templates/briefs/` | Worker briefs: shared rules, two scene examples, photo main + three helpers |
| `examples/s1-open.html`, `examples/s2-start.html` | The first minute's two scenes (0-45 s, 45-64 s), built by the workers |

Proof: on a copy of the reference project, `ip-timing.py` reproduces `work/timing.json` exactly and
`ip-audio-captions.mjs` rebuilds `bed.wav`, `sfx.wav` and the caption blocks byte for byte; `ip-qa.mjs` passes
`renders/inside-proptix-first-minute-draft-v3.mp4` (64.0 s, -16.2 LUFS, -1.4 dBTP, no black frames).

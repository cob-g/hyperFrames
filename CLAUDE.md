# HyperFrames Student Kit: workspace guide

Turn a talking-head recording into an intentional edit using local HyperFrames
rendering, transcript-driven cuts, and reusable motion graphics.

## Runtime routing

`AGENTS.md` and `CLAUDE.md` contain the same standing guide. Keep them synchronized.
Claude Code uses `.claude/skills/`. Codex uses the generated `.agents/skills/`.
Edit canonical skills in `.claude/skills/`, then run `npm run sync:skills`.
Use `$edit-video` in Codex, `/edit-video` in Claude Code, or natural language.
Model and permission choices belong to the user; `.codex/config.toml` only adds
document loading defaults. Work locally unless the user requests subagents.

## Start and route

Read `README.md` for installation and `docs/WORKFLOW.md` for a complete edit.
Use `edit-video` to coordinate transcription, cuts, design, and verification.
For one stage, load the matching local skill:

| Need | Skill |
| --- | --- |
| Reels, Shorts, and short advertisements | `short-form-edit` |
| Existing May Shorts example maintenance | `short-form-video` |
| Music-driven hype edits with masked transitions | `hype-mask-edit` |
| Cinematic hero-voice game highlights with time-stops | `timestop-montage` |
| Break down a reference video's editing and energy | `analyze-reference` |
| Concise event films with minimal graphics and the simplicity style | `simplicity` |
| AI-generated (or phone) fashion / lifestyle UGC clips into the approved Midnight V4 fit-check reel: beat-grid jump cuts, flash drop, zoom-whips, tilt-down vertical whip, photo freeze, fit-check stickers, double-tap hearts, "rate the fit" prompt, original R&B-trap song; plan + build + song + mix + QA | `ai-ugc-editing-style` |
| Box-flash editorial captions for sermons, church media, and talking clips | `church-text-effect` |
| Sermon and church reels in the approved church editing recipe (box-flash captions, paper glimpses, designed bed) | `church-editing-style-improve` |
| SaaS / software tutorials from a screen recording + voiceover (framed recording, cursor-free plates, camera push-ins, rings on the named word, step labels, recap) | `technology-tut-editing-style` |
| Full-screen v2 of the SaaS tutorial style (recording fills the screen, no header, side margins cropped; rings hug the real buttons; calm camera, rare gentle zooms); also avatar / presenter lessons (talking bubble, no music) | `technology-tut-editing-style-v2` |
| The client-approved v5 Proptix lesson (silent cover still, navy opener cards, tutorial pages, navy caption pill, Australian VO, no music) on new content | `proptix-editing-v5` |
| Screen-recording walkthroughs with a facecam bubble, word-by-word captions, dark/gold counters, progress bars and callouts, one sound per element (the Ryan style; one run reproduces the approved Classic edit: media prep + a QA check layer) | `ryan-skills` |
| Vertical Shorts / Reels / TikTok in the Ryan style, the owner-approved split stage (app on top through a virtual camera, big word captions, his face as a large circle below; full-frame face hook + payoff; "COMMENT <word>" end card; cut + clip tool + prep + QA) | `ryan-reels` |
| Creative Elevation of the Ryan style: one persistent world ("The Gold Line"), camera-as-edit storytelling, career to scale, push through a station into the app; no music | `ryan-creative-elevation` |
| Ryan style in 3D ("depth"): app swings away like a door, carousels, odometer, split-flap, dominoes, flip-over cards; with a QA error-check script | `ryan-depth-style` |
| Classic + depth Ryan styles merged ("the glass and the room": notes on the app in Classic, story objects in depth, light-on-glass transitions) | `combined` |
| Proof-first edit from raw footage, the owner-approved Ryan 02 v4 recipe: combined's look on the structure of a creative benchmark (GaryVee, studied not copied): claim from its first word, numbered point cards, every typing moment as a big prompt bar, key-word captions, face-centre close ending on his last line, HD face, preview clips before the 10 Mbps render, packaging | `proof-first` |
| The "Inside Proptix" ~10-min Australian marketing film (One Street. One Thread.: cyan thread, Sam + photo-real 14 Banksia Street, blonde host not Sage, evidence tags), built in parallel Orca Codex workers with temp voice, ducked bed, word captions, join QA | `inside-proptix` |
| New motion-graphics video from a brief | `make-a-video` |
| Website-inspired compositions | `website-to-hyperframes` |
| Full raw-video edit | `edit-video` |
| Silence removal | `cut-silences` |
| Retakes, false starts, or stutters | `cut-mistakes` |
| Narrative arc, persistent world, and visual callbacks | `video-storytelling` |
| Overlay beats, paper takeovers, and glass cards | `hyperframes-video-beats` |
| Select or extend styles and templates | `style-library` |
| HTML compositions and media timing | `hyperframes` |
| Preview, lint, and rendering | `hyperframes-cli` |
| Timeline animation | `gsap` |
| Install HyperFrames catalog blocks | `hyperframes-registry` |
| Music, local sound effects, ducking and soundtrack finishing | `sound-design` |

Before a creative session read `MOTION_PHILOSOPHY.md` and the project's DESIGN.md.
The philosophy's fast sizzle pacing is a style reference. Give educational speech
room to breathe. The project brief controls pacing, palette, and typography.
Framework skill contracts override historical code recipes in the style guide.

## Workspace

Create a project with `npm run new-video -- my-video`. Keep source media, EDLs,
transcripts, compositions, and renders together under `video-projects/<slug>/`.
Run HyperFrames from that project's directory. The root `scripts/` utilities
accept paths from the working directory. `style-library/registry.json` indexes
cards; each style has a DESIGN.md, CSS tokens, and named text slots.
See `style-templates/README.md` for whole-scene templates.

Preserve raw files. Use a new output filename for each editing stage. Archive
obsolete work. Video projects, personal footage, transcripts, credentials, and
renders are gitignored. The 12 already-published projects are retained as teaching examples; new private
projects stay ignored. Do not treat existing public examples as permission to add
new personal footage. Never print secrets or copy private media into library examples.

## Editing and timing

Before choosing a transcription, asset-generation, or voiceover service, read
`docs/TOOLS-AND-API-KEYS.md` and check the user's provider choice and local setup.
ElevenLabs Scribe is Nate's default; honor requests for OpenAI Whisper, local
Whisper, or another provider. Normalize verified word timestamps for the cutting
tools. The included transcription script is ElevenLabs-only. Kie.ai is optional
and needs a configured integration and credits. Reuse existing transcripts and
assets; make any unapproved uploads or paid calls concrete before asking.

Cut silences first; use its edited video AND retimed transcript for cut-mistakes.
Review each mistake in context. Intentional repetition is not a mistake. Record
the reviewed decisions before applying them. If no cuts are needed, preserve the
input or use an empty cuts list. Never mix original timestamps with edited footage.

Load the relevant skills before changing HTML. Root compositions use a visible
div with id, data-composition-id, data-start, duration, width, and height. Timed
elements carry data-start, data-duration, and data-track-index; same-track clips
must not overlap. Visible timed divs use class="clip"; videos do not.
Mute videos and use sibling audio for the mix. Animate a non-timed video wrapper.
Register one synchronous paused GSAP timeline per composition in window.__timelines
using its exact composition ID. Keep finite timelines and explicit durations.
HyperFrames owns media playback. Use deterministic animation and local assets.

## Verification and approvals

Run `node scripts/preflight.mjs <project>` and HyperFrames lint. For anchored
sub-compositions, run `node scripts/validate-beat-sync.mjs <project>`; each beat
needs data-anchor with an exact transcript phrase. Enter between 0.2 seconds after
and 1.8 seconds before that word. Inline timelines require manual timing review.

Review Studio before draft rendering. Review the encoded draft, extract and
inspect hero frames and transition boundaries, and listen to the audio joins.
Check cropped faces, overflow, black flashes, readable labels, clipping, and A/V
sync. Resolve problems before the final render. Save evidence in VERIFY.md.
Use a Range-capable preview server for MP4 scrubbing (for example `npx serve`).

Honor approvals already provided. When review approval is missing, prepare the
concrete preview or cut proposal first. Never claim a lint result proves visual
quality. Only publish or upload a finished video when the user authorizes it.
Automated browser checks must be headless, with Pointer Lock and cursor capture
disabled; synthetic input must remain inside the virtual browser.

For short-form edits, read `docs/SHORT-FORM.md` and use the plan and footage
validators. Structural checks supplement rendered video and audio review.

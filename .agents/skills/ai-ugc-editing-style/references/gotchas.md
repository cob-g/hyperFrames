# Gotchas (each one happened on the original edit)

| Symptom | Cause | Fix (already in the scripts unless noted) |
|---|---|---|
| One black frame after the freeze; jump cuts one frame late | clip starts written as 6-dp values *above* the exact frame time (4.666667 > 4.6666667) | floor every start to the microsecond (`usFloor`); durations = next floor − this floor |
| Lint `overlapping_clips_same_track` | float sums such as 4.666667 + 1.166667 = 5.833334 | same flooring scheme |
| Midtones ~10 Y levels darker, crushed shadows | `--video-frame-format png` | default extraction; QA checks trims at ≈ 44 dB PSNR |
| Second flash never animates | `editorial-flash-overlay` registers under its *own* root id and uses fixed element ids | one namespaced copy per flash (unique composition id and element ids); the pristine block is kept hidden as `.editorial-flash-overlay.registry.html` |
| Flash peaks one frame after the cut | the block's wash rises for 0.04 s after its hit at 0.58 s | host starts 0.58 s + 1 frame before the cut |
| The outgoing half of a whip doesn't render | a `.to()` tween whose start values aren't captured on seek | explicit `fromTo(..., { immediateRender: false })` |
| Lint `gsap_exit_missing_hard_kill` | an exit tween ends on a clip boundary | `tl.set(..., { opacity: 0 }, end)` after every exit |
| The clean render still shows text | the runtime sets inline visibility on `.clip`, which overrides class rules | hide the *inner* elements (`.no-text .caption-text, .fit, .likes { display: none }`) |
| `--variables` seems ignored | `window.__hyperframes` isn't ready when the script runs | read `window.__hfVariables` first |
| A second root HTML for the clean cut | lint `multiple_root_compositions` (duplicate audio risk) | one `index.html` + `--variables` |
| Room tone runs out before the end | crossfade doubling loses 0.3 s each pass | the loop doubles until it's longer than the film; the mixer guards |
| Ambience floor drops ~13 dB at a cut | an AI clip's audio gates between footsteps | `"denoise": true` → light afftdn + room tone +8 dB under that clip |
| A caption over the subject's face | a tilt-down or close shot passes through y 250–315 | `caption.until` = that shot (it leaves in the whip) |
| A sticker over the cup | the prop rides up the left side during the tilt | the right column (x ≤ 930); check draft tiles |
| Snapshot looks one frame early | snapshot seek semantics | trust render frames for timing (QA measures them) |
| `snapshot` uploads frames | `--describe` defaults on when `GEMINI_API_KEY` is set | always `--describe false` |
| Font missing in lint (`font_family_without_font_face`) | Figtree isn't auto-resolved in 0.7.109 | bundled woff2 + `@font-face`; `local("Apple Color Emoji")` for emoji |
| `hyperframes skills update` | would overwrite this workspace's customized skills | never run it; read official skills read-only if needed |
| Slow motion stutters | 24 fps AI footage has no spare frames | freeze frames instead |
| Whisper prints `♪` | generated room tone, not speech | treat as no dialogue; still listen if possible |

# Plan format: `church-text.plan.json`

The plan lives at the project root. `--draft` writes a first version; edit it, then build.
Paths are relative to the project. Every field except `transcript` and `phrases` is optional.

```json
{
  "title": "Sunday clip: faithful",
  "video": { "src": "assets/clean.mp4", "start": 0, "fit": "cover", "position": "50% 50%", "zoom": 1 },
  "audio": "assets/clean.mp4",
  "transcript": "assets/transcript.json",
  "canvas": { "width": 1080, "height": 1920, "fps": 30 },
  "duration": 58.2,
  "style": { "size": 62, "accent": "#d95053", "scrim": 0, "maxHold": 2.5 },
  "defaults": { "anchor": "lower", "layout": "stack", "exit": "flash" },
  "phrases": [
    { "text": "Grace doesn't wait / for you to get it / *together.*" },
    { "text": "He is *faithful.*", "hero": "faithful", "invertAt": "faithful" },
    { "text": "his mercies are / *new* every morning.", "ref": "Lamentations 3:23" },
    { "text": "and that's *grace.*", "layout": "stairs", "exit": "color" }
  ]
}
```

## Top level

| Field | Default | Meaning |
| --- | --- | --- |
| `video.src` | required unless `--subcomp` | The talking clip. Cut silences and mistakes first, and use the matching retimed transcript. |
| `video.start` | 0 | Trim offset into the source, in seconds; transcript times shift by it. |
| `video.fit`, `video.position`, `video.zoom` | `cover`, `50% 50%`, 1 | How the clip fills the canvas. |
| `audio` | `video.src` | A separate mix (music, ducking) if `sound-design` made one. |
| `transcript` | required | `{words:[{text,start,end}]}` (ElevenLabs, retimed), a flat array, or Whisper `segments[].words[]`. |
| `canvas` | 1080x1920 at 30 fps | 1920x1080 works too; sizes scale with the short side. |
| `duration` | clip length minus `start` | Seconds. |
| `style` | see below | Look and timing tokens. |
| `defaults` | `lower`/`headroom`, `stack`, `flash` | Per-phrase defaults. |

## `style`

| Field | Default | Meaning |
| --- | --- | --- |
| `size` | 62 | Sans size in px at a 1080 px short side. |
| `weight` | 500 | Sans weight (Inter is variable: 450-550 all work). |
| `serifScale`, `heroScale` | 1.28, 2.6 | Emphasis and hero size relative to `size`. |
| `pitch`, `tightPitch` | 1.3, 0.98 | Line spacing as a multiple of `size`. |
| `step` | 0.62 | Staircase drop per word, in em. |
| `ink`, `box`, `card` | `#ffffff` | Word, box, and hero-card colours. |
| `emInk` | `ink` | Colour of emphasis words (and an emphasis hero until it inverts). Use the film's accent when the edit already says "this one" in that colour, such as the church editing style's gold. |
| `sansFont`, `serifFont` | Inter, Newsreader Italic | Project-relative font files that replace the bundled faces, so captions match the film's other type (for a church-editing-style film: `ce/fonts/Archivo-Latin-VF.ttf` and `ce/fonts/Fraunces-Italic-Latin-VF.ttf`). |
| `serifWeight` | 400 | Weight of the italic serif. |
| `accent` | `#d95053` | Hero-card text and colour exits only. |
| `glow` | 0.55 | Box bloom strength (0 to 1). |
| `shadow` | faint and wide | CSS text-shadow on words. |
| `scrim` | 0 | 0.3-0.45 adds a soft shade behind each anchor's text, only while words show. |
| `boxFrames`, `exitFrames` | 2 at 30 fps | Box and exit-flash lengths. |
| `leadFrames` | 1 | Frames each box leads its spoken word. |
| `heroFrames`, `colorFrames` | 5, 10 at 30 fps | Hero flight and colour-exit lengths. |
| `minHold`, `maxHold`, `heroMin` | 0.27, 2.5, 0.8 | Seconds; see [timing.md](timing.md). |

## Phrases

| Field | Meaning |
| --- | --- |
| `text` | Display text. `/` breaks a line; `*word*` or `*two words*` marks emphasis; `[word]` (or `[two words]`, also `[*word*]`) settles into the accent card on its own word instead of the bare word. Each word must match the transcript in order (case and punctuation ignored); a display word may also join two transcript words ("ClaudeCode"). Pure punctuation such as "—" rides along. |
| `from` | Seconds: start searching the transcript here (the draft writes it). Use it when a phrase skips words or repeats an earlier phrase. |
| `anchor` | `headroom`, `chest`, `lower`, `center`, or `{x, y, align, valign}` in canvas fractions. |
| `valign` | `top` (default), `middle`, or `bottom`: whether the anchor's y is the block's top, centre, or bottom edge. `middle` keeps blocks of one to three lines on one centre line. |
| `align` | `center`, `left`, or `right`; overrides the anchor's alignment. |
| `layout` | `stack` or `stairs`. |
| `leading` | `normal` or `tight`. |
| `exit` | `flash` (default), `hero` (implied by `hero`), `color`, or `cut`. |
| `hero` | The word (or its index) that survives the exit. |
| `heroUntil` | Seconds the hero holds until. |
| `heroAt` | Seconds: the hero flies out at this time instead of on its phrase's exit, for example after the next phrase finishes, so a split question completes before it collapses to its keyword. The keyword leaves with its own phrase and flies from where it stood. |
| `heroY` | Hero height as a canvas fraction (default: the block's centre). |
| `invertAt` | A word spoken while the hero holds, or seconds: the hero turns into the accent card. |
| `ref` | A small uppercase label under the block (a scripture reference, a name). |
| `stack` | One entry per line, `{ class, size, height }` (px at a 1080 short side): a type-stack statement whose lines each have their own voice (a tracked label, a big line, a reading line, a card), styled by `class` through `css`. Every word still enters as its own box on its spoken word, so the box takes the line's size. Use `valign: "top"` and an exact `y` for these. |
| `drift` | `none`, `left`, `right`, `up`, or `in` (a slow 4% push). Stairs default to `left`. |
| `doubleFlash` | `false` turns off the emphasis double flash for this phrase. |
| `out` | Seconds: force the exit time. |
| `minHold` | Seconds: this phrase's own minimum hold after its last word (default `style.minHold`). Set `0` with `exit: "cut"` and `out` on the cut frame when the last word lands right on a hard cut, so the phrase leaves with the cut instead of running over it. |

## Extra CSS

`css` (top level) is appended to the caption styles, for example font-variation settings for a
swapped face: `".ct-w.ct-em{font-variation-settings:'opsz' 48}"`.

## Outputs

- `index.html` (scaffold mode): muted video, sibling audio, the caption layer, and the runtime.
  It is regenerated on every build; never edit it.
- `compositions/church-text.html` (`--subcomp`): the captions alone, for an existing edit.
- `church-text/`: the runtime, styles, fonts, `probe.png`, and `cues.json` (every cue frame,
  read by the audit).
- `DESIGN.md`: written when missing (or still the starter's), with the tokens in use.

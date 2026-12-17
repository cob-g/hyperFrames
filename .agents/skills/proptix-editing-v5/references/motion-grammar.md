# Motion grammar

Measured from 12.5 fps strips of the reference (0.08 s per tile) at ten moments, and from the 2 fps
strips of the whole film. The builder implements every move below; durations are in seconds.

## Sync rules

| Rule | Measured | Builder |
| --- | --- | --- |
| An element enters on the onset of the phrase that names it | row at 179.3 s, phrase "Next, we'll confirm…" at 179.1-179.3 s | starts 0.10 s before the anchor word |
| A strike lands on the key noun | strike starts 50.16 s, "content" at 50.17 s | starts 0.05 s before `strikeAt` |
| A focus move starts on the phrase onset and lands before the noun | cursor leaves 395.3 s, outline 396.0 s, "platform" 397.3 s | cursor glides 0.6 s from the anchor; outline at +0.65 s |
| Headline words type at reading pace after the voice resumes | words 0.16-0.25 s apart, ~0.7 s after the kicker | 0.13 s apart, 0.5 s after the chapter's first word |
| The kicker arrives just before the voice | ~0.3 s before | 0.35 s before |
| The stage clears in the narration pause | exit 88.2-88.6 s in a 87.6-89.7 s pause | holds through the pause, clears 1.15 s before the next chapter's first word (at least 0.3 s after the last word), 0.4 s staggered 0.05 s |

## Moves

| Move | Values | Used for |
| --- | --- | --- |
| **Enter** | opacity 0→1, y +14→0, blur 8→0 px; 0.45 s power2.out | every row, chip, card, node, panel |
| **Resolve** | as Enter, blur 14→0 px, 0.6 s | example cards, records, app frames (they "come into focus") |
| **Ghost-in** | opacity 0→0.45 (0.3 s), then →1 at +0.4 s | timeline nodes (they appear grey, then solid) |
| **Type** | per word: opacity 0→1, y +10→0, blur 10→0; 0.38 s, 0.13 s stagger | headlines, hero and outro titles, the closing statement |
| **Exit** | opacity →0, blur →8 px, y →-6; 0.4 s power1.in, staggered top to bottom 0.05 s | chapter clears, `clear` beats |
| **Drift away** | x →-60, blur →8, opacity →0; 0.5 s, back to front | ghosts of a struck idea |
| **Strike** | a 4 px rose bar scaleX 0→1 from the left; 0.45 s power2.inOut; then the struck item dims to 45 % (0.35 s, +0.55 s) | every "not" |
| **Dim / light** | opacity to 0.40 (or back to 1); 0.3 s power1.inOut | focus walks, completion |
| **Outline** | 3 px brand-blue (or green) frame fades in over 0.22 s | the active item |
| **Cursor** | glide 0.6 s power2.inOut; click = scale 0.86 (0.1 s) and back (0.16 s) | cards, app navigation, app rows |
| **Pop** | opacity 0→1 and scale 0.4-0.9→1; 0.34 s back.out(2.2) | checks, tags, "you are here", satellites |
| **Draw** | scaleX or scaleY 0→1, 0.45-0.9 s power2.inOut | connectors, rails, progress fills, bars |
| **Path draw** | stroke-dashoffset 1→0, 0.9-1.5 s | trend lines, the hub ring, the outro path |
| **Collapse** | satellites travel to the hub centre and fade; 0.6 s power2.in; hub pulse 1.08 | "all come together" |
| **Align** | scattered chips travel to one row; 0.8 s power3.inOut, 0.05 s stagger | "work as one" |
| **Push in** | app wrapper scale 1→1.3-1.4 about the target row; 0.8 s power2.inOut; the head fades | "Done when", the one field that matters |
| **Modal** | the stage dims to 35 % with a 3 px blur; the modal scales 0.96→1 and blur 10→0; 0.5 s power3.out | doubts and checks ("Not sure? Flag it.") |
| **Wipe** | the navy panel slides from x -920 to 0 while the photo moves 460 px right; 0.6-0.7 s power3.inOut | the hero only |
| **Dissolve** | page colour navy→#F4F8FE over 0.55 s, power1.inOut | navy to light |
| **Cut** | page colour set at once | light to the navy outro (the film's one hard cut) |
| **Progress** | the current segment fills linearly through the chapter | the chrome |
| **Caption** | phrase pills fade in and out over 0.12 s | every phrase |

## Choreography

- **One thing at a time.** At most one entrance per phrase. Groups only stagger when the narrator
  lists items in one breath (cards cascade 0.25 s apart, ghosts 0.12 s apart).
- **Accumulate, complete, hold, clear.** A stage gathers three to six elements, completes, holds for
  2-4 s, then clears in the pause.
- **Focus walks in order.** Visited items stay lit (`nodes`), or only the current one is lit
  (`cards`, `list`). Release the dim (`release`) before a completion that lights everything.
- **Nothing else moves.** There is no ambient drift, no parallax, no camera move except the app
  push-in, and no shake, flash, slam or overshoot beyond the check pop. The calm comes from what
  stays still.
- **Exits are soft, entrances are soft.** The only hard edge in the film is the cut into the outro.

## Timing defaults when a plan gives no anchor

| Element | Default |
| --- | --- |
| Beat start | 0.5 s after the head finishes typing |
| List items, chips | 0.6 s / 0.5 s apart after the beat start |
| Cards | 0.25 s apart |
| Node detail | 0.35 s after its focus step |
| Checklist rows | 0.6 s after the panel, then 0.7 s apart |
| Outro rows | 0.5 s apart after the title |
| End card | 2.2 s after the last word, then held for `hold` (7 s) |

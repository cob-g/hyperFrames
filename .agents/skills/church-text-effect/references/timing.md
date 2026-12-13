# Timing: the frame grammar

All timing is in frames at the canvas frame rate. The builder resolves every state below into
frame-exact `tl.set` calls (landing 0.5 ms before each frame's timestamp), so a render, a
snapshot, and the Studio all show the same frame.

## Word states

| State | Look |
| --- | --- |
| hidden | opacity 0; the word already holds its final place in the layout |
| box | white background, white text (invisible), soft glow |
| word | white text on nothing, faint wide shadow |
| card | white background, accent text (hero inversion) |

## Sequences

| Event | Frames (30 fps) | Source |
| --- | --- | --- |
| Box onset | spoken onset minus `leadFrames` (1) | measured one-frame lead |
| Plain word | box x2, then word | "Every word starts as 2 frames of white background" |
| Emphasis word | box, box, word, box, word | measured on "white" and "box" |
| Phrase exit (`flash`) | every word as a box for 2 frames, then hidden | measured at 15.433-15.467 s |
| Hero exit (`hero`) | flash, but the hero word shows through the 2nd flash frame; then the hero flies for 5 frames with a 10 px blur, `expo.out` | measured at 15.433-15.667 s |
| Hero hold | slow scale 1 to 1.035, `none` ease | observed drift |
| Hero inversion | card state on the `invertAt` word or time | measured at 16.3 s |
| Hero exit | box for 2 frames, then hidden | the grammar's exit |
| Colour exit (`color`) | text tweens ink to accent over 10 frames, then hidden | measured at 46.3-46.6 s |
| Cut exit (`cut`) | hidden, no flash | for a hard scene change |
| Reference label | box, word: 6 frames after the last word lands | |

Frame counts scale with the frame rate: `boxFrames` and `exitFrames` are `round(fps x 0.067)`
(2 at 24-30 fps, 4 at 60), `heroFrames` is `round(fps x 0.17)`, and `colorFrames` is
`round(fps x 0.33)`. Override them in `plan.style` only with a reason.

## Word times come first

Every state above is counted from a word's start, so the effect is only as tight as the
transcript. The reference's editor placed boxes on the waveform by hand. A transcript has to earn
that accuracy.

- Measured on a 64 s sermon edit: Whisper's word times (after snapping to the onsets that follow
  silences) were early for 81 of 96 words, median 240 ms and worst 1.7 s. That is enough for the
  captions to read ahead of the speaker. Its biggest errors put a word before a pause the speaker
  takes, so the word sat on screen while he was silent and then said it.
- `scripts/align-words.py` (CTC forced alignment, MMS) fixed every one. The aligned starts land a
  median 20 ms before the voice's energy rise.
- With a one-frame lead the box flashes about 50 ms before the sound, and the word reads as it is
  heard. Keep `leadFrames` at 1. A word's first vowel comes 30-170 ms after its start (longest
  for clusters such as "Gr-" and "Fr-"), so timing to the vowel makes the captions feel late.

## Holds

- A phrase stays until the next phrase's first box (minus the exit flash), or `maxHold` (2.5 s)
  after its last word ends, whichever comes first.
- A finished phrase stays at least `minHold` (0.27 s, the measured minimum) after its last word
  lands. If the next phrase starts sooner, the builder warns: merge the two phrases.
- A hero phrase exits on the next spoken word (as measured: the block flashed out on "and"); the
  hero then holds until `heroUntil`, or until the next phrase at the same anchor needs the space.
  A hero shorter than `heroMin` (0.8 s) is warned: drop the phrases spoken under it.
- `out` on a phrase forces its exit time in seconds.

## Phrasing

- 3-8 words a phrase, two or three lines. Break at sentence ends, at pauses of 0.45 s or more,
  at commas once a phrase has four words, and before a joining word ("and", "but", "that")
  when a phrase runs long.
- One caption group on screen at a time. A hero at a different anchor may overlap the next
  phrase; at the same anchor it may not (the builder warns).
- Leaving speech uncaptioned is allowed and often right: under a hero, during laughter or
  music, or for a repeated line. The builder reports gaps longer than 1.5 s so you can confirm
  each one is deliberate.

## Pacing sermons and talks

The reference is a fast tutorial. Preaching has a different rhythm; give it room.
- **The pause is part of the sermon.** Let a finished phrase hold through a dramatic pause (raise
  `maxHold` to 3-3.5 s for a slow speaker). Do not fill silence with new text.
- **Repetition.** When the speaker repeats a line ("He is faithful. He is faithful."), caption
  it once and make the repeat the hero, inverted on the second "faithful".
- **Call and response, laughter, singing.** Leave them uncaptioned or hold the last phrase;
  never caption a congregation's reply as if the speaker said it.
- **Scripture.** Caption the verse as the speaker reads it, with `ref` on the last phrase of the
  verse ("John 3:16"). Keep quotation marks in the display text if the speaker is quoting.
- **Budget.** In a 60 s clip: 10-16 phrases, one to three heroes, one colour exit at the very end.

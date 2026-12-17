# The reference, measured

The source of this skill is a 57.8 s vertical reel (720x1280, 30 fps) of a sermon clip: a pastor in
an olive jacket on a small stage, a white projector screen behind them, Taglish speech, a church's
italic wordmark in the corner. Everything below was measured from that file: frame differences,
tracking the texture of the beam above the stage, OCR on all 1733 frames, colour samples, and band
energy in the audio. Nobody has listened to it, so the bed's description comes from its spectrum.

## Why it is so good

**It treats a sermon like a magazine spread, not a TikTok.** The frame is a poster with a fixed
layout. The head is always at the top, the bright screen fills the upper half, the type sits on a
dark floor, and the wordmark and tag sit on one baseline at 88% of the height. Nothing about the
layout changes for 58 seconds, so the eye never hunts for where to read.

**The dark is the room's own colour.** The floor is `#16241C`, a forest green taken from the
shadows of the jacket, not black. It rises from the waist, so it reads as light falling off instead
of an overlay. It also does a practical job: it erases the table legs, cables, floor, and water
bottle, which are the things that make church footage look cheap.

**Bright over dark gives contrast without colour.** The top half averages near white and the bottom
near black. A dark figure stands in front of the white and dissolves into the dark, so the speaker seems
to rise out of the floor. The whole palette is three colours, and two of them are almost neutral.

**One gold word is the clock.** There are only 9 cuts in the film but about 115 gold steps, one
every half second. The eye is pulled along at the speed of the voice, so a 15-second take feels
busy. The gold is the same colour everywhere: the word being said, the chapter number, the
statement's key word, the rule. Gold means "this one", and nothing else is allowed to be gold.

**The cuts are rare and the takes are long.** Shots average 6.4 s and the longest runs 15.1 s, far
longer than a normal reel. That is what makes it feel like someone worth listening to instead of
someone fighting for attention. The energy comes from elsewhere: the speaker's big gestures (a
raised fist, a pointing arm, a hand at the temple), and a camera that follows them.

**The camera is alive but never decorative.** It moves on 62% of frames, in straight lines with a
new speed every eight frames, ramping up and down like an operator's pan. It never zooms inside a
shot. A locked stage shot would be dead; this feels like an operator who cares is filming.

**It keeps the silence.** About 12 s of the 58 (a fifth) is pauses, four of them over a second.
Most editors cut those. Here the caption leaves, the bed carries on, and the speaker just stands
there thinking. This is the rhythm of a real sermon, and it is why the next line lands.

**Hierarchy has exactly three levels, and it escalates only twice.** Captions are the baseline.
Numbered tags (01, 02, 03) give structure so the viewer knows they are getting somewhere. Then two
statements, 14% of the film, change everything at once: the captions and tags vanish, the room dims
to about 80%, a sub hit lands, and type grows to four voices (tracked label, heavy gold, heavy
cream, italic reading line). Because it happens twice, the second one is the ending.

**Four type voices give it its class.** A bold grotesque for speech, tracked capitals for labels, a
black weight for statements, and italic serifs for the wordmark and the reading line. The italic
serif is what says "church" and "editorial" instead of "content". There are no boxes, no strokes,
no emoji, and no bouncing words.

**The motion is restrained on purpose.** Type fades in over five frames, and the biggest line rises
15 px and overshoots by 1%. Pages change on a hard cut. Reverence is the energy here: it feels
confident and calm, with weight on a few moments rather than excitement everywhere.

**It ends by taking away.** The last word, a long sub ring, nine frames to black. No end card and
no call to action, because the wordmark has been on screen for the entire film.

## Structure of the reference

| Time (s) | Part | What happens |
| --- | --- | --- |
| 0.0-8.8 | Hook | The pain, in Taglish: perfecting too long, the opportunity goes to someone else. Sub hit on the first word; show tag "FAITH AT WORK"; a gold rule draws under the captions from 1.9 to 5.0 s |
| 8.8-15.7 | Turn | "We can learn from Jeremiah", then the question: "Do I have to feel ready before I obey?" |
| 15.7-18.4 | Pause | 1.3 s of silence, no caption. The question hangs |
| 18.0-33.1 | Three answers | One 15 s take. Tags 01, 02, and 03 arrive with each answer; 1.4 s pause between the first two |
| 33.1-37.4 | Hero 1 | On a cut, on a sub hit: "YOU DO NOT NEED AN ANSWER TO / EVERY POSSIBLE / PROBLEM / before you obey." |
| 37.4-47.4 | Reaction | Back to bright: "Grabe to." and the same idea in Tagalog. A 1.7 s pause |
| 47.4-52.4 | Scripture | Gold tag "MATTHEW 6:34"; a raised fist on "worries." |
| 52.4-57.8 | Hero 2 | 1.5 s pause while the room dims slowly; "PLAN WISELY", "WITH", then "GOD" on a long sub hit; "and trust the future." word by word; nine frames to black |

Both statements are sentences the speaker says in English. The Tagalog around them stays verbatim in
the captions, so the type never departs from what is said.

## Measurements

### Cuts

Nine: 0.07, 5.03, 8.80, 13.30, 18.00, 33.07, 37.40, 43.37, 55.53 s. All hard. Shots run 3.8 to
15.1 s. There are two kinds:

- **A new pose** (8.80, 13.30, 33.07, 55.53): the speech jumps and the speaker faces another way.
- **A reframe** (5.03, 18.00, 37.40, 43.37): the same pose and nearly the same moment, the frame
  jumps a little in size or position. It freshens a long take and can hide a small speech cut.

The picture's scale changes at most cuts and never inside a shot. Relative sizes by shot, from the
height of the dark band above the screen: 1.14, 1.14, 1.0, 1.03, 0.97, 1.07, 0.97, 1.0, 1.0.

### Camera

- Velocity is constant over runs of exactly 8 frames (or multiples), then changes.
- Moving at any speed on 62% of frames; above 2 px a frame on 45%; still on 38%.
- Median speed while moving 5.5 px a frame at 720 wide, 0.76% of the width. Peak 16.6 px, 2.3%.
- Speed ramps by steps, for example 2.7, 6.8, 10.9, 8.0 px a frame.
- Vertical position barely moves. The head's crown stays at about 5% of the height.
- The head fills about a fifth of the height (19% to 24%).

### Colour (sampled)

| Thing | RGB | Note |
| --- | --- | --- |
| Floor | 22, 36, 28 | `#16241C`; solid by 95% of the height |
| Gold | 228, 195, 125 | `#E4C37D` |
| Cream | 242, 241, 229 | `#F2F1E5` |
| Screen | 236, 243, 235 | Green lean; whites held at about 240 |
| Black T-shirt | 38, 48, 43 | Shadows lifted and green |

Gradient opacity by height: 51% 0; 54.7% .14; 57.8% .27; 64% .556; 70.3% .81; 76.6% .86; 82.8% .92;
89% .98; 95% 1. A quick rise through the waist, then a long slow finish.

Hero dim as a ratio of normal brightness: 0.84 in the middle of the screen, 0.74 at the edges, 0.55
at the top beam, 0.52 near the floor. It arrives in about 11 frames on a cut, or across about 50
frames for the slow one; it leaves in 5.

### Type (at 720 wide; the kit uses 1.5 times these)

| Voice | Size and place | Look |
| --- | --- | --- |
| Caption | About 53 px; centre at 70.6% of the height; hook pages at 67%; line pitch 62 px; widest line 81% of the frame | Archivo-like bold, cream, soft shadow |
| Wordmark | "north.cal" 166 px wide, left 49, centre 88.8% | High-contrast italic serif |
| Tag label | Cap height 12, tracked about .16em, right edge 652 | Bold capitals |
| Tag number | Cap height 36 | Black weight, gold |
| Kicker | "YOU DO NOT NEED AN ANSWER TO" 404 px wide, centre 54.2% | Tracked capitals, one gold word |
| Big | "EVERY POSSIBLE" 604 px wide, centre 59.5% | Black weight, gold |
| Second line | "PROBLEM" 282 px wide, centre 64.1% | Black weight, cream |
| Reading line | "before you obey." about 280 px wide, centre 69.3% | Semibold italic serif |
| Rule | Centre 76.2%; 2 px; gold, fading at both ends, white at the middle | Draws in with the reading line |

Fonts, scored by overlaying each candidate on the reference's own letters. These are matches, not
identifications. Captions and capitals: Archivo, 0.94 to 0.95 at weight 800 and width 104. Big lines: Archivo
900, width 100, 0.84. Reading line: Fraunces italic, opsz 24, weight 500, 0.93. The wordmark matched nothing
well (Playfair Display italic scored best, 0.60), and is probably a logo.

### Motion of the type

- Caption pages change on a hard cut, one frame. The gold eases in over about 2 frames as the word
  starts; the previous word goes back to cream at the same time. The last word of a page goes back
  to cream when it ends.
- Tags fade up over about 4 frames; they leave instantly.
- The kicker fades over about 6 frames, with no move. It arrives with the voice.
- The big lines arrive about 7 frames ahead of the word: opacity in 5 frames, scale from 0.93 with a
  1% overshoot at frame 6, settled by frame 12, rising about 15 px.
- "GOD" arrives with a 3% overshoot on the sub hit, 2 frames ahead of the word.
- The reading line arrives whole (hero 1) or word by word as spoken (hero 2).
- Statements leave in 5 frames; the end is 9 frames to black.

### Captions

- About 115 words in 57.8 s, 2 words a second counting the pauses.
- 35 or so pages, usually 2 to 4 words, a page every 1.5 s.
- A long last word gets its own page: "nawawala.", "Jeremiah.", "learning.", "guidance.", "bagay.",
  "worries.".
- A page that is too wide leaves its last word alone on a second line ("faithful step while /
  receiving").
- No caption in any pause over about a second.

### Sound

- -14.3 LUFS, -0.4 dBFS true peak, LRA 6.1.
- Voice pauses 0.25 s or longer add up to 11.7 s. Longest: 1.69, 1.55, 1.44, 1.30 s.
- A bed with no measurable beat, with sustained partials on G, D, A, F#, and B (about D or G major).
  It sits at -36 to -41 dB in most pauses against a film average of -16: about 20 to 25 dB under.
- A rising tonal sweep just before the first statement's cut (32.7 to 33 s), and a sharp full-range attack at
  0.12 s on the opening's low boom.
- Three sub hits near 65 to 70 Hz, measured in the 25-110 Hz band:
  - 0.15-0.7 s at -11 dB: under the first word.
  - 33.33-33.65 s at -20 dB: a quarter of a second into hero 1. Short and quieter.
  - 56.07-57.6 s at -13 dB: exactly on "GOD". The longest, ringing into the fade.

Automatic transcription spread words across the long pauses in this audio, which is why the builder
checks word times against the voice.

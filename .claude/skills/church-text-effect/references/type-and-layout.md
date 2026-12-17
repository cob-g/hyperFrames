# Type and layout

Sizes are for a 1080 px short side and scale with `min(width, height) / 1080`. The builder
writes them as tokens on `.ct-root`; change them in `plan.style`, not in CSS.

## Faces

| Role | Face | Size | Notes |
| --- | --- | --- | --- |
| Sentence | Inter 500 (`CT Sans`) | 62 px (`style.size`) | Tracking -0.022em. Stands in for the reference's Helvetica Neue Medium. |
| Emphasis | Newsreader Italic 400 (`CT Serif`) | 1.28x (`serifScale`) | Tracking -0.008em. Optical sizing on, so large sizes get display contrast. |
| Hero | Newsreader Italic 400 | 2.6x (`heroScale`) | One word only. |
| Reference label | Inter 600, uppercase | 0.4x | Tracking 0.16em. For a scripture reference ("Romans 8:28") or a speaker's name. |

Both fonts are SIL OFL and ship in `assets/fonts/` with their licences; the builder copies them
into `church-text/fonts/`. Keep the pairing: one neutral sans, one book italic. A display
italic (Instrument Serif, Playfair) reads more fashionable; a slab or script breaks the voice.

## Colour

- Ink and box: `#ffffff`. The box is the same white as the ink, which is why it reads as the
  word "switching on".
- Glow: a soft bloom around each box (`style.glow`, default 0.55). The reference's original clip
  shows the bloom spilling onto the speaker's shirt; keep it subtle.
- Shadow: a faint, wide text shadow (`0 0.04em 0.45em` at 30% black) keeps white type readable
  over textured footage without looking like a drop shadow.
- Accent: `#d95053` (measured coral). Used only by the hero card and the colour exit. For a
  church brand, swap it for the brand's one warm colour (deep crimson, warm gold `#e2b65b`).
  Never use the accent on ordinary words.

## Layouts

**Stack** (default). Lines are centred (or aligned to the anchor) and spaced at 1.3x the sans
size. Write the line breaks yourself with `/`. Aim for an inverted pyramid: a long line, a
medium line, a short one ("every word comes in / as a *white box* / first."). Two to three
lines, at most about 20 characters per line on a vertical canvas and 30 on a landscape one.

**Tight stack** (`"leading": "tight"`). Pitch 0.98x: the lines nearly touch, as in the original
interview clip. Pair it with the `chest` anchor and right alignment, one to two words per line:
"*For* / anyone / of our / *listeners*". It suits slow, deliberate speech.

**Stairs** (`"layout": "stairs"`). One run of words, each starting where the last ended and one
step (0.62 em) lower, drifting slowly left. Use it for short closing lines of five words or
fewer ("and / *that's* / literally / *it!*"). `/` breaks are ignored.

**Hero.** One word from the phrase survives its exit and lands large at the block's centre
(`"heroY"` overrides the height, as a fraction of the canvas). `"invertAt"` turns it into a white
card with accent text on a later spoken word or a time. One hero every 15-20 seconds at most.

**Reference label** (`"ref"`). A small uppercase line under the block, flashed in after the
last word. Scripture references, a speaker's name, a date.

## Anchors

| Anchor | Where | Use when |
| --- | --- | --- |
| `headroom` | centred, top at 16.5% of the height (10% landscape) | There is real empty space above the head: a wide or loose framing. |
| `chest` | right edge at 57% of the width, top at 60% | The speaker wears dark clothing; tight framing; slow speech with a tight stack. |
| `lower` | centred, top at 64% of the height (72% landscape) | Tight framing with no headroom. The safest default. |
| `center` | centred, top at 42% | Only over B-roll or a speaker who is off-centre. |
| `{ "x": 0.62, "y": 0.64, "align": "right" }` | custom | Anything else; `x` and `y` are fractions of the canvas. |

Rules:
- Run `--probe` first and look. Type sits on mid or dark space and never touches the face or
  hair in any of the three probe frames.
- Keep one anchor for a run of phrases; move only for a reason (a hero, a change of shot).
- On a vertical canvas keep type between 10% and 80% of the height; the platform UI covers the
  bottom fifth and the right edge.
- White type needs background luma under about 120 (4.5:1 contrast). If the speaker stands
  against a bright wall, move the anchor or set `style.scrim` (0.3-0.45): a soft ellipse of
  shade that fades in only while words are on screen.

## Choosing emphasis

One emphasis word per phrase, two at most (a pair like "*white box*" counts as one). Pick the
word the speaker leans on: the stressed syllable, the new idea, the turn of the sentence. In
sermons and church media that is usually:
- the name or attribute of God ("*Jesus*", "*faithful*", "*grace*");
- the turn word ("but *God*", "*still*", "*never*", "*enough*");
- the image the sermon hangs on ("*storm*", "*wilderness*", "*table*").

Do not emphasise function words, numbers that are not the point, or the same word in every
phrase. The draft step picks candidates from a small sacred-and-sermon vocabulary, then the
longest content word; review every pick.

## Writing the text

- The plan's text is the display text: fix the transcript's spelling, capitalise pronouns for
  God if the church's style does, and add punctuation the speaker implied. Each display word
  still has to match a transcript word in order (case and punctuation are ignored).
- Do not caption every word under a hero; leave those words out of the plan.
- Never use `<br>` or hand-edit the generated HTML; change the plan and rebuild.

## Statements as type stacks

A clip's one or two big statements can keep the box-flash grammar and still read as a designed
statement.
- **Lines:** give the phrase a `stack`, so each line has its own class, size and height. In the
  church editing style these are a tracked label, a black-weight big line with one gold word, and an
  italic reading line, or a closing card.
- **Card word:** mark the final word `[like this]`. It box-flashes in and settles straight into the
  accent card on its spoken word, without a hero flight.
- **Line limits:** keep normal captions to two lines. Statements may take three.
- **Layout:** words are laid out first and revealed in place, so a statement's half-built line sits
  where its words will end (a centred "GOD KNEW" shows GOD left of centre until KNEW arrives).

## On a light floor

When the ground behind the captions is light, invert the grammar instead of adding plates. For
example, a church-editing film can have a white floor because the speaker wears white.
- **Colours:** set `box` and `ink` to one dark colour, so each word flashes in as a dark box the
  size of the word. Use a deeper gold for `emInk` (about #8f6a2a; light gold falls under 3:1 on
  white). Use a dark `card` with a light `accent`.
- **Glow and shadow:** set `glow: 0`, because the box bloom is white. Replace the dark shadow with a
  white halo (`0 0 5px rgba(255,255,255,.9), 0 1px 14px rgba(255,255,255,.75)`), so dark type holds
  where the floor's fade is still thin.
- **Audit:** `ct-audit.mjs` reads the box colour from `cues.json`. It counts dark pixels for dark
  boxes and checks contrast the other way round (dark type needs a background above about 136/255).

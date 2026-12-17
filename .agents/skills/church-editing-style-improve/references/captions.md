# Captions: the box-flash layer in this style

The film's captions are a [church-text-effect](../../church-text-effect/SKILL.md) sub-composition
built from the film's own word times (`ce/words.json`). `ce-plan.json` turns the kit's pages off and
mounts the layer:

```json
"captions": false,
"layers": [{ "id": "church-text", "src": "compositions/church-text.html", "track": 20 }]
```

`build-all.mjs` then builds the film, the layer (`sync-captions.mjs`), and the film again. The
template is [../templates/church-text.plan.example.json](../templates/church-text.plan.example.json).

## Look (matches the film's type)

```json
"style": {
  "size": 64, "weight": 540, "serifScale": 1.3, "heroScale": 2.6, "serifWeight": 500, "maxHold": 2.6,
  "sansFont": "ce/fonts/Archivo-Latin-VF.ttf", "serifFont": "ce/fonts/Fraunces-Italic-Latin-VF.ttf",
  "ink": "#f2f1e5", "box": "#f2f1e5", "emInk": "#e4c37d", "card": "#e4c37d", "accent": "#0e2a30",
  "glow": 0.45, "shadow": "0 2px 12px rgba(8,16,12,0.55)"
},
"defaults": { "anchor": { "x": 0.5, "y": 0.70, "align": "center", "valign": "middle" } }
```

- `ink`, `box` and `card` are the film's cream and gold. `accent` is the floor ink, so the closing
  card reads ink on gold.
- The `css` sets Archivo's width (`'wdth' 102`) and Fraunces' optical size (`'opsz' 48` for emphasis,
  96 for hero words). It also sets the statement voices: `ce-kick`, `ce-big`, `ce-read`,
  `ce-cardline`. Copy it from the template.
- Height: centred at 70% of the frame, the church style's own caption line, on the floor and above
  the tags. The user found 73.5% "too low"; do not go lower.

## Phrases

- **Line limits:** one or two lines, three to eight words. **Never three lines** except the two
  statements. Split a long sentence into two phrases at a pause or a comma.
- **Emphasis:** one or two `*emphasis*` words per phrase, on the word the speaker leans on.
  - Use parallel pairs (*ordinary* / *extraordinary*, *persecutor* / *preacher*), the point word of
    each numbered point, a name that answers the hook, and **God, always gold**.
- **Exact words:** only the speaker's words, in the speaker's language (Taglish stays Taglish).
- **Pauses:** a word said after a pause belongs with what follows it. "to" before "win" went to the
  next phrase once alignment showed the pause came before it.
- **Exits:** do not set `out` for exits that clear cuts. `sync-captions.mjs` sets them (`outFor: "cut"`)
  two frames before every cut and glimpse edge. Set `out` by hand only for a designed exit (below).

## The moves

**The question collapses to its key word (the hook).** When the hook is a question split over two
captions, the key word flies out only after the question has finished, and hangs alone in the silence
before the cut:

```json
{ "text": "Pero, *sino* yung unang / nag-share ng gospel", "hero": "sino", "heroAt": 7.1667, "heroUntil": 8.03 },
{ "text": "sa kanya?", "out": 7.1 }
```

- `heroAt` is the frame the second caption is gone: its kill frame, `(out frame + 2) / fps`.
- `heroUntil` ends two frames before the cut.
- Do not let it fly when the first half ends. The user saw "sino" sitting above "sa kanya?" and
  asked for it after.

**A word flies up close.** Use this on one picturable word ("Malapitan", up close):
`{ "text": "*Malapitan.*", "hero": "Malapitan", "out": 44.75, "heroUntil": 45.97 }`. Set `out` just
after its reveal, and clear it before the next cut.

**Statements are stacks in the same box flash.**
- The thesis is three lines: a tracked label, a big black line with one gold word, and an italic
  reading line.

  ```json
  { "text": "ANANIAS KNEW SAUL'S PAST, / *GOD* KNEW / Saul's future.",
    "anchor": { "x": 0.5, "y": 0.5677, "align": "center", "valign": "top" },
    "stack": [ { "class": "ce-kick", "size": 30, "height": 61 }, { "class": "ce-big", "size": 105, "height": 122 },
               { "class": "ce-read", "size": 62, "height": 97 } ] }
  ```

- The church hero for it keeps the dim, the sub, and the rule only:
  `{ "from": "ananias knew", "to": "future", "dim": "cut", "hit": "mid", "top": 1398, "lines": [{ "kind": "rule", "at": "saul's future" }] }`.
- The closer ends on a card word. It box-flashes in on the spoken word and settles straight into the
  gold card, on the ringing sub:

  ```json
  { "text": "TO *GOD*, YOU ARE / BEYOND / [*ordinary.*]", "exit": "cut",
    "anchor": { "x": 0.5, "y": 0.5755, "align": "center", "valign": "top" },
    "stack": [ { "class": "ce-kick", "size": 30, "height": 50 }, { "class": "ce-big", "size": 105, "height": 122 },
               { "class": "ce-cardline", "size": 150, "height": 196 } ] }
  ```

  `exit: "cut"`: it fades with the picture, since a flash under black can never show.

**Read every frame while a statement builds.** The first ending kept "ordinary" on screen from the
previous sentence and built "TO GOD, YOU ARE" above it. For two seconds it read "To God, you are
ordinary". With per-word timing, let the sentence before flash out normally, and let the card word
arrive on its own.

## Timing

- Align first. Every box lands one frame before its word's aligned onset (`leadFrames` 1). The
  aligned starts sit a median 20 ms before the voice's energy rise.
- Do not time to the vowel: it is 30-170 ms later and feels late.
- Check every draft with `ct-audit.mjs --voice ce/audio/voice.wav` (in `verify.mjs`). Fix any word it
  flags in `word-fixes.json` `fixes`. On the reel, "Service" started on its vowel; the hiss began
  0.11 s earlier.

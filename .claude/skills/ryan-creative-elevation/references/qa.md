# qa-elevation.mjs: what each check does and why it exists

Run it after every build (static) and after every render (`--render renders/<file>.mp4`). It writes
`work/qa/QA-REPORT.md`, review sheets of every camera move, every designed beat and the ending, and 3 s strips of the
whole edit; it exits 1 on any ERROR. Validated on the full Ryan edit (0 errors) and on four sabotaged copies, each of
which failed on exactly its mistake: the old dash line draw (C1), a format used twice (C2), the bubble states removed
(C4), a story ending on a full edit (C7).

## Story-specific checks

- **C1 lines vs dots** (ERROR). The world's lines (growth curve, goal track, career, waterline, iceberg) once used
  stroke-dashoffset draw-on; on the 11000 px world SVG it rendered nothing until ~50 % of the draw, then the whole line,
  so the gold head ran ahead of an invisible line (owner, at 0:06). Any `#p-*` dash tween is an error; every career
  dot move must have a `#cr-sg*` reveal with the same start and duration, and the chart reveal must start with the
  head's climb.
- **C2 repeated formats** (ERROR). Owner: "change the format… that's already seen on the introduction… two animation be
  seen is off". Any non-pin beat type used twice, or a `title` beat when the world hook already revealed the name.
- **C3 bare exits** (warn). A takeover that cuts straight back to the app mid-video; owner asked for the gold light out.
- **C4 bubble shape** (ERROR). Reads the bubble crop at 5 fps (lime ring pixels in the corners = rounded square, none =
  circle) and compares it with the mask radius over time (`bubble.radius` + `states`). The raw Ryan footage changes
  shape twice; a fixed mask showed a square behind the circle (owner) or clipped the ring.
- **C5 empty cards** (warn). A tip / prompt / checklist / vault / converge whose first item lands > 2.5 s after it opens.
- **C6 captions** (warn). Not force-aligned (Whisper pops early - owner: words must pop on speech); brand-like words
  within 2 letters of a caption keyword ("Vidora" ~ Vidorra); Whisper split tokens ("7" ".50"); a capital
  mid-sentence across a cut join ("QR code So if I…").
- **C7 ending** (ERROR / warn). The owner rejected three endings: a repeated name card, the iceberg-cluttered
  pull-back ("looks off") and the story "home" ending ("you over do it"). A world exit after his last words or
  `exit.home: true` is an error; a long edit without an `endslate`, an endslate without `fadeOut`, or under 3.2 s after
  the last word is a warning.
- **C8 camera** (ERROR). Two camera moves overlapping.
- **C9 levels / bubble** (warn). An edit over 4 min at the full element-sound level (owner: "too much"); the bubble
  scaling (it must never pop or shrink).

## Shared checks (from ryan-depth-style)

S1 an element authored hidden but pre-set visible before its entrance (only an explicit visible opacity counts);
S2 duplicate ids; S3 tweens at missing ids; S4 two opacity tweens at once (flicker); S5 blend modes; S6 tweens after
the end, takeovers > 9 s; S7 videos without ids, missing media, player borders on clips; S8 music or bed, bounce eases;
S9 preflight + lint. Render: R0 duration; R1 black frames (outside the planned fade); R2 white frames outside a planned
flash; R3 one-frame pops; R4 empty takeovers; R5 true peak < -1 dBFS and -15 +/- 1.5 LUFS; R6 the review sheets.

## What it cannot see (look at the sheets)

A camera move that stops and starts again; text spilling out of a card; something under the bubble or the caption
pill; a number on screen that differs from the spoken one; a beat on the wrong mention of a repeated word (the dry
run's said-vs-shown lines); whether the ending feels finished. Measured is not heard: listen before delivery.

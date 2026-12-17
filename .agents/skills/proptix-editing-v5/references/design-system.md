# Design system

Every value here is sampled from the reference frames (1920x1080) unless marked as a builder
choice. The tokens live in [../assets/px-kit.css](../assets/px-kit.css).

## Palette: each hue owns one meaning

| Token | Hex | Meaning and use |
| --- | --- | --- |
| `--px-canvas` | `#F4F8FE` | The page. Every lesson chapter. Never a gradient. |
| `--px-card` | `#FFFFFF` | Cards, rows, chips, app frames. Soft shadow, 16 px radius. |
| `--px-ink` | `#0B1F3B` | Headlines, row titles, values. |
| `--px-chrome-ink` | `#0B2644` | Breadcrumb brand, counter. |
| `--px-body` | `#42516B` | Subtitles, descriptions, labels in rows. |
| `--px-muted` | `#7B8799` | Small kickers inside cards ("THESE LESSONS ARE NOT"). |
| `--px-num` / `--px-ring` | `#7B8EAE` / `#C0CFE9` | Inactive numbers and their rings. |
| `--px-rail` | `#9CB6D9` | List rails; trio connectors use `#A9C4EE`. |
| `--px-track` | `#DBE5F1` | Empty progress segments, empty bars, timeline base. |
| `--px-blue` | `#1D6DE8` | **Brand.** Kicker, accent word, filled badges, active outline, "you are here", buttons. Text on tint `#1556C4`, tint `#E6EFFF`. |
| `--px-green` | `#1BA571` | **Done / progress.** Checks, "Confirmed", completed timeline. Text `#13875A`, tint `#E3F5ED`. |
| `--px-amber` | `#ED9A12` | **Time, action, caution.** Calendar, "Due Friday", "Flagged", honesty labels. Text `#A8650A`, tint `#FEF2DE`. |
| `--px-violet` | `#7456EF` | **Rhythm, property work.** Orbit-type concepts, the third layer. Text `#5B3FD6`, tint `#EEE9FD`. |
| `--px-rose` | `#DE4468` | **Not / risk.** Strikethroughs, "Risk identified", burst bars. Text `#C2304F`, tint `#FCE7EC`. |
| `--px-navy` | `#04213D` | **Beginning, end, rule.** Hero, outro, end card, callout banners, modals, dark cards. |
| `--px-navy-2` | `#0A3562` | Rows on navy. Icon tiles on navy `#11447B`, glyphs `#8DCAFE`, empty rings `#3D6A9D`, row text `#E3EDF9`. |
| `--px-sky` | `#4EB4FF` | Accent words on navy (the outro's second line). Labels `#5EAFFF`. |
| `--px-sky-key` | `#7ED8FF` | Keywords in captions and callouts, kickers on navy. |
| `--px-cap` | `#1A334D` | The caption pill. |

The light page measures luma 0.77-0.87 and saturation 0.03-0.05; colour lives in small tinted tiles
and accents. Add a hue only when it carries its meaning.

## Typography

- **Poppins** makes statements: chapter headline 700 at 76 px (-0.022 em, line height 1.12), hero
  title 700 at 104 px, outro title 700 at 92 px, list row titles 600 at 36 px, card titles 600 at
  40 px, the end-card wordmark 700 at 128 px with +0.06 em, and the closing statement 700 at 50 px.
- **Inter** carries everything functional:
  - kicker 700, 28 px, uppercase, +0.16 em, brand blue;
  - breadcrumb and counter 700, 30 px, +0.14 em / +0.04 em, tabular figures;
  - subtitle 400, 32 px, `#42516B`;
  - card kickers 700, 20-22 px, uppercase, +0.14 em;
  - pills 700, 24 px, uppercase, +0.06 em, or 600 sentence case for soft tags;
  - app UI 400-600, 20-28 px;
  - captions 600, 44 px.
- Australian spelling for Proptix copy ("prioritise", "organise").
- The HyperFrames compiler embeds a family only if it finds it written literally in an inline style.
  The builder inlines the kit CSS for that reason; never route a family through `var()` alone.

## Layout grid (1920x1080)

| Element | Geometry |
| --- | --- |
| Margins | 120 px left and right (content x 120-1800) |
| Chrome row | y 40-80: 6x32 px blue bar, brand, "/ series", then 12 (or N) progress segments of equal width with 9 px gaps, 5 px tall, then "NN / NN" right-aligned at x 1800 |
| Kicker | top 120 (cap line ~127) |
| Headline | directly under the kicker (cap top ~172) |
| Subtitle | ~12 px under the headline (y ~262-295) |
| Stage | x 120-1800, y 330-900 (1680 x 570); named areas in [plan-format.md](plan-format.md) |
| Caption pill | centred, y 940-1022, 82 px tall, 30 px side padding, 14 px radius |
| Hero | navy panel x 0-920; text column from x 110; photo fills the right after the wipe |
| Outro | crumb y ~112; title from y ~190; checklist rows from y 430 (68 px rows, 84 px pitch); illustration x 1220-1760, y 250-880 |

## Components

- **Card:** white, 16 px radius, shadow `0 1px 2px rgba(11,31,59,.05), 0 10px 26px rgba(11,31,59,.07)`,
  1 px border at 4 % ink. The active state is a 3 px `#1D6DE8` outline on top; green for completed
  rows.
- **Icon tile:** rounded square (64 px, radius 14; 116 px, radius 24 in trios), a tint background
  and a 2 px line glyph in the hue. Solid tiles (white glyph on the hue) mark panel headers and
  callouts.
- **Number badge:** 64-68 px circle. Active is filled blue with white numerals; inactive is white
  with a 3 px `#C0CFE9` ring and `#7B8EAE` numerals.
- **Pill / tag:** tint background, deep text, uppercase 24 px for labels ("OPERATOR"), sentence case
  for soft tags ("✓ Confirmed", "Due Friday"). Solid blue for "YOU ARE HERE".
- **Chip:** a one-line white card (68 px) with a 42 px tile and Inter 600 at 30 px. Chips and
  cards over the hero photo stay white (`px-onphoto`), even inside the navy chapter.
- **Timeline node:** a 172 px white circle with a 4 px blue ring, a 64 px glyph, a 52 px number
  badge at the top right, and a green check badge at the bottom right on completion.
- **Callout banner:** navy, 96 px tall, 14 px radius, a solid blue icon tile, Inter 600 at 36 px
  white, keywords in `#7ED8FF`.
- **Checklist panel:** a white card with a solid icon tile and a Poppins title. Rows are 66 px
  `#F1F5FB` strips, each with a green check.
- **Modal:** a navy (or white) card over the dimmed, slightly blurred stage. Poppins title with a
  sky accent, chips, an optional racing bar and a rose "× No" line.
- **App illustration:** a white frame with a 44 px title bar (three dots, "BRAND · MY WORKSPACE"), a
  300 px navy sidebar with a blue active pill, and a pane of cards or key-value rows. It always
  carries the amber honesty label ("Illustration only: your screens may differ" or "Illustration
  with example data only").
- **Caption pill:** `#1A334D` at 96 %, white Inter 600 at 44 px, keywords `#7ED8FF`, one line.
- **Cursor:** a white arrow with a navy outline and a soft shadow; glides, clicks with a 0.86 scale
  pulse.
- **Outro illustration (builder's original motif):** a navy panel with layered mountain shapes and
  a glowing blue path. Three ringed nodes are labelled (Learn, Prepare, Progress by default), with
  a flag at the summit. Do not paste the reference's artwork; this motif only echoes its idea.

## Icons

24x24 line icons, 2 px stroke, round caps, written for this kit: `user users target bolt chart calendar
orbit send home flag check docsearch bulb folder chat book link laptop refresh trend alert clock pin
layers help arrow x grid file play shield money search edit dot`. Add new ones to `ICONS` in the
builder in the same style.

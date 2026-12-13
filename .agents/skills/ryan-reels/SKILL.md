---
name: ryan-reels
description: "ryan-reels: the Classic Ryan editing style (ryan-skills, the owner-approved Classic.mp4) re-laid for vertical YouTube Shorts, Instagram Reels and TikTok, 1080x1920, in HyperFrames, in one run. Cuts the strongest lines out of a walkthrough (a raw export or an already-cleaned Classic cut), keeps the presenter's own lime-ringed facecam bubble beside a two-line hook headline at the top, shows the app recording whole in a rounded card, puts big word-by-word captions under it, and lands the same dark navy and gold graphics on the exact words, laid out for a phone: results hook, money counter with a rising chart and white-flash exit, Silver to Gold progress, red-X 'what I don't do' phones, the gold phone with a length slider, stacked chapter cards, a vertical career timeline, feature hub, realism checklist, the app's prompt typed word by word, vault, tip, callouts and section pills, and a 'Follow for more' end card. Same focus pulls, rise-and-settle, gold-light exits, the reference's bubble pop on every rising card, no zips or risers, no music, -14 LUFS. Includes the cut + media prep and a QA layer (hook in the first frame, a beat every ~12 s, safe areas clear of the platform's buttons, formats once, numbers spoken). Use for 'Ryan reel', 'Ryan Short', 'vertical Ryan style', 'make a reel/Short/TikTok from this walkthrough', or a 9:16 version of a Ryan-style video. For the 16:9 YouTube edit use ryan-skills."
---

# ryan-reels

The Classic Ryan style ([ryan-skills](../ryan-skills/SKILL.md)) for phones: 1080x1920, 30-60 s, one run. Same
palette, type, motion, sound and rules; every layout re-done for a vertical frame, and the reel's own needs added
(a hook in the first frame, a headline, safe areas, a follow end card). The worked demo is
`video-projects/ryan-reel-demo` (private): a 51 s reel cut from Classic's cleaned cut.

## The vertical layout

| Zone | y (px) | What sits there |
| --- | --- | --- |
| Top interface | 0-220 | nothing that must be read (status bar, search, the platform's top row) |
| Header | 250-560 | the hook headline (gold kicker + two lines of Inter 900, `*gold*` on the number) at left, the presenter's own bubble (250 px, top right, its ring kept) |
| App card | 600-1160 | the 16:9 app recording whole, in a rounded card with a thin gold edge (never zoomed or cropped further, like Classic); pins sit on its top edge; **overlays replace it** (the app dims and blurs, the dark card comes forward in the same zone) |
| Captions | ~1226-1336 | one dark pill, 56 px, ≤ 4 words / 22 chars, spoken words lit, brand names gold |
| Bottom interface | 1500-1920 | left clear (title, description, sound, subscribe; the right-hand buttons start around y 900) |

Takeovers (hook, title, counter, compare, phones, chapters, hub, vault, flow, payoff) fill the frame: the headline,
bubble and captions step aside under them and come back with the app.

## One-run workflow

Commands from the repo root; `P=video-projects/<slug>`.

1. **Source.** Best: the cleaned cut of a Classic edit (`work/raw.clean.mp4` + its `assets/transcript.json`: silences
   and mistakes already out, words force-aligned and fixed). Otherwise a raw export: transcribe and force-align it
   first (ryan-skills step 2). Link or copy it to `$P/assets/media/`; never glob media into an ffmpeg `-i`.
2. **Pick the lines** (30-60 s): the proof line first (a number he says), then status, what he does / doesn't do, one
   result he points at, one how-to line (a prompt, a step), in his order. Write `$P/work/reel.json`
   ([references/reel-format.md](references/reel-format.md)): `segments` as phrases from the source transcript,
   `spell` / `merge` for brand names and tokens, `hold` 3 s for the end card.
3. **Prep.** `node .agents/skills/ryan-reels/scripts/prep-reel.mjs $P` cuts the lines (pauses over 0.34 s
   tightened, 12 ms fades at joins), splits screen / voice / the bubble, follows the bubble's shape changes, fixes the
   caption words, and writes `reel-plan.json`'s media fields. **Look at `work/prep-check.png`** (blue = app crop clear
   of burned captions and the old bubble; red = the bubble just inside its ring).
4. **Plan.** Fill `reel-plan.json`: `title`, `headline` (`{ "kicker": "AI UGC · brand new account", "text": "*$500* in one day|100% AI content" }`
   from his own words), and the beats from the recipe below, each anchored to his words.
5. **Dry run.** `node .agents/skills/ryan-reels/scripts/build-reel.mjs $P --dry`: read every line, fix every warning.
6. **Build + QA.** `node .agents/skills/ryan-reels/scripts/build-reel.mjs $P` then
   `node .agents/skills/ryan-reels/scripts/qa-reel.mjs $P`; fix every error; **look at `work/qa/beats-sheet.png`**.
7. **Render** from the project dir: `npx hyperframes render . -o renders/<name>.mp4 --quality standard`, then
   `node .agents/skills/ryan-reels/scripts/qa-reel.mjs $P --render renders/<name>.mp4` and look at the transition
   sheets in `work/qa/`. Record what was measured and watched in `$P/VERIFY.md`.

## The reel recipe

| When he says... | Beat | Notes |
| --- | --- | --- |
| (first frame) | `hook` | 3 portrait results, ~0.35 s each, over his first words; hands to the counter |
| the proof number | `counter` | `$0 → $500` on the number, label + pill on their words, `"exit": "flash"` (the app and headline appear from the white) |
| a status / goal | `progress` | overlay in the card zone |
| what he does NOT do | `compare` | 2 phones, X stamps on the words; hands to `phones` |
| the body of work | `phones` | gold phone, badge, the 8-15 s slider; `"exit": "gold"` |
| a result he points at | `checks` | the clip + up to 4 ticks + the stamp on his verdict |
| a claim, a speed, a product name | `callout` | pin on the card's top edge |
| a prompt / formula | `prompt` | words type on his words, tokens as gold chips, notes stacked under |
| a list / library / feature set | `hub`, `vault`, `chapters` | takeovers, `"exit": "gold"` |
| advice in pairs | `tip` | ≤ 3 rows |
| (after the last word) | `endslate` | kicker = the topic, `title` "Follow for more", `sub` a full-video line |

Rules: open on a designed beat at 0 s; a beat every 8-12 s; each format once (pins may repeat); takeovers under ~6 s
and back to the app on the flash or the gold light; numbers equal what he says; no music; the defaults (bubble pops,
no zips, -5 dB effects, -2.5 dBTP) are the Classic choices; leave them out of the plan.

## The QA layer (qa-reel.mjs)

The page checks, word checks, sound, bubble, numbers, layout inspection, beat snapshots, lint, preflight and render
checks of ryan-skills' QA, plus: **C3** a takeover at 0 s and a headline; **C4** a designed beat at least every ~12 s
(error over 20 s), 30-60 s (warn past 60, error past 3 min); **C5** takeovers that hand back to the app leave on the
flash or gold light, under ~6.5 s; **C6** the end card after the last word with ≥ 2.3 s; **C12** the headline,
pills, bubble and captions inside the safe area.

## Do not

- Do not shrink the 16:9 edit into the frame or zoom the app: the app sits whole in its card; graphics are laid out
  for the phone.
- Do not put readable text in the top ~220 px, the bottom ~420 px or under the right-hand buttons.
- Do not invent a line, a number or a claim for the headline or the end card: use his words.
- Do not repeat a format, add music, or end on anything but the end card.
- Do not hand-edit `index.html`; change `reel-plan.json` and rebuild.
- The reference's three bubble pops stay in the gitignored `raw-media/ryan-ref/` and each project's `assets/sfx/`.

## Files

- [scripts/prep-reel.mjs](scripts/prep-reel.mjs): the lines → cut, screen / voice / bubble, shape changes, caption
  fixes, the plan's media fields, `work/prep-check.png`.
- [scripts/build-reel.mjs](scripts/build-reel.mjs): `reel-plan.json` → `index.html`, effects stem, mix, `work/cues.json`.
- [scripts/qa-reel.mjs](scripts/qa-reel.mjs): the check layer (build and render).
- [scripts/ryan-sfx.mjs](scripts/ryan-sfx.mjs): the sound palette (the same as ryan-skills', with the reference pops).
- [assets/reel-kit.css](assets/reel-kit.css): the Classic kit at 1080x1920 + the vertical layouts.
- [references/reel-format.md](references/reel-format.md): `work/reel.json` and `reel-plan.json` fields, every beat's
  vertical layout.
- [templates/reel-plan.example.json](templates/reel-plan.example.json): the demo reel's plan (anchors are that
  transcript's words: replace them).

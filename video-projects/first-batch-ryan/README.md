# First batch: Ryan (Founders Lab), delivered 2026-12-14

Everything for batch 1 is in this folder. Raws: `raw/` (3 files, sizes match Drive). Nothing was uploaded anywhere:
you upload to Ryan's Deliveries folder when you've had a look.

## Deliverables

| # | File | Length | Format | Style |
| --- | --- | --- | --- | --- |
| 01 | `01-short-ai-meets-ecommerce/renders/ai-meets-ecommerce-short.mp4` | 0:38 | 9:16 | ryan-reels (his 52 s raw, standalone promo) |
| 02 | `02-long-creating-ai-characters/renders/creating-ai-characters-v2.mp4` | 7:52 | 16:9 | proof-first, new opening (v2) |
| 03 | `03-long-viral-tiktok-fashion/renders/viral-tiktok-fashion.mp4` | 8:01 | 16:9 | proof-first |
| 04 | `04-short-500-today/renders/500-today-short.mp4` | 0:45 | 9:16 | ryan-reels, cut from 03 |
| 05 | `05-short-super-realistic/renders/super-realistic-short.mp4` | 0:44 | 9:16 | ryan-reels, cut from 03 |
| 06 | `06-short-ai-did-the-work/renders/ai-did-the-work-short.mp4` | 0:42 | 9:16 | ryan-reels, cut from 02 |
| 07 | `07-short-one-anchor-avatar/renders/one-anchor-avatar-short.mp4` | 0:38 | 9:16 | ryan-reels, cut from 02 |

The same files with upload names, plus thumbnails and `PACKAGING.md`, are collected in `deliverables/`.

Packaging (titles, 2 thumbnails per long video, descriptions with chapters, a post caption + hashtags for every
Short): `packaging/PACKAGING.md` + `packaging/*.png`.

**Why 5 Shorts:** Ryan's daily target is 5 clips. His 52 s raw is one; 04-07 are cut from the two long videos, each
around one moment he already says on camera (the $500 proof, the realism, the assistant doing the work, the one-avatar
tip). They run 38-45 s, not 30 s: cutting to 30 would drop the payoff of each. If he wants strict 30 s, the cut lists
in each `work/reel.json` are short and easy to trim.

## Read these first (your review)

1. `02-…/work/CUT-REVIEW.md` and `03-…/work/CUT-REVIEW.md`: every 8-minute cut decision, what was dropped and why,
   and how to put any line back. The cuts were not pre-approved; these are my calls.
2. `*/VERIFY.md`: what was measured and what I looked at, per video.
3. `packaging/PACKAGING.md` → "Check before posting": the promo dates differ between the two videos (end of December
   vs December 24th), and the links are placeholders.

## Decisions made without you

- **Proof first, no greeting:** video 03 opens on "I've already made about $500 in commission..." with his own phone
  screen (he holds up his TikTok Shop screen, $494, as he says it). The "welcome back, it is Friday, December 11th"
  intro is cut. Video 02 opens on "I did all of this in about two minutes..." over the finished AI video.
- **No name cards:** he never says his name in either video.
- **Crops:** both long raws have burned-in captions and his baked bubble. The crops keep the whole app; in video 03 the
  window runs under his bubble, so its right ~134 px is trimmed. Details in each CUT-REVIEW.
- **One transcription guess** to check: video 02 at clean 91 s, "men's skincare or **Haas**" is shown as "or also".
  If he said a brand, fix it in `02-…/work/cut.json` → `spell`.
- **The Short (01):** one vague clause dropped ("so much more interaction and capabilities than Higgsfield itself");
  how to restore is in its VERIFY.md.

## Video 02 v2: the new opening (owner: "the beginning kinda looks not engaging")

- **0:00-0:09 kinetic cold open** on his claim, a new picture on each part of it: "I did *all of this*" (his finished
  AI video + his wall of AI images + four results flying in), a stopwatch rolling to **2:00** on "two minutes",
  "mostly *AI*" with his real assistant panel and AI videos, then his face, big, on "I barely had to do *any work*".
- **0:15-0:39 the backstory as a story track** (Seller → Affiliate → Tired of ✗ samples ✗ filming myself → AI content →
  Vidorra **10× easier**), one big stage per line, instead of a small timeline over the dimmed app for 27 s.
- **Two filler cuts** (details in its CUT-REVIEW): the first real step now starts at 0:39 instead of 0:52. v1 is kept
  (`renders/creating-ai-characters.mp4`, plan + cut in `work/v1/`); chapters in PACKAGING.md are updated for v2.
- New proof-first beats `coldopen` + `story` (documented in the skill), so the next long videos can open the same way.

## Skill fix made during this batch

`proof-first/assets/proof.css`: `#scr` now has `overflow: hidden`. Without it, when the app recedes for an overlay
(timeline, stack, prompt), footage outside `screen.crop` slid into view: here, Ryan's burned-in captions and a sliver
of the baked lime ring. Mirrored to `.agents/skills` with `npm run sync:skills`. (`combined` and `ryan-depth-style`
probably share the same rule. I didn't touch them: worth checking on their next crop-heavy edit.)

## Re-running anything

From the repo root (`P=video-projects/first-batch-ryan/<project>`):

```
# long videos (proof-first)
node .claude/skills/proof-first/scripts/prep-proof.mjs $P      # after editing $P/work/cut.json
node .claude/skills/proof-first/scripts/build-proof.mjs $P      # after editing $P/proof-plan.json
node .claude/skills/proof-first/scripts/qa-proof.mjs $P
cd $P && npx hyperframes render . -o renders/<name>-render.mp4 --quality standard
ffmpeg -i renders/<name>-render.mp4 -i assets/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac_at -b:a 192k -ar 48000 -movflags +faststart -shortest renders/<name>.mp4
node .claude/skills/proof-first/scripts/qa-proof.mjs $P --render renders/<name>.mp4

# Shorts (ryan-reels): same shape with prep-reel / build-reel / qa-reel and work/reel.json + reel-plan.json
```

Each 8-minute render takes ~11-17 min on this Mac.

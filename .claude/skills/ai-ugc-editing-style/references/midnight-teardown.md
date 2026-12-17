# Worked example: Midnight Convenience Run (V1 → V4)

Source: four AI clips of the same woman (dark-blonde wavy hair, burgundy bomber, white tee, light-blue jeans, white
sneakers, iced coffee) outside a convenience store at night, all 1080×1920, 24 fps, with generated ambience and no
dialogue: walk-out (10 s), lean/pose (8 s), outfit details tilt-down (5 s), look-back (8 s).
Project: `Midnight-Convience-Run/midnight-hf-v4/` (private footage; the plan is in `../templates/midnight-v4.plan.json`).

## How the client steered it

| Version | What it was | Client response | Rule it produced |
|---|---|---|---|
| V1 | 3 long shots, hard cuts on bars, two fading captions, a soft lo-fi bed | "make it more engaging … like this fit-check reference" | cut a new gesture every beat or two; hold one caption |
| V2 | fit-check jump cuts, flash drop, whips, photo freeze | (liked) adds Shot 4 | one meaning per transition |
| V3 | + details shot; the tilt-down becomes a vertical whip; half-time bar | "end on this frame; more engaging and interactive; I don't like the background, make it like modern songs" | end on the hero; stickers, hearts, prompt; a real song |
| V4 | ends on the look-back smile; fit-check pills, double-tap hearts, rate-the-fit prompt; original R&B-trap song | **"sheshhh! I love this editing style"** | → this skill |

## The reference that set the energy

A 6.7 s "the fit i wore to…" reel. Three handheld shots (3.2 / 1.6 / 1.9 s), hard cuts, a new self-touch gesture in
every shot (hair, face, top, hair flip), and one small lowercase caption with an emoji held the whole time. Only its
technique transferred: the held caption, the gesture beats, and the first shot being the longest.

## V4 segment by segment

| Seg | Frames | Source | Why this moment |
|---|---|---|---|
| A1 open | 0–55 | walk-out 12–67 | already through the door, full outfit on frame 1; skips 0–0.5 s (straw missing) |
| A2 flash | 56–83 | walk-out 100–127 | jacket adjust into a smile: the drop |
| B1 whip | 84–111 | pose 63–90 | the tail of the sip (skips the long, cartoonish sip) |
| B2 punch | 112–139 | pose 101–128 | hair touch |
| B3 punch | 140–167 | pose 154–181 | smile to camera |
| D whip + push | 168–251 | details 36–119 | smile, hand on jacket, then the tilt-down across jacket, tee, cup, denim; fit-check pills on 182/196/210/224 |
| C1 vwhip | 252–307 | look-back 59–114 | the tilt keeps falling into her back (burgundy front → burgundy back), she turns and looks back |
| FZ flash freeze | 308–321 | still of 115 | the look-back smile becomes the "photo"; hearts at 309 |
| C2 resume | 322–343 | look-back 116–137 | the smile holds; **frame 343 is the client's chosen last frame** (she turns away at ~140) |

Caption held 0–7.0 s; it leaves in the whip because the tilt-down passes her face through the caption band.
The prompt runs from 12.875 s to the end.

## Measured results (approved V4)

- 1080×1920, 24 fps, 344 frames, 14.333 s; H.264 High + AAC 48 kHz.
- Audio −14.2 LUFS (encoded), sync lag 0.
- Every segment's rest frame best-matches its EDL frame (≈ 42–45 dB).
- Flash peaks on frames 56 and 308; no black or frozen frames.
- Rebuilt from the plan with this skill: picture PSNR vs the approved render 51 dB mean / 48 dB min; song stems
  within 0.1 LU; envelope r = 0.999.

# Cut review: 03 "Viral TikTok fashion" (13:46 raw → 8:01)

Not pre-approved: these are my editing calls, written down so you can overrule any of them.
Restore anything by adding its line back to `work/cut.json` (segments are his own lines, in play order), then
re-run `prep-proof.mjs`, `build-proof.mjs` and the render (commands in `../README.md`).

## Pipeline before the 8-minute cut

| Stage | Result |
| --- | --- |
| Transcript | local MLX Whisper large-v3-turbo + forced alignment (2288/2306 words aligned) |
| Silence cut (gap 0.55 s) | 13:46 → 12:24 (81.9 s of pauses removed) |
| Mistake review | 4 cuts applied: "results. results, excuse me" (the repeated "results."), "the the um the", "or, or", "And And". Rejected: "really really well" (emphasis) and a 42 s "retake" range (false match) |
| 8-minute cut | 12:24 → 7:58 of speech + 3 s end card = 8:01 |

## Order (proof-first rule: the claim comes first)

It opens on his own second sentence: **"I've already made about $500 in commission, working roughly two to two and a half
hours today on AI generated content, specifically in the fashion niche on TikTok."**

Frame 1 shows that number, counting to $500, next to his own phone. As he says it, he holds his TikTok Shop screen up to
the camera ("$3.6K · 108 · $494"). The phone is shown inside his own bubble, enlarged in a gold phone frame.

The greeting and the date ("All right, welcome back guys. It is Friday, December 11th, 5:20 p.m. Eastern Time")
are cut: dates age the video and push the claim out of the first second. The rest is in his order. There's no name card:
he never says his name.

## What was dropped and why

| Clean time | Length | What he says | Why it's out |
| --- | --- | --- | --- |
| 0.0 | 6.2 s | greeting + date and time | proof-first: claim in the first second; dates age the video |
| 35.2 | 4.5 s | "I'll run through the plan with you in a minute ... quick tour" | he never comes back to the plan |
| 49.3 | 53.9 s | analytics deep dive, sandbox page, GMV per video, "make today" top three, latest videos | dashboard detour. The top-three products are shown properly in the viral section, so this was the biggest single trim |
| 139.9 | 11.4 s | the niche list (clothing, skincare, beauty, supplements, pets ...) | a list the screen already shows; tightened |
| 184.7 | 4.1 s | "you can find that by actually going and clicking on the product." | navigation |
| 195.4 | 7.5 s | "I think I actually made a video of that one. We have the control butt lifter and the north face jacket" | kept #1 (the robe he uses); dropped the other two names |
| 218.1 | 8.8 s | "Let's see. I can see the colors, creators and content. So 90 days, creators posting 2.5K, creators going live" | numbers read off the screen; kept the conclusion ("starting to dwindle ... a good opportunity") |
| 252.3 | 41.4 s | rating, description, the Comfrt Après Ski Puffer example ("Comfrt spends a lot on ads ... attack it", 135/85 creators) | **second telling** of the same point (dwindling creators = opportunity). Restore `"So as we all know"` → `"definitely try to attack it."` (14 s) if Ryan wants the Comfrt-ads tip |
| 333.0 | 20.8 s | "all I have to do here is simply just wait ... replace the person in clip one with the character ... replace myself and my sweatshirt with the robe" | out of order (he hasn't filmed yet); the directions section says the same thing in order |
| 370.7 | 4.2 s | "But okay, so we are going to, very simple here, directions," | false start of the next line |
| 386.4 | 4.0 s | "So we're just going to choose Casey, or Cassie, excuse me" | self-correction; the next line names Cassie |
| 403.3 | 5.1 s | "And your character wears this. Yes, quality. Okay, cool." | UI reading |
| 410.7 | 14.9 s | the three clip options (device, phone ...) | kept the one he recommends: "what I love is you can film on phone" |
| 469.7 + 472.7 | 5.5 s | "All right. And now once," / "And once we come back, I will show you the final output. All right, we're back." | wait-for-render filler |
| 530.9 | 10.8 s | "you can see the um the ring light ... I'm really pleased with this one" | repeats the realism walkthrough just before; kept "I love the freckles on her." |
| 543.3 | 2.8 s | "Yeah, this one looks really well. Okay. All right, great." | filler |
| 596.1 | 6.6 s | "And I can actually schedule them as a post, which I'll show you in a minute ... I believe, okay, so next, if I wanted to" | the calendar section shows it |
| 618.8 | 1.6 s | "Right. So it's a little bit faster." | filler |
| 622.0 | 3.8 s | "So like cut AI or I think it's cut AI mainly. Um," | unsure aside |
| 639.1 | 2.8 s | "And then I can save video, which I think is great." | filler |
| 643.4 | 20.9 s | typing a caption ("this fleece is so comfortable. Oops"), caption styles (bold, CapCut style, sizes, positions) | a style list; kept "I can also add captions" + the TikTok Shop safe zone |
| 672.2 | 17.1 s | "in terms of the motion swap video ... I've downloaded it ... before we leave, one more thing" | transition talk |
| 708.6 | 2.4 s | "Hope you guys enjoyed the video today." | sign-off |
| 727.4 | 1.2 s | "Appreciate you watching." | sign-off |
| 742.1 | 1.5 s | "Have a good night." | sign-off: the video ends on the 30% off / Dec 24 line |

Kept on purpose: the 8-9 tools story (the reason Vidorra matters), the fresh-every-morning list, saturation
filtering, the 14-creators product data, "156M views doesn't mean it's dying", both creation options, the one-for-one
tip, the directions, film-on-phone + the lighting tip, the realism walkthrough, "messy looks real", posting, editing
(split + auto cut + safe zone), calendar, the subscribe / Discord / 30%-off CTA.

## Transcript fixes shown in captions

- Vedora / Vidora / Vidura / Fedora / Vadora → **Vidorra**; "Cali data" / Caladata → **Kalodata**; Echo Tech →
  **EchoTik**; Comfort → **Comfrt** (the brand); Casey → **Cassie**; "duo" → **duet**; "cap cut" → **CapCut**.

## Picture

- Crop `[96, 66, 1594, 897]`: the browser window, minus its right ~134 px and bottom ~50 px. This window runs under
  his baked bubble, so a wider crop would show half a lime ring in the corner. On the result page, the right-hand
  prompt panel is cut at the frame edge; the main page is all there.
- The bubble is a clean circle crop of his facecam (`[1695, 855, 202]`).
- The chapter wall uses stills of his bathrobe result and the Cassie image, with the player's cursor and play icon
  painted out.

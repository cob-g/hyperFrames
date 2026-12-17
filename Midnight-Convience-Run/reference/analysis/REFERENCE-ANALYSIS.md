# Reference analysis

Source: WhatsApp Video 2026-11-29 at 05.09.14.mp4
Measured by analyze-reference/scripts/breakdown.mjs. Fill the worksheet after viewing every strip.

## Measured facts

- 6.7s, 30 fps, 576x1024; picture area 576x1024 at y=0.
- Hard cuts (scene score > 0.3): 3.167, 4.767.
- Visual change events: 14 (about 0.48s each): 0.3, 0.433, 0.6, 0.733, 1, 1.333, 1.667, 1.8, 2.567, 2.7, 2.867, 3, 3.167, 4.767.
- Average luma 0.45, saturation 0.11 (0-1 scales).
- Audio:

```text
WhatsApp Video 2026-11-29 at 05.09.14.mp4: 6.639s, 1 hits, 8 ticks
[...'...........'..'......|........'.'....'..............'.........'.....]  | hit  ' tick  (blank) silence
hits:  2.40
```

- Hits with a visual change within 3 frames: 1/1.

Strips: [0-3.2s](strips/strip_01.png), [3.2-6.4s](strips/strip_02.png), [6.4-6.7s](strips/strip_03.png). Each tile is 0.067s.

## Timeline (watched: every 15 fps strip tile; listened: no)

| Time | Picture | Sound (measured only) |
| --- | --- | --- |
| 0.00–3.17 | Shot 1. Full-length outfit, she walks toward a handheld camera along a sunny harbour quay; hand in hair (0–1.3), then plays with an ice cream (1.6–3.1). The camera eases closer, so the framing tightens from head-to-toe to knees-up. | ticks; the only measured hit is at 2.40 (no cut there) |
| 3.17–4.77 | Shot 2, hard cut. Same outfit, standing at the water's edge with yachts behind; touches her face and adjusts her top. | ticks |
| 4.77–6.70 | Shot 3, hard cut. Same spot, closer; both hands in her hair (a hair flip), then a hand gesture. Ends mid-gesture (loopable). | ticks |
| whole | One caption, "the fit i wore to vez's superyacht party" plus a heart emoji: small, lowercase, pale cream/white, two lines, centred at mid-frame (chest height). On from frame 1 to the end, no animation. | — |

## Why it works

1. **State change:** three hard cuts only (3.17, 4.77). No masks or effects; each cut is a new pose in the same outfit.
2. **Anchor:** the subject stays centred and full-length or three-quarter in every shot, and the outfit is always fully readable.
3. **Layers:** footage plus one native text sticker. Nothing else.
4. **Repetition:** the move that repeats is a self-touch gesture (hair, face, top, hair flip) in every shot. Her hands are never still.
5. **Look:** bright, natural daylight, mid saturation (measured avg luma 0.45, sat 0.11). No stylised grade.
6. **Sync:** loose. The single measured hit (2.40) has no cut; the cuts fall on 3.17 and 4.77. The picture follows the gestures, not the drums.
7. **Builds:** none. The energy is flat-high from frame 1: movement starts immediately, with no establishing hold.
8. **Breathing:** shot 1 is the longest (3.2 s), the walk-in. Shots 2 and 3 are quicker (1.6 s and 1.9 s), so the pace accelerates.
9. **Format:** full 9:16, no letterbox. The caption sits in the middle of the frame (over the outfit) and is static for the whole video.
10. **Ending:** it stops mid-gesture with no outro, so it loops.

Energy: her hands and hair move constantly while the camera and the caption stay still; the contrast comes from short shots of new poses in one consistent outfit.

## Transferable rules (used for Midnight Convenience Run V2)

- One small lowercase caption with an emoji, on screen from the first frame to the last (moved to the upper third here so it never covers the jacket or her face).
- Every shot is a different gesture beat: walk-in, jacket adjust, sip, hair touch, smile, look-back. No shot is held past its gesture.
- The first shot is the longest; later shots get shorter (2.33 s, then 1.17 s beats).
- Open on movement and end on movement (she walks off), with no intro or outro card.
- Not copied: the reference's footage, caption text, audio and location. Its lack of transitions was deliberately extended here at the client's request (two flashes, two whips, one freeze), each tied to a meaning: drop / location change / photo moment.

## Limits

Measured: cuts, visual-change events, luma/saturation, audio hit map (spectral flux). Watched: every strip tile (15 fps) and the full-frame sheets. **Not listened to:** I can't hear the reference's music. The "loose sync" reading comes only from the hit map. The creator isn't credited in the file; the caption names an event ("vez's superyacht party"), not the creator. Keep this file and the copy of the reference private (this folder is not ignored by Git; see the note in the V2 report).

# Finding the moments (kills, spell casts, overlays)

## HUD crops + OCR (macOS)

MLBB at 2400x1088 (adjust boxes for other resolutions or games after one `--peek` frame):

```bash
ffmpeg -i match.mp4 -vf "fps=5,split=3[a][b][c];\
[a]crop=320:70:1770:15,pad=620:90:10:10[k];\
[b]crop=170:150:1440:870,pad=620:170:10:10[f];\
[c]crop=600:220:900:90,pad=620:240:10:10[n];[k][f][n]vstack=3" -q:v 3 hud/%05d.jpg
swiftc -O scripts/hud/ocr.swift -o <scratch>/ocr && <scratch>/ocr hud hud-ocr.jsonl
node scripts/hud/events.mjs hud-ocr.jsonl > events.json
node scripts/hud/shop_intervals.mjs hud-ocr.jsonl > shop-intervals.json
```

Crops: K/D/A counter (top right), battle-spell button (Flameshot cooldown), banner zone
(HAS SLAIN, DOUBLE KILL, GODLIKE...). `events.mjs` emits kill/death counter rises, spell
casts (cooldown appears after the ready state), and banner runs. OCR misreads digits on
busy frames — counters can jump (6→9); trust only rises that also show a banner, and confirm
every candidate on sheets.

## What counts as extravagant

Rank by spectacle, not count: a spell kill (cast ≤ 2 s before the kill), a long-range or
point-blank finish, a streak call (KILLING SPREE → GODLIKE → LEGENDARY), multi-kills, a kill
through a turret falling. Pick the two best spell kills as the two time-stops.

## Traps

- **Shop flickers**: the player taps the shop for 0.1-0.4 s right after kills. Use OCR
  intervals (`skip_src`), not the dark-panel pixel detector, which misfires on dark water.
- **Screen-space toasts** ("Turtle Spawned", item pick-ups, "Jungle Invaded") and the
  skill-upgrade "+" button: measure their source-pixel boxes and add `scrub` entries.
- **Game camera jumps** (the game recentres): pan the virtual camera across them, never at
  full speed.
- **Freeze frames**: choose the frame where the spell is mid-flight and both caster and
  target are in the window; the scope needs both.
- **End of match**: Defeat/Victory and MVP screens give true numbers for the end card.

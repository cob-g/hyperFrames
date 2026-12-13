# Worked example: "Selena, in her own voice" (MLBB, 60 s)

Source: a 17:23 Mythic ranked match, Selena (player HeyHowYouDoin), 2400x1088 ~97 fps.
MVP of the losing team, rating 9.8, K/D/A 13 / 6 / 6. Files: `templates/example/`
(`edit.json`, `voice-cues.src.json`, `index.html`). The project folder layout is the kit's
(`video-projects/<slug>/`).

## Edit (100 BPM, 100 beats = 60.0 s)

| Clip | Beats | Time | Source | What happens |
| --- | --- | --- | --- | --- |
| open | 11 | 0-6.6 | 626.2 @0.5× | Selena walks out of her base. "Who will have the fortune of stepping on my trap?" types top-left; "How many waves of attack can you survive?" crosses the cut. |
| perfect | 23 | 6.6-20.4 | 271.3-276.7 | Flameshot. 1× → 0.3× → **freeze 12.0-16.8 (drop)** on the bolt mid-flight; colour hold, scope, IMPACT IN 0.60 s; second angle at 14.4; time crawls at 0.25×; impact 19.2; PERFECT SHOT. |
| spree | 6 | 20.4-24.0 | 308.1-311.6 | Kill at 22.8 (0.25×), KILLING SPREE. |
| power | 6 | 24.0-27.6 | 361.6 @0.55× | The breath: violet abyssal tint, "I feel power lurking within me." |
| mega | 6 | 27.6-31.2 | 395.8-399.1 | Kill at 30.0, INSTANT KILL (ends before a shop flick at 399.2). |
| unstop | 6 | 31.2-34.8 | 416.6-419.1 | Teamfight, UNSTOPPABLE. |
| double | 16 | 34.8-44.4 | 419.5-422.5 | Flameshot fired upward. **Freeze 38.4-42.0 (inhale)**: heartbeat only, IMPACT IN 0.30 s, second angle at 40.8; impact 43.2; DOUBLE KILL. |
| godlike | 6 | 44.4-48.0 | 514.0-516.9 | Abyssal Arrow beam, hit at 46.5, GODLIKE. |
| legend1 | 4 | 48.0-50.4 | 540.1-542.5 | LEGENDARY. |
| legend2 | 6 | 50.4-54.0 | 557.5-559.3 | Kill burst at 52.2, freeze in violet; "...force of the Abyss" plays untyped. |
| outro | 10 | 54.0-60.0 | 824.5 @0.45× | Alone in the jungle. "...more than one form. / So do I."; stamp; MVP 9.8 card; leak; fade. |

## Decisions worth copying

- The open and outro are calm walks chosen from shop-free windows, not action.
- Each time-stop freezes on the source frame where the bolt is mid-flight with the target
  visible (275.67, 421.70); the countdown values are source seconds to impact (0.60, 0.30).
- The first stop's camera keys push from 1.9× to 2.15×, then jump to 2.5× at the second
  angle; the plan's projected tracks keep the scope on the bolt tip and target.
- Hit points from the projection landed on name bars for three kills; they were re-measured
  on the rendered plates and overridden in `index.html` (`HIT`).
- HUD scrubs: "Turtle Spawned" toast, "+75 Magic Power", "Jungle Invaded", the skill-upgrade
  "+" and a skill-button corner during the first stop.
- Voice lines typed: trap, waves, lurking, "So do I." Untyped: "...force of the Abyss"
  (three models disagreed), the first half of the "form" line (unclear first word).

## Numbers

Plates: 3600 frames, 0 shop frames. Optical-flow frames in every window under 0.5×.
Score: 100 BPM E minor, drop at beat 20, inhale beats 64-72, climax lead from beat 76.
Mix: −14 LUFS; music ducked to 0.42 under hero lines.

# Story cut: the whole match in ~2 minutes

Use this mode when the user wants "the raw footage, shortened to the important scenes" rather
than a highlight reel: the start of the game, a plan that pays off (a buff steal, a gank), the
kills, and an ending. Same style and scripts as the 60 s cut; longer EDL, plus three devices
that make time legible. Worked example: `video-projects/mlbb-r1-story` (Selena, 2:00).

## Structure

| Part | Share | Content |
| --- | --- | --- |
| Hook | 5 % | Flash-forward: the best moment frozen (`"hold": true` clip, speed 0), colour hold + scope, one hero line, then a **rewind** to 00:00 (`sfx` rewind cue + the clock spinning back). |
| I · The start | 10 % | Loading screen (one frame, held: shows hero + skin), spawn burst, first skill casts in slow motion, the announcer's countdown. |
| II · The plan | 30 % | The setup told by the player's own quick chat (team feed) and the hero's voice, ending in the first time-stop = the drop. |
| III · The hunt | 15 % | Three kills at real time; one taunt line. |
| IV · The streak | 30 % | Second time-stop (heartbeat), streak calls growing, a breath with the hero's power line. |
| End | 10 % | The hero alone, the closing line, a true-numbers card. |

Put the first time-stop's freeze and impact on bar lines; chapters can start anywhere.

## Devices

- **Match clock + K/D/A** (top right). Clock = the game's HUD time; measure the offset once
  (source seconds + offset; MLBB r1 recording: +0.8 s, checked on six HUD frames). Drive it
  from the plan's per-clip `clock` samples (source time every 0.5 s of output): it freezes in
  stops, crawls in slow motion, and rolls quickly across cuts so skips are visible. K/D/A comes
  from the HUD OCR, set at the clip start and at each kill (source time → output time via the
  clock samples). Only show values read from the recording.
- **Chapter slates** (top left): serif italic numeral in the hero colour, tracked caps title,
  `MATCH mm:ss`. On screen ~2.3 s at a chapter's first clip.
- **Team feed** (left, lower middle): the player's real quick-chat messages, at their source
  times, re-set as clean rows ("HEYHOWYOUDOIN ▸ TEAM" + message). New rows push older visible
  rows up (absolute y targets, never relative tweens). Colour keywords in the palette.

## Sound for a story cut

- Real match sound is the base: `game_audio.py <no_vocals> --vocals <vocals>` adds the match's
  own voices wherever the picture runs at real time, so announcers and allies sound natural;
  cue source ranges are muted there so placed lines never double. A `"kind": "mute"` cue
  silences a range without placing anything (e.g. an announcer line under a taunt).
- `edit.json` → `"score": {"pulse": [from, to], "riser_max_beats": 16}` gives a half-time
  pulse under the plan instead of 40 s of quiet intro; `"sfx": [{"type": "rewind", "beat": 9}]`
  adds cues (rewind, riser, boom, whoosh); `"mix": {"gain": {...}, "duck": {...}}` sets game
  sound above the score (example: game 1.25, drums 0.32, synth 0.28; duck to 0.45 under the hero).

## Typing partial lines

When the models disagree on part of a line, type only the certain part ("Watch out!") with
the full line still playing; never type a guess.

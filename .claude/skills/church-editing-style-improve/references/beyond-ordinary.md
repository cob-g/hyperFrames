# Worked example: "Beyond Ordinary" (approved)

- **Source:** a 64 s, 9:16 reel from a 1 h 52 min Sunday service. Sermon "Mission Possible: Beyond
  Ordinary" (Acts 9, Ananias), Taglish.
- **Footage:** a 1080p wide stage shot with a livestream scripture lower-third burned in.
- **Selection:** 13 clips (61.5 s) from the sermon at 23-82 min, approved as a plain review cut
  first. The selection is [../templates/selection.example.json](../templates/selection.example.json);
  snapped, it reproduces the approved cut points.
- **Approved:** 2026-11-07, after nine rounds. The plans are this skill's templates.

## Timeline

| Film s | Picture | Captions and type | Sound |
| --- | --- | --- | --- |
| 0.0-2.3 | He walks into a locked frame mid-gesture; zoom gesture on "Paul" | "Ang sikat talaga si / Apostle *Paul.*" box-flashes | Deep-impact whoosh + open sub on frame 3; air zoom on "Paul" |
| 2.3-8.1 | Question; a 1 s pause kept | "Pero, *sino* yung unang / nag-share ng gospel", then "sa kanya?"; then **"sino" flies up big and hangs alone** in the silence | Swoosh on the flight |
| 8.1-18.0 | One long take | "So there was / an *ordinary* disciple", "that was used / by *God*"; **glimpse 1** (quill): "to win an / EXTRAORDINARY / *man.*" | Glimpse in, pop, hit, out |
| 18.0-20.6 | | "And that is / *Ananias.*"; gold tag ACTS 9:10 | |
| 20.6-27.0 | Thesis on a cut; the room dims | **Statement stack**: "ANANIAS KNEW SAUL'S PAST, / **GOD** KNEW / *Saul's future.*", word by word, gold rule | Riser ending on the cut, mid sub; the bed leans back |
| 27.0-46.1 | Three points | "*Submission* / over hesitation.", "*Service* / over spectatorship." with tags 01-02; **glimpse 2** (sandals): "pero / SUSUNOD / *ako.*"; **glimpse 3** (telescope): "hindi sa / MALAYUAN"; hard cut to his face: "*Malapitan*" **flies up close** | Swooshes on tags; glimpse sounds; air zoom on the flight |
| 46.1-50.8 | | "*Grace* / over judgment." (tag 03), "He said, / *Brother* Saul." (gold ACTS 9:17) | Music carries on |
| 50.8-54.8 | Zoom gesture on "preacher" | "From a *persecutor,* / he became a *preacher.*" | Reverse swell into the cut; the track's own re-entry lands here; air zoom |
| 54.8-64.4 | Closer; slow dim | "Kung feeling mo," "you are just an / *ordinary* person.", then **"TO GOD, YOU ARE / BEYOND / [ordinary.]"** word by word, the last word settling into a gold card | Bed closes over and stops before the last word; the card lands on a ringing sub; 9 frames to black, 0.6 s black |

## Review history (each one is a default now)

| Round | The user said | What changed |
| --- | --- | --- |
| 1 | "Edit this reel with church-editing-style, church-text-effect for subtitles, modern sound design, creative hook and ending" | The box-flash layer over the church film; the question collapse; the "ordinary" closer; the designed sound |
| 2 | "The subtitle is a bit rushing … sync per word, maintain the effect" | Every word force-aligned (Whisper had 81/96 early, median 240 ms, worst 1.7 s); a missed "Ang" found; the voice check added to the caption audit |
| 3 | "Use this as bg music" | The user's track, mapped and placed so its re-entry lands on the payoff |
| 4 | "Add the text effect at 26 s and 1:00; why is the music gone at 48 s; max two lines except the highlights" | Statements as box-flash stacks with a card word; no drop; captions split to two lines; captions cleared before cuts |
| 5 | "'sino' shows with 'sa kanya' … should come after; raise the subtitles a little" | `heroAt`; captions at 70% |
| 6 | "Add a glimpse of white-minimal-reel, don't remove the current" | Three paper scenes; crisp-scene splice in the blurred final |
| 7 | "'man' and 'ako' not visible; white floor like his jacket" | Script words in ink; a white floor tried |
| 8 | "I like v6 more; just make 'man' and 'ako' visible" | The teal floor kept; the script words in solid ink |
| 9 | "I'm happy with it" | Approved |

## Pitfalls met and fixed

- **Teal bar under the floor.** The livestream's teal lower-third showed through the floor, so the
  bar is now painted out at extraction.
- **Losing a walking speaker.** A fast walk in the hook shot was fixed by locking the camera at a
  wider scale. A walk inside one line was split into two shots.
- **Hit stopped dead.** A sustained 808 used as the hit stopped dead; hits are now shaped by default.
- **Flashes on the next shot.** Caption exits landed on, or carried over, the next shot; they are
  now cleared two frames before every cut and glimpse edge.
- **Card too early.** The card flipped 0.8 s before "ordinary" was spoken. It came from Whisper
  times, so alignment comes first.
- **Statement misread.** It read "TO GOD, YOU ARE … ordinary" while building, so the previous
  sentence now flashes out and the card word arrives on its own.
- **Glimpse words lost.** Words were hidden behind an object or pushed off the frame by the creep,
  or a path crossed a word. The layout rules are in [glimpses.md](glimpses.md).
- **Missed tags.** The church audit missed the small gold scripture tags at draft quality; its
  threshold now allows for them.

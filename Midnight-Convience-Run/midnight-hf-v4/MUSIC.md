# Music source and licensing (V4)

**Track:** "Midnight Convenience Run (original song)". 14.333 s, 102.86 BPM (one beat = 14 frames at 24 fps),
F minor (Fm9 · Dbmaj9 · Abmaj7 · Eb6/G · Fm9 · Dbmaj9 → Ab). It's a modern pop / R&B-trap production, not a bed:
saturated 808 with pitch-drop punch, kick, layered clap, trap hi-hats with rolls, a supersaw chord pad with hard
sidechain pump, and a formant-filtered "vocal-chop" hook with ping-pong delay. It's arranged as a song:
filtered intro → drop → beat switch → build → drop 2 → stop (freeze) → last hit.

**Source:** composed and rendered locally for this project by `scripts/make-song.mjs`. It uses pure synthesis
(oscillators, filtered noise, a seeded PRNG), so every run is identical. No samples, loops, presets, catalog
tracks, AI music services, downloads or paid calls. There are no vocals: the "vocal chop" is a filtered synth.

**Rights:** an original work made for this project. It contains no third-party recordings or compositions,
so no external licence applies. Not legal advice: the generator script is the provenance record.

**Stems (48 kHz / 24-bit, written 3 dB under the mix scale):** `assets/audio/stem_drums.wav`, `stem_808.wav`,
`stem_chords.wav`, `stem_hook.wav`, `stem_fx.wav`, `sfx.wav` (shutter, whooshes, sticker pops, heart pop),
`stem_ambience.wav`; full song `song_full.wav`; premaster `mix_premaster.wav`; master `master.wav` (−14.1 LUFS).

**Other assets:** Figtree typeface (SIL OFL 1.1), bundled. Emoji come from the system's Apple Color Emoji font.
The flash overlay is the HyperFrames registry block `editorial-flash-overlay` (two namespaced copies in
`compositions/`). The hearts are an inline SVG drawn for this project.

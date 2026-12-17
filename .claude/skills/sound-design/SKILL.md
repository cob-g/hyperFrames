---
name: sound-design
description: Finish a HyperFrames edit with locally sourced sound effects, a story-led music bed, narration ducking, synchronized cues, and verified audio delivery. Use when adding music or SFX, polishing a soundtrack, or reusing the local SFX/music launch integration for future edits.
---

# Sound design for HyperFrames

Produce a finished soundtrack that follows the edit's story and leaves speech
clear. Keep the approved picture, voice and captions unless the request includes
changing them. Work in the existing project under `video-projects/<slug>/` and
preserve the previous render. Read its brief or DESIGN.md before choosing sounds.

## Source the sounds

Read the [local audio library guide](../../../docs/AUDIO-LIBRARY.md) for supported
commands, provenance and restoration. Run these from the workspace root:

```sh
npm run audio:status
npm run audio:list
npm run audio:sfx -- --name whoosh-short --project video-projects/my-video --at 3.5 --volume 0.2
```

Use the actual destination slug. The last command copies an effect and prints a
clip; it does not edit the composition. Its volume and track number are starting
points, not a finished mix. Run `npm run audio:setup` if bundled files are missing.
The offline effects need no API key, INI setting, login or uploaded media.

Online HeyGen music/SFX search is optional and requires available authentication.
Check status before attempting it. Honor a local-only preference; use supplied
licensed music or an original local score if appropriate. Do not silently replace
a specifically requested catalogue track, claim downloaded music was generated,
or claim the catalogue was used when authentication is absent. Preserve asset
credits and licence references. Source-code licensing does not license every song.

## Shape a coherent soundtrack

- Map the final narration and actual animation contacts before setting cues.
  Use phrase anchors and the current edited timestamps; never reuse another
  film's timecodes or change narration speed merely to fit a music loop.
- Choose a small related palette: soft ticks for state changes, air movement for
  transitions, controlled impacts for resolution, and confirmations for results.
  A restrained product film can use `click-soft`, `whoosh-short`, `impact-bass-1`,
  `impact-bass-2`, `notification`, `chime` and `riser`. Select only what fits.
- Tailor each placement: remove unwanted lead-in, align the audible onset or
  energy peak to the visual landing, then trim, fade, filter, pan and level as
  needed. Save original files. A file's start is not necessarily its impact.
- Score anticipation, contact and release. Some cuts should remain quiet.
  A request for more detail means more intentional sound relationships, not a
  whoosh on every cut, all available sounds, or a fixed cue count.
- Match music density to the story: tension, discovery, momentum, calm authority,
  resolution. A recurring motif can tie reveals together. Reduce rhythm during
  explanations or dialogue. Preserve intentional pauses before important lines.
- If composing locally, use deterministic synthesis and editable stems; keep
  tempo, harmony, textures and density specific to the brief. Do not reuse a
  previous brand's motif or impose the EduSphere aesthetic on unrelated films.

Record cues in project JSON with source, start time, duration, anchor phrase or
visual event, editorial purpose, gain, pan, playback rate and any trimming/fades.
Keep a music map identifying section boundaries and deliberate silence/ducking.

## Mix and wire the composition

Keep separate dialogue, music and SFX working stems, preferably 48 kHz/24-bit WAV.
Prioritize dialogue, then music, then effects. Use speech-envelope ducking with
fast attack and slower release; let music recover in genuine gaps without pumping.
Treat a 14–20 dB bed-to-voice difference as a starting point, not a guarantee of
intelligibility. Check busy passages and quiet words, not only full-track RMS.

For presentation delivery, around -16 LUFS integrated and a -1.5 dB true-peak
ceiling are useful starting targets. Follow the destination's requested spec.
Use measured two-pass normalization when appropriate; inspect the actual output
because peak constraints may trigger dynamic normalization. Measure the encoded
AAC too, which can peak above its source WAV. Fade the ending cleanly.

Read [HyperFrames](../hyperframes/SKILL.md) before changing HTML. Use either the
mastered mix OR its constituent stems for playback, never both. Mute picture-only
videos. HyperFrames owns audio playback; do not start audio from GSAP callbacks.
For individual audio clips, assign explicit timings and separate tracks where
clips overlap. Animate visuals against the same final cue map.

## Verify and deliver

Run preflight and HyperFrames lint, then preview and render using
[hyperframes-cli](../hyperframes-cli/SKILL.md). Review the encoded transition
boundaries and listen to the complete soundtrack when an audio-capable review
surface is available. Check speech clarity, repeated/disconnected cues, pumping,
clipped transients, tail truncation and sync. Fix problems before final delivery.

Also measure duration, loudness, true peak, stream offsets and decode integrity.
Waveform correlation and unchanged caption/voice hashes can help verify timing
when only the mix changed. They do not prove pronunciation or perceptual quality.
Document exactly which checks ran in `VERIFY.md`; never describe waveform checks,
muted playback or contact sheets as having listened to/watched the whole film.

Deliver the final master and practical preview, editable composition, voice WAV,
caption data, separate stems, mastered mix, cue/music maps and source credits.
Keep private media inside the ignored project/library locations. The skill and
workflow can be committed; do not copy private footage, credentials or an entire
licensed sound pack into the tracked skill folder.

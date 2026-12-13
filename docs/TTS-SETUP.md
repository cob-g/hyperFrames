# EduSphere local voice-over setup

EduSphere narration uses the official Kokoro-82M implementation and model in an
isolated Python 3.11 environment. The default voice is `af_bella`, the default
language code is `a` (American English), and the default speed is `1.0`.

## Environment

```sh
brew install python@3.11 espeak-ng
/opt/homebrew/bin/python3.11 -m venv .venv-tts
.venv-tts/bin/python -m pip install -r scripts/tts/requirements.txt
```

The virtual environment is intentionally ignored by Git.

## Generate voice-over

```sh
.venv-tts/bin/python scripts/tts/generate_voiceover.py \
  --text-file scripts/tts/narration.txt \
  --voice af_bella \
  --output public/audio/voiceover/final/edusphere-narration-original.wav \
  --output-48k public/audio/voiceover/final/edusphere-narration-48k.wav
```

Use `--text` for short passages and `--speed` to tune delivery. Do not commit
private narration or generated WAV files.

If a brand term needs adjustment, pass `--pronunciation-map path/to/map.json`.
The JSON file is a mapping from written text to a reviewed spoken form. Keep
overrides outside the generator so they can be tested and revised without
hard-coding an unverified pronunciation.

## Audio format

The original is a mono, 24 kHz, 24-bit PCM WAV at Kokoro's native sample rate.
When `--output-48k` is supplied, FFmpeg performs real resampling and writes a
mono, 48 kHz, 24-bit PCM WAV for video editing. No music, effects, reverb,
compression, or lossy encoding is applied.

## Dependencies and licensing

- `kokoro==0.9.4`, including the `hexgrad/Kokoro-82M` model: Apache License 2.0.
- `misaki==0.9.4`: installed through Kokoro's official English dependency set.
- `soundfile==0.14.0`: lossless WAV writing.
- `espeak-ng==1.52.0`: local phonemization support.
- FFmpeg 9.0.1: 48 kHz conversion and media verification.

Review the upstream license and model documentation before redistributing model
weights. Generated audio and model weights are not stored in Git by this setup.

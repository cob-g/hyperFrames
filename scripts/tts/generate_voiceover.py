#!/usr/bin/env python3
"""Generate clean EduSphere narration with the official Kokoro-82M model."""

from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline


DEFAULT_VOICE = "af_bella"
DEFAULT_LANGUAGE = "a"
KOKORO_SAMPLE_RATE = 24_000
MODEL_REPOSITORY = "hexgrad/Kokoro-82M"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate a lossless mono WAV voice-over with Kokoro-82M."
    )
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--text", help="Narration text to synthesize.")
    source.add_argument(
        "--text-file",
        type=Path,
        help="UTF-8 text file containing narration to synthesize.",
    )
    parser.add_argument("--voice", default=DEFAULT_VOICE, help="Kokoro voice ID.")
    parser.add_argument(
        "--language",
        default=DEFAULT_LANGUAGE,
        help="Kokoro language code (default: a, American English).",
    )
    parser.add_argument(
        "--output",
        required=True,
        type=Path,
        help="Path for the original 24 kHz lossless WAV.",
    )
    parser.add_argument(
        "--output-48k",
        type=Path,
        help="Optional path for a mono 48 kHz PCM editing master.",
    )
    parser.add_argument(
        "--speed",
        type=float,
        default=1.0,
        help="Kokoro speaking speed (default: 1.0).",
    )
    parser.add_argument(
        "--pronunciation-map",
        type=Path,
        help=(
            "Optional UTF-8 JSON object mapping written terms to tested spoken "
            "forms, for example {\"EduSphere\": \"Edu Sphere\"}."
        ),
    )
    return parser.parse_args()


def read_text(args: argparse.Namespace) -> str:
    text = args.text if args.text is not None else args.text_file.read_text("utf-8")
    text = text.strip()
    if not text:
        raise ValueError("Narration text must not be empty.")
    return text


def apply_pronunciation_map(text: str, path: Path | None) -> str:
    if path is None:
        return text
    mapping = json.loads(path.read_text("utf-8"))
    if not isinstance(mapping, dict) or not all(
        isinstance(source, str) and isinstance(target, str)
        for source, target in mapping.items()
    ):
        raise ValueError("Pronunciation map must be a JSON object of string pairs.")
    for source in sorted(mapping, key=len, reverse=True):
        text = text.replace(source, mapping[source])
    return text


def synthesize(text: str, voice: str, language: str, speed: float) -> np.ndarray:
    if speed <= 0:
        raise ValueError("Speed must be greater than zero.")
    pipeline = KPipeline(lang_code=language, repo_id=MODEL_REPOSITORY)
    chunks: list[np.ndarray] = []
    for result in pipeline(text, voice=voice, speed=speed):
        if result.audio is not None:
            chunks.append(result.audio.detach().cpu().numpy().astype(np.float32))
    if not chunks:
        raise RuntimeError("Kokoro produced no audio.")
    audio = np.concatenate(chunks)
    peak = float(np.max(np.abs(audio)))
    if not np.isfinite(peak) or peak == 0:
        raise RuntimeError("Kokoro produced silent or invalid audio.")
    if peak > 1.0:
        audio *= 0.99 / peak
        print(f"Applied safety gain to prevent clipping (source peak: {peak:.4f}).")
    return audio


def write_original(path: Path, audio: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, audio, KOKORO_SAMPLE_RATE, format="WAV", subtype="PCM_24")


def write_48k(source: Path, destination: Path) -> None:
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg is None:
        raise RuntimeError("FFmpeg is required when --output-48k is provided.")
    destination.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            ffmpeg,
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(source),
            "-ar",
            "48000",
            "-ac",
            "1",
            "-c:a",
            "pcm_s24le",
            str(destination),
        ],
        check=True,
    )


def main() -> int:
    args = parse_args()
    try:
        text = apply_pronunciation_map(read_text(args), args.pronunciation_map)
        audio = synthesize(text, args.voice, args.language, args.speed)
        write_original(args.output, audio)
        if args.output_48k is not None:
            write_48k(args.output, args.output_48k)
        duration = len(audio) / KOKORO_SAMPLE_RATE
        print(f"Created {args.output} ({duration:.2f}s, 24 kHz mono PCM WAV)")
        if args.output_48k is not None:
            print(f"Created {args.output_48k} (48 kHz mono PCM WAV)")
        return 0
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())

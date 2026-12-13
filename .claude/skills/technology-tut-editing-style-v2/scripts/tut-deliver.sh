#!/usr/bin/env bash
# Render and deliver a technology-tut-editing-style-v2 project (run from anywhere).
#
#   bash tut-deliver.sh <project> <slug> [Mbps=10]
#
# 1. renders a near-lossless master (CRF 10): renders/<slug>-master-crf10.mp4
# 2. encodes the delivery file at a constant bitrate (default 10 Mbps, the 8-12 Mbps spec) with the mix
#    WAV as AAC 256 kbps: renders/<slug>-final.mp4. Static UI only needs ~2 Mbps even at CRF 10, so x264
#    ABR / 2-pass undershoot the spec; nal-hrd=cbr pads to the target (the padding adds no detail).
# 3. prints the format, loudness, true peak and black-frame count.
set -euo pipefail
P="$(cd "$1" && pwd)"; SLUG="$2"; MB="${3:-10}"
cd "$P"
export HYPERFRAMES_NO_TELEMETRY=1
npx hyperframes render --quality high --crf 10 --output "renders/$SLUG-master-crf10.mp4" 2>&1 | tr '\r' '\n' | tail -2
ffmpeg -v error -y -i "renders/$SLUG-master-crf10.mp4" -i assets/audio/mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p \
  -b:v "${MB}M" -minrate "${MB}M" -maxrate "${MB}M" -bufsize "${MB}M" -x264-params "nal-hrd=cbr:keyint=60:min-keyint=30" \
  -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "renders/$SLUG-final.mp4"
F="renders/$SLUG-final.mp4"
ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,width,height,r_frame_rate,bit_rate -of compact "$F"
ffmpeg -hide_banner -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A15 Summary | grep -E " I:|Peak:|LRA:"
echo "black frames: $(ffmpeg -hide_banner -i "$F" -vf blackdetect=d=0.05:pix_th=0.1 -an -f null - 2>&1 | grep -c black_start || true)"

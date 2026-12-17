#!/bin/zsh
# Render one HyperFrames scene with real motion blur:
#   120 fps capture -> blend 3 of every 4 subframes (270 degree shutter) -> 30 fps ProRes 422 HQ.
# Usage: work/scripts/render-scene.sh s01 [draft]
set -e
S=$1; Q=${2:-high}
ROOT=/Users/cob/HyperFrames/proptix
cd $ROOT/hf/$S
npx --prefix /Users/cob/HyperFrames --no-install hyperframes render --fps 120 --quality $Q --crf 10 \
  ${HF_WORKERS:+--workers=$HF_WORKERS} --output $ROOT/work/renders/$S-120.mp4 --quiet 2>&1 | grep -i -E "error|fail|warn" || true
ffmpeg -v error -y -i $ROOT/work/renders/$S-120.mp4 \
  -vf "tmix=frames=3:weights='1 1 1',select='eq(mod(n\,4)\,2)',setpts=N/30/TB,format=yuv422p10le" \
  -r 30 -c:v prores_ks -profile:v 3 -vendor apl0 $ROOT/work/renders/$S-final.mov
ffprobe -v error -show_entries stream=r_frame_rate,nb_frames:format=duration -of compact $ROOT/work/renders/$S-final.mov

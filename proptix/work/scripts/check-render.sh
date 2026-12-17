#!/bin/zsh
# Automated checks on a rendered file: format, black frames, frozen stretches (>5 s), loudness and
# true peak, plus 1 fps review sheets. Usage: work/scripts/check-render.sh <video> <sheet-prefix>
V=$1; P=$2
echo "== format"; ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,profile,width,height,r_frame_rate,sample_rate,channels,bit_rate -of compact "$V"
echo "== black frames (>=2 frames, pixel < 0.06)"; ffmpeg -nostats -i "$V" -vf "blackdetect=d=0.06:pix_th=0.06" -an -f null - 2>&1 | grep -o 'black_start.*' || echo "none"
echo "== frozen stretches over 5 s"; ffmpeg -nostats -i "$V" -vf "freezedetect=n=0.0015:d=5" -an -f null - 2>&1 | grep -o 'freeze_start.*\|freeze_duration.*' || echo "none"
echo "== loudness"; ffmpeg -nostats -i "$V" -vn -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E 'I:|LRA:|Peak:'
mkdir -p "$(dirname $P)"; rm -f ${P}-*.jpg
ffmpeg -v error -i "$V" -vf "fps=1,scale=384:-2,tile=6x5:padding=4:color=white" ${P}-%02d.jpg && ls ${P}-*.jpg

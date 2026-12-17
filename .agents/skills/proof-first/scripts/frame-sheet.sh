#!/bin/bash
# frame-sheet.sh <video> <out.png> <cols> <width> t1 t2 ...
# Grabs one frame at each time (seconds) and tiles them into one sheet, to look at beat entries, exits and joins of a
# render or a preview clip. Example: frame-sheet.sh renders/x.mp4 work/qa/outro.png 4 480 446.8 448.3 456.9 469.5
set -euo pipefail
[ $# -ge 5 ] || { sed -n 2,4p "$0"; exit 1; }
v=$1; out=$2; cols=$3; w=$4; shift 4
tmp=$(mktemp -d "${TMPDIR:-/tmp}/frame-sheet.XXXX")
i=0
for t in "$@"; do
  ffmpeg -v error -ss "$t" -i "$v" -frames:v 1 -vf "scale=${w}:-2" "$tmp/f$(printf %03d $i).png"
  i=$((i + 1))
done
rows=$(( (i + cols - 1) / cols ))
ffmpeg -v error -y -framerate 1 -i "$tmp/f%03d.png" -vf "tile=${cols}x${rows}:padding=4:color=white" -frames:v 1 "$out"
rm -rf "$tmp"
echo "$out ($i frames)"

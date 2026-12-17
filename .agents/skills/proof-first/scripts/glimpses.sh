#!/bin/bash
# glimpses.sh <project> <out.mp4> <a>:<b>:<beat,idx> [<a>:<b>:<beat,idx> ...]
# Preview clips for the owner before the full render (owner rule, Ryan batch 1: "don't render the whole yet, just give
# me the glimpses of these changes and ask me if we're good to render"). Each window [a, b] (seconds of the edit) keeps
# the named beats (indices into proof-plan.json's beats), is built and rendered at the delivery quality
# (--quality high, 10 Mbps), and the windows are joined into one clip. Send it, then ask before rendering in full.
# Example (02 v4): glimpses.sh $P $P/renders/x-v4-glimpses.mp4 140.3:150.8:9 368.4:382.4:20,21 442.8:469.81:25,26
# The windows are built in a temp folder; the project itself is not touched.
set -euo pipefail
[ $# -ge 3 ] || { sed -n 2,8p "$0"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"
KIT="$(cd "$HERE/../../../.." && pwd)"
P="$(cd "$1" && pwd)"
OUT="$2"; case "$OUT" in /*) ;; *) OUT="$PWD/$OUT" ;; esac
shift 2
TMP="$(mktemp -d "${TMPDIR:-/tmp}/proof-glimpses.XXXX")"
LIST="$TMP/list.txt"; : > "$LIST"
n=0
for w in "$@"; do
  IFS=: read -r a b idx <<< "$w"
  n=$((n + 1)); G="$TMP/g$n"
  python3 -I "$HERE/preview-window.py" "$P" "$G" "$a" "$b" "$idx"
  if ! (cd "$KIT" && node "$HERE/build-proof.mjs" "$G") > "$TMP/g$n.build.log" 2>&1; then
    tail -20 "$TMP/g$n.build.log"; echo "window $n: build failed (logs in $TMP)"; exit 1
  fi
  grep -A8 '^warnings' "$TMP/g$n.build.log" || true
  # an anchor the window cannot find makes the clip differ from the real edit: stop rather than send a wrong preview
  if grep -qE 'not spoken|outside the beat' "$TMP/g$n.build.log"; then
    echo "window $n ($a-$b): an anchor is missing from the window, so this clip would not match the edit. Widen it."; exit 1
  fi
  if ! (cd "$G" && npx hyperframes render . -o renders/r.mp4 --quality high --video-bitrate 10M) > "$TMP/g$n.render.log" 2>&1; then
    tail -20 "$TMP/g$n.render.log"; echo "window $n: render failed (logs in $TMP)"; exit 1
  fi
  ffmpeg -v error -y -i "$G/renders/r.mp4" -i "$G/assets/audio/mix.wav" -map 0:v -map 1:a -c:v copy \
    -c:a aac_at -b:a 192k -ar 48000 -shortest "$G/renders/glimpse.mp4"
  echo "file '$G/renders/glimpse.mp4'" >> "$LIST"
  echo "window $n ($a-$b s) rendered"
done
ffmpeg -v error -y -f concat -safe 0 -i "$LIST" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p \
  -c:a aac_at -b:a 192k -ar 48000 -movflags +faststart "$OUT"
rm -rf "$TMP"
echo "$OUT ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") s)"

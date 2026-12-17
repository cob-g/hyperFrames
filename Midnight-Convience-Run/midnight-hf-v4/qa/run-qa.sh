#!/usr/bin/env bash
# Technical QA of the V4 deliverables. Run from the project folder: bash qa/run-qa.sh
set -uo pipefail
cd "$(dirname "$0")/.."
V2=renders/MIDNIGHT_CONVENIENCE_RUN_V4.mp4
CL=renders/MIDNIGHT_CONVENIENCE_RUN_CLEAN_V4.mp4
TMP=$(mktemp -d)
for R in $V2 $CL; do
  echo "=================== $R"
  ffprobe -v error -show_entries stream=codec_name,profile,width,height,display_aspect_ratio,r_frame_rate,nb_frames,pix_fmt,color_primaries,sample_rate,channels,bit_rate,start_time,duration -show_entries format=duration,bit_rate,size -of default=nw=1 "$R" | paste -sd' ' -
  echo "-- black / frozen intervals (the photo hold 12.833-13.417 keeps moving: push-in + flash):"
  ffmpeg -nostdin -hide_banner -nostats -i "$R" -vf "blackdetect=d=0.04:pix_th=0.10,freezedetect=n=0.002:d=0.25" -an -f null - 2>&1 | grep -E "black_|freeze_" | sed 's/.*\] /   /' || echo "   none"
  echo "-- decode errors:"; ffmpeg -nostdin -v error -i "$R" -f null - 2>&1 | head -3; echo "   (end)"
  echo "-- loudness (encoded AAC):"
  ffmpeg -nostdin -hide_banner -nostats -i "$R" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|LRA:|Peak:" | sed 's/^/  /'
done
echo "=================== trim alignment ($CL)"
bash qa/trim-check.sh $CL
echo "=================== flash peaks on the cut frames (luma YAVG, $CL)"
for n in 54 55 56 57 58 59 306 307 308 309 310 311; do
  printf "   frame %-3s %s\n" $n "$(ffmpeg -nostdin -v info -nostats -i $CL -vf "select=eq(n\,$n),signalstats,metadata=print:key=lavfi.signalstats.YAVG" -frames:v 1 -f null - 2>&1 | grep -oE 'YAVG=[0-9.]+')"
done
echo "=================== audio sync ($V2 vs assets/audio/master.wav)"
ffmpeg -nostdin -v error -y -i $V2 -vn -ac 1 -ar 48000 -c:a pcm_f32le $TMP/r.wav
ffmpeg -nostdin -v error -y -i assets/audio/master.wav -ac 1 -c:a pcm_f32le $TMP/m.wav
node qa/xcorr.mjs $TMP/r.wav $TMP/m.wav | head -1
echo "=================== text/interactive layers present in V4 only (PSNR V4 vs CLEAN; inf/high = identical)"
for spec in "0.5 0:240:1080:90 opening-caption" "6.0 0:240:1080:90 opening-caption" "8.6 520:900:420:450 fit-check" "11.5 0:240:1080:90 none-expected" "13.0 380:850:560:420 hearts" "14.2 0:240:1080:90 rate-the-fit-prompt"; do
  set -- $spec; IFS=: read -r x y w h <<< "$2"
  v=$(ffmpeg -nostdin -hide_banner -nostats -ss $1 -i $V2 -ss $1 -i $CL -filter_complex "[0:v]crop=$w:$h:$x:$y[a];[1:v]crop=$w:$h:$x:$y[b];[a][b]psnr" -frames:v 1 -f null - 2>&1 | grep -o "average:[0-9.inf]*")
  echo "   t=$1 $3  $v"
done
rm -rf $TMP

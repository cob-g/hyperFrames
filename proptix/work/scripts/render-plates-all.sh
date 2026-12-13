#!/bin/zsh
# Render every EffectCraft plate for S03-S13 (ProRes 422 HQ, 30 fps, motion blur), then the HyperFrames media
# copies (H.264 crf 10, GOP 30). Two lanes; the second starts 20 s later (simultaneous launches can fail).
# Skips a plate whose hf/media copy already exists. Usage: work/scripts/render-plates-all.sh
EC=/Users/cob/.local/share/effectcraft/effectcraft-cli-0.24.1-macos-universal/effectcraft-cli
R=/Users/cob/HyperFrames/proptix
P=$R/work/ec/proptix-3d.ecproj
O=$R/work/plates
one() {  # comp name start end
  local comp=$1 name=$2 s=$3 e=$4
  [ -s $R/hf/media/$name.mp4 ] && { echo "skip $name"; return; }
  for attempt in 1 2 3; do
    $EC render --comp $comp --out $O/$name.mov --format prores --prores hq --start $s --end $e --quality best --audio off --project $P < /dev/null > $O/$name.log 2>&1 && break
    echo "$(date +%H:%M:%S) retry $name ($attempt)"; sleep 15
  done
  ffmpeg -nostdin -v error -y -i $O/$name.mov -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p -g 30 -an $R/hf/media/$name.mp4
  echo "$(date +%H:%M:%S) $name $(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 $R/hf/media/$name.mp4 < /dev/null)"
}
laneA() {
  one DeskMaster desk-D8 91.20 93.90; one DeskMaster desk-D9a 93.90 102.2333; one DeskMaster desk-D9c 110.6333 122.8667
  one DeskMaster desk-D12 138.5333 144.90; one DeskMaster desk-D14 195.2333 196.8667
  one DeskMaster desk-D15 216.8333 221.4333; one DeskMaster desk-D17 266.8333 273.6667; one DeskMaster desk-D20 315.8667 318.50
  one DeskMaster desk-D20b 324.2667 325.9667; one DeskMaster desk-D22 380.4667 382.9667; one DeskMaster desk-D24 428.80 433.90
  one DeskMaster desk-D26 476.80 485.40
}
laneB() {
  sleep 20
  one DeskMaster desk-D9b 102.2333 110.6333; one DeskMaster desk-D10 122.8667 126.00; one DeskMaster desk-D11 126.00 131.40
  one Macro4 macro4 0 7.1333; one DeskMaster desk-D13 154.50 157.7333
  one Macro8 macro8 0 13.1333; one DeskMaster desk-D16 241.00 243.4333; one DeskMaster desk-D19 312.1333 315.8667
  one DeskMaster desk-D21 355.50 360.30; one DeskMaster desk-D23 394.5333 401.3333; one DeskMaster desk-D25 433.90 438.2667
}
laneA & laneB & wait
echo "all plates done $(date +%H:%M:%S)"

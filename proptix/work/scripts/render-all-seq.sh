#!/bin/zsh
# One lane, nothing heavy runs at the same time (two parallel EffectCraft renders ran the machine out of memory).
# For each scene: render the EffectCraft plates it still needs, then the HyperFrames scene (render-scene.sh).
# Plates whose hf/media copy exists are skipped. Usage: work/scripts/render-all-seq.sh [first-scene]
EC=/Users/cob/.local/share/effectcraft/effectcraft-cli-0.24.1-macos-universal/effectcraft-cli
R=/Users/cob/HyperFrames/proptix
P=$R/work/ec/proptix-3d.ecproj
O=$R/work/plates
LOG=$R/work/renders/plates-all.log
SLOG=$R/work/renders/scenes-queue.log
plate() {  # comp name start end
  local comp=$1 name=$2 s=$3 e=$4
  [ -s $R/hf/media/$name.mp4 ] && return
  for attempt in 1 2 3; do
    $EC render --comp $comp --out $O/$name.mov --format prores --prores hq --start $s --end $e --quality best --audio off --project $P < /dev/null > $O/$name.log 2>&1 && break
    echo "$(date +%H:%M:%S) retry $name ($attempt)" >> $LOG; sleep 15
  done
  ffmpeg -nostdin -v error -y -i $O/$name.mov -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p -g 30 -an $R/hf/media/$name.mp4
  echo "$(date +%H:%M:%S) $name $(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 $R/hf/media/$name.mp4 < /dev/null)" >> $LOG
}
scene() {
  echo "$(date +%H:%M:%S) render $1" >> $SLOG
  HF_WORKERS=3 $R/work/scripts/render-scene.sh $1 < /dev/null >> $SLOG 2>&1 || echo "$(date +%H:%M:%S) FAILED $1" >> $SLOG
}
typeset -A PL
PL=(s03 "DeskMaster:desk-D8:91.20:93.90 DeskMaster:desk-D9a:93.90:102.2333 DeskMaster:desk-D9b:102.2333:110.6333 DeskMaster:desk-D9c:110.6333:122.8667 DeskMaster:desk-D10:122.8667:126.00 DeskMaster:desk-D11:126.00:131.40"
    s05 "DeskMaster:desk-D14:195.2333:196.8667"
    s04 "Macro4:macro4:0:7.1333 DeskMaster:desk-D12:138.5333:144.90 DeskMaster:desk-D13:154.50:157.7333"
    s06 "DeskMaster:desk-D15:216.8333:221.4333"
    s07 "DeskMaster:desk-D16:241.00:243.4333 DeskMaster:desk-D17:266.8333:273.6667"
    s08 "Macro8:macro8:0:13.1333 DeskMaster:desk-D19:312.1333:315.8667"
    s09 "DeskMaster:desk-D20:315.8667:318.50 DeskMaster:desk-D20b:324.2667:325.9667"
    s10 "DeskMaster:desk-D21:355.50:360.30 DeskMaster:desk-D22:380.4667:382.9667"
    s11 "DeskMaster:desk-D23:394.5333:401.3333 DeskMaster:desk-D24:428.80:433.90"
    s12 "DeskMaster:desk-D25:433.90:438.2667 DeskMaster:desk-D26:476.80:485.40"
    s13 "")
ORDER=(s03 s05 s04 s06 s07 s08 s09 s10 s11 s12 s13)
started=${1:-s03}; go=0
for s in $ORDER; do
  [ $s = $started ] && go=1; [ $go = 1 ] || continue
  for spec in ${=PL[$s]}; do plate ${(s/:/)spec}; done
  scene $s
done
echo "$(date +%H:%M:%S) all scenes rendered" >> $SLOG

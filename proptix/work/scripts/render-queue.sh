#!/bin/zsh
# Render each HyperFrames scene (120 fps -> 270-degree shutter -> 30 fps ProRes) as soon as the
# EffectCraft plates it uses are finished (a plate is finished when render-plates-all.sh logs it).
R=/Users/cob/HyperFrames/proptix
LOG=$R/work/renders/plates-all.log
typeset -A NEED
NEED=(s03 "desk-D8 desk-D9a desk-D9b desk-D9c desk-D10 desk-D11" s05 "desk-D14" s04 "macro4 desk-D12 desk-D13" s06 "desk-D15"
      s07 "desk-D16 desk-D17" s08 "macro8 desk-D19" s09 "desk-D20 desk-D20b" s10 "desk-D21 desk-D22" s11 "desk-D23 desk-D24"
      s12 "desk-D25 desk-D26" s13 "desk-D26")
for s in s03 s05 s04 s06 s07 s08 s09 s10 s11 s12 s13; do
  for p in ${=NEED[$s]}; do
    until grep -q " $p [0-9]" $LOG 2>/dev/null; do sleep 20; done
  done
  echo "$(date +%H:%M:%S) render $s"
  $R/work/scripts/render-scene.sh $s < /dev/null 2>&1 | tail -1
done
echo "$(date +%H:%M:%S) all scenes rendered"

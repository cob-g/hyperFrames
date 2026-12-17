#!/bin/zsh
# Render the EffectCraft plates for S03-S05 (ProRes 422 HQ, 30 fps, motion blur), then make the
# HyperFrames media copies (H.264 crf 10, GOP 30). Two render lanes run in parallel.
EC=/Users/cob/.local/share/effectcraft/effectcraft-cli-0.24.1-macos-universal/effectcraft-cli
R=/Users/cob/HyperFrames/proptix
P=$R/work/ec/proptix-3d.ecproj
O=$R/work/plates
lane() {
  while read comp name s e; do
    [ -z "$comp" ] && continue
    $EC render --comp $comp --out $O/$name.mov --format prores --prores hq --start $s --end $e --quality best --audio off --project $P > /dev/null 2>&1
    ffmpeg -v error -y -i $O/$name.mov -c:v libx264 -crf 10 -preset slow -pix_fmt yuv420p -g 30 -an $R/hf/media/$name.mp4
    echo "$(date +%H:%M:%S) $name $(ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 $R/hf/media/$name.mp4)"
  done
}
lane <<'L1' &
DeskMaster desk-D9a 93.90 102.2333
DeskMaster desk-D9c 110.6333 122.8667
DeskMaster desk-D12 138.5333 144.90
DeskMaster desk-D14 195.2333 196.8667
L1
lane <<'L2' &
DeskMaster desk-D8 91.20 93.90
DeskMaster desk-D9b 102.2333 110.6333
DeskMaster desk-D10 122.8667 126.00
DeskMaster desk-D11 126.00 131.40
Macro4 macro4 0 7.1333
DeskMaster desk-D13 154.50 157.7333
L2
wait
echo done

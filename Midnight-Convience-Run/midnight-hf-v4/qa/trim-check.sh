#!/usr/bin/env bash
# PSNR of rendered frames (at rest: no whip/punch/settle in progress) vs source frames.
# For each segment the middle line (the EDL frame) must be the best match.
R=${1:-renders/MIDNIGHT_CONVENIENCE_RUN_CLEAN_V4.mp4}
while read -r seg rf src sf; do
  for d in -1 0 1; do
    s=$((sf+d))
    v=$(ffmpeg -nostdin -hide_banner -nostats -i "$R" -i "assets/video/$src.mp4" -filter_complex "[0:v]select=eq(n\,$rf),setpts=PTS-STARTPTS[a];[1:v]select=eq(n\,$s),setpts=PTS-STARTPTS[b];[a][b]psnr" -frames:v 1 -f null - 2>&1 | grep -o "average:[0-9.]*")
    printf "%-3s render#%-3s vs %s#%-3s %s %s\n" "$seg" "$rf" "$src" "$s" "$v" "$([ $d = 0 ] && echo '<- EDL')"
  done
done <<LIST
A1 40 shot1_coffee_run 52
A2 70 shot1_coffee_run 114
B1 100 shot2_casual_pose 79
B2 125 shot2_casual_pose 114
B3 155 shot2_casual_pose 169
D  185 shot4_outfit_details 53
C1 284 shot3_look_back 91
C2 340 shot3_look_back 134
LIST

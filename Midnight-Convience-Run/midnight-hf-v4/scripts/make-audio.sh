#!/usr/bin/env bash
# V4 audio: per-segment source ambience + continuous room tone + score + SFX -> master.wav
# Run from the project folder:  bash scripts/make-audio.sh   (after node scripts/make-song.mjs assets/audio)
set -euo pipefail
cd "$(dirname "$0")/.."
A=assets/audio
V=assets/video
TOTAL=14.333333      # 344 frames at 24 fps (last frame 343 = the look-back smile)
FZ_IN=12.833333      # freeze (frames 308-321): ambience and room tone drop out
FZ_OUT=13.416667

ff() { ffmpeg -nostdin -v error -y "$@"; }
lufs() { ffmpeg -nostdin -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{print $2; exit}'; }

# segment table: name  source-file  source-in(s)  timeline-in(s)  duration(s)  gain(dB)
# (frame-exact; must match index.html and EDL.md)
SEGS="A1 shot1_coffee_run 0.5      0         2.333333 -0.3
A2 shot1_coffee_run 4.166667 2.333333  1.166667 -0.3
B1 shot2_casual_pose 2.625   3.5       1.166667 -0.6
B2 shot2_casual_pose 4.208333 4.666667 1.166667 -0.6
B3 shot2_casual_pose 6.416667 5.833333 1.166667 -0.6
D  shot4_outfit_details 1.5  7.0       3.5      2.5
C1 shot3_look_back 2.458333 10.5       2.333333 -7.0
C2 shot3_look_back 4.833333 13.416667  0.916667 -7.0"
# gains: shots 1/2 sit near -38 LUFS already; shot 3's generated audio is ~6.5 dB hotter (see V1 VERIFY.md);
# shot 4 is quieter (-40.8 LUFS), +2.5 dB

inputs=(); filters=""; labels=""; i=0
while read -r name src sin tin dur gain; do
  extra=""; [ "$src" = shot3_look_back ] && extra=",afftdn=nr=8:nf=-52"
  ff -ss "$sin" -t "$dur" -i "$V/$src.mp4" -vn -ac 2 -ar 48000 \
     -af "highpass=f=90,lowpass=f=11000${extra},volume=${gain}dB,afade=t=in:d=0.015,afade=t=out:st=$(awk -v d=$dur 'BEGIN{print d-0.02}'):d=0.02" \
     -c:a pcm_s24le "$A/amb_$name.wav"
  inputs+=(-i "$A/amb_$name.wav")
  ms=$(awk -v t=$tin 'BEGIN{printf "%d", t*1000+0.5}')
  filters+="[$i]adelay=${ms}|${ms}[d$i];"; labels+="[d$i]"; i=$((i+1))
done <<< "$SEGS"

# room tone bed (store hum from shot 1), crossfade-looped to >= TOTAL, -46 LUFS,
# +8 dB under shot 3 (its own floor gates), muted through the freeze
ff -ss 0.1 -t 1.3 -i $V/shot1_coffee_run.mp4 -vn -ac 2 -ar 48000 -af "highpass=f=90,lowpass=f=9000" -c:a pcm_s24le $A/_rt1.wav
for k in 1 2 3 4; do ff -i $A/_rt$k.wav -i $A/_rt$k.wav -filter_complex "[0][1]acrossfade=d=0.3" -c:a pcm_s24le $A/_rt$((k+1)).wav; done
ff -i $A/_rt5.wav -af "atrim=0:${TOTAL},afade=t=in:d=0.05" -c:a pcm_s24le $A/_rtT.wav
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $A/_rtT.wav)
awk -v d=$D -v t=$TOTAL 'BEGIN{ if (d+0.001 < t) { print "room tone too short: " d; exit 1 } }'
L=$(lufs $A/_rtT.wav); G=$(awk -v l=$L 'BEGIN{printf "%.2f", -46-l}')
ff -i $A/_rtT.wav -af "volume=${G}dB,volume='if(lt(t,10.35),1,if(lt(t,10.65),1+1.512*(t-10.35)/0.3,2.512))':eval=frame,volume='if(between(t,${FZ_IN}-0.03,${FZ_OUT}-0.03),0,1)':eval=frame" \
   -c:a pcm_s24le $A/amb_roomtone.wav
rm $A/_rt*.wav

ff "${inputs[@]}" -i $A/amb_roomtone.wav -filter_complex \
  "${filters}${labels}[$i]amix=inputs=$((i+1)):normalize=0,atrim=0:${TOTAL}[o]" -map "[o]" -c:a pcm_s24le $A/stem_ambience.wav

# mix: song + SFX + ambience (+8 dB, ~17 dB under the song); 25 ms de-click at the cut; two-pass loudnorm
ff -i $A/song_full.wav -i $A/sfx.wav -i $A/stem_ambience.wav -filter_complex \
  "[0]volume=0dB[m];[1]volume=0dB[s];[2]volume=8dB[a];[m][s][a]amix=inputs=3:normalize=0,atrim=0:${TOTAL},afade=t=out:st=$(awk -v t=$TOTAL 'BEGIN{print t-0.025}'):d=0.025[o]" \
  -map "[o]" -c:a pcm_s24le $A/mix_premaster.wav
echo "song $(lufs $A/song_full.wav) | sfx $(lufs $A/sfx.wav) | ambience $(lufs $A/stem_ambience.wav) | premaster $(lufs $A/mix_premaster.wav) LUFS"

M=$(ffmpeg -nostdin -hide_banner -nostats -i $A/mix_premaster.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | grep "\"$1\"" | sed -E 's/.*: "([^"]+)".*/\1/'; }
ff -i $A/mix_premaster.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
   -c:a pcm_s24le $A/master.wav
ffmpeg -nostdin -hide_banner -nostats -i $A/master.wav -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary/,$p' | grep -E "I:|LRA:|Peak:"

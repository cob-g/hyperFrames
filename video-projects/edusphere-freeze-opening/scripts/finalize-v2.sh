#!/bin/zsh
set -e
ffmpeg -v error -y -i renders/edusphere-ai-adaptive-tutor-master-4k.mp4 -vf scale=1920:1080 -c:v libx264 -crf 21 -preset fast -c:a copy -movflags +faststart renders/edusphere-ai-adaptive-tutor-preview-1080p.mp4
ffprobe -v error -show_streams -show_format -of json renders/edusphere-ai-adaptive-tutor-master-4k.mp4 > assets/master-v2-probe.json
ffmpeg -v warning -i renders/edusphere-ai-adaptive-tutor-master-4k.mp4 -f null - > renders/master-v2-decode.log 2>&1
ffmpeg -hide_banner -i renders/edusphere-ai-adaptive-tutor-master-4k.mp4 -vf 'scale=192:108,blackdetect=d=0.08:pix_th=0.015:pic_th=0.999' -an -f null - > renders/master-v2-black.log 2>&1
ffmpeg -hide_banner -i renders/edusphere-ai-adaptive-tutor-master-4k.mp4 -vn -af ebur128=peak=true -f null - > renders/master-v2-audio.log 2>&1
node scripts/verify-v2.cjs renders/edusphere-ai-adaptive-tutor-master-4k.mp4 v2-final

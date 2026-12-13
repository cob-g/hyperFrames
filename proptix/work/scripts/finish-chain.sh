#!/bin/zsh
# After render-all-seq.sh: re-render every scene named in work/renders/redo-scenes.txt (read fresh each round, so
# scenes added while this runs are included), then assemble and export in FilmCraft. One job at a time.
R=/Users/cob/HyperFrames/proptix
SLOG=$R/work/renders/scenes-queue.log
REDO=$R/work/renders/redo-scenes.txt
DONE=$R/work/renders/redo-done.txt
FLOG=$R/work/renders/fc-build.log
: > $DONE
until grep -q "all scenes rendered" $SLOG; do sleep 20; done
while true; do
  next=$(grep -v -x -F -f $DONE $REDO 2>/dev/null | head -1)
  [ -z "$next" ] && break
  echo "$(date +%H:%M:%S) re-render $next" >> $SLOG
  HF_WORKERS=3 $R/work/scripts/render-scene.sh $next < /dev/null >> $SLOG 2>&1 || echo "$(date +%H:%M:%S) FAILED $next" >> $SLOG
  echo $next >> $DONE
done
echo "$(date +%H:%M:%S) re-renders done" >> $SLOG
echo "$(date +%H:%M:%S) filmcraft build start" >> $FLOG
cd $R && python3 work/scripts/build-fc.py proptix-lesson01-v1 485.4 s00:0 s01:10.6 s02:47.2667 s03:91.2 s04:131.4 s05:166.6 \
  s06:205.0667 s07:241.0 s08:278.7333 s09:315.8667 s10:355.5 s11:394.5333 s12:433.9 s13:479.3667 \
  --srt out/proptix-operator-lesson01-v1.srt --export out/proptix-operator-lesson01-v1.mp4 \
  --master out/proptix-operator-lesson01-v1-master.mov < /dev/null >> $FLOG 2>&1 && echo "$(date +%H:%M:%S) filmcraft build done" >> $FLOG || echo "$(date +%H:%M:%S) filmcraft build FAILED" >> $FLOG

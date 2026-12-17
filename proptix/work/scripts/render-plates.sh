#!/bin/zsh
# Render the EffectCraft plates used by the style proof (S00-S02). ProRes 422 HQ, 30 fps, motion blur on.
EC=/Users/cob/.local/share/effectcraft/effectcraft-cli-0.24.1-macos-universal/effectcraft-cli
P=/Users/cob/HyperFrames/proptix/work/ec/proptix-3d.ecproj
O=/Users/cob/HyperFrames/proptix/work/plates
set -e
$EC render --comp Flyover --out $O/flyover-raw.mov --format prores --prores hq --start 0 --end 8.6 --quality best --audio off --project $P
$EC render --comp MacroB --out $O/macroB.mov --format prores --prores hq --start 0 --end 5.8 --quality best --audio off --project $P
python3 - <<'PY' > /tmp/shots.txt
import json; d=json.load(open('/Users/cob/HyperFrames/proptix/work/ec/desk-shots.json'))
for s in d['shots']: print(s['name'].split()[0], s['start'], s['end'])
PY
while read n s e; do
  $EC render --comp DeskMaster --out $O/desk-$n.mov --format prores --prores hq --start $s --end $e --quality best --audio off --project $P
done < /tmp/shots.txt
ls -la $O

#!/bin/bash
# usage: grab.sh mark            — run BEFORE clicking Download in Flow
#        grab.sh <asset_id>      — waits for a *_2K.jpg in ~/Downloads newer than the mark, moves it to flow_raw/<asset_id>.jpg
# Only files created after the mark are ever touched, so the user's older downloads are safe.
H="$(cd "$(dirname "$0")" && pwd)"; D="$H/flow_raw"; M="$H/.grab_mark"
if [ "$1" = mark ]; then touch "$M"; echo marked; exit 0; fi
[ -f "$M" ] || { echo "run grab.sh mark first"; exit 1; }
for i in $(seq 1 90); do
  f=$(find ~/Downloads -maxdepth 1 -name '*_2K.jpg' -newer "$M" 2>/dev/null | head -1)
  if [ -n "$f" ]; then sleep 1; mv "$f" "$D/$1.jpg"; rm -f "$M"; echo "$1 <- $(basename "$f")"; exit 0; fi
  sleep 1
done
echo "no new download found"; exit 1

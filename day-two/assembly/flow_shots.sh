#!/bin/sh
# "Whole flow" zoom-out after each books scene (2B to 13B; 14C already ends on the whole page). Music only: silent audio here,
# the series music goes on in mix_story.py. Output: <clips dir>/sceneNNb-flow.mp4 (1920x1080, 24 fps, 7 s).
set -e
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; OUT=${FLOWOUT:-$P/assembly/out/flow}; mkdir -p "$OUT"
cp "$P/page/timeline.json" "$OUT/timeline.keep.json"
for S in ${SCENES:-s02b s03b s04b s05b s06b s07b s08b s09b s10b s11b s12b s13b}; do
  cp "$P/voice/timeline_$S.json" "$P/page/timeline.json"
  (cd "$LIB" && node core/render/video.mjs "$P/page" --fps 24 --workers 3 --q "scene=$S&flow=1" --out "$OUT/$S-flow-picture.mp4") >/dev/null
  N=$(echo "$S" | sed 's/^s/scene/')
  ffmpeg -v error -y -i "$OUT/$S-flow-picture.mp4" -f lavfi -i anullsrc=r=48000:cl=mono -map 0:v -map 1:a -c:v copy -c:a aac -ar 48000 -ac 1 -shortest "$OUT/$N-flow.mp4"
  echo "done $N-flow"
done
cp "$OUT/timeline.keep.json" "$P/page/timeline.json"

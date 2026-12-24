#!/bin/sh
# "Whole flow" zoom-outs after scenes 5, 11 and 12 (Andreas, 2026-12-19): 7 s each, silent here (mix_story.py adds the music).
# The one after scene 5 shows every books card of scenes 2 to 5 (page/film_p05flow.js, made by tools/flow_part1.js).
# Output: $OUT/scene05b-flow.mp4, scene11b-flow.mp4, scene12b-flow.mp4 (1920x1080, 24 fps).
set -e
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; OUT=${FLOWOUT:-$P/assembly/out/flow}; mkdir -p "$OUT"
node "$P/tools/flow_part1.js"
for X in p05flow:p05b p11b:p11b p12b:p12b; do
  S=${X%%:*}; T=${X##*:}; N=scene${T#p}
  cp "$P/voice/timeline_$T.json" "$P/page/timeline.json"
  (cd "$LIB" && node core/render/video.mjs "$P/page" --fps 24 --workers 3 --q "scene=$S&flow=1" --out "$OUT/$T-flow-picture.mp4") >/dev/null
  ffmpeg -v error -y -i "$OUT/$T-flow-picture.mp4" -f lavfi -i anullsrc=r=48000:cl=mono -map 0:v -map 1:a -c:v copy -c:a aac -ar 48000 -ac 1 -shortest "$OUT/$N-flow.mp4"
  echo "done $N-flow"
done

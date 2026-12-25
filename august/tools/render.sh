#!/bin/sh
# Render already-voiced August scenes (no new voice): sh tools/render.sh a01 a02a ... -> out/<scene>.mp4
# Needs voice/<scene>.wav and voice/timeline_<scene>.json from build_scene.py, and ffmpeg 7+ first on PATH for mux.sh.
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}
for S in "$@"; do
  cp "$P/voice/timeline_$S.json" "$P/toon/timeline.json"; cp "$P/voice/timeline_$S.json" "$P/page/timeline.json"
  END=$(python3 -c "import json;print(json.load(open('$P/voice/timeline_$S.json'))['end'])")
  if [ -f "$P/page/film_$S.js" ]; then DIR=$P/page; else DIR=$P/toon; fi
  (cd "$LIB" && node core/render/video.mjs "$DIR" --fps 24 --workers 3 --q "scene=$S&from=0&to=$END" --out "$P/out/$S-picture.mp4") || exit 1
  (cd "$LIB" && sh core/render/mux.sh "$P/out/$S-picture.mp4" "$P/voice/$S.wav" "$P/out/$S.mp4" 24) || exit 1
  echo "done $S"
done

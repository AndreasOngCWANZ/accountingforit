#!/bin/sh
# Render already-voiced November scenes (no new voice): sh tools/render.sh o01 o02a ... -> out/<scene>.mp4
# Needs voice/<scene>.wav and voice/timeline_<scene>.json from build_scene.py, and ffmpeg 7+ first on PATH for mux.sh.
# Each scene renders from its own copy of the page (out/build_<scene>), so several can run at once. WORKERS sets browser workers per scene.
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}
for S in "$@"; do
  if [ -f "$P/page/film_$S.js" ]; then SRC=$P/page; else SRC=$P/toon; fi
  DIR=$P/out/build_$S; rm -rf "$DIR"; mkdir -p "$DIR"; cp -r "$SRC/." "$DIR/"; cp "$P/voice/timeline_$S.json" "$DIR/timeline.json"
  END=$(python3 -c "import json;print(json.load(open('$P/voice/timeline_$S.json'))['end'])")
  (cd "$LIB" && node core/render/video.mjs "$DIR" --fps 24 --workers ${WORKERS:-3} --q "scene=$S&from=0&to=$END" --out "$P/out/$S-picture.mp4") || exit 1
  (cd "$LIB" && sh core/render/mux.sh "$P/out/$S-picture.mp4" "$P/voice/$S.wav" "$P/out/$S.mp4" 24) || exit 1
  echo "done $S"
done

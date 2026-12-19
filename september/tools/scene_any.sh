#!/bin/sh
# Build Day 2 scenes on any machine (Linux, macOS or Git Bash): sh tools/scene_any.sh s01 s02a s02b ...
# Voice (build_scene.py, af_heart by default) -> timeline -> picture (toon or page) -> mux to out/<scene>.mp4.
# Needs the library at $LIB (default ~/lemo-opuscar) after setup.sh deps voice, and ffmpeg 7 or later for mux.sh.
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}
PY=$LIB/.venv/bin/python; [ -x "$PY" ] || PY=$LIB/.venv/Scripts/python.exe
for S in "$@"; do
  "$PY" "$P/tools/build_scene.py" "$S" 0.88 || exit 1
  cp "$P/toon/timeline.json" "$P/voice/timeline_$S.json"
  END=$("$PY" -c "import json;print(json.load(open('$P/toon/timeline.json'))['end'])")
  if [ -f "$P/page/film_$S.js" ]; then DIR=$P/page; else DIR=$P/toon; fi
  (cd "$LIB" && node core/render/video.mjs "$DIR" --fps 24 --workers 3 --q "scene=$S&from=0&to=$END" --out "$P/out/$S-picture.mp4") || exit 1
  (cd "$LIB" && sh core/render/mux.sh "$P/out/$S-picture.mp4" "$P/voice/$S.wav" "$P/out/$S.mp4" 24) || exit 1
  echo "done $S"
done

#!/bin/sh
# Closing v2 (Art Deco end card): picture, events, mix (original closing narration + synthesised deco sound), master.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/events.mjs "$HERE" --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --fps 24 --workers 5 --out "$HERE/out/video.mp4"
LIB="$LIB" "$LIB/.venv/bin/python" "$HERE/mix.py"
sh "$HERE/master.sh"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/closing-silent.mp4"

#!/bin/sh
# Closing (Mid-century Cartoon): voice (Kokoro af_heart 0.88), picture, clicks, master to the story loudness.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/out"
cd "$LIB"
.venv/bin/python core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
.venv/bin/python "$HERE/build_voice.py"
node core/render/events.mjs "$HERE" --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --fps 24 --workers 5 --out "$HERE/out/video.mp4"
LIB="$LIB" .venv/bin/python "$HERE/mix.py"
sh "$HERE/master.sh"
ffmpeg -v error -y -i "$HERE/out/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/closing-v2-silent.mp4"

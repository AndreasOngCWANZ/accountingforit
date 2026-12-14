#!/bin/sh
# Render the v2 opening ident: needs the Lemo-Opuscar library (lemo-opuscar skill prints LIB=) and ffmpeg.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/out"
cd "$LIB" && node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
# silent 48 kHz stereo track so it joins the episode and closing cleanly
ffmpeg -v error -y -i "$HERE/out/video.mp4" -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 128k -shortest -movflags +faststart "$HERE/bright-rovers-opening-v2.mp4"
# version with sound: synthesised mix, -14 LUFS
LIB="$LIB" "$LIB/.venv/bin/python" "$HERE/mix.py"
sh "$HERE/master.sh"

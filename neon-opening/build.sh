#!/bin/sh
# Neon opening: render picture, export sound events, synthesise the mix, master to -14 LUFS.
set -e
LIB=${LIB:-$HOME/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$HERE/out"
cd "$LIB"
node core/render/events.mjs "$HERE" --out "$HERE/events.json"
node core/render/video.mjs "$HERE" --fps 24 --workers 5 --out "$HERE/out/video.mp4"
LIB="$LIB" "$LIB/.venv/bin/python" "$HERE/mix.py"
sh "$HERE/master.sh"
# alternative without the hum
HUM=0 LIB="$LIB" "$LIB/.venv/bin/python" "$HERE/mix.py" && sh "$HERE/master-nohum.sh"
# v3: hum only while each sign strikes and flickers, then quiet
HUM=blink LIB="$LIB" "$LIB/.venv/bin/python" "$HERE/mix.py" && sh "$HERE/master-v3.sh"

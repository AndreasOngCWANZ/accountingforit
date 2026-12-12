#!/bin/sh
# Build a sketchnote-page scene as a standalone clip: sh tools/scene_page.sh s02b  (voice -> timeline -> page render -> mux). Slow (about 10 minutes for 2 minutes of film).
LIB=/c/Users/andreas.ong/lemo-opuscar; P=/c/Mono/anime/day-two; S=$1
$LIB/.venv/Scripts/python.exe $P/tools/build_scene.py $S 0.88 || exit 1
cd $LIB && node core/render/video.mjs $P/page --fps 24 --workers 3 --q "scene=$S" --out $P/out/$S-picture.mp4 || exit 1
sh core/render/mux.sh $P/out/$S-picture.mp4 $P/voice/$S.wav $P/out/$S.mp4 24

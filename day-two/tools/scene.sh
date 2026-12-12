#!/bin/sh
# Build one scene as a standalone clip: sh tools/scene.sh s01  (voice -> timeline -> picture -> mux). Output out/<scene>.mp4 (ends with the 2 s gap).
LIB=/c/Users/andreas.ong/lemo-opuscar; P=/c/Mono/anime/day-two; S=$1
$LIB/.venv/Scripts/python.exe $P/tools/build_scene.py $S 0.88 || exit 1
END=$($LIB/.venv/Scripts/python.exe -c "import json;print(json.load(open('C:/Mono/anime/day-two/toon/timeline.json'))['end'])")
cd $LIB && node core/render/video.mjs $P/toon --fps 24 --workers 3 --q "scene=$S&from=0&to=$END" --out $P/out/$S-picture.mp4 || exit 1
sh core/render/mux.sh $P/out/$S-picture.mp4 $P/voice/$S.wav $P/out/$S.mp4 24

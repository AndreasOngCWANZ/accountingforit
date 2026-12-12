#!/bin/sh
# NOTE: the shipped cut splices a re-rendered page tail (t>=150, out/page_tail.mp4) between page and a3; a full render above makes that unnecessary.
# One command: voice -> timeline -> pictures -> events -> mix -> srt -> mux. Needs the Lemo-Opuscar library (LIB).
LIB=/c/Users/andreas.ong/lemo-opuscar
P=/c/Mono/anime/day-one
PY=$LIB/.venv/Scripts/python.exe
cd $P
$PY tools/build_voice.py 0.88 && cp timeline.json page/ && cp timeline.json toon/
sh tools/render.sh || exit 1
cd $LIB && node core/render/events.mjs $P/page --out $P/out/events.json && cd $P
$PY tools/mix.py && $PY tools/make_srt.py
ffmpeg -y -loglevel error -i out/a1.mp4 -i out/page.mp4 -i out/a3.mp4 -filter_complex "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 14 -preset medium -pix_fmt yuv420p -r 24 out/video.mp4
sh $LIB/core/render/mux.sh out/video.mp4 out/mix.wav day-one.mp4 24

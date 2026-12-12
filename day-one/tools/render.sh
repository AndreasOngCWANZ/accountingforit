#!/bin/sh
# Renders the three picture segments: toon act 1, the sketchnote page, toon act 3 (film time comes from timeline.json).
LIB=/c/Users/andreas.ong/lemo-opuscar; P=/c/Mono/anime/day-one
PY=$LIB/.venv/Scripts/python.exe
A1=$($PY -c "import json;T=json.load(open('C:/Mono/anime/day-one/timeline.json'));print(round(T['acts']['1'][1]+1.5,3))")
A3=$($PY -c "import json;T=json.load(open('C:/Mono/anime/day-one/timeline.json'));print(round(T['acts']['3'][0]-2.2,3))")
END=$($PY -c "import json;T=json.load(open('C:/Mono/anime/day-one/timeline.json'));print(T['end'])")
echo "A1=$A1 A3=$A3 END=$END"
cd $LIB
node core/render/video.mjs $P/toon --fps 24 --workers 3 --q "from=0&to=$A1" --out $P/out/a1.mp4 || exit 1
node core/render/video.mjs $P/page --fps 24 --workers 3 --out $P/out/page.mp4 || exit 1
node core/render/video.mjs $P/toon --fps 24 --workers 3 --q "from=$A3&to=$END" --out $P/out/a3.mp4 || exit 1
echo RENDER_DONE

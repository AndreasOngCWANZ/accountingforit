#!/bin/sh
# Contact sheet for one scene: sh tools/contact.sh <scene> <step> -> out/contact_<scene>.jpg (stills at every <step> seconds, 4 across)
P=$(cd "$(dirname "$0")/.." && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; S=$1; STEP=${2:-2}
PY=$LIB/.venv/bin/python
END=$("$PY" -c "import json;print(json.load(open('$P/voice/timeline_$S.json'))['end'])")
if [ -f "$P/page/film_$S.js" ]; then SRC=$P/page; else SRC=$P/toon; fi
DIR=$P/out/cs_$S; rm -rf "$DIR"; mkdir -p "$DIR"; cp -r "$SRC/." "$DIR/"; cp "$P/voice/timeline_$S.json" "$DIR/timeline.json"
D=$P/out/st_$S; rm -rf "$D"; mkdir -p "$D"
(cd "$LIB" && node core/render/still.mjs "$DIR" --range 0.5:$END:$STEP --q "scene=$S" --out "$D") >/dev/null || exit 1
"$PY" - "$D" "$P/out/contact_$S.jpg" <<'PYEOF'
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '/*.jpg'), key=lambda f: float(os.path.basename(f)[2:-4]))
ims = [Image.open(f).resize((480, 270)) for f in fs]; n = 4; rows = (len(ims) + n - 1) // n
sheet = Image.new('RGB', (480 * n, 270 * rows), 'white'); d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = (i % n) * 480, (i // n) * 270; sheet.paste(im, (x, y)); d.text((x + 6, y + 4), os.path.basename(f)[2:-4] + 's', fill='red')
sheet.save(sys.argv[2], quality=85); print(sys.argv[2], len(ims))
PYEOF

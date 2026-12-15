#!/bin/sh
# Episode 0 "Debit and Credit", end to end (af_heart voice): sh debit-credit/build.sh
#   VOICE=af_heart (default) speed 0.88 -> board/voices, words.json, intro/timing.json
#   render intro (toon) and board (whiteboard), mix, join, mux to -14 LUFS -> out/debit-credit.mp4
#   then the full cut: audio opening, neon credit, episode (1 s fades), closing, credits (3 s) -> out/debit-credit-final.mp4
# Needs LIB (lemo-opuscar with deps voice), ffmpeg 7+ on PATH for mux.sh, and the opening/neon/closing clips
# (OPEN, NEON, CLOSE; defaults are their paths in this repo once those branches are merged).
set -e
H=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$H")
LIB=${LIB:-$HOME/lemo-opuscar}; PY=$LIB/.venv/bin/python; [ -x "$PY" ] || PY=$LIB/.venv/Scripts/python.exe
export LIB
OPEN=${OPEN:-$R/bright-rovers-opening-v2/audio-opening.mp4}
NEON=${NEON:-$R/neon-opening/neon-opening-audio.mp4}
CLOSE=${CLOSE:-$R/closing-toon/closing-audio.mp4}
O=$H/out; mkdir -p "$O"

[ -n "$SKIP_VOICE" ] || "$PY" "$H/tools/build_voice.py" 0.88
if [ -z "$SKIP_FILM" ]; then            # SKIP_FILM=1: only redo the full cut from out/debit-credit.mp4
cd "$LIB"
node core/render/events.mjs "$H/board"
node core/render/events.mjs "$H/intro" --out "$H/intro/events.json"
node core/render/video.mjs "$H/intro" --workers 1 --out "$O/intro.mp4"
node core/render/video.mjs "$H/board" --workers 3 --out "$O/board.mp4"
node "$H/tools/subs.mjs" && "$PY" core/render/srt.py "$O/subs.json" "$H/subtitles_en.srt"
cd "$H" && "$PY" mix.py; cd "$LIB"
printf "file '%s'\nfile '%s'\n" "$O/intro.mp4" "$O/board.mp4" > "$O/parts.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$O/parts.txt" -c copy "$O/picture.mp4"
sh "$LIB/core/render/mux.sh" "$O/picture.mp4" "$O/mix.wav" "$O/debit-credit.mp4" 24 2
fi

# ───────── full cut (same recipe as Episode 1's assemble.sh)
"$PY" "$H/tools/credits_card.py" "$H/CREDITS.txt" "$O/credits.png" "$H/intro/fonts"
d() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
MAIN=$O/debit-credit.mp4; DM=$(d "$MAIN"); DN=$(d "$NEON")
ffmpeg -v error -y \
  -i "$OPEN" -i "$NEON" -i "$MAIN" -i "$CLOSE" \
  -loop 1 -framerate 24 -t 3 -i "$O/credits.png" -f lavfi -t 3 -i anullsrc=r=48000:cl=stereo \
  -filter_complex "\
[0:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1[v0];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];\
[1:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.5,fade=t=out:st=$(echo "$DN-0.5"|bc):d=0.5[v1];\
[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.5,afade=t=out:st=$(echo "$DN-0.5"|bc):d=0.5[a1];\
[2:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=1,fade=t=out:st=$(echo "$DM-1"|bc):d=1[v2];\
[2:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=1,afade=t=out:st=$(echo "$DM-1"|bc):d=1[a2];\
[3:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1[v3];[3:a]aresample=48000,aformat=channel_layouts=stereo[a3];\
[4:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.5,fade=t=out:st=2.5:d=0.5[v4];[5:a]aformat=channel_layouts=stereo[a4];\
[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4]concat=n=5:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -r 24 -c:a pcm_s16le "$O/joined.mov"
J=$(ffmpeg -hide_banner -i "$O/joined.mov" -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i "$O/joined.mov" -c:v copy \
  -af "loudnorm=I=-14:TP=-2:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$O/debit-credit-final.mp4"
rm -f "$O/joined.mov"
ffmpeg -hide_banner -i "$O/debit-credit-final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
d "$O/debit-credit-final.mp4"

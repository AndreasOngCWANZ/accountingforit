#!/bin/sh
# Episode 1 (Day One) final cut: audio opening, neon Claude credit, the episode (1 s fades), closing, credits (3 s).
# Every part is converted to 1920x1080, 24 fps, 48 kHz stereo, joined once with the concat filter, then the
# whole is set to -14 LUFS (two-pass, linear) with true peak at most -1.5 dB.
set -e
R=$(cd "$(dirname "$0")/.." && pwd); OUT=${OUT:-$R/episode-1-assembly/out}; mkdir -p "$OUT"
OPEN=$R/bright-rovers-opening-v2/audio-opening.mp4
NEON=$R/neon-opening/neon-opening-audio.mp4
MAIN=${MAIN:-$R/day-one/day-one.mp4}
CLOSE=$R/closing-toon/closing-audio.mp4
PY=${PY:-python3}
$PY "$R/episode-1-assembly/credits_card.py" "$R/day-one/CREDITS.txt" "$OUT/credits.png" "$R/closing-toon/fonts"
d() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
DM=$(d "$MAIN"); DN=$(d "$NEON")
ffmpeg -v error -y \
  -i "$OPEN" -i "$NEON" -i "$MAIN" -i "$CLOSE" \
  -loop 1 -framerate 24 -t 3 -i "$OUT/credits.png" -f lavfi -t 3 -i anullsrc=r=48000:cl=stereo \
  -filter_complex "\
[0:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1[v0];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];\
[1:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.5,fade=t=out:st=$(echo "$DN-0.5"|bc):d=0.5[v1];\
[1:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.5,afade=t=out:st=$(echo "$DN-0.5"|bc):d=0.5[a1];\
[2:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=1,fade=t=out:st=$(echo "$DM-1"|bc):d=1[v2];\
[2:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=1,afade=t=out:st=$(echo "$DM-1"|bc):d=1[a2];\
[3:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1[v3];[3:a]aresample=48000,aformat=channel_layouts=stereo[a3];\
[4:v]scale=1920:1080,fps=24,format=yuv420p,setsar=1,fade=t=in:st=0:d=0.5,fade=t=out:st=2.5:d=0.5[v4];[5:a]aformat=channel_layouts=stereo[a4];\
[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4]concat=n=5:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -r 24 -c:a pcm_s16le "$OUT/joined.mov"
J=$(ffmpeg -hide_banner -i "$OUT/joined.mov" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i "$OUT/joined.mov" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/day-one-final.mp4"
ffmpeg -hide_banner -i "$OUT/day-one-final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
d "$OUT/day-one-final.mp4"

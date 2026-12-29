#!/bin/sh
# 720p review cut of the November clips so far, with the series music (mix_story.py), for watching on a phone.
# CLIPS holds sceneNN[a-d].mp4; output $OUT/<NAME>.mp4 at -14 LUFS. Needs ffmpeg 7+ first on PATH.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); CLIPS=${CLIPS:-/mnt/project-files/episode-6}; OUT=${OUT:-$R/november/assembly/out}; NAME=${NAME:-november-part1-720p}
mkdir -p "$OUT"; PY=${PY:-python3}
$PY "$R/november/assembly/mix_story.py" "$CLIPS" "$OUT/story.wav" "$OUT/list.txt"
N=$(wc -l < "$OUT/list.txt"); IN=""; F=""; i=0
while read -r l; do f=$(echo "$l" | sed "s/^file '//; s/'$//"); IN="$IN -i $f"; F="$F[$i:v]scale=1280:720:in_range=full:out_range=limited,fps=24,format=yuv420p,setsar=1[v$i];"; i=$((i+1)); done < "$OUT/list.txt"
C=""; j=0; while [ $j -lt $N ]; do C="$C[v$j]"; j=$((j+1)); done
ffmpeg -v error -y $IN -filter_complex "$F${C}concat=n=$N:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 23 -preset medium "$OUT/tmp.mp4"
# loudness from the lossless mix, and one AAC encode only (measuring and re-encoding an AAC copy once left a +3 dBFS click)
J=$(ffmpeg -hide_banner -i "$OUT/story.wav" -af loudnorm=I=-14:TP=-2.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i "$OUT/tmp.mp4" -i "$OUT/story.wav" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-2.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000,alimiter=limit=0.72:level=false" -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT/$NAME.mp4"
ffmpeg -hide_banner -i "$OUT/$NAME.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +I:|Peak:"   # expect -14 LUFS and a peak under -1
rm -f "$OUT/tmp.mp4"; ls -la "$OUT/$NAME.mp4"

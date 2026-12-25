#!/bin/sh
# Episode 4 (September) final cut: audio opening, neon Claude credit, the September story (1 s fades), closing, credits (3 s).
# Whole-flow zoom-outs after scenes 5, 11 and 12 (run flow_shots.sh first; FLOW = their folder).
# 1. mix_story.py joins the scene clips' audio on the video frame grid and lays the series music (tools/score.py) under it:
#    story ~15 dB, books ~31 dB under the narration while she speaks.
# 2. One ffmpeg pass: every picture to 1920x1080, 24 fps, limited-range yuv420p, joined with the concat filter,
#    then the whole set to -14 LUFS (measured gain) with a limiter holding the true peak under -1 dB.
# 3. split.sh cuts the master into parts under 500 MB for the project files folder (stream copy, no re-encode).
# Needs ffmpeg 7+ first on PATH; PY = the library's .venv python.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); OUT=${OUT:-$R/september/assembly/out/final}; mkdir -p "$OUT"
CLIPS=${CLIPS:-/mnt/project-files/episode-4}
OPEN=$R/bright-rovers-opening-v2/audio-opening.mp4
NEON=$R/neon-opening/neon-opening-audio.mp4
CLOSE=$R/closing-toon/closing-audio.mp4
PY=${PY:-python3}
if [ -z "$AUDIO_ONLY" ]; then   # AUDIO_ONLY=1 redoes only the loudness step from joined.mov
$PY "$R/september/assembly/mix_story.py" "$CLIPS" "$OUT/story.wav" "$OUT/list.txt" "${FLOW:-$R/september/assembly/out/flow}"
$PY "$R/episode-1-assembly/credits_card.py" "$R/september/CREDITS.txt" "$OUT/credits.png" "$R/closing-toon/fonts"
$PY "$R/september/assembly/join_cmd.py" "$OUT" "$OPEN" "$NEON" "$CLOSE" > "$OUT/join.sh"
sh "$OUT/join.sh"
fi
J=$(ffmpeg -hide_banner -i "$OUT/joined.mov" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
# Plain gain to -14 LUFS, then an oversampled limiter: loudnorm would leave its linear mode here (the gain takes the opening over -1.5 dB)
# and left a +1.3 dB peak.
G=$(python3 -c "print(round(-14 - ($(v input_i)) + ${TRIM:-0}, 2))")
ffmpeg -v error -y -i "$OUT/joined.mov" -c:v copy \
  -af "volume=${G}dB,aresample=192000,alimiter=limit=0.7:level=false:attack=2:release=60,aresample=48000" \
  -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$OUT/september-final.mp4"
ffmpeg -hide_banner -i "$OUT/september-final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/september-final.mp4"
$PY "$R/september/assembly/make_srt.py" "$OUT"
# Parts under 500 MB, cut by stream copy at the first keyframe after SPLIT (film seconds; default: the start of scene 9).
rm -f "$OUT"/september-final-part*.mp4
ffmpeg -v error -y -i "$OUT/september-final.mp4" -map 0 -c copy -f segment -segment_times "${SPLIT:-678.7}" -reset_timestamps 1 \
  -segment_start_number 1 -movflags +faststart "$OUT/september-final-part%d.mp4"
ls -la "$OUT"/september-final-part*.mp4

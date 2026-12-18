#!/bin/sh
# Episode 3 (August) final cut: audio opening, neon Claude credit, the August story (1 s fades), closing, credits (3 s).
# No whole-flow zoom-outs: Andreas locked the parts without them (the books pages are separate cards; part 7 ends on its own wide shot).
# 1. mix_story.py joins the scene clips' audio on the video frame grid and lays the series music (tools/score.py) under it:
#    story ~15 dB, books ~31 dB under the narration while she speaks.
# 2. One ffmpeg pass: every picture to 1920x1080, 24 fps, limited-range yuv420p, joined with the concat filter,
#    then the whole set to -14 LUFS (two-pass, linear), true peak -1.5 dB.
# 3. split.sh cuts the master into parts under 500 MB for the project files folder (stream copy, no re-encode).
# Needs ffmpeg 7+ first on PATH; PY = the library's .venv python.
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); OUT=${OUT:-$R/august/assembly/out/final}; mkdir -p "$OUT"
CLIPS=${CLIPS:-/mnt/project-files/episode-3}
OPEN=$R/bright-rovers-opening-v2/audio-opening.mp4
NEON=$R/neon-opening/neon-opening-audio.mp4
CLOSE=$R/closing-toon/closing-audio.mp4
PY=${PY:-python3}
$PY "$R/august/assembly/mix_story.py" "$CLIPS" "$OUT/story.wav" "$OUT/list.txt"
$PY "$R/episode-1-assembly/credits_card.py" "$R/august/CREDITS.txt" "$OUT/credits.png" "$R/closing-toon/fonts"
$PY "$R/august/assembly/join_cmd.py" "$OUT" "$OPEN" "$NEON" "$CLOSE" > "$OUT/join.sh"
sh "$OUT/join.sh"
J=$(ffmpeg -hide_banner -i "$OUT/joined.mov" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i "$OUT/joined.mov" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/august-final.mp4"
ffmpeg -hide_banner -i "$OUT/august-final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/august-final.mp4"
$PY "$R/august/assembly/make_srt.py" "$OUT"
# Parts under 500 MB, cut by stream copy at the first keyframe after SPLIT (default: the start of scene 7, Sue's orders).
rm -f "$OUT"/august-final-part*.mp4
ffmpeg -v error -y -i "$OUT/august-final.mp4" -map 0 -c copy -f segment -segment_times "${SPLIT:-688.7}" -reset_timestamps 1 \
  -segment_start_number 1 -movflags +faststart "$OUT/august-final-part%d.mp4"
ls -la "$OUT"/august-final-part*.mp4

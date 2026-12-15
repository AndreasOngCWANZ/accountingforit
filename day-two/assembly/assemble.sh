#!/bin/sh
# Episode 2 (July) final cut: audio opening, neon Claude credit, the July story (1 s fades), closing, credits (3 s).
# 1. flow_shots.sh (once) renders the "whole flow" zoom-out after each books scene, 2B to 13B, into $FLOW.
# 2. mix_story.py joins the scene clips' audio (and the silent zoom-outs) on the video frame grid and lays the
#    series music (tools/score.py) under it: story ~15 dB, books ~31 dB under the narration while she speaks.
# 3. One ffmpeg pass: every picture to 1920x1080, 24 fps, limited-range yuv420p (the scene clips are full range, the
#    zoom-outs limited), joined with the concat filter, then the whole set to -14 LUFS (two-pass, linear), true peak -1.5 dB.
# Inputs not in main: the opening, neon credit and closing clips and credits_card.py live on branch claude/project-thread-duj3xo
#   (git checkout origin/claude/project-thread-duj3xo -- bright-rovers-opening-v2/audio-opening.mp4 neon-opening/neon-opening-audio.mp4 closing-toon/closing-audio.mp4 closing-toon/fonts)
set -e
R=$(cd "$(dirname "$0")/../.." && pwd); OUT=${OUT:-$R/day-two/assembly/out}; mkdir -p "$OUT"
CLIPS=${CLIPS:-/mnt/project-files/day-two-july}; FLOW=${FLOW:-$CLIPS/flow}
OPEN=$R/bright-rovers-opening-v2/audio-opening.mp4
NEON=$R/neon-opening/neon-opening-audio.mp4
CLOSE=$R/closing-toon/closing-audio.mp4
PY=${PY:-python3}
$PY "$R/day-two/assembly/mix_story.py" "$CLIPS" "$OUT/story.wav" "$OUT/list.txt" "$FLOW"
$PY "$R/episode-1-assembly/credits_card.py" "$R/day-two/CREDITS.txt" "$OUT/credits.png" "$R/closing-toon/fonts"
$PY "$R/day-two/assembly/join_cmd.py" "$OUT" "$OPEN" "$NEON" "$CLOSE" > "$OUT/join.sh"
sh "$OUT/join.sh"
J=$(ffmpeg -hide_banner -i "$OUT/joined.mov" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i "$OUT/joined.mov" -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/july-final.mp4"
ffmpeg -hide_banner -i "$OUT/july-final.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/july-final.mp4"

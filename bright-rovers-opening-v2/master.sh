#!/bin/sh
# Two-pass loudness to -14 LUFS (true peak -1.5 dB) and mux the mix onto the rendered picture.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE"
J=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$J" | grep "\"$1\"" | grep -o '[-0-9.]*' | head -1; }
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart bright-rovers-opening-v2-sound.mp4
ffmpeg -hide_banner -i bright-rovers-opening-v2-sound.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"

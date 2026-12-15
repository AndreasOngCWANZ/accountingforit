#!/bin/sh
# Gain to -14 LUFS, then a peak limiter (the neon mix is mostly transients, so loudnorm alone stops short), mux onto the picture.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); cd "$HERE"
I=$(ffmpeg -hide_banner -i out/mix.wav -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | grep -o '[-0-9.]*' | head -1)
G=$(python3 -c "print(round(-14 - ($I) + 3.6, 2))")
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "aresample=192000,volume=${G}dB,alimiter=limit=0.7:attack=1:release=40:level=false,aresample=48000" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart neon-opening-no-hum.mp4
ffmpeg -hide_banner -i neon-opening-no-hum.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"

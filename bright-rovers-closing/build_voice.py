"""Lay the four narration pieces (Kokoro bm_george, en-gb, speed 0.88) on the timeline; write voice.wav + timeline.json.
Word times are estimated, not aligned."""
import json, subprocess, numpy as np, soundfile as sf, os
LIB = os.path.expanduser('~/lemo-opuscar'); R = 'C:/Mono/anime/bright-rovers-closing/'
P = [('c1', 1.0, 'If you like the story, please subscribe,'), ('c2', 4.75, 'like,'), ('c3', 5.65, 'and share this video.'), ('c4', 8.7, 'See you on the next story.')]
json.dump([{'id': i, 'text': t, 'voice': 'bm_george', 'speed': .88, 'lang': 'en-gb'} for i, _, t in P], open(R + 'voice/lines.json', 'w'))
subprocess.run([LIB + '/.venv/Scripts/python.exe', LIB + '/core/tts/tts.py', R + 'voice/lines.json', R + 'voice'], check=True, capture_output=True)
SR = 24000; buf = np.zeros(SR * 16, np.float32); out = []
for i, t0, t in P:
    y, sr = sf.read(f'{R}voice/{i}.wav'); assert sr == SR
    buf[int(t0 * SR):int(t0 * SR) + len(y)] += y.astype(np.float32)
    out.append({'id': i, 'text': t, 't0': t0, 't1': round(t0 + len(y) / sr, 3)})
sf.write(R + 'voice/voice.wav', buf, SR)
json.dump({'pieces': out}, open(R + 'timeline.json', 'w'), indent=1); print(out)

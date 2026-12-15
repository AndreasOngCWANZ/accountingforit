"""Closing sound: June's narration (Kokoro af_heart) plus light mouse clicks on each button press. No music.
Writes out/mix.wav (48 kHz stereo). Loudness is matched to the Day 2 story clips in master.sh (-14.6 LUFS)."""
import os, sys, json
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, hp, noise, norm, add, limit
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json')))
sr, v = wavfile.read(os.path.join(HERE, 'voice', 'voice.wav')); v = v.astype(np.float64) / 32768
buf = np.zeros((int(D['dur'] * SR), 2)); add(buf, v[:len(buf)], 0, 1 / 1.414)
PAN = {'sub': .1, 'bell': .25, 'like': .35, 'share': .5}
for e in D['ev']:
    d = .045; down = hp(noise(d), 1800) * env_exp(d, .0025) + np.sin(2 * np.pi * 2400 * t_(d)) * env_exp(d, .003) * .4
    add(buf, norm(down), e['t'] - .03, .10, pan=PAN[e['id']])          # press
    add(buf, norm(bp(noise(d), 1500, 6000) * env_exp(d, .002)), e['t'] + .06, .06, pan=PAN[e['id']])   # release
for c in range(2): buf[:, c] = limit(buf[:, c], .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (buf * 32767).astype(np.int16))
print('mix.wav', D['dur'], 's')

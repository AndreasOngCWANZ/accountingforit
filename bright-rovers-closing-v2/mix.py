"""Closing v2 sound: the original closing narration (../bright-rovers-closing/voice/voice.wav, bm_george) at 0 dB, Art Deco foley and a warm pad
in the same palette as the v2 opening (ring shimmer, gold chime, relay chunk + bulb ding per plaque, sheen sparkle,
doors and a final thud). All synthesised except the narration. Writes out/mix.wav (48 kHz stereo).
Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys, json
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, thump, add, limit

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json'))); DUR, EV = D['dur'], D['ev']
buf = np.zeros((int(DUR * SR), 2)); rng = np.random.default_rng(3)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
db = lambda x: 10 ** (x / 20)

def tone(f, d, tau, a=(1, .45, .25, .12)):
    tt = t_(d); x = sum(ai * np.sin(2 * np.pi * f * (k + 1) * tt) * env_exp(d, tau / (1 + k * .6)) for k, ai in enumerate(a))
    n = int(.004 * SR); x[:n] *= np.linspace(0, 1, n); return x
def pad(notes, d, att, rel, bright=1600):
    tt = t_(d); x = np.zeros_like(tt)
    for n in notes:
        for det in (-.12, 0, .11): x += 2 * ((tt * hz(n) * (1 + det * .004) + rng.random()) % 1) - 1
    x = lp(x, bright, 4); e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, (d - tt) / rel)); return norm(x * e)
def sweep(d, lo, hi, q=.4):
    n = noise(d); out = np.zeros_like(n)
    for i in range(0, len(n), 480):
        j = min(len(n), i + 480); f = lo + (hi - lo) * np.sin(np.pi * i / len(n)) ** 1.5
        out[i:j] = bp(n[max(0, i - 3000):j], f * (1 - q), f * (1 + q))[-(j - i):]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.6)

music, fx = np.zeros_like(buf), np.zeros_like(buf)
add(music, pad([38, 50, 57, 62, 66, 69], DUR - .3, 1.2, 1.8), .3, 1.0)
for e in EV:
    t, k = e['t'], e['type']
    if k == 'ring':
        d = 1.0; tt = t_(d); f = 700 + 900 * (tt / d) ** 1.3
        add(fx, (np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)) * np.sin(np.pi * tt / d) ** 2, t, .4)
    if k == 'chime':
        for i, n in enumerate([62, 69, 74, 78, 81]): add(fx, tone(hz(n), 3.2, 1.4, (1, .5, .3, .2)), t + i * .045, .9, pan=(i - 2) * .2)
    if k == 'burst': add(fx, sweep(1.2, 300, 1600), t, .6)
    if k == 'plaque':
        pan = {'subscribe': -.5, 'like': 0, 'share': .5}[e['id']]
        add(fx, sweep(.35, 600, 2400), e['open'], .35, pan=pan)
        add(fx, norm(bp(noise(.05), 300, 1200) * env_exp(.05, .01)), t - .01, .5, pan=pan)
        add(fx, tone(hz({'subscribe': 81, 'like': 85, 'share': 88}[e['id']]), 1.2, .45, (1, .35, .15)), t, .55, pan=pan)
    if k == 'next':
        for i in range(12): add(fx, tone(hz(93 + (i % 3) * 2), .5, .15, (1, .3)), t + abs(i - 5.5) * .045, .18, pan=(i - 5.5) / 8)
    if k == 'sheen':
        d = 1.2; tt = t_(d)
        add(fx, sum(np.sin(2 * np.pi * hz(n) * tt) * env_exp(d, .25) * (tt > j * .08) for j, n in enumerate([98, 100, 102, 105, 107])), t, .15)
    if k == 'doors': add(fx, sweep(.8, 200, 700, .5), t, .8)
    if k == 'thud':
        add(fx, thump(1, 58), t, 1.6)
        add(fx, tone(hz(50), 3, 1.2, (1, .4, .2)), t + .02, .5)

sr, v = wavfile.read(os.path.join(HERE, '..', 'bright-rovers-closing', 'voice', 'voice.wav')); v = v.astype(np.float64) / (32768 if v.dtype == np.int16 else 1)
if v.ndim > 1: v = v.mean(axis=1)
if sr != SR: v = resample_poly(v, SR, sr)
voice = np.zeros_like(buf); add(voice, norm(v, .9), 0, 1 / 1.414)
# levels as in the episodes: voice 0 dB, music -8, foley -11 (relative to a normalised voice); duck music under speech
spk = np.convolve(np.abs(voice[:, 0]), np.ones(4800) / 4800, mode='same') > .02
duck = np.convolve(np.where(spk, db(-4), 1.0), np.ones(9600) / 9600, mode='same')[:, None]
mix = voice + norm(music) * db(-8) * .5 * duck + norm(fx) * db(-11) * 1.4
n = int(.3 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (mix * 32767).astype(np.int16))
print('mix.wav', DUR, 's, peak', round(float(np.abs(mix).max()), 3))

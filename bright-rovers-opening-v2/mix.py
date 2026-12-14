"""Sound for the v2 opening ident (all synthesised, no recordings). Writes out/mix.wav, 48 kHz stereo, 17 s.
Run with the library's Python: $LIB/.venv/bin/python mix.py  (needs $LIB/core/audio on the path; set LIB)."""
import os, sys
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, thump, ignite, add, limit

DUR = 17.0
# timeline: same numbers as main.js T
T = dict(ign=1.2, r1=1.6, r1e=5.6, r2=6.0, r2e=9.6, lan=9.2, door=12.0, doorE=12.7, ring=12.8, ringE=13.5,
         burst=13.4, logo=13.75, logoE=14.45, prod=14.45, bulb0=14.65, sheen=15.9)
rng = np.random.default_rng(11)
buf = np.zeros((int(DUR * SR), 2))
hz = lambda n: 440 * 2 ** ((n - 69) / 12)   # MIDI note -> Hz


def tone(f, d, tau, a=(1, .45, .25, .12), inharm=1.0, attack=.004):
    """bell/plucked tone: a few partials with an exponential decay"""
    tt = t_(d); x = sum(ai * np.sin(2 * np.pi * f * (k + 1) ** inharm * tt) * env_exp(d, tau / (1 + k * .6)) for k, ai in enumerate(a))
    n = int(attack * SR); x[:n] *= np.linspace(0, 1, n)
    return x


def pad(notes, d, att, rel, bright=1500):
    """warm chord: detuned saws, low-passed, slow attack and release"""
    tt = t_(d); x = np.zeros_like(tt)
    for n in notes:
        for det in (-.12, 0, .11):
            f = hz(n + det * .1) * (1 + det * .004)
            x += 2 * ((tt * f + rng.random()) % 1) - 1
    x = lp(x, bright, 4)
    e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, (d - tt) / rel))
    return norm(x * e)


def sweep(d, lo, hi, q=.35):
    """light-beam whoosh: band-passed noise whose centre rises then falls, swelling in the middle"""
    n = noise(d); out = np.zeros_like(n); blk = 480
    for i in range(0, len(n), blk):
        j = min(len(n), i + blk); u = i / len(n)
        f = lo + (hi - lo) * np.sin(np.pi * u) ** 1.5
        out[i:j] = bp(n[max(0, i - 3000):j], f * (1 - q), f * (1 + q))[-(j - i):]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.6)


def pan_of_beam(t, t0, t1, a0=-.35):
    a = a0 + 2 * np.pi * np.clip((t - t0) / (t1 - t0), 0, 1)
    return float(np.clip(np.cos(a) * .7, -.7, .7))

# 1. nothingness: a sub hum rising out of silence
d = T['r2']; tt = t_(d)
hum = lp(brown(d), 90) * .6 + np.sin(2 * np.pi * 41 * tt) * .4
add(buf, norm(hum) * np.minimum(1, tt / 1.6) * np.minimum(1, (d - tt) / 1.0), 0.3, .22)

# 2. lamp ignites
add(buf, ignite(), T['ign'] - .02, .38)
add(buf, tone(hz(62), 2.2, .9, (1, .3, .1)), T['ign'] + .05, .12)

# 3. sweep 1: a low, dark whoosh panned with the beam + the scratch of cut lines
for k, (a, b) in enumerate([(T['r1'] - .3, T['r1'] + 2.2), (T['r1'] + 1.8, T['r1e'] + .3)]):
    s = sweep(b - a, 250, 900); add(buf, s, a, .30, pan=.4 if k == 0 else -.4)
t = T['r1']
while t < T['r1e'] + .3:
    dd = .012 + rng.random() * .03
    x = hp(noise(dd), 3200 + rng.random() * 2500) * env_exp(dd, .006 + rng.random() * .01)
    dens = np.sin(np.pi * np.clip((t - T['r1'] + .2) / 4.4, 0, 1))
    add(buf, norm(x), t, .05 + .07 * dens * rng.random(), pan=pan_of_beam(t, T['r1'], T['r1e']) * .8 + (rng.random() - .5) * .3)
    t += .02 + rng.random() * .05 / (.3 + dens)

# 4. sweep 2: brighter whoosh, the squeegee pull, and the chord of "knowledge settled"
add(buf, sweep(2.2, 500, 2200), T['r2'] - .3, .26, pan=.4)
add(buf, sweep(2.2, 500, 2200), T['r2'] + 1.6, .24, pan=-.4)
pull = lp(noise(3.6), 700) * np.sin(np.pi * t_(3.6) / 3.6) ** 2
add(buf, norm(pull), T['r2'], .07)
add(buf, pad([50, 57, 62, 66, 69], 6.4, 2.2, 1.6, 1300), T['r2'] + .1, .20)          # D major, warm

# 5. lanterns: a soft bell note each, rising (D major pentatonic), then the two boats
notes = [74, 76, 78, 81, 83, 86, 88]
for i, n in enumerate(notes):
    at = T['lan'] + .3 * i; pn = .5 - i * .15
    add(buf, tone(hz(n), 1.6, .55, (1, .35, .18, .06), 1.0), at, .16, pan=pn)
    add(buf, norm(hp(noise(.03), 5000) * env_exp(.03, .004)), at - .005, .03, pan=pn)   # tiny wick tick
for i, n in enumerate([90, 93]):
    add(buf, tone(hz(n), 2.0, .7, (1, .3, .15)), T['lan'] + .3 * 6 + .35 + .3 * i, .13, pan=-.5 - .2 * i)

# 6. deco doors: a long whoosh and a heavy wooden close
add(buf, sweep(.75, 200, 700, .5), T['door'] - .05, .22)
add(buf, thump(1, 58), T['doorE'] - .06, .5)
add(buf, norm(bp(noise(.25), 800, 2500) * env_exp(.25, .03)), T['doorE'] - .05, .08)

# 7. the ring draws itself: a rising glassy shimmer
d = T['ringE'] - T['ring'] + .25; tt = t_(d)
f = 700 + 900 * (tt / d) ** 1.3
sh = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
add(buf, sh * np.sin(np.pi * tt / d) ** 2, T['ring'], .06)

# 8. logo: a gold chime chord (bell partials) on the reveal, sunburst swell, deco pad to the end
for i, n in enumerate([62, 69, 74, 78, 81]):
    add(buf, tone(hz(n), 3.2, 1.4, (1, .5, .3, .2), 1.002), T['logo'] + i * .045, .15, pan=(i - 2) * .2)
add(buf, sweep(1.2, 300, 1600, .5), T['burst'] - .2, .12)
add(buf, pad([38, 50, 57, 62, 66, 69, 74], DUR - T['burst'], .9, 1.2, 1800), T['burst'], .24)

# 9. PRODUCTIONS: a relay "chunk" and a tiny bulb ding per letter, from the centre out
for i in range(11):
    rank = abs(i - 5); at = T['bulb0'] + rank * .14; pn = (i - 5) / 7
    add(buf, norm(bp(noise(.04), 300, 1200) * env_exp(.04, .008)), at - .01, .05, pan=pn)
    add(buf, tone(hz(93 + (5 - rank) % 3 * 2), .6, .18, (1, .3)), at, .045, pan=pn)

# 10. sheen: a quick sparkle across
d = 1.0; tt = t_(d)
spark = sum(np.sin(2 * np.pi * hz(n) * tt) * env_exp(d, .25) * (tt > k * .07) for k, n in enumerate([98, 100, 102, 105, 107]))
add(buf, spark, T['sheen'], .035)

# master: gentle tail fade at the very end, limiter
n = int(.35 * SR); buf[-n:] *= np.linspace(1, 0, n)[:, None]
for c in range(2): buf[:, c] = limit(buf[:, c], .9)
os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'), exist_ok=True)
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'mix.wav'), SR, (buf * 32767).astype(np.int16))
print('mix.wav', buf.shape[0] / SR, 's peak', np.abs(buf).max())

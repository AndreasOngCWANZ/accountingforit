"""Neon switch-on soundtrack (all synthesised): rain and street bed, transformer thunks, strike clicks and zaps,
buzzing hum that grows with every tube lit, relay ticks for the border chaser, a glass ting when a sign settles.
Driven by events.json (exported from the page: node core/render/events.mjs). Writes out/mix.wav, 48 kHz stereo.
Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys, json
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.path.join(os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar')), 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, thump, add, limit

MODE = os.environ.get('HUM', '1')   # 1: hum stays on (main) · 0: no hum, no rumble · blink: hum only while a sign strikes and flickers (v3)
HUM = MODE != '0'
BLINK = MODE == 'blink'
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json')))
DUR, EV = D['dur'], D['ev']
N = int(DUR * SR)
buf = np.zeros((N, 2))
rng = np.random.default_rng(5)
group = lambda i: 'lemo' if i.startswith('lemo') else ('border' if i.startswith('border') else i)
PAN = {'made': -.15, 'claude': 0.0, 'lemo': .1, 'border': .25}

# street bed: rain hiss, drips, a far city rumble
tt = t_(DUR)
rain = hp(lp(noise(DUR), 7000), 900) * (.8 + .2 * np.sin(2 * np.pi * .3 * tt))
add(buf, norm(rain), 0, .022, pan=-.2); add(buf, norm(hp(lp(noise(DUR), 6000), 1200)), 0, .02, pan=.3)
if HUM and not BLINK: add(buf, norm(lp(brown(DUR), 120)), 0, .10)
for k in range(16):
    at = rng.random() * DUR; d = .08
    add(buf, norm(np.sin(2 * np.pi * (900 + 700 * rng.random()) * t_(d) * (1 + 2 * t_(d))) * env_exp(d, .015)), at, .03, pan=rng.random() * 1.6 - .8)

# hum: one buzzing transformer voice per sign, gated by its on/off events
def hum_voice(f0):
    x = np.zeros(N)
    for h, a in [(1, 1), (2, .55), (3, .35), (4, .22), (5, .14), (7, .08), (9, .05)]:
        x += a * np.sin(2 * np.pi * f0 * h * tt + rng.random() * 6)
    x = np.tanh(2.2 * x)                                          # buzzy
    return x * (1 + .15 * np.sin(2 * np.pi * 7.3 * tt))          # slight wobble
state = {}
for g, f0, gain in [('made', 120, .08), ('claude', 100, .13), ('lemo', 120.6, .08), ('border', 119.4, .055)]:
    gate = np.zeros(N); cur = {}
    evs = [e for e in EV if group(e['id']) == g]
    pts = sorted(evs, key=lambda e: e['t'])
    lvl = np.zeros(N); count = 0; members = set(); last = 0
    for e in pts:
        s = int(e['t'] * SR); lvl[last:s] = count / max(1, len({x['id'] for x in pts})); last = s
        if e['type'] in ('on', 'chase'): members.add(e['id'])
        elif e['type'] == 'off': members.discard(e['id'])
        count = len(members)
    lvl[last:] = count / max(1, len({x['id'] for x in pts}))
    k = int(.006 * SR); lvl = np.convolve(lvl, np.ones(k) / k, mode='same')     # 6 ms smoothing, no clicks
    if BLINK:   # keep the buzz only around each switch-on (strike and flickers), dying away 0.25 s after
        win = np.zeros(N)
        for e in pts:
            if e['type'] in ('on', 'chase'):
                a = int(e['t'] * SR); hold = int(.12 * SR); dec = int(.25 * SR)
                seg_ = np.concatenate([np.ones(hold), np.linspace(1, 0, dec)])[:max(0, N - a)]
                win[a:a + len(seg_)] = np.maximum(win[a:a + len(seg_)], seg_)
        lvl = lvl * win
    if HUM: add(buf, hum_voice(f0) * lvl, 0, gain * (1.4 if BLINK else 1), pan=PAN[g])

# switch-on edges: relay click, gas zap; the first strike of each sign also gets the transformer thunk
seen = set()
for e in EV:
    g, at, gn = group(e['id']), e['t'], e.get('gain', 1)
    if e['type'] == 'on':
        d = .05; click = hp(noise(d), 2000) * env_exp(d, .003) + np.sin(2 * np.pi * 3100 * t_(d)) * env_exp(d, .004) * .4
        add(buf, norm(click), at - .002, .16 * gn, pan=PAN[g])
        d = .09; zap = bp(noise(d), 1500, 6000) * env_exp(d, .02) * (1 + np.sign(np.sin(2 * np.pi * 120 * t_(d))))
        add(buf, norm(zap), at, .10 * gn, pan=PAN[g])
        if g not in seen and g != 'border':
            seen.add(g); add(buf, thump(1, 52), at - .03, .35, pan=PAN[g])
            d = .5; crackle = hp(noise(d), 3000) * (rng.random(int(d * SR)) > .985) * env_exp(d, .15)
            add(buf, norm(crackle), at, .12, pan=PAN[g])
    elif e['type'] == 'off':
        d = .03; add(buf, norm(hp(noise(d), 3000) * env_exp(d, .003)), at, .05 * gn, pan=PAN[g])
    elif e['type'] == 'chase':
        d = .035; tick = bp(noise(d), 700, 3000) * env_exp(d, .005)
        add(buf, norm(tick), at, .06, pan=-.6 + 1.2 * (int(e['id'][6:]) / 28))

# a glass ting when each sign settles (its last switch-on)
last_on = {}
for e in EV:
    if e['type'] == 'on': last_on[group(e['id'])] = e['t']
for g, f in [('made', 2637), ('claude', 2093), ('lemo', 3136)]:
    d = 1.2; x = sum(a * np.sin(2 * np.pi * f * m * t_(d)) * env_exp(d, .35 / m) for m, a in [(1, 1), (2.76, .35), (5.4, .15)])
    add(buf, x, last_on[g] + .38, .035, pan=PAN[g])

n = int(.3 * SR); buf[-n:] *= np.linspace(1, 0, n)[:, None]
for c in range(2): buf[:, c] = limit(buf[:, c], .22 if not HUM else .9)
buf *= .9 / max(1e-9, np.abs(buf).max())
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (buf * 32767).astype(np.int16))
print('mix.wav', DUR, 's, peak', round(float(np.abs(buf).max()), 3))

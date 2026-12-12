"""Debit and Credit: foley + VO + score -> out/mix.wav (film time: intro 0-8 s, board 8 s onward).
Foley functions come from the Whiteboard Explainer demo (marker, magnet, eraser); the score is synthesised here."""
import sys, os, json, numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, noise, add, compress, limit
from core.audio import sampler as S
HERE = os.path.dirname(os.path.abspath(__file__)); BOARD = os.path.join(HERE, 'board')
OFF = 8.0
ev = json.load(open(os.path.join(BOARD, 'events.json'))); E = ev['ev']; BDUR = ev['dur']; DUR = OFF + BDUR
words = json.load(open(os.path.join(BOARD, 'voices', 'words.json')))
rng = np.random.default_rng(11)
NS = int((DUR + 1) * SR)
fol, room, vo = np.zeros((NS, 2), np.float32), np.zeros((NS, 2), np.float32), np.zeros((NS, 2), np.float32)
tt = lambda d: np.arange(int(d * SR)) / SR
def db(x): return 10 ** (x / 20)
def dec(d, tau): return np.exp(-tt(d) / tau)
# ───────── marker on a glossy board
_band = {}
def band(n, lo, hi):                                      # cached long filtered noise, sliced randomly
    k = (lo, hi)
    if k not in _band: _band[k] = bp(rng.standard_normal(SR * 8), lo, hi, 2).astype(np.float32)
    b = _band[k]; i = int(rng.integers(0, len(b) - n - 1)); return b[i:i + n]
def marker(dur, length, kind, pen, z=1.):
    d = max(.03, dur); n = int(d * SR); u = np.linspace(0, 1, n)
    v = 1 - .8 * np.cos(2 * np.pi * u)                    # hand speed (engine's prog derivative)
    if kind == 'dash': v = np.ones(n) * 1.2
    a = (v / 1.8) ** .8 * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .012)
    br = {'black': 1.0, 'orange': 1.12, 'blue': .92}.get(pen, 1.)
    hiss = band(n, 2200 * br, 7500 * br) * (.55 + .45 * v / 1.8)       # felt on gloss
    body = band(n, 500 * br, 1500 * br) * .45
    grain = (rng.random(n) < .004 * (1 + v)) * rng.standard_normal(n) * .8   # tiny stick-slip ticks
    x = (hiss + body + bp(grain, 1500, 6000)) * a
    if kind != 'dash' and length > 140 and rng.random() < .28:          # the dry-erase squeak
        s0 = rng.uniform(.15, .55) * d; sd = min(d - s0, rng.uniform(.06, .16))
        if sd > .03:
            m = int(sd * SR); ts = np.arange(m) / SR; f0 = rng.uniform(1500, 2600) * br
            f = f0 * (1 + .03 * np.sin(2 * np.pi * rng.uniform(7, 13) * ts) + .05 * rng.standard_normal() * ts / sd)
            sq = np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
            sq *= np.sin(np.pi * ts / sd) ** 1.5 * .35
            i0 = int(s0 * SR); x[i0:i0 + m] += sq[:len(x) - i0]
    x[:int(.004 * SR)] += bp(rng.standard_normal(int(.004 * SR)), 2500, 6500) * np.linspace(1, 0, int(.004 * SR)) * 1.4   # nib lands
    return x * .32 * min(1.3, z ** .5)
def tap(z=1.):
    n = int(.03 * SR); x = bp(rng.standard_normal(n), 1800, 6000) * dec(.03, .004) * 1.2
    return x * .3 * min(1.3, z ** .5)

# ───────── other foley
def ring(fs, taus, amps, d):
    x = np.zeros(int(d * SR)); t = tt(d)
    for f, ta, am in zip(fs, taus, amps): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / ta) * am
    return x
def magnet(big=0):
    d = .5; x = np.zeros(int(d * SR))
    c = bp(rng.standard_normal(int(.005 * SR)), 2000, 9000) * np.linspace(1, 0, int(.005 * SR)) * 1.5; x[:len(c)] += c
    x += ring([830, 1370, 2210, 3120], [.07, .05, .035, .02], [.35, .25, .15, .08], d)   # steel face of the board
    x += ring([140 + 30 * big], [.09 + .06 * big], [.9 + .6 * big], d) * .9          # board body thump
    return x * (.55 + .35 * big)
def magnet_off():
    d = .35; x = lp(rng.standard_normal(int(d * SR)), 1800) * np.minimum(1, tt(d) / .15) * dec(d, .1) * .25
    x[:int(.004 * SR)] += bp(rng.standard_normal(int(.004 * SR)), 2500, 8000) * .8
    return x
def cap_pop():
    d = .25; t = tt(d); x = np.zeros(len(t))
    sl = bp(rng.standard_normal(int(.07 * SR)), 1200, 5000) * np.linspace(.2, 1, int(.07 * SR)) * .35; x[:len(sl)] += sl   # cap sliding off
    i = int(.07 * SR); p = ring([1750, 3400], [.03, .012], [.8, .3], d - .07); x[i:i + len(p)] += p
    x[i:i + 60] += rng.standard_normal(60) * .9
    return x * .6
def cap_on():
    d = .2; x = np.zeros(int(d * SR))
    for k, o in enumerate([0, .045]):
        i = int(o * SR); c = bp(rng.standard_normal(int(.006 * SR)), 2500, 9000) * np.linspace(1, 0, int(.006 * SR)); x[i:i + len(c)] += c * (1 - .4 * k)
        r = ring([2600], [.015], [.4], .06); x[i:i + len(r)] += r
    return x * .7
def eraser(d, rewind=False):
    n = int(d * SR); t = tt(d)
    base = bp(rng.standard_normal(n), 250, 2600) * .6 + bp(rng.standard_normal(n), 2500, 6000) * .15
    if rewind: mod = .75 + .25 * np.sin(2 * np.pi * 9 * t)
    else: mod = .45 + .55 * np.abs(np.sin(np.pi * t / d * 7))            # zig-zag strokes
    a = np.minimum(1, t / .04) * np.minimum(1, (d - t) / .06)
    return base * mod * a * .5
def plop():
    d = .9; t = tt(d); x = np.zeros(len(t))
    f = 900 * np.exp(-t / .05) + 240; x += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .07) * .8
    x += bp(rng.standard_normal(len(t)), 900, 6000) * np.exp(-t / .12) * .35
    for k in range(5):                                   # droplets
        o = int(rng.uniform(.12, .6) * SR); dd = .05; fb = rng.uniform(1400, 3200)
        b = np.sin(2 * np.pi * np.cumsum(fb * (1 + tt(dd) * 8)) / SR) * dec(dd, .015) * .25; x[o:o + len(b)] += b[:len(x) - o]
    return x * .8
def tray_clack(v=1.):
    d = .6; x = np.zeros(int(d * SR))
    for k, (o, g) in enumerate([(0, 1), (.075, .45), (.13, .2)]):     # plastic bounces
        i = int(o * SR); c = bp(rng.standard_normal(int(.008 * SR)), 1200, 6000) * np.linspace(1, 0, int(.008 * SR)) * g
        x[i:i + len(c)] += c; r = ring([620, 1180, 2350], [.05, .04, .03], [.4, .3, .15], .2) * g; x[i:i + len(r)] += r
    return x * .7 * v
def thud(v=1.):
    d = .4; x = ring([95, 180], [.08, .05], [1, .4], d) + lp(rng.standard_normal(int(d * SR)), 600) * dec(d, .03) * .5
    return x * .7 * v
def whoosh(d, v=1.):
    n = int(d * SR); t = tt(d); sh = np.sin(np.pi * t / d) ** 2
    x = bp(rng.standard_normal(n), 300, 2400) * sh
    return x * .35 * v
def clock_tick(k):
    d = .25; x = bp(rng.standard_normal(int(.004 * SR)), 3000, 9000) * 1.2
    y = np.zeros(int(d * SR)); y[:len(x)] += x
    y += ring([1250 if k % 2 else 1480, 2900], [.018, .01], [.35, .15], d)
    return y * .22

def chime():
    d = .35; t = tt(d); return ((np.sin(2*np.pi*2637*t) * .5 + np.sin(2*np.pi*3951*t) * .25) * np.exp(-t / .09) * .35).astype(np.float32)

def put(buf, x, t, g=1., pan=0.):
    if t < 0 or t >= DUR: return
    add(buf, np.asarray(x, np.float32), t, g, pan)

VO = {e['id']: e['t'] + OFF for e in E if e['type'] == 'vo'}; VO['v01'] = 0.7
def wt(id, w, which=1):
    for x in words[id]:
        if x[0].lower().strip('.,:?').startswith(w): return VO[id] + x[which]
    raise KeyError(w)

# ───────── board foley: every stroke, eraser, magnet
for e in E:
    ty, t = e['type'], e['t'] + OFF; pan = e.get('pan', 0); z = e.get('z', 1); off = db(-9) if e.get('on', 1) == 0 else 1
    if ty in ('stroke', 'write', 'dash'): put(fol, marker(e['dur'], e['len'], ty, e.get('pen'), z), t, off * (.8 if ty == 'write' else 1.), pan)
    elif ty == 'tap': put(fol, tap(z), t, off, pan)
    elif ty == 'magnet': put(fol, magnet(0), t, 1.1, -.05)
    elif ty == 'erase': put(fol, eraser(e['dur']), t, 1.1, .1)
by_pen = {}
for e in E:
    if e['type'] in ('stroke', 'write', 'dash', 'tap'): by_pen.setdefault(e['pen'], []).append(e)
for pen, L in by_pen.items():
    L.sort(key=lambda e: e['t'])
    for a, b in zip(L, L[1:]):
        if b['t'] - (a['t'] + a['dur']) > .75:
            put(fol, whoosh(.38, .35), a['t'] + a['dur'] + OFF, 1, .5); put(fol, whoosh(.42, .45), b['t'] - .42 + OFF, 1, .4)
    put(fol, whoosh(.42, .45), L[0]['t'] - .42 + OFF, 1, .4)
# camera moves between regions (the pen leads: a soft air pass), and the final pull-back
for e in E:
    if e['type'] == 'camMove': put(fol, whoosh(1.1, .5), e['t'] + OFF, 1, 0)
    if e['type'] == 'colour' and e['t'] - globals().get('_lc', -9) > 2.5: put(fol, chime(), e['t'] + OFF + .1, .6, .2); _lc = e['t']
put(fol, whoosh(2.6, .55), OFF + BDUR - 2.7, 1, 0)
# intro (toon): title pops, ledger thump, colour wipe
from core.audio import sfx
for t0 in (1.2, 2.3, 4.2): put(fol, sfx.pop(.9), t0, 1, -.2)
put(fol, sfx.thump(.5, 90), 0.45, 1, .2)
put(fol, whoosh(1.4, .8), 6.1, 1, 0)

# ───────── room tone
room_tone = lp(rng.standard_normal(NS), 900) * .010 + lp(rng.standard_normal(NS), 180) * .012
room[:, 0] += room_tone; room[:, 1] += np.roll(room_tone, 311)
room = S.room(room, size=.35, mix=.25)

# ───────── VO
vo_mono = np.zeros(NS, np.float32)
for id, t in VO.items():
    y, sr = sf.read(os.path.join(BOARD, 'voices', id + '.wav'))
    y = soxr.resample(y.astype(np.float32), sr, SR); i = int(t * SR); vo_mono[i:i + len(y)] += y[:NS - i]
vo_mono = hp(vo_mono, 70); vo_mono = compress(vo_mono / (np.abs(vo_mono).max() + 1e-9) * .8, thr=.2, ratio=3.0, att=.004, rel=.1)
vo[:, 0] = vo_mono; vo[:, 1] = vo_mono
vo = vo * .85 + S.room(vo, size=.2, mix=.1) * .15

# ───────── score (synthesised): cool-jazz combo in the intro, then minimal plucked/marimba layers that enter section by section
mus = np.zeros((NS, 2), np.float32)
def note(f, d, kind, v=.6, t0=0., pan=0.):
    n = int(d * SR); t = np.arange(n) / SR
    if kind == 'marimba': x = np.sin(2*np.pi*f*t)*np.exp(-t/.22) + .35*np.sin(2*np.pi*f*4*t)*np.exp(-t/.035) + .1*np.sin(2*np.pi*f*10*t)*np.exp(-t/.01)
    elif kind == 'bass': x = (np.sin(2*np.pi*f*t) + .45*np.sin(2*np.pi*f*2*t) + .15*np.sin(2*np.pi*f*3*t))*np.exp(-t/.32)
    elif kind == 'glock': x = np.sin(2*np.pi*f*t)*np.exp(-t/.7) + .3*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.25) + .12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.08)
    elif kind == 'vibes': x = (np.sin(2*np.pi*f*t)*(1+.18*np.sin(2*np.pi*5*t)) + .12*np.sin(2*np.pi*f*4*t))*np.exp(-t/1.1)
    elif kind == 'wood': x = bp(rng.standard_normal(n), 900, 2600)*np.exp(-t/.02)*3 + np.sin(2*np.pi*f*t)*np.exp(-t/.025)
    x = x * np.minimum(1, t/.004) * np.minimum(1, (d - t)/.01)
    add(mus, (x*v).astype(np.float32), t0, 1., pan)
def brush(t0, v=.25):
    n = int(.22*SR); t = np.arange(n)/SR
    add(mus, (bp(rng.standard_normal(n), 3000, 9000)*np.sin(np.pi*np.minimum(1, t/.22))**2*v).astype(np.float32), t0, 1., .25)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def midi(name): return NM[name[:-1]] + 12 * (int(name[-1]) + 1)
# intro: 92 bpm walking bass, vibes stabs, brushes on 2 and 4; stops at the wipe
IB = 60 / 92; walk = [('D2','F#2','A2','F#2'), ('E2','G2','B2','G2'), ('A1','C#2','E2','C#2'), ('D2','A2','F#2','A2')]
vib = [('F#4','A4','C#5'), ('G4','B4','D5'), ('E4','G4','C#5'), ('F#4','A4','C#5')]
tt0 = 0.2
for bar in range(3):
    for q in range(4):
        t = tt0 + (bar*4 + q)*IB
        if t > 6.3: break
        note(mf(midi(walk[bar % 4][q])), IB*.9, 'bass', .55, t, -.1)
        if q % 2 == 1: brush(t + .0, .22)
        if q % 2 == 0 and bar > 0 or (bar == 0 and q == 2):
            for p in vib[bar % 4]: note(mf(midi(p)), 1.0, 'vibes', .12, t + .01, .2)
for t0, p in ((1.2, 'D6'), (2.3, 'A5'), (4.2, 'F#6')): note(mf(midi(p)), .9, 'glock', .22, t0, .2)
# board: layers per section, 92 bpm, chords D A Bm G, one bar each; marimba figure r 5 8 5 10 5 8 5
BB = 60 / 92; PROG = [('D', 'D', 'F#', 'A'), ('A', 'A', 'C#', 'E'), ('Bm', 'B', 'D', 'F#'), ('G', 'G', 'B', 'D')]
ROOT = {'D': 'D2', 'A': 'A1', 'Bm': 'B1', 'G': 'G1'}
sec = {'A': VO['v02'] - .3, 'B': VO['v04'] - 1.0, 'C': VO['v06'] - 1.0, 'D': VO['v08'] - 1.0, 'E': VO['v10'] - 1.0, 'F': VO['v12'] - 1.0, 'G': VO['v14'] - 1.0}
stop = wt('v14', 'sums', 1) - .7
bars = int((stop - sec['A']) / (4 * BB)) + 1
for bar in range(bars):
    t = sec['A'] + bar * 4 * BB; ch = PROG[bar % 4]; r = midi(ROOT[ch[0]]); tones = [midi(x + '4') for x in ch[1:]]
    for i in range(1, 3): tones[i] = tones[i] if tones[i] > tones[0] else tones[i] + 12
    if t >= stop: break
    if t >= sec['A']:
        note(mf(r), 1.2, 'bass', .5, t, -.1)                               # a root note per bar
        if t >= sec['B'] - .5: note(mf(r + 12), .6, 'bass', .35, t + 2 * BB, .05)
    if t >= sec['B'] - .5:
        fig = [tones[0], tones[2], tones[0] + 12, tones[2], tones[1] + 12, tones[2], tones[0] + 12, tones[2]]
        for i, m in enumerate(fig):
            if t + i * BB / 2 < stop: note(mf(m), .3, 'marimba', .22 if i % 2 == 0 else .16, t + i * BB / 2, -.15)
    if t >= sec['C'] - .5:
        for i in range(4):
            if t + i * BB < stop: note(900 if i % 2 == 0 else 700, .1, 'wood', .10, t + i * BB, .3)
    if t >= sec['D'] - .5 and bar % 2 == 0:
        for k, m in enumerate([tones[0] + 24, tones[2] + 12, tones[1] + 24]): note(mf(m), .8, 'glock', .13, t + k * BB, .25)
    if t >= sec['F'] - .5:
        for k in (1, 3): note(mf(r + 7 + 12), .4, 'bass', .22, t + k * BB, .1)
# the closing: one glockenspiel note on the circled zero
note(mf(midi('D6')), 1.8, 'glock', .30, wt('v14', 'themselves', 2) - .15, .1)
note(mf(midi('A5')), 1.8, 'glock', .22, wt('v14', 'themselves', 2) - .15, .1)
# duck the score under speech
env = np.abs(vo_mono); win = int(.05 * SR); env = np.convolve(env, np.ones(win) / win, 'same'); on = (env > .02).astype(np.float32)
att, rel = int(.06 * SR), int(.35 * SR); dk = np.zeros(NS, np.float32); g = 0.
for j in range(0, NS, 240):
    tgt = on[j]; g += (tgt - g) * (240 / att if tgt > g else 240 / rel); dk[j:j + 240] = g
mus = mus * (1 - (1 - db(-9)) * dk)[:, None]

# ───────── balance by RMS: VO on top, score ~7 dB under, foley in between
def rms(x): return float(np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-4] ** 2))) if np.any(np.abs(x) > 1e-4) else 1.
vo_r, mu_r, fo_r = rms(vo), rms(mus), rms(fol)
mix = vo + mus * (vo_r / mu_r) * db(-7.5) + fol * (vo_r / fo_r) * db(-11) + room
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('rms vo/music/foley', round(20*np.log10(vo_r), 1), round(20*np.log10(mu_r), 1), round(20*np.log10(fo_r), 1), 'peak', float(np.abs(mix).max()), 'dur', DUR)

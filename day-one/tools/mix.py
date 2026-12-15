"""Day One: voice + foley + score -> out/mix.wav (film time, 48 kHz stereo).
Voice: voice/voice.wav (already on the master timeline). Page foley: out/events.json (one event per stroke).
Toon foley and the score are written here from the same timeline anchors the pictures use."""
import sys, os, json, numpy as np, soundfile as sf, soxr
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit
from core.audio import sampler as S
from core.audio import sfx
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
TL = json.load(open(ROOT + 'timeline.json')); EVJ = json.load(open(ROOT + 'out/events.json')); EV = EVJ['ev']
DUR = float(TL['end']); NS = int((DUR + 1) * SR)
A1E = TL['acts']['1'][1] + 1.5; A3S = TL['acts']['3'][0] - 2.2
rng = np.random.default_rng(23)
tt = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)
dec = lambda d, tau: np.exp(-tt(d) / tau)
def norm(s): return ''.join(c for c in s.lower() if c.isalnum() or c == '$')
def wt(id, key, n=0):
    L = [l for l in TL['lines'] if l['id'] == id][0]; k = 0
    for w, a, b in L['words']:
        if norm(w).startswith(norm(key)):
            if k == n: return a
            k += 1
    raise KeyError((id, key))
ls = lambda id: [l for l in TL['lines'] if l['id'] == id][0]['t0']
fol = np.zeros((NS, 2), np.float32); room = np.zeros((NS, 2), np.float32)
def put(buf, x, t, g=1., pan=0.):
    if 0 <= t < DUR: add(buf, np.asarray(x, np.float32), t, g, pan)
def ring(fs, taus, amps, d):
    x = np.zeros(int(d * SR)); t = tt(d)
    for f, ta, am in zip(fs, taus, amps): x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / ta) * am
    return x
def whoosh(d, v=1., lo=300, hi=2400):
    n = int(d * SR); t = tt(d); sh = np.sin(np.pi * t / d) ** 2
    return bp(rng.standard_normal(n), lo, hi) * sh * .35 * v
def paper(d=.35, v=1.):                      # a paper swish / rustle
    n = int(d * SR); t = tt(d); env = np.sin(np.pi * t / d) ** 1.5
    x = bp(rng.standard_normal(n), 1500, 7000) * env * (.6 + .4 * (rng.random(n) < .2))
    return x * .3 * v
def thump(v=1., f=95):
    d = .4; return (ring([f, f * 1.9], [.09, .05], [1, .4], d) + lp(rng.standard_normal(int(d * SR)), 600) * dec(d, .03) * .5) * .7 * v
def step(v=1.):
    d = .14; return (ring([140, 260], [.03, .02], [1, .4], d) + bp(rng.standard_normal(int(d * SR)), 600, 3000) * dec(d, .01) * .4) * .35 * v
def chime(f=2637, v=1.):
    d = .5; t = tt(d); return ((np.sin(2 * np.pi * f * t) * .5 + np.sin(2 * np.pi * f * 1.5 * t) * .25) * np.exp(-t / .16) * .3 * v)
def tickc(v=1.):
    d = .25; x = np.zeros(int(d * SR)); c = bp(rng.standard_normal(int(.004 * SR)), 2500, 8000) * 1.0; x[:len(c)] += c
    return (x + ring([2200, 3300], [.05, .03], [.5, .25], d)) * .3 * v

# ───────── voice
y, sr = sf.read(ROOT + 'voice/voice.wav'); y = soxr.resample(y.astype(np.float32), sr, SR)
vo_mono = np.zeros(NS, np.float32); vo_mono[:min(NS, len(y))] = y[:NS]
vo_mono = hp(vo_mono, 70); vo_mono = compress(vo_mono / (np.abs(vo_mono).max() + 1e-9) * .8, thr=.2, ratio=3.0, att=.004, rel=.1)
vo = np.stack([vo_mono, vo_mono], 1); vo = vo * .88 + S.room(vo, size=.2, mix=.1) * .12

# ───────── page foley: every stroke (pen / writing / marker), from events.json
def smooth(x, sec): k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')
def activity(kind):
    a = np.zeros(NS); pw = np.zeros(NS)
    for e in EV:
        if e['type'] != kind: continue
        i0 = int(e['t'] * SR); i1 = min(NS, int((e['t'] + max(e['d'], .03)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(.012 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    return smooth(1 - np.exp(-a * .9), .02), smooth(pan, .02)
def scratch_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(NS), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(NS)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * g)
def wobble(rate, seed):
    r = np.random.default_rng(seed); ph = np.cumsum(rate * (1 + .35 * lp(r.standard_normal(NS), 3, 1) * 8) / SR) * 2 * np.pi
    return .55 + .45 * np.abs(np.sin(ph))
def pan_st(x, pan): th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
pen = np.zeros((NS, 2))
for kind, (lo, hi, gh, dep, rate, pw, g, sd) in {'pen': (2400, 6500, 900, .85, 6, 1., .14, 1), 'write': (2000, 6000, 700, .9, 11, 1.5, .17, 3), 'marker': (700, 3200, 300, .6, 14, 2., .14, 5)}.items():
    lv, pn = activity(kind); pen += pan_st(scratch_noise(lo, hi, gh, dep, sd) * wobble(rate, sd + 1) ** pw * lv, pn * .6) * g
for e in EV:
    if e['type'] in ('pen', 'write') and e['d'] >= .12: put(pen, hp(sfx.click(pitch=.55 + rng.random() * .2, v=1.0), 1500) * .04, e['t'], 1., e.get('pan', 0) * .6)
fol += pen.astype(np.float32)
# page camera moves: paper and air
for key, g in (('p4', .6), ('p6', .6), ('p10', 1.0), ('p13', .6), ('p16', .6)): put(fol, lp(whoosh(.9, 1.), 3000) * .22 * g, ls(key) - .2, 1., .2)
pull = wt('p16', 'sixty') + 2.6; put(fol, lp(whoosh(1.8, 1.), 2500) * .3, pull, 1., 0.)
put(fol, lp(whoosh(.7, 1.), 2500) * .2, A1E + .15, 1., -.1)

# ───────── toon foley
tS = wt('a2', 'Amazing', 1) - .1; tH = wt('a3', 'hundred') - .2; tIn = ls('a3') - .9
put(fol, paper(.5, 1.), .35, 1., -.1); put(fol, paper(.4, .5), 1.0, 1., 0.)
for i in range(14): put(fol, tickc(.3) * .4, 1.6 + i * .14, 1., 0.)                       # the stool sketched on the plan
put(fol, lp(whoosh(.9, 1.), 2500) * .5, 5.85, 1., 0.); put(fol, lp(whoosh(.9, 1.), 3000) * .5, 6.45, 1., 0.)
put(fol, sfx.pop(.9) * .9, tS + .1, 1., -.2); put(fol, thump(.8), tS + .12, 1., -.1)
for i in range(5): put(fol, chime(2093 * (1 + .12 * i), .5), tS + .15 + .1 * i, 1., -.5 + .25 * i)
for k in range(16): put(fol, step(.7 if k % 2 else .55), tIn + .1 + k * .17, 1., .5); put(fol, step(.55 if k % 2 else .42), tIn + .5 + k * .17, 1., .6)
put(fol, paper(.4, .9), tH - .6, 1., .1); put(fol, thump(.5, 140), tH, 1., .1)
put(fol, sfx.pop(1.0), tH + .25, 1., .1)
for i in range(8): put(fol, chime(2349 * (1 + .09 * i), .4), tH + .25 + .08 * i, 1., -.6 + .17 * i)
put(fol, lp(whoosh(1.5, 1.), 3000) * .6, A1E - 1.9, 1., 0.)
# act 3
put(fol, lp(whoosh(1.5, 1.), 3000) * .6, A3S + .1, 1., 0.)
tA = ls('b1')
for k in range(26): put(fol, step(.55 + .15 * (k % 2)), tA + .6 + k * .2, 1., -.5 + .02 * k)
cuts = [ls('b2') - 1.1, ls('b3') - .7, ls('b4') - .5, ls('b5') - .4, ls('b6') - .7]
for c in cuts: put(fol, lp(whoosh(1.0, 1.), 3500) * .55, c - .5, 1., 0.)
tPush = wt('b2', 'So'); bw = wt('b2', 'bank')
put(fol, sfx.pop(.7) * .6, bw, 1., .3); put(fol, paper(.5, 1.), tPush + .5, 1., -.1); put(fol, paper(.4, .9), tPush + 1.5, 1., .1)
tA1, tB2, tCb = wt('b3', 'Forty'), wt('b3', 'Sixty'), wt('b3', 'Both')
put(fol, paper(.35, .7), tA1 - .6, 1., .3); put(fol, paper(.3, .6), tB2 - .5, 1., .3)
for tk in (tA1 + 1.7, tB2 + 1.5): put(fol, tickc(1.), tk + .1, 1., .3); put(fol, chime(3136, .5), tk + .2, 1., .3)
put(fol, sfx.pop(.9), tCb + .9, 1., 0.)
tD = ls('b4'); tSt = wt('b4', 'green') + .2
put(fol, sfx.pop(.7) * .6, tD - .4, 1., 0.)
put(fol, thump(1.5, 80), tSt + .05, 1., 0.); put(fol, ring([180, 360], [.12, .08], [.6, .3], .5) * .5, tSt + .05, 1., 0.)
for i in range(8): put(fol, chime(2349 * (1 + .09 * i), .55), tSt + .15 + .08 * i, 1., -.6 + .17 * i)
put(fol, sfx.pop(.9), wt('b4', 'supported'), 1., 0.)
tAsk = wt('b5', 'ask'); tBec = wt('b5', 'because'); tStr = wt('b5', 'stronger'); tCop = wt('b5', 'copy')
put(fol, sfx.pop(.8) * .7, ls('b5') - .3, 1., .4)
put(fol, lp(whoosh(1.5, 1.), 3500) * .45, tAsk, 1., -.2); put(fol, lp(whoosh(1.7, 1.), 3500) * .45, tBec + .4, 1., .2)
put(fol, sfx.pop(.9), tStr - .2, 1., 0.); put(fol, chime(3136, .7), tStr + .2, 1., 0.); put(fol, sfx.pop(.6) * .7, tCop, 1., .3)
tw = ls('b6'); tOp = wt('b6', 'opinion'); tHand = wt('b6', 'hands')
for i in range(30): put(fol, tickc(.25) * .5, tw + .3 + i * .11, 1., .2)                  # the pen on the report
put(fol, paper(.5, 1.), tHand - .2, 1., 0.); put(fol, paper(.4, .8), tHand + .5, 1., -.1)
put(fol, chime(3136, .7), tOp + .4, 1., 0.)
for i in range(8): put(fol, chime(2349 * (1 + .09 * i), .45), tHand + 1.2 + .08 * i, 1., -.6 + .17 * i)

# ───────── room tone: warm, very quiet; the page act is just paper air
rt = lp(rng.standard_normal(NS), 900) * .010 + lp(rng.standard_normal(NS), 180) * .012
room[:, 0] += rt; room[:, 1] += np.roll(rt, 311)
room = S.room(room, size=.35, mix=.25)

# ───────── score: cool-jazz combo in the toon acts, marimba and pizzicato on the page. 84 bpm, D major.
mus = np.zeros((NS, 2), np.float32)
def note(f, d, kind, v=.6, t0=0., pan=0.):
    n = int(d * SR); t = np.arange(n) / SR
    if kind == 'marimba': x = np.sin(2*np.pi*f*t)*np.exp(-t/.22) + .35*np.sin(2*np.pi*f*4*t)*np.exp(-t/.035) + .1*np.sin(2*np.pi*f*10*t)*np.exp(-t/.01)
    elif kind == 'bass': x = (np.sin(2*np.pi*f*t) + .45*np.sin(2*np.pi*f*2*t) + .15*np.sin(2*np.pi*f*3*t))*np.exp(-t/.32)
    elif kind == 'glock': x = np.sin(2*np.pi*f*t)*np.exp(-t/.7) + .3*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.25) + .12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.08)
    elif kind == 'vibes': x = (np.sin(2*np.pi*f*t)*(1+.18*np.sin(2*np.pi*5*t)) + .12*np.sin(2*np.pi*f*4*t))*np.exp(-t/1.1)
    elif kind == 'kalimba': x = np.sin(2*np.pi*f*t)*np.exp(-t/.5) + .25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.06)
    elif kind == 'pizz': x = (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*2*t))*np.exp(-t/.12)
    elif kind == 'wood': x = bp(rng.standard_normal(n), 900, 2600)*np.exp(-t/.02)*3 + np.sin(2*np.pi*f*t)*np.exp(-t/.025)
    x = x * np.minimum(1, t/.004) * np.minimum(1, (d - t)/.01)
    add(mus, (x*v).astype(np.float32), t0, 1., pan)
def brush(t0, v=.25):
    n = int(.22*SR); t = np.arange(n)/SR
    add(mus, (bp(rng.standard_normal(n), 3000, 9000)*np.sin(np.pi*np.minimum(1, t/.22))**2*v).astype(np.float32), t0, 1., .25)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NM = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def midi(name): return NM[name[:-1]] + 12 * (int(name[-1]) + 1)
B = 60 / 84
PROG = [('D', 'D2', ['F#4', 'A4', 'C#5']), ('Bm', 'B1', ['D4', 'F#4', 'A4']), ('Em', 'E2', ['G4', 'B4', 'D5']), ('A', 'A1', ['E4', 'G4', 'C#5'])]
def combo(t_a, t_b, vib_v=.10, walk_v=.5, brush_v=.2):          # cool-jazz: walking bass, vibes stabs, brushes on 2 and 4
    bar = 0
    while True:
        t = t_a + bar * 4 * B
        if t >= t_b: break
        name, root, tones = PROG[bar % 4]; r = midi(root)
        for q in range(4):
            tq = t + q * B
            if tq >= t_b: break
            step_ = [0, 7, 12, 7][q] if name in ('D', 'A') else [0, 7, 10, 7][q]
            note(mf(r + step_), B * .9, 'bass', walk_v, tq, -.1)
            if q % 2 == 1: brush(tq, brush_v)
            if q in (0, 2) and bar > 0:
                for p in tones: note(mf(midi(p)), .9, 'vibes', vib_v, tq + .02 + (B * .5 if q == 2 else 0), .2)
        bar += 1
def page_music(t_a, t_b, secs):          # marimba figure + pizzicato + kalimba + glock, layered by section
    bar = 0
    while True:
        t = t_a + bar * 4 * B
        if t >= t_b: break
        name, root, tones = PROG[bar % 4]; r = midi(root); tn = [midi(x) for x in tones]
        note(mf(r), 1.2, 'bass', .45, t, -.1)
        if t >= secs[1]:
            fig = [tn[0], tn[2], tn[0] + 12, tn[2], tn[1] + 12, tn[2], tn[0] + 12, tn[2]]
            for i, m in enumerate(fig):
                if t + i * B / 2 < t_b: note(mf(m), .3, 'marimba', .2 if i % 2 == 0 else .15, t + i * B / 2, -.15)
        if t >= secs[2]:
            for k in (1, 3): note(mf(r + 19), .25, 'pizz', .2, t + k * B, .1)
        if t >= secs[3]:
            for i, m in enumerate([tn[0] + 24, tn[2] + 12, tn[1] + 24]):
                if t + i * B < t_b: note(mf(m), .8, 'kalimba', .13, t + i * B, .25)
        if t >= secs[4] and bar % 2 == 0:
            for k, m in enumerate([tn[0] + 24, tn[1] + 24]): note(mf(m), .9, 'glock', .1, t + k * 2 * B, .3)
        bar += 1
# act 1: combo enters under the first line, drops out for the iris, returns for the investors, resolves on the coin
combo(1.0, 5.7, .09, .45, .18); combo(7.0, A1E - 1.4, .09, .5, .2)
for p, t0 in (('D6', tS + .2), ('A5', tS + .5), ('F#6', tH + .3)): note(mf(midi(p)), 1.2, 'glock', .22, t0, .2)
for p in ('D4', 'F#4', 'A4', 'C#5'): note(mf(midi(p)), 2.2, 'vibes', .12, tH + .25, .15)
# the page: first seconds are pen only; marimba arrives with the bank, layers enter block by block
P0 = ls('p1') + 1.0
page_music(P0, pull + .6, [0, ls('p2'), ls('p4'), ls('p6'), ls('p10')])
for p in ('D4', 'F#4', 'A4', 'D5'): note(mf(midi(p)), 3.0, 'vibes', .13, pull + .8, .1)
note(mf(midi('D6')), 2.4, 'glock', .22, pull + 1.0, .1)
# act 3: the combo, quiet, until the silence before the tick; then glock; the report ends in one vibes chord
combo(A3S + 1.8, tD - 1.0, .08, .42, .16)
combo(tSt + 1.5, tw - .5, .08, .4, .15)
for p in ('D5', 'A5'): note(mf(midi(p)), 1.6, 'glock', .26, tSt + .15, .1)
combo(tw + .2, tHand + .6, .07, .35, .13)
for p in ('D4', 'F#4', 'A4', 'D5'): note(mf(midi(p)), 4.0, 'vibes', .14, tHand + 1.0, .1)
for p, t0 in (('D6', tHand + 1.1), ('A5', tHand + 1.4), ('F#6', tHand + 1.8)): note(mf(midi(p)), 2.0, 'glock', .2, t0, .2)
# duck the score under speech
env = np.abs(vo_mono); win = int(.05 * SR); env = np.convolve(env, np.ones(win) / win, 'same'); on = (env > .02).astype(np.float32)
att, rel = int(.06 * SR), int(.35 * SR); dk = np.zeros(NS, np.float32); g = 0.
for j in range(0, NS, 240):
    tg = on[j]; g += (tg - g) * (240 / att if tg > g else 240 / rel); dk[j:j + 240] = g
mus = mus * (1 - (1 - db(-9)) * dk)[:, None]

# ───────── balance by RMS: voice on top, score about 8 dB under, foley in between
def rms(x): return float(np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-4] ** 2))) if np.any(np.abs(x) > 1e-4) else 1.
vo_r, mu_r, fo_r = rms(vo), rms(mus), rms(fol)
mix = vo + mus * (vo_r / mu_r) * db(-8) + fol * (vo_r / fo_r) * db(-11) + room
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
os.makedirs(ROOT + 'out', exist_ok=True)
sf.write(ROOT + 'out/mix.wav', mix[:int(DUR * SR)].astype(np.float32), SR)
print('rms vo/music/foley', round(20 * np.log10(vo_r), 1), round(20 * np.log10(mu_r), 1), round(20 * np.log10(fo_r), 1), 'peak', float(np.abs(mix).max()), 'dur', DUR)

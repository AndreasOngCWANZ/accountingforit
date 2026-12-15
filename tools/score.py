"""Series background music (approved by Andreas, 2026-12-15): Day One's groove, made faint.

Same score as day-one/tools/mix.py: 84 bpm, D major, chords D - Bm - Em - A.
  story (toon) scenes: cool-jazz combo, walking bass, vibes stabs, brushes on 2 and 4,
                       ending on a soft vibes chord before the scene gap.
  page (sketchnote) scenes: bass, then a marimba figure, then pizzicato, kalimba and glock, a layer per bar.
Changes from Day One, asked for by Andreas:
  - page music 10 dB lower than the story music;
  - high pitches tamed: pizzicato, kalimba and glock an octave lower, bright overtones removed,
    page music low-passed at 2.5 kHz, all music at 6 kHz.
Mix: music ducks 8 dB under speech (0.25 s attack, 0.9 s release). Under speech the story music sits
about 15 dB below the narration and the page music about 31 dB below. Final file -14 LUFS (mux.sh).
Fully synthesised here (numpy, scipy): no samples, no third-party recordings.

Use as a module:
    from score import Score, mix_under
    sc = Score(dur); sc.story(t0, t1); sc.page(t0, t1); music = sc.render()
    mix = mix_under(voice_stereo, music, sc)
or from the command line, to put the music under an already mixed scene audio file:
    python tools/score.py in.wav out.wav --story 0:12.6 --page 16:36.9
"""
import sys, argparse, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
BPM = 84; B = 60 / BPM
PAGE_DB = -10          # page music relative to story music
DUCK_DB = -8           # extra dip while the narrator speaks
STORY_DB = -7.0        # story music (before ducking) relative to the narration's speech RMS; about -15 under speech once ducked
NM = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
PROG = [('D', 'D2', ['F#4', 'A4', 'C#5']), ('Bm', 'B1', ['D4', 'F#4', 'A4']),
        ('Em', 'E2', ['G4', 'B4', 'D5']), ('A', 'A1', ['E4', 'G4', 'C#5'])]
db = lambda x: 10 ** (x / 20)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def midi(name): return NM[name[:-1]] + 12 * (int(name[-1]) + 1)
def _f(kind, f, x, axis=0): return sosfilt(butter(2, f, kind, fs=SR, output='sos'), x, axis=axis)


class Score:
    def __init__(self, dur, seed=23):
        self.dur = dur; self.NS = int(dur * SR)
        self.st = np.zeros((self.NS, 2)); self.pg = np.zeros((self.NS, 2))
        self.rng = np.random.default_rng(seed); self.sections = []

    def _add(self, buf, x, t0, pan=0.):
        i = int(t0 * SR)
        if i >= self.NS or i < 0: return
        x = x[:self.NS - i]; th = (pan + 1) * np.pi / 4
        buf[i:i + len(x), 0] += x * np.cos(th); buf[i:i + len(x), 1] += x * np.sin(th)

    def _note(self, buf, f, d, kind, v, t0, pan=0.):
        n = int(d * SR); t = np.arange(n) / SR; s = lambda k: np.sin(2 * np.pi * f * k * t)
        if kind == 'marimba': x = s(1) * np.exp(-t / .22) + .15 * s(4) * np.exp(-t / .03)
        elif kind == 'bass': x = (s(1) + .45 * s(2) + .15 * s(3)) * np.exp(-t / .32)
        elif kind == 'glock': x = s(1) * np.exp(-t / .7) + .12 * s(2.76) * np.exp(-t / .2)
        elif kind == 'vibes': x = (s(1) * (1 + .18 * np.sin(2 * np.pi * 5 * t)) + .12 * s(4)) * np.exp(-t / 1.1)
        elif kind == 'kalimba': x = s(1) * np.exp(-t / .5) + .08 * s(5.4) * np.exp(-t / .04)
        elif kind == 'pizz': x = (s(1) + .5 * s(2)) * np.exp(-t / .12)
        x = x * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .01)
        self._add(buf, x * v, t0, pan)

    def _brush(self, t0, v):
        n = int(.22 * SR); t = np.arange(n) / SR
        x = sosfilt(butter(2, [3000, 9000], 'band', fs=SR, output='sos'), self.rng.standard_normal(n))
        self._add(self.st, x * np.sin(np.pi * np.minimum(1, t / .22)) ** 2 * v, t0, .25)

    def story(self, t_a, t_b, vib_v=.09, walk_v=.5, brush_v=.2):
        """Jazz combo from t_a; it stops a second before t_b and rings out on a vibes chord."""
        end = t_b - 1.0; bar = 0
        while t_a + bar * 4 * B < end:
            t = t_a + bar * 4 * B; name, root, tones = PROG[bar % 4]; r = midi(root)
            for q in range(4):
                tq = t + q * B
                if tq >= end: break
                step = [0, 7, 12, 7][q] if name in ('D', 'A') else [0, 7, 10, 7][q]
                self._note(self.st, mf(r + step), B * .9, 'bass', walk_v, tq, -.1)
                if q % 2 == 1: self._brush(tq, brush_v)
                if q in (0, 2) and bar > 0:
                    for p in tones: self._note(self.st, mf(midi(p)), .9, 'vibes', vib_v, tq + .02 + (B * .5 if q == 2 else 0), .2)
            bar += 1
        for p in ('D4', 'F#4', 'A4', 'D5'): self._note(self.st, mf(midi(p)), 3.0, 'vibes', .12, t_b - .9, .1)
        self.sections.append(('story', t_a, t_b))

    def page(self, t_a, t_b):
        """Bass first; marimba after one bar, then pizzicato, kalimba and glock a bar apart."""
        secs = [t_a + k * 4 * B for k in range(5)]; bar = 0
        while t_a + bar * 4 * B < t_b:
            t = t_a + bar * 4 * B; name, root, tones = PROG[bar % 4]; r = midi(root); tn = [midi(x) for x in tones]
            self._note(self.pg, mf(r), 1.2, 'bass', .45, t, -.1)
            if t >= secs[1]:
                fig = [tn[0], tn[2], tn[0] + 12, tn[2], tn[1], tn[2], tn[0] + 12, tn[2]]
                for i, m in enumerate(fig):
                    if t + i * B / 2 < t_b: self._note(self.pg, mf(m), .3, 'marimba', .2 if i % 2 == 0 else .15, t + i * B / 2, -.15)
            if t >= secs[2]:
                for k in (1, 3): self._note(self.pg, mf(r + 7), .25, 'pizz', .2, t + k * B, .1)
            if t >= secs[3]:
                for i, m in enumerate([tn[0] + 12, tn[2], tn[1] + 12]):
                    if t + i * B < t_b: self._note(self.pg, mf(m), .8, 'kalimba', .13, t + i * B, .25)
            if t >= secs[4] and bar % 2 == 0:
                for k, m in enumerate([tn[0] + 12, tn[1] + 12]): self._note(self.pg, mf(m), .9, 'glock', .1, t + k * 2 * B, .3)
            bar += 1
        self.sections.append(('page', t_a, t_b))

    def render(self, fade_in=1.0, fade_out=3.0):
        """Story and page stems at their fixed relation (page PAGE_DB under story), tamed top end, fades."""
        mus = _f('low', 6000, self.st + _f('low', 2500, self.pg) * db(PAGE_DB))
        fade = np.ones(self.NS); fi, fo = int(fade_in * SR), int(fade_out * SR)
        if fi: fade[:fi] = np.linspace(0, 1, fi)
        if fo: fade[-fo:] = np.linspace(1, 0, fo) ** 2
        return mus * fade[:, None]

    def story_rms(self):
        """RMS of the story music alone (the level reference), or of the page music plus PAGE_DB if there is no story."""
        if np.any(self.st):
            x = _f('low', 6000, self.st)
        else:
            x = _f('low', 6000, _f('low', 2500, self.pg)) * db(-PAGE_DB)   # the story level this page music implies
        a = x[np.abs(x).max(1) > 1e-4]
        return float(np.sqrt(np.mean(a ** 2)))


def duck_envelope(voice_mono, thr=.02, att=.25, rel=.9):
    n = len(voice_mono); env = np.convolve(np.abs(voice_mono), np.ones(2400) / 2400, 'same'); on = (env > thr).astype(float)
    g, dk = 0., np.zeros(n)
    for j in range(0, n, 240):
        g += (on[j] - g) * min(1, (240 / SR) / (att if on[j] > g else rel)); dk[j:j + 240] = g
    return dk


def mix_under(voice, music, score):
    """voice: (n, 2) narration (or the scene's voice+foley mix); music: Score.render(). Returns voice + ducked music."""
    n = min(len(voice), len(music)); voice, music = voice[:n], music[:n]
    dk = duck_envelope(voice[:, 0])
    sp = dk > .9
    v_rms = float(np.sqrt(np.mean(voice[sp] ** 2))) if sp.any() else float(np.sqrt(np.mean(voice ** 2)))
    music = music * (v_rms / score.story_rms()) * db(STORY_DB)
    return voice + music * (1 - (1 - db(DUCK_DB)) * dk)[:, None]


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('inp'); ap.add_argument('out')
    ap.add_argument('--story', action='append', default=[], help='start:end in seconds (repeatable)')
    ap.add_argument('--page', action='append', default=[], help='start:end in seconds (repeatable)')
    a = ap.parse_args()
    v, sr = sf.read(a.inp)
    assert sr == SR, 'resample the input to 48 kHz first'
    if v.ndim == 1: v = np.stack([v, v], 1)
    sc = Score(len(v) / SR)
    for s in a.story: sc.story(*map(float, s.split(':')))
    for s in a.page: sc.page(*map(float, s.split(':')))
    out = mix_under(v, sc.render(), sc)
    sf.write(a.out, np.clip(out, -1, 1).astype(np.float32), SR)

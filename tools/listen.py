"""Listen to an episode clip with Whisper (offline, CPU) and compare it with the script.

  python tools/listen.py <clip.mp4|wav> --timeline <voice/timeline_pNNx.json> [--model small.en] [--offset S] [--json out.json]

--timeline  the scene's timeline from build_scene.py (spoken text + estimated word times)
--offset    seconds into the clip where the scene starts (for a joined cut)
Reports: words missing / extra / different, word timing against the estimate the pictures key off,
loudness, true peak, and silences longer than the script asks for. Exit code 1 if the words differ.
Setup and limits: tools/LISTEN.md."""
import argparse, difflib, json, os, re, subprocess, sys, tempfile, time

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
ORD = {'first': 'one', 'second': 'two', 'third': 'three', 'fifth': 'five', 'eighth': 'eight', 'ninth': 'nine', 'twelfth': 'twelve', 'twentieth': 'twenty', 'thirtieth': 'thirty'}
NUM = set(ONES + TENS + ['hundred', 'thousand'])   # Whisper times written numbers badly (up to 1.5 s off), so leave them out of the timing
DROP = {'and', 'dollar', 'dollars', 'cent', 'cents'}   # "$698.50", "698 dollars fifty" and "... and fifty cents" must compare equal

SAVED = '/mnt/project-files/models/whisper-small.en-ct2-int8'   # our saved copy, so a cloud session downloads nothing
HOMO = {'gsd': 'gst', 'sews': 'sues', 'judgement': 'judgment'}   # said correctly, but Whisper spells them its own way


def say(n):
    n = int(n)
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], 'hundred'] + (say(n % 100) if n % 100 else [])
    if n < 10**6: return say(n // 1000) + ['thousand'] + (say(n % 1000) if n % 1000 else [])
    return list(str(n))


def norm(word):
    """One written word -> the plain spoken tokens it stands for."""
    w = word.lower().replace('’', "'").replace('%', ' percent')
    w = re.sub(r'(?<=\d),(?=\d{3})', '', w)
    out = []
    for m in re.finditer(r"\d+(?:\.\d+)?|[a-z']+", w):
        s = m.group()
        if s[0].isdigit():
            a, _, b = s.partition('.')
            out += ([] if '$' in w and b and not int(a) else say(a)) + (say(b) if b and '$' in w and int(b) else ['point'] + [ONES[int(c)] for c in b] if b and int(b) else [])
        else:
            s = s.replace("'", '')
            if s in ('st', 'nd', 'rd', 'th') and out: continue
            out.append(ORD.get(s, s))
    return [t for t in out if t and t not in DROP]


def tokens(words):   # words: [text, start, end] -> (token, start, end, written word, is it the word's first token)
    return [(HOMO.get(t, t), a, b, w.strip(), i == 0) for w, a, b in words for i, t in enumerate(norm(w))]


def join(words):
    """Whisper splits "$1,800" into "$1" + ",800"; a real new word starts with a space."""
    out = []
    for w in words:
        if out and not w[0].startswith(' '): out[-1][0] += w[0]; out[-1][2] = w[2]
        else: out.append(list(w))
    return out


def ff(clip, *a):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', clip, '-vn', *a], capture_output=True, text=True)


def compare(want, got):
    """[(kind, time, script words, heard words)], and [(script token, heard token)] for the words that match."""
    diffs, pairs = [], []
    for op, a, b, c, d in difflib.SequenceMatcher(None, [t[0] for t in want], [t[0] for t in got], autojunk=False).get_opcodes():
        if op == 'equal': pairs += zip(want[a:b], got[c:d]); continue
        W, G = [t[0] for t in want[a:b]], [t[0] for t in got[c:d]]
        if ''.join(W) == ''.join(G): continue   # "ninety-nine" / "bankstatement": spacing only
        diffs.append(({'delete': 'MISSING', 'insert': 'EXTRA'}.get(op, 'DIFFERENT'), want[min(a, len(want) - 1)][1], ' '.join(W), ' '.join(G)))
    return diffs, pairs


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('clip'); ap.add_argument('--timeline', required=True)
    ap.add_argument('--model', default=SAVED if os.path.isdir(SAVED) else 'small.en'); ap.add_argument('--offset', type=float, default=0); ap.add_argument('--json')
    o = ap.parse_args()
    tl = json.load(open(o.timeline)); shift = lambda w: [w[0], w[1] + o.offset, w[2] + o.offset]
    want = tokens([shift(w) for l in tl['lines'] for w in l['words']])
    end = tl['end'] + o.offset
    from faster_whisper import WhisperModel
    t0 = time.time(); m = WhisperModel(o.model, device='cpu', compute_type='int8', cpu_threads=os.cpu_count()); t1 = time.time()
    with tempfile.TemporaryDirectory() as d:
        wav = d + '/a.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(o.offset), '-t', str(tl['end']), '-i', o.clip, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)
        # No script is given to the model as a prompt: it would hear what it was told to hear.
        segs, _ = m.transcribe(wav, language='en', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
        words = join([w.word, w.start + o.offset, w.end + o.offset, w.probability] for s in segs for w in s.words)
        t2 = time.time()
        loud = ff(wav, '-af', 'silencedetect=n=-40dB:d=0.3', '-f', 'null', '-').stderr
        import numpy as np, soundfile as sf
        y, sr = sf.read(wav)
        lev = ff(o.clip, '-af', f'atrim={o.offset}:{end},ebur128=peak=true', '-f', 'null', '-').stderr.split('Summary:')[-1]
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', loud)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', loud)]
    for w in words:   # after a pause Whisper often starts the word inside the silence: move it to where the sound starts
        for a, b in zip(st, en):
            if a + o.offset - .05 <= w[1] < b + o.offset < w[2]: w[1] = b + o.offset
    diffs, pairs = compare(want, tokens([w[:3] for w in words]))
    # Second listen: play only the line in question, with silence around it. Whisper drops or guesses small words in long audio.
    lines = [p for l in tl['lines'] for p in l['pieces']]; cleared = 0
    def again(d):
        k = max((i for i, p in enumerate(lines) if p['t0'] + o.offset <= d[1] + .05), default=0); p = lines[k]
        a, b = max(0, p['t0'] - .15), min(p['t1'] + .15, lines[k + 1]['t0'] if k + 1 < len(lines) else tl['end'])
        s, _ = m.transcribe(np.concatenate([np.zeros(9600), y[int(a * sr):int(b * sr)], np.zeros(9600)]).astype(np.float32), language='en', beam_size=5)
        text = ' '.join(x.text.strip() for x in s); flat = lambda x: ''.join(t[0] for t in tokens([[w, 0, 0] for w in x.split()]))
        return flat(text) == flat(p['text']), p['text'], text
    checked = [(d, *again(d)) for d in diffs]; cleared = sum(c[1] for c in checked); diffs = [c[0] for c in checked if not c[1]]
    print(f'model {o.model}: load {t1 - t0:.1f} s, listen {t2 - t1:.1f} s for {tl["end"]:.0f} s of audio')
    print(f'words: {len(want)} in the script, {len(pairs)} heard the same, {len(checked)} places differ, {cleared} of them clear on a second listen')
    for (k, t, w, g), ok, want_line, heard in checked:
        if not ok: print(f'  {k:9} {int(t // 60)}:{t % 60:04.1f}  script "{w}"  heard "{g}"\n            line: {want_line}\n            2nd listen: {heard}')
    off = sorted(((g[1] - w[1], w) for w, g in pairs if w[4] and g[4] and w[0] not in NUM), key=lambda x: abs(x[0]))
    if off:
        a = [abs(x[0]) for x in off]
        print(f'word start, heard minus estimated: median {a[len(a) // 2]:.2f} s off, 90% within {a[int(len(a) * .9)]:.2f} s, worst {a[-1]:.2f} s')
        for d, w in off[:-6:-1]: print(f'  {d:+.2f} s  {int(w[1] // 60)}:{w[1] % 60:04.1f}  "{w[3]}"')
    g = lambda k: re.search(k + r':\s+(-?[\d.]+|-inf|nan)', lev)
    print('loudness', g('I') and g('I').group(1), 'LUFS, true peak', g('Peak') and g('Peak').group(1), 'dBFS')
    # Level of each line against the others (the narrator's own spread is about 4 dB).
    cut = [(p['text'], p['t0'], y[int(p['t0'] * sr):int(p['t1'] * sr)]) for p in lines]
    db = [20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-6) if len(s) else -120 for _, _, s in cut]; mid = float(np.median(db))
    for (txt, t, _), v in zip(cut, db):
        if abs(v - mid) > 6: print(f'  LEVEL {v - mid:+.0f} dB  {int((t + o.offset) // 60)}:{(t + o.offset) % 60:04.1f}  "{txt[:60]}"')
    # Silence the script did not ask for: any quiet stretch well beyond the planned gap at that point.
    P = [(p['t0'], p['t1']) for l in tl['lines'] for p in l['pieces']]
    for a, b in zip(st, en + [tl['end']]):
        plan = max([q[0] - p[1] for p, q in zip([(0, 0)] + P, P + [(tl['end'], 0)]) if p[1] - .6 < b and q[0] + .6 > a] or [0])
        if b - a > plan + 1: print(f'  SILENCE {a + o.offset:.1f}-{b + o.offset:.1f} s ({b - a:.1f} s, planned {plan:.1f} s)')
    if o.json: json.dump({'words': words, 'diffs': diffs}, open(o.json, 'w'), indent=0)
    sys.exit(bool(diffs))


if __name__ == '__main__': main()

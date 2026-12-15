"""Place the four narration takes (voice/c1..c4.wav, Kokoro af_heart 0.88) on the closing timeline.
Writes voice/voice.wav (48 kHz mono) and timeline.json (line starts/ends and estimated word times)."""
import json, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, 'voice')
DUR, SR = 11.5, 48000
STARTS = {'c1': 0.8, 'c2': 4.6, 'c3': 5.9, 'c4': 8.0}
lines = json.load(open(os.path.join(V, 'lines.json')))
out = np.zeros(int(DUR * SR)); TL = []
for L in lines:
    sr, x = wavfile.read(os.path.join(V, L['id'] + '.wav')); x = x.astype(np.float64) / (32768 if x.dtype == np.int16 else 1)
    if x.ndim > 1: x = x.mean(axis=1)
    x = resample_poly(x, SR, sr); a = int(STARTS[L['id']] * SR); out[a:a + len(x)] += x[:len(out) - a]
    d = len(x) / SR; words = L['text'].split(); n = sum(len(w) for w in words); acc = 0; W = []
    for w in words: W.append([w, round(STARTS[L['id']] + d * acc / n, 3)]); acc += len(w)
    TL.append({'id': L['id'], 'text': L['text'], 't0': STARTS[L['id']], 't1': round(STARTS[L['id']] + d, 3), 'words': W})
wavfile.write(os.path.join(V, 'voice.wav'), SR, (out / max(1e-9, np.abs(out).max()) * .9 * 32767).astype(np.int16))
json.dump({'dur': DUR, 'lines': TL}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
print(json.dumps(TL)[:600])

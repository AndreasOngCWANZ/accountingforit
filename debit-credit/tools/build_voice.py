"""Build board/voices/<id>.wav from sentence pieces with explicit pauses (one marker needs time to draw).
Writes dur.json and estimated words.json (Whisper cannot be downloaded here). Usage: build_voice.py [speed]  (VOICE env, default af_heart; speed default 0.88, the Day 2 narrator)"""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); B = H + 'board/'; SP = float(sys.argv[1]) if len(sys.argv) > 1 else .88
SPEC = json.load(open(H + 'tools/voice_spec.json'))
V = os.environ.get('VOICE', 'af_heart'); LANG = 'en-gb' if V[:1] == 'b' else 'en-us'
pieces = [{'id': f'{k}_{i}', 'text': t, 'voice': V, 'speed': SP, 'lang': LANG} for k, L in SPEC.items() for i, (t, p) in enumerate(L)]
tmp = H + 'out/pieces/'; os.makedirs(tmp, exist_ok=True)
json.dump(pieces, open(tmp + 'lines.json', 'w'))
PYV = LIB + ('/.venv/Scripts/python.exe' if os.name == 'nt' else '/.venv/bin/python')
subprocess.run([PYV, LIB + '/core/tts/tts.py', tmp + 'lines.json', tmp], check=True, capture_output=True)
dur, words, lines = {}, {}, []
for k, L in SPEC.items():
    ys, ws, t = [], [], 0.0
    for i, (text, pause) in enumerate(L):
        y, sr = sf.read(f'{tmp}{k}_{i}.wav'); d = len(y) / sr
        toks = text.split(); wt = []
        for w in toks:
            b = len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2.0
            b += 3.5 if re.search(r'[.:?!]$', w) else 2.0 if re.search(r',$', w) else 0
            wt.append(b)
        tot = sum(wt); tt = 0.0
        for w, q in zip(toks, wt):
            span = d * q / tot; talk = span * (.82 if re.search(r'[.:?!,]$', w) else 1.0)
            ws.append((w, round(t + tt, 3), round(t + tt + talk, 3))); tt += span
        ys += [y, np.zeros(int(pause * sr))]; t += d + pause
    y = np.concatenate(ys)[: int((t - L[-1][1]) * sr)] if L[-1][1] else np.concatenate(ys)
    sf.write(f'{B}voices/{k}.wav', y, sr); dur[k] = round(len(y) / sr, 3); words[k] = ws
    lines.append({'id': k, 'text': ' '.join(t for t, _ in L), 'voice': V, 'speed': SP, 'lang': LANG})
json.dump(dur, open(B + 'voices/dur.json', 'w'), indent=1); json.dump(words, open(B + 'voices/words.json', 'w'), indent=0)
json.dump(lines, open(B + 'lines.json', 'w'), indent=1)
open(H + 'intro/words.json', 'w').write(json.dumps(words))
# the intro (0..OFF s of the film) was timed to the 5.696 s bm_george v01; stretch it by K when the new v01 is longer
K = max(1.0, dur['v01'] / 5.696)
json.dump({'K': round(K, 4), 'OFF': round(8.0 * K, 3)}, open(H + 'intro/timing.json', 'w'))
print({k: dur[k] for k in dur}, 'total', round(sum(dur.values()), 2), 'K', round(K, 3))

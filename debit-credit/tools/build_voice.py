"""Build board/voices/<id>.wav from sentence pieces with explicit pauses (one marker needs time to draw).
Writes dur.json and estimated words.json (Whisper cannot be downloaded here). Usage: build_voice.py <speed>"""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
LIB = os.path.expanduser('~/lemo-opuscar'); B = 'C:/Mono/anime/debit-credit/board/'; SP = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
SPEC = json.load(open('C:/Mono/anime/debit-credit/tools/voice_spec.json'))
V = 'bm_george'
pieces = [{'id': f'{k}_{i}', 'text': t, 'voice': V, 'speed': SP, 'lang': 'en-gb'} for k, L in SPEC.items() for i, (t, p) in enumerate(L)]
tmp = 'C:/Mono/anime/debit-credit/out/pieces/'; os.makedirs(tmp, exist_ok=True)
json.dump(pieces, open(tmp + 'lines.json', 'w'))
subprocess.run([LIB + '/.venv/Scripts/python.exe', LIB + '/core/tts/tts.py', tmp + 'lines.json', tmp], check=True, capture_output=True)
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
    lines.append({'id': k, 'text': ' '.join(t for t, _ in L), 'voice': V, 'speed': SP, 'lang': 'en-gb'})
json.dump(dur, open(B + 'voices/dur.json', 'w'), indent=1); json.dump(words, open(B + 'voices/words.json', 'w'), indent=0)
json.dump(lines, open(B + 'lines.json', 'w'), indent=1)
open('C:/Mono/anime/debit-credit/intro/words.json', 'w').write(json.dumps(words))
print({k: dur[k] for k in dur})

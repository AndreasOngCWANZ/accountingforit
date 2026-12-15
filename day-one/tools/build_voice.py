"""Synthesize every narration piece (Kokoro), lay them on the master timeline, write voice/voice.wav and timeline.json.
Usage: build_voice.py [speed]. Word times are estimated (Whisper cannot be downloaded here), same method as Episode 0."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); from spec import SPEC
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar'); ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
SP = float(sys.argv[1]) if len(sys.argv) > 1 else .88
V = os.environ.get('VOICE', 'af_heart'); LANG = 'en-gb' if V[:1] == 'b' else 'en-us'; tmp = ROOT + 'voice/pieces/'; os.makedirs(tmp, exist_ok=True)
pieces = [{'id': f'{i}_{k}', 'text': t, 'voice': V, 'speed': SP, 'lang': LANG} for i, _, _, P in SPEC for k, (t, _, _) in enumerate(P)]
json.dump(pieces, open(tmp + 'lines.json', 'w'))
PYV = LIB + ('/.venv/Scripts/python.exe' if os.name == 'nt' else '/.venv/bin/python')
subprocess.run([PYV, LIB + '/core/tts/tts.py', tmp + 'lines.json', tmp], check=True, capture_output=True)
SR = 24000; audio = []; t = 0.0; lines = []; acts = {}
for lid, act, lead, P in SPEC:
    t += lead; l0 = t; ps = []; ws = []
    for k, (text, pause, disp) in enumerate(P):
        y, sr = sf.read(f'{tmp}{lid}_{k}.wav'); assert sr == SR
        d = len(y) / sr; p0 = t
        toks = text.split(); wt = []
        for w in toks:
            b = len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2.0
            b += 3.5 if re.search(r'[.:?!]$', w) else 2.0 if re.search(r',$', w) else 0
            wt.append(b)
        tot = sum(wt); u = 0.0
        for w, q in zip(toks, wt):
            span = d * q / tot; talk = span * (.82 if re.search(r'[.:?!,]$', w) else 1.0)
            ws.append([w, round(p0 + u, 3), round(p0 + u + talk, 3)]); u += span
        ps.append({'text': text, 'disp': disp or text, 't0': round(p0, 3), 't1': round(p0 + d, 3)})
        audio.append((p0, y)); t = p0 + d + pause
    lines.append({'id': lid, 'act': act, 't0': round(l0, 3), 't1': round(ps[-1]['t1'], 3), 'pieces': ps, 'words': ws})
    acts.setdefault(act, [l0, 0]); acts[act][1] = round(ps[-1]['t1'], 3)
END = t + 3.0
buf = np.zeros(int(END * SR) + SR, np.float32)
for p0, y in audio: i = int(p0 * SR); buf[i:i + len(y)] += y.astype(np.float32)
sf.write(ROOT + 'voice/voice.wav', buf, SR)
json.dump({'lines': lines, 'acts': acts, 'end': round(END, 3), 'speed': SP}, open(ROOT + 'timeline.json', 'w'), indent=1)
print({k: v for k, v in acts.items()}, 'end', round(END, 2))

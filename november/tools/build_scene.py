"""Voice one scene: python build_scene.py s01 [speed]. Writes voice/<id>.wav and toon/timeline.json (Kokoro, default voice af_heart; VOICE=bm_george for the old one).
Word times are estimated (no speech-to-text here)."""
import json, os, re, subprocess, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); from spec import SCENES, GAP, GAPS, SFX
LIB = os.environ.get('LIB') or os.path.expanduser('~/lemo-opuscar')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/') + '/'   # the day-two folder, wherever it is
SID = sys.argv[1]; SP = float(sys.argv[2]) if len(sys.argv) > 2 else .88
V = os.environ.get('VOICE', 'af_heart'); LANG = 'en-gb' if V[:1] == 'b' else 'en-us';   # narrator: af_heart from Day 2 scene 4 (user's choice); scenes 1-3 used bm_george
tmp = ROOT + f'voice/pieces_{SID}/'; os.makedirs(tmp, exist_ok=True)
SPEC = SCENES[SID]
pieces = [{'id': f'{i}_{k}', 'text': t, 'voice': V, 'speed': SP, 'lang': LANG} for i, _, P in SPEC for k, (t, _, _) in enumerate(P)]
json.dump(pieces, open(tmp + 'lines.json', 'w'))
PY = LIB + ('/.venv/Scripts/python.exe' if os.path.exists(LIB + '/.venv/Scripts/python.exe') else '/.venv/bin/python')
subprocess.run([PY, LIB + '/core/tts/tts.py', tmp + 'lines.json', tmp], check=True, capture_output=True)
SR = 24000; audio = []; t = 0.0; lines = []
for lid, lead, P in SPEC:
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
    lines.append({'id': lid, 't0': round(l0, 3), 't1': round(ps[-1]['t1'], 3), 'pieces': ps, 'words': ws})
END = round(lines[-1]['t1'] + 0.6 + GAPS.get(SID, GAP), 3)   # a short breath after the last word, then the 2 s gap
buf = np.zeros(int(END * SR) + SR, np.float32)
for p0, y in audio: i = int(p0 * SR); buf[i:i + len(y)] += y.astype(np.float32)
def sfx_kaching(n):
    t = np.arange(n) / SR; env = np.exp(-t * 5.5)
    y = (np.sin(2 * np.pi * 1318.5 * t) + 0.6 * np.sin(2 * np.pi * 1760 * t) + 0.3 * np.sin(2 * np.pi * 2637 * t)) * env
    t2 = np.clip(t - 0.11, 0, None); y += (t > 0.11) * (np.sin(2 * np.pi * 1760 * t2) + 0.5 * np.sin(2 * np.pi * 2349 * t2)) * np.exp(-t2 * 4.5)
    y += np.random.RandomState(3).randn(n) * np.exp(-t * 60) * 0.5   # coin clink
    return (y / np.abs(y).max() * 0.35).astype(np.float32)
for kind, lid, key, off in SFX.get(SID, []):
    L = [l for l in lines if l['id'] == lid][0]
    w = [w for w in L['words'] if re.sub(r'[^a-z0-9]', '', w[0].lower()).startswith(key)][0]
    y = sfx_kaching(int(1.3 * SR)); i = int((w[1] + off) * SR); buf[i:i + len(y)] += y
sf.write(ROOT + f'voice/{SID}.wav', buf[:int(END * SR)], SR)
json.dump({'lines': lines, 'end': END, 'speed': SP, 'scene': SID}, open(ROOT + f'voice/timeline_{SID}.json', 'w'), indent=1)   # render.sh, contact.sh and listen.py read this one
import shutil
shutil.copy(ROOT + f'voice/timeline_{SID}.json', ROOT + 'toon/timeline.json')
if os.path.isdir(ROOT + 'page'): shutil.copy(ROOT + f'voice/timeline_{SID}.json', ROOT + 'page/timeline.json')
print(SID, 'end', END, 'last word', lines[-1]['t1'])

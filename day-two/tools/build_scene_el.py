"""Voice one scene from ElevenLabs takes: python build_scene_el.py s04a
Reads voice/el_<scene-prefix>/<scene>_<line>.mp3 and words.json (real word times from ElevenLabs alignment),
cuts each take into the pieces listed in spec.py, lays them out with the spec's lead-ins and pauses,
and writes voice/<scene>.wav plus toon/timeline.json and page/timeline.json (same format as build_scene.py).
Needs numpy and ffmpeg on PATH. Paths are relative to this file, so it runs on any machine."""
import json, os, re, subprocess, sys, wave, shutil, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from spec import SCENES, GAP, GAPS, SFX
ROOT = os.path.dirname(HERE) + '/'
SID = sys.argv[1]; SR = 24000
SRC = ROOT + 'voice/el_' + SID[:3] + '/'
WORDS = json.load(open(SRC + 'words.json'))['takes']
TAIL = 0.10   # keep a little air after the last word of a piece

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def norm(w): return re.sub(r'[^a-z0-9]', '', w.lower())

audio = []; lines = []; t = 0.0
for lid, lead, P in SCENES[SID]:
    key = f'{SID}_{lid}'; y = load(SRC + key + '.mp3'); W = WORDS[key]
    t += lead; l0 = t; ps = []; ws = []; i = 0
    for k, (text, pause, disp) in enumerate(P):
        n = len(text.split()); seg = W[i:i + n]
        assert [norm(w[0]) for w in seg] == [norm(w) for w in text.split()], (key, text, seg)
        a = 0.0 if k == 0 else (W[i - 1][2] + seg[0][1]) / 2           # cut half way through the silence before
        b = len(y) / SR if k == len(P) - 1 else min(seg[-1][2] + TAIL, (seg[-1][2] + W[i + n][1]) / 2)
        clip = y[int(a * SR):int(b * SR)]
        p0 = t
        for w, s, e in seg: ws.append([w, round(p0 + s - a, 3), round(p0 + e - a, 3)])
        ps.append({'text': text, 'disp': disp or text, 't0': round(p0 + seg[0][1] - a, 3), 't1': round(p0 + seg[-1][2] - a, 3)})
        audio.append((p0, clip)); t = p0 + len(clip) / SR + pause; i += n
    lines.append({'id': lid, 't0': round(ps[0]['t0'], 3), 't1': round(ps[-1]['t1'], 3), 'pieces': ps, 'words': ws})
    t -= P[-1][1]

END = round(lines[-1]['t1'] + 0.6 + GAPS.get(SID, GAP), 3)
buf = np.zeros(int(END * SR) + SR, np.float32)
for p0, y in audio: j = int(p0 * SR); buf[j:j + len(y)] += y

def sfx_kaching(n):
    t = np.arange(n) / SR; env = np.exp(-t * 5.5)
    y = (np.sin(2 * np.pi * 1318.5 * t) + 0.6 * np.sin(2 * np.pi * 1760 * t) + 0.3 * np.sin(2 * np.pi * 2637 * t)) * env
    t2 = np.clip(t - 0.11, 0, None); y += (t > 0.11) * (np.sin(2 * np.pi * 1760 * t2) + 0.5 * np.sin(2 * np.pi * 2349 * t2)) * np.exp(-t2 * 4.5)
    y += np.random.RandomState(3).randn(n) * np.exp(-t * 60) * 0.5
    return (y / np.abs(y).max() * 0.35).astype(np.float32)
for kind, lid, key, off in SFX.get(SID, []):
    L = [l for l in lines if l['id'] == lid][0]
    w = [w for w in L['words'] if norm(w[0]).startswith(key)][0]
    y = sfx_kaching(int(1.3 * SR)); j = int((w[1] + off) * SR); buf[j:j + len(y)] += y

pcm = (np.clip(buf[:int(END * SR)], -1, 1) * 32767).astype('<i2')
with wave.open(ROOT + f'voice/{SID}.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
tl = {'lines': lines, 'end': END, 'speed': 1.0, 'scene': SID, 'voice': 'elevenlabs', 'word_times': 'measured'}
json.dump(tl, open(ROOT + 'toon/timeline.json', 'w'), indent=1)
if os.path.isdir(ROOT + 'page'): shutil.copy(ROOT + 'toon/timeline.json', ROOT + 'page/timeline.json')
print(SID, 'end', END, 'last word', lines[-1]['t1'])

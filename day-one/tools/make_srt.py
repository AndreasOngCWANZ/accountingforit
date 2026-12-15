"""subtitles_en.srt from the master timeline (same cue rules as the burned-in captions)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
TL = json.load(open(ROOT + 'timeline.json'))
P = [p for l in TL['lines'] for p in l['pieces']]
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}'
out = []
for i, p in enumerate(P):
    c0 = p['t0'] - .05; nx = P[i + 1] if i + 1 < len(P) else None
    c1 = max(p['t1'] + .5, p['t0'] - .05 + 1.8)
    if nx and nx['t0'] - .05 < c1: c1 = max(p['t1'] + .1, nx['t0'] - .05)
    out.append(f"{i + 1}\n{ts(max(0, c0))} --> {ts(c1)}\n{p['disp']}\n")
open(ROOT + 'subtitles_en.srt', 'w', encoding='utf8').write('\n'.join(out))
print(len(out), 'cues')

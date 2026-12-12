"""Fallback when Whisper cannot be downloaded: estimate word times inside each line, proportional to letters, with pauses after punctuation."""
import json, re, sys, os
lines = json.load(open(sys.argv[1])); dur = json.load(open(os.path.join(sys.argv[2], 'dur.json')))
out = {}
for L in lines:
    ws = L['text'].split(); wt = []
    for w in ws:
        base = len(re.sub(r'[^A-Za-z0-9]', '', w)) + 2.0
        if re.search(r'[.:?!]$', w): base += 3.5
        elif re.search(r',$', w): base += 2.0
        wt.append(base)
    tot = sum(wt); d = dur[L['id']]; t = 0.0; arr = []
    for w, k in zip(ws, wt):
        span = d * k / tot; talk = span * (0.82 if re.search(r'[.:?!,]$', w) else 1.0)
        arr.append((w, round(t, 3), round(t + talk, 3))); t += span
    out[L['id']] = arr
json.dump(out, open(os.path.join(sys.argv[2], 'words.json'), 'w'), indent=0)
print('estimated words for', len(out), 'lines')

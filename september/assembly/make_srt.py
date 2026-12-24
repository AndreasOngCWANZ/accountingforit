"""Captions (SRT) and YouTube chapters for the September final cut, from the same clip list and timelines as the picture.
python make_srt.py <out_dir>   (reads <out_dir>/list.txt; writes september-final.srt, september-chapters.txt)
Clip sceneNNx.mp4 uses voice/timeline_pNNx.json; each clip starts at the sum of the earlier clips' frame counts / 24,
plus the 26.5 s opening and neon card. Cue rules as day-one/tools/make_srt.py."""
import sys, os, json, re, subprocess
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = sys.argv[1]; LEAD = 26.5
clips = [l.split("'")[1] for l in open(f'{out}/list.txt') if l.strip()]
def frames(f):
    return int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0',
        '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).decode().strip().strip(','))
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; ms = int(round((s - int(s)) * 1000)); return f'{h:02d}:{m:02d}:{int(s):02d},{min(ms, 999):03d}'
TITLES = {'01': '1 September: profit up, cash down', '02': 'Matching the bank to the bills: the cash flow statement', '03': 'From profit to cash',
          '04': 'Expense or asset? The $300 rule and AASB 116', '05': 'One phone, three statements', '06': 'Quick-fire quiz: six bills',
          '07': "Paying Sue's bonus (accrued expenses)", '08': 'Paying the super', '09': "George's September run", '10': 'Three orders, again',
          '11': "June's month-end worksheet (COGS, depreciation, accruals)", '12': 'Did September make money? Profit vs cash'}
P_ = []; chap = {}; t = LEAD
for c in clips:
    if c.endswith('-flow.mp4'): t += frames(c) / 24; continue   # zoom-outs: music only
    m = re.search(r'scene(\d\d)([a-d]?)\.mp4$', c); sid = 'p' + m.group(1) + m.group(2)
    chap.setdefault(m.group(1), t)
    for l in json.load(open(f'{P}/voice/timeline_{sid}.json'))['lines']:
        for p in l['pieces']: P_.append((p['t0'] + t, p['t1'] + t, p['disp']))
    t += frames(c) / 24
cues = []
for i, (a, b, d) in enumerate(P_):
    c0 = a - .05; c1 = max(b + .5, c0 + 1.8)
    if i + 1 < len(P_) and P_[i + 1][0] - .05 < c1: c1 = max(b + .1, P_[i + 1][0] - .05)
    cues.append(f'{i + 1}\n{ts(c0)} --> {ts(c1)}\n{d}\n')
open(f'{out}/september-final.srt', 'w', encoding='utf8').write('\n'.join(cues))
mmss = lambda x: f'{int(x // 60)}:{int(x % 60):02d}'
ch = ['0:00 Opening'] + [f'{mmss(-(-v // 1))} {TITLES[k]}' for k, v in sorted(chap.items())]
open(f'{out}/september-chapters.txt', 'w').write('\n'.join(ch) + '\n')
print(len(cues), 'cues; story ends at', round(t, 2)); print('\n'.join(ch))

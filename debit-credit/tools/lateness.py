import re, json, sys
b = 'C:/Mono/anime/debit-credit/board/'
e = json.load(open(b + 'events.json')); dur = json.load(open(b + 'voices/dur.json'))
vo = sorted((x['t'], x['id']) for x in e['ev'] if x['type'] == 'vo')
txt = open('C:/Mono/anime/debit-credit/out/late.txt').read()
late = [(float(m.group(2)), float(m.group(1))) for m in re.finditer(r'late by ([\d.]+)s at ([\d.]+)', txt)]
for t, id in vo:
    L = [d for (tt, d) in late if t - .5 <= tt < t + dur[id] + .6]
    print(id, 'start %.1f dur %.1f' % (t, dur[id]), 'n=%d max late %.2f' % (len(L), max(L) if L else 0))
print('total', len(late), 'board dur', round(e['dur'], 1))

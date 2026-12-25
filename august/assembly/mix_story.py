"""August story (copied from July; only 'b' clips are page scenes, 'c' and 'd' are story). Was: July story: join the scene clips' audio on the exact video frame grid and lay the series music (tools/score.py) under it.
python mix_story.py <clips_dir> <out.wav> <concat_list.txt> [<flow_dir>]
A "whole flow" zoom-out (sceneNNb-flow.mp4 in flow_dir, silent) follows its books scene and shares that scene's page music.
Clips named sceneNN.mp4 / sceneNNx.mp4 in scene order. Story (toon) clips: scene01 and the 'a' clips. Page (sketchnote): 'b' and 'c'.
Each clip's audio is padded or trimmed to its own frame count / 24 s, so the joined audio stays in sync with the joined video.
Music is scored clip by clip (each scene starts its section fresh, as in tools/score.py), ducked 8 dB under speech, then each
stem is set to the approved v3 level while she speaks: story ~15 dB and page ~31 dB under the narration."""
import sys, os, re, glob, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
from score import Score, SR, duck_envelope, DUCK_DB
TARGET = {'story': 15.0, 'page': 31.0}
src, out, lst = sys.argv[1], sys.argv[2], sys.argv[3]
flow = sys.argv[4] if len(sys.argv) > 4 else None
clips = [f for f in glob.glob(os.path.join(src, 'scene*.mp4')) if re.search(r'scene\d\d[a-d]?\.mp4$', f)]
if flow: clips += [f for f in glob.glob(os.path.join(flow, 'scene*-flow.mp4')) if re.search(r'scene\d\db-flow\.mp4$', f)]
clips.sort(key=lambda f: os.path.basename(f).replace('-flow.mp4', '~').replace('.mp4', ''))
def frames(f):
    return int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0',
                                        '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).decode().strip().strip(','))
groups = []
for f in clips:
    if f.endswith('-flow.mp4') and groups: groups[-1].append(f)
    else: groups.append([f])
vs, ms, secs, t = [], [], [], 0.0
acc = {k: [0., 0., 0] for k in TARGET}   # sum v^2, sum m^2, samples, under speech
def audio(f):
    n = round(frames(f) / 24 * SR)
    a = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).reshape(-1, 2)
    return np.pad(a, ((0, max(0, n - len(a))), (0, 0)))[:n]
for g in groups:
    a = np.concatenate([audio(f) for f in g])
    kind = 'page' if re.search(r'b(-flow)?\.mp4$', g[0]) else 'story'
    d = len(a) / SR; sc = Score(d)
    if kind == 'story': sc.story(0, d - 1.0)    # combo rings out on its vibes chord inside the 2 s scene gap
    else: sc.page(0, d - 1.5)                   # page layers stop before the gap so the last notes decay
    m = sc.render(fade_in=0.5, fade_out=1.0)
    dk = duck_envelope(a[:, 0].astype(np.float64)); m = m * (1 - (1 - 10 ** (DUCK_DB / 20)) * dk)[:, None]
    sp = dk > .9; acc[kind][0] += float(np.sum(a[sp].astype(np.float64) ** 2)); acc[kind][1] += float(np.sum(m[sp] ** 2)); acc[kind][2] += int(sp.sum())
    vs.append(a); ms.append((kind, m.astype(np.float32))); secs.append((kind, t, t + d, ' + '.join(os.path.basename(f) for f in g))); t += d
    del sc
gain = {}
for k, (sv, sm, c) in acc.items():
    if sm <= 0: continue   # no clips of this kind in the cut
    under = 10 * np.log10(sv / sm); gain[k] = 10 ** ((under - TARGET[k]) / 20)
    print(f'{k}: music {TARGET[k]:.1f} dB under the narration while she speaks (score default {under:.1f})')
mix = np.concatenate([v + m * gain[k] for v, (k, m) in zip(vs, ms)])
sf.write(out, np.clip(mix, -1, 1), SR, subtype='FLOAT')
with open(lst, 'w') as fh:
    for f in clips: fh.write(f"file '{os.path.abspath(f)}'\n")
with open(out.rsplit('.', 1)[0] + '_sections.txt', 'w') as fh:
    for kind, a, b, name in secs: fh.write(f'{a:9.3f} {b:9.3f} {kind:5s} {name}\n')
print('story length', round(t, 3), 's,', len(clips), 'clips')

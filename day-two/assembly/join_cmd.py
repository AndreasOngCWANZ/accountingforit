"""Write the one ffmpeg command that joins opening, neon credit, the July story (scene clips + zoom-outs, faded), closing, credits.
python join_cmd.py <out_dir> <opening.mp4> <neon.mp4> <closing.mp4>   (reads <out_dir>/list.txt, story.wav, credits.png)"""
import sys, subprocess, shlex
out, OPEN, NEON, CLOSE = sys.argv[1:5]
clips = [l.split("'")[1] for l in open(f'{out}/list.txt') if l.strip()]
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
DN = dur(NEON); DM = dur(f'{out}/story.wav')
V = 'scale=1920:1080:out_range=tv,fps=24,format=yuv420p,setsar=1'
A = 'aresample=48000,aformat=channel_layouts=stereo'
ins = ['-i', OPEN, '-i', NEON, '-i', CLOSE, '-loop', '1', '-framerate', '24', '-t', '3', '-i', f'{out}/credits.png',
       '-f', 'lavfi', '-t', '3', '-i', 'anullsrc=r=48000:cl=stereo', '-i', f'{out}/story.wav']
for c in clips: ins += ['-i', c]
k0 = 6; n = len(clips)
g = [f'[0:v]{V}[v0];[0:a]{A}[a0]',
     f'[1:v]{V},fade=t=in:st=0:d=0.5,fade=t=out:st={DN - 0.5:.3f}:d=0.5[v1];[1:a]{A},afade=t=in:st=0:d=0.5,afade=t=out:st={DN - 0.5:.3f}:d=0.5[a1]',
     ''.join(f'[{k0 + i}:v]{V}[s{i}];' for i in range(n)) + ''.join(f'[s{i}]' for i in range(n)) +
     f'concat=n={n}:v=1:a=0,fade=t=in:st=0:d=1,fade=t=out:st={DM - 1:.3f}:d=1[v2]',
     f'[5:a]{A},afade=t=in:st=0:d=1,afade=t=out:st={DM - 1:.3f}:d=1[a2]',
     f'[2:v]{V}[v3];[2:a]{A}[a3]',
     f'[3:v]{V},fade=t=in:st=0:d=0.5,fade=t=out:st=2.5:d=0.5[v4];[4:a]aformat=channel_layouts=stereo[a4]',
     '[v0][a0][v1][a1][v2][a2][v3][a3][v4][a4]concat=n=5:v=1:a=1[v][a]']
cmd = ['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(g), '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '24', '-c:a', 'pcm_s16le', f'{out}/joined.mov']
print(' '.join(shlex.quote(c) for c in cmd))

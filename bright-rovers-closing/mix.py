import numpy as np, soundfile as sf
SR=24000; v,_=sf.read('voice/voice.wav'); N=len(v); y=np.zeros(N,np.float32)
def add(t,s,g=1.0):
    i=int(t*SR); s=(s*g).astype(np.float32); y[i:i+len(s)]+=s[:max(0,N-i)]
def tone(f,d,dec,f2=None):
    t=np.arange(int(d*SR))/SR; fr=f if f2 is None else f+(f2-f)*t/d
    return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*dec)
rng=np.random.default_rng(3)
def click(): n=rng.standard_normal(int(.03*SR))*np.exp(-np.arange(int(.03*SR))/SR*220); return np.pad(n*.5,(0,480))+tone(900,.05,90)*.3
def chime(f): return (tone(f,1.2,3.2)+.5*tone(f*2.76,1.2,5)+.25*tone(f*5.4,1.2,9))
def pop(): return tone(300,.18,18,700)*.9
for t in (3.45,4.2,5.1): add(t,click(),.9)
add(3.5,chime(1320),.18); add(4.27,chime(1568)+chime(2093)*.6,.2); add(4.5,chime(1568),.1); add(5.15,pop(),.7); add(5.2,chime(1760),.12)
# neon: buzz following the flicker pattern (T.prod=12.6, 24 fps)
FLK=[0,0,.9,0,0,0,.5,0,1,.25,0,.8,0,0,1,1,0,.6,1,0,1,1,1,.4,1,1,0,1,1,1]
for i,k in enumerate(FLK):
    if k>0:
        d=1/24; n=int(d*SR); t=np.arange(n)/SR; add(12.6+i*d,(np.sin(2*np.pi*100*t)*.5+np.sin(2*np.pi*200*t)*.3+rng.standard_normal(n)*.3)*k,.05)
        if i in (2,8,14,20): add(12.6+i*d,click(),.5)
t=np.arange(int(3.2*SR))/SR; add(12.6+30/24,(np.sin(2*np.pi*100*t)+.4*np.sin(2*np.pi*200*t))*np.minimum(1,t*6)*np.minimum(1,(3.2-t)),.025)
out=(v+y).astype(np.float32); sf.write('voice/mix.wav',out,SR); print(np.abs(out).max())

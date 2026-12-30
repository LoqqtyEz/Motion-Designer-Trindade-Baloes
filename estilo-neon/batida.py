# Batida trap original (sintetizada) + efeitos nas trocas + locucao. Uso: python3 estilo-neon/batida.py
import os,json,wave,subprocess,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=json.load(open('exemplo_trindade.json'));SR=48000;N=int(R['dur']*SR);rs=np.random.RandomState(5)
subprocess.run(['ffmpeg','-v','error','-y','-i','../audio/locucao.mp3','-ar',str(SR),'-ac','1','voz.wav'],check=True)
def fl(x,lo=None,hi=None): return sosfilt(butter(2,[lo,hi] if lo and hi else lo or hi,'bandpass' if lo and hi else('high' if lo else 'low'),fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12);B={k:np.zeros((N,2)) for k in('mel','bat','fx')}
def put(b,t,x,g=1,p=0):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0 and i>=0: B[b][i:i+n,0]+=x[:n]*g*np.cos((p+1)*np.pi/4)*1.3;B[b][i:i+n,1]+=x[:n]*g*np.sin((p+1)*np.pi/4)*1.3
def g808(m,d,de=None):
    t=tt(d);f=hz(m)*np.ones(len(t));f+=hz(m)*2.2*np.exp(-t*45)
    if de: f+=(hz(de)-hz(m))*np.clip((t-d*.55)/(d*.25),0,1)
    x=np.sin(2*np.pi*np.cumsum(f)/SR);return np.tanh(2.4*x)*.8*np.exp(-t*1.1)*np.minimum(1,(d-t)/.04)
def bumbo(): t=tt(.3);return np.sin(2*np.pi*(48*t+4.2*(1-np.exp(-t*38))))*np.exp(-t*11)
def palma(): t=tt(.3);n=fl(rs.randn(len(t)),900,7000);return n*(sum(np.where(t>=d,np.exp(-(t-d)*90),0) for d in(0,.010,.021))+.5*np.exp(-t*17))*.6
def chimbal(a=60,d=.09): t=tt(d);return fl(rs.randn(len(t)),7800)*np.exp(-t*a)
def sino(m,d=2.4):
    t=tt(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*t+1.3*np.exp(-t*5)*np.sin(2*np.pi*f*2*t))*np.exp(-t*q) for r,a,q in((1,1,1.9),(2,.35,3),(3.01,.12,5)))*np.minimum(1,t*300)
def cama(ms,d):
    t=tt(d);x=sum(2*((hz(m+e)*t+rs.rand())%1)-1 for m in ms for e in(-.08,.05));return fl(x/len(ms)/2,hi=620)*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)
def vento(d=.35,sobe=True): t=tt(d);n=fl(rs.randn(len(t)),700,7000);e=(t/d)**2.5 if sobe else (1-t/d)**2.5;return n*e
BPM=140;q=60/BPM;c=q*4;off=0.03
# la menor: Am F Dm E
AC=[(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64])];MEL=[(0,76),(.75,72),(1.5,71),(2,69),(3,72),(3.5,71)]
for k in range(int(R['dur']/c)+1):
    t0=off+k*c;b,ch=AC[k%4];put('mel',t0,cama(ch,c+.3),.32)
    for i,(p,m) in enumerate(MEL): put('mel',t0+p*q,sino(m-(k%4==1)*0-(12 if (k%8)>5 else 0)),.085,(-1)**i*.45)
    if t0<1.6 or 6.7<=t0+.01<8.7: continue        # respiro no comeco e antes do "nao"
    for p in(0,1.5,2.75) if k%2 else(0,.75,2.5): put('bat',t0+p*q,bumbo(),.75);put('bat',t0+p*q,g808(b-12 if b>40 else b,q*(1.2 if p else 1.4),b-5 if p>2.6 else None),.50)
    put('bat',t0+2*q,palma(),.50)
    for p in np.arange(0,4,.5): put('bat',t0+p*q,chimbal(),.17,.25)
    for p in([3+i/6 for i in range(6)] if k%2 else [1.25,1.75]): put('bat',t0+p*q,chimbal(90),.11,-.3)
    if k%4==2: put('bat',t0+3.5*q,chimbal(12,.4),.13,.3)
for p in R['planos'][1:]: put('fx',max(0,p['t']-.30),vento(.32),.10,rs.uniform(-.5,.5))
for w in R['palavras']:
    if w['cor']=='branco' and 'icone' not in w: continue
    t=tt(.05);put('fx',w['t'],fl(rs.randn(len(t)),2500,9000)*np.exp(-t*120),.10,rs.uniform(-.4,.4))
    if 'icone' in w: t=tt(.16);put('fx',w['t'],np.sin(2*np.pi*(700*t+2600*t*t))*np.exp(-t*26),.10)
imp=lambda:(lambda t:np.sin(2*np.pi*(36*t+3*(1-np.exp(-t*15))))*np.exp(-t*2.4))(tt(1.6))
for t in(7.84,8.84,17.66,18.64,19.44,20.36,22.26,27.60): put('fx',t,imp(),.55)
put('fx',7.86,vento(.5,False),.16);put('fx',20.5,vento(.62),.22);put('fx',27.60,vento(.8,False),.30)
v=np.frombuffer(wave.open('voz.wav').readframes(-1),'i2')/32768.;os.remove('voz.wav');v=np.pad(v,(0,max(0,N-len(v))))[:N];v=fl(v,90);v/=abs(v).max();v=np.tanh(v*2)*.6
k=int(.08*SR);J=np.ones(k)/k;e=np.convolve(np.clip(np.convolve(abs(v),J,'same')/.1,0,1),J,'same')[:,None]
i=tt(1.6);IR=[fl(rs.randn(len(i)),300,6000)*np.exp(-i*3.8) for _ in(0,1)];IR=[x/np.sqrt((x**2).sum()) for x in IR];rev=lambda x,w:x+w*np.stack([fftconvolve(x[:,c],IR[c])[:N] for c in(0,1)],1)
x=rev(B['mel'],.5)*(1-.45*e)*.9+B['bat']*(1-.42*e)*.62+rev(B['fx'],.25)*.75+rev(np.stack([v,v],1),.07)*1.05
x*=np.minimum(1,(R['dur']-np.arange(N)/SR)/.3)[:,None];x=np.tanh(x*1.15);x*=.93/abs(x).max()
w=wave.open('audio.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())

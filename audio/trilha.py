# Trilha e efeitos sintetizados + mixagem com a voz. Uso: python3 audio/trilha.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np,json,wave
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;N=30*SR;rs=np.random.RandomState(4)
def bp(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'bandpass',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
tt=lambda d:np.arange(int(d*SR))/SR
bus={k:np.zeros((N,2)) for k in('mus','sfx','drm')}
def put(b,t,x,g=1,pan=0):
    i=int(t*SR);
    if i<0: x=x[-i:];i=0
    n=min(len(x),N-i)
    if n<=0:return
    bus[b][i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.2;bus[b][i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
hz=lambda m:440*2**((m-69)/12)
def kick(): t=tt(.4);return np.sin(2*np.pi*(46*t+9.5*(1-np.exp(-t*32))/1.0*.55))*np.exp(-t*9)
def boom(): t=tt(2.2);return (np.sin(2*np.pi*(34*t+3.4*(1-np.exp(-t*14))))*np.exp(-t*2.1)+.25*bp(rs.randn(len(t)),hi=300)*np.exp(-t*6))
def clap(): t=tt(.25);n=bp(rs.randn(len(t)),900,5200);e=sum(np.where(t>=d,np.exp(-(t-d)*70),0) for d in(0,.011,.022))+.6*np.exp(-t*18);return n*e*.55
def hat(d=.05): t=tt(d*3);return bp(rs.randn(len(t)),7500)*np.exp(-t/d*1.6)
def pluck(m,d=.7,br=5): 
    t=tt(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t+k)*np.exp(-t*(4+k*br))/k**1.25 for k in range(1,8))*(1-np.exp(-t*900))
def bell(m,d=2): t=tt(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,2.5),(2.01,.5,3.5),(3.02,.25,6),(5.4,.15,10)))
def pad(ms,d,cut=1100):
    t=tt(d);x=0
    for m in ms:
        for de in(-.07,0,.06):
            f=hz(m+de);ph=rs.rand();x=x+2*((f*t+ph)%1)-1
    x=bp(x/len(ms)/3,hi=cut,o=2);e=np.minimum(1,t/.25)*np.minimum(1,(d-t)/.3);return x*e
def bass(m,d): t=tt(d);f=hz(m);x=np.tanh(1.8*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)));return x*np.minimum(1,t*200)*np.minimum(1,(d-t)/.03)*np.exp(-t*1.2)
def whoosh(d=.5,up=True):
    t=tt(d);n=rs.randn(len(t));o=np.zeros(len(t));B=12;L=len(t)//B
    for i in range(B):
        c=500*(14**(i/B if up else 1-i/B));w=np.clip(1-abs(np.arange(len(t))/L-i-.5)/1.1,0,1);o+=bp(n,c*.6,c*1.6)*w
    return o*np.sin(np.pi*(t/d)**(1.8 if up else .6))**1.5*1.3
def pop(): t=tt(.35);return bp(rs.randn(len(t)),300,9000)*np.exp(-t*55)*1.5+np.sin(2*np.pi*(180*t+2*(1-np.exp(-t*60))))*np.exp(-t*35)
def blip(f0=600,f1=1100,d=.13): t=tt(d);return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/2/d))*np.exp(-t*22)*np.minimum(1,t*600)
def squeak(d=.4,f=700): t=tt(d);w=f*(1+.5*t/d+.05*np.sin(2*np.pi*31*t));ph=np.cumsum(w)/SR;return bp((2*(ph%1)-1),500,5000)*np.sin(np.pi*t/d)*.35*(.6+.4*np.sin(2*np.pi*47*t))
def scratch(d=.11): t=tt(d);return bp(rs.randn(len(t)),1800,6500)*np.sin(np.pi*t/d)*(.6+.4*np.sin(2*np.pi*60*t))
def ring(): t=tt(.36);x=(np.sin(2*np.pi*1340*t)+np.sin(2*np.pi*1610*t)+.4*np.sin(2*np.pi*3150*t))*(.55+.45*np.sign(np.sin(2*np.pi*22*t)));return x*np.minimum(1,t*100)*np.minimum(1,(.36-t)/.05)*.4
def tick(): t=tt(.06);return bp(rs.randn(len(t)),2500,8000)*np.exp(-t*160)+np.sin(2*np.pi*2100*t)*np.exp(-t*140)*.5
def riser(d): t=tt(d);return bp(rs.randn(len(t)),900,9000)*(t/d)**3*.7+np.sin(2*np.pi*(180*t+500*t**3/3/d/d))*(t/d)**2*.25
# --- score: D minor tension -> D major release
Dm=[50,57,62,65];Bb=[46,53,58,62];Gm=[43,55,58,62];A=[45,52,57,61]
D=[50,57,62,66];G=[43,55,59,62];Bm=[47,54,59,62];Asus=[45,52,57,62]
prog=[(0,2,Dm),(2,2.5,Bb),(4.5,2.5,Gm),(7,2,A),(9,2,D),(11,2,G),(13,2,Bm),(15,2,Gm),(17,1,A),(18,1.5,D),(19.5,2,A),(21.5,1.3,D),(22.8,2.2,G),(25,1.5,Bm),(26.5,2,G),(28.5,1.5,D)]
for t,d,c in prog:
    hap=t>=9;put('mus',t,pad([m+12 for m in c],d+.2,1500 if hap else 800),.30 if hap else .26)
    if t not in(7,): 
        for i in np.arange(0,d-.01,.5): 
            if t in(19.5,): continue
            put('mus',t+i,bass(c[0]-12,.42),.34)
def arp(t0,t1,step,oct_,g):
    i=0
    for t in np.arange(t0,t1-.01,step):
        c=[c for a,d,c in prog if a<=t+1e-6<a+d][0];m=c[[1,2,3,2,1,3,2,3][i%8]]+oct_;put('mus',t,pluck(m),g*(1 if i%2==0 else .7),.5*(-1)**i);i+=1
arp(.0,4.5,.25,12,.12);arp(4.5,7,.25,12,.15);arp(9,19.5,.25,24,.13);arp(21.5,29.4,.25,24,.15)
for t,m in[(9.45,86),(11,83),(12,81),(13,78),(13.66,86),(18.32,90),(21.5,86),(22.86,88),(26.0,85),(26.5,83),(28.5,86)]: put('mus',t,bell(m),.09,.2)
# drums
for t in np.arange(0,7,1): put('drm',t,kick(),.6)
for t in np.arange(4.5,7,.5): put('drm',t+.25,hat(),.07,.3)
def groove(a,b,cl=True):
    for t in np.arange(a,b-.01,.5):
        put('drm',t,kick(),.72);put('drm',t+.25,hat(.04),.10,.3);put('drm',t+.125,hat(.02),.04,-.3);put('drm',t+.375,hat(.02),.05,-.3)
        if cl and round((t-a)*2)%2==1: put('drm',t,clap(),.34)
groove(9,15);groove(15,17,False);groove(18,19.5);groove(21.5,28.5);groove(28.5,29.6,False)
# --- sfx on cuts
for t in(2,4.5,11,13,15,18,22.8,25,26.5): put('sfx',t-.32,whoosh(.5),.30,rs.uniform(-.4,.4))
for t in(0,7,9,21.5): put('sfx',t,boom(),.75)
put('sfx',18,boom(),.4);put('sfx',26.5,boom(),.35)
put('sfx',.05,whoosh(.4,False),.25)
t=tt(.8);pf=bp(rs.randn(len(t)),700,4200)*(.55+.45*np.sin(2*np.pi*(38*t-14*t*t)))*np.minimum(1,t*40)*np.exp(-t*1.6)+.35*np.sign(np.sin(2*np.pi*(190*t-70*t*t)))*np.exp(-t*2.5)*.4
put('sfx',3.68,pf,.36,.2)
for t in(4.62,5.24,5.86,6.48): put('sfx',t,ring(),.085)
for t in(4.95,5.35,5.75,6.1): put('sfx',t,blip(),.24,.3)
put('sfx',8.10,boom(),.8);put('sfx',8.10,clap(),.35);put('sfx',8.16,riser(.82),.32)
put('sfx',9.05,squeak(.35,620),.12,.4);put('sfx',11.3,whoosh(.6),.2)
put('sfx',11.85,tick(),.5);put('sfx',11.95,blip(800,1500),.2);put('sfx',12.25,whoosh(.45),.12)
for t in(13.2,13.3,13.36): put('sfx',t,blip(300,700,.16),.2,-.4)
for t in(15.5,15.98): put('sfx',t,whoosh(.28,False),.3)
for k in range(4): put('sfx',16.2+k*.19,scratch(),.42,-.5+k*.25);put('sfx',16.29+k*.19,scratch(),.42,-.5+k*.25)
put('sfx',17.1,blip(400,1300,.2),.34,.5);put('sfx',17.3,riser(.7),.2)
put('sfx',18.32,squeak(.3,800),.16);put('sfx',18.32,clap(),.3)
for i in range(3): put('sfx',19.65+i*.65,tick(),.7);put('sfx',19.65+i*.65,kick(),.9);put('sfx',19.65+i*.65,bell(74+i*3,1),.12)
for i in np.arange(19.98,21.4,.3): put('sfx',i,tick(),.22)
put('sfx',20.2,riser(1.3),.42)
for t,g in((21.5,.6),(21.72,.35),(21.88,.4),(22.1,.38),(22.3,.45)):
    put('sfx',t,boom()[:SR],g*.6);c=tt(1.1);cr=bp(rs.randn(len(c)),3000)*(rs.rand(len(c))>.997)*np.exp(-c*2);put('sfx',t+.12,cr,g*2.6,rs.uniform(-.7,.7))
for k in range(6): put('sfx',22.85+k*.09,blip(400+k*80,900+k*100,.12),.10,rs.uniform(-.7,.7))
put('sfx',26.0,boom(),.55);put('sfx',26.0,clap(),.3)
for i,t in enumerate((26.9,27.6,28.3,29.0)): c=tt(.3);put('sfx',t-.05,bp(rs.randn(len(c)),400,2600)*np.sin(np.pi*c/.3)**.6,.16);put('sfx',t,squeak(.26,560+i*110),.13+.02*i)
put('sfx',27.0,blip(350,900,.18),.3)
for t in(28.75,29.35): put('sfx',t,tick(),.6)
# sidechain, reverb, ducking
v=np.load('vo_new.npy').astype(float)
v=bp(v,85);v=v/abs(v).max();v=np.tanh(v*1.9)*.62
env=np.abs(v);k=int(.09*SR);env=np.convolve(env,np.ones(k)/k,'same');env=np.clip(env/.10,0,1);env=np.convolve(env,np.ones(k)/k,'same')
ir=tt(1.5);IR=[bp(rs.randn(len(ir)),250,6500)*np.exp(-ir*4.2) for _ in(0,1)];IR=[i/np.sqrt((i**2).sum()) for i in IR]
def rev(x,w): return x+w*np.stack([fftconvolve(x[:,c],IR[c])[:N] for c in(0,1)],1)
mus=rev(bus['mus'],.35);sfx=rev(bus['sfx'],.18);drm=bus['drm']
fade=np.minimum(1,(30-np.arange(N)/SR)/.25)[:,None]
def out(name,voice):
    d=(1-.68*env)[:,None] if voice else 1
    m=mus*1.15*d+drm*.8*(1-.55*env[:,None] if voice else 1)+sfx*.85*(1-.55*env[:,None] if voice else 1)
    if voice: m=m*.56+rev(np.stack([v,v],1),.05)*1.5
    m=np.tanh(m*1.05*fade);m*=.93/abs(m).max();w=wave.open(name,'w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes())
out('mix.wav',1)
x=np.stack([v,v],1)*fade;x*=.89/abs(x).max();w=wave.open('mix_voz.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes())
r=lambda x:20*np.log10(np.sqrt((x**2).mean()));print('voice',r(v[env>.5]),'bed under voice',r((mus*1.15*(1-.68*env)[:,None]+drm*.6+sfx*.6)[env>.5]*.8))

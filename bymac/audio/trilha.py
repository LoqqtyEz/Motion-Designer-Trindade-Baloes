# Trilha, efeitos (SFX) e mixagem com a voz. Tudo sintetizado aqui, sem samples de terceiros.
# Uso: python3 audio/trilha.py   (le cues.json e voz.wav; grava mix.wav, mix_sem_musica.wav)
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import json,wave,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve,stft,istft
from scipy.ndimage import maximum_filter1d,uniform_filter1d
C=json.load(open('cues.json'));SR=48000
# passa os tempos da animacao para os do video (trechos esticados em C['segura'], ver src/main.js)
xa,xv,ex=[0.],[0.],0.
for a,b,n in C.pop('segura'):
    u=np.linspace(0,1,200);L=(b-a)/30;M=L+n/30;xa+=list(a/30+L*(3*u*u-2*u**3)+M*(2*u**3-3*u*u+u));xv+=list(a/30+ex+M*u);ex+=n/30
xa+=[xa[-1]+99];xv+=[xv[-1]+99];C={k:float(np.interp(v,xa,xv)) for k,v in C.items()}
D=C['dur'];N=int(D*SR);rs=np.random.RandomState(7)
K=dict(click=C['para']-.16,hit=C['tudo']+.10,s3=C['novo']-.22,s4=C['bymac']-.34,s5=C['iphone']-.24,s6=C['tudo2']-.24,s7=C['com']-.22,s8=C['o']-.20,pop=C['site']-.06,s9=C['clica']-.30,clk=C['clica']+.24,logo=C['logo'])
E5=[K['s5'],C['macbook']-.24,C['ipad']-.24,C['watch']-.24,K['s6']]
tt=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def flt(x,lo=None,hi=None,o=2):
    s=butter(o,[lo,hi],'bandpass',fs=SR,output='sos') if lo and hi else butter(o,lo,'high',fs=SR,output='sos') if lo else butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=0)
bus={k:np.zeros((N,2)) for k in('mus','bas','drm','sfx')}
def put(b,t,x,g=1.,pan=0.):
    i=int(round(t*SR))
    if x.ndim==1:
        p=np.asarray(pan)*np.ones(len(x));x=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*1.2
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0:bus[b][i:i+n]+=x[:n]*g
# ruido com centro de frequencia variavel (whooshes de verdade, sem degraus)
def sweep(d,f0,f1,amp,bw=.55,curve=1.,seed=0):
    n=int(d*SR);r=np.random.RandomState(seed);x=r.randn(n+2048);f,t,Z=stft(x,SR,nperseg=1024,noverlap=768);u=np.clip(t/d,0,1)**curve
    fc=f0*(f1/f0)**u;G=np.exp(-.5*((np.log2(np.maximum(f,20))[:,None]-np.log2(fc)[None])/bw)**2);_,y=istft(Z*G,SR,nperseg=1024,noverlap=768);y=y[:n];y/=np.sqrt((y**2).mean())+1e-9
    return y*amp(np.arange(n)/n)*.25
def whoosh(d=.5,f0=350,f1=5200,peak=.62,seed=0):  # sobe ate o corte e apaga
    return sweep(d,f0,f1,lambda u:np.where(u<peak,(u/peak)**2.4,np.maximum(0,1-(u-peak)/(1-peak))**1.6),seed=seed)
def whip(d=.42,seed=0):
    a=sweep(d,700,3800,lambda u:np.sin(np.pi*np.clip(u,0,1)**.8)**2.2,.5,1,seed);b=sweep(d,160,420,lambda u:np.sin(np.pi*np.clip(u,0,1)**.8)**2,.5,1,seed+50);return a+b*.9
def kick(d=.42): t=tt(d);return np.tanh(1.7*np.sin(2*np.pi*(47*t+7.2*(1-np.exp(-t*30))/1.6)))*np.exp(-t*8)+flt(rs.randn(len(t)),2500)*np.exp(-t*220)*.35
def boom(d=2.4,f=36): t=tt(d);return np.tanh(1.5*np.sin(2*np.pi*(f*t+3.8*(1-np.exp(-t*12)))))*np.exp(-t*2.0)+flt(rs.randn(len(t)),None,420)*np.exp(-t*7)*.8+flt(rs.randn(len(t)),1500,9000)*np.exp(-t*26)*.45
def clap():
    t=tt(.28);n=flt(rs.randn(len(t)),900,7000);e=sum(np.where(t>=d,np.exp(-(t-d)*90),0) for d in(0,.010,.021))+.55*np.exp(-t*20);return n*e*.5
def hat(d=.035): t=tt(d*4);return flt(rs.randn(len(t)),8000)*np.exp(-t/d)
def blip(f0,f1,d=.12,k=24): t=tt(d);return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/2/d))*np.exp(-t*k)*np.minimum(1,t*900)
def bubble(f=420,d=.20): t=tt(d);w=f*(1+1.6*(t/d)**.6);return (np.sin(2*np.pi*np.cumsum(w)/SR)+.25*np.sin(4*np.pi*np.cumsum(w)/SR))*np.exp(-t*19)*np.minimum(1,t*700)
def click(k=1.):  # botao de mouse: aperta e solta
    o=np.zeros(int(.16*SR))
    for d,f,g in((0,2600,1),(.075,3500,.6)):
        t=tt(.05);x=(flt(rs.randn(len(t)),1600,9000)*np.exp(-t*420)+np.sin(2*np.pi*f*t)*np.exp(-t*330)*.5+np.sin(2*np.pi*240*t)*np.exp(-t*160)*.5)*g;i=int(d*SR);o[i:i+len(x)]+=x
    return o*k
def key(): t=tt(.05);return flt(rs.randn(len(t)),1200,7000)*np.exp(-t*260)+np.sin(2*np.pi*(320+rs.rand()*120)*t)*np.exp(-t*150)*.5
def tick(f=2400): t=tt(.04);return np.sin(2*np.pi*f*t)*np.exp(-t*190)+flt(rs.randn(len(t)),4000)*np.exp(-t*400)*.5
def bell(m,d=2.2,b=1.): t=tt(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*q) for r,a,q in((1,1,2.4),(2.0,.45*b,3.6),(3.01,.28*b,5.5),(5.43,.16*b,9)))*np.minimum(1,t*500)
def shimmer(d,ms,seed=0):
    r=np.random.RandomState(seed);o=np.zeros((int((d+1.2)*SR),2))
    for i in range(int(d*26)):
        x=bell(ms[r.randint(len(ms))]+12*r.randint(1,3),.9)*r.rand()*.25;p=r.rand()*1.4-.7;j=int(r.rand()**.8*d*SR);n=min(len(x),len(o)-j);o[j:j+n,0]+=x[:n]*(1-p)/2;o[j:j+n,1]+=x[:n]*(1+p)/2
    return o
def riser(d,seed=3): t=tt(d);u=t/d;return sweep(d,500,8500,lambda u:u**2.6,.8,1,seed)*1.1+np.sin(2*np.pi*np.cumsum(110*2**(u*2.4))/SR)*u**2.2*.18+np.sin(2*np.pi*np.cumsum(165*2**(u*2.4))/SR)*u**2.4*.12
def saw(f,d,n=5,det=.10):
    t=tt(d);x=0
    for i in range(n):x=x+2*((f*2**((i-(n-1)/2)*det/12/ (n/2))*t+rs.rand())%1)-1
    return x/n
def chord(ms,d,cut0,cut1,at=.01,rel=.12):
    t=tt(d);L=sum(saw(hz(m),d) for m in ms)/len(ms);R=sum(saw(hz(m),d) for m in ms)/len(ms);o=np.stack([L,R],1);lo=flt(o,None,cut0);hi=flt(o,None,cut1);e=np.exp(-t*5)[:,None];y=lo*(1-e)+hi*e
    return y*(np.minimum(1,t/at)*np.minimum(1,(d-t)/rel))[:,None]
def bass(m,d): t=tt(d);f=hz(m);return np.tanh(2.1*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*np.minimum(1,t*250)*np.minimum(1,(d-t)/.03)
def pluck(m,d=.5): t=tt(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*t+k*.7)*np.exp(-t*(6+k*6))/k for k in range(1,9))*np.minimum(1,t*900)
# ---------- musica: 120 BPM, grade ancorada no inicio da vitrine ----------
B=.5;g0=K['s5']-np.ceil(K['s5']/B)*B
beat=lambda a,b,s=1.:[x for x in np.arange(g0,D,B*s) if a-1e-3<=x<b-1e-3]
Fm=[53,56,60,63];Db=[49,56,61,65];Ab=[51,56,60,63];Eb=[51,55,58,65]
prog=[Fm,Db,Ab,Eb];roots=[29,25,32,27]
EX=int(round(ex/B))  # batidas a mais: depois do s8 o compasso recomeca a contar no mesmo ponto
conta=lambda t:int(round((t-g0)/B*4))/4-(EX if t>=K['s8']-.01 else 0)
def bar(t):return int(np.floor(conta(t)/4+1e-6))%4
# pad de fundo do gancho com filtro abrindo
u=chord([m+12 for m in Fm],K['click']+.05,500,900,.4,.02);put('mus',0,u*(np.linspace(.35,1,len(u))[:,None]),.5)
for i,t in enumerate(np.arange(.0,K['click']-.05,.25)):put('mus',t,pluck([77,80,84,87,84,80][i%6]),.085,.4*(-1)**i)
put('sfx',K['click']-.85,riser(.85),.42)
# silencio curto no "para tudo", depois o groove
for a,b,full in((K['s3'],K['s4'],0),(K['s4'],K['s5'],1),(K['s5'],K['s6'],2),(K['s6'],K['s7'],2),(K['s7'],K['s8'],1),(K['s8'],K['s9'],1),(K['logo'],D-1.9,2)):
    for t in beat(a,b):
        k=int(round(conta(t)))
        if a==K['s7'] and t>=b-B*EX-.01:                     # batida extra: respiro com virada curta
            for q in(0,.25,.375):put('drm',t+q,clap(),.16+.3*q)
            continue
        if full==2 or (full==1 and k%2==0) or (full==0 and k%4==0):put('drm',t,kick(),.80)
        if full and k%2==1:put('drm',t,clap(),.36)
        put('bas',t+(.25 if full==2 else 0),bass(roots[bar(t)]+(12 if full==2 and k%4==3 else 0),.22 if full==2 else .46),.40)
        if k%4==0 or t-a<B:
            put('mus',t,chord([m+12 for m in prog[bar(t)]],min(4*B-(conta(t)*B)%(4*B),b-t)+.05,900 if full<2 else 1500,3200 if full==2 else 1800,.015),.40 if full==2 else .34)
    for i,t in enumerate(beat(a,b,.25)):
        if full:put('drm',t,hat(.045 if i%4==2 else .018),.13 if i%4==2 else .055,.25*(-1)**i)
        c=prog[bar(t)]
        if full and i%8 in(0,3,6,7,10,13):put('mus',t,pluck(c[[0,2,3,1,2,3,0,2][i%8]]+24),.12 if full==2 else .10,.5*(-1)**i)
# chamada final: acordes sustentados, arpejo subindo e rufo ate o logo
for i,t in enumerate(beat(K['s9']+.2,K['logo']-.05,.5)):
    c=prog[bar(t)];put('mus',t,pluck(c[i%4]+24+(12 if i%4==3 else 0)),.13,.7*(-1)**i)
    if i%4==0:put('mus',t,chord([m+12 for m in c],1.05,700,1500+i*160,.02),.36);put('bas',t,bass(roots[bar(t)],.9),.34)
n=16
for i in range(n):
    t=K['logo']-2*B+2*B*(i/n)**.86;put('drm',t,clap(),.07+.20*(i/n)**2)
for x in(K['s6'],K['logo']):put('drm',x,sweep(1.8,7000,5200,lambda u:np.exp(-u*5),1.1,1,9),.55)  # prato
fe=chord([m+12 for m in Ab]+[68,75],2.4,1400,3000,.01,1.4);put('mus',D-1.95,fe,.44);put('bas',D-1.95,bass(32,1.7)*np.exp(-tt(1.7)*1.4),.45)
# ---------- SFX sincronizados ----------
s=lambda t,x,g=1.,p=0.:put('sfx',t,x,g,p)
for w in('vai','comprar','um','iphone0'):
    for j in range(3):s(C[w]-.06+j*.065,key(),.20,-.2+.1*j)
s(C['iphone0']-.24,whoosh(.55,260,3000,.55,1),.50);s(C['iphone0']-.02,bubble(300,.24),.30);s(C['iphone0']+.02,shimmer(.35,[72,75,79],2),.10)
s(K['click']-.10,click(),.95,.35);s(K['click'],whoosh(.40,500,7000,.30,4),.75,np.linspace(.4,-.1,int(.40*SR)));s(K['click']+.03,boom(1.0,48),.35)
s(C['para']-.03,boom(1.2,44),.75);s(C['para']-.03,clap(),.4)
s(K['hit']-.42,sweep(.42,5200,420,lambda u:u**2,.5,1,6),.75)          # queda do iPhone
s(K['hit'],boom(2.6,33),1.15);s(K['hit'],clap(),.6);s(K['hit']+.02,shimmer(.7,[65,72,77],5),.16)
t=tt(.5);s(K['hit']+.02,np.sin(2*np.pi*(90*t+6*np.sin(2*np.pi*13*t)*np.exp(-t*6)))*np.exp(-t*8),.30)      # mola (squash)
s(K['s3']-.12,whoosh(.45,400,4200,.5,7),.45);s(K['s3']+.10,bubble(260,.22),.40)
s(C['semi']-.22,whip(.46,8),.60,np.linspace(-.6,.6,int(.46*SR)));s(C['semi']+.10,click(),.45,.4);s(C['semi']+.12,bell(84,.8),.10,.3)
s(K['s4']-.30,whoosh(.52,300,6500,.60,10),.70);s(K['s4']-.02,boom(1.8,40),.58)
t=tt(.62);hum=flt(2*((58*t*(1+t*.6))%1)-1,180,3800)*np.sin(np.pi*np.clip(t/.62,0,1))**.7;s(K['s4']+.04,hum*(.6+.4*np.sign(np.sin(2*np.pi*31*t))),.08)   # LED ligando
for i in range(16):s(K['s4']+.05+i*.034,tick(1500+i*170),.075,-.8+i*.105)
for i in range(5):s(C['bymac']-.04+i*.083,tick(2100+i*90),.12,-.3+i*.1)
for i in range(10):s(C['alpha']-.04+i*.055,tick(2300+i*60),.09,-.3+i*.07)
s(C['bymac']+.02,bell(77,1.8),.13);s(C['alpha']+.05,bell(84,1.8),.10,.2)
s(C['tem']-.14,whoosh(.36,500,3600,.5,11),.28);s(C['dois']-.02,bubble(420,.18),.42,-.35);s(C['dois']+.08,bubble(560,.18),.42,.35)
for i,x in enumerate(E5[:4]):
    p=np.linspace(*((.0,.0) if i%2==0 else (.8,-.8)),int(.46*SR));s(x-.16,whip(.46,20+i),.80,p);s(x+.10,boom(.7,52),.26);s(x+.20,bubble(230+40*i,.2),.24)
s(E5[1]+.16,sweep(.34,900,2300,lambda u:np.sin(np.pi*u),.28,1,31),.16);s(E5[1]+.50,click(),.35)          # tampa do MacBook
s(C['ipad']+.18,tick(1900),.45,.3);s(C['ipad']+.18,key(),.4,.3)                                             # toque do Pencil
for i in range(9):s(E5[3]+.06+i*.030*(1+i*.13),tick(3000-i*90),.13,.4-i*.06)                                 # giro da coroa
s(C['watch']+.22,blip(180,150,.10,30),.45);s(C['watch']+.34,blip(180,150,.10,30),.40)
s(K['s6']-.55,riser(.60,13),.40);s(K['s6'],boom(2.2,35),.85);s(K['s6']-.05,whoosh(.9,240,2600,.30,14),.55);s(K['s6']+.10,shimmer(1.7,[68,72,75,79],15),.15)
for i,w in enumerate(('universo','apple','so')):s(C[w]-.02,bell([80,84,87][i],1.3),.10,[-.3,.3,0][i])
s(K['s7']-.20,whip(.50,16),.75);s(K['s7']+.12,bubble(240,.22),.30)
for i in range(3):s(C['atend']+.02+i*.16-.10,whoosh(.22,600,3600,.6,17+i),.22,[-.6,.6,-.6][i]);s(C['atend']+.03+i*.16,bubble(330+90*i,.18),.42,[-.5,.5,-.5][i])
s(C['voce']+.12,blip(500,880,.12),.20);s(C['voce']+.38,blip(560,940,.10),.13)
for i in range(13):s(K['s8']+.10+.55*(i/13)**.8,tick(1300+i*30),.16*(1-i/18),.1)                              # rolagem do feed
s(K['s8']-.10,whoosh(.6,300,3000,.45,21),.45)
s(C['bio']-.14,sweep(.22,900,4200,lambda u:np.sin(np.pi*u),.45,1,22),.25,.3);s(C['bio']+.02,click(),.80,.05);s(C['bio']+.03,bell(82,1.3),.13)
s(K['pop']-.34,whoosh(.42,300,4600,.78,23),.50);s(K['pop'],bubble(300,.26),.60);s(K['pop']+.02,shimmer(.5,[72,77,80],24),.13)
s(K['s9']-.12,whip(.52,25),.70);s(K['s9']+.22,bubble(210,.22),.35)
s(K['clk']-.03,click(),1.05);s(K['clk'],boom(1.2,46),.55);s(K['clk']+.02,shimmer(.6,[72,77,84],26),.14)
s(K['logo']-1.0,riser(1.0,27),.50);s(K['logo'],boom(2.8,32),1.05);s(K['logo'],shimmer(1.7,[68,72,75,80,84],28),.20)
for i in range(5):s(K['logo']+.20+i*.05,tick(1700+i*160),.14,-.4+i*.2)
s(K['logo']+.05,bell(80,2.6),.16,-.2);s(K['logo']+.12,bell(87,2.6),.12,.2)
for i in range(2):s(K['logo']+.42+i*.12,bubble(380+120*i,.18),.34)
for i in range(3):s(K['logo']+.30+i*.07,whoosh(.4,260,2200,.6,29+i),.20,[-.4,0,.5][i])
# ---------- mixagem ----------
w=wave.open('voz.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;assert w.getframerate()==SR and w.getnchannels()==1
v=np.pad(v,(0,max(0,N-len(v))))[:N];v=flt(v,85)
v=v+.18*flt(v,2800,6200)+.24*flt(v,8000)                       # presenca e ar
def comp(x,th,ratio,at,rl):
    e=np.sqrt(uniform_filter1d(x**2,int(.012*SR))+1e-12);g=np.where(e>th,(e/th)**(1/ratio-1),1.);a=np.exp(-1/(rl*SR/64));o=[];q=1.
    for z in g[::64]:q=min(z,q*a+z*(1-a)) if z<q else q*a+z*(1-a);o.append(q)
    return x*np.interp(np.arange(len(x)),np.arange(len(o))*64,o)
v/=abs(v).max();v=comp(v,.16,3.2,.004,.09);v/=abs(v).max();v=np.tanh(v*1.7)/np.tanh(1.7)*.80
env=uniform_filter1d(np.clip(maximum_filter1d(np.abs(v),int(.12*SR))/.16,0,1),int(.10*SR))
ir=tt(1.9);IR=[flt(rs.randn(len(ir)),280,7500)*np.exp(-ir*3.7)*np.minimum(1,ir*160) for _ in(0,1)];IR=[i/np.sqrt((i**2).sum()) for i in IR]
rev=lambda x,k:x+k*np.stack([fftconvolve(x[:,c],IR[c])[:N] for c in(0,1)],1)
sc=np.ones(N)
for a,b,full in((K['s4'],K['s6'],1),(K['s6'],K['s9'],1),(K['logo'],D-1.9,1)):
    for t in beat(a,b):
        i=int(t*SR);z=np.arange(int(.30*SR))/SR;d=1-.55*np.exp(-z*11);m=min(len(d),N-i);sc[i:i+m]=np.minimum(sc[i:i+m],d[:m])
fade=np.minimum(1,(D-np.arange(N)/SR)/.35)[:,None];duck=lambda k:(1-k*env)[:,None]
def abre(x,k):  # alarga o estereo sem mexer no grave
    m=x.mean(1);d=(x[:,0]-x[:,1])/2*k;z=flt(m,500);h=np.concatenate([np.zeros(int(.013*SR)),z])[:N];return np.stack([m+d+h*.32,m-d-h*.32],1)
mus=abre(rev(bus['mus'],.30),1.7)*sc[:,None];bas=bus['bas']*sc[:,None];sfx=rev(bus['sfx'],.16);sfx-=np.mean(sfx,0)
V=rev(np.stack([v,v],1),.045)
def grava(n,m):
    m=m*fade;m=np.tanh(m*.95)/np.tanh(.95);m*=.94/abs(m).max();o=wave.open(n,'w');o.setnchannels(2);o.setsampwidth(2);o.setframerate(SR);o.writeframes((m*32767).astype('<i2').tobytes())
bed=mus*.62*duck(.52)+bas*.42*duck(.25)+bus['drm']*.46*duck(.30);fx=sfx*.64*duck(.28)
grava('mix.wav',V*.88+bed+fx);grava('mix_sem_musica.wav',V*.88+fx)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);on=env>.5
print('voz %.1f dB | musica sob a voz %.1f dB | sfx sob a voz %.1f dB'%(rms(V[on]*.88),rms(bed[on]),rms(fx[on])))

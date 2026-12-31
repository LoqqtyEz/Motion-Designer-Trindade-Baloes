# Trilha original (120 BPM, la menor), efeitos sonoros e mixagem. Tudo sintetizado aqui.
# Uso: python3 audio/som.py  -> audio/mix.wav (com voz) e audio/mix_sem_voz.wav
import json,os,subprocess,wave,numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
J=json.loads(subprocess.check_output(['node','-e',"import('./src/time.js').then(m=>console.log(JSON.stringify(m)))"]))
S,T,DUR=J['S'],J['T'],J['DUR'];SR=48000;N=int((DUR+.5)*SR);rng=np.random.default_rng(7)
t_=lambda d:np.arange(int(d*SR))/SR
def bq(x,f,kind,o=2):
    f=np.clip(np.array(f,float),20,SR*.47);return sosfilt(butter(o,f/(SR/2),kind,output='sos'),x,axis=0)
class Bus:
    def __init__(s):s.a=np.zeros((N,2))
    def add(s,at,x,g=1,pan=0):
        x=np.asarray(x,float);x=np.stack([x,x],1) if x.ndim==1 else x
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414;i=int(round(at*SR));o=0
        if i<0:o=-i;i=0
        n=min(len(x)-o,N-i)
        if n>0:s.a[i:i+n]+=x[o:o+n]*g*np.array([l,r])
def ir(d,dec,lo,hi,pre=.012):
    n=t_(d);x=rng.standard_normal((len(n),2))*np.exp(-n/dec)[:,None];x=bq(bq(x,hi,'low'),lo,'high');x[:int(pre*SR)]=0;return x/np.sqrt((x**2).sum(0))
IRb,IRs=ir(2.6,.55,260,6500),ir(.7,.13,350,8000)
rev=lambda x,h:np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1)
env=lambda n,a,d:np.minimum(1,n/max(a,1e-4))*np.exp(-np.maximum(0,n-a)/d)
nz=lambda n:rng.standard_normal(len(n))
hz=lambda m:440*2**((m-69)/12)
# ---------- instrumentos ----------
def kick(v=1):
    n=t_(.42);f=46+120*np.exp(-n/.028);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-n/.13);x+=bq(nz(n),3500,'high')*np.exp(-n/.004)*.35;return np.tanh(x*1.7)*v
def clap():
    n=t_(.3);e=sum(np.where(n>=d,np.exp(-(n-d)/.009),0) for d in(0,.011,.021))*.5+np.where(n>=.03,np.exp(-(n-.03)/.075),0);x=nz(n)*e;return bq(bq(x,900,'high'),7500,'low')*.8
def hat(o=False):
    n=t_(.22 if o else .06);return bq(nz(n),8200,'high',4)*np.exp(-n/(.07 if o else .014))
def shaker():
    n=t_(.09);return bq(bq(nz(n),5200,'high'),11000,'low')*np.sin(np.pi*np.minimum(1,n/.085))**2
def saw(f,n,det=0):
    p=np.cumsum(np.full(len(n),f*2**(det/1200)))/SR+rng.random();k=int(min(24,SR*.4/f));return sum(np.sin(2*np.pi*p*h)/h for h in range(1,k+1))*.6
def pluck(m,d=.5,br=1):
    n=t_(d);f=hz(m);x=0
    for h in range(1,9):x=x+np.sin(2*np.pi*f*h*n*(1+.0004*h*h))/h**1.1*np.exp(-n*(5+h*4.5/br))
    x+=.35*np.sin(2*np.pi*f*n+2.2*np.exp(-n*22)*np.sin(2*np.pi*f*3.01*n))*np.exp(-n*7);return x*np.minimum(1,n/.002)*.5
def bass(m,d):
    n=t_(d);f=hz(m);x=np.sin(2*np.pi*f*n)+.45*bq(saw(f,n),520,'low')+.2*np.tanh(3*np.sin(2*np.pi*f*n));return x*np.minimum(1,n/.006)*np.minimum(1,(d-n)/.03)*.6
def pad(ms,d,cut=1500):
    n=t_(d);o=np.zeros((len(n),2))
    for m in ms:
        for c in(0,1):o[:,c]+=saw(hz(m),n,-7+c*4)+saw(hz(m),n,6-c*3)
    o=bq(o,cut,'low');e=np.minimum(1,n/.06)*np.minimum(1,(d-n)/.12);return o*e[:,None]*.09
def stab(ms,d=.34):
    n=t_(d);o=np.zeros((len(n),2))
    for m in ms:
        for c in(0,1):o[:,c]+=saw(hz(m),n,-9+c*5)+saw(hz(m),n,8-c*4)
    lo=bq(o,900,'low');hi=bq(o,4200,'low');k=np.exp(-n/.06)[:,None];return (hi*k+lo*(1-k))*np.exp(-n/.14)[:,None]*np.minimum(1,n/.003)[:,None]*.16
# ---------- efeitos ----------
def whoosh(d=.5,f0=300,f1=3500,pk=.6,rs=1.1,pan=(-.6,.6)):
    n=t_(d);u=n/d;fc=f0*(f1/f0)**np.where(u<pk,(u/pk)**1.4,1-(u-pk)/(1-pk)*.55);x=nz(n);y=np.zeros(len(n));lo=bp=0.;g=2*np.sin(np.pi*np.minimum(fc,SR/7)/SR);q=rs
    xl,gl=x.tolist(),g.tolist();out=[0.]*len(n)
    for i in range(len(xl)):
        lo+=gl[i]*bp;h=xl[i]-lo-q*bp;bp+=gl[i]*h;out[i]=bp
    y=np.array(out);e=np.where(u<pk,(u/pk)**2.2,(np.maximum(0,1-(u-pk)/(1-pk)))**1.8);y=y*e;p=np.interp(u,[0,1],pan);y/=np.abs(y).max()+1e-9
    return np.stack([y*np.cos((p+1)*np.pi/4),y*np.sin((p+1)*np.pi/4)],1)*1.2
def pop(f=520,up=1.9,d=.09):
    n=t_(d);fr=f*(1+(up-1)*np.minimum(1,n/(d*.55)));return np.sin(2*np.pi*np.cumsum(fr)/SR)*env(n,.003,d*.28)
def thump(f=70,d=.35):
    n=t_(d);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-n/.02)))/SR)*np.exp(-n/(d*.3)))+bq(nz(n),1200,'low')*np.exp(-n/.012)*.5
def boom():
    n=t_(1.6);f=34+70*np.exp(-n/.07);x=np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-n/.42));c=bq(bq(nz(n),300,'high'),5000,'low')*np.exp(-n/.10)*.5;return x+c
def tick(f=2300,d=.03):
    n=t_(d);return (np.sin(2*np.pi*f*n)+.5*np.sin(2*np.pi*f*2.7*n))*np.exp(-n/.0045)+bq(nz(n),4000,'high')*np.exp(-n/.0012)*.5
def click():
    a=tick(1500,.04)*.8;b=tick(2600,.04);o=np.zeros(int(.12*SR));o[:len(a)]+=a;k=int(.062*SR);o[k:k+len(b)]+=b*.7;return o
def clack():
    n=t_(.2);x=np.sin(2*np.pi*np.cumsum(190+260*np.exp(-n/.008))/SR)*np.exp(-n/.035)+bq(nz(n),2200,'high')*np.exp(-n/.004)*.9;return np.tanh(x*1.5)
def boing(f=170,d=.4,w=9):
    n=t_(d);fr=f*(1+.55*np.exp(-n/.12)*np.sin(2*np.pi*w*n));return (np.sin(2*np.pi*np.cumsum(fr)/SR)+.25*np.sin(4*np.pi*np.cumsum(fr)/SR))*env(n,.004,d*.3)
def mar(m,d=.55):
    n=t_(d);f=hz(m);return np.sin(2*np.pi*f*n)*np.exp(-n/.17)+.35*np.sin(2*np.pi*f*3.93*n)*np.exp(-n/.035)+.12*np.sin(2*np.pi*f*9.2*n)*np.exp(-n/.012)
def riser(d,f0=400,f1=9000):
    n=t_(d);u=n/d;x=np.zeros(len(n));k=16
    s=nz(n);a=[bq(bq(s,f0*(f1/f0)**(i/k)*.75,'high'),min(f0*(f1/f0)**(i/k)*1.4,20000),'low') for i in range(k+1)]
    p=u*k;i=np.minimum(k-1,p.astype(int));w=p-i;A=np.stack(a);j=np.arange(len(n));x=A[i,j]*(1-w)+A[i+1,j]*w;x/=np.abs(x).max();to=np.sin(2*np.pi*np.cumsum(180*(5)**u)/SR)*.18;y=(x*.8+to)*u**2.4;return np.stack([y,np.roll(y,300)],1)
def shimmer(ms,d=1.2,k=14,seed=1):
    r=np.random.default_rng(seed);o=np.zeros((int((d+1)*SR),2))
    for i in range(k):
        a=int(r.random()**1.5*d*SR);x=mar(ms[r.integers(len(ms))]+24,.4)*(.25+.5*r.random())*(1-a/(d*SR)*.6);p=r.random();o[a:a+len(x),0]+=x*p;o[a:a+len(x),1]+=x*(1-p)
    return o*.35
def swish(d=.22,f0=900,f1=5200,pan=(0,0)):return whoosh(d,f0,f1,.45,1.3,pan)
def squeak(d=.13,f0=420,f1=980):
    n=t_(d);u=n/d;return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**u+22*np.sin(2*np.pi*38*n))/SR)*np.sin(np.pi*u)**1.2
# ================= MUSICA =================
dr,mu,bs,rv=Bus(),Bus(),Bus(),Bus();B=.5
CH=[([57,60,64,67],33),([53,57,60,64],29),([55,60,64,67],36),([55,59,62,67],31)] # Am7 F C G
bar=lambda x:CH[int((x-2.5+1e-6)//2)%4]
on=lambda x,*r:any(a-1e-6<=x<b-1e-6 for a,b in r)
full=[(2.5,4.5),(6.5,8.9),(9.5,11.6),(12,13.3),(15.5,19.0),(22.5,27),(30,32)]
kicks=[];x=2.5
while x<32:
    if on(x,*full):dr.add(x,kick(),.92);kicks.append(x)
    elif on(x,(5,5.4),(13.5,13.9),(14.5,14.9),(19.5,19.9),(20.5,20.9),(21.5,21.9),(27.5,27.9),(29,29.4)):dr.add(x,kick(),.75);kicks.append(x)
    b=round((x-2.5)/B)
    if on(x,*full) and b%2==1:c=clap();dr.add(x,c,.42);rv.add(x,c,.14)
    if on(x,*full):
        dr.add(x+.25,hat(True),.15,.15)
        for k,(d,g) in enumerate([(.125,.10),(.25,.05),(.375,.12)]):dr.add(x+d,shaker(),g*2,-.3+.2*k)
    x+=B
# viradas antes dos cortes
for c in(4.75,9.25,11.75,16.625,17.875,19.25,29.75):
    for k in range(4):dr.add(c+k*.0625,hat(),.10+.05*k,-.3+.2*k);dr.add(c+k*.0625,clap(),.05+.05*k)
pat=[0,.75,1.5,2,2.75,3.5];arp=[0,2,1,3,2,1,3,2]
x=2.5
while x<32:
    c,r=bar(x);k=int(round((x-2.5)/.25))
    act=on(x,*full);soft=on(x,(5,6.5),(13.3,15.4),(19.5,21.4),(27.5,29.7))
    if act or soft:
        m=c[arp[k%8]]+12+(12 if k%8 in(3,6) else 0);g=.17 if act else .11
        p=pluck(m,.45,1.3 if act else .7);mu.add(x,p,g,.45*np.sin(k*1.7));rv.add(x,p,g*.6,-.45*np.sin(k*1.7))
        for j,q in enumerate([.375,.75]):mu.add(x+q,p,g*(.30-.13*j),(-1)**j*.7)
    beat=((x-2.5)%2)/.5
    if act and round(beat*4)%16 in(0,3,6,8,11,14):bs.add(x,bass(r+(12 if round(beat*4)%16 in(6,14) else 0),.23),.55)
    if act and round(beat*4)%16 in(1,7,9,13):bs.add(x,bass(r,.12),.30)
    x+=.25
x=2.5
while x<32:
    c,r=bar(x);d=2
    for a,b,ct,g in[(2.5,4.5,2100,.8),(5,6.5,700,.7),(6.5,8.9,1500,.75),(9.5,11.6,2600,.85),(12,13.3,1100,.75),(13.3,15.4,800,.7),(15.5,19.2,2400,.85),(19.5,21.5,900,.75),(21.5,27.1,2500,.85),(27.5,29.9,900,.8),(30,32,2800,1)]:
        s,e=max(x,a),min(x+d,b)
        if e-s>.05:p=pad(c,e-s,ct);mu.add(s,p,g*1.15);rv.add(s,p,g*.25)
    x+=d
for a in(5,13.5,19.5,27.5):c,r=bar(a);bs.add(a,bass(r,1.4)*np.exp(-t_(1.4)/.8),.5)
for a in(2.5,9.5,12,15.5,16.75,18,21.5,22.5,30,30.75,31.25,32):c,r=bar(min(a,31.9));p=stab([m+12 for m in c]);mu.add(a,p,1.0);rv.add(a,p,.5)
# acorde final com cauda
c=[57,60,64,69,72];p=sum(pluck(m,2.2,.8) for m in c)*.16;mu.add(32,p,1);rv.add(32,p,1);dr.add(32,kick(),.9);bs.add(32,bass(33,1.6)*np.exp(-t_(1.6)/.7),.6)
p=pad([57,60,64,69],2.3,1500)*np.linspace(1,0,int(2.3*SR))[:,None]**1.3;mu.add(32,p,1.0);rv.add(32,p,.5)
for i,m in enumerate((81,84,88,93)):q=pluck(m,.7,1.1);mu.add(32.5+i*.125,q,.11,-.4+.27*i);rv.add(32.5+i*.125,q,.10)
# abertura "parada": o mesmo loop abafado, como som vindo de outro comodo
ab=Bus();ab.add(0,pad([57,60,64],2.0,320),.55)
# ================= EFEITOS =================
fx,fr=Bus(),Bus()
def F(at,x,g=1,pan=0,r=.12):fx.add(at,x,g,pan);fr.add(at,x,g*r,pan)
# 1 feed passando (catraca que freia), dedo, bola acorda, salto
F(0,whoosh(.55,2600,500,.05,1.2,(-.2,.2))[:],.30)
p=0
for i in range(17):F(.02+.62*(i/16)**1.9,tick(1900-25*i,.02),.17,r=.05)
F(T['parado']-.02,thump(95,.2),.45,r=.05);F(1.2,tick(900,.03),.25);F(1.24,swish(.3,500,2200,(0,.1)),.16)
F(1.55,squeak(.16,300,640),.30);F(1.72,squeak(.16,520,260),.32);F(1.76,riser(.72,500,9000),.42)
F(T['salto'],boing(210,.34,7),.42);F(T['salto'],swish(.55,400,5200,(0,.7)),.5)
# 2 impacto na lente + quiques afinados
F(S['2'],boom(),.95,r=.3);F(S['2']+.02,whoosh(.5,4200,350,.06,1.1,(.2,-.4)),.5)
for k,m in(('b1',69),('b2',72),('b3',76)):F(T[k],mar(m),.42,{'b1':-.4,'b2':.25,'b3':0}[k],.45);F(T[k],pop(240,1.6,.08),.28);F(T[k],thump(120,.14),.22)
F(T['em']-.06,swish(.26,700,4200,(-.5,0)),.22);F(T['ninguem2']-.05,swish(.22,900,4800,(-.3,.1)),.16);F(T['esquece']-.06,swish(.34,900,5600,(-.2,.4)),.22);F(T['b3']+.02,shimmer([69,72,76,79],.8,9,3),.45,r=.5)
F(T['zoom']-.1,whoosh(.62,220,5200,.92,1.0,(0,0)),.62)
# 3 multidao: afastamento e pipocar em onda
F(S['3'],boom(),.55,r=.3);F(S['3'],whoosh(1.5,3000,180,.05,.9,(0,0)),.35)
for i in range(46):
    d=i/46;F(S['3']+.47+1.25*d**.75,pop(300+rng.random()*420,1.7,.055),.13*(1-.55*d),rng.random()*1.8-.9,.2)
F(T['suamarca'],pop(420,2.1,.1),.42);F(T['suamarca']+.05,mar(81,.4),.16,r=.5)
for h,d in((T['disputa']+.1,.34),(T['centenas']-.05,.38),(T['outras']-.1,.42)):F(h,boing(260,.24,6),.26);F(h+d,mar(64),.3,r=.35);F(h+d,thump(110,.16),.28)
F(T['wipe']-.32,boing(200,.34,7),.42);F(T['wipe']-.30,swish(.42,500,5000,(0,.7)),.4)
for i in range(4):F(T['wipe']-.04+i*.05,whoosh(.44,500+i*160,4200+i*700,.55,1.1,(-.8+.2*i,.8)),.34)
# 4a editor: painel, keyframes, bola na curva
F(S['4']+.05,whoosh(.55,350,2600,.4,1.1,(.8,-.1)),.34);F(S['4']+.42,click(),.22);F(S['4']+.72,pop(380,1.9,.09),.3)
for i,x in enumerate(np.linspace(T['ideias'],T['lanca']-.1,8)):F(x,tick(2100+90*i,.025),.20,-.5+i*.14)
n=t_(1.2);u=n/1.2;gl=np.sin(2*np.pi*np.cumsum(260+420*(3*u**2-2*u**3))/SR)*np.sin(np.pi*u)**.8;F(T['ideias']+.05,gl,.09,r=.5)
F(T['ideias']-.05,swish(.28,900,5200,(-.4,.1)),.18)
for i in range(8):F(T['animacoes']+.03+i*.028,pop(360+i*55,1.6,.06),.16,-.6+i*.17)
F(T['lanca']-.16,squeak(.15,560,280),.28);F(T['lanca'],boing(190,.3,7),.4);F(T['lanca'],whoosh(.36,350,4800,.85,1.0,(.5,0)),.5)
# 4b olho
F(S['41'],boom(),.7,r=.3);F(T['prendem']-.12,squeak(.18,240,520),.3);F(T['prendem']-.02,swish(.6,1200,3800,(-.8,.8)),.2)
F(T['trava']-.12,pop(300,.6,.09),.34);F(T['trava']+.02,pop(260,1.8,.1),.36);F(T['trava']+.06,shimmer([76,81,84],.5,6,9),.35,r=.5)
F(T['pisca']-.05,squeak(.12,520,230),.34);F(T['pisca']+.08,clack(),.4);F(T['pisca']+.1,whoosh(.4,2400,500,.2,1.1,(-.5,.5)),.26)
c0,c1=T['pisca']+.25,T['segundos']+.40
from math import sqrt
for i in range(30):F(c0+(c1-c0)*i/30,tick(2500 if i%6 else 1700,.022),.13 if i%6 else .26,.35*(-1)**i,.1)
F(c1,mar(84,.6),.4,r=.6);F(c1+.12,mar(88,.6),.3,r=.6);F(S['5']-.5,riser(.5,600,9000),.3)
# 5 logos / anuncios / videos
for i in range(4):F(S['5']+.02+i*.05,swish(.3,700+i*200,4200,(-.8+i*.5,0)),.24)
F(S['5']+.32,clack(),.5,r=.25);F(S['5']+.32,mar(76),.35,r=.5);F(S['5']+.32,thump(75,.3),.45)
F(S['51']-.2,whoosh(.5,450,5200,.45,1.0,(.8,-.8)),.6);F(S['51']+.30,thump(85,.3),.5);n=t_(.5);cn=sum(np.sin(2*np.pi*f*n)*np.exp(-n/d) for f,d in((1830,.09),(2960,.07),(4270,.05),(610,.06)))*.25;F(S['51']+.30,cn,.5,r=.4)
fz=bq(nz(t_(.7)),5000,'high')*np.exp(-t_(.7)/.22);F(S['51']+.34,fz,.10);F(S['51']+.44,pop(330,2,.1),.42)
F(S['52']-.2,whoosh(.5,380,5600,.42,1.0,(0,0)),.6);F(S['52']+.1,thump(80,.25),.35)
for i in range(3):F(S['52']+.05+i*.44,mar([64,67,72][i]),.2,(-1)**i*.3,.3);F(S['52']+.05+i*.44,pop(230,1.5,.07),.16)
for i in range(11):F(S['52']+.36+i*.085,pop(620+rng.random()*380,1.5,.05),.13,.2+rng.random()*.6,.3)
F(T['sai'],boing(230,.3,7),.36);F(T['sai'],swish(.5,500,4600,(0,-.4)),.34)
# 6 chave
F(S['6']+.30,thump(95,.26),.5);F(S['6']+.30,boing(150,.26,8),.24);F(T['liga']-.34,squeak(.28,220,420),.24);F(T['liga']-.02,swish(.18,700,5200,(-.4,.5)),.42)
F(T['liga']+.12,clack(),.9,.2,.3);F(T['liga']+.12,mar(76),.45,r=.6);F(T['liga']+.17,mar(81),.45,r=.6);F(T['liga']+.13,boom(),.6,r=.25);F(T['liga']+.1,whoosh(.7,500,5600,.35,1.0,(.3,-.3)),.45);F(20.6,riser(.92,350,8000),.30)
# 7 conversa e link
F(S['7']-.05,whoosh(.6,350,2800,.35,1.1,(0,.1)),.4)
F(T['chama']+.12,swish(.14,900,3800),.2);F(T['chama']+.15,pop(520,2.2,.09),.46,.35)
for i in range(3):F(T['direct']+.02+i*.09,tick(1500+i*150,.02),.14,-.4)
F(T['direct']+.30,pop(700,.62,.1),.44,-.35);F(T['direct']+.35,mar(76,.3),.16,-.35,.4);F(T['direct']+.54,pop(560,.6,.1),.40,-.3);F(T['direct']+.58,mar(81,.3),.14,-.3,.4)
F(T['zap']-.12,whoosh(.45,500,4600,.5,1.0,(.6,-.6)),.38);F(T['zap']+.14,thump(110,.18),.3);F(T['zap']+.14,pop(360,2.1,.11),.45);F(T['zap']+.2,mar(79,.4),.2,r=.5);F(T['zap']+.29,mar(84,.4),.2,r=.5)
F(T['vem']-.02,swish(.6,600,2600,(.8,.3)),.2);F(T['clica']-.02,click(),.85);F(T['clica']+.02,whoosh(.5,500,6200,.6,1.0,(.2,-.2)),.5);F(T['clica'],shimmer([69,76,81],.4,8,5),.4,r=.5)
# 8 final
F(S['8'],boom(),.55,r=.3);F(T['valer']-.05,swish(.3,700,4200,(-.3,.2)),.22);F(T['pena']-.05,swish(.3,900,5200,(-.3,.3)),.2);F(28.9,riser(1.08,350,9500),.42);F(T['ponto']-.6,swish(.6,400,3600,(-.8,.7)),.3)
F(T['ponto'],boom(),1.0,.2,.35);F(T['ponto'],mar(69),.45,.3,.6);F(T['ponto']+.31,mar(76,.4),.2,.3,.5);F(T['ponto']+.03,shimmer([69,72,76,81],1.2,16,8),.6,r=.6)
F(T['cta'],pop(330,2.1,.12),.45);F(T['cta']+.12,pop(480,2,.08),.24,-.3);F(T['cta']+.2,pop(560,2,.08),.24,.3);F(T['clique']-.02,click(),.8);F(T['clique'],shimmer([72,76,81,84],.9,12,4),.5,r=.6)
# assinatura: textos saem, a bola salta, as pecas da logo encaixam na batida
G=T['logo'];F(T['clique']+.10,swish(.32,900,4200,(-.2,.2)),.24);F(T['clique']+.22,boing(220,.3,7),.36);F(T['clique']+.24,swish(.42,500,4200,(.7,0)),.32);F(G-.62,riser(.62,500,9000),.34)
F(G-.38,whoosh(.42,500,5200,.8,1.0,(.7,0)),.42);F(G-.33,whoosh(.42,420,4200,.8,1.0,(-.7,0)),.36);F(G,boom(),1.0,r=.35);F(G,clack(),.7,.15,.3);F(G+.05,clack(),.5,-.2,.3);F(G+.10,mar(81),.4,r=.6)
F(G+.05,swish(.5,900,4600,(-.7,.7)),.26);F(G,shimmer([69,72,76,81],1.3,18,11),.55,r=.6)
for i in range(12):F(G+.15+i*.026,tick(1700+70*i,.022),.13,-.6+i*.1,.1)
F(G+.80,mar(88,.7),.30,r=.7)
# ================= VOZ =================
vo=np.zeros(N)
for f,a,b,at in J['FALAS']:
    w=wave.open(f'audio/voz/{f}.wav');x=np.frombuffer(w.readframes(-1),'<i2').astype(float)/32768 if w.getsampwidth()==2 else None;x=resample_poly(x,SR,w.getframerate())
    x=x[int(a*SR):int(b*SR)].copy();n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n*2:]*=np.linspace(1,0,n*2);x/=np.sqrt(np.mean(x[np.abs(x)>.02]**2))+1e-9;i=int(at*SR);x=x[:N-i];vo[i:i+len(x)]+=x*.13
vo=bq(vo,85,'high');vo+=.38*bq(bq(vo,2600,'high'),6500,'low');vo-=.18*bq(bq(vo,220,'high'),420,'low')
air=bq(np.tanh(bq(vo,3500,'high')*9)/9,6500,'high');vo+=air*.9
e=np.sqrt(sosfilt(butter(1,18/(SR/2),'low',output='sos'),vo**2).clip(1e-9));g=np.where(e>.10,(.10/e)**.62,1);g=sosfiltfilt(butter(1,30/(SR/2),'low',output='sos'),g);vo=np.tanh(vo*g*1.5)/1.5*1.75
V=np.stack([vo,vo],1);V=V+rev(V,IRs)*.055
# ================= MIX =================
sc=np.ones(N);n=t_(.32)
for k in kicks:i=int(k*SR);m=min(len(n),N-i);sc[i:i+m]=np.minimum(sc[i:i+m],1-.62*np.exp(-n[:m]/.085))
music=dr.a*.80+(mu.a*.95+rev(rv.a,IRb)*1.1)*sc[:,None]+bs.a*.62*sc[:,None]+ab.a
music[int(32.0*SR):]*=np.interp(np.arange(N-int(32*SR))/SR,[0,1.3,DUR-32-.15,DUR-31],[1,.8,0,0])[:,None]
sfx=fx.a+rev(fr.a,IRb)*2.2
duck=sosfiltfilt(butter(1,5/(SR/2),'low',output='sos'),(np.convolve((np.abs(vo)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.02).astype(float)).clip(0,1)
def master(x,fn,alvo=-14):
    x=bq(x,28,'high');x=x[:int(DUR*SR)];q=int(.35*SR);x[-q:]*=np.linspace(1,0,q)[:,None]
    tmp=fn.replace('.wav','_t.wav')
    def sv(y,f):
        w=wave.open(f,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.clip(-1,1)*32767).astype('<i2').tobytes());w.close()
    x=x/np.abs(x).max()*.9;sv(x,tmp);o=subprocess.run(['ffmpeg','-i',tmp,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(o.split('I:')[-1].split('LUFS')[0]);x=x*10**((alvo+.6-I)/20)
    # limitador com antecipacao
    pk=np.abs(x).max(1);L=int(.004*SR);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    g=np.minimum(1,.77/np.maximum(maximum_filter1d(pk,2*L+1),1e-6));g=uniform_filter1d(g,L*2);x=(x*g[:,None]).clip(-.79,.79);sv(x,fn);os.remove(tmp)
    o=subprocess.run(['ffmpeg','-i',fn,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print(fn,'LUFS',o.split('I:')[-1].split('LUFS')[0].strip(),'pico',o.split('Peak:')[-1].split('dBFS')[0].strip())
master(music*(1-.50*duck[:,None])*.62+sfx*(1-.22*duck[:,None])*.62+V*1.12,'audio/mix.wav')
master(music*.62+sfx*.66,'audio/mix_sem_voz.wav')

# Trilha original (trap soul, 140 bpm, La menor) + efeitos sonoros, tudo sintetizado aqui.
# Le vo.json e eventos.json, entao cada som cai no quadro certo. Uso: python3 audio/trilha.py
import os,json,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
A=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(A);SR=48000;BPM=140;B=60/BPM
E=json.load(open(f'{R}/eventos.json'));DUR=E['dur'];C={n:(a,b) for n,a,b in E['cortes']};N=int((DUR+.05)*SR);rs=np.random.RandomState(7)
bus={k:np.zeros((N,2)) for k in('mus','bat','sub','sfx','rev')}
tt=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12);pi2=2*np.pi
def fl(x,lo=None,hi=None,o=2):
    if lo and hi:s=butter(o,[lo,hi],'bandpass',fs=SR,output='sos')
    elif lo:s=butter(o,lo,'high',fs=SR,output='sos')
    else:s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x)
def put(b,t,x,g=1.,pan=0.,rev=0.):
    i=int(round(t*SR))
    if i<0:x=x[-i:];i=0
    n=min(len(x),N-i)
    if n<=0:return
    y=x[:n] if x.ndim==2 else np.stack([x[:n]*np.cos((pan+1)*np.pi/4),x[:n]*np.sin((pan+1)*np.pi/4)],1)*1.3
    bus[b][i:i+n]+=y*g
    if rev:bus['rev'][i:i+n]+=y*g*rev
ns=lambda d:rs.randn(int(d*SR));ad=lambda t,a,d:np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d);jan=lambda x,a=.003,b=.02:x*np.minimum(1,np.arange(len(x))/(a*SR))*np.minimum(1,np.arange(len(x))[::-1]/(b*SR))
# ---- instrumentos
def rhodes(m,d,v=.6):
    t=tt(d+.5);f=hz(m);x=np.sin(pi2*f*t+(1.5*v*np.exp(-t*5)+.25)*np.sin(pi2*f*t))*np.exp(-t*1.5)+.22*np.sin(pi2*f*14*t)*np.exp(-t*26)*v+.3*np.sin(pi2*f*2*t)*np.exp(-t*3)
    x*=np.minimum(1,t*300)*np.minimum(1,np.maximum(0,(d+.5-t)/.45));tr=.5+.5*np.sin(pi2*4.6*t);return np.stack([x*(.75+.25*tr),x*(1-.25*tr)],1)
def pad(ms,d,cut=900,cut2=None):
    t=tt(d);o=np.zeros((len(t),2))
    for m in ms:
        for k,de in enumerate((-.09,.0,.08)):
            f=hz(m+de);w=2*((f*t+rs.rand())%1)-1;o[:,0]+=w*(1,.7,.4)[k];o[:,1]+=w*(.4,.7,1)[k]
    o=np.stack([fl(o[:,c],hi=cut) for c in(0,1)],1)
    if cut2:h=np.stack([fl(o[:,c],hi=cut2) for c in(0,1)],1);o=o*(1-(t/d))[:,None]+h*(t/d)[:,None]
    return o/len(ms)/2*(np.minimum(1,t/.35)*np.minimum(1,(d-t)/.35))[:,None]
def s808(m,d,desliza=None):
    t=tt(d);f=np.full(len(t),hz(m))
    if desliza is not None:k=np.clip((t-d*.55)/.09,0,1);f=hz(m+(desliza-m)*k)
    ph=np.cumsum(f*(1+2.2*np.exp(-t*38)))/SR;x=np.tanh(2.1*np.sin(pi2*ph)*np.exp(-t*.9))+.12*np.sin(pi2*2*ph);return jan(x,.002,.05)*.8
def kick():t=tt(.34);return np.tanh(1.6*np.sin(pi2*(48*t+7*(1-np.exp(-t*42))/1.6))*np.exp(-t*11))+.35*fl(ns(.34),lo=2500)*np.exp(-t*240)
def clap():
    t=tt(.32);n=fl(ns(.32),900,6000);return n*(sum((t>=q)*np.exp(-np.maximum(0,t-q)*110) for q in(0,.010,.021))+.55*(t>=.028)*np.exp(-np.maximum(0,t-.028)*17))*.55
def hat(d=.035,g=1):t=tt(d*5);return fl(ns(d*5),lo=7800)*np.exp(-t/d)*g
def rim():t=tt(.08);return (np.sin(pi2*1720*t)+.6*np.sin(pi2*830*t))*np.exp(-t*75)
def sino(m,d=2.2):t=tt(d);f=hz(m);return sum(a*np.sin(pi2*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,2.2),(2.01,.45,3.4),(3.01,.22,5.5),(5.42,.12,9)))
def coro(ms,d):
    t=tt(d);o=np.zeros((len(t),2))
    for m in ms:
        for v in range(5):
            f=hz(m+rs.uniform(-.13,.13))*(1+.0045*np.sin(pi2*(5+rs.rand())*t+rs.rand()*6));w=2*((np.cumsum(f)/SR+rs.rand())%1)-1;x=sum(g*fl(w,c*.82,c*1.18) for c,g in((760,1),(1180,.62),(2850,.24)));p=rs.uniform(.15,.85);o[:,0]+=x*(1-p);o[:,1]+=x*p
    return o/len(ms)/2.4*(np.minimum(1,t/.45)*np.minimum(1,(d-t)/.6))[:,None]
def sopro(d,f0,f1,q=.55,curva=1.6):
    t=tt(d);n=ns(d);H=1024;o=np.zeros(len(t)+H);w=np.hanning(H)
    for i in range(0,len(t)-H,H//2):
        c=f0*(f1/f0)**((i/len(t))**1.0);F=np.fft.rfft(n[i:i+H]*w);fr=np.fft.rfftfreq(H,1/SR);o[i:i+H]+=np.fft.irfft(F*np.exp(-(np.log((fr+1)/c)/q)**2))*w
    return o[:len(t)]*np.sin(np.pi*(t/d)**curva)**1.4*2.2
def impacto(d=2.2,f=36):t=tt(d);return np.tanh(1.5*np.sin(pi2*(f*t+5*(1-np.exp(-t*16))))*np.exp(-t*2.3))+.5*fl(ns(d),hi=900)*np.exp(-t*9)+.25*fl(ns(d),lo=3000)*np.exp(-t*30)
def pop(f=420):t=tt(.16);return np.sin(pi2*np.cumsum(f*(1+1.5*np.exp(-t*70)))/SR)*np.exp(-t*34)*np.minimum(1,t*900)
def tic(f=2600):t=tt(.04);return fl(ns(.04),lo=2500)*np.exp(-t*260)*.7+np.sin(pi2*f*t)*np.exp(-t*190)*.6
def subida(d):t=tt(d);return fl(ns(d),lo=900)*(t/d)**2.6*.5+np.sin(pi2*np.cumsum(180*(8**(t/d)))/SR)*(t/d)**2*.16
def brilho():
    o=np.zeros(int(1.6*SR))
    for i,m in enumerate((81,84,88,91,93,96)):x=sino(m,1.2)*.3;a=int(i*.035*SR);o[a:a+len(x)]+=x[:len(o)-a]
    return o
# ---- efeitos por evento
def sfx(e):
    t,k=e['t'],e['tipo'];g=e.get('g',1);d=e.get('d',.5);p=e.get('pan',0)
    if k=='transicao':s=(-1)**e['pos'];put('sfx',t-.30,sopro(.52,350,5200,curva=1.9),.42,-.5*s,.25);put('sfx',t-.02,sopro(.4,3800,300,curva=.55),.30,.5*s,.3);put('sfx',t,fl(impacto(.6,46),hi=300),.28)
    elif k=='teclas':
        for q in np.arange(0,d,.085):put('sfx',t+q+rs.rand()*.02,tic(1500+rs.rand()*1400),.11,rs.uniform(-.3,.3))
    elif k=='clique':put('sfx',t,tic(3100),.6,.2);put('sfx',t+.045,tic(2200),.36,.2)
    elif k=='impacto':put('sfx',t,impacto(1.6),.62*g,0,.25)
    elif k=='boom':put('sfx',t,impacto(2.6,31),.75*g,0,.3)
    elif k=='pop':put('sfx',t-.02,pop(360+rs.rand()*120),.42*g,p,.12)
    elif k=='tic':put('sfx',t,tic(2000+rs.rand()*900),.5*g,rs.uniform(-.4,.4))
    elif k=='trava':put('sfx',t,rim(),.45);put('sfx',t,impacto(.7,52),.34,0,.2);put('sfx',t+.01,tic(1200),.6)
    elif k=='morph':put('sfx',t-.05,sopro(.55,260,2600),.40,0,.2);put('sfx',t+.12,pop(210),.3)
    elif k=='balao':put('sfx',t,pop(520),.5*g,p,.15);put('sfx',t+.07,pop(780),.42*g,p,.15)
    elif k=='entregue':put('sfx',t,sino(84,1.2),.16,0,.4);put('sfx',t+.09,sino(91,1.4),.18,0,.4)
    elif k=='enviar':put('sfx',t-.02,pop(480),.45);put('sfx',t+.03,sopro(.5,900,7000,curva=1.2),.5,-.4,.3);put('sfx',t+.1,sino(88,.9),.12,0,.4)
    elif k=='brilho':put('sfx',t,brilho(),.30,0,.5)
    elif k=='rebobina':
        u=tt(d);x=(2*((np.cumsum(240+900*np.abs(np.sin(pi2*3.1*u))+500*u/d))/SR%1)-1);x=fl(x*(.5+.5*np.sign(np.sin(pi2*27*u))),500,4200)*.30+fl(ns(d)[:len(u)],1500,6000)*.22*(.5+.5*np.sin(pi2*19*u));put('sfx',t,jan(x,.03,.05),.55,0,.12)
    elif k=='whoosh':put('sfx',t-.22,sopro(.5,300,3600),.55*g,p,.2)
    elif k=='choque':put('sfx',t-.55,subida(.55),.34);put('sfx',t,impacto(2.8,33),.95,0,.35);u=tt(1.6);put('sfx',t,sum(np.sin(pi2*f*u)*np.exp(-u*q) for f,q in((523,5),(1310,4),(2217,6),(3730,8)))*.16,1,0,.6);put('sfx',t,fl(ns(.25),lo=1800)*np.exp(-tt(.25)*22),.42)
    elif k=='racha':put('sfx',t,fl(ns(.5),1200,7000)*np.exp(-tt(.5)*9)*(rs.rand(int(.5*SR))>.55),.32,0,.2);put('sfx',t-.05,sopro(.6,2500,400,curva=.7),.35,-.6);put('sfx',t-.05,sopro(.6,2500,400,curva=.7),.35,.6)
    elif k=='vinil':u=tt(.34);x=fl(ns(.34),500,3800)*np.abs(np.sin(pi2*5.4*u))**.6*(.4+.6*np.sin(pi2*(60+380*np.abs(np.sin(pi2*2.7*u)))*u));put('sfx',t-.24,jan(x),.55,.2)
    elif k=='coracao':
        for q,v in((0,1),(.17,.7),(.60,.8),(.77,.55)):u=tt(.26);put('sfx',t+q,np.sin(pi2*(54*u+1.6*(1-np.exp(-u*40))))*np.exp(-u*17),.75*v)
    elif k=='boing':u=tt(.32);put('sfx',t,np.sin(pi2*np.cumsum(170*(1+.9*np.exp(-u*9)*np.sin(pi2*11*u)))/SR)*np.exp(-u*11),.5*g,0,.1)
    elif k=='corte':u=tt(.7);put('sfx',t-.03,fl(ns(.7),lo=5200)*np.exp(-u*13),.42,0,.35);put('sfx',t,sum(np.sin(pi2*f*u)*np.exp(-u*9) for f in(3120,4410,5230))*.11,1,0,.5);put('sfx',t,impacto(1.3,40),.6,0,.2)
    elif k=='moeda':put('sfx',t,sum(np.sin(pi2*f*tt(1.4))*np.exp(-tt(1.4)*q) for f,q in((2093,5),(3322,6),(4890,8)))*.15,1,.1,.5);put('sfx',t-.1,sopro(.5,400,2400),.32)
    elif k=='virada':
        for i in range(7):put('sfx',t+.62*(1-(1-i/7)**1.7),sopro(.13,900+i*160,2200),.34,(-1)**i*.4)
        put('sfx',t+.5,sum(np.sin(pi2*f*tt(1.2))*np.exp(-tt(1.2)*q) for f,q in((1760,5),(2637,6),(3951,8)))*.15,1,0,.5)
    elif k=='sino':put('sfx',t,sino(76),.14,0,.6)
    elif k=='cartao':put('sfx',t-.12,sopro(.34,500,3400),.42,p,.15);put('sfx',t+.05,pop(300+110*e['n']),.45,p*.5,.15);put('sfx',t+.05,sino((69,72,76)[e['n']],1.2),.13,p*.4,.5)
    elif k=='voo':u=tt(d);x=np.stack([fl(ns(d),180,1100),fl(ns(d),180,1100)],1)*(.45+.35*np.sin(pi2*.4*u))[:,None]*np.minimum(1,u/.6)[:,None]*np.minimum(1,(d-u)/.3)[:,None];put('sfx',t,x,.20)
    elif k=='mergulho':put('sfx',t-.05,sopro(.75,3200,260,curva=.8),.62*g,0,.25);u=tt(.7);put('sfx',t,np.sin(pi2*np.cumsum(320*np.exp(-u*2.8))/SR)*np.sin(np.pi*u/.7)*.22,g)
    elif k=='led':
        for i in range(10):put('sfx',t+i*.035,sino(72+(0,3,7,10,12,15,19,22,24,27)[i],.35),.055,-.8+i*.17,.4)
        u=tt(.5);put('sfx',t,fl(np.sign(np.sin(pi2*110*u)),hi=1800)*np.exp(-u*7)*.12,1)
    elif k=='risco':u=tt(.3);put('sfx',t-.02,fl(ns(.3),1600,6200)*np.sin(np.pi*u/.3)**.6*(.7+.3*np.sin(pi2*70*u)),.5*g,.2,.1)
    elif k=='coro':put('sfx',t-.15,coro((57,64,69,72,76),2.1),.55,0,.7);put('sfx',t,impacto(1.8),.45,0,.3)
    elif k=='aplauso':
        d=1.7;x=np.zeros((int(d*SR),2))
        for _ in range(230):a=int(rs.beta(1.6,2.4)*(d-.1)*SR);q=fl(ns(.05),800+rs.rand()*900,4200)*np.exp(-tt(.05)*95)*rs.uniform(.3,1);pn=rs.rand();x[a:a+len(q),0]+=q*(1-pn);x[a:a+len(q),1]+=q*pn
        put('sfx',t-.1,x,.26,0,.45)
    elif k=='subida':put('sfx',t,subida(d),.55,0,.2)
    elif k=='supernova':put('sfx',t,impacto(3.4,29),1.1,0,.5);u=tt(2.6);put('sfx',t,np.stack([fl(ns(2.6),lo=700),fl(ns(2.6),lo=700)],1)*np.exp(-u*2.4)[:,None],.32,0,.4);put('sfx',t+.05,brilho(),.34,0,.8);put('sfx',t,coro((57,61,64,69),2.4),.3,0,.6)
for e in E['eventos']:sfx(e)
# ---- musica: progressao de 4 acordes (Am9 Fmaj7 Dm9 E7b9), 2 tempos longos por acorde
ACO=[[57,60,64,67,71],[53,57,60,64,67],[50,57,60,65,64],[52,56,59,62,65]];BAIXO=[33,29,26,28];BAR=4*B
vz=lambda n:C[n]
cheio=[vz('niink'),vz('faixa'),vz('camadas'),(vz('heroi')[0],DUR)];leve=[vz('player'),vz('lado'),vz('moeda')];sem=[(vz('guerra')[0],vz('lado')[0]-.02),vz('pedido'),vz('reverencia')]
den=lambda t,l:any(a-.01<=t<b-.14 for a,b in l)
corte808=[e['t'] for e in E['eventos'] if e['tipo'] in('choque','corte','supernova')]
nb=int(np.ceil(DUR/BAR))
for b in range(nb):
    t0=b*BAR;i=b%4;ac=ACO[i]
    a,z=t0,min(DUR,t0+BAR)
    amb=den(t0+.5*BAR,[vz('bairro')]);frio=den(t0+.5*BAR,[vz('pedido'),vz('guerra')])
    put('mus',a,pad([m+12 for m in ac[:4]]+[ac[0]],z-a+.3,(1500 if amb else 520 if frio else 850)),.34 if amb else .22,0,.3)
    for q,v in((0,1),(1.5,.55),(2.5,.7)):
        if t0+q*B>=DUR or frio:continue
        for j,m in enumerate(ac):put('mus',t0+q*B+j*.012,rhodes(m+(12 if j>2 else 0),1.3*B,.6*v),.115*v,0,.22)
    for s in range(8): # melodia de sino
        t=t0+s*B/2
        if t>=DUR or not(den(t,cheio) or amb):continue
        if s in((0,3,6),(1,4,7),(0,2,5),(3,4,6))[i]:put('mus',t,sino(ac[(s*2+b)%len(ac)]+24,1.1),.05,(-.4,.4)[s%2],.55)
    for st in range(32): # bateria em 1/8 de tempo... 1/32 so nas viradas
        t=t0+st*B/8
        if t>=DUR-.4:break
        fo=den(t,cheio);le=den(t,leve);ga=t<vz('gancho')[1]-.14;ga2=den(t,[vz('conflito')])
        if den(t,sem) or den(t,[vz('bairro')]):continue
        if st%4==0 and(fo or le or ga or ga2):put('bat',t+(.012 if st%8==4 else 0),hat(.028),.20*(1 if st%8==0 else .65),.25)
        if fo and st>=28 and i%2==1:put('bat',t,hat(.02),.10+.02*(st-28),-.3)
        if fo and st in(18,19,20) and i==2:put('bat',t,hat(.02),.13,-.2)
        if st==16 and(fo or ga2):put('bat',t,clap(),.62,0,.2)
        if st==16 and le:put('bat',t,rim(),.32,0,.3)
        if st in((0,10,22),(0,12,20),(0,6,22),(0,10,26))[i] and(fo or ga2):put('bat',t,kick(),.78)
        if st in(0,20) and le:put('bat',t,kick(),.55)
        if fo and st in(0,20):put('sub',t,s808(BAIXO[i],1.15*B*(2 if st==0 else 1.4),BAIXO[(i+1)%4] if st==20 else None),.55)
        if(le or ga or ga2) and st==0:put('sub',t,s808(BAIXO[i],2.4*B),.36)
# tapetes de tensao / bairro
a,z=vz('bairro');put('sub',a,np.sin(pi2*hz(33)*tt(z-a))*np.minimum(1,tt(z-a)/1.2)*np.minimum(1,(z-a-tt(z-a))/.3),.24)
for j,t in enumerate(np.arange(np.ceil(a/(B/2))*(B/2),z-.2,B/2)):ac=ACO[int(t/BAR+1e-6)%4];put('mus',t,rhodes(ac[(0,2,3,1,4,3,2,1)[j%8]]+12,.5,.8),.10,.5*(-1)**j,.5)
u=tt(DUR);cr=np.zeros(len(u));k=rs.randint(0,len(u)-60,int(DUR*11));cr[k]=rs.uniform(-1,1,len(k));put('mus',0,fl(cr,900,6500)*.8+fl(rs.randn(len(u)),1200,5000)*.006,.5)
# ---- mix: reverb, bomba do kick, voz por cima
h=tt(1.9);IR=np.stack([fl(rs.randn(len(h)),250,6500)*np.exp(-h*3.6) for _ in(0,1)],1);IR/=np.sqrt((IR**2).sum(0));rv=np.stack([fftconvolve(bus['rev'][:,c],IR[:,c])[:N] for c in(0,1)],1)
v,_=sf.read(f'{A}/voz.flac');v=np.pad(v,(0,max(0,N-len(v))))[:N];v=fl(v,lo=75);ap=fl(v,2600,9000)*.14+fl(v,90,220)*.08;v=np.tanh((v+ap)*1.6);v*=.112/np.sqrt((v[abs(v)>.02]**2).mean())
env=np.sqrt(fftconvolve(v**2,np.ones(int(.12*SR))/(.12*SR),'same').clip(0));env=fftconvolve(np.minimum(1,env/.05),np.hanning(int(.16*SR))/np.hanning(int(.16*SR)).sum(),'same');dk=lambda q:(1-q*env)[:,None]
def limpa(x,teto=.84):  # limiter com antecipacao de 4 ms: segura os picos sem distorcer
    from scipy.ndimage import minimum_filter1d as mf
    p=abs(x).max(1);g=mf(np.minimum(1,teto/np.maximum(p,1e-9)),int(.008*SR));k=int(.0035*SR);h=np.hanning(k);g=fftconvolve(g,h/h.sum(),'same')
    a=np.exp(-1/(.09*SR));q=1.;r=np.empty(len(g))
    for i,z in enumerate(g):q=z if z<q else z+(q-z)*a;r[i]=q
    return x*np.minimum(r,1)[:,None]
fade=np.minimum(1,(DUR-np.arange(N)/SR)/.35).clip(0,1)[:,None]
V=np.stack([v,v],1)*1.55
# equilibrio medido: com a voz falando, musica fica 10 dB e efeitos 7 dB abaixo dela na faixa da fala
fala=env>.6;faixa=lambda x:fl(x.mean(1),200,5000)[fala];r=lambda x:np.sqrt((x**2).mean())
mu=(bus['mus']*.95+bus['bat']*.74+bus['sub']*.72+rv*.42)*dk(.45);ef=bus['sfx']*dk(.30)
gm=r(faixa(V))*10**(-10/20)/r(faixa(mu));ge=r(faixa(V))*10**(-7/20)/r(faixa(ef));print('ganhos musica',round(gm,2),'efeitos',round(ge,2))
mu*=gm;ef*=ge;musica=mu+ef
def salva(x,n):
    x=limpa(x)*fade;x=np.clip(x,-.95,.95);sf.write(f'{A}/{n}',x,SR,subtype='PCM_24')
salva(musica+V,'mix.wav');salva(ef+V,'mix_voz_sfx.wav')
rm=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);print('rms voz',round(rm(V),1),'musica+sfx',round(rm(musica),1),'sfx',round(rm(bus['sfx']),1),'picos',round(abs(musica+V).max(),2))

# Trilha, efeitos e mixagem. Tudo é sintetizado aqui, então não há música de terceiros para licenciar.
# Os efeitos vêm de eventos.json (as próprias cenas avisam quando algo bate, estoura ou clica).
# Uso: python3 audio/trilha.py saida/trindade
import sys,json,wave,subprocess,os
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
D=sys.argv[1];P=json.load(open(f'{D}/plano.json'));EV=json.load(open(f'{D}/eventos.json'));SR=48000;TOT=P['duracao'];N=int(TOT*SR);R=np.random.RandomState(7);BT=60/P.get('bpm',120)
def fil(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(d*SR))/SR
ru=lambda n:R.randn(n)
hz=lambda m:440*2**((m-69)/12)
bus={k:np.zeros((N,2)) for k in('mus','bat','efx')}
def poe(b,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    n=min(len(x),N-i)
    if n>0: a=(np.clip(pan,-1,1)+1)*np.pi/4;bus[b][i:i+n,0]+=x[:n]*g*np.cos(a)*1.3;bus[b][i:i+n,1]+=x[:n]*g*np.sin(a)*1.3
# ---------- instrumentos ----------
def bumbo(): t=tt(.42);return np.tanh(1.5*np.sin(2*np.pi*(47*t+5.6*(1-np.exp(-t*34))))*np.exp(-t*8.5))+fil(ru(len(t)),2500)*np.exp(-t*320)*.25
def palma(): t=tt(.3);n=fil(ru(len(t)),1000,6500);return n*(sum(np.where(t>=d,np.exp(-np.maximum(t-d,0)*85),0) for d in(0,.010,.021))+.55*np.exp(-t*17))*.5
def chimbal(d=.045): t=tt(d*3.5);return fil(ru(len(t)),8200)*np.exp(-t/d*1.7)
def serra(f,t,ph): return 2*((f*t+ph)%1)-1
def acorde(ms,d,corte=2600,dec=5.5):  # sintetizador largo, estéreo por fora
    t=tt(d);x=sum(serra(hz(m+de),t,R.rand()) for m in ms for de in(-.11,-.04,.05,.12))/len(ms)/3;n=len(t);k=6;o=np.zeros(n)
    for i in range(k): c=corte*np.exp(-i/k*1.5)+260;w=np.clip(1-abs(np.arange(n)/n*k-i-.5),0,1);o+=fil(x,hi=c)*w
    return o*np.minimum(1,t*260)*np.exp(-t*dec)*np.minimum(1,(d-t)/.02)
def cama(ms,d,corte): t=tt(d);return fil(sum(serra(hz(m+de),t,R.rand()) for m in ms for de in(-.07,.06))/len(ms)/2,hi=corte)*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.12)
def grave(m,d): t=tt(d);f=hz(m);return np.tanh(2.2*(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*np.minimum(1,t*300)*np.minimum(1,(d-t)/.025)*np.exp(-t*1.4)
def marimba(m,d=.6): t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.45*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*20)+.18*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*45))*np.minimum(1,t*1200)
def sino(m,d=1.6): t=tt(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*q) for r,a,q in((1,1,3),(2.01,.5,4),(3.02,.3,7),(5.41,.16,11)))
# ---------- efeitos ----------
def sopro_ruido(d,a,b,forma=1.7):
    t=tt(d);n=ru(len(t));o=np.zeros(len(t));K=14
    for i in range(K): c=a*(b/a)**(i/(K-1));w=np.clip(1-abs(np.arange(len(t))/len(t)*K-i-.5)/1.2,0,1);o+=fil(n,c*.62,min(c*1.6,21000))*w
    return o*np.sin(np.pi*(t/d)**forma)**1.4
def gota(f0,f1,d=.12): t=tt(d);return np.sin(2*np.pi*(f0*t+(f1-f0)*t*t/2/d))*np.exp(-t*24)*np.minimum(1,t*700)
def baque(d=1.5): t=tt(d);return np.sin(2*np.pi*(36*t+3.6*(1-np.exp(-t*15))))*np.exp(-t*2.8)+.3*fil(ru(len(t)),hi=350)*np.exp(-t*8)
def borracha(d,f): t=tt(d);w=f*(1+.45*t/d+.06*np.sin(2*np.pi*33*t));return fil(serra(1,np.cumsum(w)/SR,0),500,4800)*np.sin(np.pi*t/d)*(.55+.45*np.sin(2*np.pi*49*t))
def estouro(): t=tt(.6);return np.tanh((fil(ru(len(t)),500,14000)*np.exp(-t*62)*3.2+np.sin(2*np.pi*(150*t+3*(1-np.exp(-t*70))))*np.exp(-t*22)*1.2))+fil(ru(len(t)),1500,9000)*np.exp(-t*11)*.10
def tecla(): t=tt(.05);return fil(ru(len(t)),1800,7000)*np.exp(-t*170)+np.sin(2*np.pi*(1500+R.rand()*500)*t)*np.exp(-t*190)*.4
def sobe(d): t=tt(d);return sopro_ruido(d,500,9000,2.6)*.8+np.sin(2*np.pi*(170*t+520*t**3/3/d/d))*(t/d)**2*.20
def efeito(e):
    t,g,p=e['t'],e.get('g',1),e.get('pan',0);k=e['tipo'];q=lambda dt,x,v,pp=0:poe('efx',t+dt,x,v*g,p+pp)
    if k=='sopro': q(-.03,sopro_ruido(.34,700,2600,.8),.42);q(.03,borracha(.26,420+220*g),.07)
    elif k=='vup': q(-.10,sopro_ruido(.44,420,6500),.44,-.2);q(-.04,sopro_ruido(.40,300,3800),.26,.3)
    elif k=='estouro': q(0,estouro(),1.25);q(0,baque(1.2),.7);q(.05,sopro_ruido(.5,6000,700,.5),.25)
    elif k=='sobe': q(0,sobe(.38),.40)
    elif k=='impacto': q(0,baque(),.95);q(0,palma(),.30);q(0,sino(81),.05);q(.0,sopro_ruido(.7,7000,500,.35),.20)
    elif k=='revoada': [q(i*.055,borracha(.10+R.rand()*.08,500+R.rand()*500),.05,R.uniform(-.8,.8)) for i in range(8)];q(-.05,sopro_ruido(.75,350,5200,1.3),.50)
    elif k=='estalo': q(0,gota(420,1150),.30);q(0,tecla(),.10)
    elif k=='brilho': [q(i*.045,sino(m,1.2),.050,(-1)**i*.5) for i,m in enumerate((81,85,88,93,97))]
    elif k=='enche': [q(i*.042,gota(300+i*62,620+i*105,.09),.13,np.sin(i*1.7)*.6) for i in range(12)];q(0,borracha(.3,520),.05)
    elif k=='tecla': q(0,tecla(),.20,R.uniform(-.2,.2))
    elif k=='clique': q(0,tecla(),.75);q(0,gota(900,1700,.08),.26);q(0,bumbo(),.4)
    elif k=='envio': q(0,sopro_ruido(.42,900,9000,1.2),.42);q(.02,gota(700,1900,.2),.22)
for e in EV: efeito(e)
# ---------- música: progressão alegre em Ré, energia segue o tipo de cena ----------
PROG=[[50,57,62,66],[47,54,62,66],[43,55,59,62],[45,57,61,64]];cen=P['cenas']
def cena(t): return next((c for c in cen if c['t0']<=t+1e-4<c['t1']),cen[-1])
calmo={'gancho','conversa'};nb=int(np.ceil(TOT/BT));fim=cen[-1]
for b in range(nb):
    t=b*BT;c=cena(t);k=c['tipo'];ch=PROG[(b//4)%4];ult=TOT-t<2.2*BT;cal=k in calmo
    if b%4==0: poe('mus',t,cama([m+12 for m in ch],min(4*BT+.05,TOT-t),520 if cal else 1100),.16)
    if not ult:
        if not cal: poe('bat',t,bumbo(),.80)
        if not cal and b%2: poe('bat',t,palma(),.34)
        for s in range(4): poe('bat',t+s*BT/4,chimbal(.028 if s%2 else .05),(.055,.03,.12,.035)[s]*(.5 if cal else 1),(.25,-.35,.1,.4)[s])
        if not cal: poe('mus',t+BT/2,grave(ch[0]-12,BT*.46),.42);poe('mus',t+BT*.75,grave(ch[0]-12+(12 if b%4==3 else 0),BT*.22),.26)
        for s,on in enumerate((1,0,0,1,0,0,1,0) if b%2==0 else (0,1,0,0,1,0,1,0)):
            if on: x=[acorde([m+12 for m in ch],BT*.5,1300 if cal else 3400) for _ in(0,1)];poe('mus',t+s*BT/8,x[0],.20 if cal else .30,-.7);poe('mus',t+s*BT/8,x[1],.20 if cal else .30,.7)
        for s in range(4): m=ch[[0,2,3,1,2,3,1,3][(b*4+s)%8]]+24+(12 if s==3 and b%4==2 else 0);poe('mus',t+s*BT/4,marimba(m),(.15,.09,.12,.08)[s],(-.5,.5,-.25,.35)[s])
    elif ult and TOT-t>1.2*BT: poe('bat',t,bumbo(),.8);poe('mus',t,grave(38,1.2),.4);[poe('mus',t,acorde([62,66,69,74],1.4,3800,2.2),.42,s) for s in(-.7,.7)];poe('mus',t,sino(86),.10)
for i,c in enumerate(cen[:-1]):   # virada antes de cada volta de energia
    if c['tipo'] in calmo: d=min(1.2,c['t1']-c['t0']);poe('efx',c['t1']-d,sobe(d),.34)
# ---------- voz ----------
voz=np.zeros(N)
for c in cen:
    if not c.get('arquivoVoz'): continue
    with wave.open(c['arquivoVoz']) as w: x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
    i=int(c['vozEm']*SR);n=min(len(x),N-i);voz[i:i+n]+=x[:n]
tem=abs(voz).max()>0;env=np.zeros(N)
if tem:
    voz=fil(voz,lo=95);voz=voz+.35*fil(voz,2600,6500)+.18*fil(voz,lo=7000)-.18*fil(voz,260,520)
    j=int(.012*SR);e=np.sqrt(np.convolve(voz**2,np.ones(j)/j,'same'))+1e-5;alvo=np.percentile(e[e>e.max()*.1],70);g=np.minimum(3,(alvo/np.maximum(e,alvo*.22))**.45);voz=np.tanh(voz*g/ (abs(voz*g).max())*1.9)*.62
    k=int(.07*SR);env=np.clip(np.convolve(abs(voz),np.ones(k)/k,'same')/.09,0,1);env=np.convolve(env,np.ones(k)/k,'same')
ir=tt(1.1);IR=[fil(ru(len(ir)),350,7000)*np.exp(-ir*5.5) for _ in(0,1)];IR=[i/np.sqrt((i**2).sum()) for i in IR]
rev=lambda x,w:x+w*np.stack([fftconvolve(x[:,c],IR[c])[:N] for c in(0,1)],1)
pul=np.ones(N)
for b in range(nb):
    if cena(b*BT)['tipo'] not in calmo: i=int(b*BT*SR);n=min(int(BT*SR),N-i);pul[i:i+n]*=1-.42*np.exp(-np.arange(n)/SR*9)
e2=env[:,None];mus=rev(bus['mus']*pul[:,None],.22)*(1-.74*e2)*.88;bat=bus['bat']*(1-.55*e2)*.80;efx=rev(bus['efx'],.14)*(1-.55*e2)*.72;v=rev(np.stack([voz,voz],1),.045)*1.55
x=mus+bat+efx+v;x*=np.minimum(1,(TOT-np.arange(N)/SR)/.35)[:,None];x=np.tanh(x*1.05)
def grava(f,x):
    with wave.open(f,'w') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
grava(f'{D}/bruto.wav',x*.95/abs(x).max())
# volume padrão das redes: -14 LUFS, pico -1 dB
m=subprocess.run(['ffmpeg','-hide_banner','-i',f'{D}/bruto.wav','-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;m=json.loads(m[m.rindex('{'):m.rindex('}')+1])
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{D}/bruto.wav','-af',f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true",'-ar','48000',f'{D}/mix.wav'],check=True);os.remove(f'{D}/bruto.wav')
db=lambda y:20*np.log10(np.sqrt((y**2).mean())+1e-9)
if tem: q=env>.5;print(f'voz {db(v[q]):.1f} dB sobre fundo {db((mus+bat+efx)[q]):.1f} dB')

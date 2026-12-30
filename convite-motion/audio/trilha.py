# Trilha + efeitos sonoros sintetizados (sem amostras de terceiros). Uso: python3 audio/trilha.py
import json,os,numpy as np,subprocess
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from scipy.io import wavfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V=json.load(open('tempos.json'));EV=json.load(open('eventos.json'));C=V['cortes'];SR=48000;D=V['fim'];N=int((D+.6)*SR);R=np.random.default_rng(7)
t_=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def env(n,a,d,p=1):
    t=np.arange(n)/SR;return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)**p
noise=lambda d:R.standard_normal(int(d*SR))
def sweep(x,f0,f1,q=1.2,blk=256,curve=1):
    """filtro passa-banda com frequencia variavel (state variable)"""
    n=len(x);p=np.linspace(0,1,n)**curve;f=f0*(f1/f0)**p;g=2*np.sin(np.pi*np.minimum(f,SR/7)/SR);lo=b=0.;o=np.empty(n);d=1/q
    for i in range(n):
        lo+=g[i]*b;h=x[i]-lo-d*b;b+=g[i]*h;o[i]=b
    return o
def ton(f,d,dec,h=(1,.0),det=0):
    t=t_(d);return sum(a*np.sin(2*np.pi*f*(k+1)*(1+det*k)*t+k) for k,a in enumerate(h))*np.exp(-t/dec)
def glis(f0,f1,d,c=1):
    p=np.linspace(0,1,int(d*SR))**c;return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**p)/SR)
IR=lambda d,s=1:(lambda t:np.stack([hp(R.standard_normal(len(t)),300)*np.exp(-t/(d/5)) for _ in 'LR'])*s)(t_(d))
ir=IR(1.6);ir/=np.sqrt((ir**2).sum(1,keepdims=True));ir2=IR(3.0);ir2/=np.sqrt((ir2**2).sum(1,keepdims=True))
def rev(x,w=.25,i=ir):
    x=np.atleast_2d(x);x=np.repeat(x,2,0) if len(x)==1 else x;y=np.stack([fftconvolve(x[c],i[c]) for c in(0,1)]);y*=w;y[:,:x.shape[1]]+=x;return y
bus={k:np.zeros((2,N)) for k in('mus','sfx','bat')}
def put(b,x,t,g=1,pan=0):
    x=np.atleast_2d(x);x=np.repeat(x,2,0) if len(x)==1 else x;i=int(t*SR)
    if i<0:x=x[:,-i:];i=0
    e=min(N,i+x.shape[1]);
    if e<=i:return
    a=(pan+1)*np.pi/4;bus[b][:,i:e]+=x[:,:e-i]*g*np.array([[np.cos(a)],[np.sin(a)]])*1.414
nz=lambda x:x/(abs(x).max()+1e-9)
# ---------------- efeitos (cada um devolve audio e o ponto de sincronismo em segundos)
def whoosh(d=.62,f0=260,f1=3600,pk=.62):
    n=int(d*SR);p=np.arange(n)/n;e=np.where(p<pk,(p/pk)**2.4,((1-p)/(1-pk))**1.7);a=sweep(noise(d)[:n],f0,f1,1.1);b=sweep(noise(d)[:n],f0*1.3,f1*.7,1.4);return nz(np.stack([a*e*np.linspace(1,.45,n),b*e*np.linspace(.45,1,n)])),d*pk
def impacto(g=1,f=150):
    t=t_(1.1);s=np.sin(2*np.pi*np.cumsum(42+f*np.exp(-t*26))/SR)*np.exp(-t*4.6);c=bp(noise(1.1),900,5200)*np.exp(-t*60)*.5;r=lp(noise(1.1),420)*np.exp(-t*9)*.9;return rev(np.tanh(1.5*(s+c+r*.5)),.16),0
def clique():
    t=t_(.09);a=bp(noise(.09),1800,7500)*np.exp(-t*190);b=np.sin(2*np.pi*1850*t)*np.exp(-t*130)*.5;x=nz(a+b);y=np.zeros(int(.16*SR));y[:len(x)]+=x;k=int(.062*SR);y[k:k+len(x)]+=x*.42;return rev(y,.05),0
def pop(f=420):
    d=.16;return nz(glis(f,f*2.5,d,.6)*np.exp(-t_(d)*24)+.12*bp(noise(d),900,4000)*np.exp(-t_(d)*90)),0
def sinos(fs,dt=.045,dec=.5,g=(1,.35,.18)):
    n=int((len(fs)*dt+1.4)*SR);o=np.zeros((2,n))
    for i,f in enumerate(fs):
        x=ton(f,1.3,dec,g,.004)*np.minimum(1,t_(1.3)/.002);k=int(i*dt*SR);a=(np.sin(i*2.1)*.7+1)*np.pi/4;o[0,k:k+len(x)]+=x*np.cos(a);o[1,k:k+len(x)]+=x*np.sin(a)
    return nz(rev(o,.45,ir2)),0
M=lambda m:440*2**((m-69)/12)
PEN=[69,72,74,76,79,81,84,86,88,91]   # la menor pentatonica
def sfx(k):
    b=k.rstrip('0123456789') if k not in('whoosh2','impacto2') else k;i=int(k[len(b):] or 0) if k!=b else 0
    if k=='scroll':
        d=.5;x=bp(noise(d),500,6000)*.35;t=t_(d);ck=np.zeros(len(t))
        for j in range(9):
            q=int(j*.034*SR);c=bp(noise(.02),2000,8000)*np.exp(-t_(.02)*300);ck[q:q+len(c)]+=c
        return nz(sweep(noise(d),900,2600,1.2)*.5+ck*1.2)*np.minimum(1,(d-t)/.12)**1.5,0
    if k=='freio':
        d=.42;t=t_(d);return nz(glis(1500,260,d,.55)*np.exp(-t*7)*.45+sweep(noise(d),4200,350,1.6)*np.exp(-t*6)),.02
    if k=='impacto':return impacto()
    if k=='impacto2':return impacto(f=90)
    if k=='pop':return pop()
    if k=='whoosh':return whoosh()
    if k=='whoosh2':return whoosh(.42,600,5200,.55)
    if k=='chicote':return whoosh(.55,180,6200,.70)
    if k=='cair':
        d=.30;return nz(glis(1250,240,d,1.3)*np.linspace(.15,1,int(d*SR))**1.5*.6+sweep(noise(d),3000,500)*np.linspace(0,1,int(d*SR))**2*.5),0
    if k=='boing':
        d=.45;t=t_(d);return nz(np.sin(2*np.pi*np.cumsum(230+70*np.sin(2*np.pi*13*t)*np.exp(-t*6)+90*t)/SR)*np.exp(-t*8)),0
    if k=='subir':
        d=.34;return nz(glis(300,2100,d,1.4)*np.linspace(1,.2,int(d*SR))*.5+sweep(noise(d),500,6500)*np.sin(np.linspace(0,np.pi,int(d*SR)))),0
    if b=='nota':
        x,_=sinos([M(PEN[i+1]),M(PEN[i+1]+12)],.0,.32);p=pop(300+i*40)[0];x[:,:len(p)]+=p*.55;return nz(x),0
    if k=='arrastar':
        d=.34;t=t_(d);return nz(glis(180,520,d,.7)*np.exp(-t*5)*.5+sweep(noise(d),700,3800,2)*np.sin(np.pi*t/d)*.6),0
    if k=='clique':return clique()
    if k=='brilho':return sinos([M(PEN[j]+12) for j in(4,6,7,9)],.035,.35)
    if k=='subida':
        d=.75;p=np.linspace(0,1,int(d*SR));return nz((sweep(noise(d),350,7500,1.5)*.8+glis(220,880,d,1.3)*.35)*p**2.2),0
    if k=='magia':
        a,_=sinos([M(PEN[j]+12) for j in(0,2,3,5,6,8,9)],.05,.6);w,_=whoosh(.9,900,9000,.2);n=min(a.shape[1],w.shape[1]);a[:,:n]+=w[:,:n]*.4;return nz(a),0
    if b=='aviso':return (lambda x:nz(x))(sinos([M(PEN[3+i%4]+12),M(PEN[5+i%4]+12)],.075,.16,(1,.22,.08))[0]),0
    if b=='encaixe':
        t=t_(.16);x=np.sin(2*np.pi*np.cumsum(170+(260+i*60)*np.exp(-t*60))/SR)*np.exp(-t*30)+bp(noise(.16),1200,6000)*np.exp(-t*110)*.6;return rev(nz(x),.07),0
    if k=='sucao':
        x,_=whoosh(.42,3800,300,.9);return x,0
    if k=='neon':
        d=.9;t=t_(d);f=np.sign(np.sin(2*np.pi*50*t))*.5+np.sin(2*np.pi*100*t);g=np.where(t<.28,(np.sin(2*np.pi*23*t+1)>.1),1.)*np.exp(-t*3.2);return nz(bp(f,180,5200)*g+sweep(noise(d),1500,5000)*g*.15),0
    if k=='vira':
        t=t_(.10);return nz(bp(noise(.10),1400,6500)*np.sin(np.pi*t/.10)**2+np.sin(2*np.pi*640*t)*np.exp(-t*60)*.25),0
    if k=='ima':
        d=.8;t=t_(d);return nz(np.sin(2*np.pi*np.cumsum(95+45*np.sin(2*np.pi*9*t)+190*t)/SR)*np.sin(np.pi*t/d)**.7+.3*sweep(noise(d),300,2400,3)*np.sin(np.pi*t/d)),0
    if b=='moeda':
        d=.5;t=t_(d);f=[2093,2349,2637,3136][i];return nz(np.sin(2*np.pi*f*t)*np.exp(-t*13)+.6*np.sin(2*np.pi*f*1.503*t)*np.exp(-t*18)+.3*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*30)),0
    if k=='festa':
        d=.9;t=t_(d);x=bp(noise(d),700,7000)*np.exp(-t*24);cr=(R.random(len(t))>.9988)*R.standard_normal(len(t));cr=fftconvolve(cr,bp(noise(.02),2500,9000)*np.exp(-t_(.02)*350))[:len(t)]*np.exp(-t*3.5);return rev(nz(x+cr*1.0),.2),0
    if k=='rolar':
        d=.42;t=t_(d);return nz(lp(noise(d),700)*(.55+.45*np.sin(2*np.pi*15*t))*np.exp(-t*3)+.3*glis(300,170,d)*np.exp(-t*5)),0
    if k=='aviao':
        d=1.25;n=int(d*SR);p=np.arange(n)/n;a=sweep(noise(d)[:n],700,2600,1.3)*(np.sin(np.pi*p)**1.2)*(.6+.4*np.sin(2*np.pi*(2.2*p)*1.5));L=np.cos(np.pi/2*p);return nz(np.stack([a*(.25+L*.75),a*(.25+(1-L)*.75)])),0
    if k=='tecla':
        t=t_(.045);return nz(bp(noise(.045),1500+R.random()*900,6500)*np.exp(-t*170)),0
    if k=='enviar':
        d=.30;return nz(glis(520,1560,d,.8)*np.exp(-t_(d)*9)*.7+sweep(noise(d),900,6000)*np.exp(-t_(d)*10)*.5),0
    raise SystemExit('sem som: '+k)
G=dict(scroll=.60,freio=.36,impacto=.62,impacto2=.50,pop=.34,whoosh=.36,whoosh2=.28,chicote=.40,cair=.22,boing=.20,subir=.26,nota=.30,arrastar=.24,clique=.46,brilho=.20,subida=.26,magia=.34,aviso=.27,encaixe=.40,sucao=.34,neon=.24,vira=.24,ima=.24,moeda=.15,festa=.30,rolar=.22,aviao=.40,tecla=.22,enviar=.30)
cache={}
for t,k,g,pan in EV:
    b=k if k in G else k.rstrip('0123456789')
    if k not in cache or b=='tecla':cache[k]=sfx(k)
    x,s=cache[k];put('sfx',x,t-s,G[b]*g,pan)
# ---------------- musica: 120 BPM, la menor
BT=.5;t0s=C
sec=lambda t:max(i for i,c in enumerate(C) if t>=c-1e-6)
# intensidade por secao: bumbo, baixo, arpejo, palmas, chimbal, pad
INT={0:(0,0,.25,0,0,.5),1:(0,.35,.5,0,0,.7),2:(1,1,1,1,.8,.8),3:(1,1,.6,.7,.8,.9),4:(1,1,1,1,1,.9),5:(0,.5,.9,0,.5,1),6:(1,1,.7,1,.8,.9),7:(1,1,.9,1,1,1),8:(.7,.9,1,.8,1,.9),9:(1,1,1,1,1,1),10:(1,1,.8,.8,.9,.9),11:(1,1,1,1,1,1),12:(1,1,1,1,1,1)}
CH=[(45,[57,60,64,67]),(41,[53,57,60,64]),(48,[55,60,64,67]),(43,[55,59,62,67])] # Am7 F C G
def kick():
    t=t_(.32);return np.tanh(1.8*np.sin(2*np.pi*np.cumsum(47+150*np.exp(-t*34))/SR)*np.exp(-t*10))+bp(noise(.32),2500,7000)*np.exp(-t*260)*.18
def clap():
    t=t_(.28);e=sum(np.where(t>=d,np.exp(-(t-d)*(150 if d<.02 else 17)),0) for d in(0,.010,.021));return rev(nz(bp(noise(.28),900,4800)*e),.14)
def saw(f,d,n=6,det=.006):
    t=t_(d);o=np.zeros((2,len(t)))
    for v in range(n):
        q=f*(1+det*(v-(n-1)/2)/(n/2));s=2*((q*t+R.random())%1)-1;a=v/(n-1);o[0]+=s*np.cos(a*np.pi/2);o[1]+=s*np.sin(a*np.pi/2)
    return o/n
K=kick();CP=clap();hat=hp(noise(.06),7500)*np.exp(-t_(.06)*75);oh=hp(noise(.2),6500)*np.exp(-t_(.2)*20)
nb=int(D/BT)+1;side=np.ones(N)
for b in range(nb):
    t=b*BT;s=sec(min(t,D-.01));k,ba,ar,cp,ht,pd=INT[s];root,ch=CH[(b//4)%4];fim=t>=D-1.05
    if k and not fim:
        put('bat',K,t,.62*k);i=int(t*SR);d=int(.30*SR);side[i:i+d]=np.minimum(side[i:i+d],1-.62*(1-np.linspace(0,1,d)**.6)[:len(side[i:i+d])])
    if cp and b%2 and not fim:put('bat',CP,t,.24*cp)
    if ht and not fim:
        for q in range(4):put('bat',hat,t+q*BT/4,.10*ht*(1 if q%2 else .5),.25*(-1)**q)
        put('bat',oh,t+BT/2,.075*ht,-.2)
    if ba and not fim:
        for q,(o,g) in enumerate([(0,1),(1,.75),(2,.9),(3,.7)]):
            d=BT/4*.95;tt=t_(d);f=M(root-12);x=lp(np.tanh(2.2*(np.sin(2*np.pi*f*tt)+.35*(2*((f*2*tt)%1)-1))),620)*np.minimum(1,tt/.004)*np.minimum(1,(d-tt)/.012);put('mus',x,t+o*BT/4,.19*ba*g*(0 if q==0 and k else 1))
    if ar and not fim:
        for q in range(4):
            n=ch[(b*4+q*3)%4]+12*(1+((b+q)%3==0));x=ton(M(n),.42,.11,(1,.5,.28,.12),.002)*np.minimum(1,t_(.42)/.002);put('mus',rev(x,.22),t+q*BT/4,.062*ar*(1 if q%2==0 else .72),.5*np.sin((b*4+q)*1.3))
    if b%4==0 and pd:
        d=min(4*BT+.25,D+.5-t);n=int(d*SR);x=sum(saw(M(m),d) for m in ch);a=np.minimum(1,np.arange(n)/SR/.08)*np.minimum(1,(d-np.arange(n)/SR)/.25);x=np.stack([lp(c[:n],900+1500*pd,2) for c in x])*a;put('mus',x,t,.105*pd)
put('mus',rev(sum(ton(M(m),1.8,.7,(1,.4,.2)) for m in(45,57,64,69,72,76)),.5,ir2),D-1.0,.085)
bus['mus']*=np.maximum(.30,side)
# passagens: crescendo antes dos cortes principais
for c in(C[2],C[6],C[9]+.0):
    d=1.0;p=np.linspace(0,1,int(d*SR));put('mus',sweep(noise(d),500,8000,1.3)*p**2.6,c-d,.075)
# ---------------- locucao: limpa, comprime e abaixa a musica
sr,v=wavfile.read('voz_encaixada.wav');v=v.astype('f8')/32768;v=np.pad(v,(0,max(0,N-len(v))))[:N]
v=hp(v,85);v+=.30*bp(v,2600,6200)-.16*bp(v,240,420)
ab=np.sqrt(lp(v*v,18,1).clip(1e-9));lim=.10;gc=np.where(ab>lim,(lim/ab)**.55,1);v=v*gc;v=nz(v)*.86
e=np.abs(v);e=sosfiltfilt(butter(1,5,'low',fs=SR,output='sos'),e).clip(0);du=1-.50*np.clip(e/.09,0,1);du2=1-.22*np.clip(e/.09,0,1)
voz=rev(v,.045)[:,:N]
mus=bus['mus']*du+bus['bat']*(1-.30*np.clip(e/.09,0,1));mus=np.stack([hp(c,32) for c in mus])
GM,GS=.64,.70;mix=voz*1.0+mus*GM+bus['sfx']*du2*GS
fo=np.ones(N);k=int(.45*SR);j=int(D*SR);fo[j-k:j]=np.linspace(1,0,k)**.8;fo[j:]=0
mix*=fo;mix=np.tanh(mix*1.05)/np.tanh(1.05)
def grava(x,f):
    x=x[:,:int(D*SR)];wavfile.write(f+'_.wav',SR,(np.clip(x/max(1,abs(x).max()),-1,1)*32000).astype('i2').T);subprocess.run(['ffmpeg','-v','error','-y','-i',f+'_.wav','-af','loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000',f+'.wav'],check=True);os.remove(f+'_.wav')
grava(mix,'mix');grava(np.tanh(((bus['mus']+bus['bat'])*.85+bus['sfx'])*fo),'sem_voz')
fala=e>.03;db=lambda x:20*np.log10(np.sqrt((bp(x.mean(0),200,5000)[fala]**2).mean())+1e-9)
print('na fala, voz acima da musica: %.1f dB | acima dos efeitos: %.1f dB'%(db(voz)-db(mus*GM),db(voz)-db(bus['sfx']*du2*GS)))

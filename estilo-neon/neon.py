#!/usr/bin/env python3
"""Legenda neon palavra por palavra sobre video ou foto.
  python3 estilo-neon/neon.py roteiro.json saida.mp4            video completo
  python3 estilo-neon/neon.py roteiro.json pasta --quadros 1.2,3.4   so alguns quadros
O roteiro diz o audio, os planos (foto com profundidade ou "video") e as palavras."""
import sys,os,json,subprocess,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
D=os.path.dirname(os.path.abspath(__file__));W,H,FPS=1080,1920,30;CY=1120
CORES=dict(branco='#FFFFFF',vermelho='#FF3B3B',verde='#45FF52',roxo='#C77BFF',rosa='#FF7DF0',ciano='#7FE9FF',ambar='#FFB52E',laranja='#FF7A2B',lilas='#DCC6FF')
hexa=lambda c:np.array([int(CORES.get(c,c)[i:i+2],16)/255 for i in(1,3,5)],'f4')
def sm(a,b,x):   # escalares viram float puro: assim as contas ficam em float32
    t=np.clip((x-a)/(b-a),0,1);t=t*t*(3-2*t);return t if isinstance(t,np.ndarray) and t.ndim else float(t)
remap=lambda i,x,y,*a,**k:cv2.remap(i,np.asarray(x,'f4'),np.asarray(y,'f4'),*a,**k)
def ruido(t,s,f=1.):   # movimento organico de camera na mao, -1..1
    r=np.random.RandomState(s);p=r.rand(4)*6.28;return float(.5*np.sin(f*1.1*t+p[0])+.28*np.sin(f*2.3*t+p[1])+.15*np.sin(f*4.7*t+p[2])+.07*np.sin(f*9.1*t+p[3]))
FONTE={'neon':('DelaGothicOne',146,800),'pincel':('PermanentMarker',250,860)}
RW,RH=W,760;RY=CY-440   # regiao onde a palavra e o icone vivem
class Motor:
    def __init__(s,rot):
        cv2.setNumThreads(1);s.r=json.load(open(rot));s.dir=os.path.dirname(os.path.abspath(rot));s.p=s.r['planos'];s.w=s.r['palavras'];s.cache={};s.vid={}
        s.y,s.x=np.mgrid[0:H,0:W].astype('f4');n=np.random.RandomState(7)
        u=cv2.resize(n.randn(9,6).astype('f4'),(RW,RH),interpolation=cv2.INTER_CUBIC);v=cv2.resize(n.randn(26,30).astype('f4'),(RW,RH),interpolation=cv2.INTER_CUBIC);s.turb=np.clip(.6*u+.6*v,-1.6,1.6)
        s.ry,s.rx=np.mgrid[0:RH,0:RW].astype('f4')
        e=((s.x/W-.5)/.80)**2+((s.y/H-.44)/.72)**2;s.vin=np.clip(1.06-.62*e,.12,1)*(1-.50*np.exp(-((s.y-CY-40)/300)**2))*(1-.55*sm(1300,1900,s.y))
        s.vin=s.vin[...,None].astype('f4');s.gr=[cv2.GaussianBlur(n.randn(H,W).astype('f4'),(0,0),.8) for _ in range(6)]
        s.b=[(n.rand()*W,n.rand()*H,n.rand()*18-9,-8-n.rand()*22,3+n.rand()**3*26,n.rand()*6) for _ in range(26)]
        s.marca=s.texto(s.r.get('marca','').split('\n'),'PermanentMarker',s.r.get('marca_tam',40))
    def texto(s,ls,f,t,max_w=None):
        g=ImageFont.truetype(f'{D}/fontes/{f}.ttf',t*2);w=max(g.getbbox(l)[2] for l in ls)
        if max_w and w/2>max_w: g=ImageFont.truetype(f'{D}/fontes/{f}.ttf',int(t*2*max_w*2/w));w=max(g.getbbox(l)[2] for l in ls)
        im=Image.new('L',(RW*2,RH*2));d=ImageDraw.Draw(im);b=g.getbbox('H');cap=b[3]-b[1];n=len(ls)
        for i,l in enumerate(ls):
            q=g.getbbox(l);d.text((RW-(q[0]+q[2])/2,880-cap/2-b[1]+(i-(n-1)/2)*cap*1.28),l,font=g,fill=255)
        return np.asarray(im.resize((RW,RH),Image.LANCZOS)).astype('f4')/255
    def get(s,k,f):
        if k not in s.cache:
            if len(s.cache)>24: s.cache.pop(next(iter(s.cache)))
            s.cache[k]=f()
        return s.cache[k]
    def fundo(s,t):
        i=max(k for k,p in enumerate(s.p) if p['t']<=t+1e-6);p=s.p[i];u=t-p['t'];dur=(s.p[i+1]['t'] if i+1<len(s.p) else s.r['dur'])-p['t'];q=u/max(dur,.1)
        z=p.get('zoom',[1.02,1.12]);z=z[0]+(z[1]-z[0])*q+.05*float(np.exp(-u*9))*(i>0);tr=p.get('tremor',1)
        cx=ruido(t,11)*20*tr+p.get('pan',[0,0])[0]*(q-.5);cy=ruido(t,23)*17*tr+p.get('pan',[0,0])[1]*(q-.5);a=np.radians(ruido(t,31,.8)*.9*tr);par=p.get('prof',26)
        z=float(z);c,sn=float(np.cos(a))/z,float(np.sin(a))/z;X=s.x-W/2;Y=s.y-H/2
        if 'video' in p:
            im=s.quadro(p,p.get('inicio',0)+u);par=0;m=(im.shape[1]/2,im.shape[0]/2);dp=None
        else:
            n=p['foto'];im=s.get(('i',n),lambda:cv2.imread(f'{D}/profundidade/{n}.jpg')[:,:,::-1].astype('f4')/255);dp=s.get(('d',n),lambda:cv2.imread(f'{D}/profundidade/{n}.png',0).astype('f4')/255);m=(648,1152)
        mx=c*X-sn*Y+m[0]+cx;my=sn*X+c*Y+m[1]+cy
        if par:
            if dp.shape!=im.shape[:2]: dp=s.cache[('d',p['foto'])]=cv2.resize(dp,im.shape[1::-1],interpolation=cv2.INTER_CUBIC)
            d=remap(dp,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)-.45
            fx,fy=ruido(t,41,1.2)*par+(q-.5)*par*1.1,ruido(t,43,1.1)*par*.5;k=1-d*.05*q*p.get('empurra',1)
            mx=(mx-m[0])*k+m[0]+d*fx;my=(my-m[1])*k+m[1]+d*fy
        f=remap(im,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)*p.get('luz',1)*(1+.03*ruido(t,51,7))
        return f*(1-p.get('escuro',0))
    def quadro(s,p,t):     # quadro de um video real, cortado em 9:16 com folga
        f=p['video'];f=f if os.path.isabs(f) else os.path.join(s.dir,f)
        if f not in s.vid: c=cv2.VideoCapture(f);s.vid[f]=[c,-1,None,c.get(cv2.CAP_PROP_FPS) or 30]
        v=s.vid[f];n=int(t*v[3])
        if n<v[1] or n>v[1]+90: v[0].set(cv2.CAP_PROP_POS_FRAMES,n);v[1]=n-1
        while v[1]<n:
            ok,g=v[0].read();v[1]+=1
            if not ok: break
            v[2]=g
        g=v[2][:,:,::-1];h,w=g.shape[:2];x0,y0,x1,y1=p.get('corte',[0,0,1,1]);g=g[int(y0*h):int(y1*h),int(x0*w):int(x1*w)];h,w=g.shape[:2]
        k=max(1150/w,2045/h);g=cv2.resize(g,(round(w*k),round(h*k)),interpolation=cv2.INTER_CUBIC).astype('f4')/255;x=int((g.shape[1]-1150)*p.get('x',.5));y=int((g.shape[0]-2045)*p.get('y',.5));return np.clip(g[y:y+2045,x:x+1150],0,1)**p.get('gama',1.15)*p.get('exp',.8)
    def camada(s,i,t):    # palavra i com inclinacao lenta: devolve mascara e icone
        w=s.w[i];u=t-w['t'];n=np.random.RandomState(i*7+3);sg=1 if i%2 else -1;a=np.radians(sg*(1.6-1.9*u)+(n.rand()-.5)*1.2);a=np.clip(a,-.06,.06);z=1+.035*np.clip(u,0,2);sk=sg*.035*(1-1.2*u)
        dy=ruido(t,61,1.4)*9;dx=ruido(t,67,1.2)*7;e=w.get('fonte','neon');F,T,MW=FONTE[e];T=int(T*w.get('tam',1))
        m=s.get(('w',i),lambda:s.texto([w['w']],F,T,MW))
        M=np.array([[z*np.cos(a),-z*np.sin(a),0],[z*(np.sin(a)+sk*.3),z*np.cos(a),0]],'f4');c=np.array([RW/2,440]);M[:,2]=c+[dx,dy]-M[:,:2]@c
        k=cv2.warpAffine(m,M,(RW,RH),flags=cv2.INTER_LINEAR);ic=None
        if 'icone' in w:
            def car():
                im=Image.open(f"{D}/icones/{w['icone']}.webp").convert('RGBA').resize((300,300),Image.LANCZOS);o=np.zeros((RH,RW,4),'f4');o[95:395,390:690]=np.asarray(im).astype('f4')/255;o[...,:3]*=o[...,3:];return o
            o=s.get(('c',i),car);b=np.radians(-sg*5+sg*5*u);M=np.array([[z*np.cos(b),-z*np.sin(b),0],[z*np.sin(b),z*np.cos(b),0]],'f4');c=np.array([540,300]);M[:,2]=c+[dx*1.4,dy*1.6]-M[:,:2]@c;ic=cv2.warpAffine(o,M,(RW,RH),flags=cv2.INTER_LINEAR)
        return k,ic
    def derrete(s,m,q,sg):  # a "liquefacao" horizontal da troca: q=0 nitido, q=1 desfeito
        if q<=.01: return m
        o=remap(m,s.rx+s.turb*46*q*sg+(s.rx-RW/2)*-.10*q*sg,s.ry+s.turb*9*q,cv2.INTER_LINEAR);n=int(4+46*q)|1;o=cv2.blur(o,(n,1));return cv2.GaussianBlur(o,(0,0),.4+3.2*q)
    def render(s,t):
        f=s.fundo(t)*s.vin
        # poeira de luz fora de foco
        b=np.zeros((H//4,W//4),'f4')
        for x,y,vx,vy,r,p in s.b: cv2.circle(b,(int(((x+vx*t*3+20*np.sin(t+p))%W)/4*16),int(((y+vy*t)%H)/4*16)),int(r/4*16),float(.05+.05*np.sin(t*1.3+p)),-1,cv2.LINE_AA,4)
        f=f+cv2.resize(cv2.GaussianBlur(b,(0,0),1.6),(W,H))[...,None]*np.array([1.,.72,.5],'f4')
        # palavra atual + troca (2 quadros antes, 3 depois)
        A,B=.066,.10;i=max([k for k,w in enumerate(s.w) if w['t']-A<=t+1e-4],default=-1)
        if i>=0:
            w=s.w[i];p=float(np.clip((t-w['t']+A)/(A+B),0,1));cor=hexa(w['cor']);fim=w.get('fim',1e9)
            m,ic=s.camada(i,t);m=s.derrete(m,(1-p)**1.3,1)*sm(0,.6,p)
            if ic is not None: ic=np.dstack([s.derrete(ic[...,k],(1-p)**1.3,1) for k in range(4)])*sm(.1,.8,p)
            ant=i-1 if i>0 and w['t']-A<s.w[i-1].get('fim',1e9) else -1
            if p<1 and ant>=0:
                m0,i0=s.camada(ant,t);v=1-sm(.35,.95,p);m=np.maximum(m,s.derrete(m0,p**.8,-1)*v);cor=hexa(s.w[ant]['cor'])*(1-p)+cor*p
                if i0 is not None: i0=np.dstack([s.derrete(i0[...,k],p**.8,-1) for k in range(4)])*v;ic=i0 if ic is None else np.maximum(ic,i0)
            ap=1-sm(fim-.02,fim+.12,t)
            if ap>0:
                m=m*ap;pul=1+.05*ruido(t,71,9)+.35*float(np.exp(-max(0,t-w['t'])*9));P=cv2.copyMakeBorder(m,RY,H-RY-RH,0,0,cv2.BORDER_CONSTANT)
                q4=cv2.resize(P,(W//4,H//4),interpolation=cv2.INTER_AREA);q8=cv2.resize(q4,(W//8,H//8),interpolation=cv2.INTER_AREA)
                up=lambda g:cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR)
                g1=cv2.GaussianBlur(P[RY:RY+RH],(0,0),7);g1=cv2.copyMakeBorder(g1,RY,H-RY-RH,0,0,cv2.BORDER_CONSTANT);g2=up(cv2.GaussianBlur(q4,(0,0),6.5));g3=up(cv2.GaussianBlur(q8,(0,0),9));g4=up(cv2.GaussianBlur(q8,(0,0),24))
                sat=np.clip(cor*1.0-.18*(1-cor),0,1) if cor.min()<.9 else cor*.82
                sat=sat**1.5 if cor.min()<.9 else sat
                halo=(g2*.62+g3*.62+g4*.85)*pul
                f=f*(1+(halo*2.2)[...,None]*sat)*(1-.35*np.clip(g3*1.4,0,1))[...,None]
                f=1-(1-np.clip(f,0,1))*(1-np.clip(halo[...,None]*sat*.62+g1[...,None]*sat*.75,0,.97))
                if ic is not None:
                    a=ic[...,3:]*ap;R=f[RY:RY+RH];gl=cv2.GaussianBlur(cv2.resize(ic,(W//4,RH//4),interpolation=cv2.INTER_AREA),(0,0),9);R+=cv2.resize(gl,(W,RH))[...,:3]*.55*ap;R*=1-a;R+=np.clip(ic[...,:3]*1.12,0,1)*ap
                    h=g1[RY:RY+RH,:,None];R*=1-.35*np.clip(h*1.5,0,1);R+=h*sat*.45
                M=m[...,None];nuc=np.clip(cor*.93+.10,0,1);R=f[RY:RY+RH];f[RY:RY+RH]=R*(1-M)+nuc*M
        if s.r.get('marca'):
            u=ruido(t,61,1.4)*9;m=cv2.warpAffine(s.marca,np.array([[1,.0,0],[-.05,1,27+u*.5]],'f4'),(RW,RH));y=RY+150;f[y:y+RH]=f[y:y+RH]*(1-.26*m[...,None])+.26*m[...,None]*.85
        n=int(t*FPS+.5);f=np.clip(f,0,1);l=f.mean(2,keepdims=True);f=f+np.roll(s.gr[n%6],(n*37%200,n*53%200),(0,1))[...,None]*.022*(1-.6*l)
        ab=s.r.get('abre',.25);f=f*sm(0,ab,t+.03) if ab else f;f=f*(1-sm(s.r['dur']-.25,s.r['dur']-.02,t))
        return (np.clip(f,0,1)*255+.5).astype('u1')
def trecho(a):
    rot,i0,i1,out=a;m=Motor(rot);c=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','16','-threads','1','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out]
    p=subprocess.Popen(c,stdin=subprocess.PIPE)
    for n in range(i0,i1): p.stdin.write(m.render(n/FPS).tobytes())
    p.stdin.close();return p.wait()
if __name__=='__main__':
    rot,out=sys.argv[1:3]
    if '--quadros' in sys.argv:
        os.makedirs(out,exist_ok=True);m=Motor(rot)
        for t in sys.argv[-1].split(','): cv2.imwrite(f'{out}/{float(t):05.2f}.jpg',m.render(float(t))[:,:,::-1],[1,92])
        sys.exit()
    r=json.load(open(rot));N=round(r['dur']*FPS);K=os.cpu_count() or 2;Q=K*2;c=[round(N*i/Q) for i in range(Q+1)];tmp=out+'.partes';os.makedirs(tmp,exist_ok=True);fs=[f'{tmp}/{i:02d}.mp4' for i in range(Q)]
    with Pool(K) as p: assert not any(p.map(trecho,[(rot,c[i],c[i+1],fs[i]) for i in range(Q)],1))
    open(f'{tmp}/l.txt','w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in fs));au=os.path.join(os.path.dirname(os.path.abspath(rot)),r['audio'])
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{tmp}/l.txt','-ss',str(r.get('audio_inicio',0)),'-i',au,'-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','21','-maxrate','8M','-bufsize','12M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-t',str(r['dur']),'-movflags','+faststart',out],check=True)
    [os.remove(f) for f in fs+[f'{tmp}/l.txt']];os.rmdir(tmp)

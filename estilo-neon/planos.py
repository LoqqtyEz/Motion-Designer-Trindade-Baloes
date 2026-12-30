# Monta os fundos escuros (foto ou recorte sobre cortina) e o mapa de profundidade de cada um.
# Uso: python3 estilo-neon/planos.py    (precisa do modelo em $DEPTH_ONNX)
import os,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__)));A='../assets/'
W,H=1296,2304;OX,OY=108,192   # quadro 1080x1920 com folga para a camera se mexer
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Y,X=np.mgrid[0:H,0:W].astype('f4')
def cortina(seed=1,cor=(.27,.062,.05),luz=(.5,.36)):
    r=np.random.RandomState(seed);x=X/W+.006*np.sin(Y/H*5+X/W*9);f=0
    for k,a in((9,1),(17,.6),(31,.35),(53,.18)): f=f+a*np.sin(2*np.pi*(k*x+r.rand())+.7*np.sin(6.28*x*3+r.rand()*6))
    f=.5+.5*np.tanh(f*.9);l=np.exp(-(((X/W-luz[0])/.55)**2+((Y/H-luz[1])/.36)**2))
    im=np.stack([np.full_like(X,c) for c in cor],2)*(.12+.95*f**1.6)[...,None]*(.10+1.25*l)[...,None]
    im=im+np.array([.055,.040,.036],'f4')*(.25+.9*l)[...,None]   # nevoa de palco
    return cv2.GaussianBlur(im,(0,0),9)
def esc(im,w):
    h=round(im.shape[0]*w/im.shape[1]);return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA if w<im.shape[1] else cv2.INTER_CUBIC)
def cola(base,im,a,x,y):
    h,w=im.shape[:2];x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h);s=np.s_[y0-y:y1-y,x0-x:x1-x]
    m=a[s][...,None];base[y0:y1,x0:x1]=base[y0:y1,x0:x1]*(1-m)+im[s]*m
def grade(im,exp=.8,sat=.9,tinta=(1.06,.96,.86)):
    im=np.clip(im,0,1);g=im@np.array([.3,.59,.11],'f4');im=g[...,None]+(im-g[...,None])*sat
    return np.clip((im**1.28)*exp*np.array(tinta,'f4'),0,1).astype('f4')
def ler(f): 
    i=cv2.imread(A+f,cv2.IMREAD_UNCHANGED);return i.astype('f4')/255
def foto(f,w,foco,em,exp=.8,sat=.92,ate=1):
    """foco: ponto da foto (0-1) que cai na posicao `em` (px no quadro 1080x1920)"""
    s=ler(f)[:,:,2::-1];h0=s.shape[0];s=s[:int(h0*ate)];foco=(foco[0],foco[1]/ate);k=max(W/s.shape[1],H/s.shape[0]);b=cv2.resize(s,None,fx=k,fy=k);b=b[:H,(b.shape[1]-W)//2:][:,:W]
    base=cv2.GaussianBlur(b,(0,0),60)*.42;im=esc(s,w);im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2.2),-.35,0);h=im.shape[0]
    e=lambda n,c:np.minimum(sm(0,c,np.arange(n)),sm(0,c,n-1-np.arange(n)));v=np.minimum(sm(0,170,np.arange(h)),sm(0,520,h-1-np.arange(h)));a=np.outer(v,e(w,60)).astype('f4')
    cola(base,im,a,int(OX+em[0]-foco[0]*w),int(OY+em[1]-foco[1]*h));return grade(base,exp,sat)
def recorte(f,w,x,y,exp=.85,tinta=(1.16,.80,.60),c=1,luz=(.5,.36)):
    """recorte sobre a cortina; x = centro e y = topo, em px no quadro"""
    base=cortina(c,luz=luz);s=ler(f)
    if f=='red.png':  # os brilhos do balao vieram transparentes: preenche
        m=(s[:,:,3]>.5).astype('u1');ff=m.copy();cv2.floodFill(ff,np.zeros((m.shape[0]+2,m.shape[1]+2),'u1'),(0,0),1);b=cv2.GaussianBlur(cv2.dilate(((ff==0)|0).astype('f4'),np.ones((5,5))),(0,0),1.5);s[:,:,:3]=s[:,:,:3]*(1-b[...,None])+np.array([.80,.86,1.])*b[...,None];s[:,:,3]=np.maximum(s[:,:,3],b)
    s=esc(s,w);rgb=s[:,:,2::-1];a=cv2.erode(s[:,:,3],np.ones((3,3)));a=cv2.GaussianBlur(a,(0,0),1.1)
    rgb=np.clip(rgb,0,1);g=rgb.mean(2,keepdims=True);rgb=(g+(rgb-g)*.8)**1.15*np.array(tinta,'f4')*exp;px=int(OX+x-w/2);py=int(OY+y)
    som=np.zeros((H,W),'f4');h=s.shape[0];x0,y0,x1,y1=max(0,px),max(0,py),min(W,px+w),min(H,py+h);som[y0:y1,x0:x1]=a[y0-py:y1-py,x0-px:x1-px]
    base*=1-.6*cv2.GaussianBlur(som,(0,0),45)[...,None]
    lado=1-.55*sm(.35,1.0,np.linspace(0,1,w))[None,:,None];pe=1-.85*sm(.55,1.0,np.linspace(0,1,h))[:,None,None]
    cola(base,rgb*lado*pe,a,px,py);return np.clip(base,0,1)
P={
 'relogio':lambda:recorte('clock.png',1000,540,190,.62,(1.05,.86,.66),3),
 'balao':lambda:recorte('red.png',560,540,330,.8,(1,.9,.85),4),
 'desespero':lambda:recorte('desp.png',1240,540,30,.9,c=1),
 'telefone':lambda:recorte('phone.png',1080,540,330,1.15,(1.05,.88,.7),5),
 'arco27':lambda:foto('t27.jpg',1200,(.5,.5),(540,690),.95),
 'trindade':lambda:foto('photo.jpg',1560,(.575,.60),(560,690),.82),
 'trindade2':lambda:foto('photo.jpg',2050,(.575,.60),(540,640),.82),
 'neon19':lambda:foto('t19.jpg',2050,(.42,.34),(540,640),1.1,ate=.70),
 'garantiu':lambda:recorte('awe.png',1420,540,150,.84,c=7),
 'natal':lambda:foto('tsanta.jpg',1700,(.45,.42),(540,800),.72),
 'lareira':lambda:foto('tfire.jpg',1620,(.41,.5),(540,800),.95),
 'azul':lambda:foto('tbluey.jpg',1900,(.42,.42),(540,640),.8),
 'alegria':lambda:recorte('joy.png',1060,520,-75,.95,c=2),
}
if __name__=='__main__':
    import onnxruntime as ort
    o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession(os.environ['DEPTH_ONNX'],o)
    def go(n):
        im=P[n]();x=cv2.resize(im**.6,(518,924),interpolation=cv2.INTER_AREA);x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f4')
        d=s.run(None,{s.get_inputs()[0].name:x})[0].squeeze();d=(d-d.min())/(d.max()-d.min()+1e-6)
        d=cv2.GaussianBlur(cv2.dilate(d,np.ones((7,7))),(0,0),4);cv2.imwrite(f'profundidade/{n}.png',(d*255).astype('u1'))
        cv2.imwrite(f'profundidade/{n}.jpg',(im[:,:,::-1]*255).astype('u1'),[1,94])
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(4) as e: list(e.map(go,P))

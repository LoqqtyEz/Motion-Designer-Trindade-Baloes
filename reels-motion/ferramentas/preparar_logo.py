# Separa a logo em pecas: contornos (para o 3D), letras, riscos e fundo limpo.
import cv2,json,os,numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
im=cv2.imread('assets/logo.png')[:,:,:3];print(im.shape);H,W=im.shape[:2];f=im.astype(np.float32)/255;b,g,r=f[...,0],f[...,1],f[...,2]
U=4
up=cv2.resize(cv2.GaussianBlur(f,(0,0),.9),None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC);ub,ug,ur=up[...,0],up[...,1],up[...,2]
silver=((ug>.42)).astype(np.uint8);purple=((ub>.42)&(ug<.38)).astype(np.uint8)
reg=np.zeros((H*U,W*U),np.uint8);reg[300*U:775*U,250*U:1060*U]=1
def smooth(c):
    # suaviza as curvas e preserva os cantos vivos
    p=c[:,0,:].astype(float);n=len(p);k=14;a=p-np.roll(p,k,0);d=np.roll(p,-k,0)-p;ang=np.abs(np.arctan2(a[:,0]*d[:,1]-a[:,1]*d[:,0],(a*d).sum(1)));corner=ang>.62
    ker=np.hanning(23)[1:-1];ker/=ker.sum();s=np.stack([np.convolve(np.r_[p[-11:,i],p[:,i],p[:11,i]],ker,'same')[11:-11] for i in(0,1)],1)
    from numpy import minimum
    idx=np.where(corner)[0];dist=np.full(n,99.)
    for q in idx:
        dd=np.abs(np.arange(n)-q);dist=minimum(dist,minimum(dd,n-dd))
    w=np.clip(dist/10,0,1)[:,None];s=p*(1-w)+s*w
    return cv2.approxPolyDP(s.astype(np.float32)[:,None,:],.9,True)[:,0,:]/U
out={}
def pieces(m,amin):
    cs,_=cv2.findContours(m*reg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);r=[]
    for c in cs:
        A=cv2.contourArea(c)/U/U
        if A>amin:x,y,w,h=cv2.boundingRect(c);r.append((A,[x/U,y/U,w/U,h/U],smooth(c)))
    return sorted(r,key=lambda q:-q[0])
for nm,m in(('prata',silver),('roxo',purple)):
    for A,bb,p in pieces(m,300):print(nm,round(A),[round(v) for v in bb],len(p));out.setdefault(nm,[]).append({'bb':bb,'p':np.round(p,2).tolist()})
# rabisco inferior: limiar mais baixo para nao cortar as pontas finas
ub8,ug8,ur8=ub,ug,ur;m=((ub>.17)&(ug<.20)).astype(np.uint8);z=np.zeros_like(m);z[653*U:762*U,345*U:535*U]=1;z[:662*U,470*U:]=0
cs,_=cv2.findContours(m*z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(cs,key=cv2.contourArea);x,y,w,h=cv2.boundingRect(c);print('rabisco',x/U,y/U,w/U,h/U)
peca=lambda q:q['p']
# cantos vivos: troca o amontoado de pontos do traco por um vertice so
def vivo(P,C,R=6.5):
    P=[list(q) for q in P]
    for c in C:
        d=[np.hypot(q[0]-c[0],q[1]-c[1]) for q in P];k=int(np.argmin(d));P[k]=[c[0],c[1]];P=[q for i,q in enumerate(P) if i==k or d[i]>R]
    return P
json.dump({'topo':vivo(peca(out['prata'][0]),[(515.6,376.8),(574.4,446.2),(730.4,520.8),(580.6,623.6),(455.4,708.6),(813.8,530)]),'haste':vivo(peca(out['prata'][1]),[(628.8,462.7),(554.2,462.7),(463.6,684.4),(572,610.6)]),'orbita':peca(out['roxo'][0]),'rabisco':np.round(smooth(c),2).tolist(),'play':peca([q for q in out['roxo'] if abs(q['bb'][0]-628)<4][0])},open('src/logo.json','w'),separators=(',',':'))
def salva(n,img):cv2.imwrite('assets/'+n,img);print(n,img.shape,os.path.getsize('assets/'+n)//1024,'KB')
CX,CY,RO=625.,616.,592.
yy,xx=np.mgrid[0:H,0:W];rr=np.hypot(xx-CX,yy-CY)
# anel: guarda a cor ao longo do angulo (o anel e redesenhado como circulo perfeito)
AN=[]
for a in range(0,360,5):
    q=np.array([[f[int(round(CY+np.sin(np.radians(a+d))*k)),int(round(CX+np.cos(np.radians(a+d))*k))][::-1] for k in range(572,598)] for d in(-1,0,1)]).reshape(-1,3);q=q[np.argsort(q[:,2])[-24:]];AN.append(q.mean(0))
AN=np.array(AN);AN=(np.roll(AN,1,0)+2*AN+np.roll(AN,-1,0))/4
J=json.load(open('src/logo.json'));J['anel']=np.round(AN,3).tolist();json.dump(J,open('src/logo.json','w'),separators=(',',':'))
# fundo limpo: apaga marca, nome e linha, preserva peliculas e luz
lim=np.zeros((H,W),np.uint8);sat=((b>.17)|(g>.17)).astype(np.uint8);sat[rr>555]=0;sat[:300]=0;sat[930:]=0;sat[:, :200]=0;sat[:,1090:]=0;lim=cv2.dilate(sat,np.ones((17,17),np.uint8))
cv2.rectangle(lim,(200,790),(1090,860),1,-1);cv2.rectangle(lim,(285,876),(965,922),1,-1)
fundo=cv2.inpaint(im,lim,9,cv2.INPAINT_TELEA);bl=cv2.GaussianBlur(fundo,(0,0),7);k=cv2.GaussianBlur(lim.astype(np.float32),(0,0),4)[...,None];fundo=(fundo*(1-k)+bl*k)
r2=np.minimum(rr,563);sx=CX+(xx-CX)*r2/np.maximum(rr,1);sy=CY+(yy-CY)*r2/np.maximum(rr,1);fundo=cv2.remap(fundo.astype(np.float32),sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_LINEAR)
al=np.clip((587-rr),0,1);salva('fundo.png',np.dstack([fundo.clip(0,255).astype(np.uint8),(al*255).astype(np.uint8)]))
# recorte por luminancia: cor pura + alfa (o preto vira transparencia)
def chave(x0,y0,x1,y1,lo,hi):
    c=f[y0:y1,x0:x1];M=c.max(2);a=np.clip((M-lo)/(hi-lo),0,1);rgb=np.where(a[...,None]>.02,c/np.maximum(M,.02)[...,None]*np.where(M>hi,M,hi)[...,None],0);return np.dstack([(rgb.clip(0,1)*255).astype(np.uint8),(a*255).astype(np.uint8)])
# letras: colunas vazias separam cada glifo (itcalico: descisalha antes)
sh=.27;x0,x1,y0,y1=205,1085,794,856;fx=f[y0:y1,x0:x1].max(2);Mx=np.float32([[1,sh,-sh*(y1-y0)/2],[0,1,0]]);des=cv2.warpAffine(fx,Mx,(x1-x0,y1-y0));col=(des>.30).sum(0)>0
runs=[];st=None
for i,v in enumerate(col):
    if v and st is None:st=i
    if not v and st is not None:runs.append((st,i));st=None
runs=[q for q in runs if q[1]-q[0]>5];print(len(runs),runs)
L=[];nome=chave(x0,y0,x1,y1,.14,.60);hh=y1-y0
for i,(a,z_) in enumerate(runs):
    m=np.zeros((hh,x1-x0),np.float32);l=a-5 if i==0 else (runs[i-1][1]+a)/2;r_=z_+5 if i==len(runs)-1 else (z_+runs[i+1][0])/2
    for y in range(hh):
        off=-sh*(y-hh/2);m[y,int(max(0,l+off)):int(max(0,r_+off))]=1
    ii=np.where((m*nome[...,3]).max(0)>20)[0];p0,p1=ii.min()-3,ii.max()+4;q=nome[:,p0:p1].copy();q[...,3]=(q[...,3]*m[:,p0:p1]).astype(np.uint8);cv2.imwrite(f'assets/letra{i:02d}.png',q);L.append([int(v) for v in(x0+p0,y0,p1-p0,hh)])
json.dump(L,open('src/letras.json','w'));print(L)
salva('linha.png',chave(285,874,965,924,.06,.5))
# prancha de conferencia
v=np.full((H,W,3),40,np.uint8).astype(np.float32)
def cola(q,x,y):
    h,w=q.shape[:2];a=q[...,3:]/255.;v[y:y+h,x:x+w]=v[y:y+h,x:x+w]*(1-a)+q[...,:3]*a
cola(cv2.imread('assets/fundo.png',-1),0,0);cola(cv2.imread('assets/linha.png',-1),285,874+30)
for i,(x,y,w,h) in enumerate(L):cola(cv2.imread(f'assets/letra{i:02d}.png',-1),x,y+(i%2)*40)
J=json.load(open('src/logo.json'))
for k,c in(('topo',(220,220,220)),('haste',(200,200,200)),('orbita',(255,0,122)),('rabisco',(255,0,122)),('play',(255,0,122))):
    t=np.zeros((H,W,3),np.uint8);cv2.fillPoly(t,[np.round(np.array(J[k])*16).astype(np.int32)],(1,1,1),cv2.LINE_8,4);v=np.where(t>0,np.array(c,np.float32),v)
cv2.imwrite(os.environ.get('TMP','/tmp')+'/pecas.png',v.astype(np.uint8))

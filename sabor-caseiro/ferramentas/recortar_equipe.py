# Separa a foto em camadas para o parallax: fachada (fundo reconstruido so atras das pessoas), baloes e equipe.
# As pessoas nao sao alteradas: so recorte e ampliacao. Uso: python recortar_equipe.py pasta_modelos
import sys,os,numpy as np,cv2,onnxruntime as ort
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M=sys.argv[1]; o=ort.SessionOptions(); o.log_severity_level=3; o.intra_op_num_threads=3; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False
im=cv2.imread(f'{R}/fontes/flyer_equipe.jpg')[:,:,::-1].copy()
bi=ort.InferenceSession(f'{M}/isnet/isnet.onnx',o,providers=['CPUExecutionProvider']); 
def alfa(x0,y0,x1,y1):
    c=im[y0:y1,x0:x1]; a=cv2.resize(c,(1024,1024),interpolation=cv2.INTER_AREA if c.shape[0]>1024 else cv2.INTER_CUBIC).astype('f4')/255; a=(a-.5).astype('f4').transpose(2,0,1)[None]
    y=bi.run(None,{bi.get_inputs()[0].name:a})[0][0,0].astype('f4'); y=(y-y.min())/(y.max()-y.min()); return cv2.resize(y,(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR)
X0,Y0,X1,Y1=236,862,1272,1462
A=np.zeros(im.shape[:2],'f4'); A[Y0:Y1,X0:X1]=alfa(X0,Y0,X1,Y1)
# refino em duas metades sobrepostas (mais resolucao nas bordas)
a1=alfa(236,862,836,1462); a2=alfa(672,862,1272,1462); w=np.clip((np.arange(236,1272)-672)/164,0,1); L=np.zeros((600,1036),'f4'); L[:,:600]=a1; Rr=np.zeros((600,1036),'f4'); Rr[:,436:]=a2; A2=L*(1-w)+Rr*w
np.save(sys.argv[2]+'/a_full.npy',A[Y0:Y1,X0:X1]); np.save(sys.argv[2]+'/a_two.npy',A2)
bx0,by0,bx1,by1=12,600,1272,935; h=cv2.cvtColor(im,cv2.COLOR_RGB2HSV); 
b1=alfa(12,600,642,935); b2=alfa(542,600,1272,935); w=np.clip((np.arange(12,1272)-542)/100,0,1); L=np.zeros((335,1260),'f4'); L[:,:630]=b1; Rr=np.zeros((335,1260),'f4'); Rr[:,530:]=b2; B=L*(1-w)+Rr*w; np.save(sys.argv[2]+'/b.npy',B)
for n,a,(x0,y0,x1,y1) in (('a_full',A[Y0:Y1,X0:X1],(X0,Y0,X1,Y1)),('a_two',A2,(X0,Y0,X1,Y1)),('b',B,(bx0,by0,bx1,by1))):
    c=im[y0:y1,x0:x1]; g=np.array([60,200,90.]); cv2.imwrite(f'{sys.argv[2]}/{n}.jpg',(c*a[...,None]+g*(1-a[...,None]))[:,:,::-1])
# ---- camadas finais
H,W=im.shape[:2]; a=np.maximum(A[Y0:Y1,X0:X1],A2); a=np.clip((a-.52)/.36,0,1)
a[:150,862:]=np.where((np.arange(862,1036)[None,:]>903+np.clip((np.arange(150)[:,None]-112)*3.4,0,400)),0,a[:150,862:])   # baloes marrons atras
yy,xx=np.mgrid[:600,:1036]; f=cv2.morphologyEx((a>.5).astype('u1'),cv2.MORPH_CLOSE,np.ones((15,15),'u1')); n,l,st,_=cv2.connectedComponentsWithStats(f); f=(l==1+st[1:,4].argmax()); a=np.where(f&(yy>410)&(xx<805),np.maximum(a,cv2.GaussianBlur(f.astype('f4'),(0,0),1.2)),a*f)
T=np.zeros((H,W),'f4'); T[Y0:Y1,X0:X1]=a
c=h[by0:by1,bx0:bx1]; lar=((c[...,0]>4)&(c[...,0]<19)&(c[...,1]>120)&(c[...,2]>90)).astype('u1'); el=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)); lar=cv2.morphologyEx(cv2.morphologyEx(cv2.morphologyEx(lar,cv2.MORPH_OPEN,el(5)),cv2.MORPH_CLOSE,el(13)),cv2.MORPH_OPEN,el(31)); n,l,st,_=cv2.connectedComponentsWithStats(lar); lar=np.isin(l,[i for i in range(1,n) if st[i,4]>3000]).astype('f4'); lar=cv2.GaussianBlur(lar,(0,0),1.0); lar[:35]=0
b=np.clip((np.maximum(B,lar)-.5)/.35,0,1); b=np.minimum(b,cv2.GaussianBlur(cv2.morphologyEx((b>.5).astype('u1'),cv2.MORPH_OPEN,el(25)).astype('f4'),(0,0),.9)); n,l,st,_=cv2.connectedComponentsWithStats((b>.3).astype('u1')); b*=np.isin(l,[i for i in range(1,n) if st[i,4]>6000]); Bm=np.zeros((H,W),'f4'); Bm[by0:by1,bx0:bx1]=b
fx0,fy0,fx1,fy1=12,640,1272,1462; m=np.maximum(T,Bm); m[650:1462,:12]=0; d=cv2.dilate((m>.05).astype('u1'),np.ones((17,17),'u1'))[fy0:fy1,fx0:fx1]
la=ort.InferenceSession(f'{M}/lama/lama_fp32.onnx',o,providers=['CPUExecutionProvider']); s=cv2.resize(im[fy0:fy1,fx0:fx1],(512,512),interpolation=cv2.INTER_AREA); dm=(cv2.resize(d,(512,512),interpolation=cv2.INTER_NEAREST)>0).astype('f4')
y=la.run(None,{'image':(s.astype('f4')/255).transpose(2,0,1)[None],'mask':dm[None,None]})[0][0].transpose(1,2,0); y=y*255 if y.max()<2 else y
g=cv2.resize(np.clip(y,0,255).astype('f4'),(fx1-fx0,fy1-fy0),interpolation=cv2.INTER_CUBIC); dd=cv2.GaussianBlur(d.astype('f4'),(0,0),3)[...,None]; fundo=im[fy0:fy1,fx0:fx1]*(1-dd)+g*dd; cv2.imwrite(f'{R}/assets/fachada.jpg',np.clip(fundo,0,255).astype('u1')[:,:,::-1],[1,92])
def salva(nome,al,x0,y0,x1,y1,k=1.6):
    r=im[y0:y1,x0:x1].astype('f4'); al=al[y0:y1,x0:x1]
    # limpa a borda: puxa a cor de dentro para fora
    w=(al>.9).astype('f4'); num=cv2.GaussianBlur(r*w[...,None],(0,0),3); den=cv2.GaussianBlur(w,(0,0),3)[...,None]; r=np.where((al<.9)[...,None]&(den>.02),num/np.maximum(den,1e-3),r)
    sz=(int((x1-x0)*k),int((y1-y0)*k)); r=cv2.resize(r,sz,interpolation=cv2.INTER_LANCZOS4); r=r+.35*(r-cv2.GaussianBlur(r,(0,0),1.6)); al=cv2.resize(al,sz,interpolation=cv2.INTER_CUBIC); cv2.imwrite(f'{R}/assets/{nome}.png',np.dstack([np.clip(r,0,255)[:,:,::-1],np.clip(al,0,1)*255]).astype('u1'))
salva('equipe',T,X0,Y0,X1,Y1); salva('baloes',Bm,bx0,by0,bx1,by1)

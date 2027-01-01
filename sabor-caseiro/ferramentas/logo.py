# Limpa a logo enviada (fontes/logo.jpg): mesmo desenho e mesmas cores, sem ruido de JPEG, fundo transparente, 1400 px.
# Uso: python3 logo.py ../fontes/logo.jpg ../assets/logo.png
import sys,numpy as np
from PIL import Image,ImageFilter
ent,sai=sys.argv[1:3]; CX,CY,R=641.25,459.28,422.0; N=1400; E=N/(2*R)
im=Image.open(ent).convert('RGB').transform((N,N),Image.AFFINE,(1/E,0,CX-R,0,1/E,CY-R),Image.BICUBIC)
A=np.asarray(im.filter(ImageFilter.GaussianBlur(1.7)),float); yy,xx=np.mgrid[:N,:N]; d=np.hypot(xx-N/2+.5,yy-N/2+.5)
lar=np.median(A[(A[...,0]>200)&(d<N*.48)],0); Y=A@[.3,.59,.11]; y0=lar@[.3,.59,.11]
mar=np.median(A[(Y<y0*.45)&(d<N*.45)],0); y1=mar@[.3,.59,.11]; q=(y0-Y)/(y0-y1)
fx=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
px=lambda x0,y0_,x1,y1_:(xx>(x0-CX+R)*E)&(xx<(x1-CX+R)*E)&(yy>(y0_-CY+R)*E)&(yy<(y1_-CY+R)*E)
rest=px(474,572,804,628)                                   # "RESTAURANTE": traco fino e cor propria
cr=np.median(A[rest&(q>.55)],0); m=fx(q,.40,.62); mr=fx(q,.20,.40)
texto=abs(yy-N/2-50*E)<62*E; m[(d>.955*N/2)&~texto]=0     # tira so o chanfro escuro da borda
m=np.where(rest,mr,m)[...,None]; C=lar*(1-m)+np.where(rest[...,None],cr,mar)*m
al=np.clip(N/2-1.5-d,0,1)*255; Image.fromarray(np.dstack([C,al]).clip(0,255).astype('uint8')).save(sai,optimize=True); print('laranja',lar,'marrom',mar,cr)

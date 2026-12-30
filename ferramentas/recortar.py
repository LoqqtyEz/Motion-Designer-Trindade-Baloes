import sys,numpy as np,os
from PIL import Image,ImageFilter,ImageEnhance
from rembg import remove,new_session
import cv2
S=new_session('isnet-general-use')
def mask(im): return remove(im,session=S,only_mask=True)
def bw(im,c=1.15,g=1.0):
    x=np.asarray(im.convert('L')).astype(float)/255; x=np.clip((x-.5)*c+.5,0,1)**g; return x
def trim(rgba,pad=2):
    b=rgba.getchannel('A').point(lambda v:255 if v>12 else 0).getbbox(); return rgba.crop(b)
def save(rgb,al,out,up=1.7,tr=True):
    al=np.clip((al-.12)/.76,0,1)
    if up>1.65:
        q=cv2.morphologyEx((al>.2).astype('uint8'),cv2.MORPH_OPEN,np.ones((9,9),'uint8')); q=cv2.erode(q,np.ones((13,13),'uint8')); al=np.maximum(al,cv2.GaussianBlur(q.astype(float),(0,0),4))
    r=Image.fromarray((np.dstack([rgb,al])*255).astype('uint8'),'RGBA')
    if tr:r=trim(r)
    r=r.resize((int(r.width*up),int(r.height*up)),3); r=Image.merge('RGBA',(*r.convert('RGB').filter(ImageFilter.UnsharpMask(2,70,2)).split(),r.getchannel('A'))); r.save(f'assets/{out}.png'); print(out,r.size)
def subj(src,out,red=False,**k):
    im=Image.open(src).convert('RGB'); m=np.asarray(mask(im)).astype(float)/255; x=bw(im,**k); rgb=x[...,None]*np.ones(3)
    if red:
        a=np.asarray(im); h=cv2.cvtColor(a,cv2.COLOR_RGB2HSV); hh=h[...,0].astype(int); q=((h[...,1]>165)&((hh<7)|(hh>168))&(h[...,2]>25)).astype('uint8')
        q=cv2.morphologyEx(cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((3,3),'uint8')),cv2.MORPH_CLOSE,np.ones((11,11),'uint8')); n,l,s,_=cv2.connectedComponentsWithStats(q); keep=np.isin(l,[i for i in range(1,n) if s[i,4]>2500]).astype(float); keep=cv2.GaussianBlur(keep,(0,0),1.3)[...,None]
        L=a.max(2)/255.; hi=np.clip((a.min(2)/255.-.35)/.5,0,1)[...,None]; c=np.clip(L*1.02,0,1)[...,None]**1.15*np.array([.84,.055,.085]); c=c*(1-hi)+hi; rgb=rgb*(1-keep)+c*keep
    save(rgb,m,out,tr=(out!='hand'))
def balloon(src,out,cutknot=True):
    im=Image.open(src).convert('RGB').crop((0,0,832,566)); m=0; a=np.asarray(im).astype(float)/255
    h=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2HSV); red=((h[...,1]>95)&((h[...,0]<14)|(h[...,0]>165))).astype('uint8'); red=cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((45,45),'uint8')); red=cv2.morphologyEx(red,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
    n,l,s,_=cv2.connectedComponentsWithStats(red); r=(l==1+s[1:,4].argmax()).astype('uint8'); r=cv2.GaussianBlur(cv2.morphologyEx(r,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5))).astype(float),(0,0),2.2)
    r[523:]=0
    L=a@[.3,.59,.11]; v=a.max(2); hi=np.clip((a.min(2)-.32)/.45,0,1)[...,None]; hi[512:]=0; base=np.clip((v-.08)/.72,0,1.12)[...,None]**1.1*np.array([.88,.06,.09]); rgb=np.clip(base*(1-hi)+hi*np.array([1,.93,.92]),0,1)
    k=Image.new('L',(832*4,566*4),0); d=__import__('PIL.ImageDraw',fromlist=['x']).Draw(k); d.polygon([(v[0]*4,v[1]*4) for v in ((372,514),(386,514),(383,526),(394,541),(396,547),(388,550),(379,547),(370,550),(361,547),(364,541),(375,526))],fill=255); k=np.asarray(k.resize((832,566),1)).astype(float)/255
    sh=np.linspace(.35,1.0,832)[None,:]; xx=np.clip((np.arange(832)-361)/35,0,1)[None,:]; col=(np.array([.62,.03,.06])*(0.55+.75*np.sin(np.pi*(xx*.8+.1)))[...,None]); rgb=rgb*(1-k[...,None])+col*k[...,None]; r=np.maximum(r,k)
    save(rgb,r,out,up=1.6)
if __name__=='__main__':
    for a in sys.argv[1:]:
        k,src,out=a.split(':'); balloon(f'fontes/ia/{src}.png',out) if k=='b' else subj(f'fontes/ia/{src}.png',out,red=(k=='r'))

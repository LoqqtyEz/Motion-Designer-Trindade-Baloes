# Estampa do ovo: "2026" carimbado na casca + mapa de rachadura. Projecao frontal (x,z) do ovo deitado.
import numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W,H=2048,1536; rs=np.random.RandomState(3)
def casca(txt,cor,out,base=(246,236,222),tam=560,dy=0):
    im=Image.new('RGB',(W,H),base); d=ImageDraw.Draw(im)
    for _ in range(900):
        x,y=rs.randint(0,W),rs.randint(0,H); r=rs.choice([1,1,2,2,3,4]); k=rs.randint(6,20); d.ellipse((x-r,y-r,x+r,y+r),fill=tuple(int(c-k*f) for c,f in zip(base,(1,1.5,2))))
    im=im.filter(ImageFilter.GaussianBlur(1.1))
    t=Image.new('L',(W,H),0); ImageDraw.Draw(t).text((W/2,H/2+dy),txt,font=ImageFont.truetype(f'{R}/fontes/RethinkSans-800.ttf',tam),fill=255,anchor='mm')
    n=Image.fromarray((rs.rand(H//3,W//3)*255).astype('u1')).resize((W,H),3).filter(ImageFilter.GaussianBlur(1.2)); a=np.asarray(t)/255.*np.clip(.80+(np.asarray(n)/255.-.3)*.9,.72,1)
    x=np.asarray(im)/255.; c=np.array(cor)/255.; x=x*(1-a[...,None])+c*a[...,None]; Image.fromarray((x*255).astype('u1')).save(out)
def rachadura(out):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    def raio(x,y,ang,n,w,passo):
        for i in range(n):
            ang+=rs.uniform(-.65,.65); nx,ny=x+np.cos(ang)*passo*rs.uniform(.6,1.3),y+np.sin(ang)*passo*rs.uniform(.6,1.3); d.line((x,y,nx,ny),fill=255,width=max(2,int(w))); w*=.9
            if rs.rand()<.33 and n>3: raio(nx,ny,ang+rs.choice([-1,1])*rs.uniform(.6,1.1),n//2,w*.75,passo*.8)
            x,y=nx,ny
    for a in (-1.57,-1.05,-2.15,-.45,-2.75): raio(W/2+rs.randint(-20,20),H*.90,a,9 if a==-1.57 else 6,15,118)
    im.filter(ImageFilter.GaussianBlur(1)).save(out)
if __name__=='__main__':
    casca('2026',(14,24,58),f'{R}/assets/casca_2026.png',base=(233,222,206)); rachadura(f'{R}/assets/rachadura.png')
    casca('2026',(14,24,58),f'{R}/assets/casca_bandeja.png',tam=520)
    t=Image.new('L',(1024,1024),0); ImageDraw.Draw(t).text((512,512),'2027',font=ImageFont.truetype(f'{R}/fontes/RethinkSans-800.ttf',330),fill=255,anchor='mm'); t.save(f'{R}/assets/carimbo_2027.png')

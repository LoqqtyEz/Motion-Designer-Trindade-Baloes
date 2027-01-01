# Fecha o topo da guirlanda recortada: copia baloes inteiros da propria foto, em tamanho menor, sobre as sobras do recorte.
# Uso (uma vez, depois de recortar_equipe.py): python3 completar_baloes.py ../assets/baloes.png
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
f=sys.argv[1]; im=Image.open(f).convert('RGBA'); K=im.size[0]/1080
FONTE=[(570,110,42),(506,180,43),(834,106,45),(696,212,45)]          # baloes inteiros (x, y, raio)
ALVO=[(325,138,48,0,.97,20),(124,70,29,2,.90,-25),(258,98,24,3,.84,40),(300,100,39,1,1.0,10),(420,92,30,3,.88,-35),(462,90,19,2,.95,60),(496,72,42,0,1.03,-12),(612,98,41,1,.92,30),(654,100,22,3,.82,-50),(716,94,34,3,.98,15),(774,76,25,1,.90,45),(868,222,17,3,.9,0)]
def balao(i,r,tom,giro):
    x,y,R=[v*K for v in FONTE[i]]; n=int(R*2); c=im.crop((int(x-R),int(y-R),int(x-R)+n,int(y-R)+n)).resize((int(2*r*K),)*2,Image.LANCZOS); m=c.size[0]
    a=Image.new('L',(m*4,m*4),0); ImageDraw.Draw(a).ellipse((8,8,m*4-8,m*4-8),fill=255); a=a.resize((m,m),Image.LANCZOS)
    o=np.asarray(c.convert('RGB').rotate(giro*.35,Image.BICUBIC),float)*np.array([tom,tom**1.35,tom**1.2]); o=Image.fromarray(o.clip(0,255).astype('uint8')).convert('RGBA'); o.putalpha(a); return o
al=im.getchannel('A').filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.1)); im.putalpha(al)      # tira a franja escura do recorte
saida=im.copy()
for j,(x,y,r,i,tom,giro) in enumerate(ALVO):
    b=balao(i,r,tom,giro); px,py=int((x-r)*K),int((y-r)*K); s=Image.new('L',im.size,0); s.paste(b.getchannel('A'),(px+2,py+int(5*K))); s=s.filter(ImageFilter.GaussianBlur(4*K)).point(lambda v:int(v*.42))
    dentro=Image.fromarray(np.minimum(np.asarray(s),np.asarray(saida.getchannel('A')))); esc=Image.new('RGBA',im.size,(96,36,6,0)); esc.putalpha(dentro); saida=Image.alpha_composite(saida,esc)
    cam=Image.new('RGBA',im.size,(0,0,0,0)); cam.paste(b,(px,py)); saida=Image.alpha_composite(saida,cam)
saida.save(f,optimize=True)

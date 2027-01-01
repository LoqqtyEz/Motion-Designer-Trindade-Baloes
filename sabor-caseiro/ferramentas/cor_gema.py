# Correcao de cor da gema renderizada: aquece a borda cinza e levanta as sombras marrons, sem mexer nos brilhos.
# Uso: python3 cor_gema.py render.png ../assets/pecas/gema.png
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGBA'),float)/255; c,al=a[...,:3],a[...,3:]; n=len(c); yy,xx=np.mgrid[:n,:n]; d=np.hypot(xx-n/2+.5,yy-n/2+.5)/(n*.4535)
Y=c@[.3,.59,.11]; brilho=np.clip((c[...,2]-.47)/.25,0,1)*(Y>.62)
rampa=lambda v:np.stack([np.interp(v,[0,.30,.45,.60,.80,1],q) for q in([.55,.84,1,1,1,1],[.18,.36,.50,.62,.80,1],[0,0,.02,.07,.35,1])],-1)
t=np.clip((Y-.32)/(.66-.32),0,1); g=rampa(.30+.36*t)
aro=np.clip((d-.86)/.14,0,1)**1.6; g=g*(1-aro[...,None]*.25)+np.array([1,.55,.12])*aro[...,None]*.25      # luz de contorno quente
o=g*(1-brilho[...,None])+np.maximum(c,[1,.93,.82])*brilho[...,None]
Image.fromarray((np.concatenate([o.clip(0,1),al],-1)*255).round().astype('uint8')).save(sys.argv[2],optimize=True)

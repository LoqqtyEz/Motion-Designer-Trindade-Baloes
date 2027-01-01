# Correcao de cor do arroz renderizado: tira o azulado da luz ambiente e clareia. Uso: python3 cor_arroz.py render.png saida.png
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGBA'),float)/255; c=a[...,:3]; mx,mn=c.max(-1,keepdims=True),c.min(-1,keepdims=True); sat=(mx-mn)/(mx+1e-6); g=(c@[.3,.59,.11])[...,None]
neutro=np.clip((.30-sat)/.15,0,1); q=(g+(c-g)*.25)**.78*np.array([1.045,1.0,.925]); o=c*(1-neutro)+q*neutro
Image.fromarray((np.concatenate([o.clip(0,1),a[...,3:]],-1)*255).round().astype('uint8')).save(sys.argv[2],optimize=True)

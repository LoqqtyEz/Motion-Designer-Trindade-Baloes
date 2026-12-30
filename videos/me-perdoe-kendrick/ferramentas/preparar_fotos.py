# Gera as camadas de assets/ a partir das duas fotos originais (nao versionadas).
# Uso: python3 ferramentas/preparar_fotos.py foto_niink.jpg print_perfil.jpg birefnet_portrait.onnx
# Modelo de recorte: onnx-community/BiRefNet-portrait-ONNX (onnx/model.onnx). Precisa de numpy, scipy, pillow, onnxruntime.
import os,sys,numpy as np,onnxruntime as ort
from PIL import Image,ImageFilter,ImageEnhance
from scipy import ndimage as nd
foto,perfil,modelo=sys.argv[1:4];S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/');os.makedirs(S,exist_ok=True)
im=Image.open(foto).convert('RGB');W,H=im.size
s=ort.InferenceSession(modelo,providers=['CPUExecutionProvider']);x=np.asarray(im.resize((1024,1024),Image.LANCZOS),np.float32)/255
y=s.run(None,{s.get_inputs()[0].name:((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)})[-1][0,0]
if y.min()<0 or y.max()>1:y=1/(1+np.exp(-y))
a=np.asarray(Image.fromarray((np.clip(y,0,1)*255).astype('uint8')).resize((W,H),Image.LANCZOS))
l,n=nd.label(a>20);k=l==1+int(np.argmax(nd.sum(a>20,l,range(1,n+1))))   # so a maior mancha: o Niink
al=Image.fromarray(np.where(nd.binary_dilation(k,iterations=2),a,0).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
rec=im.convert('RGBA');rec.putalpha(al);rec.save(S+'niink_recorte.png')
# fundo sem a silhueta, sem os icones do app e desfocado
px=np.asarray(im).astype(float);m=nd.binary_dilation(k,iterations=14).astype(float);yy,xx=np.mgrid[:H,:W]
for cx,cy in((1190,70),(1203,1620)):m=np.maximum(m,((xx-cx)**2+(yy-cy)**2<95**2)*1.)
num=np.zeros_like(px);den=np.zeros((H,W))
for sg in(18,45,110,260):
    f=.02**(np.log(sg/18)/np.log(260/18)*1.5);num+=f*np.stack([nd.gaussian_filter(px[...,c]*(1-m),sg) for c in range(3)],-1);den+=f*(nd.gaussian_filter(1-m,sg)+1e-6)
Image.fromarray(np.clip(np.where(m[...,None]>0,num/den[...,None],px),0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(16)).save(S+'niink_fundo.jpg',quality=92)
# versao da homenagem, com sombra embutida
sh=Image.new('L',(W,H),0);sh.paste(al,(0,38));sh=sh.filter(ImageFilter.GaussianBlur(34)).point(lambda v:int(v*.45))
h=Image.new('RGBA',(W,H),(120,60,0,0));h.putalpha(sh);c=ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(1.1)).enhance(1.05).convert('RGBA');c.putalpha(al);Image.alpha_composite(h,c).save(S+'niink_heroi.png')
# foto de perfil, sem o anel do Instagram (print de 1284 px de largura)
p=Image.open(perfil).convert('RGB');q=p.width/924;p.crop((int(20*q),int(205*q),int(236*q),int(421*q))).resize((800,800)).crop((62,56,738,740)).resize((680,680),Image.LANCZOS).save(S+'niink_perfil.jpg',quality=93)

import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFilter
a=Image.open('assets/photo.jpg').convert('RGB').crop((560,640,1284,1570)); W,H=a.size
P=[(103,178),(110,158),(130,140),(160,126),(195,121),(225,126),(250,140),(268,160),(279,190),(281,222),(290,232),(291,250),(287,270),(278,288),(272,306),(294,308),(303,328),(306,343),(322,360),(358,386),(402,408),(430,432),(442,462),(450,500),(472,543),(492,572),(560,600),(625,635),(680,690),(724,745),(724,930),(205,930),(195,870),(182,800),(178,740),(176,680),(168,620),(160,560),(155,500),(153,450),(160,440),(157,395),(156,374),(143,365),(128,350),(116,325),(108,300),(102,275),(98,250),(93,228)]
m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(P,fill=255); m=np.array(m)
k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
g=np.full(m.shape,cv2.GC_BGD,np.uint8); g[cv2.dilate(m,k(7))>0]=cv2.GC_PR_BGD; g[m>0]=cv2.GC_PR_FGD; g[cv2.erode(m,k(17),borderValue=255)>0]=cv2.GC_FGD
im=np.array(a)[:,:,::-1].copy()
cv2.grabCut(im,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
r=((g==1)|(g==3)).astype(np.uint8)*255
r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_OPEN,k(5)),cv2.MORPH_CLOSE,k(9))
r=np.where(cv2.erode(m,k(9),borderValue=255)>0,255,r).astype(np.uint8)
S=2; big=np.array(a.resize((W*S,H*S),3)); al=cv2.GaussianBlur(cv2.resize(r,(W*S,H*S),interpolation=cv2.INTER_CUBIC),(0,0),2.6).astype(float); al=np.clip((al-120)/90,0,1)
gray=cv2.cvtColor(big,cv2.COLOR_RGB2GRAY).astype(float)/255; gray=np.clip((gray-.5)*1.18+.5,0,1)
pr=Image.new('L',(W,H),0); ImageDraw.Draw(pr).polygon([(163,575),(190,570),(225,640),(245,690),(240,750),(222,825),(205,825),(185,760),(172,680)],fill=255); pr=np.array(pr.resize((W*S,H*S)).filter(ImageFilter.GaussianBlur(5)))/255.
sat=(big.max(2).astype(int)-big.min(2))/255.; pr=pr*np.clip((sat-.18)/.15,0,1)
rgb=gray[...,None]*np.ones(3); rgb=rgb*(1-pr[...,None])+big/255.*pr[...,None]
Image.fromarray((np.dstack([rgb,al])*255).astype('uint8'),'RGBA').save('assets/tri.png')
q=Image.new('RGB',(W*S,H*S),(236,232,228)); t=Image.open('assets/tri.png'); q.paste(t,(0,0),t); q.resize((W,H)).save('previa.png')
g3=Image.open('assets/photo.jpg').crop((180,270,760,900)); g3.save('assets/g3.jpg',quality=92)

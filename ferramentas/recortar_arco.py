import cv2,numpy as np
from PIL import Image,ImageDraw
k=1254/974
a=Image.open('fontes/print_perfil.jpg').convert('RGB')
b=a.crop([int(v*k) for v in (651,1160,974,1500)]); W,H=1248,1314; im=np.array(b.resize((W,H),3)); h=cv2.cvtColor(im,cv2.COLOR_RGB2HSV)
A=[(190,960),(165,700),(150,540),(160,400),(180,330),(230,250),(300,195),(400,145),(560,130),(700,138),(800,158),(890,190),(955,225),(1000,300),(1030,400),(1042,600),(1040,780),(1030,935),(940,952),(870,930),(868,560),(855,370),(800,325),(600,306),(430,325),(350,385),(338,560),(340,790),(345,965),(280,990)]
D=[[(105,1100),(130,1060),(130,760),(345,755),(350,1080),(365,1130),(350,1200),(260,1262),(170,1240),(100,1200)],[(405,1070),(430,1040),(430,790),(690,790),(690,1000),(645,1070),(645,1160),(570,1225),(480,1210),(405,1170)],[(685,1080),(700,1040),(685,740),(890,735),(905,1050),(920,1100),(910,1180),(830,1222),(760,1205),(685,1170)],[(940,1070),(1000,1030),(1000,850),(930,860),(930,765),(1125,765),(1120,860),(1110,1050),(1182,1080),(1180,1170),(1090,1210),(1020,1190),(940,1160)]]
def pm(P):
    m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
    for p in P:d.polygon(p,fill=255)
    return np.array(m)
def cut(P,name,sth):
    m=pm(P); s=h[...,1].astype(int);v=h[...,2].astype(int);hu=h[...,0]
    core=(m>0)&(s>sth)&(v>75)&((hu<32)|(hu>165))
    g=np.full((H,W),cv2.GC_BGD,np.uint8); g[m>0]=cv2.GC_PR_BGD; g[core]=cv2.GC_PR_FGD; g[cv2.erode(core.astype('uint8'),np.ones((9,9)))>0]=cv2.GC_FGD
    cv2.grabCut(im[:,:,::-1].copy(),g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    r=((g==1)|(g==3)).astype('uint8'); r=cv2.morphologyEx(cv2.morphologyEx(r,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(13,13)))
    if name=='arch': r=cv2.morphologyEx(cv2.copyMakeBorder(r,40,40,40,40,0),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(55,55)))[40:-40,40:-40]*(m>0).astype('uint8')
    al=np.clip((cv2.GaussianBlur(r.astype(float),(0,0),2.4)-.3)/.5,0,1)
    x=im.astype(float)/255; x=np.clip(x*1.18,0,1)**.86; x=x+.45*(x-cv2.GaussianBlur(x,(0,0),2.5)); 
    Image.fromarray((np.dstack([np.clip(x,0,1),al])*255).astype('uint8'),'RGBA').save(f'assets/{name}.png')
cut([A],'arch',150); cut(D,'d27',135)
q=Image.new('RGB',(W*2,H),(236,232,228))
for i,n in enumerate(('arch','d27')): t=Image.open(f'assets/{n}.png'); q.paste(t,(i*W,0),t)
q.resize((W,H//2)).save('previa.png')
# grid for the phone (only his posts area) + polaroid tiles
a.crop([0,int(225*k),1254,int(1955*k)]).save('assets/grid.jpg',quality=93)
def tile(c,r,n,x0=0,y0=0,x1=1,y1=1):
    X=[0,325.5,651,974];Y=[225,659,1092,1524,1955]; w=X[c+1]-X[c]-2;hh=Y[r+1]-Y[r]-2
    t=a.crop([int(k*v) for v in (X[c]+w*x0,Y[r]+hh*y0,X[c]+w*x1,Y[r]+hh*y1)]); t=t.resize((t.width*2,t.height*2),3); t=Image.fromarray((np.clip(np.asarray(t)/255.*1.1,0,1)**.85*255).astype('uint8')); t.save(f'assets/{n}.jpg',quality=92)
tile(1,0,'t19',0,.2,1,.97); tile(2,0,'tsanta',0,.2,1,1); tile(2,2,'t27',.03,.16,1,.98); tile(1,3,'tbluey',.05,.22,1,.9); tile(2,1,'t2santa',.05,.28,1,1); tile(0,1,'tfire',0,.2,1,.85); tile(2,3,'ttv',0,.25,1,.95)

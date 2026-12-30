#!/usr/bin/env python3
# Junta as subamostras de cada quadro (motion blur em luz linear), aplica brilho, aberracao cromatica nos impactos e grao, e grava o MP4.
import os,sys,glob,json,subprocess,numpy as np,cv2
from multiprocessing import Pool
AQ=os.path.dirname(os.path.abspath(__file__));Q=os.environ.get('OUT',AQ+'/quadros');FPS=60
FIM=json.load(open(AQ+'/audio/tempos.json'))['fim'];HIT=[(t,g) for t,k,g,_ in json.load(open(AQ+'/audio/eventos.json')) if k in('impacto','impacto2')]
x=np.arange(256)/255;LIN=np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4).astype('f4')
g=np.linspace(0,1,65536);GAM=(np.where(g<=.0031308,g*12.92,1.055*g**(1/2.4)-.055)*255).astype('f4')
yy,xx=np.mgrid[0:1920,0:1080].astype('f4');cv2.setNumThreads(1)
def quadro(i):
    fs=sorted(glob.glob(f'{Q}/{i:04d}_*.jpg'));a=np.zeros((1920,1080,3),'f4')
    for f in fs:a+=LIN[cv2.imread(f)]
    a/=len(fs);lum=float(a.mean());esc=float(np.clip((.42-lum)/.30,0,1))   # cenas escuras recebem mais brilho
    p=cv2.resize(a,(270,480),interpolation=cv2.INTER_AREA);h=np.clip(p-.30,0,None);b=.55*cv2.GaussianBlur(h,(0,0),5)+.45*cv2.GaussianBlur(h,(0,0),17)
    a+=cv2.resize(b,(1080,1920),interpolation=cv2.INTER_LINEAR)*(.02+.34*esc)
    t=i/FPS;c=sum(gg*np.exp(-9*(t-h0)) for h0,gg in HIT if 0<=t-h0<.5)
    if c>.05:
        for ch,s in((0,-1),(2,1)):
            k=float(1+s*.0042*min(c,1.2));a[...,ch]=cv2.remap(np.ascontiguousarray(a[...,ch]),(xx-540)*k+540,(yy-960)*k+960,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    o=GAM[(np.clip(a,0,1)*65535).astype('u2')];n=np.random.default_rng(i).normal(0,1.25,(1920,1080,1)).astype('f4')
    return np.clip(o+n+.5,0,255).astype('u1').tobytes()
if __name__=='__main__':
    a,b=(int(v) for v in sys.argv[1].split('-')) if len(sys.argv)>1 else (0,round(FIM*FPS));out=sys.argv[2] if len(sys.argv)>2 else AQ+'/saida/convite_motion_design.mp4';os.makedirs(os.path.dirname(out),exist_ok=True)
    ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(FPS),'-i','-','-ss',str(a/FPS),'-i',AQ+'/audio/mix.wav','-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-profile:v','high','-preset','medium','-crf','17','-maxrate','22M','-bufsize','30M','-aq-mode','3','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:a','aac','-b:a','320k','-t',str((b-a)/FPS),'-movflags','+faststart',out],stdin=subprocess.PIPE)
    with Pool(int(os.environ.get('NW',4))) as p:
        for q in p.imap(quadro,range(a,b),chunksize=4):ff.stdin.write(q)
    ff.stdin.close();sys.exit(ff.wait())

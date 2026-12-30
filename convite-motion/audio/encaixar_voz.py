# Encaixa a locucao nos cortes (120 BPM) e grava tempos.json. So as pausas entre frases mudam. Uso: python3 audio/encaixar_voz.py
import os,json,subprocess,numpy as np
from scipy.io import wavfile
os.chdir(os.path.dirname(os.path.abspath(__file__)));SR=48000
subprocess.run(['ffmpeg','-v','error','-y','-i','locucao.flac','-ar','48000','-ac','1','_v.wav'],check=True);_,a=wavfile.read('_v.wav');os.remove('_v.wav');a=a.astype('f4')/32768
CORTES=[0,1.5,2.5,4.5,7.5,9.5,11,12.5,15,17.5,19.5,21,22.5];FIM=26.0
# frase: (inicio de cada palavra na gravacao, fim, segundo em que entra no video)
F=[([0,.28,.60,.70,.84,1.04],1.36,.10),([1.60,2.04,2.28],2.46,1.60),([2.78,3.14],3.68,2.84),([3.88,4.20,4.54,4.58,4.66,4.98,5.20,5.42],5.92,4.66),([5.94,6.12,6.52,6.72],7.32,7.62),
([7.46,7.90,7.96,8.42],8.86,9.62),([9.06,9.38,9.46],10.10,11.16),([10.38,10.76,10.84,10.98,11.20,11.30,11.42,11.72,11.92],12.46,12.64),([12.76,13.04,13.14,13.42,14.06,14.24,14.50],15.08,15.12),
([15.24,15.56,15.86],16.28,17.66),([16.60,16.94,17.32,17.46,17.60],17.92,19.62),([18.30,18.70,18.84,19.00,19.14],19.50,21.10),([19.50,19.78,19.96,20.08,20.18],20.80,22.60)]
e=np.sqrt(np.convolve(a*a,np.ones(480)/480,'same'));o=np.zeros(int(FIM*SR),'f4');P=[]
for i,(w,f,t) in enumerate(F):
    lim=F[i-1][1] if i else 0
    k=int(w[0]*SR);j=np.argmax(e[k:k+SR//2]>.02);on=k/SR+j/SR            # onde a voz realmente comeca
    s=max(lim-.02,on-.05,0);prox=F[i+1][0][0] if i+1<len(F) else len(a)/SR;g=min(f+.10,prox+.02,len(a)/SR)
    x=a[int(s*SR):int(g*SR)].copy();n=int(.012*SR);m=int(.05*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)
    p=int((t-(on-s))*SR);p=max(0,p);o[p:p+len(x)]+=x[:len(o)-p]
    P.append([round(t+max(0,q-on),3) for q in w]);print(f'{t:6.2f}-{t+g-on:6.2f}',P[-1])
P[11]+=P.pop(12)
wavfile.write('voz_encaixada.wav',SR,(o/abs(o).max()*30000).astype('i2'));json.dump(dict(fim=FIM,cortes=CORTES,palavras=P),open('tempos.json','w'))

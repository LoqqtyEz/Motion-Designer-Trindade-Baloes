# Corta a locucao por frase e encaixa cada uma no tempo das cenas. Uso: python3 audio/encaixar_voz.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import subprocess,wave,numpy as np
SR=48000;DUR=24.0
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','locucao.flac','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
# (inicio, fim) na gravacao -> segundo no video
SEG=[(.04,1.38,.10),(1.67,2.33,1.62),(2.56,3.03,2.85),(3.15,3.97,3.42),(4.58,5.93,4.55),(5.97,6.73,5.98),(7.02,7.64,7.25),(7.96,8.73,8.25),(8.99,9.46,9.25),(10.00,10.84,10.25),(11.14,12.37,11.25),(12.49,13.26,12.62),(13.52,14.85,13.73),(14.90,15.70,15.12),(15.95,17.10,16.21),(17.15,17.99,17.42),(18.65,19.08,18.81),(19.26,20.60,19.50)]
o=np.zeros(int(DUR*SR),np.float32)
for i,(s,e,t) in enumerate(SEG):
    x=a[int(s*SR):int(e*SR)].copy();f=int(.012*SR);g=int(.035*SR);x[:f]*=np.linspace(0,1,f);x[-g:]*=np.linspace(1,0,g);j=int(t*SR);o[j:j+len(x)]+=x
w=wave.open('voz.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o/abs(o).max()*.95*32767).astype('<i2').tobytes());print('ok')

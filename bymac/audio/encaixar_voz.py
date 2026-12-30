# Corta a locucao por frase e encaixa cada uma no tempo das cenas. Uso: python3 audio/encaixar_voz.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import subprocess,wave,numpy as np
SR=48000;DUR=24.5
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','locucao_nova.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
# (inicio, fim) na gravacao, deslocamento ate o tempo do video, fade de saida. Cortes so em pausas ou no ponto mais baixo da voz
SEG=[(.02,1.30,.13),(1.56,1.90,.01),(1.95,2.45,-.05),(2.70,4.15,.10),(4.44,5.83,.03),(5.86,6.80,.11),(7.04,7.76,.17,.10),(7.755,8.53,.46),(8.54,9.26,.66),(9.27,10.10,.92),(10.40,12.85,.77),(13.08,15.95,.56),(16.17,17.32,.52),(17.37,18.50,.45),(18.77,19.25,.51),(19.27,20.72,.64)]
o=np.zeros(int(DUR*SR),np.float32)
for s,e,d,*q in SEG:
    x=a[int(s*SR):int(e*SR)].copy();f=int(.012*SR);g=int((q or[.035])[0]*SR);x[:f]*=np.linspace(0,1,f);x[-g:]*=np.linspace(1,0,g)**1.5;j=int((s+d)*SR);o[j:j+len(x)]+=x
w=wave.open('voz.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o/abs(o).max()*.95*32767).astype('<i2').tobytes());print('ok')

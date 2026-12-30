# Encaixa a locucao no tempo das cenas (so as pausas mudam). Uso: python3 audio/encaixar_voz.py
import wave,numpy as np,json,os,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
subprocess.run(['ffmpeg','-v','error','-y','-i','locucao.mp3','-ar','48000','-ac','1','nv48.wav'],check=True)
SR=48000;w=wave.open('nv48.wav');a=np.frombuffer(w.readframes(-1),'i2').astype('f4')/32768
# (source start, source end, place at): whole phrases, only pauses move
seg=[(.07,1.74,.1),(2.06,3.68,2.1),(4.15,6.58,4.5),(6.92,8.36,7.1),(8.84,10.24,9.1),(10.59,12.05,11.1),(12.33,13.54,13.1),(13.96,17.09,14.86),(17.49,18.30,18.15),(18.67,19.19,19.65),(19.45,20.06,20.30),(20.36,20.74,20.95),(21.16,23.42,21.85),(23.8,25.43,24.86),(25.71,28.12,26.7)]
o=np.zeros(30*SR,'f4')
for i,(s,e,t) in enumerate(seg):
    pre=.05 if s>.07 else s; nxt=seg[i+1][0] if i+1<len(seg) else 28.32
    e2=min(e+.13,nxt-.02); x=a[int((s-pre)*SR):int(e2*SR)].copy(); n=int(.02*SR); m=int(.05*SR); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m)
    p=int(round((t-pre)*SR)); o[p:p+len(x)]+=x
np.save('vo_new.npy',o/abs(o).max())
W={'01':[.1,.5,.7,.97,1.22],'02':[2.1,2.2,2.26,2.7,2.98,3.22],'03':[4.5,5.46,5.65,6.08,6.32,6.5],'04':[7.1,7.24,7.36,8.1],'05':[9.1,9.34,9.46,9.88,10.04],'06':[11.1,11.19,11.63,11.91],'07':[13.1,13.19,13.47,13.69],
'08':[14.92,15.05,15.36,15.62,15.78,15.9,16.2,16.6,16.74,16.92,17.16,17.5],'09':[18.15,18.3],'10a':[19.65],'10b':[20.3],'10c':[20.95],'11':[21.85,21.93,22.01,22.5,22.85,22.95,23.41,23.59],'12':[25.0,25.45,25.64,26.0,26.18],'13':[26.7,26.9,27.05,27.75,28.03,28.31,28.59]}
json.dump({k:{'words':v} for k,v in W.items()},open('../vo.json','w'))

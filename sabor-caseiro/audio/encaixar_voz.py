# Corta a locucao em frases, acelera de leve (sem mudar o tom) e encaixa no tempo das cenas. Uso: python encaixar_voz.py
import os,subprocess,json,numpy as np,wave
os.chdir(os.path.dirname(os.path.abspath(__file__))); SR=48000; DUR=30.5; V=1.08
subprocess.run(['ffmpeg','-v','error','-y','-i','locucao.wav','-af',f'atempo={V}','-ar',str(SR),'-ac','1','-c:a','pcm_f32le','v48.wav'],check=True)
raw=subprocess.run(['ffmpeg','-v','error','-i','v48.wav','-f','f32le','-'],capture_output=True,check=True).stdout; a=np.frombuffer(raw,'f4')
# (id, inicio, fim na gravacao original, entra no video em); palavras: (texto, inicio na gravacao)
SEG=[('1a',0.0,1.50,.06,[('Ano',0),('bom',.98)]),
 ('1b',1.90,3.70,1.42,[('a gente',1.98),('faz',2.40),('do',2.72),('zero',3.06)]),
 ('2',4.02,5.10,3.20,[('Feliz',4.16),('ano',4.40),('novo',4.70)]),
 ('3a',5.44,7.30,4.90,[('Na',5.52),('receita',5.70),('vai',6.14),('saude',6.32)]),
 ('3b',7.44,8.08,6.68,[('paz',7.46)]),
 ('3c',8.48,11.24,7.32,[('e',8.52),('prosperidade',8.76),('ate',9.70),('transbordar',10.28)]),
 ('4',12.44,14.90,10.05,[('Pra ser',12.46),('ainda',12.88),('melhor',13.18),('que',13.44),('2026',13.72)]),
 ('5a',15.54,16.96,12.60,[('E o',15.62),('ingrediente',16.02),('principal',16.40)]),
 ('5b',17.56,18.94,14.20,[('O amor',17.68),('da',18.08),('nossa',18.32),('equipe',18.56)]),
 ('6',19.54,23.40,15.85,[('A familia',19.64),('Sabor',20.08),('Caseiro',20.42),('deseja',20.88),('a todos',21.34),('um feliz',21.66),('e',22.14),('prospero',22.38),('ano',22.78),('novo',23.10)]),
 ('7',24.14,25.88,19.85,[('E vem',24.30),('almocar',24.64),('com',25.14),('a gente',25.38)]),
 ('8a',26.42,27.52,21.85,[('Rua',26.46),('Campos',26.84),('Sales',27.10)]),
 ('8b',27.84,29.14,22.92,[('426',27.98)]),
 ('8c',29.42,29.96,24.22,[('Barueri',29.46)]),
 ('9a',31.10,32.64,25.10,[('Restaurante',31.18),('Sabor',31.78),('Caseiro',32.12)]),
 ('9b',33.14,35.30,26.70,[('2027',33.20),('ja',34.30),('ta',34.60),('na',34.76),('mesa',34.92)])]
o=np.zeros(int(DUR*SR),'f4'); W={}
for k,s,e,t,ps in SEG:
    x=a[int(s/V*SR):int(e/V*SR)].copy(); n=int(.012*SR); m=int(.045*SR); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); p=int(t*SR); o[p:p+len(x)]+=x; W[k]={'t':t,'fim':round(t+(e-s)/V,3),'p':[round(t+(q-s)/V,3) for _,q in ps]}; print(k,t,W[k]['fim'],W[k]['p'])
np.save('voz.npy',o/abs(o).max()); json.dump(W,open('../src/vo.json','w'),indent=0)

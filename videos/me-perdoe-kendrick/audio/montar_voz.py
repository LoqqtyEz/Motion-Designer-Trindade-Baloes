# Corta as pausas, encaixa as falas no tempo e gera vo.json (inicio/fim de cada palavra).
# Uso: python3 audio/montar_voz.py audio/falas <modelo_whisper>   (uma fala por arquivo: 01.mp3, 02.mp3 ...)
# Com varias tomadas (01_1.wav, 01_2.wav), escolha com 01=1 02=2 ...
import sys,os,json,re,subprocess,unicodedata,difflib,numpy as np,soundfile as sf
from scipy.signal import resample_poly
AQ=os.path.dirname(os.path.abspath(__file__));RZ=os.path.dirname(AQ);pasta,modelo=sys.argv[1:3];tom=dict(a.split('=') for a in sys.argv[3:])
SR=48000;rot=json.load(open(f'{RZ}/roteiro.json'));cache=f'{pasta}/palavras.json';C=json.load(open(cache)) if os.path.exists(cache) else {}
n=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
GAP={'02':.10,'03':.22,'04':.24,'05':.16,'06':.24,'07':.14,'08':.26,'09':.30,'10':.32,'11':.36,'12':.28,'13':.42,'14':.48,'15':.34}
M=None;pecas=[];t=.12;vo={}
for k,txt in rot:
    v=tom.get(k,'1');arq=next(a for a in(f'{pasta}/{k}_{v}.wav',f'{pasta}/{k}.wav',f'{pasta}/{k}.mp3') if os.path.exists(a));x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',arq,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);h=480
    e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);lim=max(.006,e.max()*.045);on=np.where(e>lim)[0];a,b=max(0,on[0]*h-1200),min(len(x),on[-1]*h+4800);x=x[a:b];e=e[a//h:b//h]
    ch=f'{k}_{v}'
    if ch not in C:
        if M is None:
            from faster_whisper import WhisperModel
            M=WhisperModel(modelo,device='cpu',compute_type='int8',cpu_threads=2)
        sg,_=M.transcribe(resample_poly(x,1,3).astype('float32'),language='pt',word_timestamps=True,beam_size=5,initial_prompt='Niink, Me Perdoe Kendrick, Kendrick Lamar, Drake, Supernova.');C[ch]=[(w.word.strip(),w.start,w.end) for s in sg for w in s.words]
    W=C[ch];alvo=[w for w in txt.split()];
    # alinha o texto do roteiro com o que foi reconhecido (numeros por extenso viram algarismos)
    A=[n(w) for w in alvo];B=[n(w[0]) for w in W];T=[None]*len(A)
    for op,i0,i1,j0,j1 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        if op=='equal':
            for q in range(i1-i0):T[i0+q]=list(W[j0+q][1:])
        elif i1>i0:
            s0=W[j0][1] if j0<j1 else (W[j0-1][2] if j0 else 0);s1=W[j1-1][2] if j0<j1 else (W[j1][1] if j1<len(W) else len(x)/SR);p=[max(2,len(z)) for z in A[i0:i1]];c=np.cumsum([0]+p)/sum(p)
            for q in range(i1-i0):T[i0+q]=[s0+(s1-s0)*c[q],s0+(s1-s0)*c[q+1]]
    T[0][0]=min(T[0][0],.06)
    # encurta pausas internas longas
    q=e<lim;corte=[];s=None
    for i,z in enumerate(np.append(q,False)):
        if z and s is None:s=i
        if not z and s is not None:
            if (i-s)*h/SR>.30:corte.append((s*h+int(.11*SR),i*h-int(.11*SR)))
            s=None
    y=[];p=0
    for a0,b0 in corte:y.append(x[p:a0]);p=b0
    y.append(x[p:]);nt=lambda u:u-sum(min(max(u-a0/SR,0),(b0-a0)/SR) for a0,b0 in corte);T=[[nt(u),nt(z)] for u,z in T]
    x=np.concatenate(y);f=np.minimum(1,np.arange(len(x))/240);x=x*f*f[::-1];x=x/np.sqrt((x[abs(x)>.02]**2).mean())*.12
    t+=GAP.get(k,0)
    if k!='01':g=60/140/2;t=np.ceil((t+T[0][0]-.16)/g-.15)*g+.16-T[0][0]   # o corte da cena cai na grade da batida
    vo[k]={'w':[[w,round(t+u,3),round(t+z,3)] for w,(u,z) in zip(alvo,T)]};pecas.append((t,x));t+=len(x)/SR;print(k,v,round(vo[k]['w'][0][1],2),'-',round(t,2),' '.join(w[0] for w in W))
w=vo['04']['w'];vo['04'].update(ano=round(w[7][1]+.12,3),k=w[8][1],d=w[10][1]);vo['10'].update(rel=6,aut=7);vo['dur']=round(np.ceil((t+2.75)*30)/30,3)
o=np.zeros(int((vo['dur']+.1)*SR))
for a,x in pecas:o[int(a*SR):int(a*SR)+len(x)]+=x
sf.write(f'{AQ}/voz.flac',o,SR);json.dump(vo,open(f'{RZ}/vo.json','w'),ensure_ascii=False);json.dump(C,open(cache,'w'),ensure_ascii=False);print('duracao',vo['dur'])

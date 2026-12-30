# Encaixa uma locucao pronta (um arquivo so, lendo o roteiro.json) no video: gera voz.flac e vo.json.
# Uso: python3 audio/encaixar_voz.py locucao.mp3 <modelo_faster_whisper ou palavras.json>
# A fala nao e alterada; so as pausas entre as frases mudam (no maximo 0,11 s) para o corte cair na batida.
import sys,os,json,re,subprocess,unicodedata,difflib,numpy as np,soundfile as sf
AQ=os.path.dirname(os.path.abspath(__file__));RZ=os.path.dirname(AQ);SR=48000;arq,modelo=sys.argv[1:3]
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',arq,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
if modelo.endswith('.json'):W=json.load(open(modelo))
else:
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    sg,_=WhisperModel(modelo,device='cpu',compute_type='int8').transcribe(resample_poly(x,1,3).astype('float32'),language='pt',word_timestamps=True,beam_size=5,condition_on_previous_text=False,initial_prompt='Niink, Me Perdoe Kendrick, Kendrick Lamar, Drake, Supernova.');W=[[w.word.strip(),w.start,w.end] for s in sg for w in s.words]
n=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).replace('nink','niink').replace('niiink','niink')
rot=json.load(open(f'{RZ}/roteiro.json'));alvo=[(k,p) for k,t in rot for p in t.split()];A=[n(p) for _,p in alvo];Bt=[n(w[0]) for w in W];T=[None]*len(A);falhas=[]
for op,i0,i1,j0,j1 in difflib.SequenceMatcher(None,A,Bt,autojunk=False).get_opcodes():
    if op=='equal':
        for q in range(i1-i0):T[i0+q]=[float(v) for v in W[j0+q][1:3]]
    elif i1>i0:
        s0=W[j0][1] if j0<j1 else W[j0-1][2];s1=W[j1-1][2] if j0<j1 else W[j1][1];c=np.cumsum([0]+[max(2,len(z)) for z in A[i0:i1]]);c=c/c[-1];falhas.append((' '.join(A[i0:i1]),' '.join(Bt[j0:j1])))
        for q in range(i1-i0):T[i0+q]=[s0+(s1-s0)*c[q],s0+(s1-s0)*c[q+1]]
# silencios reais (10 ms de precisao) corrigem o inicio/fim que o reconhecimento estima
h=480;e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]);q=e<max(.003,np.percentile(e,95)*.035);S=[];z=None
for i,v in enumerate(np.append(q,False)):
    if v and z is None:z=i
    if not v and z is not None:
        if i-z>=12:S.append((z*h/SR,i*h/SR))
        z=None
for a,b in S:
    m=(a+b)/2;cu=lambda i:abs((T[i-1][1]+T[i][0])/2-m)-(.25 if alvo[i-1][1][-1] in '.,:?!' else 0)*(b-a>.25);i=min(range(1,len(T)),key=cu)
    if cu(i)<.40:T[i-1][1]=a;T[i][0]=b;print(f'pausa {a:.2f}-{b:.2f}  {alvo[i-1][1]} | {alvo[i][1]}')
for i in range(1,len(T)):  # palavras curtas coladas na pausa: reparte pelo tamanho
    if T[i][0]-T[i-1][0]<.07:u,v=len(A[i-1]),len(A[i]);T[i][0]=T[i-1][0]+max(.07,(T[i][1]-T[i-1][0])*u/(u+v));T[i-1][1]=min(T[i-1][1],T[i][0]) if T[i-1][1]>T[i-1][0]+.03 else T[i][0]
on=np.where(~q)[0];T[0][0]=on[0]*h/SR;T[-1][1]=(on[-1]+1)*h/SR
for t in T:t[1]=max(t[1],t[0]+.03)
ini={};fim={}
for i,(k,_) in enumerate(alvo):ini.setdefault(k,i);fim[k]=i
ks=[k for k,_ in rot];lim=[0]+[(T[fim[a]][1]+T[ini[b]][0])/2 for a,b in zip(ks,ks[1:])]+[len(x)/SR]
g=60/140/2;LEAD=.10;vo={};pecas=[]
for j,k in enumerate(ks):
    w0=T[ini[k]][0]+LEAD;novo=w0 if j==0 else round((w0-.16)/g)*g+.16;d=novo-T[ini[k]][0]
    vo[k]={'w':[[alvo[i][1],round(T[i][0]+d,3),round(T[i][1]+d,3)] for i in range(ini[k],fim[k]+1)]};pecas.append((lim[j]+d,x[int(lim[j]*SR):int(lim[j+1]*SR)]));print(k,f'{vo[k]["w"][0][1]:.2f}-{vo[k]["w"][-1][1]:.2f}',f'ajuste {(novo-w0)*1000:+.0f} ms',' '.join(p for p,*_ in vo[k]['w']))
w=vo['04']['w'];vo['04'].update(ano=round(w[7][1]+.12,3),k=w[8][1],d=w[10][1]);vo['10'].update(rel=6,aut=7);vo['dur']=round(np.ceil((vo['15']['w'][-1][2]+2.85)*30)/30,3)
o=np.zeros(int((vo['dur']+.1)*SR))
for a,p in pecas:
    f=np.minimum(1,np.arange(len(p))/96);p=p*np.minimum(f,f[::-1]);i=int(round(a*SR));p=p[max(0,-i):];i=max(0,i);o[i:i+len(p)]+=p[:len(o)-i]
o=o/np.sqrt((o[abs(o)>.02]**2).mean())*.12;sf.write(f'{AQ}/voz.flac',o,SR);json.dump(vo,open(f'{RZ}/vo.json','w'),ensure_ascii=False);print('casados por aproximacao:',falhas);print('duracao',vo['dur'],'pico',round(abs(o).max(),2))

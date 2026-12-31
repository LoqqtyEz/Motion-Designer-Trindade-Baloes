# Locução: usa as suas gravações (vozes/<roteiro>/01.mp3, 02.mp3...) ou cria uma voz sintética
# em português (Kokoro-82M, licença Apache 2.0) e descobre o segundo em que cada palavra é dita.
# Uso: python3 audio/voz.py roteiros/trindade.json saida/trindade/voz
import sys,os,json,re,glob,subprocess,unicodedata,urllib.request,wave
import numpy as np
os.environ.setdefault('HF_HUB_DISABLE_XET','1')
rot=json.load(open(sys.argv[1],encoding='utf-8'));saida=sys.argv[2];os.makedirs(saida,exist_ok=True)
raiz=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));cache=os.environ.get('ESTILO3D_MODELOS',os.path.expanduser('~/.cache/estilo-3d'))
SR=48000;cfg=rot.get('voz') or {};nome=rot.get('nome') or os.path.splitext(os.path.basename(sys.argv[1]))[0]
def abre(f,sr): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def grava(f,x,sr=SR):
    with wave.open(f,'w') as w: w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def apara(x,sr):  # corta o silêncio das pontas
    j=int(.01*sr);e=np.sqrt(np.convolve(x**2,np.ones(j)/j,'same'));on=np.where(e>max(e.max()*.035,1e-4))[0]
    if not len(on): return x
    a,b=max(0,on[0]-int(.02*sr)),min(len(x),on[-1]+int(.09*sr));y=x[a:b].copy();n=int(.008*sr);y[:n]*=np.linspace(0,1,n);y[-n*4:]*=np.linspace(1,0,n*4);return y
# ---------- voz sintética ----------
_tts=None
def tts(txt,voz,vel):
    global _tts
    if _tts is None:
        import onnxruntime as ort,espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        from phonemizer.backend import EspeakBackend
        base='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/';os.makedirs(cache,exist_ok=True)
        def pega(u):
            f=os.path.join(cache,os.path.basename(u))
            if not os.path.exists(f): print('baixando',u,flush=True);subprocess.run(['curl','-fsSL','--retry','3','-o',f+'.parte',base+u],check=True);os.replace(f+'.parte',f)
            return f
        _tts=(pega,EspeakBackend('pt-br',preserve_punctuation=True,with_stress=True,tie='^',language_switch='remove-flags'),json.load(open(pega('tokenizer.json')))['model']['vocab'],ort.InferenceSession(pega('onnx/model.onnx'),providers=['CPUExecutionProvider']))
    pega,fon,vocab,rede=_tts;p=fon.phonemize([txt],strip=True)[0]
    for a,b in [('a^ɪ','I'),('a^ʊ','W'),('d^z','ʣ'),('d^ʒ','ʤ'),('e^ɪ','A'),('o^ʊ','O'),('ə^ʊ','Q'),('s^s','S'),('t^s','ʦ'),('t^ʃ','ʧ'),('ɔ^ɪ','Y'),('^',''),('-','')]: p=p.replace(a,b)
    p=re.sub(r'ɾə(?=[^aeiouɐæɛɔ])','ɾ',p);ids=[vocab[c] for c in p if c in vocab]
    est=np.fromfile(pega(f'voices/{voz}.bin'),dtype=np.float32).reshape(-1,1,256)[len(ids)]
    x=rede.run(None,{'input_ids':[[0,*ids,0]],'style':est,'speed':np.array([vel],np.float32)})[0].squeeze()
    from scipy.signal import resample_poly;return resample_poly(x,2,1).astype(np.float32)  # 24k → 48k
# ---------- tempo de cada palavra ----------
limpa=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
_w=None
def tempos(x,palavras):
    global _w
    dur=len(x)/SR;pesos=np.array([len(limpa(p))+1.5 for p in palavras],float);chute=np.concatenate([[0],np.cumsum(pesos)[:-1]])/pesos.sum()*dur*.96
    if len(palavras)==1: return [0.]
    try:
        if _w is None:
            from faster_whisper import WhisperModel;_w=WhisperModel('small',device='cpu',compute_type='int8')
        a=x[::3].astype(np.float32);seg,_=_w.transcribe(np.concatenate([np.zeros(3200,np.float32),a,np.zeros(6400,np.float32)]),language='pt',word_timestamps=True,initial_prompt=' '.join(palavras))
        o=[(limpa(w.word),w.start-.2) for s in seg for w in s.words]
    except Exception as e: print('sem alinhamento automático, usando estimativa:',str(e)[:120]);return list(chute)
    r=[None]*len(palavras);k=0
    for i,p in enumerate(palavras):
        for j in range(k,min(len(o),k+3)):
            if o[j][0]==limpa(p): r[i]=max(0,o[j][1]);k=j+1;break
    if r[0] is None: r[0]=0.
    ok=[i for i,v in enumerate(r) if v is not None];r=list(np.interp(range(len(r)),ok,[r[i] for i in ok])) if len(ok)>1 else list(chute)
    if ok[-1]<len(r)-1:
        i0=ok[-1]
        for i in range(i0+1,len(r)): r[i]=r[i0]+(dur-r[i0])*(i-i0)/(len(r)-i0)
    return [float(v) for v in np.maximum.accumulate(r)]
res={}
for i,c in enumerate(rot['cenas']):
    if not c.get('fala'): continue
    g=[f for f in glob.glob(os.path.join(raiz,'vozes',nome,f'{i+1:02d}.*')) if f.rsplit('.',1)[-1].lower() in('mp3','wav','m4a','ogg','aac')]
    x=abre(g[0],SR) if g else tts(c.get('pronuncia') or c['fala'],cfg.get('narrador','pf_dora'),float(c.get('velocidade') or cfg.get('velocidade',1.1)))
    x=apara(np.asarray(x,np.float32),SR);p=np.percentile(abs(x),99.5)+1e-6;x=x*.6/p;f=os.path.abspath(os.path.join(saida,f'{i+1:02d}.wav'));grava(f,x)
    ps=c['fala'].split();ps=[p for p in ps if limpa(p)];ts=tempos(x,ps);res[i]={'dur':len(x)/SR,'arquivo':f,'palavras':list(zip(ps,[round(t,3) for t in ts])),'gravada':bool(g)}
    print(f"{i+1:02d} {'gravação' if g else 'sintética'} {len(x)/SR:.2f}s",' '.join(f'{p}[{t:.2f}]' for p,t in res[i]['palavras']))
json.dump(res,open(os.path.join(saida,'voz.json'),'w'),ensure_ascii=False)

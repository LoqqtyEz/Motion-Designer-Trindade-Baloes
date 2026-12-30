#!/usr/bin/env python3
"""Cria o rascunho do roteiro a partir de um clipe com voz ou musica.
  python3 estilo-neon/legendar.py clipe.mp4 INICIO DURACAO roteiro.json
Transcreve, marca o tempo de cada palavra e usa o proprio clipe como fundo.
Depois e so revisar palavras, cores e icones no JSON e rodar o neon.py."""
import sys,os,json,subprocess,numpy as np
from faster_whisper import WhisperModel
clipe,ini,dur,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ini),'-t',str(dur),'-i',clipe,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout,'i2').astype('f4')/32768
seg,_=WhisperModel(os.environ.get('WHISPER','small'),device='cpu',compute_type='int8').transcribe(a,language='pt',word_timestamps=True,condition_on_previous_text=False)
CORES=['verde','roxo','rosa','ciano','ambar','vermelho'];P=[];k=0
for s in seg:
    for w in s.words:
        t=w.word.strip().strip('.,;:').upper();destaque=len(t)>=5
        if not t: continue
        P.append(dict(t=round(max(0,float(w.start)),2),w=t,cor=CORES[k%len(CORES)] if destaque else 'branco'));k+=destaque
c=os.path.relpath(clipe,os.path.dirname(os.path.abspath(out)))
json.dump(dict(dur=dur,audio=c,audio_inicio=ini,marca='TRINDADE\nBALÕES',marca_tam=36,abre=.18,planos=[dict(t=0,video=c,inicio=ini,zoom=[1.0,1.06],tremor=.4)],palavras=P),open(out,'w'),ensure_ascii=False,indent=1)
print(len(P),'palavras em',out)

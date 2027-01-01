# Gera a locucao (Qwen3-TTS VoiceDesign, licenca Apache-2.0). Uso: python gerar_voz.py pasta_modelo saida semente...
import sys,torch,soundfile as sf,time,json,os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
V={'f':"Voz feminina brasileira, cerca de trinta e cinco anos, sotaque paulista, calorosa e sorridente, como a dona de um restaurante de comida caseira falando com clientes queridos. Ritmo de comercial de TV, animada, natural, proxima, com energia e sorriso na voz. Portugues do Brasil.",
   'm':"Voz masculina brasileira, cerca de quarenta anos, sotaque paulista, calorosa, encorpada e sorridente, locutor de comercial de restaurante. Ritmo animado, natural, proximo, com energia de Ano Novo. Portugues do Brasil."}
T=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'roteiro.json')))['falas']
m=Qwen3TTSModel.from_pretrained(sys.argv[1],device_map='cpu',dtype=torch.float32)
for a in sys.argv[3:]:
    v,s=a[0],int(a[1:]); t=time.time(); torch.manual_seed(s)
    w,sr=m.generate_voice_design(text=' '.join(T),language='Portuguese',instruct=V[v],max_new_tokens=700,temperature=.8,top_p=.95)
    sf.write(f'{sys.argv[2]}/{a}.wav',w[0],sr); print(a,len(w[0])/sr,'s em',round(time.time()-t),flush=True)

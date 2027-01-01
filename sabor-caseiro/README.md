# Restaurante Sabor Caseiro: Feliz Ano Novo 2027

Reels vertical (1080 x 1920, 30 fps, 30,5 s). Ideia: **"Ano bom a gente faz do zero"**. Um ovo carimbado 2026 quebra, e o ovo frito vira o **0 de 2027**. A gema é o objeto que costura o vídeo inteiro, de corte em corte, até chegar na logo.

## Como gerar

```bash
# 1. peças 3D (Blender como módulo Python: pip install bpy numpy pillow)
cd blender
python textura_ovo.py                                   # carimbos e rachaduras
python gancho.py ../quadros_3d/gancho 67 28 0,95,1      # gancho: 0-94 e 126-141 (o miolo é um quadro parado)
python gancho.py ../quadros_3d/gancho 67 28 126,142,1
python ovos.py   ../quadros_3d/ovos 67 24 0,70,1
python pecas.py  ../quadros_3d/pecas 1100 48 gema,laranja,arroz,lentilha,grao,prato,garfo,faca,pf_arroz,pf_feijao,pf_salada,pf_clara
# Não precisa renderizar de novo: as peças prontas estão em assets/pecas, e os quadros saem com
cd .. && bash extrair_3d.sh

# 2. som
cd audio && python encaixar_voz.py && python trilha.py   # -> mix.wav

# 3. vídeo
cd .. && OUT=previa node render.js quadro 0.5,8,16,24,30    # conferir quadros soltos
node render.js video quadros 8 && bash montar.sh            # -> saida/sabor_caseiro_feliz_2027.mp4
```

## Onde está cada efeito

| Efeito | Onde (segundos) |
| --- | --- |
| Gancho | 0,0 a 2,0: o ovo "2026" bate na frigideira e racha entre o 20 e o 26 |
| Easing | tudo; as curvas ficam em `src/base.js` |
| Motion blur | tudo: 8 subquadros por quadro, obturador de 180° (`render.js`, `montar.sh`) |
| Overlap | letras em cascata, pratos que assentam depois da batida, placa que balança depois que a câmera para |
| Squash and stretch | ovo, gema, tigelas, balões e cartões de vidro |
| Arcs | gotas de laranja, lentilhas, gema pulando sobre os ovos, gema caindo no cartão do endereço |
| Split text | todas as frases, letra a letra, no tempo da voz |
| Match cut | gema, laranja, tigela de arroz, tigela de lentilha; gema e balão da foto; prato e logo |
| Wipe | 6,4 e 7,3: as cores entram em curva; 9,8: as lentilhas caem e revelam os ovos |
| Track matte | 6,7: o arroz preenche a palavra "paz"; 5,8: "saúde" muda de preenchimento dentro da laranja |
| Von Restorff | 9,9 a 12,5: um único 2027 laranja num mar de ovos 2026 |
| Pull back | 2,0 (frigideira vira 2027), 14,7 (balão abre para a foto), 19,7 (prato) e 21,7 (prato vira a logo) |
| Parallax | 15 a 19,5: fachada, equipe e balões em camadas separadas da foto real |
| Liquid Glass (`expo-glass-effect`) | 21,1, 23,4 e 28,7: cartões que refratam o que passa atrás (`src/vidro.js`) |
| SFX | `audio/trilha.py` |

O `expo-glass-effect` é um componente nativo do iOS 26 e não roda dentro de um vídeo. Aqui o mesmo visual foi refeito com refração real.

## Créditos e licenças

- Foto da equipe (`fontes/flyer_equipe.jpg`) e logo (`fontes/logo.jpg`): enviadas pelo cliente. Os rostos não foram alterados; só houve recorte e preenchimento do fundo.
- Voz gerada por IA com Qwen3-TTS (Apache 2.0), voz desenhada por texto, sem imitar ninguém. Roteiro em `audio/roteiro.json`.
- Trilha original composta em `audio/trilha.py` (samba/partido-alto, 120 BPM), tocada com o banco de sons FluidR3 GM, de Frank Wen (licença MIT; `apt-get install fluidsynth fluid-soundfont-gm`). Os efeitos sonoros são sintetizados no próprio script.
- Fontes: Rethink Sans e Playfair Display (SIL Open Font License).

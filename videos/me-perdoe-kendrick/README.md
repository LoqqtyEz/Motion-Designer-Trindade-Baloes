# Me Perdoe Kendrick: vídeo de análise

Vídeo vertical (1080x1920, 30 fps, ~54 s) analisando a música "Me Perdoe Kendrick", do Niink. O pedido de perdão vira uma mensagem: um aviãozinho 3D que sai do play, atravessa as cenas e chega "Entregue" no final.

## Como gerar

Precisa de Node, Playwright com Chromium, ffmpeg e Python 3 (`numpy`, `scipy`, `soundfile`).

```bash
npm install
python3 audio/encaixar_voz.py locucao.mp3 <modelo_whisper>   # sua gravacao lendo o roteiro.json
node render.js eventos       # exporta o tempo de cada efeito sonoro
python3 audio/trilha.py      # cria a trilha, os SFX e a mixagem
npm run render               # renderiza os quadros e grava em saida/
```

O `encaixar_voz.py` acha cada palavra na gravação e prende a animação a ela. A fala não é cortada nem acelerada: só as pausas entre as frases mudam, no máximo 0,11 s, para o corte cair na batida. Sem gravação, `python3 audio/montar_voz.py audio/falas <modelo_whisper>` monta a voz sintética da primeira versão. Os dois precisam de `faster-whisper`.

`npm run preview` salva só alguns quadros em `previa/`.

## Onde fica cada coisa

- `roteiro.json`: o texto da locução. `vo.json`: início e fim de cada palavra falada.
- `src/cenas.js`: as cenas e o tempo de cada elemento, sempre presos às palavras da locução.
- `src/easing.js`: curvas (cubic-bezier), mola, squash & stretch e caminhos.
- `src/base.js`: texto animado letra por letra e transições sobrepostas.
- `src/objetos3d.js`: aviãozinho, moeda e bairro (three.js). `src/seda.js`: fundo de seda (shader).
- `render.js`: motion blur por acúmulo de 3 a 8 subquadros. `OBT` é a abertura do obturador.
- `audio/trilha.py`: trilha original (140 bpm) e efeitos. `audio/encaixar_voz.py`: encaixa uma locução nova.

## Créditos e cuidados

- A música original não está no vídeo: a trilha foi criada para ele.
- A locução da versão atual foi enviada por quem encomendou o vídeo e não está no repositório. As falas em `audio/falas` são de uma voz sintética (Qwen3-TTS), usada na primeira versão.
- Fotos: perfil @niink no Instagram. Os direitos são do artista e dos fotógrafos, por isso elas não estão no repositório. Para renderizar, gere as camadas com `ferramentas/preparar_fotos.py`.
- Ícones: Lucide (ISC). Fonte: Instrument Sans (OFL).
- Os temas da letra citados na cena "Por baixo" vêm da análise publicada no Letras.mus.br.

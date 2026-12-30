# ByMac Alphaville: vídeo de motion design

Reels vertical de 24,5 s (1080x1920, 30 fps) para o perfil @bymacalphaville.

## Como gerar

Precisa de Node, Playwright com Chromium, ffmpeg e Python 3 (`numpy`, `scipy`, `pillow`).

```bash
npm install
python3 ferramentas/montar_perfil.py print1.jpg print2.png  # os dois prints do perfil (fora do repositório)
python3 audio/encaixar_voz.py   # corta a locução e põe cada frase no tempo
python3 audio/trilha.py         # cria trilha e efeitos e mixa com a voz
npm run render                  # renderiza os quadros e grava em saida/
```

`node render.js still 1.2,8.1,22` salva só quadros soltos em `previa/`.

## Onde fica cada coisa

- `audio/cues.json`: segundo em que cada palavra é falada. Imagem e efeitos seguem esses tempos. `segura` estica trechos parados da animação para esperar a voz: `[quadro inicial, quadro final, quadros a mais]`.
- `src/main.js`: cenas, textos e animação.
- `src/ease.js`: easing, molas e squash & stretch.
- `src/devices.js`: iPhone, MacBook, iPad, Watch, AirPods e HomePod em 3D.
- `src/logo.js`: logo redesenhada em vetor a partir da foto de perfil.
- `src/bg.js`: fundo de ondas, claro e escuro.
- `render.js`: motion blur real, com 4 a 32 subquadros por quadro conforme o movimento.
- `ferramentas/montar_perfil.py`: une os dois prints do perfil numa página e tira a linha "Seguido(a) por".

A locução atual foi enviada pelo cliente e fica fora do repositório: salve como `audio/locucao_nova.mp3` antes de gerar. `audio/locucao.flac` é a primeira versão, sintética (Qwen3-TTS, Apache 2.0, guiada por uma voz pt-BR do Kokoro, também Apache 2.0). Trilha e efeitos são gerados por código, sem samples de terceiros.

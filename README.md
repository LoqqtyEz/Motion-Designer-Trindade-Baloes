# Motion-Designer-Trindade-Baloes

Vídeo vertical de 30 s (1080x1920) de Réveillon para o perfil @trindade_baloes: colagem editorial em preto e branco com vermelho como única cor de destaque.

> **Novo:** a pasta [`estilo-3d/`](estilo-3d/README.md) tem um motor que gera outros vídeos a partir de um roteiro em JSON, com balões 3D e texto cinético.

## Como gerar o vídeo

Precisa de Node, Playwright com Chromium, ffmpeg e Python 3 (`numpy`, `scipy`).

```bash
npm install
python3 audio/encaixar_voz.py   # coloca a locução no tempo das cenas
python3 audio/trilha.py         # cria a trilha, os efeitos e a mixagem
npm run render                  # renderiza e grava em saida/
```

`npm run preview` salva só alguns quadros em `previa/`.

## Onde fica cada coisa

- `src/main.js`: as 13 cenas, os textos e a animação. O @ é a constante `HANDLE`.
- `vo.json`: o segundo em que cada palavra é falada (gerado por `encaixar_voz.py`).
- `audio/`: locução e trilha.
- `assets/`: imagens recortadas usadas nas cenas.
- `fontes/ia/`: imagens originais criadas por IA (a cliente, a mão, o telefone, o relógio e o balão).
- `ferramentas/`: scripts de geração e recorte das imagens. Só são necessários para trocar imagens.

A cliente é uma personagem criada por IA (RealVisXL V5.0 Lightning). As decorações são trabalhos reais do Trindade; no arco 2027, a parte de baixo das colunas foi completada, pois ficava atrás dos números.

Ao rodar `ferramentas/recortar_arco.py` de novo, as colunas voltam ao recorte sem esse complemento, e é preciso ter o print do perfil em `fontes/print_perfil.jpg` (não incluído).

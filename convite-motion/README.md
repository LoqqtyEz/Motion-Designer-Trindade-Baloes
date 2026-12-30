# Vídeo de convite: Motion Design

Reels vertical de 26 s (1080x1920, 60 fps) chamando clientes para fechar serviço de motion design. Azul como cor principal e dourado nos destaques.

## Gerar o vídeo

Precisa de Node, Playwright com Chromium, ffmpeg e Python 3 (`numpy`, `scipy`, `opencv-python-headless`). Na raiz do repositório:

```bash
npm install
cd convite-motion
python3 audio/encaixar_voz.py    # locução no tempo dos cortes (gera tempos.json)
node render.js eventos           # lista de efeitos sonoros, tirada da própria animação
python3 audio/trilha.py          # trilha, SFX e mixagem
node render.js full              # quadros com subamostras para o motion blur
python3 montar.py                # grava saida/convite_motion_design.mp4
```

Para ver só alguns instantes: `OUT=previa node render.js still 0.5,6.3,18.8`.

## Onde mexer

- `src/main.js`: as 13 cenas e todos os textos.
- `src/easing.js`: curvas de easing, mola (overshoot), squash & stretch e quiques.
- `src/seda.js`: cores do fundo. As demais cores estão em `src/estilo.css` e nos degradês `GR` de `src/main.js`.
- `audio/encaixar_voz.py`: segundo de cada corte e de cada frase.
- `ferramentas/`: objetos 3D (Blender) e folhas de sprite. Só para trocar os objetos.

## Origem do material

- Locução: voz sintética (Qwen3-TTS, Apache 2.0) com timbre de referência `cadu` do Piper (CC0). Não é a voz de uma pessoa contratada.
- Trilha e efeitos: sintetizados em `audio/trilha.py`, sem amostras de terceiros.
- Fonte: Host Grotesk (OFL).
- As mensagens de clientes que aparecem no celular são ilustrativas.

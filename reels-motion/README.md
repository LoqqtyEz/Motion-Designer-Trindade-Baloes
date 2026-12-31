# Reels · Motion Design

Vídeo vertical de 31,5 s (1080x1920, 30 qps) que divulga serviços de motion design. Tudo é feito em código: cenas em Three.js, quadro a quadro, com motion blur real (vários subquadros por quadro), trilha e efeitos sonoros sintetizados.

## Como gerar

Precisa de Node, Playwright com Chromium, ffmpeg e Python 3 (`numpy`, `scipy`, `opencv-python` só para a logo).

```bash
npm install
bash montar.sh        # som, quadros e os dois MP4 em saida/
```

`npm run preview` salva alguns quadros em `previa/`. Para refazer um trecho, apague os quadros dele e rode `montar.sh` de novo.

- `saida/reels_motion_design.mp4`: com locução, em qualidade máxima. Para um arquivo mais leve: `CRF=19 TETO=12M bash montar.sh`.
- `saida/reels_motion_design_sem_voz.mp4`: só trilha e efeitos, para gravar a própria voz.

## Onde mexer

- `src/time.js`: o segundo de cada palavra, corte e efeito. O som lê este mesmo arquivo, então imagem e áudio andam juntos.
- `src/scenes1.js`: gancho (feed parado), "em movimento", multidão de bolas.
- `src/scenes2.js`: editor de curvas, olho e cronômetro, logos/anúncios/vídeos, chave, contato e final com a assinatura.
- `src/ui.js`: telas do celular, botões e etiquetas.
- `src/assets3d.js`: bola, celular, olho, lata e a logo em 3D.
- `src/engine.js`: renderizador, texto dividido em letras, fundo, wipe e acabamento. A função `marca` leva os azuis da cena para o roxo da logo (#7A00FF).
- `ferramentas/preparar_logo.py`: separa `assets/logo.png` em peças (contornos, letras, linha, fundo). Rode de novo se trocar a logo.
- `audio/som.py`: trilha em 120 BPM, efeitos e mixagem.

## Efeitos por momento

| Tempo | Cena | Efeitos |
|---|---|---|
| 0,0–2,0 | Feed parado; a bola acorda e salta para a lente | pull back, squash and stretch, arco, motion blur |
| 2,0–4,5 | "Em movimento, ninguém esquece." | split text, overlap, bola vira o pingo do "i" |
| 4,5–8,5 | Uma bola roxa entre centenas cinza | match cut, pull back, parallax, von Restorff, wipe em camadas |
| 8,5–10,5 | Editor de curvas | easing, track matte no texto "animação" |
| 10,5–13,5 | Olho e cronômetro | match cut, squash and stretch, overlap |
| 13,5–17,5 | Logos, anúncios, vídeos | logo montada em 3D, track matte (contorno só sobre o objeto), arcos |
| 17,5–20,0 | Chave liga/desliga | antecipação, stretch, wipe circular |
| 20,0–24,5 | Direct e WhatsApp da bio | parallax, von Restorff (único verde do vídeo) |
| 24,5–31,5 | Preço, botão e assinatura | split text, arcos, trim path no anel, logo final |

## Origem do material

- Logo: arquivo enviado pelo cliente (`assets/logo.png`).
- Locução: gravação enviada pelo cliente (`audio/voz/locucao.mp3`). Para trocar, substitua o arquivo e ajuste `FALAS` e `T` em `src/time.js`.
- Trilha e efeitos: sintetizados em `audio/som.py`, sem amostras de terceiros.
- Fontes: Geist e Instrument Serif (licença OFL).
- "onda", "leve 3 pague 2" e as mensagens do chat são exemplos fictícios.

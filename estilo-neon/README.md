# Estilo neon

Legenda neon palavra por palavra, no tempo da voz, sobre vídeo ou foto escura: brilho que tinge a cena, troca com borrão horizontal, inclinação lenta, ícone atrás da palavra e marca d'água.

```bash
pip install numpy scipy opencv-python-headless pillow faster-whisper onnxruntime
python3 estilo-neon/batida.py                                   # trilha do exemplo
python3 estilo-neon/neon.py estilo-neon/exemplo_trindade.json saida/amostra_neon_trindade.mp4
```

Para usar um clipe com voz ou música:

```bash
python3 estilo-neon/legendar.py clipe.mp4 INICIO DURACAO roteiro.json   # transcreve e marca os tempos
python3 estilo-neon/neon.py roteiro.json saida/video.mp4
```

## Roteiro (JSON)

- `planos`: `foto` (nome em `profundidade/`) ou `video` (com `inicio`, `corte` e `x` para escolher o enquadramento), a partir do segundo `t`. `zoom`, `tremor` e `prof` controlam a câmera.
- `palavras`: `t`, `w` (texto), `cor` (`branco`, `vermelho`, `verde`, `roxo`, `rosa`, `ciano`, `ambar`, `laranja`, `lilas` ou `#RRGGBB`) e, se quiser, `icone` (nome em `icones/`), `fonte` (`pincel`) e `tam`.

`planos.py` recria os fundos e os mapas de profundidade. Precisa do modelo Depth Anything V2 Small em ONNX (`DEPTH_ONNX=caminho/model.onnx`).

Fontes Dela Gothic One (OFL) e Permanent Marker (Apache 2.0). Ícones Fluent Emoji (MIT).

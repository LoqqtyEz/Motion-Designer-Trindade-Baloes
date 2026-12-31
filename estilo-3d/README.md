# Motor 3D de vídeos: balões + texto cinético

Você escreve um roteiro em JSON e o código entrega o vídeo vertical pronto (1080x1920, 30 fps, com voz, música e efeitos).

O estilo: objetos 3D girando com borrão de movimento, palavra gigante atrás do objeto com contorno na frente, texto entrando palavra por palavra no ritmo da fala, destaque em serifa itálica, cenas escuras e claras se alternando, pílulas de vidro, celular com o feed e cortes na batida.

## Instalar (uma vez)

Precisa de Node 18+, Python 3.10+ e ffmpeg.

```bash
cd estilo-3d
npm install
npm install --no-save playwright && npx playwright install chromium
pip install -r requirements.txt
```

## Gerar

```bash
node gerar.js roteiros/trindade.json                  # vídeo final
node gerar.js roteiros/trindade.json --rascunho       # metade do tamanho, bem mais rápido
node gerar.js roteiros/trindade.json --previa         # só duas imagens de cada cena
node gerar.js roteiros/trindade.json --previa 1.5,8   # imagens nesses segundos
```

O resultado sai em `saida/<nome do roteiro>/`. Outras opções: `--sem-voz` (só música e texto) e `--processos 4` (quantos navegadores trabalham juntos). Em computador com placa de vídeo, `GPU=metal` (Mac), `GPU=d3d11` (Windows) ou `GPU=gl` (Linux) antes do comando pode acelerar bastante.

## Fazer um vídeo novo

Copie `roteiros/exemplo-curto.json`, troque o `nome` e edite. No texto, `*palavra*` vira destaque em itálico e `|` quebra a linha.

```json
{ "tipo": "produto", "claro": true, "objeto": "arco", "palavra": "Arcos",
  "pilula": "Do jeito da sua festa", "fala": "Arcos..." }
```

| `tipo` | O que acontece | Campos próprios |
|---|---|---|
| `gancho` | Balão enche a cada palavra, a seta espeta e ele estoura | `texto` (2 linhas) |
| `impacto` | Frase enorme, a peça sobe girando e faz o texto pular | `texto` (2 linhas), `objeto`: `estrela` ou `coracao` |
| `marca` | Medalhão com o logo e lâmpadas correndo | `texto` (2 linhas), `etiquetas` |
| `produto` | Palavra gigante atrás do objeto 3D | `objeto`, `palavra`, `pilula`, `valor`, `escala`, `y` |
| `orbita` | Peças girando em volta de um buquê | `texto` (2 linhas), `texto2`, `valor` |
| `perfil` | Celular com o seu feed e 3 fotos | `texto`, `texto2` (2 linhas cada), `pilula` |
| `conversa` | Mensagem digitada e clique em enviar | `texto` (2 linhas), `mensagem` |
| `final` | Logo, chamada e contatos | `texto`, `contatos` (`icone`: `arroba`, `envia`, `balao`, `certo`) |

Objetos de `produto`: `arco`, `coluna`, `numeros` (o número vai em `valor`), `buque`, `coracao`, `estrela`.

Em qualquer cena: `claro: true` usa o fundo claro, `fala` é o que a voz diz, `duracao` fixa o tempo em segundos. Sem `duracao`, a cena dura o que a fala pede. `gancho` e `conversa` funcionam melhor com `claro: true`, seguidas de uma cena escura.

**Cores:** `tema` pode ser `festa`, `noite-azul` ou `rosa-ouro`. Para criar outro, copie um bloco em `temas.json` (use pelo menos 3 cores em `baloes`).

## Usar a sua própria voz

A voz do exemplo é sintética. Para usar a sua, grave um arquivo por cena e salve em `vozes/<nome do roteiro>/` com o número da cena: `01.mp3`, `02.mp3`... O texto se sincroniza sozinho. Mantenha em `fala` o que foi dito na gravação.

## Onde fica cada coisa

- `motor/cenas.js`: os modelos de cena.
- `motor/baloes.js`: a geometria dos balões. `inflar()` transforma qualquer desenho ou letra em balão metalizado.
- `motor/materiais.js`: látex, metalizado e a luz de estúdio.
- `motor/texto.js`, `motor/ui.js`, `motor/efeitos.js`: letras, pílulas/celular/medalhão, confete/ondas/cortina.
- `motor/palco.js`: câmera, fundo de cetim, borrão de movimento e acabamento.
- `motor/tempos.mjs`: duração das cenas e o momento de cada palavra.
- `audio/voz.py` e `audio/trilha.py`: locução e música. A trilha é sintetizada pelo código, sem música de terceiros.

Voz: Kokoro-82M (Apache 2.0). Fontes: Gabarito e Fraunces (SIL OFL). 3D: three.js (MIT).

#!/bin/bash
# Gera o video inteiro: bash montar.sh [pasta_dos_quadros]
# Se a pasta ja tiver quadros prontos, so renderiza os que faltam.
set -e
cd "$(dirname "$0")"
Q=${1:-quadros}; P=${PROCESSOS:-4}; mkdir -p dist saida "$Q"
npx esbuild src/main.js --bundle --outfile=dist/bundle.js --log-level=error
python3 audio/som.py
DUR=$(node --input-type=module -e "import('./src/time.js').then(m=>console.log(m.DUR))" 2>/dev/null)
N=$(python3 -c "print(round($DUR*30))")
for k in $(seq 0 $((P-1))); do PARTE=$k/$P node render.js full "$Q" 0 $N 1 & done; wait
[ "$(ls "$Q" | wc -l)" -ge "$N" ] || { echo "faltam quadros em $Q"; exit 1; }
V="scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p"
C="-c:v libx264 -preset slow -crf ${CRF:-15} -maxrate ${TETO:-30M} -bufsize 60M -aq-mode 3 -profile:v high -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv"
ffmpeg -v error -y -framerate 30 -i "$Q/%04d.jpg" -i audio/mix.wav -vf "$V" $C -c:a aac -b:a 320k -ar 48000 -t $DUR -movflags +faststart saida/reels_motion_design.mp4
# mesma imagem, trilha sem locucao (para gravar a propria voz por cima)
ffmpeg -v error -y -i saida/reels_motion_design.mp4 -i audio/mix_sem_voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -t $DUR -movflags +faststart saida/reels_motion_design_sem_voz.mp4
ls -la saida

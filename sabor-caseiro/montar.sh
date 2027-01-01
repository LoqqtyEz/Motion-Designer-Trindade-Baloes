#!/usr/bin/env bash
# Junta os subquadros (240 fps -> 30 fps com desfoque de movimento de 180 graus) e o audio.
# Uso: bash montar.sh [pasta dos quadros]
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p saida; Q=${1:-quadros}; O=saida/sabor_caseiro_feliz_2027.mp4
ffmpeg -v error -y -framerate 240 -i "$Q/%05d.jpg" -i audio/mix.wav -vf "tmix=frames=8,select='eq(mod(n\,8)\,7)',setpts=N/30/TB,scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -r 30 -c:v libx264 -preset slow -crf 17 -maxrate 16M -bufsize 24M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -t 30.5 -movflags +faststart "$O"
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$O"

#!/usr/bin/env bash
# Junta os quadros (120 fps -> 30 fps com desfoque de movimento) e o audio.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p saida; O=saida/trindade_baloes_voz_nova.mp4
ffmpeg -v error -y -framerate 120 -i quadros/%04d.jpg -i audio/mix.wav -vf "tmix=frames=4,select='eq(mod(n\,4)\,3)',setpts=N/30/TB,scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -r 30 -c:v libx264 -preset medium -crf 18 -maxrate 12M -bufsize 18M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 256k -t 30 -movflags +faststart "$O"
ffmpeg -v error -y -i "$O" -i audio/mix_voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t 30 -movflags +faststart saida/trindade_baloes_voz_nova_sem_trilha.mp4

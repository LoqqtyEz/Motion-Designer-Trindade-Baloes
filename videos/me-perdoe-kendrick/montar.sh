#!/usr/bin/env bash
# Junta os quadros (ja com motion blur) e o audio. Gera a versao completa e a versao so com voz + efeitos.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p saida; N=${1:-me_perdoe_kendrick}; O=saida/$N.mp4
ln=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$ln" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.2:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000"
ffmpeg -v error -y -framerate 30 -i quadros/%04d.jpg -i audio/mix.wav -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 17 -maxrate 14M -bufsize 20M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -af "$AF" -c:a aac -b:a 256k -shortest -movflags +faststart "$O"
ffmpeg -v error -y -i "$O" -i audio/mix_voz_sfx.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-15:TP=-1.2:LRA=9,aresample=48000" -c:a aac -b:a 256k -shortest -movflags +faststart "saida/${N}_sem_musica.mp4"

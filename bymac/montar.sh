#!/usr/bin/env bash
# Junta os quadros com o audio (-14 LUFS, padrao das redes) e grava em saida/.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p saida
V="-c:v libx264 -preset slow -crf 16 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"
S=scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p
ganho(){ ffmpeg -hide_banner -i "$1" -af ebur128 -f null - 2>&1 | awk '/Integrated/{f=1} f&&/I:/{print -14-$2; exit}'; }
monta(){ g=$(ganho "$1"); ffmpeg -v error -y -framerate 30 -i quadros/%04d.jpg -i "$1" -vf "$S" -af "volume=${g}dB,alimiter=limit=0.84:attack=2:release=60:level=false" $V -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$2"; }
monta audio/mix.wav saida/bymac_alphaville.mp4
ffmpeg -v error -y -i saida/bymac_alphaville.mp4 -i audio/mix_sem_musica.wav -map 0:v -map 1:a -af "volume=$(ganho audio/mix_sem_musica.wav)dB,alimiter=limit=0.84:level=false" -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart saida/bymac_alphaville_sem_musica.mp4

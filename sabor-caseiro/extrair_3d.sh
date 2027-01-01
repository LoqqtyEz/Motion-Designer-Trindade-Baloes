#!/usr/bin/env bash
# Os quadros 3D prontos ficam guardados em video de altissima qualidade (bem menor que centenas de JPG). Este script os solta de volta.
set -euo pipefail
cd "$(dirname "$0")/assets/quadros3d"; mkdir -p gancho ovos
ffmpeg -v error -y -i gancho_a.mp4 -q:v 1 -qmin 1 -start_number 0 gancho/%04d.jpg
ffmpeg -v error -y -i gancho_b.mp4 -q:v 1 -qmin 1 -start_number 126 gancho/%04d.jpg
ffmpeg -v error -y -i ovos.mp4 -q:v 1 -qmin 1 -start_number 0 ovos/%04d.jpg
ls gancho ovos | wc -l

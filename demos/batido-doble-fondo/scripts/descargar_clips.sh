#!/usr/bin/env bash
# Descarga los clips de Mixkit usados en el anuncio. Todos tienen la «Mixkit Stock Video Free License»
# (comprobada en la página de cada clip el 30/11/2026): uso comercial sin atribución, pero sin redistribuir los
# archivos tal cual. Por eso no están en el repositorio. Después: python3 scripts/preparar_clips.py origen/mixkit public/clips
set -euo pipefail
mkdir -p origen/mixkit && cd origen/mixkit
for p in 41117/41117-1080 50530/50530-1080 88007/88007-1080 3581/3581-1080 4982/4982-1080 10380/10380-1080; do
  curl -sSL -o "${p##*/}.mp4" "https://assets.mixkit.co/videos/$p.mp4"
done
ls -la

# Audio del anuncio (Mixkit): música «Cherry on Top» (983, Mixkit Stock Music Free License)
# y efectos (Mixkit Sound Effects Free License). Tampoco se suben: se mezclan con scripts/mezcla.py.
cd .. && mkdir -p mixkit-audio && cd mixkit-audio
curl -sSL -o 983.mp3 "https://assets.mixkit.co/music/983/983.mp3"
for id in 1490 1492 2834 138 3005 3207; do
  curl -sSL -o "sfx-$id.wav" "https://assets.mixkit.co/active_storage/sfx/$id/$id.wav"
done
ls -la

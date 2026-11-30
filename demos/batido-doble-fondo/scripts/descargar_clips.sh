#!/usr/bin/env bash
# Descarga los clips de Mixkit usados en el anuncio. Todos tienen la «Mixkit Stock Video Free License»
# (comprobada en la página de cada clip el 30/11/2026): uso comercial sin atribución, pero sin redistribuir los
# archivos tal cual. Por eso no están en el repositorio. Después: python3 scripts/preparar_clips.py origen/mixkit public/clips
set -euo pipefail
mkdir -p origen/mixkit && cd origen/mixkit
for p in 41112/41112-1080 88007/88007-1080 3581/3581-1080 4982/4982-1080 207/207-1080 10380/10380-1080; do
  curl -sSL -o "${p##*/}.mp4" "https://assets.mixkit.co/videos/$p.mp4"
done
curl -sSL -o 100248-720.mp4 "https://assets.mixkit.co/active_storage/video_items/100248/1722541866/100248-video-720.mp4"
ls -la

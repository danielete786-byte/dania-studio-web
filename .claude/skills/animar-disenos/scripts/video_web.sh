#!/usr/bin/env bash
# Convierte un vídeo (bucle de Animos, render de Remotion, grabación...) en versiones para la web.
# Uso: bash video_web.sh ENTRADA SALIDA_SIN_EXTENSION [ANCHO=1280] [CRF_MP4=24] [SEGUNDO_POSTER=0]
# Ejemplo: bash video_web.sh ~/Descargas/bucle.mov public/videos/hero-loop 1600
# Genera SALIDA.mp4 (H.264, faststart), SALIDA.webm (VP9) y SALIDA.jpg (poster).
# Si el primer fotograma está vacío (p. ej. un logo que se monta), pasa el segundo del poster.
set -euo pipefail
IN="${1:?Falta el vídeo de entrada}"; OUT="${2:?Falta la ruta de salida sin extensión}"
W="${3:-1280}"; CRF="${4:-24}"; PT="${5:-0}"
command -v ffmpeg >/dev/null || { echo "Necesitas ffmpeg instalado"; exit 1; }
mkdir -p "$(dirname "$OUT")"
VF="scale='min($W,iw)':-2:flags=lanczos,fps='min(30,source_fps)'"
# Sin audio (-an): los bucles de fondo van en silencio y así autoplay funciona en todos los navegadores.
ffmpeg -loglevel error -y -i "$IN" -vf "$VF" -an -c:v libx264 -preset slow -crf "$CRF" \
  -pix_fmt yuv420p -movflags +faststart "$OUT.mp4"
ffmpeg -loglevel error -y -i "$IN" -vf "$VF" -an -c:v libvpx-vp9 -b:v 0 -crf $((CRF + 10)) \
  -row-mt 1 -deadline good -cpu-used 2 "$OUT.webm"
ffmpeg -loglevel error -y -ss "$PT" -i "$IN" -vf "scale='min($W,iw)':-2" -frames:v 1 -q:v 3 "$OUT.jpg"
for f in "$OUT.mp4" "$OUT.webm" "$OUT.jpg"; do
  printf '%-50s %s\n' "$f" "$(du -h "$f" | cut -f1)"
done
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT.mp4")
echo "Duración: ${DUR}s · ancho máx: ${W}px"

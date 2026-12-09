#!/usr/bin/env bash
# Copia del vídeo final lista para X (ver README, «10. Publicar en X»): H.264 High en yuv420p de rango normal, 30 fps,
# AAC-LC 128k y +faststart. X admite como mucho 1200×1900 en vertical, así que se recortan 10 px arriba y abajo
# (1080×1920 -> 1080×1900), fuera de la zona segura. X acepta hasta 140 s y 512 MB, pero Typefully en el plan gratuito
# solo admite vídeos de hasta 10 MB: se escala a 720×1266 y se codifica a dos pasadas con la tasa justa para ~9,4 MB.
# Uso: ./x-video.sh stories/<carpeta> <NombreDelArchivo>   ->  stories/<carpeta>/<Nombre>-x.mp4
set -euo pipefail
cd "$(dirname "$0")"
STORY="$(cd "$1" && pwd)"; NAME="$2"
SRC="$STORY/$NAME.mp4"; OUT="$STORY/$NAME-x.mp4"
RANGE=$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range -of csv=p=0 "$SRC")
case "$RANGE" in *yuvj*|*pc*) IN_RANGE=pc ;; *) IN_RANGE=tv ;; esac
SDUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
# 9,4 MB en total, menos 128 kb/s de audio y un 3 % de margen para el contenedor
VK=$(python3 -c "print(int((9.4e6 * 8 / $SDUR / 1000 - 128) * 0.97))")
LOG="$(mktemp -d)/x2pass"
VF="crop=1080:1900:0:10,scale=720:1266:in_range=$IN_RANGE:out_range=tv:flags=lanczos,format=yuv420p"
X264=(-color_range tv -c:v libx264 -profile:v high -preset slow -b:v "${VK}k" -maxrate "$((VK * 2))k" -bufsize "$((VK * 2))k" -r 30 -g 60 -keyint_min 60 -sc_threshold 0 -bf 2)
ffmpeg -v error -y -i "$SRC" -vf "$VF" "${X264[@]}" -pass 1 -passlogfile "$LOG" -an -f mp4 /dev/null
ffmpeg -v error -y -i "$SRC" -vf "$VF" "${X264[@]}" -pass 2 -passlogfile "$LOG" -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart "$OUT"
rm -rf "$(dirname "$LOG")"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
SIZE=$(stat -c %s "$OUT")
echo "X: $OUT · $(python3 -c "print(round($SIZE / 1e6, 1))") MB · $(python3 -c "print(round($DUR, 1))") s · vídeo ${VK} kb/s · entrada $RANGE"
python3 -c "import sys; sys.exit(0 if $DUR <= 140 and $SIZE < 10e6 else 1)" || { echo "ERROR: X admite hasta 140 s y Typefully gratis hasta 10 MB" >&2; exit 1; }

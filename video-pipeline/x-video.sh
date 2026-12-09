#!/usr/bin/env bash
# Copia del vídeo final lista para X (ver README, «10. Publicar en X»): H.264 High en yuv420p de rango normal, 30 fps,
# AAC-LC 128k y +faststart. X admite como mucho 1200×1900 en vertical, así que se recortan 10 px arriba y abajo
# (1080×1920 -> 1080×1900), fuera de la zona segura. X acepta hasta 140 s y 512 MB.
# Uso: ./x-video.sh stories/<carpeta> <NombreDelArchivo>   ->  stories/<carpeta>/<Nombre>-x.mp4
set -euo pipefail
cd "$(dirname "$0")"
STORY="$(cd "$1" && pwd)"; NAME="$2"
SRC="$STORY/$NAME.mp4"; OUT="$STORY/$NAME-x.mp4"
RANGE=$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range -of csv=p=0 "$SRC")
case "$RANGE" in *yuvj*|*pc*) IN_RANGE=pc ;; *) IN_RANGE=tv ;; esac
ffmpeg -v error -y -i "$SRC" -vf "crop=1080:1900:0:10,scale=in_range=$IN_RANGE:out_range=tv,format=yuv420p" \
  -color_range tv -c:v libx264 -profile:v high -preset slow -crf 19 -r 30 -g 60 -keyint_min 60 -sc_threshold 0 -bf 2 \
  -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart "$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
SIZE=$(stat -c %s "$OUT")
echo "X: $OUT · $(python3 -c "print(round($SIZE / 1e6, 1))") MB · $(python3 -c "print(round($DUR, 1))") s · entrada $RANGE"
python3 -c "import sys; sys.exit(0 if $DUR <= 140 and $SIZE < 512e6 else 1)" || { echo "ERROR: X admite hasta 140 s y 512 MB" >&2; exit 1; }

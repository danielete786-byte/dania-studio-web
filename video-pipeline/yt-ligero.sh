#!/usr/bin/env bash
# Copia ligera (< 7 MB) del vídeo final para subirlo a YouTube: el conector de Google Drive solo admite ~7 MB por archivo
# y la subida de Windsor.ai a YouTube necesita un enlace público al vídeo (ver README, «8. Subir a YouTube»).
# Uso: ./yt-ligero.sh stories/<carpeta> <NombreDelArchivo>   ->  stories/<carpeta>/<Nombre>-youtube.mp4
# HEVC (hvc1) a dos pasadas con la tasa justa para ~6,6 MB + AAC 128k. Imprime tamaño, SSIM frente al original y sha256.
set -euo pipefail
cd "$(dirname "$0")"
STORY="$(cd "$1" && pwd)"; NAME="$2"
SRC="$STORY/$NAME.mp4"; OUT="$STORY/$NAME-youtube.mp4"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
VK=$(python3 -c "print(int(((6.6e6 * 8 / $DUR) - 128000) * 0.97 / 1000))")
(
  cd "$TMP"
  ffmpeg -v error -y -i "$SRC" -c:v libx265 -preset medium -b:v "${VK}k" -x265-params pass=1:log-level=error -an -f null /dev/null
  ffmpeg -v error -y -i "$SRC" -c:v libx265 -preset medium -b:v "${VK}k" -x265-params pass=2:log-level=error -tag:v hvc1 \
    -c:a aac -b:a 128k -movflags +faststart "$OUT"
)
SIZE=$(stat -c %s "$OUT")
SSIM=$(ffmpeg -i "$OUT" -i "$SRC" -lavfi "[0][1]ssim" -f null - 2>&1 | grep -o "All:[0-9.]*" | cut -d: -f2)
echo "YOUTUBE: $OUT · $(python3 -c "print(round($SIZE / 1e6, 2))") MB · ${VK} kb/s · SSIM $SSIM"
if [ "$SIZE" -ge 7000000 ]; then echo "ERROR: pasa de 7 MB; baja la tasa" >&2; exit 1; fi
sha256sum "$OUT"

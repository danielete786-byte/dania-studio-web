#!/usr/bin/env bash
# Deja el audio a -14 LUFS (lo que usan TikTok, Reels y Shorts) con picos por debajo de -1 dBTP, sin recomprimir el vídeo.
# Uso: bash scripts/masterizar.sh out/render.mp4 out/doble-fondo.mp4
set -euo pipefail
IN="$1"; OUT="$2"
M=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-14:TP=-1:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
P=$(echo "$M" | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -loglevel error -y -i "$IN" -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=9:$P:linear=true" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"

#!/usr/bin/env bash
# Imágenes HIPERREALISTAS en ULTRA HD (2160×3840) + mapa de profundidad para una historia (ver imagegen/gen.py).
# Los prompts van en stories/<carpeta>/script.json, clave "imagenes". ~2 min por imagen en CPU.
# Uso: ./img.sh stories/<carpeta>                 -> remotion/public/img/<carpeta>/<nombre>.jpg y <nombre>_depth.png
#      ./img.sh stories/<carpeta> robot,chip      (solo esas)
#      ./img.sh stories/<carpeta> --seed 40       (otra tirada)   · --only up (solo escalar las ya generadas)
# En las escenas: <UhdPhoto dir="<carpeta>" name="<nombre>" dur={…} /> (remotion/src/photo.tsx).
set -euo pipefail
cd "$(dirname "$0")"
D="${1:?carpeta de la historia}"; shift
N="$(basename "$D")"
OUT="remotion/public/img/$N"
ARGS=()
if [ $# -gt 0 ] && [[ "$1" != --* ]]; then ARGS+=(--names "$1"); shift; fi
"$HOME/.video-venv/bin/python" imagegen/gen.py "$D/script.json" "$OUT" ${ARGS[@]+"${ARGS[@]}"} "$@"
mkdir -p remotion/out
"$HOME/.video-venv/bin/python" - "$OUT" <<'PY'
import sys, glob, os
from PIL import Image
out = sys.argv[1]
ims = sorted(glob.glob(os.path.join(out, "*.jpg")))
if ims:
    th = [Image.open(f).resize((270, 480)) for f in ims]
    sheet = Image.new("RGB", (270 * len(th), 480))
    for i, im in enumerate(th):
        sheet.paste(im, (270 * i, 0))
    sheet.save("remotion/out/img-sheet.jpg", quality=88)
    print("revisa remotion/out/img-sheet.jpg:", ", ".join(os.path.basename(f) for f in ims))
PY

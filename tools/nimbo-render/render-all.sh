#!/usr/bin/env bash
# Renders every NIMBO image with Blender Cycles (CPU) and writes the web-ready files.
#   BPY_PYTHON  Python 3.11 with `pip install bpy==5.0.1` (numpy comes with it)
#   PY          any Python 3 with Pillow + numpy (dashboard texture + WebP export)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
BPY_PYTHON="${BPY_PYTHON:-python3.11}"
PY="${PY:-python3}"
OUT="$HERE/out"
IMG="$HERE/../../public/nimbo/img"
mkdir -p "$OUT" "$HERE/tex" "$IMG"
cd "$HERE"

# 1. dashboard texture for the office video wall
[ -f tex/screen.png ] || "$PY" make_screen.py tex/screen.png

# 2. office panorama (equirectangular, ±55° latitude) and its depth pass
"$BPY_PYTHON" interior.py --w 8192 --h 2503 --samples 64 --lat 55 --out "$OUT/interior_8k.png"
"$BPY_PYTHON" interior.py --w 2048 --h 626 --lat 55 --depth --out "$OUT/interior_depth.png"

# 3. project towers, 3200 × 1800
for scene in helice prisma aguja anillos gemelas; do
  "$BPY_PYTHON" exterior.py --scene "$scene" --w 3200 --h 1800 --samples 32 --out "$OUT/$scene.png"
done

# 4. web exports
"$PY" export_web.py "$OUT" "$IMG"

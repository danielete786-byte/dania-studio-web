#!/usr/bin/env bash
# Descarga el «Car Concept» de Khronos glTF-Sample-Assets (CC BY 4.0) y lo prepara para la portada.
# Uso: bash scripts/descargar_coche.sh  (desde cualquier carpeta)
set -euo pipefail
demo="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$demo/origen" "$demo/public/modelos"
original="$demo/origen/CarConcept.glb"
if [ ! -s "$original" ]; then
  curl -fsSL --retry 3 -o "$original" \
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/CarConcept.glb"
fi
node "$demo/scripts/preparar_coche.mjs" "$original" "$demo/public/modelos/coche-concepto.glb"
ls -l "$demo/public/modelos/coche-concepto.glb"

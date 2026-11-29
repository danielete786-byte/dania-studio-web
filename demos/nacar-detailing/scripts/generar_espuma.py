#!/usr/bin/env python3
"""Textura macro de triple espuma (rosa, azul, amarilla) a 2560×1440. Uso: python3 generar_espuma.py salida.png"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, str(Path(__file__).parent))
from burbujas import burbuja, campo_color  # noqa: E402

W, H = 2560, 1440
rng = np.random.default_rng(11)
lienzo = Image.new("RGBA", (W, H), (14, 15, 19, 255))

# Capas de atrás (grandes, apagadas) hacia delante (pequeñas, nítidas): da profundidad
capas = [(380, 70, 150, 0.55), (1400, 34, 80, 0.8), (2600, 14, 44, 1.0), (2200, 5, 16, 1.0)]
for n, rmin, rmax, op in capas:
    capa = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for _ in range(n):
        r = int(rmin + (rmax - rmin) * rng.random() ** 2.2)
        x, y = rng.integers(-r, W + r), rng.integers(-r, H + r)
        capa.alpha_composite(burbuja(r, campo_color(x, y, W, H, rng), op), (int(x - r), int(y - r)))
    if rmax > 100:
        capa = capa.filter(ImageFilter.GaussianBlur(6))       # fondo desenfocado: profundidad de campo
    lienzo.alpha_composite(capa)

out = Path(sys.argv[1] if len(sys.argv) > 1 else "espuma-macro.png")
lienzo.convert("RGB").save(out)
print(out, lienzo.size)

"""Sprites de burbuja de espuma (RGBA) con cuerpo suave, borde iridiscente y brillo especular."""
from functools import lru_cache

import numpy as np
from PIL import Image

ROSA, AZUL, AMARILLO, BLANCO = (255, 111, 181), (76, 201, 240), (255, 210, 63), (246, 244, 250)
ESPUMAS = [ROSA, AZUL, AMARILLO]


def _mezcla(a, b, t):
    return tuple(int(x + (y - x) * t) for x, y in zip(a, b))


@lru_cache(maxsize=4096)
def burbuja(r: int, color: tuple, opacidad: float = 1.0) -> Image.Image:
    s = 2 * r + 2
    yy, xx = np.mgrid[0:s, 0:s].astype(np.float32)
    dx, dy = (xx - r - 0.5) / r, (yy - r - 0.5) / r
    d = np.sqrt(dx * dx + dy * dy)
    claro = np.array(_mezcla(color, BLANCO, 0.72), np.float32)
    base = np.array(color, np.float32)
    t = np.clip(d, 0, 1)[..., None] ** 1.6
    rgb = claro * (1 - t) + base * t
    # borde con película fina: un poco más claro y con un toque del color vecino
    borde = np.clip(1 - np.abs(d - 0.9) / 0.1, 0, 1)[..., None]
    rgb = rgb * (1 - 0.35 * borde) + 255 * 0.35 * borde
    # brillo especular arriba a la izquierda
    spec = np.exp(-(((dx + 0.38) ** 2 + (dy + 0.4) ** 2) / 0.025))[..., None]
    rgb = rgb * (1 - spec) + 255 * spec
    # sombra interior abajo a la derecha para dar volumen
    somb = np.clip((dx + dy) * 0.5, 0, 1)[..., None] * 0.25
    rgb = rgb * (1 - somb)
    a = np.clip((1 - d) * r * 0.9, 0, 1) * opacidad
    out = np.dstack([np.clip(rgb, 0, 255), a * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def campo_color(x, y, w, h, rng):
    """Color de espuma según la posición: zonas suaves rosa / azul / amarillo con algo de azar."""
    f = (x / w) * 2.7 + 0.45 * np.sin(y / h * 5.0 + x / w * 3.0)
    i = int(np.clip(f + rng.normal(0, 0.22), 0, 2.99))
    c = ESPUMAS[i]
    if rng.random() < 0.18:
        c = _mezcla(c, BLANCO, 0.6)
    return c

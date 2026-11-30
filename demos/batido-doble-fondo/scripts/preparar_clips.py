#!/usr/bin/env python3
"""Prepara los clips de Mixkit (Free License) para el vídeo vertical: tramo, recorte 9:16, 1080×1920, 30 fps, sin audio.
También convierte el chorro de chocolate sobre croma en fotogramas WebP con transparencia.
Uso: python3 scripts/preparar_clips.py origen/mixkit public/clips"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)

# Regla: el vídeo de archivo NUNCA se amplía. Se recorta a su resolución nativa (1 px de origen = 1 px de pantalla)
# en paneles: mitades de 1080×960 para la pantalla partida, 1080×860 para el panel de ingredientes, y 16:9 para tarjetas.
# nombre: (archivo, inicio s, duración s, x, y, ancho, alto, escala final o None)
CLIPS = {
    'mitad-chocolate': ('41117-1080.mp4', 3.0, 2.0, 420, 60, 1080, 960, None),     # onzas de chocolate cayendo
    'mitad-granos': ('4982-1080.mp4', 2.5, 2.0, 420, 60, 1080, 960, None),        # granos de café cayendo
    'tarjeta-batidora': ('50530-1080.mp4', 1.0, 2.0, 0, 0, 1920, 1080, '1080:608'),  # batido de chocolate en la batidora (reducido)
    'panel-chocolate': ('41117-1080.mp4', 6.0, 3.0, 420, 110, 1080, 860, None),
    'panel-espresso': ('88007-1080.mp4', 34.0, 2.2, 380, 120, 1080, 860, None),
    'panel-nata': ('3581-1080.mp4', 4.2, 2.4, 420, 180, 1080, 860, None),
}

for nombre, (archivo, ini, dur, x, y, w, h, escala) in CLIPS.items():
    vf = f"crop={w}:{h}:{x}:{y}" + (f",scale={escala}:flags=lanczos" if escala else "") + ",fps=30,format=yuv420p"
    out = dst / f'{nombre}.mp4'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(ini), '-t', str(dur), '-i', str(src / archivo),
                    '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-movflags', '+faststart', str(out)], check=True)
    print(out, f'{out.stat().st_size / 1e6:.1f} MB')

# Chorro de chocolate sobre croma → 20 fotogramas con alfa (del 7 % al 100 % de cobertura)
cortina = dst / 'cortina'
cortina.mkdir(exist_ok=True)
n = 20
for i in range(n):
    t = 2.4 + i * (8.3 - 2.4) / (n - 1)
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', str(src / '10380-1080.mp4'), '-frames:v', '1',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3).astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    dominio = g - np.maximum(r, b)                         # cuánto «manda» el verde
    alfa = 1 - np.clip((dominio - 18) / 55, 0, 1)
    g2 = np.where(dominio > 0, np.maximum(r, b), g)        # quita el reflejo verde de los bordes
    rgba = np.dstack([r, g2, b, alfa * 255]).clip(0, 255).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(cortina / f'{i:02d}.webp', quality=82, method=6)
print(cortina, f'{sum(p.stat().st_size for p in cortina.iterdir()) / 1e6:.1f} MB, {n} fotogramas')

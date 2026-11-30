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

# nombre: (archivo, inicio s, duración s, centro x del recorte en el original 1920 px, velocidad)
CLIPS = {
    'chocolate': ('41112-1080.mp4', 2.0, 3.0, 960, 1.0),       # chocolate cayendo en cascada
    'espresso': ('88007-1080.mp4', 34.0, 3.0, 860, 1.0),       # espresso llenando un vaso
    'nata': ('3581-1080.mp4', 4.2, 3.0, 980, 1.0),             # nata montada sobre el café
    'granos': ('4982-1080.mp4', 2.5, 2.5, 960, 1.0),           # granos de café cayendo
    'remolino': ('207-1080.mp4', 1.0, 2.0, 960, 1.4),          # nube de crema en el café (algo acelerada)
    'mezcla': ('100248-720.mp4', 8.0, 3.0, 470, 1.0),          # leche cayendo en café (720p: se usa pequeña)
}

for nombre, (archivo, ini, dur, cx, vel) in CLIPS.items():
    ancho_src = 1280 if archivo.endswith('720.mp4') else 1920
    alto_src = 720 if ancho_src == 1280 else 1080
    w = round(alto_src * 9 / 16 / 2) * 2
    x = max(0, min(ancho_src - w, cx - w // 2))
    vf = f"setpts=PTS/{vel},crop={w}:{alto_src}:{x}:0,scale=1080:1920:flags=lanczos,fps=30,format=yuv420p"
    out = dst / f'{nombre}.mp4'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(ini), '-t', str(dur * vel), '-i', str(src / archivo),
                    '-vf', vf, '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', str(out)], check=True)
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

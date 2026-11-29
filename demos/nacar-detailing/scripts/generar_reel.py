#!/usr/bin/env python3
"""Reel vertical en bucle (540×960, 6 s, 30 fps): la triple espuma cae sobre el coche, se aclara y queda el brillo.
El primer y el último fotograma coinciden (coche limpio, sin espuma) para que el bucle no salte.
Uso: python3 generar_reel.py coche-limpio.png salida.mp4"""
import math
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, str(Path(__file__).parent))
from burbujas import ESPUMAS, BLANCO, burbuja  # noqa: E402

W, H, FPS, DUR = 540, 960, 30, 6.0
N = int(FPS * DUR)
coche_png, salida = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(5)

fuente = lambda t, s: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{t}.otf", s)


def fondo():
    im = Image.new("RGB", (W, H), (12, 13, 17))
    d = ImageDraw.Draw(im)
    for y in range(H):                       # degradado vertical
        k = y / H
        d.line([(0, y), (W, y)], fill=(int(12 + 10 * k), int(13 + 10 * k), int(17 + 12 * k)))
    luz = Image.new("RGBA", (W, H), (0, 0, 0, 0))   # techo de LED hexagonal, típico de un estudio de detailing
    dl = ImageDraw.Draw(luz)
    r = 46
    for fila in range(5):
        for col in range(-1, 8):
            cx = col * r * 1.75 + (r * 0.875 if fila % 2 else 0)
            cy = 70 + fila * r * 1.52
            pts = [(cx + r * math.cos(math.radians(60 * i + 30)), cy + r * math.sin(math.radians(60 * i + 30))) for i in range(6)]
            dl.line(pts + [pts[0]], fill=(235, 240, 255, int(200 - fila * 34)), width=3)
    glow = luz.filter(ImageFilter.GaussianBlur(6))
    im.paste(glow, (0, 0), glow)
    im.paste(luz, (0, 0), luz)
    return im


base = fondo().convert("RGBA")
coche = Image.open(coche_png).convert("RGBA")
cw = 500
coche = coche.resize((cw, round(coche.height * cw / coche.width)), Image.LANCZOS)
cx0, cy0 = (W - cw) // 2, 560
# reflejo del coche en el suelo pulido
refl = coche.transpose(Image.FLIP_TOP_BOTTOM)
grad = Image.linear_gradient("L").resize(refl.size).point(lambda v: int((255 - v) * 0.22))
refl.putalpha(Image.fromarray(np.minimum(np.asarray(refl.getchannel("A")), np.asarray(grad))))
base.alpha_composite(refl, (cx0, cy0 + coche.height - 18))
base.alpha_composite(coche, (cx0, cy0))

# Puntos de destino de la espuma: sobre la silueta del coche (máscara alfa)
mask = np.asarray(coche.getchannel("A")) > 128
ys, xs = np.nonzero(mask[: int(coche.height * 0.78)])
burbujas = []
for _ in range(340):
    i = rng.integers(len(xs))
    tx, ty = cx0 + xs[i] + rng.normal(0, 6), cy0 + ys[i] + rng.normal(0, 6) - 10
    r = int(5 + 22 * rng.random() ** 2)
    color = ESPUMAS[int(np.clip((tx - cx0) / cw * 3 + rng.normal(0, 0.3), 0, 2.99))]
    if rng.random() < 0.2:
        color = tuple(int(a + (b - a) * 0.6) for a, b in zip(color, BLANCO))
    llegada = 0.25 + 2.1 * rng.random()                      # cae entre 0.25 s y 2.35 s
    aclarado = 3.2 + 1.5 * (tx - cx0) / cw + rng.normal(0, 0.06)   # el agua barre de izquierda a derecha
    burbujas.append((tx, ty, r, color, llegada, aclarado))
burbujas.sort(key=lambda b: b[1])

f_marca, f_txt, f_peq = fuente("SemiBold", 30), fuente("SemiBold", 34), fuente("Medium", 20)
tmp = Path(tempfile.mkdtemp())
for n in range(N):
    t = n / FPS
    im = base.copy()
    for tx, ty, r, color, lleg, acl in burbujas:
        if t < lleg - 0.45 or t > acl + 0.6:
            continue
        if t < lleg:                                         # caída con frenada
            k = (t - (lleg - 0.45)) / 0.45
            y = ty - (1 - (1 - (1 - k) ** 3)) * 520
            esc = 0.6 + 0.4 * k
        elif t < acl:                                        # reposo con leve respiración
            y, esc = ty + 1.5 * math.sin(t * 3 + tx), 1.0
        else:                                                # el agua la arrastra hacia abajo
            k = (t - acl) / 0.6
            y, esc = ty + 70 * k * k, 1 - k
        rr = max(1, int(r * esc))
        im.alpha_composite(burbuja(rr, color), (int(tx - rr), int(y - rr)))
    # lámina de agua del aclarado
    if 3.0 < t < 5.0:
        xw = cx0 - 60 + (t - 3.0) / 1.7 * (cw + 120)
        agua = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        da = ImageDraw.Draw(agua)
        for k in range(18):
            xx = xw - k * 5
            da.line([(xx, cy0 - 40), (xx - 12, cy0 + coche.height)], fill=(200, 235, 255, max(0, 90 - k * 5)), width=3)
        im.alpha_composite(agua.filter(ImageFilter.GaussianBlur(1.5)))
    # brillo final que recorre la pintura
    if 4.9 < t < 5.8:
        k = (t - 4.9) / 0.9
        brillo = Image.new("RGBA", coche.size, (0, 0, 0, 0))
        db = ImageDraw.Draw(brillo)
        xb = -120 + k * (cw + 240)
        db.polygon([(xb, 0), (xb + 60, 0), (xb + 10, coche.height), (xb - 50, coche.height)], fill=(255, 255, 255, 110))
        brillo = brillo.filter(ImageFilter.GaussianBlur(10))
        brillo.putalpha(Image.fromarray(np.minimum(np.asarray(brillo.getchannel("A")), np.asarray(coche.getchannel("A")))))
        im.alpha_composite(brillo, (cx0, cy0))
    d = ImageDraw.Draw(im)
    d.text((W / 2, 400), "NÁCAR", font=f_marca, fill=(246, 244, 250), anchor="mm")
    d.text((W / 2, 838), "Triple espuma · pH 7", font=f_txt, fill=(246, 244, 250), anchor="mm")
    d.text((W / 2, 880), "Ritual Signature · 3 h", font=f_peq, fill=(170, 172, 186), anchor="mm")
    im.convert("RGB").save(tmp / f"{n:04d}.png")

subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-framerate", str(FPS), "-i", str(tmp / "%04d.png"),
                "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", salida], check=True)
print(salida)

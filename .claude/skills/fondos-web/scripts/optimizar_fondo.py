#!/usr/bin/env python3
"""Prepara una imagen de fondo para la web: tamaños responsive en AVIF/WebP/JPG, ajuste de color a la marca,
placeholder ligero y análisis de legibilidad del texto que irá encima. Necesita Pillow (con AVIF) y numpy.

Uso:
    python3 optimizar_fondo.py ENTRADA SALIDA_BASE [opciones]

Ejemplos:
    python3 optimizar_fondo.py ~/Descargas/montanas-6k.png public/fondos/montanas
    python3 optimizar_fondo.py fondo.jpg public/fondos/proceso --duotono "#0A1330,#D4A537" --texto "#FFFFFF"
    python3 optimizar_fondo.py fondo.jpg public/fondos/hero --tinte "#0A1330" --fuerza 0.35 --texto "#FFFFFF" --zona 0,0.3,0.6,0.8
    python3 optimizar_fondo.py maqueta.png public/mockups/app --anchos 800,1600 --sin-placeholder   # conserva transparencia

Salida: SALIDA_BASE-<ancho>.avif/.webp (+ .jpg si no hay transparencia) y un fragmento HTML/CSS listo para pegar.
"""
import argparse
import base64
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps


def hex2rgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(a):
    """Luminancia relativa WCAG de un array (..., 3) en 0-255."""
    c = a / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return c @ np.array([0.2126, 0.7152, 0.0722])


def contraste(l1, l2):
    hi, lo = np.maximum(l1, l2), np.minimum(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def analizar(img, texto, zona, velo):
    W, H = img.size
    x0, y0, x1, y1 = zona
    z = img.convert("RGB").crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    z.thumbnail((400, 400))
    px = np.asarray(z, dtype=np.float64).reshape(-1, 3)
    lt = lum(np.array(texto, dtype=np.float64))
    if velo is None:
        velo = (0, 0, 0) if lt > 0.4 else (255, 255, 255)
    v = np.array(velo, dtype=np.float64)

    def peor(alpha):  # contraste del 5 % de píxeles más desfavorables
        return float(np.percentile(contraste(lum(px * (1 - alpha) + v * alpha), lt), 5))

    res = {"sin_velo": peor(0.0), "velo": velo}
    for objetivo, clave in ((4.5, "normal"), (3.0, "grande")):
        if res["sin_velo"] >= objetivo:
            res[clave] = 0.0
            continue
        lo, hi = 0.0, 1.0
        if peor(1.0) < objetivo:
            res[clave] = None
            continue
        for _ in range(20):
            mid = (lo + hi) / 2
            lo, hi = (lo, mid) if peor(mid) >= objetivo else (mid, hi)
        res[clave] = hi
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada")
    ap.add_argument("salida_base")
    ap.add_argument("--anchos", default="640,1280,1920,2560", help="anchos a generar (no amplía nunca)")
    ap.add_argument("--formatos", default="avif,webp,jpg")
    ap.add_argument("--calidad", type=int, default=0, help="0 = automática por formato (AVIF 50, WebP 72, JPG 78)")
    ap.add_argument("--duotono", help="'#oscuro,#claro' o '#oscuro,#medio,#claro': recolorea por luminancia")
    ap.add_argument("--tinte", help="color con el que teñir la imagen")
    ap.add_argument("--fuerza", type=float, default=0.3, help="intensidad del tinte (0-1)")
    ap.add_argument("--oscurecer", type=float, default=0.0, help="0-1, baja el brillo")
    ap.add_argument("--saturacion", type=float, default=1.0)
    ap.add_argument("--desenfoque", type=float, default=0.0, help="radio en px (al ancho máximo)")
    ap.add_argument("--texto", help="color del texto que irá encima, para el análisis de legibilidad")
    ap.add_argument("--zona", default="0,0,1,1", help="x0,y0,x1,y1 (0-1) donde irá el texto")
    ap.add_argument("--velo", help="color del velo para mejorar la legibilidad (por defecto negro o blanco)")
    ap.add_argument("--sin-placeholder", action="store_true")
    a = ap.parse_args()

    img = ImageOps.exif_transpose(Image.open(a.entrada))
    alpha = None
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        img = img.convert("RGBA")
        if img.getchannel("A").getextrema()[0] < 255:
            alpha = img.getchannel("A")
    rgb = img.convert("RGB")
    W0, H0 = rgb.size

    if a.duotono:
        cs = [hex2rgb(c) for c in a.duotono.split(",")]
        g = ImageOps.autocontrast(rgb.convert("L"), cutoff=1)
        rgb = ImageOps.colorize(g, black=cs[0], white=cs[-1], mid=cs[1] if len(cs) == 3 else None)
    if a.tinte:
        rgb = Image.blend(rgb, Image.new("RGB", rgb.size, hex2rgb(a.tinte)), max(0.0, min(1.0, a.fuerza)))
    if a.saturacion != 1:
        rgb = ImageEnhance.Color(rgb).enhance(a.saturacion)
    if a.oscurecer:
        rgb = ImageEnhance.Brightness(rgb).enhance(1 - a.oscurecer)
    if a.desenfoque:
        rgb = rgb.filter(ImageFilter.GaussianBlur(a.desenfoque * W0 / 2560))
    if alpha is not None:
        rgb = Image.merge("RGBA", (*rgb.split(), alpha))

    pedidos = sorted({int(x) for x in a.anchos.split(",") if x.strip()})
    anchos = [w for w in pedidos if w <= W0] or [W0]
    if W0 > anchos[-1] and pedidos[-1] > anchos[-1]:
        anchos.append(W0)                                   # el original cabe entre dos tamaños pedidos
    formatos = [f.strip() for f in a.formatos.split(",") if f.strip()]
    if alpha is not None and "jpg" in formatos:
        formatos.remove("jpg")                              # JPG no tiene transparencia
    q = {"avif": a.calidad or 50, "webp": a.calidad or 72, "jpg": a.calidad or 78}

    base = Path(a.salida_base)
    base.parent.mkdir(parents=True, exist_ok=True)
    hechos = {f: [] for f in formatos}
    total_original = Path(a.entrada).stat().st_size
    print(f"Original: {W0}×{H0}, {total_original / 1024:.0f} KB\n")
    for w in anchos:
        h = round(H0 * w / W0)
        im = rgb.resize((w, h), Image.LANCZOS) if w != W0 else rgb
        for f in formatos:
            out = base.with_name(f"{base.name}-{w}.{f}")
            if f == "avif":
                im.save(out, quality=q[f], speed=6)
            elif f == "webp":
                im.save(out, quality=q[f], method=6)
            else:
                im.convert("RGB").save(out, quality=q[f], optimize=True, progressive=True)
            hechos[f].append((out, w))
            print(f"  {out}  {w}×{h}  {out.stat().st_size / 1024:.0f} KB")

    # Con transparencia, Pillow promedia con alfa premultiplicado: el color medio es el de lo visible
    media = tuple(int(x) for x in np.asarray(rgb.resize((1, 1), Image.BOX).convert("RGB")).reshape(3))
    color_medio = "#%02X%02X%02X" % media
    print(f"\nColor medio (fondo mientras carga): {color_medio}")
    if not a.sin_placeholder:
        ph = rgb.copy()
        ph.thumbnail((32, 32))
        buf = io.BytesIO()
        ph.save(buf, "WEBP", quality=40)
        print(f"Placeholder ({len(buf.getvalue())} B): data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}")

    if a.texto:
        zona = [float(x) for x in a.zona.split(",")]
        r = analizar(rgb, hex2rgb(a.texto), zona, hex2rgb(a.velo) if a.velo else None)
        vel = "#%02X%02X%02X" % tuple(r["velo"])
        print(f"\nLegibilidad de texto {a.texto} en la zona {a.zona}:")
        print(f"  Contraste en el 5 % de zonas más desfavorables: {r['sin_velo']:.2f}:1")
        for clave, nombre, obj in (("normal", "texto normal", 4.5), ("grande", "titulares ≥ 24 px", 3.0)):
            v = r[clave]
            if v is None:
                print(f"  {nombre} ({obj}:1): ni con velo opaco se consigue; cambia el color del texto o de la zona")
            elif v == 0:
                print(f"  {nombre} ({obj}:1): OK sin velo")
            else:
                rgba = f"rgb({int(vel[1:3], 16)} {int(vel[3:5], 16)} {int(vel[5:7], 16)} / {min(1, v + 0.03):.2f})"
                print(f"  {nombre} ({obj}:1): necesita un velo {vel} de opacidad ≥ {v:.2f} → background: {rgba}")

    pub = lambda p: str(p).split("public/", 1)[-1]
    mayor = anchos[-1]
    fallback = next((p for p, w in hechos.get("jpg", []) if w == min(1280, mayor) or w == mayor), None) \
        or next((p for p, w in hechos.get(formatos[-1], []) if w == mayor), None)
    print("\n<!-- HTML (fondo como imagen: mejor para el LCP). En este repo envuelve las rutas con asset() -->")
    print("<picture>")
    for f, mime in (("avif", "image/avif"), ("webp", "image/webp")):
        if hechos.get(f):
            print(f'  <source type="{mime}" sizes="100vw" srcset="{", ".join(f"{pub(p)} {w}w" for p, w in hechos[f])}" />')
    h_final = round(H0 * mayor / W0)
    print(f'  <img src="{pub(fallback)}" alt="" width="{mayor}" height="{h_final}" decoding="async" fetchpriority="high"')
    print(f'       style="background:{color_medio}" class="absolute inset-0 -z-10 h-full w-full object-cover" />')
    print("</picture>")
    print("\n/* CSS (fondo decorativo, no crítico) */")
    ancho_css = max((w for w in anchos if w <= 1920), default=mayor)
    elegido = {f: pub(p) for f in ("avif", "webp", "jpg") for p, w in hechos.get(f, []) if w == ancho_css}
    simple = elegido.get("jpg") or elegido.get("webp") or next(iter(elegido.values()))
    sets = ", ".join(f'url("{u}") type("image/{"jpeg" if f == "jpg" else f}")' for f, u in elegido.items())
    print(f'background: {color_medio} url("{simple}") center / cover no-repeat;')
    print(f"background-image: image-set({sets});  /* navegadores modernos: AVIF/WebP */")


if __name__ == "__main__":
    main()

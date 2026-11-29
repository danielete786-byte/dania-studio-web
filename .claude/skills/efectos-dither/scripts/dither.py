#!/usr/bin/env python3
"""Semitonos, tramado (dithering) y pixel art a partir de una imagen. Necesita Pillow y numpy.

Uso:
    python3 dither.py ENTRADA SALIDA.png [opciones]

Modos (--modo):
    halftone  semitono: puntos que crecen con la oscuridad, en una rejilla girada
    bayer     tramado ordenado (matriz de Bayer): patrón regular, retro, de píxel
    floyd     difusión de error Floyd–Steinberg: grano orgánico, mucho detalle
    atkinson  difusión de error Atkinson: más contraste, aspecto Mac clásico
    pixel     pixel art: reduce resolución y colores (sin tramado)

Ejemplos:
    python3 dither.py foto.jpg semitono.png --modo halftone --celda 10 --angulo 45
    python3 dither.py foto.jpg dorado.png --modo halftone --tinta "#D4A537" --fondo "#0A1330" --invertir
    python3 dither.py logo.png logo-1bit.png --modo atkinson --paleta 1bit --pixel 2
    python3 dither.py foto.jpg retro.png --modo bayer --paleta gameboy --pixel 3 --matriz 8
    python3 dither.py producto.png pixel.png --modo pixel --pixel 8 --colores 12
    python3 dither.py foto.jpg marca.png --modo bayer --paleta marca --transparente "#FFFFFF"
    python3 dither.py coche-negro.png ticket.png --modo floyd --paleta "#1C1D22,#ECECE6" --gamma 0.45

Guarda en PNG (o WebP sin pérdida). JPG emborrona el patrón: evítalo.
"""
import argparse
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

PALETAS = {
    "1bit": "#000000,#FFFFFF",
    "grises4": "#000000,#555555,#AAAAAA,#FFFFFF",
    "gameboy": "#0F380F,#306230,#8BAC0F,#9BBC0F",
    "sepia": "#2B1D0E,#7A5C3A,#C9A97A,#F3E6CC",
    "marca": "#0A1330,#B8862B,#F2C94C,#FFFFFF",        # DanIA Studio
    "marca-oscura": "#0A1330,#1C2A5A,#B8862B,#F2C94C",  # sobre fondo azul marino
}
DEFAULT_PIXEL = {"pixel": 8, "bayer": 2, "floyd": 2, "atkinson": 2}


def hex2rgb(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise argparse.ArgumentTypeError(f"Color no válido: #{h}")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def paleta(s):
    return [hex2rgb(x) for x in PALETAS.get(s, s).split(",")]


def luma(c):
    return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255


def bayer(n):
    m = np.array([[0, 2], [3, 1]])
    while m.shape[0] < n:
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    return (m + 0.5) / m.size


def nearest(rgb_arr, pal):
    p = np.array(pal, dtype=np.float32)
    d = ((rgb_arr[..., None, :] - p[None, None]) ** 2).sum(-1)
    return d.argmin(-1)


def niveles(g, pal_sorted):
    """Pasa la luminancia (0-1) a 'espacio de niveles' [0, N-1] según la luminancia real de cada color."""
    lv = np.array([luma(c) for c in pal_sorted])
    lv = lv + np.arange(len(lv)) * 1e-6          # estrictamente creciente para interp
    return np.interp(g, lv, np.arange(len(lv)))


def difusion(v, n, kernel):
    """Difusión de error en espacio de niveles (2D, valores en [0, n-1]). Devuelve índices."""
    h, w = v.shape
    a = v.tolist()
    out = [[0] * w for _ in range(h)]
    top = n - 1
    for y in range(h):
        row = a[y]
        for x in range(w):
            old = row[x]
            q = 0 if old < 0 else top if old > top else int(old + 0.5)
            out[y][x] = q
            err = old - q
            if err:
                for dx, dy, f in kernel:
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < w and yy < h:
                        a[yy][xx] += err * f
    return np.array(out)


def difusion_color(arr, pal, kernel):
    h, w, _ = arr.shape
    a = arr.astype(np.float32).tolist()
    p = [tuple(map(float, c)) for c in pal]
    out = np.zeros((h, w), dtype=np.int32)
    for y in range(h):
        for x in range(w):
            r, g, b = a[y][x]
            i = min(range(len(p)), key=lambda k: (p[k][0] - r) ** 2 + (p[k][1] - g) ** 2 + (p[k][2] - b) ** 2)
            out[y, x] = i
            er, eg, eb = r - p[i][0], g - p[i][1], b - p[i][2]
            for dx, dy, f in kernel:
                xx, yy = x + dx, y + dy
                if 0 <= xx < w and yy < h:
                    c = a[yy][xx]
                    c[0] += er * f; c[1] += eg * f; c[2] += eb * f
    return out


FLOYD = [(1, 0, 7 / 16), (-1, 1, 3 / 16), (0, 1, 5 / 16), (1, 1, 1 / 16)]
ATKINSON = [(1, 0, 1 / 8), (2, 0, 1 / 8), (-1, 1, 1 / 8), (0, 1, 1 / 8), (1, 1, 1 / 8), (0, 2, 1 / 8)]


def halftone(rgb, celda, angulo, tinta, fondo, color_real, ss=3):
    W, H = rgb.size
    rot = rgb.convert("L").rotate(angulo, Image.BICUBIC, expand=True, fillcolor=255)
    rw, rh = rot.size
    gw, gh = math.ceil(rw / celda), math.ceil(rh / celda)
    pad = Image.new("L", (gw * celda, gh * celda), 255)
    pad.paste(rot, (0, 0))
    small = np.asarray(pad.resize((gw, gh), Image.BOX), dtype=np.float32) / 255
    if color_real:
        rotc = rgb.rotate(angulo, Image.BICUBIC, expand=True, fillcolor=(255, 255, 255))
        padc = Image.new("RGB", pad.size, (255, 255, 255))
        padc.paste(rotc, (0, 0))
        smallc = np.asarray(padc.resize((gw, gh), Image.BOX))
    S = celda * ss
    mask = Image.new("L", (gw * S, gh * S), 0)
    dm = ImageDraw.Draw(mask)
    col = Image.new("RGB", mask.size, tinta) if color_real else None
    dc = ImageDraw.Draw(col) if color_real else None
    rmax = S * math.sqrt(2) / 2                      # con oscuridad 1 el punto cubre la celda entera
    for j in range(gh):
        for i in range(gw):
            d = 1 - small[j, i]
            if d <= 0.01:
                continue
            r = rmax * math.sqrt(d)                  # área proporcional a la oscuridad
            cx, cy = (i + 0.5) * S, (j + 0.5) * S
            box = (cx - r, cy - r, cx + r, cy + r)
            dm.ellipse(box, fill=255)
            if color_real:
                dc.ellipse(box, fill=tuple(int(v) for v in smallc[j, i]))

    def back(im, fill):
        im = im.crop((0, 0, rw * ss, rh * ss)).rotate(-angulo, Image.BICUBIC, expand=True, fillcolor=fill)
        mw, mh = im.size
        l, t = round((mw - W * ss) / 2), round((mh - H * ss) / 2)
        return im.crop((l, t, l + W * ss, t + H * ss)).resize((W, H), Image.LANCZOS)

    m = back(mask, 0)
    tinta_img = back(col, tinta) if color_real else Image.new("RGB", (W, H), tinta)
    if fondo is None:                                # transparente
        out = tinta_img.convert("RGBA")
        out.putalpha(m)
        return out
    return Image.composite(tinta_img, Image.new("RGB", (W, H), fondo), m)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada")
    ap.add_argument("salida")
    ap.add_argument("--modo", choices=["halftone", "bayer", "floyd", "atkinson", "pixel"], default="halftone")
    ap.add_argument("--paleta", help=f"nombre ({', '.join(PALETAS)}) o lista '#hex,#hex,...'")
    ap.add_argument("--color-real", action="store_true",
                    help="usa el color de la imagen (halftone) o el color más cercano de la paleta en RGB (resto de modos)")
    ap.add_argument("--celda", type=int, default=8, help="halftone: tamaño de celda en px (por defecto 8)")
    ap.add_argument("--angulo", type=float, default=45, help="halftone: ángulo de la rejilla (por defecto 45)")
    ap.add_argument("--tinta", type=hex2rgb, help="halftone: color de los puntos (por defecto el más oscuro de la paleta)")
    ap.add_argument("--fondo", help="halftone: color de fondo o 'transparente' (por defecto el más claro de la paleta)")
    ap.add_argument("--pixel", type=int, help="tamaño del píxel en la salida (por defecto 8 en pixel, 2 en tramados)")
    ap.add_argument("--matriz", type=int, choices=[2, 4, 8, 16], default=4, help="bayer: tamaño de la matriz")
    ap.add_argument("--colores", type=int, default=16, help="pixel sin --paleta: nº de colores de la paleta automática")
    ap.add_argument("--transparente", type=hex2rgb, help="color de la paleta que se vuelve transparente")
    ap.add_argument("--invertir", action="store_true", help="invierte luces y sombras (p. ej. puntos claros sobre fondo oscuro)")
    ap.add_argument("--ancho", type=int, help="redimensiona la entrada a este ancho antes de procesar")
    ap.add_argument("--contraste", type=float, default=1.0)
    ap.add_argument("--brillo", type=float, default=1.0)
    ap.add_argument("--gamma", type=float, default=1.0,
                    help="<1 aclara los medios tonos sin quemar las luces (objetos oscuros: 0.4-0.6); >1 los oscurece")
    a = ap.parse_args()

    src = ImageOps.exif_transpose(Image.open(a.entrada)).convert("RGBA")
    if a.ancho and a.ancho != src.width:
        src = src.resize((a.ancho, max(1, round(src.height * a.ancho / src.width))), Image.LANCZOS)
    alpha = src.getchannel("A")
    tiene_alpha = alpha.getextrema()[0] < 255
    crudo = src.convert("RGB")                       # colores sin mezclar con ningún fondo
    if a.contraste != 1: crudo = ImageEnhance.Contrast(crudo).enhance(a.contraste)
    if a.brillo != 1: crudo = ImageEnhance.Brightness(crudo).enhance(a.brillo)
    if a.gamma != 1: crudo = crudo.point(lambda v: round(255 * (v / 255) ** a.gamma))
    if a.invertir: crudo = ImageOps.invert(crudo)
    rgba = Image.merge("RGBA", (*crudo.split(), alpha))
    # Sobre blanco: lo transparente cuenta como "sin tinta" en el semitono
    rgb = Image.alpha_composite(Image.new("RGBA", src.size, (255, 255, 255, 255)), rgba).convert("RGB")
    W, H = rgb.size

    pal = paleta(a.paleta) if a.paleta else (None if a.modo == "pixel" else paleta("1bit"))

    if a.modo == "halftone":
        ps = sorted(pal, key=luma)
        tinta = a.tinta or ps[0]
        fondo = None if (a.fondo or "").lower() in ("transparente", "transparent") else (hex2rgb(a.fondo) if a.fondo else ps[-1])
        out = halftone(rgb, max(2, a.celda), a.angulo, tinta, fondo, a.color_real)
        if tiene_alpha:
            o = out.convert("RGBA")
            o.putalpha(Image.fromarray(np.minimum(np.asarray(o.getchannel("A")), np.asarray(alpha))))
            out = o
    else:
        px = max(1, a.pixel or DEFAULT_PIXEL[a.modo])
        ws = (max(1, W // px), max(1, H // px))
        if tiene_alpha:
            # Pillow reescala RGBA con alfa premultiplicado: los bordes conservan su color real
            # en vez de aclararse al mezclarse con el fondo blanco.
            small = (rgba.resize(ws, Image.BOX) if px > 1 else rgba).convert("RGB")
        else:
            small = rgb.resize(ws, Image.BOX) if px > 1 else rgb
        arr = np.asarray(small, dtype=np.float32)
        if a.modo == "pixel" and pal is None:
            q = small.quantize(colors=a.colores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
            res = np.asarray(q)
            pal_used = None
        elif a.modo == "pixel":
            res = np.array(pal, dtype=np.uint8)[nearest(arr, pal)]
            pal_used = pal
        elif a.color_real:
            if a.modo == "bayer":
                t = bayer(a.matriz)
                tt = np.tile(t, (ws[1] // a.matriz + 1, ws[0] // a.matriz + 1))[:ws[1], :ws[0]]
                spread = 255 / max(1, round(len(pal) ** (1 / 3)))
                idx = nearest(arr + ((tt - 0.5) * spread)[..., None], pal)
            elif a.modo == "floyd":
                pimg = Image.new("P", (1, 1))
                flat = [v for c in pal for v in c]
                pimg.putpalette(flat + flat[:3] * (256 - len(pal)))
                q = small.quantize(palette=pimg, dither=Image.Dither.FLOYDSTEINBERG).convert("RGB")
                idx = nearest(np.asarray(q, dtype=np.float32), pal)
            else:
                idx = difusion_color(arr, pal, ATKINSON)
            res = np.array(pal, dtype=np.uint8)[idx]
            pal_used = pal
        else:
            ps = sorted(pal, key=luma)
            v = niveles(np.asarray(small.convert("L"), dtype=np.float32) / 255, ps)
            if a.modo == "bayer":
                t = bayer(a.matriz)
                tt = np.tile(t, (ws[1] // a.matriz + 1, ws[0] // a.matriz + 1))[:ws[1], :ws[0]]
                idx = np.clip(np.floor(v + tt), 0, len(ps) - 1).astype(int)
            else:
                idx = difusion(v, len(ps), FLOYD if a.modo == "floyd" else ATKINSON)
            res = np.array(ps, dtype=np.uint8)[idx]
            pal_used = ps
        size = (ws[0] * px, ws[1] * px)
        out = Image.fromarray(res.astype(np.uint8), "RGB").resize(size, Image.NEAREST)
        al = None
        if a.transparente is not None:
            al = np.where((res == np.array(a.transparente)).all(-1), 0, 255).astype(np.uint8)
        if tiene_alpha:
            ain = (np.asarray(alpha.resize(ws, Image.BOX)) > 127).astype(np.uint8) * 255
            al = ain if al is None else np.minimum(al, ain)
        if al is not None:
            out = out.convert("RGBA")
            out.putalpha(Image.fromarray(al, "L").resize(size, Image.NEAREST))
        if a.transparente is not None and pal_used is not None and tuple(a.transparente) not in [tuple(c) for c in pal_used]:
            print(f"Aviso: {a.transparente} no está en la paleta; no se ha vuelto nada transparente.", file=sys.stderr)

    dst = Path(a.salida)
    dst.parent.mkdir(parents=True, exist_ok=True)
    ext = dst.suffix.lower()
    if ext == ".webp":
        out.save(dst, lossless=True, method=6)
    elif ext in (".jpg", ".jpeg"):
        print("Aviso: JPG emborrona el tramado; mejor PNG o WebP.", file=sys.stderr)
        out.convert("RGB").save(dst, quality=95)
    else:
        out.save(dst, optimize=True)
    print(f"{dst} · {out.width}×{out.height} · {a.modo} · {dst.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()

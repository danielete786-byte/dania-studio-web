"""Contornos de la tipografía Anton para el TEXTO EN 3D (print3d.tsx → <Text3D>): los pasa de public/fonts/anton.woff2 a
src/data/anton-glyphs.json, en formato SVG (eje Y hacia abajo), una sola vez.

Uso:  python3 src/tools/glyphs.py            (necesita: pip install fonttools brotli)
"""
import json
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
CHARS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜabcdefghijklmnñopqrstuvwxyzáéíóú0123456789.,:;¿?¡!%$€+-×·/()#ºª«»&'<>"

font = TTFont(os.path.join(ROOT, "public/fonts/anton.woff2"))
cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
out = {"em": font["head"].unitsPerEm, "cap": font["OS/2"].sCapHeight or 0, "glyphs": {}}
missing = []
for ch in CHARS:
    name = cmap.get(ord(ch))
    if not name:
        missing.append(ch)
        continue
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
    glyphs[name].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
    out["glyphs"][ch] = {"d": pen.getCommands(), "a": round(glyphs[name].width)}
path = os.path.join(ROOT, "src/data/anton-glyphs.json")
json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(out["glyphs"]), "glifos ·", os.path.getsize(path), "bytes · faltan:", "".join(missing) or "ninguno", "· em", out["em"], "cap", out["cap"])

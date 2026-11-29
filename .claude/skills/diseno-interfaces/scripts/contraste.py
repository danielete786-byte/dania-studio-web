#!/usr/bin/env python3
"""Relación de contraste WCAG 2.x entre pares de colores.

Uso:
    python3 contraste.py TEXTO FONDO [TEXTO FONDO ...]
    python3 contraste.py "#B8862B" "#FFFFFF" "#FFFFFF" "#0A1330"

Acepta #RGB, #RRGGBB y #RRGGBBAA (el alfa se mezcla sobre el fondo).
"""
import sys


def parse(h):
    h = h.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    if len(h) not in (6, 8):
        raise ValueError(f"Color no válido: #{h}")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
    return (r, g, b), a


def lum(rgb):
    def ch(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ratio(fg, bg):
    (f, a), (b, _) = parse(fg), parse(bg)
    f = tuple(round(fc * a + bc * (1 - a)) for fc, bc in zip(f, b))
    l1, l2 = sorted((lum(f), lum(b)), reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)


def main(args):
    if len(args) < 2 or len(args) % 2:
        print(__doc__)
        sys.exit(1)
    ok = lambda x: "sí" if x else "NO"
    for fg, bg in zip(args[::2], args[1::2]):
        r = ratio(fg, bg)
        print(f"{fg} sobre {bg}: {r:.2f}:1  | texto normal AA {ok(r >= 4.5)} · AAA {ok(r >= 7)}"
              f" | texto grande/iconos AA {ok(r >= 3)}")


if __name__ == "__main__":
    main(sys.argv[1:])

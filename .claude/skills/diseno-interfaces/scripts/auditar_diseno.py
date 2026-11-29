#!/usr/bin/env python3
"""Audita el sistema visual de una web: tipografías, tamaños, grosores, espaciados y colores.

Uso:
    python3 auditar_diseno.py src index.html tailwind.config.js [--json]

Recorre ficheros .tsx/.ts/.jsx/.js/.css/.scss/.html/.vue/.svelte/.astro y cuenta los valores
de diseño usados (clases de Tailwind y CSS). Imprime un informe con avisos de inconsistencia.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

EXTS = {".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs", ".css", ".scss", ".html", ".vue", ".svelte", ".astro"}
SKIP_DIRS = {"node_modules", "dist", "build", ".git", ".next", ".claude", "coverage"}

SIZE_UNITS = r"(?:px|rem|em|vw|vh|svh|%|ch)"
# Prefijo responsive/estado opcional (md:, hover:, ...) -> no debe ir pegado a una letra o guion.
B = r"(?<![\w-])"

TW_NAMED_SIZE = re.compile(B + r"text-(xs|sm|base|lg|xl|[2-9]xl)\b")
TW_ARB_SIZE = re.compile(B + r"text-\[((?:clamp|min|max|calc)\([^\]]*\)|[\d.]+" + SIZE_UNITS + r")\]")
CSS_SIZE = re.compile(r"font-size\s*:\s*([^;}\n]+)")

TW_WEIGHT = re.compile(B + r"font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b")
TW_ARB_WEIGHT = re.compile(B + r"font-\[(\d{3})\]")
CSS_WEIGHT = re.compile(r"font-weight\s*:\s*(\d{3}|bold|normal|lighter|bolder)")
WEIGHT_MAP = {"thin": 100, "extralight": 200, "light": 300, "normal": 400, "medium": 500,
              "semibold": 600, "bold": 700, "extrabold": 800, "black": 900}

CSS_FAMILY = re.compile(r"font-family\s*:\s*([^;}\n]+)")
TW_FAMILY_CFG = re.compile(r"fontFamily\s*:\s*\{([^}]*)\}", re.S)
GFONTS = re.compile(r"fonts\.googleapis\.com/css2?\?([^\"'\s>]+)")

TW_SPACING = re.compile(B + r"(-?(?:p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|gap-x|gap-y|space-x|space-y))-(\[[^\]]+\]|[\d.]+|px)\b")
TW_TRACKING = re.compile(B + r"tracking-(\[[^\]]+\]|tighter|tight|normal|wide|wider|widest)")
CSS_TRACKING = re.compile(r"letter-spacing\s*:\s*([^;}\n]+)")
TW_LEADING = re.compile(B + r"leading-(\[[^\]]+\]|none|tight|snug|normal|relaxed|loose|\d+)")
CSS_LEADING = re.compile(r"line-height\s*:\s*([^;}\n]+)")
CSS_TOKEN = re.compile(r"--[\w-]+\s*:\s*(#[0-9a-fA-F]{3,8})\b")
TW_SIZE_TOKEN = re.compile(r"['\"]?([\w-]+)['\"]?\s*:\s*\[?\s*['\"](\d+(?:\.\d+)?px)['\"]")
HEX = re.compile(r"#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
CSS_RADIUS = re.compile(r"border-radius\s*:\s*([^;}\n]+)")
RADIUS = re.compile(B + r"rounded(?:-[trblse]{1,2})?(?:-(\[[^\]]+\]|none|sm|md|lg|xl|2xl|3xl|full))?(?![\w-])")


def files_from(args):
    for a in args:
        p = Path(a)
        if p.is_file():
            yield p
        elif p.is_dir():
            for f in sorted(p.rglob("*")):
                if f.is_file() and f.suffix in EXTS and not (set(f.parts) & SKIP_DIRS):
                    yield f


def main(argv):
    as_json = "--json" in argv
    targets = [a for a in argv if not a.startswith("--")] or ["src"]
    c = {k: Counter() for k in ["sizes", "weights", "families", "spacing", "spacing_arbitrary",
                                "tracking", "leading", "colors", "radius", "tokens"]}
    # Tamaños en px que el proyecto declara como tokens de Tailwind (fontSize): 13px en CSS = text-xs, no un valor suelto
    px_token = {}
    for f in files_from(targets):
        t = f.read_text(errors="ignore")
        i = t.find("fontSize")
        if i >= 0:
            for name, px in TW_SIZE_TOKEN.findall(t[i:i + 2000]):
                px_token.setdefault(px, "text-" + name)
    where = {}
    n_files = 0
    for f in files_from(targets):
        n_files += 1
        t = f.read_text(errors="ignore")

        def add(key, val, src=f):
            val = val.strip()
            c[key][val] += 1
            where.setdefault((key, val), set()).add(str(src))

        for m in TW_NAMED_SIZE.finditer(t): add("sizes", "text-" + m.group(1))
        for m in TW_ARB_SIZE.finditer(t): add("sizes", m.group(1))
        for m in CSS_SIZE.finditer(t):
            v = m.group(1).strip()
            add("sizes", px_token.get(v, v))
        for m in TW_WEIGHT.finditer(t): add("weights", str(WEIGHT_MAP[m.group(1)]))
        for m in TW_ARB_WEIGHT.finditer(t): add("weights", m.group(1))
        for m in CSS_WEIGHT.finditer(t):
            w = m.group(1)
            add("weights", {"bold": "700", "normal": "400"}.get(w, w))
        for m in CSS_FAMILY.finditer(t):
            fam = m.group(1).split(",")[0].strip("'\" ")
            if not fam.startswith("var("):          # una referencia a un token no es otra familia
                add("families", fam)
        for m in TW_FAMILY_CFG.finditer(t):
            for fam in re.findall(r"\[\s*['\"]([^'\"]+)['\"]", m.group(1)): add("families", fam)
        for m in GFONTS.finditer(t):
            for fam in re.findall(r"family=([^:&]+)", m.group(1)): add("families", fam.replace("+", " "))
        for m in TW_SPACING.finditer(t):
            v = m.group(2)
            add("spacing_arbitrary" if v.startswith("[") else "spacing", f"{m.group(1)}-{v}")
        for m in TW_TRACKING.finditer(t): add("tracking", "tracking-" + m.group(1))
        for m in CSS_TRACKING.finditer(t): add("tracking", m.group(1))
        for m in TW_LEADING.finditer(t): add("leading", "leading-" + m.group(1))
        for m in CSS_LEADING.finditer(t): add("leading", m.group(1))
        tok = [(m.start(1), m.end(1)) for m in CSS_TOKEN.finditer(t)]
        for m in CSS_TOKEN.finditer(t): add("tokens", m.group(1).upper())
        for m in HEX.finditer(t):
            if not any(a <= m.start() < b for a, b in tok):   # las definiciones de tokens no son colores sueltos
                add("colors", m.group(0).upper())
        for m in RADIUS.finditer(t): add("radius", m.group(0))
        for m in CSS_RADIUS.finditer(t): add("radius", m.group(1))

    # Valores de espaciado distintos (sin prefijo de propiedad), para ver la escala real usada
    spacing_values = Counter()
    for k, n in c["spacing"].items():
        spacing_values[k.rsplit("-", 1)[1]] += n

    warnings = []
    fams = {f for f in c["families"] if f.lower() not in {"system-ui", "sans-serif", "serif", "inherit", "monospace"}}
    if len(fams) > 2: warnings.append(f"{len(fams)} familias tipográficas (recomendado: 2 como máximo): {', '.join(sorted(fams))}")
    if len(fams) == 1: warnings.append(f"Una sola familia ({next(iter(fams))}): valora una de titulares que contraste")
    if len(c["sizes"]) > 8: warnings.append(f"{len(c['sizes'])} tamaños de texto distintos (recomendado: 6-8 en una escala)")
    arb_sizes = [s for s in c["sizes"] if not s.startswith("text-")]
    if arb_sizes: warnings.append(f"{len(arb_sizes)} tamaños arbitrarios/CSS fuera de la escala de Tailwind: {', '.join(sorted(arb_sizes, key=_num))}")
    if len(c["weights"]) > 3: warnings.append(f"{len(c['weights'])} grosores distintos (recomendado: 3 como máximo): {', '.join(sorted(c['weights']))}")
    thin = [w for w in c["weights"] if w.isdigit() and int(w) <= 200]
    if thin: warnings.append(f"Grosores muy finos ({', '.join(thin)}): solo en tamaños ≥ 96 px y con buen contraste")
    if c["spacing_arbitrary"]: warnings.append(f"{sum(c['spacing_arbitrary'].values())} espaciados arbitrarios: {', '.join(sorted(c['spacing_arbitrary']))}")
    if len(spacing_values) > 20: warnings.append(f"{len(spacing_values)} valores de espaciado distintos: revisa si hay una escala clara")
    if len(c["colors"]) > 10: warnings.append(f"{len(c['colors'])} colores hex distintos fuera de los tokens (en ilustraciones SVG o shaders puede ser normal; en la interfaz, pásalos a tokens)")
    wide = [v for v in c["tracking"] if re.search(r"0?\.(2[6-9]|[3-9])\d*em", v)]
    if wide: warnings.append(f"Tracking muy abierto ({', '.join(wide)}): más de 0.25em se lee como letras sueltas")

    if as_json:
        print(json.dumps({"files": n_files, **{k: dict(v.most_common()) for k, v in c.items()},
                          "spacing_values": dict(spacing_values.most_common()), "warnings": warnings},
                         ensure_ascii=False, indent=2))
        return

    print(f"# Auditoría de diseño ({n_files} ficheros)\n")
    sections = [("Familias tipográficas", "families"), ("Tamaños de texto", "sizes"), ("Grosores", "weights"),
                ("Interlineado", "leading"), ("Tracking", "tracking"), ("Radios", "radius"), ("Tokens de color definidos", "tokens"), ("Colores hex fuera de tokens", "colors")]
    for title, key in sections:
        items = c[key].most_common() if key != "sizes" else sorted(c[key].items(), key=lambda kv: _num(kv[0]))
        print(f"## {title} ({len(c[key])} distintos)")
        print("  " + (", ".join(f"{k} ×{n}" for k, n in items) or "—") + "\n")
    print(f"## Escala de espaciado usada ({len(spacing_values)} valores)")
    print("  " + (", ".join(f"{k} ×{n}" for k, n in sorted(spacing_values.items(), key=lambda kv: _num(kv[0]))) or "—"))
    if c["spacing_arbitrary"]:
        print("  Arbitrarios: " + ", ".join(f"{k} ×{n}" for k, n in c["spacing_arbitrary"].most_common()))
    print("\n## Avisos")
    print("\n".join(f"- {w}" for w in warnings) if warnings else "- Sin avisos: el sistema parece coherente.")


def _num(s):
    named = {"text-xs": 12, "text-sm": 14, "text-base": 16, "text-lg": 18, "text-xl": 20, "px": 0.25}
    if s in named: return named[s]
    m = re.match(r"text-(\d)xl", s)
    if m: return {2: 24, 3: 30, 4: 36, 5: 48, 6: 60, 7: 72, 8: 96, 9: 128}[int(m.group(1))]
    m = re.search(r"[\d.]+", s)
    return float(m.group(0)) if m else 1e9


if __name__ == "__main__":
    main(sys.argv[1:])

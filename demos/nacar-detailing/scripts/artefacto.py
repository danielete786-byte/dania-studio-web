#!/usr/bin/env python3
"""Convierte dist/ en una página publicable como Artifact: sin <html>/<head>/<body> propios, CSS en línea
y el JS y los recursos como archivos al lado. Uso: python3 scripts/artefacto.py (desde la carpeta de la demo)"""
import re
import shutil
from pathlib import Path

raiz = Path(__file__).resolve().parent.parent
dist, out = raiz / "dist", raiz / "artifact"
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(dist, out, ignore=shutil.ignore_patterns("index.html", "*.css"))
html = (dist / "index.html").read_text()
css = "".join((dist / "assets" / Path(h).name).read_text() for h in re.findall(r'href="\./assets/([^"]+\.css)"', html))
js = re.findall(r'<script type="module" crossorigin src="(\./assets/[^"]+\.js)"', html)
pagina = f"""<title>NÁCAR Detailing</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Taller ficticio de detailing de coches de lujo con triple espuma de colores (demo).">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..600&family=Instrument+Serif:ital@0;1&display=swap">
<style>{css}</style>
<div id="root"></div>
{''.join(f'<script type="module" src="{j}"></script>' for j in js)}
"""
(out / "index.html").write_text(pagina)
for f in sorted(out.rglob("*")):
    if f.is_file():
        print(f"{f.relative_to(out)}  {f.stat().st_size // 1024} KB")

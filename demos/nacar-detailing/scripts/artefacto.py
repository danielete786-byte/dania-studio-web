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

# Los artefactos no sirven .glb: el coche 3D se publica como glTF en JSON con el binario incrustado
# (base64) y la portada se apunta a ese archivo. GLTFLoader distingue el formato por el contenido.
glb = out / "modelos" / "coche-concepto.glb"
if glb.exists():
    import base64, json, struct
    datos = glb.read_bytes()
    largo = struct.unpack("<I", datos[12:16])[0]
    gltf = json.loads(datos[20:20 + largo])
    binario = datos[20 + largo + 8:20 + largo + 8 + gltf["buffers"][0]["byteLength"]]
    gltf["buffers"][0]["uri"] = "data:application/octet-stream;base64," + base64.b64encode(binario).decode()
    (glb.parent / "coche-concepto.gltf.json").write_text(json.dumps(gltf, separators=(",", ":")))
    glb.unlink()
    for js in (out / "assets").glob("index-*.js"):
        texto = js.read_text()
        assert "./modelos/coche-concepto.glb" in texto, "no encuentro la URL del modelo en el JS"
        js.write_text(texto.replace("./modelos/coche-concepto.glb", "./modelos/coche-concepto.gltf.json"))
for f in sorted(out.rglob("*")):
    if f.is_file():
        print(f"{f.relative_to(out)}  {f.stat().st_size // 1024} KB")

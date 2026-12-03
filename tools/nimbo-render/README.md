# NIMBO · renders

Scripts de Blender (Cycles) que generan todas las imágenes de `/nimbo/`:
la panorámica 8K de la oficina de la planta 87, su mapa de profundidad y las cinco torres.
Todo es geometría procedural: no hay modelos ni texturas externas.

| Script | Qué hace |
| --- | --- |
| `interior.py` | Oficina de la planta 87 como panorámica equirectangular (±55° de latitud). Con `--depth` saca la distancia a cámara (÷40 m, sRGB) que la web usa para dar volumen a la esfera. |
| `exterior.py` | Una torre por `--scene`: `helice`, `prisma`, `aguja`, `anillos`, `gemelas`. Guarda EXR y PNG con bloom en luz lineal. |
| `common.py` | Materiales, ciudad, cielo y utilidades compartidas. |
| `make_screen.py` | Textura del videowall (gemelo digital de la torre). |
| `post.py` | Vuelve a revelar un EXR con otra exposición, look o bloom sin re-renderizar. |
| `export_web.py` | Convierte los renders en los WebP/PNG/JPG de `public/nimbo/img/`. |

## Uso

Necesitas Python 3.11 con `bpy` (el módulo de Blender) y otro Python con Pillow:

    python3.11 -m venv .venv && .venv/bin/pip install bpy==5.0.1
    BPY_PYTHON=.venv/bin/python ./render-all.sh

En una CPU de 4 núcleos la panorámica 8K tarda alrededor de una hora y cada torre unos 20 minutos.
Para probar encuadres rápido, baja la resolución y las muestras:

    .venv/bin/python exterior.py --scene prisma --w 960 --h 540 --samples 8 --out out/prueba.png
    .venv/bin/python interior.py --persp 180 --w 1280 --h 720 --samples 16 --out out/oficina.png

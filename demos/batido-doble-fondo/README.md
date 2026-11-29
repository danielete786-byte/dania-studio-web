# Doble Fondo · vídeo de presentación

Vídeo vertical (1080×1920, 30 fps, 15 s, en bucle) de un batido **ficticio** de chocolate con café, hecho con Remotion
y las skills del repo.

    npm install
    REMOTION_CHROME=/ruta/a/chrome-headless-shell npx remotion render src/index.ts DobleFondo out/doble-fondo.mp4 --crf=18
    npx remotion studio            # para editarlo viendo los cambios

Sin `REMOTION_CHROME`, Remotion descarga su propio navegador. Los textos (nombre, precio, sabor) son props de la composición.

| Skill | Dónde se usa |
|---|---|
| motion-graphics-remotion | Estructura, gancho en el fotograma 0, cortes cada 1,5-3 s, zonas seguras, bucle sin costura, verificación por fotogramas |
| diseno-interfaces | Tokens en `src/tema.ts` (2 familias, 3 grosores, 1 acento), contraste comprobado |
| animar-disenos | Nata fundida con filtro goo (receta 10), sirope que se dibuja (9), brillo en el cristal (8); `video_web.sh` para la versión web |
| fondos-web | Malla de degradados, grano por fotograma y velo inferior para las palabras (`src/Fondo.tsx`) |
| maquetas-3d | Plano de producto: luz de recorte azul, bokeh como profundidad de campo, sombra de contacto |
| efectos-dither | Cacao en semitono sobre la nata y póster final con `dither.py --modo halftone --color-real` |

Escenas: gancho «¿Chocolate o café?» → «Los dos.» → llenado por capas → héroe → póster con precio.

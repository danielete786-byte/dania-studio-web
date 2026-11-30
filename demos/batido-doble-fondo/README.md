# Doble Fondo · vídeo de presentación

Vídeo vertical (1080×1920, 30 fps, 16 s, en bucle, con música y efectos) de un batido **ficticio** de chocolate con café, hecho con Remotion
y las skills del repo.

    npm install
    python3 scripts/sonido.py public/audio                                   # música y efectos (solo numpy)
    REMOTION_CHROME=/ruta/a/chrome-headless-shell npx remotion render src/index.ts DobleFondo out/render.mp4 --crf=18 --audio-bitrate=192k
    bash scripts/masterizar.sh out/render.mp4 out/doble-fondo.mp4             # audio a -14 LUFS
    npx remotion studio                                                      # para editarlo viendo los cambios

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

**Ritmo y sonido.** Todo va sobre una rejilla de 120 BPM (1 pulso = 15 fotogramas): los cortes y golpes caen en pulso.
La música (lo-fi, Fmaj7 · Em7 · Dm7 · Cmaj7) dura 8 compases = 16 s, igual que el vídeo, así que también cierra el bucle.
El primer compás suena filtrado y la batería entra en «Los dos.». Los efectos (chorro, nata, hielo, golpes de aire,
pegatina) se sintetizan en `scripts/sonido.py`, sin bancos de sonido ni licencias de terceros.
La mezcla está pensada para el altavoz del móvil: el bajo lleva armónicos para oírse aunque el altavoz no dé graves.
La versión web de `entrega/` va sin sonido a propósito: es un bucle de fondo con autoplay silenciado.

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

## Anuncio con imágenes reales y voz (`DobleFondoReal`, 17 s)

Locución masculina en español con energía, subtítulos palabra a palabra e imágenes reales.

| Pieza | Origen | Licencia |
|---|---|---|
| Fotos del batido (`public/fotos/cafeteria-…`, `ficha-…`) | Aportadas por el cliente | Del cliente |
| Clips de onzas de chocolate, granos, batidora, espresso, nata y cortina | [Mixkit](https://mixkit.co) (IDs en `scripts/descargar_clips.sh`) | Mixkit Stock Video Free License: uso comercial sin atribución; no se suben al repo |
| Voz (`public/audio/voz.wav`) | [Piper](https://github.com/OHF-Voice/piper1-gpl), voz `es_ES-davefx-medium` | Conjunto de datos CC0 |
| Tiempos de cada palabra (`src/real/voz.json`) | faster-whisper `small`, alineado con el guion | — |
| Música y efectos | `scripts/sonido.py` (`COMPASES=9` → 18 s) | Propios |

    bash scripts/descargar_clips.sh && python3 scripts/preparar_clips.py origen/mixkit public/clips
    REMOTION_CHROME=… npx remotion render src/index.ts DobleFondoReal out/render-real.mp4 --crf=18 --audio-bitrate=192k
    bash scripts/masterizar.sh out/render-real.mp4 out/doble-fondo-anuncio.mp4

Guion (`origen/voz/guion.txt` al regenerarlo): «¿Chocolate o café? ¿Y por qué no los dos? Te presento Doble Fondo. Abajo,
chocolate al setenta por ciento. Arriba, un espresso doble. Y encima, nata montada con cacao. ¡Frío, cremoso e intenso!
Doble Fondo, por solo cuatro cincuenta. ¡Pídelo bien frío!». Voz: `piper -m es_ES-davefx-medium.onnx --length-scale 0.8
--noise-scale 0.8 --noise-w-scale 0.9 --sentence-silence 0.1`, más ecualización y compresión de locución con ffmpeg.
La voz queda 15 dB por encima de la música (20 dB en la banda del habla).

**Reglas de nitidez** (la primera versión tenía planos borrosos porque se ampliaban demasiado):
- Las fotos (2730×1536) nunca pasan de 1,45× (`ZOOM_MAX` en `src/real/Real.tsx`).
- El vídeo de archivo (1920×1080) nunca se amplía: va recortado a resolución nativa en paneles (pantalla partida 1080×960,
  panel de ingredientes 1080×860) o reducido en tarjetas. Ver `scripts/preparar_clips.py`.
- Comprobación: varianza del laplaciano por plano; todos los planos por encima de 60.

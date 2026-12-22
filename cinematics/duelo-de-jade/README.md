# Duelo de Jade · cortometraje generado con código

Dos dragones chinos verdes —uno de jade y otro de musgo oscuro— se disputan la perla celeste sobre un mar de
nubes en plena tormenta. 64 segundos, 22 planos, banda sonora original. **Todo sale de este código**: geometría,
texturas de los dragones, sombreadores, coreografía, cámaras, posproducción, música y efectos de sonido. Lo único
externo son dos tipografías libres (OFL) recortadas a los caracteres del título y cuatro fotografías de roca de
dominio público (Poly Haven, CC0) para los picos.

| Formato | Valor |
| --- | --- |
| Vídeo | 1920×1080, 24 fps, imagen panorámica 2,39:1 con bandas negras, H.264 |
| Audio | estéreo 48 kHz, AAC, −14,7 LUFS |
| Duración | 64 s (32 compases a 120 ppm; los cortes caen en los pulsos) |

## Cómo se hace

- **Escena** (`src/`, three.js): cielo de tormenta con claro de nubes, mar de nubes, picos kársticos, niebla
  atmosférica con dispersión del sol, nubes en bocanadas, lluvia, rayos, chispas, onda expansiva y la perla.
- **Dragones** (`src/dragon.js`, `src/tubes.js`, `src/textures.js`): cuerpo tubular a lo largo de una pista
  (como un tren sobre raíles), escamas irregulares y placas ventrales procedurales con moteado, cabeza esculpida,
  cuernos, bigotes, púas dorsales, garras y ojos con iris en rendija; boca, mandíbula y garganta animadas.
  La piel usa un modelo físico con dispersión subsuperficial aproximada (luz que envuelve el terminador),
  translucidez a contraluz en púas y pelo, y oclusión de contacto calculada en cada fotograma donde los cuerpos
  se enroscan o se tocan. Las crines son ~1.100 pelos finos agrupados en mechones, con brillo anisótropo
  (Kajiya-Kay) e inercia.
- **Roca** (`src/environment.js`, `textures/`): fotografías de roca (albedo, normal, oclusión/rugosidad)
  proyectadas en triplanar en espacio mundo, sin costuras ni estiramientos, con liquen en repisas y cimas.
- **Dirección** (`src/shots.js`, `src/director.js`): 22 planos con su cámara, cámara lenta, efecto vértigo,
  temblores, profundidad de campo y eventos (rayos, golpes, rugidos…).
- **Imagen** (`src/main.js`, `src/post.js`): cada fotograma promedia 8 submuestras con obturador de 180°
  (desenfoque de movimiento real), antialiasing y desenfoque de lente; después bloom, destello anamórfico,
  rayos de luz, etalonaje ACES, viñeta, aberración cromática y grano.
- **Banda sonora** (`audio/soundtrack.py`, numpy + scipy): taikos, shime, gong, platos, guzheng, erhu, dizi,
  cuerdas, metales y coro sintetizados; rugidos, truenos (con retardo tras cada rayo), ráfagas, golpes,
  chispas, viento y lluvia colocados con el guion temporal exportado del director (`audio/timeline.json`).

## Uso

Desde esta carpeta (`cinematics/duelo-de-jade`), con las dependencias del repositorio instaladas
(`npm install` en la raíz) y Playwright con Chromium (`npm i -D playwright && npx playwright install chromium`):

```bash
node tools/server.mjs                      # vista previa en http://127.0.0.1:8123/cinematics/duelo-de-jade/
node tools/stills.mjs --pershot 3 --sheet out/hoja.png   # fotogramas de control por plano
node tools/render.mjs --workers 4          # render final por bloques (reanudable); --gpu si hay GPU
node tools/export-timeline.mjs             # guion temporal → audio/timeline.json
python3 audio/soundtrack.py                # banda sonora → out/soundtrack.wav
node tools/encode.mjs                      # MP4 final (máster + versión web) y póster
```

Sin GPU (SwiftShader en CPU, 4 núcleos) el render completo tarda alrededor de hora y media; con GPU va mucho más
rápido.
Para rehacer un plano basta con borrar sus bloques de `out/render/chunks/` y volver a lanzar el render.

## Planos

| # | Plano | Tiempo |
| --- | --- | --- |
| S01 | Apertura: el dragón de jade rodea la perla entre los picos | 0–4 s |
| S02 | Macro de escamas | 4–7 s |
| S03 | Contrapicado | 7–10 s |
| S04 | El ojo se abre | 10–12 s |
| S05 | El dragón de musgo revienta el mar de nubes | 12–15 s |
| S06 | Órbita: se miden alrededor de la perla | 15–19 s |
| S07–S08 | Rugidos | 19–23 s |
| S09–S10 | Embestida y choque | 23–26,5 s |
| S11–S12 | Persecución alrededor de un pico | 26,5–31 s |
| S13–S15 | Doble espiral, dentro de la espiral y cenital | 31–39 s |
| S16 | El mordisco | 39–42 s |
| S17 | La tormenta (plano general) | 42–46 s |
| S18 | Picado en cámara lenta | 46–50 s |
| S19 | Impacto | 50–51,5 s |
| S20 | Victoria del dragón de jade | 51,5–55 s |
| S21 | Ascenso hacia el claro | 55–59 s |
| S22 | Título | 59–64 s |

## Licencias

- Código: el del repositorio.
- Tipografías: Ma Shan Zheng y Cinzel, SIL Open Font License (`fonts/OFL-*.txt`).
- Texturas de roca (`textures/`): «Cliff Side» (James Ray Cock, Dario Barresi y Jenelle van Heerden) y
  «Lichen Rock» (Rico Cilliers), de [Poly Haven](https://polyhaven.com), dominio público
  ([CC0](https://polyhaven.com/license)); recomprimidas a 1K.

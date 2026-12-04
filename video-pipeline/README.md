# Vídeos «Te lo cuento en menos de un minuto»

Sistema para producir **vídeos verticales de noticias de última hora** (1080×1920, 30 fps, **≤ 35 s**) con motion graphics hechos en código (Remotion), **voz masculina en español** (siempre la misma, clonada de `tts/voice/ref.wav`) y subtítulos palabra a palabra.

Dos categorías diarias:

| Categoría | Hora de entrega (Madrid) | Acento (`remotion/src/theme.ts`) | Etiqueta de la barra |
|---|---|---|---|
| Inteligencia artificial | 9:00 | azul `#0B84F3` / `#5CC2FF` | `NOTICIA IA` |
| Videojuegos | 19:00 | rosa `#FF2E88` / `#FF8FC2` | `VIDEOJUEGOS` |

(Si la noticia va de una empresa con color de marca muy reconocible —p. ej. Nvidia verde `#76B900`/`#A6F23A`— se puede usar ese color.)

## Estructura

```
setup.sh      instala Python (Qwen3-TTS + Whisper), descarga modelos y hace npm ci  (~10-15 min, idempotente)
voice.sh      locución 2 tomas/frase -> mejor toma -> voz masterizada + tiempos por palabra + música
still.sh      hoja de contacto de fotogramas para revisar (remotion/out/sheet.jpg)
render.sh     render final + audio a -14 LUFS + subtítulos .srt
tts/          gen.py, assemble.py, numwords.py, fix_timeline.py, audio_fx.py, make_srt.py, voice/ref.wav
remotion/     plantilla: src/scenes.tsx (la historia), src/news.tsx (piezas comunes), src/fx.tsx (kit del estilo v2), src/theme.ts (color)
remotion/examples/   escenas de vídeos ya hechos; el modelo del estilo v2 es mh-wilds-switch2-v2-scenes.tsx
stories/      una carpeta por vídeo (no se suben a git, salvo el ejemplo)
```

## Procedimiento completo (lo que hace cada sesión programada)

### 0. Preparar
```bash
cd video-pipeline
./setup.sh > /tmp/setup.log 2>&1 &     # en segundo plano; mientras, investiga
```

### 1. Investigar la noticia (WebSearch)
- Noticia de **las últimas 24 horas** de la categoría. Elige **la más importante**, no la más llamativa.
- **Verifícala con al menos 2 medios fiables** (agencias, medios generalistas o especializados serios, comunicados oficiales). Los agregadores y blogs sirven solo como pista.
- Rumores, filtraciones y acusaciones: o se descartan o se dicen como tales («según…», «supuestas…»). Nada de inventar cifras.
- Si no hay nada sólido de hoy, usa la noticia verificada más importante de los últimos 2-3 días y dilo en el mensaje de entrega.
- Apunta las URLs de las fuentes: van en el mensaje final.

### 2. Guion → `stories/AAAA-MM-DD-<ia|videojuegos>/script.json`
```json
{
  "segments": [
    {"id": "hook",   "gap": 0.3,  "text": "La noticia entera en una frase con gancho."},
    {"id": "lema",   "gap": 0.4,  "text": "Te lo cuento en menos de un minuto."},
    {"id": "bloque1","gap": 0.35, "text": "Contexto: qué ha pasado y por qué importa."},
    {"id": "bloque2","gap": 0.35, "text": "Dato o cifra clave."},
    {"id": "bloque3","gap": 0.4,  "text": "Consecuencia o lo que viene ahora."},
    {"id": "cierre", "gap": 0.0,  "text": "¿Pregunta al espectador? Te leo en comentarios."}
  ],
  "display": [
    {"spoken": "veintitrés por ciento", "display": "23%"},
    {"spoken": "Juang", "display": "Huang"}
  ]
}
```
Reglas:
- **Siempre**: primero la noticia (`hook`) y después, literal, **«Te lo cuento en menos de un minuto.»** (`lema`). Cierre con pregunta + «Te leo en comentarios.»
- **Máximo 35 s** en total ≈ **80-90 palabras** (la voz va a ~3,1 palabras/s más pausas).
- Cifras **escritas en palabras** en `text` y con su forma en cifras en `display` (para los subtítulos).
- Nombres extranjeros que la voz pueda pronunciar mal: escríbelos como suenan («Juang») y corrígelos en `display`.
- Evita siglas que suenan raras en voz alta (mejor «jefe» o «consejero delegado» que «CEO»).
- Español de España, tono cercano y directo.

### 3. Voz
```bash
./voice.sh stories/<carpeta>      # ~8-10 min
```
Revisa la salida: cada toma muestra `sim` (fidelidad según Whisper) y la transcripción.
- Si un nombre sale mal transcrito de forma que suena mal, reescríbelo y regenera solo ese bloque:
  `HF_HUB_OFFLINE=1 ~/.video-venv/bin/python tts/gen.py stories/<carpeta> 2 <id>` y vuelve a lanzar `./voice.sh`… o solo
  `~/.video-venv/bin/python tts/assemble.py stories/<carpeta> remotion` y `tts/audio_fx.py`.
- `sim` baja un poco cuando Whisper escribe cifras: mira la transcripción, no solo el número.
- `TOTAL` debe ser **≤ 35 s**. Si te pasas, recorta el guion.

### 4. Escenas → `remotion/src/scenes.tsx` (+ `theme.ts`)
- Pon el color de la categoría en `remotion/src/theme.ts`.
- Reescribe `scenes.tsx`: **una escena por bloque del guion**, exporta `SCENES` (orden y `firstSeg` = id del bloque), `SfxCues` y **`Thumbnail`** (la miniatura).
- Reutiliza `news.tsx`: `TechBackdrop`, `NewsBar`, `HookBadge` («ÚLTIMA HORA»), `Lema` (cronómetro, úsalo tal cual), `Poll` (cierre Sí/No), `Counter`, `CodeWindow`.
- Y `components.tsx`: `MaskLine` (titulares), `Chip`, `Stamp` (sellos), `Hand`, `punch`, `useShake`; `art.tsx`: ilustraciones SVG.
- **Sigue el [Estilo v2](#estilo-v2-obligatorio-en-todos-los-vídeos)**: copia la estructura de `remotion/examples/mh-wilds-switch2-v2-scenes.tsx` y usa el kit `fx.tsx` (cortes entre escenas, `MetalText`, `Slam`, `Shockwave`, `Sparks`, `Embers`, `Sfx`…).
- Sincroniza todo con la voz: `wordF("<idBloque>", "palabra", startMs)` devuelve el fotograma de esa palabra dentro de la escena.

Reglas de diseño:
- Lienzo 1080×1920. Márgenes laterales 80 px. Arriba: barra en y≈110; el contenido va de y≈230 a **y≈1250**.
- **Nada entre y=1290 y el final** salvo los subtítulos (los pone `Video.tsx`); los ~320 px de abajo los tapa la interfaz de TikTok.
- Titulares en Anton: cada letra ocupa ~0,5 × tamaño → una línea de 120 px admite ~15 caracteres. Parte las líneas largas.
- Un elemento protagonista por escena; algo pasa cada 1-2 s (entra, se une, se voltea, se sella, tiembla), siempre con su efecto de sonido.
- Primer fotograma con texto ya visible (gancho inmediato).
- **Logos reales**: usa `BrandLogo` de `news.tsx` (`<BrandLogo slug="spotify" size={120} />`), que tira del paquete `simple-icons`. Solo para identificar a las empresas de la noticia: sin deformarlos ni sugerir patrocinio. Si la marca no está en el paquete (p. ej. Xbox, Nintendo, OpenAI, Microsoft, Amazon, Capcom), `BrandLogo` muestra el nombre escrito. Comprueba el slug con `node -e 'const si=require("simple-icons");console.log(Object.values(si).find(i=>i.slug==="SLUG"))'`.
- **Imágenes reales**: siempre que la empresa protagonista tenga imágenes oficiales de prensa en un host permitido del entorno (Rockstar, Nintendo, Capcom, Take-Two, The Game Awards…), úsalas con `Bg` (en `remotion/public/img/`, no se suben a git) integradas en el mundo del estilo v2 (en una pantalla, una carta o una capa con parallax), no como fondo plano, y cita la fuente en el cierre. Nunca fotos de medios de comunicación ni capturas de otras webs o vídeos.
- Citas de redes sociales: como cita traducida y atribuida, **nunca imitando la interfaz** de la red social.
- Gráficos aproximados: indícalo en pantalla («gráfico ilustrativo»).

**Miniatura (`Thumbnail`)**: portada estática 1080×1920 para TikTok. Titular enorme de 2 palabras (Anton 250-300 px), la cifra o dato más llamativo, la ilustración protagonista y una etiqueta «ÚLTIMA HORA». Todo lo importante dentro de la franja central **y 240-1680** (en el perfil de TikTok la portada se recorta a 3:4). Sin animaciones (es un solo fotograma). Modelo: `Thumbnail` en `remotion/examples/mh-wilds-switch2-v2-scenes.tsx` (mundo + titular `MetalText` con `SlashMark` + objeto protagonista + cinta amarilla con el dato + chip).

### 5. Revisar antes de renderizar
```bash
./still.sh 0 60 150 300 450 600 750 900      # elige fotogramas de cada escena y de los momentos clave
```
Incluye cada corte entre escenas (fotogramas `sceneF(id)` −1, +4, +8 y +14) y el último fotograma. Abre `remotion/out/sheet.jpg` (herramienta Read) y corrige: texto que se sale, solapes, cosas tapadas por los subtítulos, escenas vacías demasiado tiempo.

### 6. Render
```bash
./render.sh stories/<carpeta> <Nombre-Del-Video>
```
Deja `stories/<carpeta>/<Nombre>.mp4`, `.srt` y `<Nombre>-miniatura.jpg`. Comprueba que la duración es ≤ 35 s y mira la miniatura con Read.

### 7. Entregar (no se publica nada automáticamente)
Con **SendUserFile** (status `proactive`) envía el `.mp4`, el `.srt` y la **miniatura** `.jpg`. En el mensaje, en español:
1. La noticia en 2-3 líneas + **fuentes con enlace**.
2. **TikTok**: título, descripción y 6-10 hashtags.
3. **X**: un texto de ≤ 280 caracteres con 2-3 hashtags.
4. Recordatorio: «Añade la canción de tendencia desde la app de TikTok y activa la etiqueta *Contenido generado por IA*».
5. Cualquier duda sobre la noticia (dato sin confirmar, cifra que cambia rápido).

No hagas commit de los vídeos ni de `stories/`.

## Estilo v2 (obligatorio en todos los vídeos)

Desde el 4 dic 2026 **todos los vídeos (IA y videojuegos)** siguen el estilo del de Monster Hunter Wilds, que el usuario aprobó: *«así están durísimos los vídeos, mantén esta forma de hacerlos»*. Modelo completo: `remotion/examples/mh-wilds-switch2-v2-scenes.tsx`. Efectos genéricos: `remotion/src/fx.tsx` (toman el color de acento de `theme.ts`: el corte es rosa en videojuegos y azul en IA, donde se lee como un corte láser). Producción: ~30 min.

1. **Mundo propio con profundidad, nunca un fondo plano.** Dibuja en SVG un escenario del tema de la noticia y muévelo en parallax: 3-4 capas (`ridge` para siluetas) desplazadas a 0,08 / 0,2 / 0,45 / 0,9 × fotograma, una luz (sol o foco con rayos `repeating-conic-gradient` + máscara radial), partículas (`Embers`, con `palette` en el color de la categoría) y una capa oscura que cambia por escena (`dark`) para que el texto se lea. Ideas: atardecer salvaje para un juego de caza; ciudad de neón, centro de datos o circuito para IA; estadio, galaxia, carretera…
2. **Gancho que rompe la pantalla (0-4 s).** Titular ya visible en el fotograma 0 (`Slam` con `at` negativo): la pantalla se rasga (`tearClip` + `SlashStrokes`) y el titular cae en `MetalText`. En la palabra clave: `Shockwave` + `Sparks` + `WhiteFlash` + `useShake`/`punch` + separación cromática (`split`). Luego, un objeto protagonista animado que cuenta la noticia (la consola que se enciende, instala el juego y muestra «¡A CAZAR!») y un remate con `Starburst` + `Slam` («¡SALE HOY!»).
3. **Lema**: el mundo oscurecido, `SpeedLines`, un cronómetro con brillo y «MENOS DE 1 MINUTO» con `Slam` y chispas.
4. **Corte entre TODAS las escenas**: en `SCENES`, desde la 2.ª escena, `Enter: makeSlashEnter(±1)` alternando la dirección, `overlap: TEAR` y `sfx: null`; el sonido `slash` va en `SfxCues` en `sceneF(id) - 1`.
5. **Una metáfora visual por escena**, sincronizada palabra a palabra con `wordF`: una sala que se llena (4/4), un radar que encuentra dispositivos, cartas que se voltean, una ruta que se dibuja, un contador… Algo pasa cada 1-2 s, siempre con su sonido.
6. **2 efectos gta-fx traducidos al español en cada vídeo** (sección siguiente): un título de misión o rótulo en el dato principal (`45-objective-line` variant 1 «NUEVA MISIÓN · …», `11-news-chyron`, `26-stat-counter`) y el sello `40-leak-stamp` sobre la afirmación oficial («CONFIRMADO · Fuente: <quién> · <fecha real del comunicado>»; «RUMOR» si lo es). Acortados a 2,3-5 s y sin tapar los subtítulos ni el protagonista.
7. **Cierre interactivo**: la pregunta con `MaskLine`, botones SÍ/NO con un toque animado que pulsa uno (onda + chispas + check), «TE LEO EN COMENTARIOS» con `Slam`, `CommentBubble` con burbujas y las fuentes al pie (y≈1236).
8. **Sonido en cada evento** con `Sfx`: `boom`, `slash`, `roar`, `impact`, `whoosh`, `pop`, `ding`, `lock`, `stamp`, `shimmer`, `tick` (sintetizados por `tts/audio_fx.py`), a volumen 0,25-0,5: siempre por debajo de la voz.
9. **Miniatura a juego**: el mismo mundo + titular `MetalText` con `SlashMark` + el objeto protagonista + cinta amarilla con el dato + chip.
10. **Cero datos inventados para lucir un efecto**: si no hay cifra, el contador muestra «+» o un icono; la fecha de un sello es la del comunicado; sin logo en simple-icons → nombre escrito.
11. **Revisión y archivo**: hojas de contacto de cada escena y de cada corte antes de `./render.sh`; después copia el `scenes.tsx` final a `remotion/examples/<slug>-scenes.tsx` y súbelo con el guion.

## Efectos estilo GTA (en todos los vídeos)

`gta-fx/` contiene los 50 efectos verticales de la librería [echris6/gta-components](https://github.com/echris6/gta-components) (código MIT, fuentes OFL; ver `gta-fx/LICENSE`). **No se incluyen** los 76 componentes de formato largo porque traen fotogramas de GTA V (propiedad de Rockstar), ni los clips de muestra: los efectos se usan como **capas transparentes** encima de nuestras escenas.

```bash
./gta-fx.sh list                                               # catálogo
./gta-fx.sh prepare 40-leak-stamp stories/<carpeta>/fx/sello   # copia editable
#   edita stories/<carpeta>/fx/sello/index.html: los textos están en inglés en el bloque CONFIG -> tradúcelos
./gta-fx.sh render stories/<carpeta>/fx/sello confirmado '{"variant":"1"}'   # -> remotion/public/fx/confirmado.webm (~40-70 s)
```
En `scenes.tsx`: `<GtaFx name="confirmado" from={wordF("bloque", "palabra", startMs)} />` dentro de la escena (de `news.tsx`); muévelo con `style={{ translate: "0 -110px" }}` si choca con el protagonista.
Vista previa: `cd remotion && npx remotion still FxPreview out/fx.png --frame=60 --props='{"name":"confirmado"}'`.

Los más útiles para noticias: `40-leak-stamp` (RUMOR / CONFIRMADO, variant 0/1), `45-objective-line` (variant 1 = título de misión), `08-wanted-level`, `09-wasted-stamp`, `10-mission-passed`, `11-news-chyron`, `12-location-card`, `26-stat-counter`, `46-cash-counter`, `07-release-countdown`, `44-minimap`, `45-objective-line`, `29-poll-card`, `24-versus-card`, `34-time-skip`.
Reglas: traduce siempre los textos al español; usa 2 efectos por vídeo y que no tapen los subtítulos (y ≥ 1290); **no uses** `33-social-frame` ni `38-post-card` (imitan redes sociales). Duración típica de un efecto: 5-7 s; acórtalo a 2,3-5 s editando `timing` en el CONFIG y todos los `data-duration` del HTML antes de renderizarlo.

## Notas técnicas
- Voz: Qwen3-TTS 1.7B (Apache-2.0) en CPU, voz diseñada una vez y clonada desde `tts/voice/ref.wav` para que sea siempre la misma. ~40 s de cómputo por frase.
- Subtítulos: Whisper large-v3 alinea las palabras reales; `assemble.py` convierte cifras y aplica `display`.
- Música y efectos: sintetizados por `tts/audio_fx.py` (sin derechos de terceros).
- Navegador para renderizar: `/opt/pw-browsers/...chrome-headless-shell` (preinstalado; configurado en `remotion.config.ts`).
- `HF_HUB_DISABLE_XET=1` es necesario para descargar modelos en este entorno.

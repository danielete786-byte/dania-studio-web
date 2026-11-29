---
name: efectos-dither
description: "Efectos gráficos de tramado para webs (lo que el vídeo atribuye a «Ditther»/«Dither»): semitonos (halftone, puntos que recrean luces y sombras), dithering ordenado y por difusión de error, pixel art, estética 1-bit o retro, grano, glitch y distorsiones. Genera imágenes con un script o efectos en vivo con shaders de three.js/WebGL y CSS. Úsala cuando el usuario pida semitonos, trama de puntos, «efecto retro», «pixelado», «tipo periódico/cómic», «glitch», «distorsión», texturas de puntos, un efecto llamativo sobre una imagen, logo o vídeo, o mencione Ditther, Dither o dither-mcp."
---

# Efectos de tramado: semitonos, dithering, pixel art y distorsiones

Son efectos que reducen una imagen a un patrón (puntos, píxeles, ruido) y le dan una identidad gráfica muy reconocible. Bien usados, dan carácter. Abusar de ellos cansa y puede dejar ilegible lo importante.

## 1. Elige la técnica

| Efecto | Aspecto | Cuándo |
|---|---|---|
| **Halftone** (semitono) | Puntos que crecen en las sombras, rejilla girada | Editorial, póster, cómic, toque artesanal |
| **Bayer** (tramado ordenado) | Patrón regular en cuadrícula | Retro, videojuego, tecnológico, 1-bit |
| **Floyd–Steinberg** | Grano orgánico, mucho detalle | Fotos en 1-bit o en pocos colores |
| **Atkinson** | Más contraste, blancos limpios | Aspecto Mac clásico, logos y fotos con mucho blanco |
| **Pixel art** | Bloques grandes, pocos colores | Iconos, avatares, guiños retro |
| **Distorsión** (onda, aberración cromática, grano) | Movimiento, «glitch» | Transiciones, hover, portadas con energía |

## 2. Elige cómo producirlo

1. **Imagen estática** (por defecto): procesa la imagen una vez y sirve un PNG o WebP. Pesa poco y funciona en todas partes.
2. **Efecto en vivo** (shader): si debe reaccionar al ratón o al scroll, aplicarse a un vídeo o animarse. Más vistoso, pero gasta GPU. Recetas en `references/shaders.md`. Si la página no carga ya three.js, usa la base ligera (1b): ~4 KB frente a ~450 KB.
3. **CSS** para texturas decorativas de puntos (fondos, máscaras): ver el final de `references/shaders.md`.

### Imagen estática: `scripts/dither.py`

```bash
S=.claude/skills/efectos-dither/scripts/dither.py
python3 $S foto.jpg salida.png --modo halftone --celda 10 --angulo 45
python3 $S foto.jpg salida.png --modo halftone --tinta "#D4A537" --fondo "#0A1330" --invertir   # puntos claros sobre oscuro
python3 $S foto.jpg salida.png --modo halftone --color-real --celda 8                           # puntos con el color de la foto
python3 $S logo.png salida.png --modo halftone --fondo transparente --tinta "#D4A537"           # PNG con transparencia
python3 $S foto.jpg salida.png --modo bayer --paleta gameboy --pixel 3 --matriz 8
python3 $S foto.jpg salida.png --modo atkinson --paleta 1bit --pixel 2
python3 $S foto.jpg salida.png --modo floyd --paleta marca --color-real
python3 $S producto.png salida.png --modo pixel --pixel 8 --colores 12
python3 $S foto.jpg salida.png --modo bayer --paleta marca --transparente "#FFFFFF"            # el blanco pasa a transparente
```

- **Paletas**: `1bit`, `grises4`, `gameboy`, `sepia`, `marca` (azul marino, dorados, blanco), `marca-oscura`, o una lista `"#hex,#hex,…"`. Sin `--color-real`, la paleta se usa como una rampa de luminancia (de oscuro a claro), que es lo que da el aspecto clásico. Con `--color-real`, cada píxel toma el color más cercano de la paleta.
- **`--pixel`** es el tamaño del píxel en la salida: el tramado se calcula a menor resolución y se amplía sin suavizar. Con 1 el patrón es tan fino que en pantallas retina casi no se ve; 2-3 es lo habitual en web.
- **`--celda`** (halftone) es la separación entre puntos: 6-12 px se lee como textura, 16-30 px como gráfico.
- `--contraste 1.3` antes de tramar suele mejorar fotos planas. Con **objetos oscuros** (un coche negro, ropa oscura) el tramado sale casi negro: usa `--gamma 0.4-0.6`, que aclara los medios tonos sin quemar las luces como hace `--brillo`.
- Respeta la transparencia de los PNG de entrada.
- Guarda en **PNG o WebP** (el script usa WebP sin pérdida). JPG emborrona el patrón.

Mira siempre el resultado: abre la imagen o haz una hoja de contacto con varias variantes y elige con el usuario. Prueba 2-3 combinaciones de celda/paleta, no una sola.

### Al insertarlo en la web

- Escala solo a múltiplos enteros, o usa `image-rendering: pixelated` en pixel art y Bayer, para que el patrón no se emborrone.
- Sirve la imagen a su tamaño real (sin que el navegador la reduzca), o el tramado genera moiré.
- Si el texto va encima, deja una zona limpia o pon un panel detrás: el tramado sobre el texto lo hace ilegible.

## 3. Dither MCP (opcional)

El vídeo comenta que «Ditther» se puede conectar a Claude por MCP. Existe al menos un servidor MCP de tramado en local, **dither-mcp**: según su ficha en Glama, tiene 41 algoritmos y 256 paletas, y permite generar estilos al azar, comparar tratamientos y guardar recetas. Si el usuario lo instala y aparece entre las herramientas, úsalo para explorar estilos. Antes, revisa su página, porque no está verificado desde aquí. Si no está disponible, `dither.py` cubre los casos habituales.

## 4. Reglas de uso

- **Un efecto, un sitio.** Una sección o pieza protagonista con tramado; si todo está tramado, nada destaca.
- **Respeta la paleta de la marca**: tramar con los colores de marca (paleta `marca`) integra el efecto; el negro puro sobre una web azul marino y dorada desentona.
- **Legibilidad primero**: nunca apliques el efecto sobre textos, logos pequeños o datos.
- **Shaders**: pausa el bucle cuando no se ve (`IntersectionObserver`), limita el `devicePixelRatio` a 2, ten una imagen de respaldo si WebGL falla y, con `prefers-reduced-motion`, renderiza un solo fotograma estático.

## En este proyecto (DanIA Studio)

- Colores: azul marino `#0A1330`, dorados `#F2C94C` / `#D4A537` / `#B8862B`, blanco.
- three.js ya está instalado (lo usa `src/Logo3D.tsx`, con su respaldo PNG si falla WebGL: copia ese patrón).
- Dónde encaja: semitono dorado sobre azul marino en la sección «Cómo trabajamos» (`#proceso`), o un hover de distorsión en las tarjetas del portfolio. Evítalo en la portada, que ya tiene la secuencia 3D como protagonista.

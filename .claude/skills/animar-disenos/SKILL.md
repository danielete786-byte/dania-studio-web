---
name: animar-disenos
description: "Convertir diseños estáticos en animaciones (lo que el vídeo atribuye a «Animos»): dar vida a una composición, logo, producto, imagen o sección de la web con GSAP/CSS, o exportarla como bucle de vídeo MP4/WebM listo para la web o redes. Úsala cuando el usuario quiera «animar», «darle movimiento», «que cobre vida», un bucle para la portada, una animación de producto, efectos al hacer scroll o hover, una animación de entrada, o mencione Animos, aunque no diga qué técnica usar. Para vídeos completos con escenas y texto, usa también motion-graphics-remotion."
---

# Animar diseños estáticos

Partes de algo quieto (una composición, un logo, una foto de producto, una sección) y le das movimiento con intención. La calidad no depende de animar mucho, sino de **animar poco, con un único lenguaje de movimiento y con un protagonista claro**. Para decidir *dónde* animar, mira la sección de movimiento de la skill `diseno-interfaces`.

## 1. Decide el formato de salida

| Necesitas… | Formato | Por qué |
|---|---|---|
| Que reaccione a scroll, ratón o clics | **Código en la web** (GSAP/CSS) | Interactivo, nítido a cualquier tamaño, pesa poco |
| Una composición compleja que solo se reproduce | **Bucle de vídeo** (MP4 + WebM) | Mucha complejidad visual con coste de CPU fijo |
| Publicarlo además en redes | **Vídeo** (Remotion o Animos) | Se reutiliza fuera de la web |

En la duda, código: es más ligero y se puede retocar sin volver a exportar.

## 2. Prepara las capas

Solo se puede mover lo que está separado. Antes de animar, identifica las capas: fondo, sujeto/producto, detalles (brillos, partículas, textos).
- Si tienes SVG o HTML, las capas ya existen: dales clases o `data-` atributos.
- Si solo hay una imagen plana, sepárala (fondo y sujeto en PNG con transparencia). Sin capas solo puedes hacer zoom/paneo lento (Ken Burns), máscaras de revelado o efectos sobre la imagen entera.

## 3. Define el lenguaje de movimiento (una vez)

Escoge **una** personalidad y úsala en toda la pieza; mezclar curvas y velocidades es lo que hace que algo parezca barato.

| Personalidad | Duraciones | Curva de entrada (GSAP / CSS) | Notas |
|---|---|---|---|
| Premium / elegante | 600-1200 ms | `expo.out` / `cubic-bezier(0.16,1,0.3,1)` | Sin rebote, desplazamientos cortos |
| Corporativa | 300-500 ms | `power2.out` / `cubic-bezier(0.33,1,0.68,1)` | Sobria |
| Enérgica | 150-350 ms | `back.out(1.6)` / `cubic-bezier(0.34,1.56,0.64,1)` | Rebote 10-20 % |

Fija también: desplazamiento de entrada (12-40 px), escalonado entre elementos (60-140 ms) y curva de salida (`power2.in`). Bucles: `sine.inOut`, ida y vuelta (`yoyo`), para que el final enlace con el principio.

## 4. Elige la receta

Las recetas con código (React + GSAP) están en `references/recetas.md`. Resumen:

1. **Entrada escalonada**: las capas aparecen en orden de importancia (fondo → sujeto → detalles → texto).
2. **Flotación (idle loop)**: el producto o logo respira con un seno lento en `y` y `rotation`. Ideal para portadas.
3. **Parallax por capas**: cada capa se mueve una fracción distinta con el ratón o el scroll; da profundidad a una composición plana.
4. **Revelado con máscara**: `clip-path: inset()` que se abre; para imágenes y titulares.
5. **Texto por líneas o palabras**: se parte el texto en `span` y entra escalonado.
6. **Scroll-scrub con pin**: la sección se fija y la animación avanza con el scroll (como la portada de este repo).
7. **Secuencia de fotogramas**: un vídeo renderizado como JPGs que se dibujan en `<canvas>` según el scroll. Muy vistoso, pero pesa (cientos de imágenes): úsalo una vez por web como mucho.
8. **Brillo que recorre** (shine) sobre elementos metálicos o dorados.
9. **Trazo que se dibuja**: `stroke-dashoffset` con `pathLength="1"` en un SVG.

Combina como mucho dos o tres en la misma sección.

## 5. Reglas que no se negocian

- **Solo `transform` y `opacity`** (y `clip-path` con moderación). Animar `width`, `top`, `margin` o `filter: blur()` sobre áreas grandes da tirones.
- **`prefers-reduced-motion`**: muestra el estado final sin movimiento (o un fundido corto). En GSAP, compruébalo con `matchMedia` antes de crear las animaciones.
- **Limpieza en React**: crea las animaciones dentro de `gsap.context()` en un `useEffect` y llama a `ctx.revert()` al desmontar. Si no, se duplican con el hot reload y en StrictMode.
- **Pausa lo que no se ve**: bucles y canvas con `IntersectionObserver`.
- **No re-animes al volver a subir**: entradas con `once: true` o `toggleActions: 'play none none none'`.

## 6. Exportar como bucle de vídeo

Si la salida es vídeo (exportado de Animos, renderizado con Remotion o generado a partir de fotogramas):

```bash
bash .claude/skills/animar-disenos/scripts/video_web.sh entrada.mov public/videos/nombre [ancho=1280] [crf=24] [segundo_poster=0]
```

Genera `nombre.mp4` (H.264, `faststart`), `nombre.webm` (VP9), `nombre.jpg` (poster) y muestra el peso de cada uno. Si el primer fotograma está vacío (un logo que se monta, un fundido desde blanco), elige otro segundo para el poster. Objetivo orientativo: menos de 2-3 MB para un bucle de portada.

Para que un bucle no salte: el último fotograma debe enlazar con el primero (movimientos senoidales, o ida y vuelta).

Insértalo así (autoplay solo funciona en silencio y con `playsInline` en iOS):

```tsx
<video autoPlay muted loop playsInline preload="metadata" poster={asset('videos/nombre.jpg')}
  className="h-full w-full object-cover" aria-hidden>
  <source src={asset('videos/nombre.webm')} type="video/webm" />
  <source src={asset('videos/nombre.mp4')} type="video/mp4" />
</video>
```

Con `prefers-reduced-motion`, quita `autoPlay` y deja el poster.

## 7. Animos (herramienta externa)

Según su ficha y reseñas de terceros, Animos funciona en el navegador con plantillas: eliges una, cambias la imagen por la tuya, ajustas velocidad, intensidad y posición, y exportas un bucle MP4 o WebM. En beta era gratis, y eso puede cambiar. Claude no puede manejarla desde aquí. Si el usuario prefiere usarla:
1. Prepara el material: la imagen o PNG con fondo transparente, al doble del tamaño en que se verá.
2. El usuario crea y exporta el bucle en Animos.
3. Pasa el archivo por `video_web.sh` e insértalo como en el paso 6.

## 8. Verificar

- Mira la animación de verdad: arranca la web y saca capturas en varios momentos (o en varias posiciones de scroll). Busca saltos, capas que se cruzan mal y texto ilegible mientras se mueve.
- Prueba con movimiento reducido activado (en Puppeteer: `page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])`).
- Comprueba en móvil que no hay tirones: si los hay, reduce capas, quita blur y baja la resolución del canvas.

## En este proyecto (DanIA Studio)

- GSAP 3 + ScrollTrigger + Lenis ya están montados en `src/App.tsx`. Usa la misma estructura (`gsap.context` + `ScrollTrigger`) y no crees otra instancia de Lenis.
- Ya hay mucho movimiento: secuencia de 180 fotogramas en la portada (`src/Hero.tsx`), logo 3D interactivo (`src/Logo3D.tsx`) y entradas `.reveal` en cada bloque. Antes de añadir una animación nueva, plantéate si sustituye a otra.
- Personalidad de la marca: **premium** (curvas `power3.out`/`expo.out`, sin rebote). El brillo dorado (receta 8) encaja con `.gold-bg`.

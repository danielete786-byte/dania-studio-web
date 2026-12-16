---
name: maquetas-3d
description: "Maquetas 3D de producto con aspecto cinematográfico (lo que el vídeo atribuye a «Ultramock»): presentar una app, una web, un vídeo vertical, un Short o un TikTok dentro de un móvil, portátil o navegador en 3D, con ángulo de cámara, reflejos, sombra y profundidad de campo, para la portada o una sección que destaque un producto. Úsala cuando el usuario quiera «mostrar el producto», un mockup o maqueta, enseñar vídeos verticales o capturas «dentro de un móvil», una portada de tienda, un portfolio más vistoso, o mencione Ultramock, aunque no diga «3D»."
---

# Maquetas 3D cinematográficas

Una maqueta convierte una captura o un vídeo plano en un objeto. El efecto «cine» sale de cuatro cosas: **ángulo de tres cuartos, focal larga (poca deformación), una luz de recorte con el color de la marca y profundidad de campo**. Sin ellas, la maqueta parece un PNG pegado.

## 1. Elige el camino

| Camino | Cuándo | Peso | Interactivo |
|---|---|---|---|
| **A. Móvil CSS** (`assets/PhoneMockup.tsx`) | Rejillas de portfolio, varios móviles, vídeos verticales | Mínimo (sin WebGL) | Se inclina con el ratón |
| **B. Escena three.js** (`references/escena-threejs.md`) | Un único protagonista: portada o sección hero de producto | Alto (WebGL, postprocesado) | Cámara con scroll, flotación |
| **D. Modelo realista** (`references/coche-threejs.md`) | Un producto real (coche, zapatilla…) que **es** la historia de la página | Alto (≲3 MB de modelo + three en chunk aparte) | Historia con scroll, girar arrastrando, colores |
| **C. Ultramock** (externo) | Imagen fija muy pulida, rápido, sin código | Una imagen | No |

Por defecto, A. Usa B solo si esa maqueta es el momento estrella de la página; D cuando el protagonista es un objeto físico con modelo glTF. Usa C si el usuario prefiere hacer la imagen él mismo o se necesita una imagen estática para redes.

## 2. Prepara el contenido de la pantalla

Lo que va en la pantalla manda: una captura borrosa arruina la mejor maqueta.
- **Vídeo vertical** (Short, TikTok, reel): úsalo tal cual (9:16). Si pesa mucho, pásalo antes por `.claude/skills/animar-disenos/scripts/video_web.sh` con ancho 720.
- **Captura de una web o app**: hazla a resolución alta con
  ```bash
  node .claude/skills/maquetas-3d/scripts/capturar.mjs URL capturas/inicio --movil --escritorio [--selector "#portfolio"] [--completa]
  ```
  Genera `-movil.png` (390 × 844 a 3x) y `-escritorio.png` (1440 × 900 a 2x). Para capturar la web local, arranca antes `npm run build && npm run preview`.
- Recorta barras del navegador y avisos de cookies, y espera a que terminen las animaciones de entrada (`--esperar`).

## 3. Camino A: móvil CSS

1. Copia `assets/PhoneMockup.tsx` a `src/` (o `src/components/`).
2. Úsalo:
   ```tsx
   import PhoneMockup from './PhoneMockup'
   <PhoneMockup src={asset('videos/short.mp4')} poster={asset('videos/short.jpg')} alt="Short para la marca X" ancho={280} />
   <PhoneMockup src={asset('capturas/app-movil.png')} alt="App de reservas" inclinacion={{ x: 6, y: 20 }} />
   ```
   Props: `ancho` (alto ≈ 2.05 × ancho), `inclinacion` en grados de reposo, `interactivo`, `marco` (color).
3. El vídeo solo se reproduce cuando el móvil está en pantalla; con movimiento reducido se queda en el poster; en táctil no hay inclinación con el puntero.
4. En grupo: alterna inclinaciones (`y: -18` y `y: 18`) y desplaza en vertical los móviles pares. Si todos tienen el mismo ángulo y altura, parece una tabla.

## 4. Camino B: escena three.js

Sigue `references/escena-threejs.md`: crea `escenaMovil.ts`, cárgalo con `lazy()`, pon como `fondo` el color de la sección y anima la cámara con ScrollTrigger. Ten siempre una imagen de respaldo si WebGL falla (puede ser una captura de la propia escena).

### Camino D: modelo realista

Sigue `references/coche-threejs.md` (hecho con el coche de NÁCAR): limpia y comprime el glTF con un script, encuadra contra el hueco de un dibujo SVG que hace de marcador y de respaldo, y anima con shaders parcheados. Si lo publicas como artefacto, recuerda que no sirve `.glb` y que su CSP bloquea `fetch('data:…')`.

## 5. Camino C: Ultramock

Según su ficha de Product Hunt y reseñas de terceros (no verificado desde aquí): funciona en el navegador, convierte una captura en una maqueta 3D de dispositivo, tiene cámara manual, desenfoque radial o de inclinación (tilt) y exporta PNG con transparencia. La exportación de vídeo estaba en beta. Claude no puede manejarla, así que el reparto es:
1. Claude prepara la captura con `capturar.mjs` y se la indica al usuario.
2. El usuario monta la maqueta y exporta un PNG transparente al doble del tamaño en que se verá.
3. Claude lo optimiza (`python3 .claude/skills/fondos-web/scripts/optimizar_fondo.py maqueta.png public/mockups/nombre --anchos 800,1600 --sin-placeholder`, que conserva la transparencia en WebP/AVIF) y lo inserta con `width`/`height` para que no salte el diseño al cargar.

## 6. Reglas de composición

- **Ángulo**: giro en Y de 15-30° y en X de 5-12°. Más de 35° hace ilegible la pantalla.
- **Coherencia**: en una misma página, las maquetas comparten luz (de dónde viene) y familia de ángulos.
- **Aire**: deja espacio negativo para el titular; la maqueta no debe tocar los bordes ni cortarse a medias.
- **Sombra de contacto** siempre: es lo que posa el objeto en el suelo.
- **Fondo**: liso o con un degradado muy suave (skill `fondos-web`). Los fondos cargados compiten con la pantalla.

## 7. Verificar

Captura la sección a 1440 px y a 390 px. Comprueba que el contenido de la pantalla se lee, que el vídeo se mueve, que la maqueta no se corta en móvil y que no hay errores en la consola. Con WebGL, prueba también el respaldo forzando un error.

## En este proyecto (DanIA Studio)

- El portfolio (`#portfolio` en `src/App.tsx`, datos en `src/content.ts`) tiene piezas verticales (`vertical: true`, Shorts/TikTok) que encajan con el camino A. Ahora todas usan el mismo vídeo de prueba: hacen falta los vídeos reales.
- Ya hay una escena three.js en el CTA (`src/Logo3D.tsx`). No pongas otra escena WebGL en la misma pantalla.
- Marca: luz de recorte dorada `#F2C94C`, sombra en azul marino `rgba(10,19,48,…)` y fondo blanco.

# NÁCAR · Coche 3D hiperrealista en la portada

Diseño corto. Aprobado en la conversación («Hazlo») el 2026-12-16.

## Intención

Sustituir el coche SVG de la portada de la demo NÁCAR (`demos/nacar-detailing`) por un coche 3D
en tiempo real que parezca real, sin perder la historia que se cuenta al bajar:
polvo → triple espuma → aclarado → brillo de espejo. La demo sirve de escaparate de lo que se
puede hacer (portafolio / vídeo), no es la web de un taller real.

## Objetivos

- Coche 3D con pintura de laca creíble que, al quedar limpio, refleje de verdad el techo de
  hexágonos LED del taller y se vea reflejado en el suelo.
- La historia de scroll se mantiene: la cámara rodea el coche despacio.
  1. Polvo: pintura mate, apagada, sin reflejos.
  2. Espuma rosa/azul/amarilla que brota de abajo arriba siguiendo la carrocería.
  3. Una cortina de agua barre de izquierda a derecha y se lleva espuma y polvo; por donde pasa,
     la pintura recupera color y brillo.
  4. Espejo: reflejos de los hexágonos en el capó, reflejo en el suelo y faros encendidos.
- Al final del lavado, el coche se puede girar arrastrando y se elige entre 3–4 colores de pintura.
- Crédito del modelo en el pie (CC‑BY 4.0).

## No objetivos

- No es un configurador completo (sin abrir puertas, sin llantas, sin interior navegable).
- No se toca el resto de secciones de la web salvo el crédito.

## Anti-objetivos (fallaría aunque funcione)

- Que el titular deje de leerse o que el coche tape los pasos.
- Que la portada tarde en aparecer o vaya a tirones en un móvil normal.
- Coches o logos de marcas reales.

## Restricciones

- Peso extra ≲ 3 MB (modelo comprimido + entorno). El SVG actual se muestra mientras carga.
- Si no hay WebGL, el dispositivo es flojo o el usuario pide «reducir movimiento»: se queda el SVG
  (estado final, sin movimiento, como hoy).
- Fluido en móvil medio: limitar pixel ratio, bajar calidad de reflejos si hace falta.
- Se publica de nuevo en el mismo artefacto privado (assets como ficheros, límite 23 MB).

## Enfoques considerados

- **A · three.js en tiempo real con un GLB (elegido).** Reflejos reales, interacción al final,
  reutiliza three.js y el timeline GSAP ya presentes. Coste: peso del modelo y rendimiento en móvil.
- **B · Secuencia de fotogramas pre-renderizada (Blender).** Máximo realismo, pero Blender no está
  instalado aquí, pesa mucho (cientos de imágenes) y no permite girar el coche ni cambiar color.
- **C · Mejorar el SVG.** Ligero, pero nunca llega a «hiperrealista».

## Decisiones tomadas (mías, aprobadas con el diseño)

- Modelo: «Car Concept» de Khronos glTF-Sample-Assets (Eric Chadwick / Darmstadt Graphics Group,
  CC‑BY 4.0; basado en un modelo CC0). Se quitan los logos de Khronos. Se comprime (Draco/meshopt
  + texturas WebP reducidas) con gltf-transform.
- La interacción final (girar + colores) es la opción recomendada que se aprobó con el diseño.

## Lo que queda al criterio del constructor

- Cómo se modelan polvo, espuma y agua en 3D (shader en la pintura, burbujas instanciadas sobre
  puntos muestreados de la carrocería, plano/uniform de barrido…).
- Entorno de reflejos (escena propia de paneles hexagonales emisivos pasada a PMREM).
- Encuadre por tamaño de pantalla, umbrales de calidad, paleta exacta de colores de pintura.
- Lecciones útiles se anotan en la skill `maquetas-3d`.

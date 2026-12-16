# Modelo realista en tiempo real (coche o producto) con historia de scroll

Lo aprendido al poner un coche 3D en la portada de NÁCAR (`demos/nacar-detailing/src/coche3d/`). Sirve para cualquier
producto con modelo glTF: un coche, una zapatilla, una cafetera… Úsalo cuando el modelo **es** la historia de la página,
no como adorno (para eso, el camino A o B de la skill).

## 1. El modelo: elegir, limpiar y comprimir (≲3 MB)

- **Origen**: modelos con licencia clara. Los *glTF Sample Assets* de Khronos están en CC BY 4.0 o CC0 y se bajan
  sin cuenta desde `raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/<Modelo>/glTF-Binary/`.
  CC BY obliga a dar crédito visible (pie de página: autor, licencia con enlace y «modificado: …»).
- **Preprocesa con gltf-transform** en un script reproducible (`scripts/preparar_coche.mjs`), nunca a mano:
  renombra materiales a nombres propios (`pintura-1`, `cristal`, `faro`…), quita `KHR_materials_variants`
  (`dispose()` de la extensión) y aplica `prune → dedup → flatten → join({keepNamed:false}) → weld →
  textureCompress(webp, 1024) → prune → meshopt`. Resultado: EXT_meshopt_compression + EXT_texture_webp +
  KHR_mesh_quantization.
- **Logos de marca**: búscalos también en las texturas **emisivas** (en el Car Concept el logo estaba como emisivo en
  llantas, retrovisores y volante, con factor 1). Quita la textura de todos los huecos y pon el emisivo a 0.
  Sustituye matrículas por una textura propia (SVG → WebP con sharp).
- **Quita los TANGENT** si el material no los necesita: −0,5 MB en este coche. GLTFLoader los recalcula si hacen falta.
- **Pruebas del modelo** (`pruebas/modelo.test.ts`): tamaño máximo, extensiones presentes, nombres de material,
  variantes eliminadas, número de mallas y que la matrícula no contenga el logo (comprueba píxeles, no un hash:
  WebP cambia al recodificar).

## 2. Carga y encuadre

- `GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`. three entero va en un **chunk aparte** con `import()` dinámico:
  la página principal no paga three si el equipo no puede con ello.
- GLTFLoader **clona materiales** cuando no hay tangentes: recoge los materiales por nombre en **listas**, no uno solo.
- Con nodos cuantizados (rotados y escalados), `new Box3().setFromObject(obj)` aproximado **infla la caja ~2×** y el
  coche sale diminuto. Usa la versión precisa: `setFromObject(obj, true)`.
- Encuadra contra un rectángulo del DOM (el hueco del dibujo SVG) con búsqueda binaria de distancia y
  `camera.setViewOffset` para desplazar la lente: así el modelo cae donde estaba el dibujo en cualquier proporción.
  Tiene prueba con 4 proporciones × 3 órbitas.

## 3. Aspecto «de estudio» sin texturas HDR

- Entorno hecho a mano con `PMREMGenerator.fromScene`: caja oscura, aro hexagonal de LEDs muy intenso en el techo y
  dos tiras laterales. Pesa 0 KB y da los reflejos que venden la pintura.
- `NeutralToneMapping`, exposición ~1,25. Si todo sale apagado, sube el entorno antes que las luces.
- **Cristal**: sustitúyelo por un `MeshPhysicalMaterial` sin `transmission` (oscuro, opacidad 0,6). La transmisión
  obliga a un render extra por fotograma y en móvil no compensa.
- **Destello que recorre la carrocería**: gira `scene.environmentRotation.y` con el progreso.
- **Reflejo en el suelo**: `Reflector` de three con un shader propio que da alfa (desenfoque de 5 muestras y
  fundido radial) y una sombra de contacto en canvas debajo. Desactívalo en calidad baja.

## 4. Efectos por shader (onBeforeCompile)

- Parchea `MeshPhysicalMaterial` con `onBeforeCompile` sustituyendo anclas (`#include <color_fragment>`,
  `roughnessmap_fragment`, `clipping_planes_fragment`…) con una función que **lance error si el ancla no existe**, y pon
  `customProgramCacheKey`. Prueba que el parche se aplica sobre el `ShaderLib.physical` real de la versión instalada.
- **Uniforms compartidos** entre materiales (`uPolvo`, `uFrente`, `uEspuma`, `uTiempo`): una sola fuente de verdad
  que la línea de tiempo actualiza. Un «frente» que barre en el eje largo del coche (z) sirve para aclarado, secado,
  aparición de la espuma…
- Espuma creíble = **dos capas**: una «manta» (cáscara que comparte geometría con la carrocería y se desplaza por la
  normal con ruido, colores pastel por zona y paredes de burbuja celulares) + burbujas sueltas con `MeshSurfaceSampler`
  e `InstancedMesh` (atributos instanciados para aparición y posición). Solo burbujas parece un montón de canicas.
- En el **fragment shader**, el color por instancia se define como `USE_COLOR`, **no** `USE_INSTANCING_COLOR`
  (ese define solo existe en el vertex). Si el `#ifdef` no entra, el efecto no aparece y no hay error.

## 5. Rendimiento

- Calidad por equipo (`elegirCalidad`): sin WebGL2 o con `prefers-reduced-motion` → se queda el SVG; poca memoria o
  ≤4 núcleos → baja; <768 px → media. Cada nivel fija pixelRatio máximo, número de burbujas y reflejo del suelo.
- Renderiza **solo si hace falta**: con `IntersectionObserver` (fuera de pantalla, 0 fotogramas), y dentro, solo
  cuando algo cambió o hay animación en curso. `ResizeObserver` para el tamaño.
- `renderer.compile()` antes del primer fotograma, para que el primer scroll no tironee.
- Arrastrar para girar: `touch-action: pan-y` en el canvas (el scroll vertical del móvil sigue funcionando).

## 6. Respaldo y publicación

- El dibujo SVG se queda como **marcador mientras carga** y como respaldo si falla (`?modelo=roto` lo fuerza para
  probarlo). Al cargar, el SVG se funde a 0 (en Chromium sin GPU la transición tarda segundos en arrancar: espera
  `getComputedStyle(...).opacity === '0'` antes de capturar).
- **Artefactos de claude.ai**: no sirven `.glb` (`model/gltf-binary`). Publica un glTF JSON con el buffer incrustado
  en base64 (`.gltf.json`, ~+33 %) y cambia la URL en el bundle (`scripts/artefacto.py`).
- **Y su CSP bloquea `fetch('data:…')`** (`connect-src 'self' blob:`), que es justo como three r169 carga ese buffer:
  el coche no carga y no hay error visible. Arreglo: `LoadingManager.setURLModifier(sinDataUri)`, que convierte cada
  `data:` en un `blob:` (permitido), y revocar los blob: al terminar (`src/coche3d/urls.ts`, con prueba).
  Para comprobarlo en local, sirve la carpeta con esa misma cabecera CSP y carga con WebGL (SwiftShader).

## 7. Verificar

- `scripts/capturar_coche3d.mjs`: Chromium con `--use-angle=swiftshader --enable-unsafe-swiftshader`, capturas en
  p = 0 / 0,3 / 0,62 / 0,86 / 1 a 1440×900 y 390×844, llamadas de dibujo, 0 fotogramas fuera de pantalla, respaldo con
  `?modelo=roto`, cambio de color con `aria-pressed` y que arrastrar mueve la cámara.
- Parámetros de depuración: `?depurar` (expone `window.__coche3d`), `?calidad=alta|media|baja|svg`.
- Mira las capturas tú mismo: la mitad de los fallos (polvo invisible, amarillo que sale oliva, espuma que parece
  canicas) solo se ven así.

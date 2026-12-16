# NÁCAR · Coche 3D en la portada — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sustituir el coche SVG de la portada de NÁCAR por un coche 3D (three.js) que cuenta polvo → espuma → aclarado → espejo al hacer scroll y, al final, se puede girar y cambiar de color.

**Architecture:** Un GLB preprocesado (Car Concept de Khronos, sin logos, comprimido con meshopt + WebP) se carga bajo demanda en un `<canvas>` que cubre el héroe fijo. El timeline GSAP actual sigue mandando: su progreso suavizado alimenta `estadoEn(p)`, que traduce el scroll a uniforms de shaders (polvo, espuma instanciada, frente de aclarado, espejo). El SVG actual queda como marcador mientras carga y como alternativa sin WebGL o con «reducir movimiento».

**Tech Stack:** three 0.169 (ya en el repo), GSAP ScrollTrigger, React 18, Vite 5, `@gltf-transform/*` 4.5.1 + `meshoptimizer` 1.3.0 + `sharp` 0.35.5 (solo para preprocesar), pruebas con `node --test` (Node 22, TS sin compilar).

**Spec:** `docs/superpowers/specs/2026-12-16-nacar-coche-3d-design.md`

## Global Constraints

- Modelo: Car Concept, CC‑BY 4.0 (Eric Chadwick / Darmstadt Graphics Group, basado en un CC0 de Unity Fan). Crédito visible en el pie. Ningún logo de Khronos ni de marcas reales.
- Peso extra ≲ 3 MB (GLB + JS de three cargado bajo demanda). El GLB solo, ≤ 2,6 MB.
- Sin WebGL2 o con `prefers-reduced-motion: reduce` → SVG en estado final, sin movimiento (como hoy).
- Titular y pasos siempre legibles; el coche ocupa la misma zona que el SVG (`lienzo`).
- Historia y umbrales del scroll: paso 0 si p < 0.05, 1 si p < 0.46, 2 si p < 0.79, 3 en adelante (los mismos que `Hero.tsx`).
- Colores de espuma: rosa `#FF6FB5`, azul `#4CC9F0`, amarillo `#FFD23F`, blanco `#F7F5FC` (14 %). Zonas trasera → delantera: rosa, azul, amarillo.
- El coche mira a la derecha de la pantalla (como el SVG); el aclarado barre de izquierda a derecha (de la trasera al morro).
- Interacción solo con p ≥ 0.94: arrastre horizontal gira el coche (`touch-action: pan-y`, el scroll vertical sigue funcionando).
- Dependencias nuevas con versión de hace ≥ 2 semanas y fijada.

## Review Focus

1. Móvil vertical (390×844): el coche entero cabe en la zona del SVG en todos los ángulos de la órbita. Prueba: `encuadre.test.ts` con aspecto 390/844.
2. Fallo al cargar el GLB (red, 404): se queda el SVG sin errores visibles. Prueba: paso de verificación con URL rota en la tarea 5.
3. Héroe fuera de pantalla: el bucle de render se detiene (no gasta batería). Prueba: verificación de `renderer.info.render.frame` estable con el héroe fuera de vista (tarea 5).
4. Volver a subir tras llegar al final: el estado se recalcula desde `p` (sin estado acumulado). Prueba: `estadoEn` es pura y `estadoEn(0.2)` es igual antes y después de pedir `estadoEn(1)` (tarea 2).
5. Cambiar el color a mitad de lavado (o antes de cargar): se aplica sin perder polvo/espuma. Prueba: `aplicarAcabado` solo toca color/clearcoat/iridiscencia (tarea 3).

---

### Task 1: Modelo preprocesado

**Files:**
- Create: `demos/nacar-detailing/scripts/descargar_coche.sh` (curl del GLB de Khronos a `origen/CarConcept.glb`, luego llama al preparador)
- Create: `demos/nacar-detailing/scripts/preparar_coche.mjs` (`node preparar_coche.mjs <entrada.glb> <salida.glb>`)
- Create: `demos/nacar-detailing/public/modelos/coche-concepto.glb`, `demos/nacar-detailing/public/modelos/LEEME.txt` (crédito y licencia)
- Test: `demos/nacar-detailing/pruebas/modelo.test.ts`
- Modify: `package.json` (devDependencies fijadas del Tech Stack)

**Interfaces:**
- Produces: GLB con materiales renombrados `pintura-1` (Paint 1 Carmine), `pintura-2` (Paint 2 Carmine), `cristal` (Glass), `faro` (Headlight), `piloto` (Brakelight), `tapiceria` (Interior 3 Carmine), `matricula` (License). Sin `KHR_materials_variants`. Nodos aplanados y unidos por material (pocas llamadas de dibujo). Extensiones `EXT_meshopt_compression`, `EXT_texture_webp`, `KHR_mesh_quantization`.

- [ ] **Step 1: Test** — `modelo.test.ts` lee el chunk JSON del GLB y comprueba: tamaño ≤ 2 700 000 bytes; `extensionsUsed` no contiene `KHR_materials_variants`; existen los 7 nombres de material de arriba; ningún material se llama `Paint 1 Pearl`/`Graphite` (variantes eliminadas); número de mallas ≤ 40; la textura base de `matricula` es WebP y no es la original (hash SHA-256 distinto al de la imagen 3 del GLB original, guardado en la prueba como constante).
- [ ] **Step 2:** `node --test demos/nacar-detailing/pruebas/modelo.test.ts` → FAIL (no existe el GLB).
- [ ] **Step 3: Implementar `preparar_coche.mjs`** con `@gltf-transform/core` + `functions`: renombrar materiales; quitar variantes (`KHR_materials_variants` dispose) y `prune()`; sustituir la imagen de la matrícula por una placa «NÁCAR · VALENCIA» generada con `sharp` desde un SVG (512×128, fondo `#0B0D12`, texto perla); `flatten()`, `join()`, `weld()`; `textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] })`; `meshopt({ encoder: MeshoptEncoder })`. Imprimir el centro de la malla `faro` (para saber hacia dónde mira el coche) y la caja del modelo.
- [ ] **Step 4:** `bash demos/nacar-detailing/scripts/descargar_coche.sh && node --test demos/nacar-detailing/pruebas/modelo.test.ts` → PASS.
- [ ] **Step 5: Commit** (scripts, GLB, LEEME, test, package.json/lock).

### Task 2: Línea de tiempo, calidad y encuadre (lógica pura)

**Files:**
- Create: `demos/nacar-detailing/src/coche3d/linea.ts`, `calidad.ts`, `encuadre.ts`
- Test: `demos/nacar-detailing/pruebas/linea.test.ts`, `calidad.test.ts`, `encuadre.test.ts`
- Modify: `demos/nacar-detailing/tsconfig.json` (`allowImportingTsExtensions: true`)

**Interfaces:**
- Produces:
  - `type Estado = { paso: 0|1|2|3; espuma: number; frente: number; brillo: number; faros: number; orbita: number; interactivo: boolean }` — `espuma` 0→1 (crece), `frente` posición del aclarado a lo largo del coche (0 = trasera, 1 = morro; < 0 aún no empieza, > 1 terminado), `brillo` 0→1 espejo, `faros` 0→1, `orbita` ángulo de cámara en radianes.
  - `estadoEn(p: number): Estado` — pura, p acotado a [0,1].
  - `type Calidad = 'alta'|'media'|'baja'|'svg'`; `elegirCalidad(c: { webgl2: boolean; reducido: boolean; ancho: number; nucleos?: number; memoria?: number }): Calidad`; `ajustes(c: Exclude<Calidad,'svg'>): { pixelRatioMax: number; burbujas: number; segmentos: number; reflejoSuelo: boolean }`.
  - `encuadrar(camara: PerspectiveCamera, caja: Box3, zona: { x0: number; x1: number; y0: number; y1: number }, orbita: number): void` — coloca la cámara (elevación fija ~14°, mirando al centro de la caja) a la distancia mínima para que las 8 esquinas de la caja caigan dentro de `zona` (coordenadas NDC) y desplaza la proyección con `setViewOffset` para centrar el coche en la zona. Búsqueda binaria de la distancia.

- [ ] **Step 1: Tests.**
  - `linea.test.ts`: `estadoEn(0)` → `{paso:0, espuma:0, brillo:0, faros:0, interactivo:false}` y `frente < 0`; `estadoEn(0.3).paso === 1` y `0 < espuma < 1`; `estadoEn(0.42).espuma === 1`; `estadoEn(0.6).paso === 2` y `0 < frente < 1`; `estadoEn(0.8).frente > 1`; `estadoEn(1)` → `{paso:3, brillo:1, faros:1, interactivo:true}`; `estadoEn(0.93).interactivo === false`; `estadoEn(-1)` igual a `estadoEn(0)` y `estadoEn(2)` igual a `estadoEn(1)`; `orbita` monótona creciente en 0..1; Review Focus 4 (`estadoEn(0.2)` idéntico antes y después de `estadoEn(1)`).
  - `calidad.test.ts`: sin webgl2 → `'svg'`; reducido → `'svg'`; `memoria: 2` → `'baja'`; `nucleos: 4` → `'baja'`; `ancho: 390` → `'media'`; `ancho: 1440, nucleos: 8, memoria: 8` → `'alta'`; `ajustes('baja').reflejoSuelo === false`; burbujas alta > media > baja.
  - `encuadre.test.ts`: caja del coche `(-1.27,0,-1.94)–(1.27,1.15,2.42)`; para aspectos 390/844, 768/1024, 1440/900, 1920/900 y zona `{x0:-0.9,x1:0.9,y0:-0.85,y1:-0.05}`, y para `orbita` = `estadoEn(p).orbita` con p ∈ {0, 0.5, 1}: todas las esquinas proyectadas dentro de la zona (tolerancia 0.02) y al menos una a < 0.06 de un borde (aprovecha el espacio).
- [ ] **Step 2:** `node --test demos/nacar-detailing/pruebas/` → FAIL (módulos inexistentes).
- [ ] **Step 3: Implementar.** Ventanas de `estadoEn`: espuma 0.05→0.37 (ease out), frente −0.15→1.15 en 0.48→0.78 (lineal), brillo 0.74→0.86, faros 0.88→0.94, interactivo p ≥ 0.94, órbita de −0.55 rad (¾ delantero) a +0.15 rad (casi perfil, morro a la derecha), smoothstep. `elegirCalidad`: svg si falta webgl2 o reducido; baja si memoria ≤ 2 o núcleos ≤ 4; media si ancho < 768; alta si no. `ajustes`: alta {2, 1800, 12, true}, media {1.5, 1100, 10, true}, baja {1, 600, 8, false}.
- [ ] **Step 4:** `node --test demos/nacar-detailing/pruebas/` y `npx tsc --noEmit -p demos/nacar-detailing` → PASS.
- [ ] **Step 5: Commit.**

### Task 3: Pintura, polvo y espuma

**Files:**
- Create: `demos/nacar-detailing/src/coche3d/pintura.ts`, `espuma.ts`
- Test: `demos/nacar-detailing/pruebas/pintura.test.ts`, `espuma.test.ts`

**Interfaces:**
- Consumes: nombres de material de la tarea 1; `Estado` de la tarea 2.
- Produces:
  - `type Uniforms = { uPolvo: { value: number }; uFrente: { value: number }; uEspuma: { value: number }; uTiempo: { value: number }; uLargo: { value: [number, number] } }` (`uLargo` = coordenada z de trasera y morro en espacio del modelo) — `crearUniforms(zTrasera: number, zMorro: number): Uniforms`.
  - `type ColorId = 'grafito'|'nacar'|'carmin'|'glaciar'`; `PALETA: Record<ColorId, { nombre: string; muestra: string; p1: Acabado; p2: Acabado; tapiceria: string }>` con `Acabado = { color: string; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; iridescence?: number }`. Grafito por defecto (coherente con el SVG oscuro); nácar usa iridiscencia (como «Pearly Swirly»).
  - `aplicarAcabado(mats: { p1: MeshPhysicalMaterial; p2: MeshPhysicalMaterial; tapiceria: MeshStandardMaterial }, id: ColorId): void` — solo color, metalness, roughness, clearcoat*, iridescence.
  - `ensuciar(mat: MeshPhysicalMaterial, u: Uniforms): void` — `onBeforeCompile`: máscara de polvo con ruido procedural donde `largo(pos) > uFrente` mezclada por `uPolvo` (albedo hacia `#8A8173`, roughness → 0.85, clearcoat → 0); franja mojada de 0.12 detrás del frente (roughness → 0.02, albedo ×0.85). `customProgramCacheKey` distinto por material.
  - `crearEspuma(cuerpos: Mesh[], n: number, segmentos: number, u: Uniforms): InstancedMesh` — `MeshSurfaceSampler` ponderado por área sobre las mallas de pintura; radio 0.025–0.11 m (muchas pequeñas, pocas grandes), desplazado 0.6·r por la normal; `instanceColor` por zona (trasera rosa, centro azul, morro amarillo, 14 % blanco, mezcla en bordes); atributos instanciados `aAparece` (más bajo = antes, ± ruido) y `aLargo`. Vértice: escala `smoothstep(aAparece, aAparece+0.12, uEspuma) * (1 − smoothstep(0, 0.06, uFrente − aLargo))` y cae 0.25 m al aclararse. Material físico con `sheen` e iridiscencia ligera, roughness 0.35.
- [ ] **Step 1: Tests.**
  - `pintura.test.ts`: las 4 entradas de `PALETA` tienen todos los campos y colores `#RRGGBB`; `aplicarAcabado(..., 'carmin')` deja `p1.color.getHexString()` igual al del acabado (convertido a lineal) y no cambia `onBeforeCompile` ni `userData` (Review Focus 5); `ensuciar` asigna `onBeforeCompile` y cambia `customProgramCacheKey()`.
  - `espuma.test.ts` (malla de prueba `BoxGeometry(2.5, 1.1, 4.3)` con caja como la del coche): `count === 500`; todas las posiciones dentro de la caja ampliada 0.12; media de `aAparece` del 20 % más bajo < la del 20 % más alto; en el tercio trasero predomina rosa, en el central azul y en el delantero amarillo; ~14 % (±5) blancas.
- [ ] **Step 2:** `node --test demos/nacar-detailing/pruebas/` → FAIL.
- [ ] **Step 3: Implementar** `pintura.ts` y `espuma.ts`.
- [ ] **Step 4:** pruebas + `tsc` → PASS.
- [ ] **Step 5: Commit.**

### Task 4: Taller (reflejos, suelo, agua) y escena montada

**Files:**
- Create: `demos/nacar-detailing/src/coche3d/taller.ts`, `agua.ts`, `Coche3D.ts`
- Create: `demos/nacar-detailing/scripts/capturar_coche3d.mjs` (Playwright: `vite preview`, capturas en p ∈ {0, 0.3, 0.62, 0.86, 1} a 1440×900 y 390×844, errores de consola, `window.__coche3d` con `renderer.info` cuando la URL lleva `?depurar`)

**Interfaces:**
- Consumes: todo lo de las tareas 1–3.
- Produces:
  - `crearEntorno(renderer: WebGLRenderer): Texture` — escena con techo de anillos hexagonales emisivos (misma rejilla que `TechoLed`, r ≈ 0.38 m, a 4 m de altura) y paredes oscuras → `PMREMGenerator.fromScene`.
  - `crearSuelo(conReflejo: boolean, caja: Box3): Object3D` — `Reflector` a media resolución bajo un plano oscuro con degradado radial de opacidad (reflejo borroso), más sombra de contacto (textura de canvas); sin reflejo en calidad baja. Expone `fijarReflejo(v: number)` en `userData`.
  - `crearCortina(caja: Box3, u: Uniforms): Object3D` — plano vertical transversal que se coloca en `uFrente`, shader de chorros verticales animados (azul `#D6F2FF`, aditivo) y gotas (`Points`).
  - `montarCoche3D(o: { lienzo: HTMLCanvasElement; zona: () => DOMRect; calidad: Exclude<Calidad,'svg'>; url: string; alCargar: () => void; alFallar: (e: unknown) => void }): { progreso(p: number): void; color(id: ColorId): void; destruir(): void }` — carga con `GLTFLoader` + `MeshoptDecoder`; sustituye el cristal por un `MeshPhysicalMaterial` sin transmisión (opacidad 0.35, tinte oscuro); `toneMapping = NeutralToneMapping`; renderiza solo si el héroe es visible (`IntersectionObserver`) y algo cambió; arrastre horizontal suma a la órbita solo si `interactivo`; `faro`/`piloto` emisivos según `faros`; `scene.environmentRotation.y` barre con `brillo` (destello que recorre la carrocería); `envMapIntensity` 0.25 → 1 con `brillo`.
- [ ] **Step 1:** Implementar `taller.ts`, `agua.ts`, `Coche3D.ts`.
- [ ] **Step 2:** `npx tsc --noEmit -p demos/nacar-detailing` → PASS; `node --test demos/nacar-detailing/pruebas/` sigue PASS.
- [ ] **Step 3:** Página de prueba temporal no hace falta: la integración va en la tarea 5 y la verificación visual allí.
- [ ] **Step 4: Commit.**

### Task 5: Integración en el héroe, selector de color y crédito

**Files:**
- Modify: `demos/nacar-detailing/src/Hero.tsx`, `demos/nacar-detailing/src/App.tsx` (pie), `demos/nacar-detailing/src/estilos.css` si hace falta

**Interfaces:**
- Consumes: `elegirCalidad`, `montarCoche3D`, `PALETA`, `estadoEn` (umbrales de paso).

- [ ] **Step 1: Implementar.** En `Hero`: calcular calidad (WebGL2 por `canvas.getContext('webgl2')`, `navigator.hardwareConcurrency`, `navigator.deviceMemory`); si no es `'svg'`, `import('./coche3d/Coche3D')` dinámico y montar sobre un `<canvas>` `absolute inset-0` colocado antes del contenido en el DOM (texto por encima). `zona` = rectángulo de `lienzo` (el SVG). `tl.eventCallback('onUpdate', () => coche.progreso(tl.progress()))` para usar el progreso suavizado. Al cargar: el SVG se desvanece (opacidad 0 en 400 ms) y deja de verse; si falla, se queda. Con paso 3 y 3D listo: fila de 4 muestras de color (botones redondos, `aria-label="Pintura {nombre}"`, `aria-pressed`) y la pista «Arrastra para girarlo», encima de los pasos, a la derecha. Pie: crédito del modelo con enlace a la licencia CC BY 4.0.
- [ ] **Step 2: Verificar.** `npx vite build --config demos/nacar-detailing/vite.config.ts` → sin errores; `node demos/nacar-detailing/scripts/capturar_coche3d.mjs` → 10 capturas sin errores de consola. Revisar a ojo: polvo visible en p=0, espuma de tres colores en p=0.3, cortina a mitad en p=0.62, reflejos de hexágonos y faros en p≥0.86, coche dentro de la zona del SVG en móvil, titular legible.
- [ ] **Step 3: Review Focus 2 y 3.** Con `?modelo=roto` (URL inexistente) → se ve el SVG y no hay error sin capturar. Con el héroe fuera de vista 2 s → `renderer.info.render.frame` no cambia.
- [ ] **Step 4:** Medir: tamaño de `dist` (GLB + chunk de three ≤ 3 MB extra) y `renderer.info.render.calls` (objetivo ≤ 60) en alta.
- [ ] **Step 5: Commit.**

### Task 6: Publicar y anotar en la skill

**Files:**
- Modify: `demos/nacar-detailing/README.md`, `.claude/skills/maquetas-3d/SKILL.md`
- Create: `.claude/skills/maquetas-3d/references/coche-threejs.md` (lecciones: preprocesado con gltf-transform, cristal sin transmisión, entorno PMREM propio, espuma instanciada con MeshSurfaceSampler, uniforms de barrido, `environmentRotation` para el destello, pausa por visibilidad, SVG como marcador)

- [ ] **Step 1:** `python3 demos/nacar-detailing/scripts/artefacto.py` y volver a publicar el artefacto existente (`https://claude.ai/artifact/E3XuCdh8amumQPjyZsGmq3`) con el GLB como archivo; comprobar que carga en el visor.
- [ ] **Step 2:** Escribir la referencia de la skill y la sección del README.
- [ ] **Step 3: Commit y push** a `ccr-122e413e-e2ehja`.

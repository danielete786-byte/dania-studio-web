---
name: diseno-interfaces
description: "Sistema de diseño base para webs (lo que el vídeo atribuye a «Interfaces»): elegir y combinar tipografías, escala de tamaños, interlineado, espaciado entre secciones, color de acento, contraste y decidir dónde tiene sentido animar. Úsala SIEMPRE antes de diseñar o rediseñar una página o sección, al cambiar fuentes, tamaños o márgenes, cuando la web «se ve genérica», «poco profesional», «desordenada» o «hecha con IA», cuando se pida «mejorar el diseño» o «darle un acabado más cuidado», o cuando se mencione Interfaces, aunque el usuario no hable de tipografía explícitamente."
---

# Diseño de interfaces: la base visual

La mayoría de webs hechas con IA fallan por lo mismo: valores sueltos (un tamaño aquí, otro allá), una sola fuente sin contraste, el color de acento por todas partes y animación en todo. Esta skill convierte esas decisiones en un **sistema** pequeño y coherente, y lo aplica.

Orden de trabajo: **auditar → definir el sistema → aplicarlo → verificar**. No toques componentes antes de tener el sistema escrito: si no, cada arreglo crea otro valor suelto.

## 1. Auditar lo que hay

```bash
python3 .claude/skills/diseno-interfaces/scripts/auditar_diseno.py src index.html tailwind.config.js
python3 .claude/skills/diseno-interfaces/scripts/contraste.py "#B8862B" "#FFFFFF"   # texto sobre fondo
```

`auditar_diseno.py` lista familias, grosores, tamaños de texto, espaciados, tracking, interlineados y colores, con cuántas veces aparece cada uno y avisos (demasiados tamaños, valores arbitrarios, grosores muy finos…). Reconoce como tokens los tamaños en px declarados en el `fontSize` de `tailwind.config` y las variables CSS (`--color: #…`), así que solo avisa de lo que de verdad está fuera del sistema. `contraste.py` da la relación WCAG de cualquier par de colores. Lee el informe y anota los 3-5 problemas principales antes de proponer nada.

## 2. Definir el sistema (tokens)

Escríbelo en `tailwind.config.js` (`theme.extend`) o como variables CSS, nunca disperso por los componentes.

### Tipografía
- **Máximo dos familias.** Una de titulares con carácter y una de texto neutra. El contraste tiene que ser estructural (serif + sans, o grotesca expresiva + sans neutra); dos sans parecidas se leen como un error.
  Parejas que funcionan con Inter (todas en Google Fonts): Instrument Serif o Fraunces (elegante, editorial), Bricolage Grotesque o Unbounded (creativa, con personalidad), Sora o Manrope (tecnológica, limpia). Elige por la personalidad de la marca, no por moda.
- **Grosores: tres como mucho** (p. ej. 400 texto, 500 interfaz, 600 énfasis). Los finos (100-200) solo en tamaños enormes (≥ 96 px) y sobre fondos con mucho contraste; por debajo pierden legibilidad y parecen frágiles.
- **Escala modular**, no tamaños a ojo. Ratio 1.25 en móvil y 1.333 en escritorio, base 16-17 px. Usa `clamp()` para que crezca de forma fluida:

  | token | uso | valor |
  |---|---|---|
  | `xs` | etiquetas, kicker | 12-13 px |
  | `sm` | texto secundario | 14-15 px |
  | `base` | párrafos | 16-17 px |
  | `lg` | entradillas | `clamp(18px, 1.2vw + 14px, 21px)` |
  | `xl` | títulos de tarjeta | `clamp(20px, 1.4vw + 15px, 26px)` |
  | `2xl` | subtítulos | `clamp(26px, 2.2vw + 16px, 36px)` |
  | `3xl` | títulos de sección | `clamp(36px, 4vw + 16px, 64px)` |
  | `display` | portada, CTA | `clamp(48px, 7vw + 16px, 120px)` |

  6-8 tamaños en total. Si el audit encuentra 12, sobran 4.
- **Interlineado**: párrafos 1.5-1.65; títulos 1.05-1.2; display 0.95-1.05.
- **Tracking**: negativo en display (−0.02 a −0.04 em), 0 en texto, positivo solo en mayúsculas pequeñas (0.08-0.2 em). Más de 0.25 em se lee como letras sueltas. Usa **un único** tracking para todas las etiquetas en mayúsculas.
- **Mayúsculas y unidades**: `text-transform: uppercase` convierte «µm» en «ΜM», que se lee «MM» (milímetros). Deja las unidades fuera del `span` en mayúsculas.
- **Medida**: 45-75 caracteres por línea (`max-w-[60ch]` o `max-w-prose`). Títulos con `text-wrap: balance`, párrafos con `text-wrap: pretty`.

### Espaciado
- Base de 4/8 px: usa la escala de Tailwind (`4, 6, 8, 12, 16, 24, 32…`) y evita `p-[37px]`.
- **Proximidad**: lo que va junto, cerca; entre grupos, 2-3 veces más. El espacio interno de un componente siempre es menor que el que lo separa del siguiente.
- Un único padding vertical de sección (p. ej. `py-24 md:py-32`) y uno para secciones «héroe». Repetirlo es lo que da ritmo.
- Un ancho de contenido (`max-w-7xl`) y uno de lectura (`max-w-3xl`). No inventes un tercero sin motivo.

### Color
- Proporción 60-30-10: fondo dominante, color de estructura, acento. El acento (CTA, dato clave, un subrayado) pierde fuerza si aparece en todas partes.
- **Contraste mínimo WCAG AA**: 4.5:1 en texto normal, 3:1 en texto ≥ 24 px (o ≥ 19 px en negrita) y en iconos. Los dorados y amarillos sobre blanco casi nunca llegan: úsalos sobre fondos oscuros, como decoración no textual o en una versión oscurecida para texto. Compruébalo con `contraste.py`, no a ojo.

### Movimiento: decidir dónde animar
Anima solo si la animación hace algo:
1. **Explica**: un cambio de estado, de dónde viene o adónde va algo.
2. **Responde**: hover, pulsación, foco.
3. **Dirige la atención**: un único momento protagonista por página.
4. **Da continuidad** entre dos estados (abrir/cerrar, paso de escena).

Si no cumple ninguna, quítala. Presupuesto orientativo: un momento «wow», entradas discretas solo en los bloques que importan (opacidad + 12-24 px, 400-700 ms) y microinteracciones de 120-250 ms. Respeta siempre `prefers-reduced-motion`. Para implementarlo, usa la skill `animar-disenos`.

## 3. Aplicar

1. Mete los tokens en la configuración y carga las fuentes (Google Fonts con `display=swap` y solo los grosores usados).
2. Sustituye los valores sueltos por tokens, sección por sección. En cada una, decide **un** elemento protagonista (el más grande o con más contraste) y baja el resto.
3. Revisa que los textos secundarios tengan suficiente contraste: el gris muy claro sobre blanco es un fallo típico.
4. No cambies textos ni estructura salvo que el usuario lo pida: esta skill trata el sistema visual.

## 4. Verificar

- Vuelve a pasar `auditar_diseno.py`: menos tamaños, cero valores arbitrarios sin motivo, tres grosores o menos.
- Capturas a 1440 × 900 y 390 × 844 (en este repo, `shoot.mjs` ya hace un recorrido completo). Míralas: ¿se distingue a la primera qué es lo importante en cada sección? ¿Hay líneas de párrafo larguísimas? ¿Algún título se parte feo en móvil?
- Pares texto/fondo críticos pasados por `contraste.py`.

Cuenta al usuario qué ha cambiado y por qué en pocas líneas, con antes y después si hay capturas.

## En este proyecto (DanIA Studio)

- Stack: Vite + React + Tailwind 3 + GSAP/ScrollTrigger + Lenis + three.js. Textos en `src/content.ts`, estilos globales en `src/index.css`.
- Marca: azul marino `#0A1330`, dorados `#F2C94C` / `#D4A537` / `#B8862B`, fondo blanco. El degradado dorado (`.gold-text`, `.gold-bg`) es el acento: resérvalo para CTA y palabras clave.
- Hoy usa solo Inter, con titulares en grosor 200 (`.h-display`) y muchos tamaños sueltos en píxeles: es el primer sitio donde aplicar esta skill.

---
name: fondos-web
description: "Fondos que dan atmósfera a una web o sección (lo que el vídeo atribuye a «Backgrounds Supply»): degradados de malla, auroras, grano, rejillas, focos de luz, paisajes oscuros, o imágenes de fondo (fotos o IA) optimizadas, ajustadas al color de la marca y con el texto legible encima. Úsala cuando el usuario pida un fondo, «ambiente», «atmósfera», que una sección «se vea más premium», «menos plana» o «más cinematográfica», o cuando vaya a usar una imagen grande detrás de un texto, o mencione Backgrounds Supply, aunque no diga la palabra «fondo»."
---

# Fondos con atmósfera

Un buen fondo define el ambiente de una sección sin que nadie lo mire directamente. Si el fondo llama más la atención que el contenido, sobra.

## 1. Decide: código o imagen

| | Fondo con código (CSS) | Fondo con imagen |
|---|---|---|
| Ejemplos | Malla de degradados, aurora, grano, rejilla, foco, horizonte | Paisaje, textura, foto de producto, render de IA |
| Peso | ~0 KB | 50-300 KB por tamaño |
| Color de marca | Exacto | Hay que ajustarlo (duotono o tinte) |
| Cuándo | Por defecto, sobre todo en secciones de contenido | Cuando hace falta realismo fotográfico o una escena concreta |

Recetas de código en `references/recetas.md`. Si basta un degradado con grano, no uses una imagen.

## 2. Fondo con imagen

### Origen
- **Backgrounds Supply** (externo): según sus fichas, es una biblioteca de fondos generados con IA a 6K que incluye los prompts de Midjourney usados, con colecciones nuevas cada semana (otra ficha habla de más de 1200 degradados y visuales). Claude no puede descargarlos desde aquí: el usuario los descarga y revisa la **licencia de uso comercial** en la web antes de publicar.
- **Propia o generada**: si el usuario genera la imagen, pídela ya en la paleta de la marca y con una zona tranquila donde irá el texto.

### Prepararla: `scripts/optimizar_fondo.py`

```bash
O=.claude/skills/fondos-web/scripts/optimizar_fondo.py
python3 $O ~/Descargas/montanas-6k.png public/fondos/montanas
python3 $O fondo.jpg public/fondos/proceso --duotono "#0A1330,#D4A537" --texto "#FFFFFF"
python3 $O fondo.jpg public/fondos/hero --tinte "#0A1330" --fuerza 0.35 --oscurecer 0.1 --texto "#FFFFFF" --zona 0,0.3,0.6,0.8
```

- Genera anchos 640/1280/1920/2560 (nunca amplía) en AVIF, WebP y JPG. Un original de 6K suele bajar de 20-30 MB a menos de 300 KB por tamaño.
- **Ajuste a la marca**: `--duotono` recolorea por luminancia con 2-3 colores (el más radical: la imagen queda en la paleta); `--tinte` + `--fuerza` lo hace de forma más sutil; también `--oscurecer`, `--saturacion` y `--desenfoque` (un fondo desenfocado deja protagonismo al texto).
- **Legibilidad**: con `--texto` (color del texto) y `--zona` (dónde irá, en fracciones `x0,y0,x1,y1`) mide el contraste en el 5 % más desfavorable de esa zona y calcula la opacidad mínima del velo para cumplir 4.5:1 (texto normal) y 3:1 (titulares). Aplica ese velo solo en la zona del texto (receta 7), no en toda la imagen. Si el fondo debe verse vivo y el velo necesario es alto (más de 0.4), mejor un panel esmerilado detrás del texto (receta 8), con `--velo` igual al color del panel.
- Imprime un `<picture>` y un CSS listos para pegar, el color medio (para pintar el fondo mientras carga) y un placeholder diminuto en base64.
- Respeta la transparencia de los PNG (sirve también para maquetas exportadas).

No subas el original de 6K al repo: guárdalo fuera de `public/` (o en una carpeta ignorada por git).

### Insertarla
- Si es el **fondo de la portada** (lo primero que se ve), usa el `<picture>` con `fetchpriority="high"`: cuenta para el LCP (lo que tarda en verse lo principal) y el navegador lo descarga antes.
- Si está más abajo, el CSS (`background` + `image-set`) o el `<img>` con `loading="lazy"`.
- Evita `background-attachment: fixed`: va mal en iOS y fuerza repintados. Para el efecto parallax, usa transform con scroll (skill `animar-disenos`).

## 3. Reglas

- **Uno o dos fondos con protagonismo por página.** El resto, lisos o con textura mínima: el contraste entre secciones es lo que da ritmo.
- **Del color de la marca**: un paisaje azul frío en una web dorada y azul marino desentona aunque sea precioso. Ajústalo con duotono o tinte.
- **Texto siempre legible**: compruébalo con números (`--texto`), no a ojo, y en móvil, donde el recorte cambia y el texto puede caer en otra zona de la imagen.
- **Movimiento lento o ninguno**: auroras de 20 s o más, nada que parpadee. Respeta `prefers-reduced-motion`.

## 4. Verificar

Capturas a 1440 px y 390 px de la sección: ¿se lee el texto en ambas? ¿El recorte en móvil deja lo importante a la vista (ajusta `object-position`)? Revisa el peso en la pestaña Network y que el placeholder o color medio evite el «flash» en blanco.

## En este proyecto (DanIA Studio)

- La web es clara (blanco, azul marino `#0A1330`, dorados). Un fondo oscuro con atmósfera encaja en las secciones ya oscuras: «Cómo trabajamos» (`#proceso`, `bg-navy`). En las secciones blancas, como mucho una textura muy suave (rejilla o puntos con máscara, o `.grano.grano-claro`).
- El CTA (`#contacto`) ya tiene un resplandor dorado radial y el logo 3D: no le pongas una imagen detrás.
- Duotono de marca: `--duotono "#0A1330,#D4A537"` (o `"#050916,#0A1330,#D4A537"` para que quede más oscuro).

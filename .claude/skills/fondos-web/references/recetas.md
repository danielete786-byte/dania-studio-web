# Fondos generados con CSS

No pesan nada en imágenes, se adaptan a cualquier tamaño y usan los colores exactos de la marca. Son clases para `src/index.css` (o un `<style>`). Hay dos tipos:

- **Fondos de sección** (1, 2, 5, 6): se ponen en la propia sección. No fijan `position`, para no pisar un `sticky` o `fixed`: la sección tiene que estar posicionada (`relative`, o `sticky` si es el escenario fijo de una historia de scroll).
- **Capas** (3, 4, 7): van en un `div` vacío dentro de la sección. Así se pueden combinar sin pisarse y las máscaras no ocultan el contenido.

```html
<section class="relative overflow-hidden fondo-horizonte">
  <div aria-hidden class="capa grano"></div>
  <div aria-hidden class="capa vineta"></div>
  <div class="relative z-10">…contenido…</div>
</section>
```

```css
.capa { position: absolute; inset: 0; pointer-events: none; }
```

Índice: 1 malla de degradados · 2 aurora animada · 3 grano · 4 rejilla o puntos · 5 foco que sigue al ratón · 6 horizonte nocturno · 7 viñeta y velo · 8 panel esmerilado

## 1. Malla de degradados (mesh) — fondo de sección

```css
.fondo-malla {
  --a: #0A1330; --b: #1C2A5A; --c: #D4A537;
  background:
    radial-gradient(60% 50% at 15% 20%, color-mix(in srgb, var(--c) 45%, transparent), transparent 70%),
    radial-gradient(50% 60% at 85% 30%, color-mix(in srgb, var(--b) 90%, transparent), transparent 70%),
    radial-gradient(70% 60% at 50% 100%, color-mix(in srgb, var(--c) 20%, transparent), transparent 70%),
    var(--a);
}
```
Tres o cuatro manchas como máximo. Se mueven cambiando los `at x% y%`.

## 2. Aurora animada — fondo de sección

```css
.fondo-aurora { overflow: hidden; isolation: isolate; background: #0A1330; }   /* la sección debe estar posicionada */
.fondo-aurora::before, .fondo-aurora::after {
  content: ''; position: absolute; z-index: -1; width: 55%; aspect-ratio: 1; border-radius: 50%;
  filter: blur(90px); opacity: .45; will-change: transform;
}
.fondo-aurora::before { background: #D4A537; top: -35%; left: -10%; animation: aurora-a 22s ease-in-out infinite alternate; }
.fondo-aurora::after  { background: #2B3F8F; bottom: -45%; right: -10%; animation: aurora-b 28s ease-in-out infinite alternate; }
@keyframes aurora-a { to { transform: translate(35%, 25%) scale(1.15); } }
@keyframes aurora-b { to { transform: translate(-30%, -20%) scale(.9); } }
@media (prefers-reduced-motion: reduce) { .fondo-aurora::before, .fondo-aurora::after { animation: none; } }
```
La receta no fija `position` a propósito: pon tú `relative`, o `sticky` si es el escenario fijo de una historia de scroll. Si la receta lo fijara, pisaría el `sticky` de Tailwind según el orden del CSS. Animaciones lentas (20 s o más): si se nota que se mueve, distrae. Las manchas se miden respecto a la sección, así que funcionan igual en una franja baja que en una sección a pantalla completa.

## 3. Grano (ruido) — capa

Evita las bandas en los degradados y da textura de película:

```css
.grano {
  opacity: .5; mix-blend-mode: soft-light;          /* fondos oscuros: .3-.6 (con overlay apenas se nota) */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.grano-claro { opacity: .12; mix-blend-mode: multiply; }   /* fondos blancos: .08-.15, junto a .grano */
```

## 4. Rejilla o puntos con desvanecido — capa

```css
.rejilla {
  --linea: rgb(10 19 48 / .07);
  background-image: linear-gradient(var(--linea) 1px, transparent 1px), linear-gradient(90deg, var(--linea) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 75%);
}
.puntos {
  background-image: radial-gradient(rgb(212 165 55 / .4) 1.2px, transparent 1.6px);
  background-size: 18px 18px;
  mask-image: linear-gradient(to bottom, #000, transparent 85%);
}
```
La máscara es la clave: una rejilla sin desvanecer parece papel milimetrado. Sobre azul marino, sube la línea a `rgb(255 255 255 / .06)`.

## 5. Foco que sigue al ratón — fondo de sección

```css
.fondo-foco { background: #0A1330; }
.fondo-foco::before {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(600px circle at var(--mx, 50%) var(--my, 40%), rgb(242 201 76 / .16), transparent 60%);
}
```
```ts
el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`) })
```
En este repo, las tarjetas `.card` ya usan esta técnica: si la pones en un fondo, que no compita con ellas en la misma vista.

## 6. Horizonte nocturno (paisaje oscuro sin imagen) — fondo de sección

Cielo, resplandor en el horizonte, montañas y reflejo en el agua:

```css
.fondo-horizonte {
  overflow: hidden;
  background:
    radial-gradient(80% 40% at 50% 62%, rgb(242 201 76 / .28), transparent 70%),
    linear-gradient(to bottom, #050916 0%, #0A1330 45%, #1C2A5A 62%, #0A1330 63%, #050916 100%);
}
.fondo-horizonte::before {                                   /* montañas */
  content: ''; position: absolute; left: 0; right: 0; top: 40%; height: 23%; background: #070C1F;
  clip-path: polygon(0 100%, 0 60%, 8% 40%, 16% 62%, 27% 18%, 38% 58%, 47% 35%, 58% 70%, 68% 25%, 79% 55%, 88% 38%, 100% 66%, 100% 100%);
}
.fondo-horizonte::after {                                    /* reflejo en el agua */
  content: ''; position: absolute; left: 0; right: 0; top: 63%; bottom: 0;
  background: repeating-linear-gradient(to bottom, rgb(242 201 76 / .07) 0 2px, transparent 2px 9px);
  mask-image: linear-gradient(to bottom, #000, transparent 70%);
}
```
Para una foto real, usa una imagen (de Backgrounds Supply o propia) pasada por `optimizar_fondo.py`.

## 7. Viñeta y velo — capa

```css
.vineta { background: radial-gradient(ellipse at center, transparent 55%, rgb(5 9 22 / .55)); }
/* Velo solo donde va el texto (izquierda): mejor que oscurecer toda la imagen */
.velo-izq { background: linear-gradient(90deg, rgb(10 19 48 / .75) 0%, rgb(10 19 48 / .35) 45%, transparent 70%); }
```
La opacidad que necesita el velo la calcula `optimizar_fondo.py --texto … --zona …`.

## 8. Panel esmerilado — sobre fondos vivos

Si el fondo tiene que verse con todo su color (una foto vistosa, una textura de marca), no lo oscurezcas entero: pon el texto en un panel translúcido y deja la imagen viva alrededor.

```css
.panel-esmerilado {
  background: color-mix(in srgb, #0E0F13 62%, transparent);      /* opacidad ≥ la que pide optimizar_fondo.py */
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / .1);
  -webkit-backdrop-filter: blur(18px) saturate(1.15); backdrop-filter: blur(18px) saturate(1.15);
  border-radius: 28px;
}
```
La opacidad del panel se calcula igual que la de un velo: `optimizar_fondo.py … --texto "#F6F4FA" --zona <zona del panel> --velo "#0E0F13"`. El desenfoque ayuda, pero no lo cuentes para el contraste, porque hay navegadores que no lo aplican.


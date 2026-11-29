# Recetas de animación (React + GSAP)

Todas asumen este esqueleto. Cambia el contenido del `context` según la receta.

```tsx
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

export function Pieza() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return                       // se queda en su estado final (el del CSS)
    const ctx = gsap.context(() => {
      // ... receta aquí; los selectores se buscan solo dentro de root
    }, root)
    return () => ctx.revert()
  }, [])
  return <div ref={root}>{/* capas */}</div>
}
```

Índice: 1 entrada escalonada · 2 flotación · 3 parallax · 4 máscara · 5 texto · 6 scroll-scrub · 7 secuencia de fotogramas · 8 brillo · 9 trazo · 10 masas que se funden

---

## 1. Entrada escalonada

```tsx
gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 80%', once: true } })
  .from('[data-capa="fondo"]',   { opacity: 0, scale: 1.06, duration: 1.4, ease: 'expo.out' })
  .from('[data-capa="sujeto"]',  { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out' }, '-=1.0')
  .from('[data-capa="detalle"]', { opacity: 0, y: 16, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, '-=0.7')
  .from('[data-capa="texto"]',   { opacity: 0, y: 20, stagger: 0.1, duration: 0.9, ease: 'power3.out' }, '-=0.6')
```
Los solapes (`'-=…'`) hacen que se lea como un solo gesto y no como cuatro animaciones en fila.

## 2. Flotación (idle loop)

```tsx
gsap.to('[data-capa="sujeto"]', { y: -12, rotation: 1.5, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
gsap.to('[data-capa="sombra"]', { scale: 0.92, opacity: 0.6, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 })
```
La sombra que se encoge cuando el objeto sube es lo que lo hace creíble. Amplitudes pequeñas: 8-16 px y 1-3°.

## 3. Parallax por capas (ratón)

```tsx
const capas = gsap.utils.toArray<HTMLElement>('[data-profundidad]')
const setters = capas.map(el => ({
  x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }),
  y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }),
  d: Number(el.dataset.profundidad),         // p. ej. 0.2 fondo, 0.6 sujeto, 1 detalles
}))
const onMove = (e: PointerEvent) => {
  const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5
  setters.forEach(s => { s.x(nx * 30 * s.d); s.y(ny * 20 * s.d) })
}
addEventListener('pointermove', onMove)
return () => removeEventListener('pointermove', onMove)  // la función que devuelve el context se ejecuta en ctx.revert() (GSAP ≥ 3.11)
```
Con scroll en vez de ratón: `gsap.to(el, { yPercent: -20 * d, ease: 'none', scrollTrigger: { trigger: root.current, scrub: true } })`.
En táctil no hay puntero: desactívalo con `matchMedia('(hover: hover)')`.

## 4. Revelado con máscara

```tsx
gsap.fromTo('[data-revelar]',
  { clipPath: 'inset(0 0 100% 0)' },
  { clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'expo.inOut', stagger: 0.12,
    scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } })
gsap.from('[data-revelar] img', { scale: 1.2, duration: 1.6, ease: 'expo.out',
  scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } })
```
La imagen que se reduce mientras la máscara se abre da sensación de cámara.

## 5. Texto por líneas o palabras

Sin plugins: parte el texto en el JSX.
```tsx
const Palabras = ({ t }: { t: string }) => <>{t.split(' ').map((w, i) =>
  <span key={i} className="inline-block overflow-hidden align-bottom">
    <span className="palabra inline-block">{w}&nbsp;</span></span>)}</>

// en el context:
gsap.from('.palabra', { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.05,
  scrollTrigger: { trigger: root.current, start: 'top 80%', once: true } })
```
Deja el texto completo accesible: el `h1`/`p` contiene las palabras reales, solo envueltas en `span`.

## 6. Scroll-scrub con pin

```tsx
gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=200%', pin: true, scrub: 0.6 } })
  .to('[data-capa="sujeto"]', { scale: 1.4, rotation: -8 })
  .to('[data-capa="texto"]', { opacity: 0, y: -40 }, '<')
  .from('[data-capa="detalle"]', { opacity: 0, stagger: 0.1 })
```
Con Lenis, conecta `lenis.on('scroll', ScrollTrigger.update)` (ya está en este repo). La alternativa sin `pin` es una sección alta (`h-[300vh]`) con un hijo `sticky top-0 h-screen`, como hace `src/Hero.tsx`: va mejor con Lenis y en móvil.

## 7. Secuencia de fotogramas

Útil para enseñar un render 3D que gira o se monta. Coste: N imágenes (JPG de calidad 70-80, 1600 px de ancho como máximo, la mitad en móvil). Patrón: precargar `Image()`, dibujar en `canvas` con `drawImage` según `progress * (N - 1)` y redibujar en `resize`. `src/Hero.tsx` es una implementación completa que puedes copiar. Para extraer fotogramas de un vídeo:
```bash
ffmpeg -i render.mp4 -vf "fps=30,scale=1600:-1" -q:v 4 public/frames/%04d.jpg
```

## 8. Brillo que recorre (shine)

```css
.shine { position: relative; overflow: hidden; }
.shine::after { content: ''; position: absolute; inset: 0; transform: translateX(-120%);
  background: linear-gradient(105deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%); }
.shine:hover::after { transform: translateX(120%); transition: transform .9s cubic-bezier(.16,1,.3,1); }
```
En bucle con GSAP: `gsap.to('.shine-loop::after')` no funciona (pseudo-elementos). Usa un `<span>` real dentro del elemento y anímalo con `x: '240%'` y `repeat: -1, repeatDelay: 3`.

## 9. Trazo que se dibuja

```tsx
<path className="trazo" d="…" pathLength={1} strokeDasharray="1" strokeDashoffset="1" fill="none" stroke="currentColor" />

gsap.to('.trazo', { strokeDashoffset: 0, ease: 'none',
  scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 50%', scrub: 0.6 } })
```
`pathLength={1}` evita tener que medir la longitud del trazo. En este repo, la línea de circuito de «Proceso» usa esta técnica.

## 10. Masas que se funden (filtro «goo»)

Espuma, líquido, humo, gotas que se unen: círculos SVG que, al tocarse, se funden en una sola masa. Se animan los círculos por separado (escala, posición) y el filtro los une.

```html
<filter id="goo" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="400" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>
  <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"/>
</filter>
<g filter="url(#goo)"> …círculos de colores planos… </g>
<g> …burbujas pequeñas con degradado y brillo, sin filtro, para dar textura… </g>
```
- `stdDeviation` decide cuánto se funden (5-9), y los dos últimos números de la matriz, lo nítido del borde.
- Masa con filtro debajo + detalles nítidos encima: sin la capa de detalle, la masa parece plastilina.
- `filterUnits="userSpaceOnUse"` con una región ajustada: el filtro se recalcula en cada fotograma de la animación y una región enorme da tirones en móvil.
- `color-interpolation-filters="sRGB"`: con el valor por defecto (linearRGB) los colores se mezclan más oscuros.

---

## Microinteracciones (CSS)

```css
.boton { transition: transform .2s cubic-bezier(.33,1,.68,1), box-shadow .2s; }
.boton:hover { transform: translateY(-2px); }
.boton:active { transform: translateY(0) scale(.98); transition-duration: .08s; }
```
Entre 120 y 250 ms. Más lento se siente torpe; más rápido, imperceptible.

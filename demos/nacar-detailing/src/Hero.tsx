import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import cocheSvg from './coche.svg?raw'
import { pasos } from './datos'
gsap.registerPlugin(ScrollTrigger)

const NS = 'http://www.w3.org/2000/svg'
// Perfil superior de la carrocería (coordenadas del SVG) para posar la espuma encima
const PERFIL: [number, number][] = [[60, 238], [96, 205], [200, 180], [345, 138], [515, 119], [625, 156], [690, 197], [850, 214], [966, 262]]
const techo = (x: number) => {
  for (let i = 1; i < PERFIL.length; i++) {
    const [x0, y0] = PERFIL[i - 1], [x1, y1] = PERFIL[i]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return 262
}
const azar = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
// [claro, base, crema]: crema es el color plano de la manta de espuma
const TONOS: Record<string, [string, string, string]> = {
  rosa: ['#FFD3E9', '#FF6FB5', '#FFB8DC'], azul: ['#CFF1FC', '#4CC9F0', '#AEE7FA'],
  amarillo: ['#FFF0BF', '#FFD23F', '#FFE48A'], blanco: ['#FFFFFF', '#E4E2EE', '#F7F5FC'],
}

type Burbuja = { el: SVGCircleElement; x: number; y: number }

// Espuma en dos capas: una manta cremosa (círculos grandes fundidos con el filtro «goo» del SVG)
// y encima burbujas pequeñas con brillo, que dan la textura. Así se lee como espuma y no como bolas.
function crearEspuma(svg: SVGSVGElement): Burbuja[] {
  const defs = svg.querySelector('defs')!
  for (const [k, [claro, base]] of Object.entries(TONOS)) {
    const g = document.createElementNS(NS, 'radialGradient')
    g.id = 'b-' + k
    g.setAttribute('cx', '.36'); g.setAttribute('cy', '.32'); g.setAttribute('r', '.75')
    g.innerHTML = `<stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${claro}"/><stop offset="1" stop-color="${base}" stop-opacity=".9"/>`
    defs.appendChild(g)
  }
  const manta = svg.querySelector('.espuma-manta')!, capa = svg.querySelector('.espuma-burbujas')!
  const rnd = azar(42), lista: Burbuja[] = []
  const zonas = ['rosa', 'azul', 'amarillo']
  const punto = (margen: number) => {
    const x = 64 + rnd() * 900, top = techo(x)
    const y = top - margen + rnd() * (282 - top) * 0.9
    const zona = Math.min(2, Math.max(0, Math.floor((x / 1000) * 3 + (rnd() - 0.5) * 0.9)))
    return { x, y, color: rnd() < 0.14 ? 'blanco' : zonas[zona] }
  }
  const circulo = (padre: Element, x: number, y: number, r: number, attrs: Record<string, string>) => {
    const c = document.createElementNS(NS, 'circle')
    c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', r.toFixed(1))
    for (const [k, v] of Object.entries(attrs)) c.setAttribute(k, v)
    padre.appendChild(c); lista.push({ el: c, x, y })
  }
  for (let i = 0; i < 90; i++) {
    const p = punto(4)
    circulo(manta, p.x, p.y, 16 + rnd() * 20, { fill: TONOS[p.color][2] })
  }
  const burbujas = Array.from({ length: 260 }, () => ({ ...punto(14), r: 2.5 + Math.pow(rnd(), 2.2) * 15 }))
    .sort((a, b) => b.r - a.r)                       // las pequeñas por delante
  for (const b of burbujas)
    circulo(capa, b.x, b.y, b.r, { fill: `url(#b-${b.color})`, stroke: 'rgba(255,255,255,.65)', 'stroke-width': '.6' })
  // Lámina de agua del aclarado
  const agua = svg.querySelector('.agua')!
  agua.innerHTML = `<g class="lamina" opacity="0">${Array.from({ length: 16 }, (_, k) =>
    `<line x1="${-k * 7}" y1="96" x2="${-k * 7 - 20}" y2="300" stroke="#D6F2FF" stroke-opacity="${(0.75 - k * 0.045).toFixed(2)}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    ${Array.from({ length: 10 }, (_, k) => `<circle cx="${-10 - k * 9}" cy="${140 + ((k * 37) % 150)}" r="2.5" fill="#E8F8FF" opacity=".8"/>`).join('')}</g>`
  return lista
}

function TechoLed() {
  const r = 38, w = Math.sqrt(3) * r
  const hex = (cx: number, cy: number) =>
    'M' + [[0, -r], [w / 2, -r / 2], [w / 2, r / 2], [0, r], [-w / 2, r / 2], [-w / 2, -r / 2]]
      .map(([x, y]) => `${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}`).join(' L') + ' Z'
  const d = [hex(w / 2, r), hex(0, 2.5 * r), hex(w, 2.5 * r), hex(0, -0.5 * r), hex(w, -0.5 * r)].join(' ')
  const mascara = 'linear-gradient(#000 0%, rgba(0,0,0,.4) 28%, transparent 75%)'
  return (
    <svg aria-hidden className="absolute inset-x-0 top-0 h-[52%] w-full"
      style={{ maskImage: mascara, WebkitMaskImage: mascara, filter: 'drop-shadow(0 0 5px rgba(235,240,255,.5))' }}>
      <defs><pattern id="hexLed" width={w} height={3 * r} patternUnits="userSpaceOnUse">
        <path d={d} fill="none" stroke="rgba(235,240,255,.42)" strokeWidth="2.5" /></pattern></defs>
      <rect width="100%" height="100%" fill="url(#hexLed)" />
    </svg>
  )
}

export default function Hero() {
  const seccion = useRef<HTMLElement>(null), lienzo = useRef<HTMLDivElement>(null)
  const [paso, setPaso] = useState(0)
  const [reducido] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const svg = lienzo.current!.querySelector('svg')!
    const burbujas = crearEspuma(svg)
    const q = (s: string) => svg.querySelector(s)!
    if (reducido) {                                   // estado final, sin movimiento
      gsap.set(burbujas.map(b => b.el), { scale: 0 }); gsap.set(q('.polvo-rect'), { attr: { x: 1100 } })
      gsap.set(q('.halo'), { opacity: 0.85 }); gsap.set(q('.reflejo-led'), { opacity: 0.5 })
      gsap.set(q('.reflejo-suelo'), { opacity: 0.2 }); setPaso(3)
      return
    }
    let actual = 0
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: seccion.current, start: 'top top', end: 'bottom bottom', scrub: 0.6,
          onUpdate: s => { const p = s.progress, n = p < 0.05 ? 0 : p < 0.46 ? 1 : p < 0.79 ? 2 : 3
            if (n !== actual) { actual = n; setPaso(n) } } },
      })
      // 1. La espuma sube de abajo arriba
      const orden = [...burbujas].sort((a, b) => b.y - a.y)
      orden.forEach((b, i) => tl.fromTo(b.el, { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.07, ease: 'power3.out' }, 0.05 + (i / orden.length) * 0.32))
      // 2. Aclarado: la lámina de agua barre de izquierda a derecha y se lleva espuma y polvo
      const lamina = q('.lamina')
      tl.fromTo(lamina, { x: -40 }, { x: 1080, duration: 0.3 }, 0.48)
        .to(lamina, { opacity: 1, duration: 0.02 }, 0.48)
        .to(lamina, { opacity: 0, duration: 0.03 }, 0.76)
        .fromTo(q('.polvo-rect'), { attr: { x: 0 } }, { attr: { x: 1100 }, duration: 0.3 }, 0.48)
      burbujas.forEach(b => tl.to(b.el, { y: '+=60', scale: 0, opacity: 0, duration: 0.05, ease: 'power2.in' },
        0.47 + ((b.x + 40) / 1120) * 0.3))
      // 3. Pintura limpia = espejo: aparece el techo LED reflejado, el suelo refleja el coche,
      //    pasa el brillo y se enciende el faro
      tl.fromTo(q('.reflejo-led'), { opacity: 0 }, { opacity: 0.5, duration: 0.12 }, 0.74)
        .fromTo(q('.reflejo-suelo'), { opacity: 0.08 }, { opacity: 0.2, duration: 0.12 }, 0.74)
        .fromTo(q('.brillo'), { attr: { x: -260 } }, { attr: { x: 1150 }, duration: 0.14, ease: 'power1.inOut' }, 0.8)
        .fromTo(q('.halo'), { opacity: 0 }, { opacity: 0.85, duration: 0.06 }, 0.88)
        .to({}, { duration: 0.04 })
    }, seccion)
    return () => ctx.revert()
  }, [reducido])

  return (
    <section ref={seccion} aria-label="El ritual en cuatro pasos" className={reducido ? '' : 'h-[230vh] md:h-[300vh]'}>
      <div className={`${reducido ? 'relative' : 'sticky top-0'} fondo-aurora flex h-[100svh] min-h-[600px] max-h-[1000px] flex-col overflow-hidden bg-grafito`}>
        <TechoLed />
        <div className="capa grano" />
        <div className="canal relative mx-auto flex w-full max-w-contenido flex-1 flex-col pt-24 md:pt-28">
          <p className="etiqueta">Atelier de detailing · Valencia</p>
          <h1 className="ancho mt-5 text-display">
            Triple espuma.<br />Brillo de <span className="font-serif font-normal italic tracking-normal" style={{ fontStretch: '100%' }}>espejo</span>.
          </h1>
          <p className="parrafo mt-6 max-w-[34ch] text-lg text-niebla">Lavado a mano en cuatro fases para coches que no pasan por un túnel. Baja para verlo.</p>
          {/* El coche ocupa el alto que dejan libre el titular y los pasos (alto = 0.42 × ancho, con el reflejo).
              En móvil sobresale un poco del margen para ganar tamaño; el reflejo del suelo pasa por debajo de los pasos. */}
          <div ref={lienzo} className="pointer-events-none mt-auto self-center" style={{ width: 'min(calc(100% + 40px), 1020px, calc((100svh - 490px) * 2.4))', marginBottom: 'calc(min(100%, 1020px) * -0.055)' }}
            dangerouslySetInnerHTML={{ __html: cocheSvg }} />
        </div>
        <ol className="canal relative mx-auto grid w-full max-w-contenido grid-cols-4 gap-3 pb-8 pt-4 md:gap-6">
          {pasos.map((p, i) => (
            <li key={p.n} aria-current={i === paso ? 'step' : undefined}
              className={`border-t pt-3 transition-colors duration-500 ${i === paso ? 'border-perla' : 'border-linea'}`}>
              <span className={`text-xs font-semibold tabular-nums ${i === paso ? 'text-perla' : 'text-niebla'}`}>{p.n}</span>
              <span className={`ml-2 text-sm font-semibold ${i === paso ? 'text-perla' : 'text-niebla'} hidden md:inline`}>{p.titulo}</span>
              <span className="mt-1 hidden text-xs text-niebla md:block">{p.dato}</span>
            </li>
          ))}
        </ol>
        <p className="canal relative mx-auto -mt-4 w-full max-w-contenido pb-6 text-sm text-perla md:hidden" aria-live="polite">
          {pasos[paso].titulo} · <span className="text-niebla">{pasos[paso].dato}</span>
        </p>
      </div>
    </section>
  )
}

import { AbsoluteFill, random, useCurrentFrame } from 'remotion'
import { C } from './tema'

// Fondo con atmósfera (skill fondos-web): malla de degradados (receta 1), bokeh como profundidad de campo
// (maquetas-3d) y grano (receta 3) que cambia en cada fotograma para que parezca película.
const BOKEH = Array.from({ length: 16 }, (_, i) => ({
  x: random(`bx${i}`) * 1080, y: random(`by${i}`) * 1920, r: 60 + random(`br${i}`) * 190,
  calido: random(`bc${i}`) > 0.25, vel: 0.15 + random(`bv${i}`) * 0.35, op: 0.08 + random(`bo${i}`) * 0.14,
}))
const GRANO = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export function Fondo({ intensidad = 1 }: { intensidad?: number }) {
  const f = useCurrentFrame()
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(55% 40% at 20% 22%, rgb(122 74 42 / .55), transparent 70%),
        radial-gradient(60% 45% at 85% 70%, rgb(61 32 21 / .9), transparent 70%),
        radial-gradient(40% 30% at 88% 12%, rgb(168 230 255 / ${0.08 * intensidad}), transparent 70%),
        ${C.espresso}`,
    }}>
      {BOKEH.map((b, i) => (
        <div key={i} style={{
          position: 'absolute', left: b.x - b.r, top: b.y - b.r - f * b.vel, width: b.r * 2, height: b.r * 2, borderRadius: '50%',
          opacity: b.op * intensidad,
          background: `radial-gradient(circle, ${b.calido ? 'rgb(214 150 96)' : 'rgb(168 230 255)'} 0%, transparent 68%)`,
        }} />
      ))}
      <AbsoluteFill style={{ backgroundImage: GRANO, opacity: 0.5, mixBlendMode: 'soft-light',
        backgroundPosition: `${Math.round(random(`g${f}`) * 220)}px ${Math.round(random(`h${f}`) * 220)}px` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgb(10 6 4 / .55))' }} />
    </AbsoluteFill>
  )
}

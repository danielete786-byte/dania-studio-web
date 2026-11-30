import { random } from 'remotion'
import { C, POP, clamp } from './tema'
import { interpolate } from 'remotion'

// El vaso es una función pura de su estado: cada capa es un valor 0→1.
export type EstadoVaso = {
  choco: number      // nivel de chocolate (0 vacío, 1 lleno hasta su altura)
  cafe: number       // nivel de café encima
  nata: number       // pisos de nata que han «caído»
  sirope: number     // trazo del sirope dibujado
  cacao: number      // polvo de cacao asentado
  pajita: number     // pajita entrando
  gotas: number      // condensación (frío)
  luz: number        // luz de recorte azul hielo
  brillo: number     // barrido de brillo sobre el cristal (0→1; <0 = nada)
  ola: number        // amplitud de las olas de la superficie
  fase: number       // fotograma, para mover las olas
  chorro?: { color: string; progreso: number }   // líquido cayendo desde arriba
}

export const VASO_FINAL: EstadoVaso = { choco: 1, cafe: 1, nata: 1, sirope: 1, cacao: 1, pajita: 1, gotas: 1, luz: 0.6, brillo: -1, ola: 3, fase: 0 }

// Geometría (viewBox 600 × 1000): boca en y=250, fondo interior en y=884
const ARRIBA = 250, FONDO = 884, ALTO = FONDO - ARRIBA
const INTERIOR = 'M95 250 L505 250 L466 872 Q464 884 452 884 L148 884 Q136 884 134 872 Z'
const EXTERIOR = 'M84 238 L516 238 L475 900 Q471 915 456 915 L144 915 Q129 915 125 900 Z'
const nivelChoco = (e: EstadoVaso) => FONDO - e.choco * ALTO * 0.47
const nivelCafe = (e: EstadoVaso) => nivelChoco(e) - e.cafe * ALTO * 0.43

function superficie(y: number, amp: number, fase: number, desfase: number) {
  let d = `M70 ${y}`
  for (let x = 70; x <= 530; x += 15) {
    const yy = y + amp * Math.sin(x / 42 + fase * 0.16 + desfase) + amp * 0.5 * Math.sin(x / 19 - fase * 0.23)
    d += ` L${x} ${yy.toFixed(1)}`
  }
  return d + ' L530 960 L70 960 Z'
}

// Pisos de nata: círculos que el filtro «goo» funde en una sola masa (receta 10 de animar-disenos)
const PISOS: [number, number, number, number][] = [   // y relativa, radio, nº de círculos, separación
  [-6, 56, 6, 74], [-62, 52, 5, 72], [-114, 46, 4, 68], [-158, 38, 3, 58], [-194, 30, 1, 0], [-220, 17, 1, 0],
]
const CIRCULOS_NATA = PISOS.flatMap(([y, r, n, sep], piso) =>
  Array.from({ length: n }, (_, i) => ({ x: 300 + (i - (n - 1) / 2) * sep, y, r, piso })))

// Polvo de cacao como semitono (skill efectos-dither): rejilla girada 45°, puntos más grandes en el centro
const POLVO = (() => {
  const pts: { x: number; y: number; r: number; azar: number }[] = []
  const a = Math.PI / 4, paso = 13
  for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) {
    const u = i * paso, v = j * paso
    const x = 300 + u * Math.cos(a) - v * Math.sin(a), y = 150 + u * Math.sin(a) + v * Math.cos(a)
    const dx = (x - 300) / 190, dy = (y - 150) / 105
    const d = dx * dx + dy * dy
    if (d > 1) continue
    const r = 3.6 * Math.exp(-d * 2.2)
    if (r < 0.7) continue
    pts.push({ x, y, r, azar: random(`polvo-${i}-${j}`) })
  }
  return pts
})()

const GOTAS = Array.from({ length: 30 }, (_, i) => {
  const y = 320 + random(`gy${i}`) * 520, t = (y - ARRIBA) / (FONDO - ARRIBA)
  const izq = 95 + t * 39, der = 505 - t * 39
  return { x: izq + 12 + random(`gx${i}`) * (der - izq - 24), y, rx: 2.5 + random(`gr${i}`) * 4.5, azar: random(`ga${i}`) }
})

export function Vaso({ e, ancho = 600 }: { e: EstadoVaso; ancho?: number }) {
  const yChoco = nivelChoco(e), yCafe = nivelCafe(e)
  const baseNata = yCafe + 4
  const pop = (t: number) => interpolate(t, [0, 1], [0, 1], { ...clamp, easing: POP })
  return (
    <svg viewBox="0 0 600 1000" width={ancho} height={(ancho * 1000) / 600} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="interior"><path d={INTERIOR} /></clipPath>
        <clipPath id="exterior"><path d={EXTERIOR} /></clipPath>
        <linearGradient id="gChoco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D2015" /><stop offset="1" stopColor={C.cacao} /></linearGradient>
        <linearGradient id="gCafe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B07E55" /><stop offset=".35" stopColor="#8C5A35" /><stop offset="1" stopColor={C.cafe} /></linearGradient>
        <linearGradient id="gVolumen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset=".3" stopColor="#000" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></linearGradient>
        <linearGradient id="gReflejo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".05" /></linearGradient>
        <radialGradient id="gNata" gradientUnits="userSpaceOnUse" cx="250" cy={baseNata - 170} r="280">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#F6ECDF" /><stop offset="1" stopColor="#D9C2A6" /></radialGradient>
        <radialGradient id="gSombra"><stop offset="0" stopColor="#000" stopOpacity=".6" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <linearGradient id="gBrillo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <filter id="goo" filterUnits="userSpaceOnUse" x="20" y="-60" width="560" height="460" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b" />
          <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
        </filter>
        <filter id="halo" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>

      {/* Sombra de contacto (maquetas-3d: siempre) */}
      <ellipse cx="300" cy="930" rx="270" ry="30" fill="url(#gSombra)" />
      {/* Granos de café junto a la base */}
      {[[96, 942, -24], [508, 938, 30], [560, 955, -60]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx="24" ry="16" fill="#3A1F14" /><path d="M-20 0 C-8 -6 8 6 20 0" stroke={C.espresso} strokeWidth="3" fill="none" />
        </g>))}

      {/* Líquidos dentro del cristal */}
      <g clipPath="url(#interior)">
        <rect x="80" y="240" width="440" height="660" fill="#24150F" opacity=".35" />
        {e.cafe > 0 && <path d={superficie(yCafe, e.ola, e.fase, 1.3)} fill="url(#gCafe)" />}
        {e.choco > 0 && <path d={superficie(yChoco, e.ola * 0.7, e.fase, 0)} fill="url(#gChoco)" />}
        {/* Vetas donde el chocolate se mezcla con el café */}
        {e.cafe > 0.3 && [0, 1, 2].map(i => (
          <path key={i} d={`M${120 + i * 120} ${yChoco + 4} C${160 + i * 120} ${yChoco - 30 - i * 6} ${200 + i * 110} ${yChoco - 14} ${230 + i * 115} ${yChoco - 40}`}
            stroke="#3D2015" strokeWidth="9" strokeLinecap="round" fill="none" opacity={0.45 * Math.min(1, (e.cafe - 0.3) / 0.4)} />))}
        <rect x="80" y="240" width="440" height="660" fill="url(#gVolumen)" />
      </g>

      {/* Pajita (por detrás de la nata) */}
      {e.pajita > 0 && (
        <g transform={`translate(0 ${(1 - pop(e.pajita)) * -760}) rotate(11 400 500)`}>
          <rect x="386" y="-150" width="34" height="760" rx="10" fill={C.hielo} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x="386" y={-140 + i * 64} width="34" height="20" fill="#fff" opacity=".7" transform={`skewY(-28)`} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />)}
        </g>)}

      {/* Cristal: grosor, base y reflejo vertical */}
      <path d={EXTERIOR} fill="#fff" fillOpacity=".05" stroke="#fff" strokeOpacity=".32" strokeWidth="3" />
      <path d="M134 884 L466 884 L470 902 Q468 912 456 912 L144 912 Q132 912 130 902 Z" fill="#fff" opacity=".12" />
      <path d="M118 270 L156 860 L176 860 L142 270 Z" fill="url(#gReflejo)" />
      <path d="M470 300 L452 700" stroke="#fff" strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" />

      {/* Condensación: el vaso está frío */}
      <g opacity={e.gotas}>
        {GOTAS.map((g, i) => (
          <g key={i} opacity={interpolate(e.gotas, [g.azar * 0.6, g.azar * 0.6 + 0.4], [0, 1], clamp)}>
            <ellipse cx={g.x} cy={g.y} rx={g.rx} ry={g.rx * 1.35} fill="#fff" opacity=".22" />
            <circle cx={g.x - g.rx * 0.35} cy={g.y - g.rx * 0.45} r={g.rx * 0.3} fill="#fff" opacity=".8" />
          </g>))}
      </g>

      {/* Luz de recorte azul hielo en el borde derecho (maquetas-3d) */}
      <path d="M516 238 L475 900" stroke={C.hielo} strokeWidth="14" opacity={e.luz * 0.7} filter="url(#halo)" />
      <path d="M516 238 L475 900" stroke={C.hielo} strokeWidth="3.5" opacity={e.luz} strokeLinecap="round" />

      {/* Chorro que cae al servir */}
      {e.chorro && e.chorro.progreso > 0 && e.chorro.progreso < 1 && (() => {
        const p = e.chorro.progreso, grosor = 30 * Math.sin(Math.PI * Math.min(1, p * 1.25))
        const arriba = p > 0.8 ? -400 + (p - 0.8) / 0.2 * 1100 : -400
        const abajo = Math.min(p < 0.15 ? -400 + (p / 0.15) * 1400 : 1000, (e.cafe > 0 ? yCafe : yChoco) + 6)
        const sup = e.cafe > 0 ? yCafe : yChoco
        return (<g>
          {arriba < abajo && <rect x={300 - grosor / 2 + Math.sin(e.fase * 0.5) * 2} y={arriba} width={Math.max(0, grosor)} height={abajo - arriba} rx={grosor / 2} fill={e.chorro.color} />}
          {/* Salpicaduras: gotas en parábola donde el chorro toca el líquido */}
          {p > 0.14 && p < 0.85 && Array.from({ length: 8 }, (_, k) => {
            const t = ((e.fase + k * 3.7) % 11) / 11, lado = k % 2 ? 1 : -1, alto = 75 + ((k * 17) % 60)
            return <circle key={k} cx={300 + lado * (10 + ((k * 7) % 20)) * t * 3} cy={sup - alto * 4 * t * (1 - t)} r={7.5 - t * 4}
              fill={e.chorro!.color} opacity={1 - t * 0.4} />
          })}
        </g>)
      })()}

      {/* Nata: masa fundida con «goo» + sirope dibujándose + cacao en semitono */}
      {e.nata > 0 && (
        <g>
          <g filter="url(#goo)">
            {CIRCULOS_NATA.map((c, i) => {
              const t = pop(interpolate(e.nata, [c.piso / 7, c.piso / 7 + 0.3], [0, 1], clamp))
              return <circle key={i} cx={c.x} cy={baseNata + c.y - (1 - t) * 60} r={c.r * t} fill="url(#gNata)" />
            })}
          </g>
          <path d={`M120 ${baseNata - 20} C170 ${baseNata - 90} 220 ${baseNata - 10} 260 ${baseNata - 80} S340 ${baseNata - 130} 380 ${baseNata - 70} S450 ${baseNata - 40} 470 ${baseNata - 30}
                    M190 ${baseNata - 120} C230 ${baseNata - 180} 300 ${baseNata - 120} 330 ${baseNata - 175} S390 ${baseNata - 190} 400 ${baseNata - 150}`}
            fill="none" stroke="#3B1E12" strokeWidth="11" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - e.sirope} />
          <path d={`M128 ${baseNata - 6} C134 ${baseNata + 40} 128 ${baseNata + 80} 136 ${baseNata + 120}`} fill="none" stroke="#3B1E12" strokeWidth="9"
            strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - interpolate(e.sirope, [0.6, 1], [0, 1], clamp)} />
          {POLVO.map((p, i) => {
            const t = interpolate(e.cacao, [p.azar * 0.7, p.azar * 0.7 + 0.3], [0, 1], clamp)
            return t > 0 ? <circle key={i} cx={p.x} cy={baseNata - 300 + p.y - (1 - t) * 90} r={p.r} fill="#5A3424" opacity={t} /> : null
          })}
        </g>)}

      {/* Barrido de brillo sobre el cristal (receta 8 de animar-disenos) */}
      {e.brillo >= 0 && (
        <g clipPath="url(#exterior)">
          <rect x={-260 + e.brillo * 1000} y="200" width="150" height="760" fill="url(#gBrillo)" transform="skewX(-18)" />
        </g>)}
    </svg>
  )
}

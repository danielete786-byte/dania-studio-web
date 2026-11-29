import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Fondo } from './Fondo'
import { Vaso, VASO_FINAL, type EstadoVaso } from './Vaso'
import { C, POP, SALIDA, STAGGER_LETRAS, clamp, display, muelle, texto, tramo } from './tema'

const titular = (tam: number, color: string = C.crema) =>
  ({ fontFamily: display, fontWeight: 800, fontSize: tam, lineHeight: 1.0, letterSpacing: '-0.03em', color }) as const

/** Línea que sube desde detrás de una máscara (revelado «de confianza» de la skill). */
function Linea({ children, desde, salida, estilo }: { children: React.ReactNode; desde: number; salida?: number; estilo: React.CSSProperties }) {
  const f = useCurrentFrame()
  const entra = tramo(f, desde, desde + 12), sale = salida === undefined ? 0 : tramo(f, salida, salida + 6, SALIDA)
  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em' }}>
      <div style={{ ...estilo, translate: `0 ${(1 - entra) * 110 - sale * 110}%` }}>{children}</div>
    </div>
  )
}

// 1. Gancho (0-66): pantalla partida. Texto visible desde el fotograma 0, sin fundido.
export function Gancho() {
  const f = useCurrentFrame()
  const choque = tramo(f, 48, 64, SALIDA)                          // las dos mitades se lanzan al centro
  const anticipa = interpolate(f, [44, 48], [0, 1], clamp) * (1 - choque)  // contramovimiento de 4 fotogramas
  const ola = 18 + choque * 40
  let borde = 'M0 960'
  for (let x = 0; x <= 1080; x += 30) borde += ` L${x} ${(960 + ola * Math.sin(x / 90 + f * 0.18)).toFixed(1)}`
  return (
    <AbsoluteFill style={{ background: C.cafe }}>
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        <path d={`${borde} L1080 0 L0 0 Z`} fill={C.cacao} />
      </svg>
      {/* Pastilla de chocolate y granos de café como apoyo */}
      <svg width="1080" height="1920" style={{ position: 'absolute' }}>
        <g transform={`translate(860 330) rotate(${-14 + Math.sin(f / 14) * 4})`} opacity={1 - choque}>
          <rect x="-90" y="-60" width="180" height="120" rx="14" fill="#3D2015" />
          {[-45, 0, 45].map(x => [-20, 20].map(y => <rect key={`${x}${y}`} x={x - 19} y={y - 15} width="38" height="30" rx="6" fill="#4A2819" />))}
        </g>
        {[[190, 1620, 20], [300, 1700, -30], [130, 1760, 60]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y + Math.sin(f / 12 + i) * 8}) rotate(${r})`} opacity={1 - choque}>
            <ellipse rx="40" ry="27" fill={C.cacao} /><path d="M-34 0 C-12 -10 12 10 34 0" stroke="#120906" strokeWidth="5" fill="none" />
          </g>))}
      </svg>
      <div style={{ position: 'absolute', top: 560 + choque * 260 - anticipa * 18, width: '100%', textAlign: 'center', ...titular(150) }}>¿Chocolate</div>
      <div style={{ position: 'absolute', top: 1110 - choque * 260 + anticipa * 18, width: '100%', textAlign: 'center', ...titular(150) }}>o café?</div>
      <div style={{ position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontFamily: texto, fontWeight: 700, fontSize: 44,
        letterSpacing: '0.14em', textTransform: 'uppercase', color: C.tostado, opacity: 1 - tramo(f, 40, 48) }}>Elige uno</div>
    </AbsoluteFill>
  )
}

// 2. «Los dos.» (66-111): golpe de efecto, fondo marmolado que gira
export function LosDos() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const m = muelle(f, fps)
  return (
    <AbsoluteFill style={{ background: C.cacao, overflow: 'hidden' }}>
      <AbsoluteFill style={{ inset: -500, background: `conic-gradient(from ${f * 4}deg at 50% 50%, ${C.cacao}, ${C.cafe}, ${C.cacao}, #A06A42, ${C.cacao}, ${C.cafe}, ${C.cacao})`,
        filter: 'blur(60px)', scale: String(1.2 + f * 0.004) }} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', scale: String(0.6 + 0.4 * m + f * 0.0015) }}>
        <div style={{ ...titular(300), textAlign: 'center', translate: `0 ${(1 - m) * -300}px` }}>Los</div>
        <div style={{ ...titular(300), textAlign: 'center', translate: `0 ${(1 - m) * 300}px` }}>dos.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

// 3. Llenado (111-261): el vaso se llena por capas; una frase por capa arriba
export function Llenado() {
  const f = useCurrentFrame()
  const entrada = tramo(f, 0, 16)
  const e: EstadoVaso = {
    choco: tramo(f, 12, 46), cafe: tramo(f, 54, 88), nata: tramo(f, 96, 124, (t) => t), sirope: tramo(f, 118, 140),
    cacao: tramo(f, 128, 148, (t) => t), pajita: tramo(f, 122, 142, (t) => t), gotas: tramo(f, 60, 120), luz: 0.45, brillo: -1,
    ola: 3 + 6 * (interpolate(f, [8, 20, 40, 50], [0, 1, 1, 0], clamp) + interpolate(f, [50, 60, 82, 92], [0, 1, 1, 0], clamp)), fase: f,
    chorro: f < 50 ? { color: '#3D2015', progreso: interpolate(f, [8, 44], [0, 1], clamp) } : { color: '#9A673F', progreso: interpolate(f, [50, 86], [0, 1], clamp) },
  }
  const frase = (de: string, que: string, desde: number, hasta: number) => (
    <div style={{ position: 'absolute', top: 190, left: 90, right: 90 }}>
      <Linea desde={desde} salida={hasta} estilo={{ fontFamily: texto, fontWeight: 700, fontSize: 48, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.hielo }}>{de}</Linea>
      <Linea desde={desde + 3} salida={hasta} estilo={titular(104)}>{que}</Linea>
    </div>)
  return (
    <AbsoluteFill>
      <Fondo />
      {frase('Abajo', 'Chocolate 70 %', 4, 48)}
      {frase('En medio', 'Espresso doble', 54, 96)}
      {frase('Arriba', 'Nata y cacao', 102, 200)}
      <div style={{ position: 'absolute', left: 180, top: 560, translate: `0 ${(1 - entrada) * 160}px`, opacity: entrada }}>
        <Vaso e={e} ancho={720} />
      </div>
    </AbsoluteFill>
  )
}

// 4. Héroe (261-351): golpe de zoom al entrar, luz de recorte, brillo y tres palabras
export function Heroe() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const golpes = [8, 34, 60]
  const punch = golpes.reduce((s, g) => s + (f >= g ? 0.03 * (1 - muelle(f, fps, g)) : 0), 0)   // micro golpe en cada palabra
  const escala = 1 + 0.12 * muelle(f, fps) + interpolate(f, [0, 90], [0, 0.05], clamp) + punch
  const e: EstadoVaso = { ...VASO_FINAL, luz: interpolate(f, [0, 30], [0.45, 1], clamp), brillo: tramo(f, 12, 40, (t) => t), fase: f + 150 }
  const palabras = ['Frío.', 'Cremoso.', 'Intenso.']
  return (
    <AbsoluteFill>
      <Fondo intensidad={1.6} />
      <div style={{ position: 'absolute', left: 180, top: 470, scale: String(escala), rotate: `${interpolate(f, [0, 90], [-2, 1.5], clamp)}deg`,
        transformOrigin: '360px 700px', translate: `0 ${Math.sin(f / 14) * 6}px` }}>
        <Vaso e={e} ancho={720} />
      </div>
      {/* Velo inferior para que las palabras se lean sobre el vaso (fondos-web, receta 7) */}
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 62%, rgb(26 15 11 / .92) 82%)' }} />
      {palabras.map((p, i) => {
        const m = muelle(f, fps, golpes[i]), fuera = i < 2 ? tramo(f, golpes[i + 1] - 4, golpes[i + 1] + 2, SALIDA) : 0
        return f >= golpes[i] ? (
          <div key={p} style={{ position: 'absolute', top: 1390, width: '100%', textAlign: 'center', ...titular(160),
            scale: String(0.6 + 0.4 * m), opacity: Math.min(1, m * 1.5) * (1 - fuera), translate: `0 ${fuera * -80}px` }}>{p}</div>) : null
      })}
    </AbsoluteFill>
  )
}

// 5. Póster (351-450): el vaso en semitono (dither.py) sobre crema, nombre letra a letra y precio en pegatina
export function Poster({ nombre, precio, sabor }: { nombre: string; precio: string; sabor: string }) {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const lineas = nombre.toUpperCase().split(' ')
  let n = 0
  const pegatina = muelle(f, fps, 40)
  return (
    <AbsoluteFill style={{ background: C.crema }}>
      <Img src={staticFile('vaso-semitono.png')} style={{ position: 'absolute', left: 150, top: 640, width: 780,
        scale: String(1 + interpolate(f, [0, 99], [0, 0.06], clamp)), opacity: tramo(f, 0, 10) }} />
      <div style={{ position: 'absolute', top: 150, left: 90, right: 90, textAlign: 'center' }}>
        {lineas.map(l => (
          <div key={l} style={{ ...titular(210, C.espresso), display: 'flex', justifyContent: 'center' }}>
            {[...l].map(letra => {
              const m = muelle(f, fps, 4 + n++ * STAGGER_LETRAS)
              return <span key={n} style={{ display: 'inline-block', translate: `0 ${(1 - m) * 70}px`, opacity: Math.min(1, m * 1.4) }}>{letra}</span>
            })}
          </div>))}
        <div style={{ marginTop: 26, fontFamily: texto, fontWeight: 700, fontSize: 48, color: C.tierra, opacity: tramo(f, 24, 36),
          translate: `0 ${(1 - tramo(f, 24, 36)) * 20}px` }}>{sabor}</div>
      </div>
      <div style={{ position: 'absolute', left: 570, top: 1170, width: 330, height: 330, borderRadius: '50%', background: C.hielo,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', rotate: '-10deg',
        scale: String(interpolate(pegatina, [0, 1], [0, 1], { ...clamp, easing: POP })), boxShadow: '0 24px 50px -20px rgb(26 15 11 / .5)' }}>
        <div style={titular(96, C.espresso)}>{precio}</div>
        <div style={{ fontFamily: texto, fontWeight: 700, fontSize: 44, color: C.espresso, marginTop: 6 }}>bien frío</div>
      </div>
    </AbsoluteFill>
  )
}

/** Solo el vaso terminado, sin fondo: fuente para el semitono del póster. */
export function VasoSolo() {
  return <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}><Vaso e={{ ...VASO_FINAL, luz: 0 }} ancho={1080} /></AbsoluteFill>
}

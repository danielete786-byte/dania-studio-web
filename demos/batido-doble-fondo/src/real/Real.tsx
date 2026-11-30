import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { C, POP, clamp, display, muelle, texto, tramo } from '../tema'
import voz from './voz.json'

// Anuncio con imágenes reales: fotos del cliente (public/fotos) + clips de Mixkit con «Free License» (public/clips)
// + voz masculina en español (Piper, davefx) con subtítulos palabra a palabra (tiempos de Whisper).
type Palabra = { text: string; startMs: number; endMs: number }
const P = voz as Palabra[]
const FPS = 30
const fr = (ms: number) => Math.round((ms / 1000) * FPS)
export const DURACION_REAL = 510

// Escenas, cortadas sobre la voz: [desde, hasta)
const E = {
  gancho: [0, 41], mezcla: [41, 86], cortina: [66, 86], revela: [86, 138], abajo: [138, 157], chocolate: [157, 217],
  espresso: [217, 274], nata: [274, 335], frio: [335, 346], cremoso: [346, 359], intenso: [359, 388], packshot: [388, 456], cta: [456, 510],
} as const

const FOTO_CAFE = { src: 'fotos/cafeteria-doble-fondo.png', w: 2730, h: 1536 }
const FOTO_FICHA = { src: 'fotos/ficha-doble-fondo.png', w: 2730, h: 1536 }

/** Encuadra una foto grande: `foco` (px de la foto) queda en el centro, `zoom` = px de pantalla por px de foto. Nunca deja bordes vacíos. */
function Foto({ foto, foco, zoom, desenfoque = 0, estilo }: { foto: typeof FOTO_CAFE; foco: [number, number]; zoom: number; desenfoque?: number; estilo?: React.CSSProperties }) {
  const W = foto.w * zoom, H = foto.h * zoom
  const left = Math.min(0, Math.max(1080 - W, 540 - foco[0] * zoom)), top = Math.min(0, Math.max(1920 - H, 960 - foco[1] * zoom))
  return <Img src={staticFile(foto.src)} style={{ position: 'absolute', left, top, width: W, height: H, maxWidth: 'none',
    filter: desenfoque ? `blur(${desenfoque}px)` : undefined, ...estilo }} />
}

/** Clip vertical ya recortado a 1080×1920 */
const Clip = ({ src, filtro, escala = 1 }: { src: string; filtro?: string; escala?: number }) => (
  <AbsoluteFill style={{ scale: String(escala) }}>
    <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} muted style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filtro }} />
  </AbsoluteFill>
)

/** Cada plano entra con un pequeño golpe de zoom (interrupción de patrón) */
function Golpe({ children, fuerza = 0.07 }: { children: React.ReactNode; fuerza?: number }) {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  return <AbsoluteFill style={{ scale: String(1 + fuerza * (1 - muelle(f, fps)) + f * 0.0012) }}>{children}</AbsoluteFill>
}

const grande = (tam: number, color: string = C.crema): React.CSSProperties => ({
  fontFamily: display, fontWeight: 800, fontSize: tam, lineHeight: 1.02, letterSpacing: '-0.02em', color,
  WebkitTextStroke: `${Math.round(tam / 14)}px ${C.espresso}`, paintOrder: 'stroke fill', textShadow: '0 10px 40px rgb(26 15 11 / .55)',
})

// ---------------------------------------------------------------- escenas
function Gancho() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  // Tira y afloja: el café empuja, el chocolate responde
  const linea = 960 - 130 * muelle(f, fps, 2) + 240 * muelle(f, fps, 15) - 110 * muelle(f, fps, 28)
  let borde = `M0 0 L1080 0 L1080 ${linea.toFixed(1)}`
  for (let x = 1080; x >= 0; x -= 30) borde += ` L${x} ${(linea + 18 * Math.sin(x / 90 + f * 0.2)).toFixed(1)}`
  const cafe = muelle(f, fps, fr(P[1].startMs))
  return (
    <AbsoluteFill>
      <Clip src="espresso" />
      <AbsoluteFill style={{ clipPath: `path('${borde} Z')` }}><Clip src="chocolate" filtro="brightness(1.3) contrast(1.1)" /></AbsoluteFill>
      <div style={{ position: 'absolute', top: linea / 2 - 90, width: '100%', textAlign: 'center', ...grande(150) }}>¿Chocolate</div>
      <div style={{ position: 'absolute', top: (linea + 1920) / 2 - 90, width: '100%', textAlign: 'center', ...grande(150),
        scale: String(0.6 + 0.4 * cafe), opacity: Math.min(1, cafe * 2) }}>o <span style={{ color: C.hielo }}>café?</span></div>
    </AbsoluteFill>
  )
}

function Cortina() {
  const f = useCurrentFrame()
  const i = Math.min(19, Math.max(0, Math.floor((f / 20) * 20)))
  return <Img src={staticFile(`clips/cortina/${String(i).padStart(2, '0')}.webp`)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />
}

function Revela() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const zoom = 1.25 * (1 + interpolate(f, [0, 52], [0, 0.08], clamp))
  const foco: [number, number] = [1365, 800]
  // Profundidad de campo (maquetas-3d): una copia desenfocada tapa el fondo; el vaso queda nítido
  const mascara = 'radial-gradient(ellipse 470px 1050px at 540px 1000px, transparent 72%, #000 100%)'
  const letras = 'DOBLE FONDO'.split('')
  const inicioNombre = fr(P[11].startMs) - E.revela[0]
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Foto foto={FOTO_CAFE} foco={foco} zoom={zoom} />
      <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}><Foto foto={FOTO_CAFE} foco={foco} zoom={zoom} desenfoque={9} /></AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 55%, rgb(26 15 11 / .85) 80%)' }} />
      <div style={{ position: 'absolute', top: 1235, width: '100%', textAlign: 'center', fontFamily: texto, fontWeight: 700, fontSize: 46,
        letterSpacing: '0.14em', textTransform: 'uppercase', color: C.hielo, opacity: tramo(f, 0, 8) }}>Te presento</div>
      <div style={{ position: 'absolute', top: 1300, width: '100%', textAlign: 'center', ...grande(156) }}>
        {letras.map((l, i) => {
          const m = muelle(f, fps, inicioNombre + i * 1.2)
          return l === ' ' ? <br key={i} /> : <span key={i} style={{ display: 'inline-block', translate: `0 ${(1 - m) * 70}px`, opacity: Math.min(1, m * 1.5) }}>{l}</span>
        })}
      </div>
    </AbsoluteFill>
  )
}

function Packshot() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const pegatina = muelle(f, fps, fr(P[37].startMs) - E.packshot[0])
  const zoom = (1080 / 1230) * (1 + interpolate(f, [0, 68], [0, 0.04], clamp))
  return (
    <AbsoluteFill style={{ background: '#E9E7E4' }}>
      {/* Relleno vertical: la misma foto, a pantalla completa y desenfocada */}
      <Foto foto={FOTO_FICHA} foco={[700, 768]} zoom={1.25} desenfoque={28} estilo={{ opacity: 0.9 }} />
      <Img src={staticFile(FOTO_FICHA.src)} style={{ position: 'absolute', left: 540 - 675 * zoom, top: 960 - 768 * zoom, width: 2730 * zoom, maxWidth: 'none',
        clipPath: `inset(0 ${(2730 - 1290) / 2730 * 100}% 0 ${60 / 2730 * 100}%)` }} />
      <div style={{ position: 'absolute', left: 600, top: 1190, width: 310, height: 310, borderRadius: '50%', background: C.hielo, rotate: '-10deg',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 50px -18px rgb(26 15 11 / .55)',
        scale: String(interpolate(pegatina, [0, 1], [0, 1], { ...clamp, easing: POP })) }}>
        <div style={{ fontFamily: display, fontWeight: 800, fontSize: 92, color: C.espresso, letterSpacing: '-0.02em' }}>4,50 €</div>
        <div style={{ fontFamily: texto, fontWeight: 700, fontSize: 42, color: C.espresso }}>bien frío</div>
      </div>
    </AbsoluteFill>
  )
}

function Cta() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const zoom = 1.3 * (1 + interpolate(f, [0, 54], [0, 0.05], clamp))
  const palabras = [39, 40, 41]
  return (
    <AbsoluteFill>
      <Foto foto={FOTO_CAFE} foco={[1365, 820]} zoom={zoom} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgb(26 15 11 / .55), transparent 22%, transparent 50%, rgb(26 15 11 / .8) 78%)' }} />
      <div style={{ position: 'absolute', top: 140, width: '100%', textAlign: 'center', fontFamily: texto, fontWeight: 700, fontSize: 46,
        letterSpacing: '0.14em', color: C.crema }}>DOBLE FONDO · 4,50 €</div>
      <div style={{ position: 'absolute', top: 1190, width: '100%', textAlign: 'center' }}>
        {[[palabras[0]], [palabras[1], palabras[2]]].map((linea, l) => (
          <div key={l}>{linea.map(i => {
            const desde = fr(P[i].startMs) - E.cta[0], m = muelle(f, fps, desde), activa = f >= desde
            return <span key={i} style={{ display: 'inline-block', margin: '0 20px', ...grande(l === 0 ? 160 : 136, activa ? C.hielo : C.crema),
              scale: String(0.5 + 0.5 * m), opacity: f >= desde - 1 ? 1 : 0 }}>{P[i].text}</span>
          })}</div>))}
      </div>
    </AbsoluteFill>
  )
}

// ---------------------------------------------------------------- subtítulos palabra a palabra
type Pagina = { idx: number[]; texto?: string; arriba?: boolean }
const PAGINAS: Pagina[] = [
  { idx: [3, 4, 5, 6] }, { idx: [7, 8] }, { idx: [13] }, { idx: [14, 15] }, { idx: [16, 17, 18], texto: '70 %' }, { idx: [19] },
  { idx: [20, 21, 22] }, { idx: [23, 24] }, { idx: [25, 26] }, { idx: [27, 28] }, { idx: [29] }, { idx: [30] }, { idx: [31, 32] },
  { idx: [33, 34], arriba: true }, { idx: [35, 36], arriba: true },
]
function Subtitulos() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const t = (f / FPS) * 1000
  const k = PAGINAS.findIndex((p, i) => {
    const ini = P[p.idx[0]].startMs, sig = PAGINAS[i + 1] ? P[PAGINAS[i + 1].idx[0]].startMs : Infinity
    const fin = Math.min(sig, P[p.idx[p.idx.length - 1]].endMs + 350)
    return t >= ini - 40 && t < fin
  })
  if (k < 0) return null
  const pag = PAGINAS[k], entra = muelle(f, fps, fr(P[pag.idx[0]].startMs))
  const palabras = pag.texto ? [{ text: pag.texto, ini: P[pag.idx[0]].startMs }] : pag.idx.map(i => ({ text: P[i].text, ini: P[i].startMs }))
  return (
    <div style={{ position: 'absolute', left: 90, right: 120, top: pag.arriba ? 150 : 1190, textAlign: 'center', scale: String(0.85 + 0.15 * entra) }}>
      {palabras.map((p, i) => {
        const activa = t >= p.ini - 40 && (i === palabras.length - 1 || t < palabras[i + 1].ini - 40)
        const pop = muelle(f, fps, fr(p.ini))
        // El resalte agranda la palabra sin mover las demás: el margen deja sitio para ese 6 %
        return <span key={i} style={{ display: 'inline-block', margin: '0 26px', ...grande(pag.texto ? 150 : 96, activa ? C.hielo : C.crema),
          scale: String(activa ? 1 + 0.06 * (1 - pop) + 0.03 : 1) }}>{p.text}</span>
      })}
    </div>
  )
}

const GRANO = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"
function Acabado() {
  const f = useCurrentFrame()
  return (<>
    <AbsoluteFill style={{ backgroundImage: GRANO, opacity: 0.35, mixBlendMode: 'soft-light', backgroundPosition: `${(f * 37) % 220}px ${(f * 61) % 220}px` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 60%, rgb(10 6 4 / .35))' }} />
  </>)
}

const SFX: [string, number, number][] = [
  ['whoosh.wav', 62, 0.5], ['chorro.wav', 217, 0.3], ['hielo.wav', 335, 0.6], ['plop-1.wav', 346, 0.35], ['plop-4.wav', 359, 0.35],
  ['pegatina.wav', fr(P[37].startMs), 0.75], ['whoosh.wav', 450, 0.35],
]
const tramoDe = (k: keyof typeof E) => ({ from: E[k][0], durationInFrames: E[k][1] - E[k][0] })

export function DobleFondoReal() {
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Audio src={staticFile('audio/voz.wav')} volume={1} />
      <Audio src={staticFile('audio/musica-9c.wav')} volume={(f) => interpolate(f, [0, 470, DURACION_REAL - 1], [0.2, 0.2, 0], clamp)} />
      {SFX.map(([a, desde, vol], i) => <Sequence key={i} from={desde} durationInFrames={60} layout="none"><Audio src={staticFile(`audio/${a}`)} volume={vol} /></Sequence>)}

      <Sequence {...tramoDe('gancho')} name="¿Chocolate o café?"><Gancho /></Sequence>
      <Sequence {...tramoDe('mezcla')} name="¿Y por qué no los dos?"><Golpe><Clip src="mezcla" escala={1.06} /></Golpe></Sequence>
      <Sequence {...tramoDe('cortina')} name="Cortina de chocolate"><Cortina /></Sequence>
      <Sequence {...tramoDe('revela')} name="Te presento Doble Fondo"><Revela /></Sequence>
      <Sequence {...tramoDe('abajo')} name="Abajo"><Golpe><Foto foto={FOTO_FICHA} foco={[880, 1200]} zoom={2.1} /></Golpe></Sequence>
      <Sequence {...tramoDe('chocolate')} name="Chocolate 70 %"><Golpe><Clip src="chocolate" filtro="brightness(1.3) contrast(1.1)" /></Golpe></Sequence>
      <Sequence {...tramoDe('espresso')} name="Espresso doble"><Golpe><Clip src="espresso" /></Golpe></Sequence>
      <Sequence {...tramoDe('nata')} name="Nata y cacao"><Golpe><Clip src="nata" /></Golpe></Sequence>
      <Sequence {...tramoDe('frio')} name="Frío"><Golpe fuerza={0.12}><Foto foto={FOTO_CAFE} foco={[1370, 820]} zoom={2.3} /></Golpe></Sequence>
      <Sequence {...tramoDe('cremoso')} name="Cremoso"><Golpe fuerza={0.12}><Foto foto={FOTO_FICHA} foco={[880, 420]} zoom={2.3} /></Golpe></Sequence>
      <Sequence {...tramoDe('intenso')} name="Intenso (semitono)"><Golpe fuerza={0.12}><Img src={staticFile('fotos/granos-semitono.png')} style={{ width: 1080, height: 1920 }} /></Golpe></Sequence>
      <Sequence {...tramoDe('packshot')} name="Packshot y precio"><Packshot /></Sequence>
      <Sequence {...tramoDe('cta')} name="¡Pídelo bien frío!"><Cta /></Sequence>
      <Acabado />
      <Subtitulos />
    </AbsoluteFill>
  )
}

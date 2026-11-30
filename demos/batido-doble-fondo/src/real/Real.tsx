import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Fondo } from '../Fondo'
import { C, POP, clamp, display, muelle, texto, tramo } from '../tema'
import voz from './voz.json'

// Anuncio con imágenes reales: fotos del cliente (public/fotos) + clips de Mixkit con «Free License» (public/clips)
// + voz masculina en español (Piper, davefx) con subtítulos palabra a palabra (tiempos de Whisper).
//
// Reglas de nitidez (aprendidas de la versión anterior, que tenía planos borrosos):
//  · Las fotos (2730×1536) nunca se amplían más de ZOOM_MAX.
//  · El vídeo de archivo (1920×1080) nunca se amplía: va recortado a su resolución nativa en paneles o tarjetas.
type Palabra = { text: string; startMs: number; endMs: number }
const P = voz as Palabra[]
const FPS = 30
const fr = (ms: number) => Math.round((ms / 1000) * FPS)
export const DURACION_REAL = 510
const ZOOM_MAX = 1.45

const E = {
  gancho: [0, 41], batidora: [41, 86], cortina: [66, 86], revela: [86, 138], capas: [138, 335],
  frio: [335, 346], cremoso: [346, 359], intenso: [359, 388], packshot: [388, 456], cta: [456, 510],
} as const

const FOTO_CAFE = { src: 'fotos/cafeteria-doble-fondo.png', w: 2730, h: 1536 }
const FOTO_FICHA = { src: 'fotos/ficha-doble-fondo.png', w: 2730, h: 1536 }

/** Encuadra una foto: `foco` (px de la foto) al centro, `zoom` = px de pantalla por px de foto (tope ZOOM_MAX). Sin bordes vacíos. */
function Foto({ foto, foco, zoom, desenfoque = 0, estilo }: { foto: typeof FOTO_CAFE; foco: [number, number]; zoom: number; desenfoque?: number; estilo?: React.CSSProperties }) {
  const z = Math.min(ZOOM_MAX, zoom), W = foto.w * z, H = foto.h * z
  const left = Math.min(0, Math.max(1080 - W, 540 - foco[0] * z)), top = Math.min(0, Math.max(1920 - H, 960 - foco[1] * z))
  return <Img src={staticFile(foto.src)} style={{ position: 'absolute', left, top, width: W, height: H, maxWidth: 'none',
    filter: desenfoque ? `blur(${desenfoque}px)` : undefined, ...estilo }} />
}

/** Clip de archivo a resolución nativa dentro de un rectángulo */
const Panel = ({ src, y, alto, estilo }: { src: string; y: number; alto: number; estilo?: React.CSSProperties }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: alto, overflow: 'hidden', ...estilo }}>
    <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  </div>
)

/** Golpe de zoom al entrar en el plano (interrupción de patrón) */
function Golpe({ children, fuerza = 0.07 }: { children: React.ReactNode; fuerza?: number }) {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  return <AbsoluteFill style={{ scale: String(1 + fuerza * (1 - muelle(f, fps)) + f * 0.001) }}>{children}</AbsoluteFill>
}

const grande = (tam: number, color: string = C.crema): React.CSSProperties => ({
  fontFamily: display, fontWeight: 800, fontSize: tam, lineHeight: 1.02, letterSpacing: '-0.02em', color,
  WebkitTextStroke: `${Math.round(tam / 14)}px ${C.espresso}`, paintOrder: 'stroke fill', textShadow: '0 10px 40px rgb(26 15 11 / .55)',
})

// ---------------------------------------------------------------- escenas
function Gancho() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  // Tira y afloja entre las dos mitades (cada clip está a su resolución nativa; el vaivén apenas lo amplía un 8 %)
  const linea = 960 - 70 * muelle(f, fps, 2) + 140 * muelle(f, fps, 15) - 70 * muelle(f, fps, 28)
  let borde = `M0 0 L1080 0 L1080 ${linea.toFixed(1)}`
  for (let x = 1080; x >= 0; x -= 30) borde += ` L${x} ${(linea + 14 * Math.sin(x / 90 + f * 0.2)).toFixed(1)}`
  const cafe = muelle(f, fps, fr(P[1].startMs))
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Panel src="mitad-granos" y={880} alto={1040} />
      <AbsoluteFill style={{ clipPath: `path('${borde} Z')` }}><Panel src="mitad-chocolate" y={0} alto={1040} /></AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 30% at 50% 25%, rgb(26 15 11 / .45), transparent), radial-gradient(ellipse 70% 30% at 50% 75%, rgb(26 15 11 / .45), transparent)' }} />
      <div style={{ position: 'absolute', top: linea / 2 - 90, width: '100%', textAlign: 'center', ...grande(150) }}>¿Chocolate</div>
      <div style={{ position: 'absolute', top: (linea + 1920) / 2 - 90, width: '100%', textAlign: 'center', ...grande(150),
        scale: String(0.6 + 0.4 * cafe), opacity: Math.min(1, cafe * 2) }}>o <span style={{ color: C.hielo }}>café?</span></div>
    </AbsoluteFill>
  )
}

function Batidora() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const m = muelle(f, fps), golpe = muelle(f, fps, fr(P[8].startMs) - E.batidora[0])     // golpe en «dos?»
  return (
    <AbsoluteFill>
      <Fondo />
      <div style={{ position: 'absolute', left: 40, top: 430, width: 1000, height: 563, borderRadius: 40, overflow: 'hidden',
        boxShadow: '0 40px 90px -30px rgb(0 0 0 / .8), 0 0 0 3px rgb(168 230 255 / .35)', rotate: `${-2 + 2 * golpe}deg`,
        scale: String(0.82 + 0.18 * m + 0.05 * (1 - golpe) * (f > 18 ? 1 : 0)), opacity: Math.min(1, m * 1.5) }}>
        <OffthreadVideo src={staticFile('clips/tarjeta-batidora.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    </AbsoluteFill>
  )
}

function Cortina() {
  const f = useCurrentFrame()
  const i = Math.min(19, Math.max(0, f))
  return <Img src={staticFile(`clips/cortina/${String(i).padStart(2, '0')}.webp`)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920 }} />
}

function Revela() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const zoom = 1.25 * (1 + interpolate(f, [0, 52], [0, 0.06], clamp))
  const foco: [number, number] = [1365, 800]
  // Profundidad de campo (maquetas-3d): una copia desenfocada tapa el fondo; el vaso queda nítido
  const mascara = 'radial-gradient(ellipse 470px 1050px at 540px 1000px, transparent 72%, #000 100%)'
  const inicioNombre = fr(P[11].startMs) - E.revela[0]
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Foto foto={FOTO_CAFE} foco={foco} zoom={zoom} />
      <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}><Foto foto={FOTO_CAFE} foco={foco} zoom={zoom} desenfoque={9} /></AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 55%, rgb(26 15 11 / .85) 80%)' }} />
      <div style={{ position: 'absolute', top: 1235, width: '100%', textAlign: 'center', fontFamily: texto, fontWeight: 700, fontSize: 46,
        letterSpacing: '0.14em', textTransform: 'uppercase', color: C.hielo, opacity: tramo(f, 0, 8) }}>Te presento</div>
      <div style={{ position: 'absolute', top: 1300, width: '100%', textAlign: 'center', ...grande(156) }}>
        {'DOBLE FONDO'.split('').map((l, i) => {
          const m = muelle(f, fps, inicioNombre + i * 1.2)
          return l === ' ' ? <br key={i} /> : <span key={i} style={{ display: 'inline-block', translate: `0 ${(1 - m) * 70}px`, opacity: Math.min(1, m * 1.5) }}>{l}</span>
        })}
      </div>
    </AbsoluteFill>
  )
}

// Capas: arriba la ficha del cliente con un foco de luz que baja de capa en capa; abajo, el ingrediente real.
const PANEL = 1060                                   // alto del panel de la ficha
const ZF = 1080 / 1230                               // la ficha se REDUCE (0,88): nítida
const Y0 = 165                                       // y de la ficha en el borde superior del panel
const BANDAS = { chocolate: [800, 1045], cafe: [610, 800], nata: [40, 380] } as const   // px del panel (comprobado en fotogramas)
function Capas() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const tCafe = fr(P[19].startMs) - E.capas[0], tNata = fr(P[23].startMs) - E.capas[0]
  const m1 = muelle(f, fps, tCafe), m2 = muelle(f, fps, tNata), entra = muelle(f, fps)
  const lerp = (k: 0 | 1) => BANDAS.chocolate[k] + (BANDAS.cafe[k] - BANDAS.chocolate[k]) * m1 + (BANDAS.nata[k] - BANDAS.cafe[k]) * m2
  const a = lerp(0), b = lerp(1)
  const velo = `linear-gradient(to bottom, #000 0px, #000 ${a - 36}px, transparent ${a}px, transparent ${b}px, #000 ${b + 36}px, #000 100%)`
  return (
    <AbsoluteFill style={{ background: '#E9E7E4' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: PANEL, overflow: 'hidden' }}>
        <Img src={staticFile(FOTO_FICHA.src)} style={{ position: 'absolute', left: -60 * ZF, top: -Y0 * ZF, width: FOTO_FICHA.w * ZF, height: FOTO_FICHA.h * ZF, maxWidth: 'none',
          scale: String(1.02 - 0.02 * entra) }} />
        {/* Foco de luz: todo se oscurece menos la capa de la que habla la voz */}
        <AbsoluteFill style={{ background: 'rgb(20 12 8 / .55)', maskImage: velo, WebkitMaskImage: velo, opacity: entra }} />
        <svg width="1080" height={PANEL} style={{ position: 'absolute', opacity: entra }}>
          <path d={`M1000 ${a + 6} H1024 V${b - 6} H1000`} fill="none" stroke={C.hielo} strokeWidth="7" strokeLinecap="round" />
        </svg>
        {m2 > 0.02 && (
          <div style={{ position: 'absolute', left: 70, top: b - 92, padding: '10px 26px', borderRadius: 999, background: C.hielo, color: C.espresso,
            fontFamily: texto, fontWeight: 700, fontSize: 40, letterSpacing: '0.06em', scale: String(interpolate(m2, [0, 1], [0, 1], { ...clamp, easing: POP })) }}>NATA + CACAO</div>
        )}
      </div>
      {/* Ingrediente real: cada clip entra cuando la voz cambia de capa */}
      <Sequence from={0} durationInFrames={tCafe} layout="none"><Panel src="panel-chocolate" y={PANEL} alto={1920 - PANEL} /></Sequence>
      <Sequence from={tCafe} durationInFrames={tNata - tCafe} layout="none"><Panel src="panel-espresso" y={PANEL} alto={1920 - PANEL} /></Sequence>
      <Sequence from={tNata} layout="none"><Panel src="panel-nata" y={PANEL} alto={1920 - PANEL} /></Sequence>
      <div style={{ position: 'absolute', left: 0, top: PANEL - 4, width: 1080, height: 8, background: C.espresso, boxShadow: '0 0 30px rgb(0 0 0 / .5)' }} />
    </AbsoluteFill>
  )
}

function FrioDestello() {
  const f = useCurrentFrame()
  // Barrido de luz azul hielo: «frío»
  return <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${-40 + f * 14}%, rgb(168 230 255 / .35) ${-25 + f * 14}%, transparent ${-10 + f * 14}%)` }} />
}

function Packshot() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const pegatina = muelle(f, fps, fr(P[37].startMs) - E.packshot[0])
  const zoom = (1080 / 1230) * (1 + interpolate(f, [0, 68], [0, 0.04], clamp))
  return (
    <AbsoluteFill style={{ background: '#E9E7E4' }}>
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
  const lineas = [[39], [40, 41]]
  return (
    <AbsoluteFill>
      <Foto foto={FOTO_CAFE} foco={[1365, 820]} zoom={zoom} />
      <AbsoluteFill style={{ background: 'linear-gradient(rgb(26 15 11 / .55), transparent 22%, transparent 50%, rgb(26 15 11 / .8) 78%)' }} />
      <div style={{ position: 'absolute', top: 140, width: '100%', textAlign: 'center', fontFamily: texto, fontWeight: 700, fontSize: 46,
        letterSpacing: '0.14em', color: C.crema }}>DOBLE FONDO · 4,50 €</div>
      <div style={{ position: 'absolute', top: 1190, width: '100%', textAlign: 'center' }}>
        {lineas.map((linea, l) => (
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
type Pagina = { idx: number[]; texto?: string; y?: number }
const Y_CAPAS = 1110, Y_ARRIBA = 150
const PAGINAS: Pagina[] = [
  { idx: [3, 4, 5, 6] }, { idx: [7, 8] }, { idx: [13], y: Y_CAPAS }, { idx: [14, 15], y: Y_CAPAS }, { idx: [16, 17, 18], texto: '70 %', y: Y_CAPAS },
  { idx: [19], y: Y_CAPAS }, { idx: [20, 21, 22], y: Y_CAPAS }, { idx: [23, 24], y: Y_CAPAS }, { idx: [25, 26], y: Y_CAPAS }, { idx: [27, 28], y: Y_CAPAS },
  { idx: [29] }, { idx: [30] }, { idx: [31, 32] }, { idx: [33, 34], y: Y_ARRIBA }, { idx: [35, 36], y: Y_ARRIBA },
]
function Subtitulos() {
  const f = useCurrentFrame(), { fps } = useVideoConfig()
  const t = (f / FPS) * 1000
  const k = PAGINAS.findIndex((p, i) => {
    const ini = P[p.idx[0]].startMs, sig = PAGINAS[i + 1] ? P[PAGINAS[i + 1].idx[0]].startMs : Infinity
    return t >= ini - 40 && t < Math.min(sig, P[p.idx[p.idx.length - 1]].endMs + 350)
  })
  if (k < 0) return null
  const pag = PAGINAS[k], entra = muelle(f, fps, fr(P[pag.idx[0]].startMs))
  const palabras = pag.texto ? [{ text: pag.texto, ini: P[pag.idx[0]].startMs }] : pag.idx.map(i => ({ text: P[i].text, ini: P[i].startMs }))
  return (
    <div style={{ position: 'absolute', left: 90, right: 120, top: pag.y ?? 1190, textAlign: 'center', scale: String(0.85 + 0.15 * entra) }}>
      {palabras.map((p, i) => {
        const activa = t >= p.ini - 40 && (i === palabras.length - 1 || t < palabras[i + 1].ini - 40)
        const pop = muelle(f, fps, fr(p.ini))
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
    <AbsoluteFill style={{ backgroundImage: GRANO, opacity: 0.25, mixBlendMode: 'soft-light', backgroundPosition: `${(f * 37) % 220}px ${(f * 61) % 220}px` }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 65%, rgb(10 6 4 / .3))' }} />
  </>)
}

const SFX: [string, number, number][] = [
  ['whoosh.wav', 62, 0.5], ['whoosh.wav', 132, 0.3], ['chorro.wav', fr(P[19].startMs), 0.3], ['hielo.wav', 335, 0.6],
  ['plop-1.wav', 346, 0.35], ['plop-4.wav', 359, 0.35], ['pegatina.wav', fr(P[37].startMs), 0.75], ['whoosh.wav', 450, 0.35],
]
const tramoDe = (k: keyof typeof E) => ({ from: E[k][0], durationInFrames: E[k][1] - E[k][0] })

export function DobleFondoReal() {
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Audio src={staticFile('audio/voz.wav')} volume={1} />
      <Audio src={staticFile('audio/musica-9c.wav')} volume={(f) => interpolate(f, [0, 470, DURACION_REAL - 1], [0.2, 0.2, 0], clamp)} />
      {SFX.map(([a, desde, vol], i) => <Sequence key={i} from={desde} durationInFrames={60} layout="none"><Audio src={staticFile(`audio/${a}`)} volume={vol} /></Sequence>)}

      <Sequence {...tramoDe('gancho')} name="¿Chocolate o café?"><Gancho /></Sequence>
      <Sequence {...tramoDe('batidora')} name="¿Y por qué no los dos?"><Batidora /></Sequence>
      <Sequence {...tramoDe('cortina')} name="Cortina de chocolate"><Cortina /></Sequence>
      <Sequence {...tramoDe('revela')} name="Te presento Doble Fondo"><Revela /></Sequence>
      <Sequence {...tramoDe('capas')} name="Capas: chocolate, café, nata"><Capas /></Sequence>
      <Sequence {...tramoDe('frio')} name="Frío"><Golpe fuerza={0.1}><Foto foto={FOTO_CAFE} foco={[1365, 700]} zoom={1.42} /><FrioDestello /></Golpe></Sequence>
      <Sequence {...tramoDe('cremoso')} name="Cremoso"><Golpe fuerza={0.1}><Foto foto={FOTO_FICHA} foco={[880, 470]} zoom={1.45} /></Golpe></Sequence>
      <Sequence {...tramoDe('intenso')} name="Intenso"><Golpe fuerza={0.1}><Foto foto={FOTO_CAFE} foco={[1365, 1120]} zoom={1.45} estilo={{ filter: 'contrast(1.08) saturate(1.1)' }} /></Golpe></Sequence>
      <Sequence {...tramoDe('packshot')} name="Packshot y precio"><Packshot /></Sequence>
      <Sequence {...tramoDe('cta')} name="¡Pídelo bien frío!"><Cta /></Sequence>
      <Acabado />
      <Subtitulos />
    </AbsoluteFill>
  )
}

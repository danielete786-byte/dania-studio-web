import { AbsoluteFill, Audio, Freeze, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { z } from 'zod'
import { Gancho, Heroe, Llenado, LosDos, Poster } from './Escenas'
import { clamp } from './tema'

export const esquema = z.object({
  nombre: z.string(),
  precio: z.string(),
  sabor: z.string(),
})
export type Props = z.infer<typeof esquema>

// Escenas a 30 fps sobre una rejilla de 120 BPM (1 pulso = 15 fotogramas, 1 compás = 60). Los cortes caen en pulso
// y la batería entra justo en «Los dos.». 16 s = 8 compases: la música también cierra el bucle.
export const ESCENAS = { gancho: [0, 60], losDos: [60, 45], llenado: [105, 150], heroe: [255, 105], poster: [360, 120] } as const
export const DURACION = 480

// Efectos de sonido (scripts/sonido.py): [archivo, fotograma, volumen]
const SFX: [string, number, number][] = [
  ['whoosh.wav', 46, 0.7],                                            // las mitades chocan → «Los dos.»
  ['chorro.wav', 113, 0.75], ['chorro.wav', 155, 0.75],               // chocolate y café al servir
  ...[0, 1, 2, 3, 4, 5].map(i => [`plop-${i}.wav`, 201 + 4 * i, 0.55] as [string, number, number]),  // pisos de nata
  ['latigo.wav', 227, 0.45], ['espolvoreo.wav', 233, 0.5],          // pajita y cacao
  ['whoosh.wav', 243, 0.6], ['hielo.wav', 256, 0.7],                // corte al héroe: hielo en el vaso
  ['plop-1.wav', 270, 0.6], ['plop-3.wav', 300, 0.6], ['plop-5.wav', 330, 0.6],   // Frío. Cremoso. Intenso.
  ['whoosh.wav', 348, 0.55], ['pegatina.wav', 405, 0.9],            // póster y precio
  ['whoosh.wav', 466, 0.4],                                           // costura del bucle
]
const COSTURA = 14   // últimos fotogramas: el póster se retira y deja ver el primer fotograma (bucle sin salto)

export function DobleFondo({ nombre, precio, sabor }: Props) {
  const f = useCurrentFrame()
  const [pIni, pDur] = ESCENAS.poster
  // Borde ondulado que sube y retira el póster; en el último fotograma ya no queda nada de él
  // Empieza en 1990 para que la onda (±40 px) no asome por abajo antes de tiempo
  const sube = interpolate(f, [DURACION - COSTURA, DURACION - 1], [1990, -90], { ...clamp, easing: (t) => t * t })
  let borde = `M0 0 L1080 0 L1080 ${sube}`
  for (let x = 1080; x >= 0; x -= 40) borde += ` L${x} ${(sube + 40 * Math.sin(x / 110 + f * 0.4)).toFixed(1)}`
  return (
    <AbsoluteFill style={{ backgroundColor: '#1A0F0B' }}>
      <Audio src={staticFile('audio/musica.wav')} volume={0.5} />
      {SFX.map(([a, desde, vol], i) => (
        <Sequence key={i} from={desde} durationInFrames={60} layout="none" name={`sfx ${a}`}><Audio src={staticFile(`audio/${a}`)} volume={vol} /></Sequence>))}
      <Sequence from={ESCENAS.gancho[0]} durationInFrames={ESCENAS.gancho[1]} name="Gancho"><Gancho /></Sequence>
      <Sequence from={ESCENAS.losDos[0]} durationInFrames={ESCENAS.losDos[1]} name="Los dos"><LosDos /></Sequence>
      <Sequence from={ESCENAS.llenado[0]} durationInFrames={ESCENAS.llenado[1]} name="Llenado"><Llenado /></Sequence>
      <Sequence from={ESCENAS.heroe[0]} durationInFrames={ESCENAS.heroe[1]} name="Héroe"><Heroe /></Sequence>
      <Sequence from={DURACION - COSTURA} durationInFrames={COSTURA} name="Costura (primer fotograma)">
        <Freeze frame={0}><Gancho /></Freeze>
      </Sequence>
      <Sequence from={pIni} durationInFrames={pDur} name="Póster">
        <AbsoluteFill style={{ clipPath: `path('${borde} Z')` }}><Poster nombre={nombre} precio={precio} sabor={sabor} /></AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  )
}

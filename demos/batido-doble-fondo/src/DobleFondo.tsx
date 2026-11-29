import { AbsoluteFill, Freeze, Sequence, interpolate, useCurrentFrame } from 'remotion'
import { z } from 'zod'
import { Gancho, Heroe, Llenado, LosDos, Poster } from './Escenas'
import { clamp } from './tema'

export const esquema = z.object({
  nombre: z.string(),
  precio: z.string(),
  sabor: z.string(),
})
export type Props = z.infer<typeof esquema>

// Escenas (30 fps). Un corte o cambio cada 1,5-3 s, como pide la skill para vídeo vertical.
export const ESCENAS = { gancho: [0, 66], losDos: [66, 45], llenado: [111, 150], heroe: [261, 90], poster: [351, 99] } as const
export const DURACION = 450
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

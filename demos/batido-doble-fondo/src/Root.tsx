import { Composition } from 'remotion'
import { DobleFondo, DURACION, esquema } from './DobleFondo'
import { VasoSolo } from './Escenas'
import { DobleFondoReal, DURACION_REAL } from './real/Real'
import { Miniatura } from './real/Miniatura'

export function Root() {
  return (
    <>
      <Composition id="DobleFondo" component={DobleFondo} schema={esquema} durationInFrames={DURACION} fps={30} width={1080} height={1920}
        defaultProps={{ nombre: 'Doble Fondo', precio: '4,50 €', sabor: 'Batido de chocolate con café' }} />
      <Composition id="DobleFondoReal" component={DobleFondoReal} durationInFrames={DURACION_REAL} fps={30} width={1080} height={1920} />
      <Composition id="Miniatura" component={Miniatura} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="VasoSolo" component={VasoSolo} durationInFrames={1} fps={30} width={1080} height={1800} />
    </>
  )
}

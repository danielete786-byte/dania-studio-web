import { AbsoluteFill } from 'remotion'
import { C, texto } from '../tema'
import { FOTO_CAFE, Foto, grande } from './Real'

// Portada para TikTok (1080×1920). Todo lo importante va dentro de la franja central 3:4 (y 240-1680),
// porque la cuadrícula del perfil recorta la portada a 3:4.
export function Miniatura() {
  const foco: [number, number] = [1365, 760]
  // Profundidad de campo: fondo desenfocado, vaso nítido (como en el anuncio)
  const mascara = 'radial-gradient(ellipse 430px 900px at 540px 1020px, transparent 70%, #000 100%)'
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      <Foto foto={FOTO_CAFE} foco={foco} zoom={1.34} />
      <AbsoluteFill style={{ maskImage: mascara, WebkitMaskImage: mascara }}><Foto foto={FOTO_CAFE} foco={foco} zoom={1.34} desenfoque={10} /></AbsoluteFill>
      {/* Velos arriba y abajo para que el texto se lea sobre la foto (fondos-web, receta 7) */}
      <AbsoluteFill style={{ background: 'linear-gradient(rgb(20 11 7 / .92) 0%, rgb(20 11 7 / .7) 24%, transparent 40%, transparent 62%, rgb(20 11 7 / .85) 82%)' }} />
      <div style={{ position: 'absolute', top: 270, width: '100%', textAlign: 'center' }}>
        <div style={{ ...grande(132) }}>ESTE PRODUCTO</div>
        <div style={{ ...grande(176, C.hielo), marginTop: 6 }}>NO EXISTE</div>
      </div>
      <div style={{ position: 'absolute', top: 1420, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ background: C.hielo, color: C.espresso, borderRadius: 999, padding: '18px 44px', fontFamily: texto, fontWeight: 700,
          fontSize: 58, letterSpacing: '0.04em', boxShadow: '0 20px 50px -20px rgb(0 0 0 / .7)' }}>ANUNCIO HECHO CON IA</div>
        <div style={{ fontFamily: texto, fontWeight: 700, fontSize: 40, letterSpacing: '0.14em', color: C.crema, opacity: 0.9 }}>PRODUCTO · VOZ · MONTAJE</div>
      </div>
    </AbsoluteFill>
  )
}

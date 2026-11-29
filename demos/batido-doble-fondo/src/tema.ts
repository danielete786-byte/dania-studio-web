import { loadFont } from '@remotion/fonts'
import { Easing, interpolate, spring, staticFile } from 'remotion'

// Sistema visual (skill diseno-interfaces): 2 familias, 3 grosores, 5 colores, 1 acento.
// Todos los pares de texto/fondo pasan AA (comprobado con contraste.py).
export const C = {
  espresso: '#1A0F0B',   // fondo
  cacao: '#2B160F',      // capa de chocolate
  cafe: '#7A4A2A',       // capa de café
  crema: '#F4E7D7',      // texto y nata
  hielo: '#A8E6FF',      // único acento: frío (luz de recorte, precio, pajita)
  tostado: '#C9AE95',    // texto secundario sobre oscuro
  tierra: '#6B4A36',     // texto secundario sobre crema
}

// Fuentes alojadas en public/fuentes (OFL): el render no depende de la red y siempre usa la misma versión.
export const display = 'Bricolage Grotesque', texto = 'Inter'
loadFont({ family: display, url: staticFile('fuentes/BricolageGrotesque-800.woff2'), weight: '800' })
loadFont({ family: texto, url: staticFile('fuentes/Inter-variable.woff2'), weight: '500 700' })

// Lenguaje de movimiento (skill motion-graphics-remotion): personalidad «juguetona», una sola.
export const ENTRADA = Easing.bezier(0.16, 1, 0.3, 1)      // ease-out para entradas
export const SALIDA = Easing.bezier(0.7, 0, 0.84, 0)       // ease-in para salidas
export const POP = Easing.bezier(0.34, 1.56, 0.64, 1)      // rebote ≈ 12 % para «pops»
export const UNIDAD = 6                                     // 200 ms a 30 fps
export const STAGGER_PALABRAS = 2                           // ≈ 67 ms
export const STAGGER_LETRAS = 1.5

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
/** 0→1 entre dos fotogramas, con una curva. */
export const tramo = (f: number, desde: number, hasta: number, curva = ENTRADA) =>
  interpolate(f, [desde, hasta], [0, 1], { ...clamp, easing: curva })
/** Muelle con un poco de rebote, la firma de la pieza. */
export const muelle = (f: number, fps: number, retraso = 0) =>
  spring({ frame: f - retraso, fps, config: { damping: 13, stiffness: 140, mass: 0.9 } })
export { clamp }

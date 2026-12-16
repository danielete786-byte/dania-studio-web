// Decide si se monta el coche 3D y con cuánto detalle, según lo que dice el navegador del equipo.

export type Calidad = 'alta' | 'media' | 'baja' | 'svg'
export type Capacidades = { webgl2: boolean; reducido: boolean; ancho: number; nucleos?: number; memoria?: number }
export type Ajustes = { pixelRatioMax: number; burbujas: number; segmentos: number; reflejoSuelo: boolean }

export function elegirCalidad(c: Capacidades): Calidad {
  if (!c.webgl2 || c.reducido) return 'svg'
  if ((c.memoria !== undefined && c.memoria <= 2) || (c.nucleos !== undefined && c.nucleos <= 4)) return 'baja'
  return c.ancho < 768 ? 'media' : 'alta'
}

const TABLA: Record<Exclude<Calidad, 'svg'>, Ajustes> = {
  alta: { pixelRatioMax: 2, burbujas: 1800, segmentos: 12, reflejoSuelo: true },
  media: { pixelRatioMax: 1.5, burbujas: 1100, segmentos: 10, reflejoSuelo: true },
  baja: { pixelRatioMax: 1, burbujas: 600, segmentos: 8, reflejoSuelo: false },
}

export const ajustes = (c: Exclude<Calidad, 'svg'>): Ajustes => TABLA[c]

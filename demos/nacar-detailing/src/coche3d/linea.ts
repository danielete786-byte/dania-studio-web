// Traduce el progreso del scroll del héroe (0..1) al estado de la escena 3D. Pura: el mismo p da
// siempre el mismo estado, así que subir y bajar no acumula nada.

export type Estado = {
  paso: 0 | 1 | 2 | 3
  espuma: number      // 0→1: la espuma brota
  frente: number      // frente del aclarado a lo largo del coche: 0 trasera, 1 morro (<0 sin empezar, >1 terminado)
  brillo: number      // 0→1: pintura de espejo
  faros: number       // 0→1
  orbita: number      // ángulo de cámara en radianes (negativo = ¾ delantero, 0 = perfil)
  interactivo: boolean
}

const acotar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const tramo = (p: number, a: number, b: number) => acotar((p - a) / (b - a))
const suave = (t: number) => t * t * (3 - 2 * t)

export function estadoEn(progreso: number): Estado {
  const p = acotar(progreso)
  const paso = p < 0.05 ? 0 : p < 0.46 ? 1 : p < 0.79 ? 2 : 3   // mismos umbrales que los pasos del héroe
  return {
    paso,
    espuma: 1 - Math.pow(1 - tramo(p, 0.05, 0.37), 3),
    frente: -0.15 + 1.3 * tramo(p, 0.48, 0.78),
    brillo: suave(tramo(p, 0.74, 0.86)),
    faros: suave(tramo(p, 0.88, 0.94)),
    orbita: -0.55 + 0.7 * suave(p),
    interactivo: p >= 0.94,
  }
}

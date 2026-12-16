// Coloca la cámara para que el coche entero quepa, lo más grande posible, en una zona de la pantalla
// (la que ocupaba el SVG), sea cual sea el ángulo de la órbita y el tamaño de la ventana.
import { Box3, Object3D, PerspectiveCamera, Vector3 } from 'three'

export type Zona = { x0: number; x1: number; y0: number; y1: number }   // coordenadas NDC (-1..1)

const ELEVACION = (14 * Math.PI) / 180
const ANCHO_NOMINAL = 1000                     // tamaño «virtual» para setViewOffset (solo importa la proporción)

/** Caja exacta (vértice a vértice). La rápida de three se infla con las piezas giradas del modelo cuantizado. */
export const cajaDe = (obj: Object3D): Box3 => new Box3().setFromObject(obj, true)

const esquinasDe = (c: Box3) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => new Vector3(
  i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z))

/** Órbita 0 = perfil con el morro (+Z) a la derecha; negativa = la cámara se adelanta hacia el morro. */
export function encuadrar(camara: PerspectiveCamera, caja: Box3, zona: Zona, orbita: number): void {
  const centro = caja.getCenter(new Vector3())
  const dir = new Vector3(-Math.cos(orbita) * Math.cos(ELEVACION), Math.sin(ELEVACION), -Math.sin(orbita) * Math.cos(ELEVACION))
  const esquinas = esquinasDe(caja)
  const anchoZona = zona.x1 - zona.x0, altoZona = zona.y1 - zona.y0
  camara.clearViewOffset()

  const medir = (d: number) => {
    camara.position.copy(centro).addScaledVector(dir, d)
    camara.lookAt(centro)
    camara.updateMatrixWorld()
    const ndc = esquinas.map(v => v.clone().project(camara))
    const xs = ndc.map(v => v.x), ys = ndc.map(v => v.y)
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
  }
  const cabe = (m: Zona) => m.x1 - m.x0 <= anchoZona && m.y1 - m.y0 <= altoZona

  // Búsqueda binaria de la distancia mínima a la que el coche cabe en la zona
  let cerca = caja.getSize(new Vector3()).length() * 0.6, lejos = 200
  for (let i = 0; i < 40; i++) {
    const medio = (cerca + lejos) / 2
    if (cabe(medir(medio))) lejos = medio; else cerca = medio
  }
  const m = medir(lejos)

  // Desplaza la proyección (como un objetivo descentrable) para llevar el coche al centro de la zona
  const dx = (zona.x0 + zona.x1) / 2 - (m.x0 + m.x1) / 2
  const dy = (zona.y0 + zona.y1) / 2 - (m.y0 + m.y1) / 2
  const ancho = ANCHO_NOMINAL * camara.aspect, alto = ANCHO_NOMINAL
  camara.setViewOffset(ancho, alto, (-dx * ancho) / 2, (dy * alto) / 2, ancho, alto)
}

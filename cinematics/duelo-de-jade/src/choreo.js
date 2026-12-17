// Herramientas de coreografía: trayectorias cacheadas, progresos con aceleración y cámaras.
import * as THREE from 'three'
import { Track, helixPoints, linePoints, V } from './track.js'
import { clamp, lerp, smoothstep, easeInOut, keys } from './util.js'

export { Track, helixPoints, linePoints, V, keys }

export const vec = (a) => (a.isVector3 ? a.clone() : new THREE.Vector3(...a))

// progreso a lo largo de la pista con velocidad variable: integra v(t) por tramos [[t, v], ...]
export function progress(p0, speedKeys) {
  // integración numérica precalculada
  const tMin = speedKeys[0][0] - 10, tMax = speedKeys[speedKeys.length - 1][0] + 10
  const dt = 1 / 240
  const n = Math.ceil((tMax - tMin) / dt) + 1
  const tab = new Float32Array(n)
  // p(0) = p0: integramos desde tMin y luego desplazamos
  let acc = 0
  for (let i = 0; i < n; i++) {
    tab[i] = acc
    const t = tMin + i * dt
    acc += keys(t, speedKeys) * dt
  }
  const at = t => { const f = clamp((t - tMin) / dt, 0, n - 1.001); const i = Math.floor(f); return lerp(tab[i], tab[i + 1], f - i) }
  const zero = at(0)
  return t => p0 + at(t) - zero
}

// marco de cámara «sobre el hombro» de un dragón: offset en su espacio local (x izq, y arriba, z adelante)
export function dragonSpace(dragon, t, local, s = null) {
  const c = dragon.ctx(t)
  if (s === null) {
    const m = dragon.headMatrix(c, new THREE.Matrix4())
    return new THREE.Vector3(...local).applyMatrix4(m)
  }
  const P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3()
  dragon.frameAt(c, s, P, T, N)
  const X = new THREE.Vector3().crossVectors(N, T)
  return P.addScaledVector(X, local[0]).addScaledVector(N, local[1]).addScaledVector(T, local[2])
}

// suavizado temporal de una función vectorial (la cámara «persigue» con retardo)
export function lagged(fn, t, lag = 0.25, n = 6) {
  const out = new THREE.Vector3()
  let wsum = 0
  for (let i = 0; i < n; i++) {
    const w = Math.exp(-i / (n * 0.45))
    out.addScaledVector(fn(t - (i / (n - 1)) * lag), w)
    wsum += w
  }
  return out.divideScalar(wsum)
}

export const ease = { inOut: easeInOut }
export { clamp, lerp, smoothstep }

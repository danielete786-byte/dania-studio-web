// Trayectoria parametrizada por longitud de arco, con marco (tangente, normal dorsal, binormal)
// por transporte paralelo con una ligera tendencia a mantener el lomo hacia arriba.
// El dragón «circula» por ella como un tren: la cabeza en p y el cuerpo en p - s.
import * as THREE from 'three'

const STEP = 0.1
const _v = new THREE.Vector3()

export class Track {
  constructor(points, { upBias = 0.03, bank = 0, closed = false, roll = null } = {}) {
    const pts = points.map(p => (p.isVector3 ? p.clone() : new THREE.Vector3(...p)))
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal')
    // muestreo fino para la tabla de longitudes
    const n0 = Math.max(200, Math.ceil(curve.getLength() / STEP) * 3)
    const raw = curve.getSpacedPoints(n0)
    const cum = [0]
    for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + raw[i].distanceTo(raw[i - 1]))
    const len = cum[cum.length - 1]
    const n = Math.max(2, Math.ceil(len / STEP) + 1)
    this.length = len
    this.n = n
    this.step = len / (n - 1)
    this.P = new Float32Array(n * 3)
    this.T = new Float32Array(n * 3)
    this.N = new Float32Array(n * 3)
    // reparametrizar a pasos uniformes de arco
    let k = 0
    for (let i = 0; i < n; i++) {
      const s = i * this.step
      while (k < cum.length - 2 && cum[k + 1] < s) k++
      const u = (s - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k])
      _v.copy(raw[k]).lerp(raw[k + 1], Math.min(1, Math.max(0, u)))
      this.P.set([_v.x, _v.y, _v.z], i * 3)
    }
    // tangentes
    const a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3()
    for (let i = 0; i < n; i++) {
      a.fromArray(this.P, Math.max(0, i - 1) * 3); b.fromArray(this.P, Math.min(n - 1, i + 1) * 3)
      t.subVectors(b, a).normalize()
      this.T.set([t.x, t.y, t.z], i * 3)
    }
    // normales por transporte paralelo + tendencia al «arriba» del mundo + alabeo en curvas
    const up = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), prevT = new THREE.Vector3(), q = new THREE.Quaternion(), proj = new THREE.Vector3()
    t.fromArray(this.T, 0)
    nrm.copy(up).addScaledVector(t, -up.dot(t))
    if (nrm.lengthSq() < 1e-4) nrm.set(1, 0, 0).addScaledVector(t, -t.x)
    nrm.normalize()
    this.N.set([nrm.x, nrm.y, nrm.z], 0)
    for (let i = 1; i < n; i++) {
      prevT.fromArray(this.T, (i - 1) * 3); t.fromArray(this.T, i * 3)
      q.setFromUnitVectors(prevT, t)
      nrm.applyQuaternion(q)
      // tendencia suave a que el lomo mire hacia arriba
      const d = t.dot(up)
      if (Math.abs(d) < 0.97) {
        proj.copy(up).addScaledVector(t, -d).normalize()
        nrm.lerp(proj, upBias * (1 - Math.abs(d)))
      }
      nrm.addScaledVector(t, -nrm.dot(t)).normalize()
      this.N.set([nrm.x, nrm.y, nrm.z], i * 3)
    }
    this.bank = bank
    this.roll = roll
    if (bank) this._applyBank(bank)
  }
  // alabeo: inclina la normal hacia el interior de las curvas (como un ave o un avión)
  _applyBank(k) {
    const n = this.n, t0 = new THREE.Vector3(), t1 = new THREE.Vector3(), nrm = new THREE.Vector3(), bi = new THREE.Vector3(), curv = new THREE.Vector3()
    const out = new Float32Array(this.N.length)
    const W = 12 // suavizado en muestras
    for (let i = 0; i < n; i++) {
      t0.fromArray(this.T, Math.max(0, i - W) * 3); t1.fromArray(this.T, Math.min(n - 1, i + W) * 3)
      curv.subVectors(t1, t0).divideScalar(2 * W * this.step) // vector curvatura
      nrm.fromArray(this.N, i * 3); const tt = new THREE.Vector3().fromArray(this.T, i * 3)
      bi.crossVectors(tt, nrm)
      const lat = curv.dot(bi) // curvatura lateral
      const ang = Math.max(-1.2, Math.min(1.2, -lat * k))
      nrm.applyAxisAngle(tt, ang)
      out.set([nrm.x, nrm.y, nrm.z], i * 3)
    }
    this.N = out
  }
  // muestrea en la longitud de arco s (extrapola en línea recta fuera de rango)
  sample(s, P, T, N) {
    const n = this.n
    let extra = 0, i0, u
    if (s <= 0) { i0 = 0; u = 0; extra = s }
    else if (s >= this.length) { i0 = n - 2; u = 1; extra = s - this.length }
    else { const f = s / this.step; i0 = Math.min(n - 2, Math.floor(f)); u = f - i0 }
    const a = i0 * 3, b = a + 3, w = 1 - u
    T.set(this.T[a] * w + this.T[b] * u, this.T[a + 1] * w + this.T[b + 1] * u, this.T[a + 2] * w + this.T[b + 2] * u).normalize()
    P.set(this.P[a] * w + this.P[b] * u, this.P[a + 1] * w + this.P[b + 1] * u, this.P[a + 2] * w + this.P[b + 2] * u)
    if (extra) P.addScaledVector(T, extra)
    N.set(this.N[a] * w + this.N[b] * u, this.N[a + 1] * w + this.N[b + 1] * u, this.N[a + 2] * w + this.N[b + 2] * u)
    N.addScaledVector(T, -N.dot(T)).normalize()
    if (this.roll) { const r = this.roll(s); if (r) N.applyAxisAngle(T, r) }
  }
}

// ——— Constructores de trayectorias ———
export const V = (x, y, z) => new THREE.Vector3(x, y, z)

// hélice alrededor de un eje (centro, eje unitario), radio, paso por vuelta, vueltas, fase inicial
export function helixPoints({ center = [0, 0, 0], axis = [0, 1, 0], radius = 10, pitch = 10, turns = 2, phase = 0, dir = 1, steps = 24, radiusEnd = null }) {
  const c = V(...center), ax = V(...axis).normalize()
  const ref = Math.abs(ax.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)
  const e1 = new THREE.Vector3().crossVectors(ax, ref).normalize(), e2 = new THREE.Vector3().crossVectors(ax, e1)
  const pts = []
  const total = Math.ceil(turns * steps)
  for (let i = 0; i <= total; i++) {
    const f = i / total, a = phase + dir * f * turns * Math.PI * 2
    const r = radiusEnd == null ? radius : radius + (radiusEnd - radius) * f
    pts.push(c.clone().addScaledVector(e1, Math.cos(a) * r).addScaledVector(e2, Math.sin(a) * r).addScaledVector(ax, f * turns * pitch))
  }
  return pts
}
// recta de a a b con n puntos intermedios
export function linePoints(a, b, n = 4) {
  const A = V(...a), B = V(...b), out = []
  for (let i = 0; i <= n; i++) out.push(A.clone().lerp(B, i / n))
  return out
}

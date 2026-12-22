// Lote de tubos dinámicos (crines, bigotes, patas, garras): geometría preasignada que se
// reescribe en cada fotograma con marcos de transporte paralelo.
import * as THREE from 'three'

const _t = new THREE.Vector3(), _pt = new THREE.Vector3(), _n = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _tmp = new THREE.Vector3()

export class TubeBatch {
  // rings: nº de anillos por tubo; segs: lados; uvs: si se generan coords de textura (con costura duplicada)
  constructor(ringsList, segs, { uvs = false, colors = true, tangents = false } = {}) {
    this.segs = segs
    this.ringsList = ringsList
    this.per = uvs ? segs + 1 : segs
    let nv = 0, ni = 0
    this.offsets = []
    for (const r of ringsList) { this.offsets.push(nv); nv += r * this.per + 1; ni += (r - 1) * segs * 6 + segs * 3 }
    this.pos = new Float32Array(nv * 3)
    this.nrm = new Float32Array(nv * 3)
    this.col = colors ? new Float32Array(nv * 3) : null
    this.uv = uvs ? new Float32Array(nv * 2) : null
    this.tan = tangents ? new Float32Array(nv * 3) : null
    const idx = new Uint32Array(ni)
    let k = 0
    ringsList.forEach((r, ti) => {
      const o = this.offsets[ti], P = this.per
      for (let i = 0; i < r - 1; i++) for (let j = 0; j < segs; j++) {
        const j1 = uvs ? j + 1 : (j + 1) % segs
        const a = o + i * P + j, b = o + (i + 1) * P + j, c = o + (i + 1) * P + j1, d = o + i * P + j1
        idx[k++] = a; idx[k++] = b; idx[k++] = d; idx[k++] = b; idx[k++] = c; idx[k++] = d
      }
      // punta: abanico hacia un vértice final
      const tip = o + r * P
      for (let j = 0; j < segs; j++) {
        const j1 = uvs ? j + 1 : (j + 1) % segs
        idx[k++] = o + (r - 1) * P + j; idx[k++] = tip; idx[k++] = o + (r - 1) * P + j1
      }
    })
    const g = new THREE.BufferGeometry()
    this.aPos = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)
    this.aNrm = new THREE.BufferAttribute(this.nrm, 3).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('position', this.aPos)
    g.setAttribute('normal', this.aNrm)
    if (this.col) { this.aCol = new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('color', this.aCol) }
    if (this.uv) { this.aUv = new THREE.BufferAttribute(this.uv, 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('uv', this.aUv) }
    if (this.tan) { this.aTan = new THREE.BufferAttribute(this.tan, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aTan', this.aTan) }
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    this.geometry = g
  }

  // pts: Float32Array/array plano (r*3), radii: array (r); c0/c1: colores raíz/punta; vScale: repetición de textura
  setTube(ti, pts, radii, c0 = null, c1 = null, vScale = 1, ref = null, cexp = 1) {
    const r = this.ringsList[ti], o = this.offsets[ti], S = this.segs, P = this.per
    let vAcc = 0
    for (let i = 0; i < r; i++) {
      // tangente
      const i0 = Math.max(0, i - 1), i1 = Math.min(r - 1, i + 1)
      _t.set(pts[i1 * 3] - pts[i0 * 3], pts[i1 * 3 + 1] - pts[i0 * 3 + 1], pts[i1 * 3 + 2] - pts[i0 * 3 + 2])
      if (_t.lengthSq() < 1e-12) _t.set(0, 0, 1)
      _t.normalize()
      if (i === 0) {
        if (ref) _n.copy(ref); else _n.set(0, 1, 0)
        _n.addScaledVector(_t, -_n.dot(_t))
        if (_n.lengthSq() < 1e-6) { _n.set(1, 0, 0).addScaledVector(_t, -_t.x) }
        _n.normalize()
      } else {
        _q.setFromUnitVectors(_pt, _t); _n.applyQuaternion(_q)
        _n.addScaledVector(_t, -_n.dot(_t)).normalize()
      }
      _pt.copy(_t)
      _b.crossVectors(_t, _n)
      if (i > 0) vAcc += Math.hypot(pts[i * 3] - pts[(i - 1) * 3], pts[i * 3 + 1] - pts[(i - 1) * 3 + 1], pts[i * 3 + 2] - pts[(i - 1) * 3 + 2])
      const rad = radii[i]
      const f = Math.pow(i / (r - 1), cexp)
      for (let j = 0; j < P; j++) {
        const a = (j / S) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a)
        const nx = ca * _n.x + sa * _b.x, ny = ca * _n.y + sa * _b.y, nz = ca * _n.z + sa * _b.z
        const v = o + i * P + j
        this.pos[v * 3] = pts[i * 3] + nx * rad; this.pos[v * 3 + 1] = pts[i * 3 + 1] + ny * rad; this.pos[v * 3 + 2] = pts[i * 3 + 2] + nz * rad
        this.nrm[v * 3] = nx; this.nrm[v * 3 + 1] = ny; this.nrm[v * 3 + 2] = nz
        if (this.col && c0) { this.col[v * 3] = c0.r + (c1.r - c0.r) * f; this.col[v * 3 + 1] = c0.g + (c1.g - c0.g) * f; this.col[v * 3 + 2] = c0.b + (c1.b - c0.b) * f }
        if (this.uv) { this.uv[v * 2] = j / S; this.uv[v * 2 + 1] = vAcc * vScale }
        if (this.tan) { this.tan[v * 3] = _t.x; this.tan[v * 3 + 1] = _t.y; this.tan[v * 3 + 2] = _t.z }
      }
    }
    // vértice de la punta
    const tip = o + r * P, L = (r - 1) * 3
    _tmp.set(pts[L] - pts[L - 3], pts[L + 1] - pts[L - 2], pts[L + 2] - pts[L - 1]).normalize()
    const ext = radii[r - 1] * 1.5
    this.pos[tip * 3] = pts[L] + _tmp.x * ext; this.pos[tip * 3 + 1] = pts[L + 1] + _tmp.y * ext; this.pos[tip * 3 + 2] = pts[L + 2] + _tmp.z * ext
    this.nrm[tip * 3] = _tmp.x; this.nrm[tip * 3 + 1] = _tmp.y; this.nrm[tip * 3 + 2] = _tmp.z
    if (this.col && c1) { this.col[tip * 3] = c1.r; this.col[tip * 3 + 1] = c1.g; this.col[tip * 3 + 2] = c1.b }
    if (this.uv) { this.uv[tip * 2] = 0.5; this.uv[tip * 2 + 1] = vAcc * vScale }
    if (this.tan) { this.tan[tip * 3] = _tmp.x; this.tan[tip * 3 + 1] = _tmp.y; this.tan[tip * 3 + 2] = _tmp.z }
  }
  // oculta un tubo (lo colapsa)
  hideTube(ti) {
    const r = this.ringsList[ti], o = this.offsets[ti], P = this.per
    for (let v = o; v < o + r * P + 1; v++) { this.pos[v * 3] = 0; this.pos[v * 3 + 1] = -1e5; this.pos[v * 3 + 2] = 0 }
  }
  commit() {
    this.aPos.needsUpdate = true; this.aNrm.needsUpdate = true
    if (this.aCol) this.aCol.needsUpdate = true
    if (this.aUv) this.aUv.needsUpdate = true
    if (this.aTan) this.aTan.needsUpdate = true
  }
}

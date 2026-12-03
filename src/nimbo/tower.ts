// Parametric twisting tower: every mesh of the flagship ("Torre Hélice") and of the
// configurator comes from these few functions, so the 3D model, the hologram and the
// structure view always describe the same building.
import * as THREE from 'three'

export interface TowerParams {
  floors: number    // number of storeys
  floorH: number    // storey height (m)
  rBase: number     // base radius (m)
  taper: number     // fraction of the radius lost at the roof
  twist: number     // total twist base → roof (radians)
  lobes: number     // corners of the soft polygon plan
  lobeAmp: number   // how pronounced the corners are
  seg: number       // segments around the perimeter
  bays: number      // window bays around the perimeter
}

export const HELICE: TowerParams = {
  floors: 148, floorH: 4.15, rBase: 34, taper: 0.42, twist: Math.PI,
  lobes: 3, lobeAmp: 0.1, seg: 180, bays: 63,
}

export const heightOf = (p: TowerParams) => p.floors * p.floorH
export const radiusAt = (p: TowerParams, t: number) => p.rBase * (1 - p.taper * Math.pow(Math.max(t, 0), 1.3))
export const twistAt = (p: TowerParams, t: number) => p.twist * t
export const lobe = (p: TowerParams, th: number) => 1 + p.lobeAmp * Math.cos(p.lobes * th)

/** Point on the facade: angle around the plan (th), relative height (t in 0..1), outward offset in metres. */
export function facadePoint(p: TowerParams, th: number, t: number, offset = 0, out = new THREE.Vector3()) {
  const r = radiusAt(p, t) * lobe(p, th) + offset
  const a = th + twistAt(p, t)
  return out.set(r * Math.cos(a), t * heightOf(p), -r * Math.sin(a))
}

/** Outward unit normal of the facade (horizontal component) at (th, t). */
export function facadeNormal(p: TowerParams, th: number, t: number, out = new THREE.Vector3()) {
  const e = 1e-3
  const a = facadePoint(p, th - e, t), b = facadePoint(p, th + e, t)
  const tan = b.sub(a).normalize()
  return out.set(-tan.z, 0, tan.x).normalize().negate()
}

/** Glass skin: one ring per floor. uv = (around, up); extra attributes for the interior-mapping shader. */
export function buildSkin(p: TowerParams) {
  const rings = p.floors + 1, cols = p.seg + 1
  const pos = new Float32Array(rings * cols * 3), nrm = new Float32Array(rings * cols * 3)
  const tng = new Float32Array(rings * cols * 3), uv = new Float32Array(rings * cols * 2), bay = new Float32Array(rings * cols)
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(), n = new THREE.Vector3()
  const H = heightOf(p), dt = 0.5 / p.floors
  for (let i = 0; i < rings; i++) {
    const t = i / p.floors
    const perim = 2 * Math.PI * radiusAt(p, t) * (1 + p.lobeAmp * p.lobeAmp)
    for (let j = 0; j < cols; j++) {
      const th = (j / p.seg) * Math.PI * 2, k = i * cols + j
      facadePoint(p, th, t, 0, v)
      facadePoint(p, th - 1e-3, t, 0, a); facadePoint(p, th + 1e-3, t, 0, b)
      const T = b.sub(a).normalize()
      facadePoint(p, th, Math.min(1, t + dt), 0, up); facadePoint(p, th, Math.max(0, t - dt), 0, a)
      const U = up.sub(a).normalize()
      n.crossVectors(U, T).normalize()   // outward
      if (n.x * v.x + n.z * v.z < 0) n.negate()
      pos.set([v.x, v.y, v.z], k * 3); nrm.set([n.x, n.y, n.z], k * 3); tng.set([T.x, T.y, T.z], k * 3)
      uv.set([j / p.seg, t], k * 2); bay[k] = perim / p.bays
    }
  }
  const idx: number[] = []
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < p.seg; j++) {
    const a0 = i * cols + j, a1 = a0 + 1, b0 = a0 + cols, b1 = b0 + 1
    idx.push(a0, a1, b0, a1, b1, b0)   // counter-clockwise seen from outside
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3))
  g.setAttribute('tangent3', new THREE.BufferAttribute(tng, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setAttribute('aBayW', new THREE.BufferAttribute(bay, 1))
  g.setIndex(idx)
  g.computeBoundingSphere()
  g.userData.height = H
  return g
}

/** Roof cap (slightly recessed lantern). */
export function buildRoof(p: TowerParams) {
  const shape = new THREE.Shape(), t = 1, n = 96
  for (let j = 0; j <= n; j++) {
    const th = (j / n) * Math.PI * 2, r = radiusAt(p, t) * lobe(p, th) * 0.985, a = th + twistAt(p, t)
    const x = r * Math.cos(a), y = r * Math.sin(a)
    if (j === 0) shape.moveTo(x, y); else shape.lineTo(x, y)
  }
  const g = new THREE.ShapeGeometry(shape, 1)
  g.rotateX(-Math.PI / 2); g.translate(0, heightOf(p) - 0.4, 0)
  return g
}

/** Curve of one LED helix running up a corner of the plan and closing into the spire. */
export function helixCurve(p: TowerParams, k: number, spire = 78) {
  const th = (k / p.lobes) * Math.PI * 2, pts: THREE.Vector3[] = [], H = heightOf(p)
  for (let i = 0; i <= 160; i++) pts.push(facadePoint(p, th, i / 160, 0.9))
  const top = facadePoint(p, th, 1, 0.9)
  for (let i = 1; i <= 24; i++) {
    const s = i / 24, e = 1 - Math.pow(1 - s, 1.6)
    const a = th + twistAt(p, 1) + s * 0.9
    const r = Math.hypot(top.x, top.z) * (1 - e)
    pts.push(new THREE.Vector3(r * Math.cos(a), H + spire * s, -r * Math.sin(a)))
  }
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal')
}

export function buildHelices(p: TowerParams, radius = 0.55, spire = 78) {
  const out: THREE.TubeGeometry[] = []
  for (let k = 0; k < p.lobes; k++) out.push(new THREE.TubeGeometry(helixCurve(p, k, spire), 900, radius, 8, false))
  return out
}

/** Unit plan outline as a THREE.Shape (radius 1, no twist). */
export function planShape(p: TowerParams, scale = 1, n = 96) {
  const s = new THREE.Shape()
  for (let j = 0; j <= n; j++) {
    const th = (j / n) * Math.PI * 2, r = lobe(p, th) * scale
    if (j === 0) s.moveTo(r * Math.cos(th), r * Math.sin(th)); else s.lineTo(r * Math.cos(th), r * Math.sin(th))
  }
  return s
}

/** Floor outlines for the structure view: one contour every `every` storeys (scaled + twisted). */
export function buildSlabs(p: TowerParams, every = 2, n = 72) {
  const v: number[] = [], H = heightOf(p)
  for (let i = 0; i < p.floors; i += every) {
    const t = i / p.floors; let prev: THREE.Vector3 | null = null
    for (let j = 0; j <= n; j++) {
      const q = facadePoint(p, (j / n) * Math.PI * 2, t, -0.6)
      if (prev) v.push(prev.x, prev.y, prev.z, q.x, q.y, q.z)
      prev = q
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.userData.height = H
  return g
}

/** Diagrid: two families of helices crossing over the skin (structure view). */
export function buildDiagrid(p: TowerParams, count = 18, extra = 1.25, offset = 0.4) {
  const v: number[] = [], H = heightOf(p), steps = 120
  for (const dir of [1, -1]) for (let c = 0; c < count; c++) {
    const th0 = (c / count) * Math.PI * 2
    let prev: THREE.Vector3 | null = null
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, th = th0 + dir * extra * t
      const q = facadePoint(p, th, t, offset)
      if (prev) v.push(prev.x, prev.y, prev.z, q.x, q.y, q.z)
      prev = q
    }
  }
  // outrigger rings every 30 floors
  for (let f = 30; f < p.floors; f += 30) {
    const t = f / p.floors; let prev: THREE.Vector3 | null = null
    for (let j = 0; j <= 96; j++) {
      const q = facadePoint(p, (j / 96) * Math.PI * 2, t, offset + 0.2)
      if (prev) v.push(prev.x, prev.y, prev.z, q.x, q.y, q.z)
      prev = q
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.userData.height = H
  return g
}

/** Concrete core (tapered prism). */
export function buildCore(p: TowerParams) {
  const H = heightOf(p)
  const g = new THREE.CylinderGeometry(p.rBase * 0.24, p.rBase * 0.34, H, 6, 40, true)
  g.translate(0, H / 2, 0)
  return g
}

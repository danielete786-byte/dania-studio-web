// Parametric twisting tower. Every mesh of the flagship ("Torre Hélice") and of the
// configurator comes from these functions, so the 3D model, the hologram in the office
// and the exploded structure view always describe the same building:
//   · a body with a rounded-polygon plan that twists on itself,
//   · a faceted glass crown that keeps twisting into a needle,
//   · white helical ribs along every corner that carry the LED strips.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export interface TowerParams {
  floors: number     // storeys of the body
  floorH: number     // storey height (m)
  rBase: number      // mean radius of the plan at the base (m)
  taper: number      // fraction of the radius lost at the top of the body
  flare: number      // extra radius at the foot (fraction), fades in the first ~60 m
  twist: number      // twist of the body, base → crown (radians)
  lobes: number      // corners of the plan
  round: number      // corner rounding: 0 = sharp polygon, 1 = circle
  crown: number      // crown height as a fraction of the body height
  crownTwist: number // extra twist over the crown (radians)
  spire: number      // needle height (m)
  seg: number        // segments per face of the plan
  bays: number       // window bays around the whole perimeter
}

export const HELICE: TowerParams = {
  floors: 120, floorH: 4.0, rBase: 47, taper: 0.1, flare: 0.13, twist: Math.PI * 2,
  lobes: 4, round: 0.45, crown: 0.3, crownTwist: Math.PI / 2, spire: 76,
  seg: 48, bays: 168,
}

export const heightOf = (p: TowerParams) => p.floors * p.floorH          // body
export const crownHOf = (p: TowerParams) => p.crown * heightOf(p)
export const topOf = (p: TowerParams) => heightOf(p) + crownHOf(p) + p.spire
export const radiusAt = (p: TowerParams, t: number) => {
  const u = Math.max(t, 0)
  return p.rBase * (1 + p.flare * Math.exp(-u / 0.06)) * (1 - p.taper * Math.pow(u, 1.25))
}
export const twistAt = (p: TowerParams, t: number) => p.twist * t
export const NEEDLE_R = 2.4

// ---------------------------------------------------------------- plan: rounded regular polygon
// Radius of a regular polygon (apothem 1) whose corners are rounded with radius `round`,
// tabulated over half a sector and normalised to a mean radius of 1.
interface Plan { n: number; r: Float32Array; arc: Float32Array; halfLen: number; perim: number; area: number; corner: number }
const S = 256
const plans = new Map<string, Plan>()
function planOf(n: number, round: number): Plan {
  const k = THREE.MathUtils.clamp(round, 0.02, 0.98), key = n + '|' + k.toFixed(3)
  const hit = plans.get(key); if (hit) return hit
  const half = Math.PI / n, cIn = (1 - k) / Math.cos(half)
  const raw = new Float64Array(S + 1)
  for (let i = 0; i <= S; i++) {
    const psi = (i / S) * half                       // 0 at the corner, half at the middle of the face
    let t = 1 / Math.cos(half - psi)                 // flat face
    const disc = k * k - (cIn * Math.sin(psi)) ** 2
    if (disc >= 0) {
      const ta = cIn * Math.cos(psi) + Math.sqrt(disc)
      if (Math.atan2(ta * Math.sin(psi), ta * Math.cos(psi) - cIn) <= half + 1e-9) t = ta   // on the corner arc
    }
    raw[i] = t
  }
  let mean = 0
  for (let i = 0; i < S; i++) mean += (raw[i] + raw[i + 1]) / 2
  mean /= S
  const r = new Float32Array(S + 1), arc = new Float32Array(S + 1)
  for (let i = 0; i <= S; i++) r[i] = raw[i] / mean
  let len = 0, area = 0
  const d = half / S
  for (let i = 0; i < S; i++) {
    const a0 = i * d, a1 = a0 + d
    const x0 = r[i] * Math.cos(a0), y0 = r[i] * Math.sin(a0), x1 = r[i + 1] * Math.cos(a1), y1 = r[i + 1] * Math.sin(a1)
    len += Math.hypot(x1 - x0, y1 - y0); arc[i + 1] = len
    area += 0.5 * (x0 * y1 - x1 * y0)
  }
  const P = { n, r, arc, halfLen: len, perim: len * 2 * n, area: area * 2 * n, corner: r[0] }
  plans.set(key, P)
  return P
}
export const planInfo = (p: TowerParams) => planOf(p.lobes, p.round)

const lut = (a: Float32Array, x: number) => {
  const i = Math.min(S - 1, Math.max(0, Math.floor(x))), f = Math.min(1, Math.max(0, x - i))
  return a[i] + (a[i + 1] - a[i]) * f
}
function planR(P: Plan, th: number) {
  const sec = (2 * Math.PI) / P.n
  let ph = th % sec; if (ph < 0) ph += sec
  const psi = ph <= sec / 2 ? ph : sec - ph
  return lut(P.r, (psi / (sec / 2)) * S)
}
/** Plan radius factor (mean 1) at angle th; corners sit at th = 2πk/lobes. */
export const lobe = (p: TowerParams, th: number) => planR(planOf(p.lobes, p.round), th)
/** Sharper version of the plan used towards the tip of the crown (same corner radius). */
const lobeSharp = (p: TowerParams, th: number) => {
  const a = planOf(p.lobes, p.round), b = planOf(p.lobes, 0.1)
  return planR(b, th) * (a.corner / b.corner)
}
/** Fraction of the perimeter (0..1, from corner 0) reached at angle u·sector inside one face. */
export function faceArcFrac(p: TowerParams, u: number) {
  const P = planOf(p.lobes, p.round), x = Math.min(1, Math.max(0, u))
  const a = x <= 0.5 ? lut(P.arc, x * 2 * S) : 2 * P.halfLen - lut(P.arc, (1 - x) * 2 * S)
  return a / (2 * P.halfLen)
}
/** Plan angle for a fraction of the perimeter (inverse of the arc-length mapping). */
export function thetaAtArc(p: TowerParams, frac: number) {
  const n = p.lobes, sec = (2 * Math.PI) / n, f = ((frac % 1) + 1) % 1 * n
  const face = Math.floor(f), local = f - face
  let lo = 0, hi = 1
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (faceArcFrac(p, m) < local) lo = m; else hi = m }
  return (face + (lo + hi) / 2) * sec
}

// ---------------------------------------------------------------- points on the surfaces
/** Point on the body facade: plan angle th, relative height t (0..1), outward offset in metres. */
export function facadePoint(p: TowerParams, th: number, t: number, offset = 0, out = new THREE.Vector3()) {
  const r = radiusAt(p, t) * lobe(p, th) + offset
  const a = th + twistAt(p, t)
  return out.set(r * Math.cos(a), t * heightOf(p), -r * Math.sin(a))
}
/** Crown profile (radius factor) for s in 0..1: a pyramid with slightly concave sides that runs into the needle. */
export const crownProfile = (s: number) => Math.pow(Math.max(0, 1 - s), 1.3) * (1 + 0.3 * s)
/** Point on the crown: plan angle th, relative crown height s (0..1), outward offset in metres. */
export function crownPoint(p: TowerParams, th: number, s: number, offset = 0, out = new THREE.Vector3()) {
  const r0 = radiusAt(p, 1), sh = THREE.MathUtils.smoothstep(s, 0, 0.75)
  const L = lobe(p, th) * (1 - sh) + lobeSharp(p, th) * sh
  const r = r0 * crownProfile(s) * L + NEEDLE_R * s * s + offset * (1 - 0.55 * s)
  const a = th + p.twist + p.crownTwist * s
  return out.set(r * Math.cos(a), heightOf(p) + s * crownHOf(p), -r * Math.sin(a))
}
/** Point on body (y ≤ H) or crown (y > H) at world height y. */
function surfacePoint(p: TowerParams, th: number, y: number, offset: number, out: THREE.Vector3) {
  const H = heightOf(p)
  return y <= H ? facadePoint(p, th, y / H, offset, out) : crownPoint(p, th, (y - H) / crownHOf(p), offset, out)
}

/** Outward unit normal of the body (horizontal component) at (th, t). */
export function facadeNormal(p: TowerParams, th: number, t: number, out = new THREE.Vector3()) {
  const e = 1e-3
  const a = facadePoint(p, th - e, t), b = facadePoint(p, th + e, t)
  const tan = b.sub(a).normalize()
  out.set(-tan.z, 0, tan.x).normalize()
  const c = facadePoint(p, th, t)
  if (out.x * c.x + out.z * c.z < 0) out.negate()
  return out
}

// ---------------------------------------------------------------- grids
type PointFn = (i: number, j: number, out: THREE.Vector3) => void
/** Indexed grid (rows × cols) with smooth normals; uv = (j / (cols-1), i / (rows-1)). */
function grid(rows: number, cols: number, fn: PointFn, extra?: (i: number, j: number, k: number, a: Record<string, Float32Array>) => void, attrs: Record<string, number> = {}) {
  const n = rows * cols, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2)
  const ex: Record<string, Float32Array> = {}
  for (const [name, size] of Object.entries(attrs)) ex[name] = new Float32Array(n * size)
  const v = new THREE.Vector3()
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const k = i * cols + j
    fn(i, j, v); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z
    uv[k * 2] = j / (cols - 1); uv[k * 2 + 1] = i / (rows - 1)
    extra?.(i, j, k, ex)
  }
  const idx: number[] = []
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
    const a0 = i * cols + j, a1 = a0 + 1, b0 = a0 + cols, b1 = b0 + 1
    idx.push(a0, a1, b0, a1, b1, b0)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  for (const [name, size] of Object.entries(attrs)) g.setAttribute(name, new THREE.BufferAttribute(ex[name], size))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// ---------------------------------------------------------------- body skin
/**
 * Glass skin, one grid per face so the faces can be pulled apart in the exploded view.
 * uv = (fraction of the perimeter, relative height). Extra attributes for the facade shader:
 * tangent3 (horizontal tangent), aBayW (bay width in m) and aOut (direction the face moves when exploded).
 */
export function buildSkin(p: TowerParams) {
  const n = p.lobes, sec = (2 * Math.PI) / n, H = heightOf(p), P = planOf(p.lobes, p.round)
  const rows = p.floors + 1, cols = p.seg + 1, dt = 0.5 / p.floors
  const faces: THREE.BufferGeometry[] = []
  const a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(), nn = new THREE.Vector3()
  for (let f = 0; f < n; f++) {
    const count = rows * cols
    const pos = new Float32Array(count * 3), nrm = new Float32Array(count * 3), tng = new Float32Array(count * 3)
    const uv = new Float32Array(count * 2), bay = new Float32Array(count), out = new Float32Array(count * 3)
    for (let i = 0; i < rows; i++) {
      const t = i / p.floors
      const bw = (P.perim * radiusAt(p, t)) / p.bays
      const ac = (f + 0.5) * sec + twistAt(p, t)
      for (let j = 0; j < cols; j++) {
        const u = j / p.seg, th = (f + u) * sec, k = i * cols + j
        facadePoint(p, th, t, 0, v)
        facadePoint(p, th - 1e-3, t, 0, a); facadePoint(p, th + 1e-3, t, 0, b)
        const T = b.sub(a).normalize()
        facadePoint(p, th, Math.min(1, t + dt), 0, up); facadePoint(p, th, Math.max(0, t - dt), 0, a)
        const U = up.sub(a).normalize()
        nn.crossVectors(U, T).normalize()
        if (nn.x * v.x + nn.z * v.z < 0) nn.negate()
        pos.set([v.x, v.y, v.z], k * 3); nrm.set([nn.x, nn.y, nn.z], k * 3); tng.set([T.x, T.y, T.z], k * 3)
        uv.set([(f + faceArcFrac(p, u)) / n, t], k * 2); bay[k] = bw
        out.set([Math.cos(ac), 0, -Math.sin(ac)], k * 3)
      }
    }
    const idx: number[] = []
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < p.seg; j++) {
      const a0 = i * cols + j, a1 = a0 + 1, b0 = a0 + cols, b1 = b0 + 1
      idx.push(a0, a1, b0, a1, b1, b0)   // counter-clockwise seen from outside
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3))
    g.setAttribute('tangent3', new THREE.BufferAttribute(tng, 3))
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    g.setAttribute('aBayW', new THREE.BufferAttribute(bay, 1))
    g.setAttribute('aOut', new THREE.BufferAttribute(out, 3))
    g.setIndex(idx)
    faces.push(g)
  }
  const g = mergeGeometries(faces)!
  faces.forEach(f => f.dispose())
  g.computeBoundingSphere()
  g.userData.height = H
  return g
}

// ---------------------------------------------------------------- crown
/** Faceted glass crown: one grid per face; uv = (across the face, up the crown), aFace = face index. */
export function buildCrown(p: TowerParams, cols = 24, rows = 56) {
  const n = p.lobes, sec = (2 * Math.PI) / n, faces: THREE.BufferGeometry[] = []
  for (let f = 0; f < n; f++) {
    faces.push(grid(rows, cols + 1, (i, j, out) => {
      const s = Math.pow(i / (rows - 1), 0.85)
      crownPoint(p, (f + j / cols) * sec, s, 0, out)
    }, (_i, _j, k, a) => { a.aFace[k] = f }, { aFace: 1 }))
  }
  const g = mergeGeometries(faces)!
  faces.forEach(f => f.dispose())
  return g
}

/** Needle with a small knob where the crown ribs meet, standing on top of the crown. */
export function buildNeedle(p: TowerParams) {
  const L = p.spire, pts: THREE.Vector2[] = []
  const prof: [number, number][] = [
    [0.0, -2], [NEEDLE_R + 1.8, -1.5], [NEEDLE_R + 2.2, 1.5], [NEEDLE_R + 0.6, 4.5], [1.9, 7],
    [1.75, L * 0.22], [2.15, L * 0.23], [1.5, L * 0.25], [1.25, L * 0.45], [1.6, L * 0.46], [1.05, L * 0.48],
    [0.8, L * 0.66], [1.05, L * 0.67], [0.62, L * 0.69], [0.28, L * 0.92], [0.12, L],
  ]
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r, y))
  const g = new THREE.LatheGeometry(pts, 20)
  g.translate(0, heightOf(p) + crownHOf(p), 0)
  return g
}

// ---------------------------------------------------------------- ribs
interface RibOpts { width: number; depth: number; from: number; to: number; part: number; across?: number }
/**
 * One rib hugging the surface around the plan angle th0, from world height `from` to `to`.
 * Three strips: the outer face (uv.x across, uv.y along the rib) and two side walls.
 * aPart: 0 = outer face of a main rib (LED ladder), 1 = side wall, 2 = secondary rib / cornice.
 */
function ribGeometry(p: TowerParams, th0: number, o: RibOpts) {
  const H = heightOf(p), Hc = crownHOf(p), top = H + Hc
  const steps = Math.max(8, Math.round((o.to - o.from) / 2.2))
  const ys: number[] = []
  for (let i = 0; i <= steps; i++) ys.push(o.from + (o.to - o.from) * (i / steps))
  const across = o.across ?? 6
  const c = new THREE.Vector3(), prev = new THREE.Vector3()
  // arc length along the centre line → uv.y
  const len: number[] = [0]
  surfacePoint(p, th0, ys[0], o.depth, prev)
  for (let i = 1; i < ys.length; i++) { surfacePoint(p, th0, ys[i], o.depth, c); len.push(len[i - 1] + c.distanceTo(prev)); prev.copy(c) }
  const total = len[len.length - 1]
  const geom = (y: number) => {
    const crown = y > H, s = crown ? (y - H) / Hc : 0
    const taper = crown ? 1 - 0.6 * s : 1
    const w = o.width * taper * (y > top - 0.5 ? 0.3 : 1), d = o.depth * taper
    surfacePoint(p, th0, y, 0, c)
    const rc = Math.max(1, Math.hypot(c.x, c.z))
    return { half: Math.min(0.45, (w / 2) / rc), d }
  }
  const outDir = (y: number, out: Float32Array, k: number) => {
    const a = th0 + (y <= H ? twistAt(p, y / H) : p.twist + p.crownTwist * (y - H) / Hc)
    out[k * 3] = Math.cos(a); out[k * 3 + 1] = 0; out[k * 3 + 2] = -Math.sin(a)
  }
  const attrs = { aPart: 1, aOut: 3 }
  const outer = grid(ys.length, across + 1, (i, j, out) => {
    const g = geom(ys[i]), th = th0 - g.half + (2 * g.half * j) / across
    surfacePoint(p, th, ys[i], g.d, out)
  }, (i, _j, k, a) => { a.aPart[k] = o.part; outDir(ys[i], a.aOut, k) }, attrs)
  const wall = (side: number) => grid(ys.length, 2, (i, j, out) => {
    const g = geom(ys[i]), th = th0 + side * g.half
    // columns run outward on the left wall and inward on the right one so both face away from the rib
    const off = side < 0 ? (j === 0 ? 0 : g.d) : (j === 0 ? g.d : 0)
    surfacePoint(p, th, ys[i], off, out)
  }, (i, _j, k, a) => { a.aPart[k] = o.part === 0 ? 1 : o.part; outDir(ys[i], a.aOut, k) }, attrs)
  const parts = [outer, wall(-1), wall(1)]
  // uv.y = arc length fraction along the rib (same for all three strips)
  for (const g of parts) {
    const uv = g.getAttribute('uv') as THREE.BufferAttribute, cols = g === outer ? across + 1 : 2
    for (let i = 0; i < ys.length; i++) for (let j = 0; j < cols; j++) uv.setY(i * cols + j, len[i] / total)
  }
  const m = mergeGeometries(parts)!
  parts.forEach(g => g.dispose())
  return m
}

/** White helical ribs on every corner (body + crown), secondary ribs on the crown and the crown cornice. */
export function buildRibs(p: TowerParams, scale = 1) {
  const n = p.lobes, sec = (2 * Math.PI) / n, H = heightOf(p), top = H + crownHOf(p)
  const geos: THREE.BufferGeometry[] = []
  for (let k = 0; k < n; k++) geos.push(ribGeometry(p, k * sec, { width: 6.2 * scale, depth: 1.5 * scale, from: 0, to: top, part: 0 }))
  for (let k = 0; k < n; k++) geos.push(ribGeometry(p, (k + 0.6) * sec, { width: 2.4 * scale, depth: 0.8 * scale, from: H, to: top - 4, part: 2, across: 2 }))
  geos.push(cornice(p, scale))
  const g = mergeGeometries(geos)!
  geos.forEach(x => x.dispose())
  return g
}

/** Band around the top of the body where the crown starts. */
function cornice(p: TowerParams, scale: number) {
  const H = heightOf(p), n = 192, ys = [H - 2.2 * scale, H + 0.8 * scale]
  return grid(2, n + 1, (i, j, out) => facadePoint(p, (j / n) * Math.PI * 2, ys[i] / H, 1.1 * scale, out),
    (i, j, k, a) => {
      a.aPart[k] = 2
      const ang = (j / n) * Math.PI * 2 + p.twist
      a.aOut[k * 3] = Math.cos(ang); a.aOut[k * 3 + 1] = 0; a.aOut[k * 3 + 2] = -Math.sin(ang)
      void i
    }, { aPart: 1, aOut: 3 })
}

// ---------------------------------------------------------------- structure (exploded view)
/** Unit plan outline as a THREE.Shape (mean radius `scale`, no twist). */
export function planShape(p: TowerParams, scale = 1, n = 96) {
  const s = new THREE.Shape()
  for (let j = 0; j <= n; j++) {
    const th = (j / n) * Math.PI * 2, r = lobe(p, th) * scale
    if (j === 0) s.moveTo(r * Math.cos(th), r * Math.sin(th)); else s.lineTo(r * Math.cos(th), r * Math.sin(th))
  }
  return s
}

/** Floor plate geometry (unit radius, 1 m thick, top at y = 0) and one matrix per plate. */
export function buildPlates(p: TowerParams, every = 2) {
  const g = new THREE.ExtrudeGeometry(planShape(p, 1, 72), { depth: 1, bevelEnabled: false, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)   // extrude along +y, plan in xz (angle convention of facadePoint)
  g.translate(0, -1, 0)
  const mats: THREE.Matrix4[] = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0)
  for (let i = every; i < p.floors; i += every) {
    const t = i / p.floors, r = radiusAt(p, t) * 0.93
    q.setFromAxisAngle(Y, twistAt(p, t))
    m.compose(new THREE.Vector3(0, t * heightOf(p), 0), q, new THREE.Vector3(r, 0.7, r))
    mats.push(m.clone())
  }
  return { geometry: g, matrices: mats }
}

/** Core: rounded-square shaft that rises a little above the body. */
export function buildCore(p: TowerParams) {
  const H = heightOf(p)
  const g = new THREE.ExtrudeGeometry(planShape({ ...p, lobes: 4, round: 0.55 }, p.rBase * 0.3, 48), { depth: H + 24, bevelEnabled: false, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)
  return g
}

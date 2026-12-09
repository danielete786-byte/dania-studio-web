// Madrid-like city around the tower: closed blocks of 6–9 storeys with tiled hip roofs,
// tree-lined streets and a boulevard, parks, squares, a cluster of glass towers, a pair of
// leaning towers, a TV tower and the Sierra on the horizon. Everything is instanced.
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { STREET, cityMaterial, treeMaterial, treeShadowMaterial, groundMaterial, trafficMaterial, litMaterial, glowMaterial, mountainMaterial } from './shaders'

export function mulberry(a: number) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}
const mod = (a: number, m: number) => ((a % m) + m) % m

/** Width of the street on grid line i (axis 0: line x = i·P running along z; axis 1: line z = i·P). */
export function streetW(i: number, axis: number) {
  if (axis === 0) { if (i === STREET.BOULEVARD) return 64; if (mod(i, 6) === 2) return 34; return 22 }
  return mod(i, 5) === 1 ? 34 : 22
}

// block types (also read by the ground shader)
const BUILT = 0, PARK = 1, SQUARE = 2, SITE = 3, MODERN = 4, LANDMARK = 5

const FACADES = ['#ebdfc6', '#e2cfae', '#d9b27c', '#cf9a72', '#b97a5c', '#efe8dc', '#cbc3b5', '#e6d199', '#dcae96', '#d4c09c']
const FACADE_W = [4, 4, 3, 2, 2, 2, 1, 2, 1, 2]
const OFFICE = ['#c9cdd0', '#b4bcc4', '#dcdad4', '#9aa7b2']

export interface City {
  buildings: THREE.InstancedMesh
  trees: THREE.InstancedMesh
  treeShadows: THREE.InstancedMesh
  ground: THREE.Mesh
  traffic: THREE.Points
  extras: THREE.Object3D[]
  count: { buildings: number; trees: number }
}

/** Unit "house": 4 walls (aKind 0) + hip roof (eaves aKind 1, ridge aKind 2), shaped per instance in the shader. */
function houseGeometry() {
  const pos: number[] = [], nrm: number[] = [], kind: number[] = [], idx: number[] = []
  const quad = (v: number[][], n: number[]) => {
    const b = pos.length / 3
    for (const p of v) { pos.push(...p); nrm.push(...n); kind.push(0) }
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3)
  }
  quad([[-0.5, 0, 0.5], [0.5, 0, 0.5], [0.5, 1, 0.5], [-0.5, 1, 0.5]], [0, 0, 1])
  quad([[0.5, 0, -0.5], [-0.5, 0, -0.5], [-0.5, 1, -0.5], [0.5, 1, -0.5]], [0, 0, -1])
  quad([[0.5, 0, 0.5], [0.5, 0, -0.5], [0.5, 1, -0.5], [0.5, 1, 0.5]], [1, 0, 0])
  quad([[-0.5, 0, -0.5], [-0.5, 0, 0.5], [-0.5, 1, 0.5], [-0.5, 1, -0.5]], [-1, 0, 0])
  const b = pos.length / 3
  // eaves: 0 (-,-) 1 (+,-) 2 (+,+) 3 (-,+); ridge: 4 (-), 5 (+)
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { pos.push(x, 1, z); nrm.push(0, 1, 0); kind.push(1) }
  for (const x of [-1, 1]) { pos.push(x, 1, 0); nrm.push(0, 1, 0); kind.push(2) }
  const E = (i: number) => b + i, Rm = b + 4, Rp = b + 5
  idx.push(E(1), E(0), Rm, E(1), Rm, Rp)      // south slope
  idx.push(E(3), E(2), Rp, E(3), Rp, Rm)      // north slope
  idx.push(E(0), E(3), Rm)                    // west hip
  idx.push(E(2), E(1), Rp)                    // east hip
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1))
  g.setIndex(idx)
  return g
}

export function buildCity(scene: THREE.Scene, opts: { mobile: boolean; env: THREE.Texture }): City {
  const { P, N: NB } = STREET
  const rnd = mulberry(1987)
  const LOT_R = opts.mobile ? 1900 : 2900      // individual buildings
  const CITY_R = opts.mobile ? 4000 : 5200     // simplified blocks
  const TREE_R = opts.mobile ? 1300 : 2000
  const pick = () => { let s = 0; const t = rnd() * FACADE_W.reduce((a, b) => a + b, 0); for (let i = 0; i < FACADE_W.length; i++) { s += FACADE_W[i]; if (t <= s) return FACADES[i] } return FACADES[0] }

  // ---------------------------------------------------------------- block map
  const size = NB * 2
  const type = new Uint8Array(size * size), height = new Float32Array(size * size)
  const at = (bx: number, bz: number) => (bz + NB) * size + (bx + NB)
  const inside = (bx: number, bz: number) => bx >= -NB && bx < NB && bz >= -NB && bz < NB
  for (let bz = -NB; bz < NB; bz++) for (let bx = -NB; bx < NB; bx++) {
    const cx = (bx + 0.5) * P, cz = (bz + 0.5) * P, d = Math.hypot(cx, cz)
    let t = BUILT
    const r = rnd()
    if (d > 300 && r < 0.045) t = PARK
    else if (d > 300 && r < 0.075) t = SQUARE
    else if (d > 700 && d < 3600 && r < 0.12) t = MODERN
    type[at(bx, bz)] = t
  }
  const setRect = (x0: number, x1: number, z0: number, z1: number, t: number) => { for (let bz = z0; bz <= z1; bz++) for (let bx = x0; bx <= x1; bx++) if (inside(bx, bz)) type[at(bx, bz)] = t }
  setRect(-1, 0, -1, 0, SITE)
  setRect(-9, -6, -4, -2, PARK)          // a large park west of the tower
  setRect(3, 4, 2, 3, PARK)              // a garden in front of it
  setRect(8, 10, -12, -10, PARK)
  setRect(-14, -12, 6, 8, PARK)
  setRect(-4, -4, -8, -5, LANDMARK)      // glass towers along the boulevard
  setRect(-4, -3, -15, -15, LANDMARK)    // leaning towers
  setRect(-18, -18, -12, -12, LANDMARK)  // TV tower
  const scatter: [number, number][] = []
  for (let i = 0; i < (opts.mobile ? 5 : 9); i++) {
    const a = rnd() * Math.PI * 2, r = 1300 + rnd() * 2800
    const bx = Math.floor(Math.cos(a) * r / P), bz = Math.floor(Math.sin(a) * r / P)
    if (!inside(bx, bz) || type[at(bx, bz)] !== BUILT) continue
    type[at(bx, bz)] = LANDMARK; scatter.push([bx, bz])
  }

  // ---------------------------------------------------------------- buildings
  const house = houseGeometry()
  const M: THREE.Matrix4[] = [], dim: number[] = [], info: number[] = [], col: number[] = []
  const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3()
  const c = new THREE.Color()
  const add = (x: number, z: number, rot: number, sx: number, h: number, sz: number, roof: number, kind: number, hex: string, tilt?: THREE.Quaternion, y0 = 0) => {
    q.setFromAxisAngle(Y, rot); if (tilt) q.premultiply(tilt)
    M.push(new THREE.Matrix4().compose(v.set(x, y0, z), q, one))
    dim.push(sx, h, sz); info.push(roof, rnd(), kind, 0)
    c.set(hex); col.push(c.r, c.g, c.b)
  }
  const blockH: number[] = new Array(size * size).fill(0)
  const trees: number[][] = []   // x, z, radius, height, tint
  const tree = (x: number, z: number, s = 1) => trees.push([x, z, (3.4 + rnd() * 2.2) * s, (7 + rnd() * 4) * s, rnd()])

  for (let bz = -NB; bz < NB; bz++) for (let bx = -NB; bx < NB; bx++) {
    const t = type[at(bx, bz)]
    const x0 = bx * P + streetW(bx, 0) / 2, x1 = (bx + 1) * P - streetW(bx + 1, 0) / 2
    const z0 = bz * P + streetW(bz, 1) / 2, z1 = (bz + 1) * P - streetW(bz + 1, 1) / 2
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = Math.hypot(cx, cz)
    if (d > CITY_R) continue
    const k = Math.exp(-d / 2600)
    if (t === PARK) {
      if (d < TREE_R + 800) for (let i = 0; i < (x1 - x0) * (z1 - z0) / 130; i++) if (rnd() < 0.7) tree(x0 + 4 + rnd() * (x1 - x0 - 8), z0 + 4 + rnd() * (z1 - z0 - 8), 1.1)
      continue
    }
    if (t === SQUARE) {
      if (d < TREE_R) for (let a = 0; a < 4; a++) for (let i = 0; i < 9; i++) {
        const s = (i + 0.5) / 9, e = 5
        const pts = [[x0 + e + s * (x1 - x0 - 2 * e), z0 + e], [x0 + e + s * (x1 - x0 - 2 * e), z1 - e], [x0 + e, z0 + e + s * (z1 - z0 - 2 * e)], [x1 - e, z0 + e + s * (z1 - z0 - 2 * e)]][a]
        tree(pts[0], pts[1], 0.85)
      }
      continue
    }
    if (t === SITE || t === LANDMARK) continue
    if (t === MODERN) {
      const nB = 1 + Math.floor(rnd() * 2)
      for (let i = 0; i < nB; i++) {
        const w = (x1 - x0) * (nB === 1 ? 0.7 : 0.4), dd = (z1 - z0) * 0.55
        const x = nB === 1 ? cx : x0 + (x1 - x0) * (i === 0 ? 0.27 : 0.73)
        const tall = rnd() < 0.12
        const h = tall ? 70 + rnd() * 70 : 24 + rnd() * 30
        const glass = tall || rnd() < 0.35
        add(x, cz + (rnd() - 0.5) * 12, rnd() < 0.5 ? 0 : Math.PI / 2, glass && tall ? 34 : w, h, glass && tall ? 34 : dd, 0, glass ? 2 : 1, glass ? '#8fa0ae' : OFFICE[Math.floor(rnd() * OFFICE.length)])
      }
      blockH[at(bx, bz)] = 30
      continue
    }
    // ---- closed residential block
    const floorsBase = Math.round(5 + rnd() * 2.6 + 1.2 * k)
    const D = 14 + rnd() * 4
    if (d < LOT_R) {
      const sides: { a: number; b: number; fixed: number; axis: 'x' | 'z'; out: number }[] = [
        { a: x0, b: x1, fixed: z1, axis: 'x', out: 1 }, { a: x0, b: x1, fixed: z0, axis: 'x', out: -1 },
        { a: z0 + D, b: z1 - D, fixed: x1, axis: 'z', out: 1 }, { a: z0 + D, b: z1 - D, fixed: x0, axis: 'z', out: -1 },
      ]
      let hs = 0, hn = 0
      for (const s of sides) {
        let u = s.a
        while (u < s.b - 4) {
          let w = 11 + rnd() * 14
          if (s.b - (u + w) < 9) w = s.b - u
          const floors = Math.max(3, floorsBase + Math.round((rnd() - 0.5) * 2.2))
          const h = 4.4 + floors * 3.15
          const roof = rnd() < 0.78 ? Math.min(w, D) * 0.27 : 0
          const mid = u + w / 2
          const along = s.axis === 'x'
          const x = along ? mid : s.fixed - s.out * D / 2, z = along ? s.fixed - s.out * D / 2 : mid
          const rot = along ? (s.out > 0 ? 0 : Math.PI) : (s.out > 0 ? Math.PI / 2 : -Math.PI / 2)
          add(x, z, rot, w - 0.2, h, D, roof, 0, pick())
          hs += h; hn++
          u += w
        }
      }
      blockH[at(bx, bz)] = hn ? hs / hn : 0
      // a few trees in the courtyard
      if (d < TREE_R && rnd() < 0.45) for (let i = 0; i < 3 + rnd() * 6; i++) tree(x0 + D + 6 + rnd() * (x1 - x0 - 2 * D - 12), z0 + D + 6 + rnd() * (z1 - z0 - 2 * D - 12), 0.8)
    } else {
      // far away: one long building per side
      const h = 4.4 + floorsBase * 3.15, roof = rnd() < 0.7 ? D * 0.27 : 0
      add(cx, z1 - D / 2, 0, x1 - x0, h, D, roof, 0, pick())
      add(cx, z0 + D / 2, Math.PI, x1 - x0, h, D, roof, 0, pick())
      add(x1 - D / 2, cz, Math.PI / 2, z1 - z0 - 2 * D, h * 0.96, D, roof, 0, pick())
      add(x0 + D / 2, cz, -Math.PI / 2, z1 - z0 - 2 * D, h * 1.03, D, roof, 0, pick())
      blockH[at(bx, bz)] = h
    }
  }

  // ---------------------------------------------------------------- landmarks
  // four glass towers in a row along the boulevard
  const row: [number, number, number][] = [[-448, -960, 250], [-448, -832, 236], [-448, -704, 224], [-448, -576, 250]]
  row.forEach(([x, z, h], i) => add(x, z, i % 2 ? 0.12 : -0.08, 44 + i * 2, h, 44 - i, 0, 2, '#7d93a6'))
  blockH[at(-4, -8)] = blockH[at(-4, -7)] = blockH[at(-4, -6)] = blockH[at(-4, -5)] = 60
  // two towers leaning towards each other across the boulevard
  const lean = (dir: number) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -dir * THREE.MathUtils.degToRad(15))
  add(-460, -1856, 0, 36, 120, 36, 0, 2, '#8a9cab', lean(1), -6)
  add(-308, -1856, 0, 36, 120, 36, 0, 2, '#8a9cab', lean(-1), -6)
  // pavilions on the tower plaza
  for (const [x, z, w, dd] of [[-66, -64, 26, 18], [70, -68, 14, 14], [-64, 66, 24, 20]]) add(x, z, 0, w, 7.5, dd, 0, 3, '#e8eaec')
  // a scattering of office towers to vary the skyline
  for (const [bx, bz] of scatter) {
    add((bx + 0.5) * P, (bz + 0.5) * P, rnd() * 0.3, 32 + rnd() * 10, 90 + rnd() * 70, 32 + rnd() * 10, 0, 2, '#91a2b0')
    blockH[at(bx, bz)] = 40
  }

  const inst = new THREE.InstancedMesh(house, cityMaterial(opts.env), M.length)
  M.forEach((m, i) => inst.setMatrixAt(i, m))
  house.setAttribute('aDim', new THREE.InstancedBufferAttribute(new Float32Array(dim), 3))
  house.setAttribute('aInfo', new THREE.InstancedBufferAttribute(new Float32Array(info), 4))
  house.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(col), 3))
  inst.frustumCulled = false
  scene.add(inst)

  // ---------------------------------------------------------------- street trees
  for (let axis = 0; axis < 2; axis++) {
    const n = Math.ceil(TREE_R / P) + 1
    for (let i = -n; i <= n; i++) {
      const w = streetW(i, axis), line = i * P
      const lined = w > 30 || mod(i * 7 + axis * 3, 5) < 3
      if (!lined) continue
      const sw = (axis === 0 && i === STREET.BOULEVARD) ? 7 : 4.5
      const offs = [w / 2 - sw + 1.2, -(w / 2 - sw + 1.2)]
      if (axis === 0 && i === STREET.BOULEVARD) offs.push(6.5, -6.5)
      const L = Math.sqrt(Math.max(0, TREE_R * TREE_R - line * line))
      for (const o of offs) for (let s = -L; s < L; s += 9 + rnd() * 2) {
        const x = axis === 0 ? line + o : s, z = axis === 0 ? s : line + o
        if (Math.max(Math.abs(x), Math.abs(z)) < P + 8) continue                  // tower site
        // skip the intersections
        const cross = axis === 0 ? z : x, j = Math.round(cross / P)
        if (Math.abs(cross - j * P) < streetW(j, 1 - axis) / 2 + 3) continue
        const bx = Math.floor(x / P), bz = Math.floor(z / P)
        if (inside(bx, bz) && type[at(bx, bz)] === LANDMARK) continue
        if (rnd() < 0.08) continue
        tree(x, z, w > 30 ? 1.1 : 0.95)
      }
    }
  }
  // the lawn and planters of the tower plaza
  for (let i = 0; i < 120; i++) {
    const a = rnd() * Math.PI * 2, r = 100 + rnd() * 12
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    if (Math.max(Math.abs(x), Math.abs(z)) > P - 14) continue
    tree(x, z, 1)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) { tree(s * 80, -12 + i * 10.5, 0.8); tree(-26 + i * 9.5, s * 80, 0.8) }
  }

  const tg = mergeVertices(new THREE.IcosahedronGeometry(1, 0).deleteAttribute('normal').deleteAttribute('uv'))
  tg.computeVertexNormals()
  const treeMesh = new THREE.InstancedMesh(tg, treeMaterial(), trees.length)
  const shadowGeo = new THREE.CircleGeometry(1, 12); shadowGeo.rotateX(-Math.PI / 2)
  const shadowMesh = new THREE.InstancedMesh(shadowGeo, treeShadowMaterial(), trees.length)
  const tint = new Float32Array(trees.length), m = new THREE.Matrix4(), sc = new THREE.Vector3()
  trees.forEach(([x, z, r, h, t], i) => {
    m.compose(v.set(x, h * 0.62, z), q.identity(), sc.set(r, h * 0.42, r))
    treeMesh.setMatrixAt(i, m); shadowMesh.setMatrixAt(i, m); tint[i] = t
  })
  tg.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 1))
  treeMesh.frustumCulled = false; shadowMesh.frustumCulled = false
  shadowMesh.renderOrder = 1
  treeMesh.layers.set(1); shadowMesh.layers.set(1)
  scene.add(shadowMesh, treeMesh)

  // ---------------------------------------------------------------- ground (+ block map texture)
  const data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = type[i]; data[i * 4 + 1] = Math.min(255, Math.round(blockH[i] / 2)); data[i * 4 + 2] = Math.floor(rnd() * 255); data[i * 4 + 3] = 255
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true
  const gmat = groundMaterial(tex)
  gmat.uniforms.uCityR.value = CITY_R
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90000, 90000), gmat)
  ground.rotation.x = -Math.PI / 2
  scene.add(ground)

  // ---------------------------------------------------------------- traffic (night)
  const cars: number[] = [], lens: number[] = [], cols: number[] = []
  const TR = opts.mobile ? 2600 : 3600
  for (let axis = 0; axis < 2; axis++) for (let i = -Math.floor(TR / P); i <= Math.floor(TR / P); i++) {
    const line = i * P, L = 2 * Math.sqrt(Math.max(0, TR * TR - line * line))
    if (L < 400 || (i === 0)) continue
    const w = streetW(i, axis), lanes = w > 30 ? [3, 7.5] : [2.6]
    for (const dir of [1, -1]) for (const ln of lanes) for (let k = 0; k < (w > 30 ? 16 : 6); k++) {
      cars.push(rnd() * L, dir * (11 + rnd() * 8), axis === 0 ? 1 : 0, line + dir * ln)
      lens.push(L); cols.push(dir > 0 ? 1 : 0)
    }
  }
  const trg = new THREE.BufferGeometry()
  trg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(lens.length * 3), 3))
  trg.setAttribute('aCar', new THREE.Float32BufferAttribute(cars, 4))
  trg.setAttribute('aLen', new THREE.Float32BufferAttribute(lens, 1))
  trg.setAttribute('aCol', new THREE.Float32BufferAttribute(cols, 1))
  const traffic = new THREE.Points(trg, trafficMaterial()); traffic.frustumCulled = false
  traffic.layers.set(1)
  scene.add(traffic)

  // ---------------------------------------------------------------- TV tower, Sierra
  const extras: THREE.Object3D[] = [tvTower(-18 * P + P / 2, -12 * P + P / 2), mountains()]
  extras.forEach(e => scene.add(e))

  return { buildings: inst, trees: treeMesh, treeShadows: shadowMesh, ground, traffic, extras, count: { buildings: M.length, trees: trees.length } }
}

/** Slender concrete TV tower with a pod and a striped antenna. */
function tvTower(x: number, z: number) {
  const g = new THREE.Group()
  const parts: THREE.BufferGeometry[] = []
  const paint = (geo: THREE.BufferGeometry, hex: string) => {
    const n = geo.getAttribute('position').count, cc = new THREE.Color(hex), arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) arr.set([cc.r, cc.g, cc.b], i * 3)
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    if (geo.index) geo = geo.toNonIndexed()
    geo.deleteAttribute('uv')
    return geo
  }
  const cyl = (rt: number, rb: number, h: number, y: number, hex: string, seg = 20) => {
    const c = new THREE.CylinderGeometry(rt, rb, h, seg, 1, false); c.translate(0, y + h / 2, 0); parts.push(paint(c, hex))
  }
  cyl(4.6, 7.5, 172, 0, '#b9b4aa')
  cyl(14, 9, 7, 166, '#9c978e')
  cyl(15.5, 15.5, 12, 173, '#2c3540')
  cyl(13, 15.5, 4, 185, '#b9b4aa')
  cyl(11, 11, 6, 189, '#2c3540')
  cyl(3.4, 4.2, 38, 195, '#b9b4aa')
  for (let i = 0; i < 8; i++) cyl(1.3 - i * 0.1, 1.4 - i * 0.1, 6, 233 + i * 6, i % 2 ? '#d8d8d8' : '#c0392b', 10)
  const geo = mergeGeometries(parts)!
  parts.forEach(p => p.dispose())
  const mesh = new THREE.Mesh(geo, litMaterial())
  g.add(mesh)
  // pod windows and aviation lights at night
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(15.7, 15.7, 2.2, 40, 1, true), glowMaterial('#ffd7a0', 1.4)); ring.position.y = 179
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), glowMaterial('#ff2a1a', 9)); beacon.position.y = 282
  g.add(ring, beacon)
  g.userData.night = [ring, beacon]
  g.position.set(x, 0, z)
  return g
}

/** A long ridge of mountains with snowy peaks, far on the horizon. */
function mountains() {
  const segs = 1440, R = 26000, pos: number[] = [], idx: number[] = []
  const rnd = mulberry(5)
  const oct = Array.from({ length: 9 }, (_, k) => [rnd() * 6.28, (3 + rnd() * 2) * Math.pow(2.05, k)])
  const ridge = (a: number) => {
    let h = 0, amp = 1
    for (const [ph, f] of oct) {
      const n = Math.sin(a * f + ph) * 0.6 + Math.sin(a * f * 1.73 + ph * 2.1) * 0.4
      h += (1 - Math.abs(n)) * amp; amp *= 0.5          // ridged noise: sharp crests, rounded valleys
    }
    return h / 1.99
  }
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2
    // the Sierra rises behind the tower (seen from the opening view) and fades elsewhere
    const face = Math.pow(Math.max(0, Math.cos(a - THREE.MathUtils.degToRad(212))), 0.8)
    const r = ridge(a)
    const H = 140 + Math.pow(r, 2.2) * (380 + 1500 * face)
    const x = Math.sin(a) * R, z = Math.cos(a) * R
    pos.push(x * 1.02, -60, z * 1.02, x, H, z)
  }
  for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }   // facing the city
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
  const m = new THREE.Mesh(g, mountainMaterial())
  m.frustumCulled = false; m.renderOrder = -5
  return m
}

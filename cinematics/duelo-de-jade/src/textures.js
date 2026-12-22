// Texturas 100 % procedurales: escamas, placas ventrales, cuernos, iris y nubes.
import * as THREE from 'three'
import { clamp, smoothstep, hash1, tileFbm2, rng, lerp } from './util.js'

function dataTex(data, w, h, { srgb = false, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = aniso
  t.needsUpdate = true
  return t
}
const hex = c => new THREE.Color(c)

// normal map a partir de un campo de alturas periódico
function normalFromHeight(H, w, h, strength, wrap = true) {
  const out = new Uint8Array(w * h * 4)
  const at = (x, y) => {
    if (wrap) { x = (x + w) % w; y = (y + h) % h } else { x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1) }
    return H[y * w + x]
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * 0.5 * strength
    const dy = (at(x, y + 1) - at(x, y - 1)) * 0.5 * strength
    const il = 1 / Math.hypot(dx, dy, 1)
    const i = (y * w + x) * 4
    out[i] = (-dx * il * 0.5 + 0.5) * 255
    out[i + 1] = (-dy * il * 0.5 + 0.5) * 255
    out[i + 2] = (il * 0.5 + 0.5) * 255
    out[i + 3] = 255
  }
  return out
}

// ——— Escamas del cuerpo (u = alrededor del cuerpo, 0 = lomo, 0.5 = vientre; v = a lo largo) ———
export const SCALE_TEX = { W: 2048, H: 1024, COLS: 24, ROWS: 22, PLATES: 14, BELLY: 0.135 }
const scaleCache = {}
function scaleFields(variant = 'body') {
  if (scaleCache[variant]) return scaleCache[variant]
  const { W, H, PLATES } = SCALE_TEX
  // la cabeza usa escamas más finas y sin placas ventrales
  const COLS = variant === 'head' ? 40 : SCALE_TEX.COLS, ROWS = variant === 'head' ? 36 : SCALE_TEX.ROWS
  const BELLY = variant === 'head' ? -1 : SCALE_TEX.BELLY
  const cw = W / COLS, rh = H / ROWS, rho = 0.64 * cw
  const height = new Float32Array(W * H)
  const id = new Float32Array(W * H)       // aleatorio por escama
  const ao = new Float32Array(W * H)
  const rim = new Float32Array(W * H)
  const region = new Float32Array(W * H)   // 0 escamas, 1 placas ventrales
  const ph = H / PLATES
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const u = x / W
      const du = Math.abs(u - 0.5)
      // ——— placas ventrales ———
      const plateRow = Math.floor(y / ph)
      const py = y - plateRow * ph            // 0..ph dentro de la placa
      const edgeW = BELLY * (0.92 + 0.08 * Math.sin((py / ph) * Math.PI))
      if (du < edgeW) {
        const lat = du / edgeW               // 0 centro → 1 borde lateral
        const f = py / ph                    // 0 parte cubierta → 1 borde libre
        let hh = 0.25 + 0.7 * f              // la placa se eleva hacia su borde libre
        hh *= smoothstep(1.0, 0.9, f + 0.12 * lat * lat)
        hh += 0.25 * (1 - lat * lat)          // abombada
        hh -= 0.25 * smoothstep(0.82, 1.0, lat)
        hh += 0.03 * Math.sin(py * 0.9) * (1 - f)  // estrías finas
        height[i] = hh
        id[i] = hash1(plateRow * 977 + 11)
        ao[i] = lerp(0.55, 1, smoothstep(0.0, 0.35, f)) * lerp(1, 0.75, smoothstep(0.7, 1, lat))
        rim[i] = smoothstep(0.78, 0.92, f) * smoothstep(1.0, 0.95, f)
        region[i] = 1
        continue
      }
      // ——— escamas imbricadas (la fila más cercana a la cabeza queda encima) ———
      const r0 = Math.floor(y / rh)
      let best = null
      for (let rr = r0 - 1; rr <= r0 + 2 && best === null; rr++) {
        const off = (((rr % 2) + 2) % 2) * 0.5
        const cy = rr * rh
        const c0 = Math.floor(x / cw - off)
        let bd = 1e9, bx = 0, bc = 0
        let by = cy, brho = rho
        const rw = ((rr % ROWS) + ROWS) % ROWS
        for (let cc = c0 - 1; cc <= c0 + 1; cc++) {
          // centro y tamaño ligeramente irregulares (la rejilla perfecta delata lo sintético)
          const cwr = ((cc % COLS) + COLS) % COLS
          const hj = hash1(cwr * 313 + rw * 1777 + 91), hk = hash1(cwr * 719 + rw * 431 + 17), hr = hash1(cwr * 97 + rw * 2909 + 5)
          const cx = (cc + off) * cw + (hj - 0.5) * 0.16 * cw
          const cyj = cy + (hk - 0.5) * 0.14 * rh
          const rhoI = rho * (0.9 + 0.2 * hr)
          const dx = x - cx, dy = y - cyj
          const d = Math.hypot(dx, dy) / rhoI
          if (d < 1 && d < bd) { bd = d; bx = cx; bc = cc; by = cyj; brho = rhoI }
        }
        if (bd < 1e9) best = { rr, cx: bx, cy: by, cc: bc, d: bd * brho, rho: brho }
      }
      if (!best) { height[i] = 0; ao[i] = 0.4; id[i] = 0; continue }
      const dx = (x - best.cx) / best.rho, dy = (y - best.cy) / best.rho, d = best.d / best.rho
      let hh = 0.3 + 0.45 * (dy * 0.5 + 0.5)       // se levanta hacia el borde libre (cola)
      hh += 0.22 * (1 - dx * dx)                    // abombada
      hh += 0.06 * Math.exp(-(dx * dx) / 0.012) * smoothstep(-0.5, 0.2, dy) // quilla central
      hh *= smoothstep(1.0, 0.84, d)
      height[i] = hh
      const colWrap = ((best.cc % COLS) + COLS) % COLS, rowWrap = ((best.rr % ROWS) + ROWS) % ROWS
      id[i] = hash1(colWrap * 131 + rowWrap * 7919 + 3)
      ao[i] = lerp(0.5, 1, smoothstep(-0.75, 0.15, dy))
      rim[i] = smoothstep(0.74, 0.88, d) * smoothstep(1.0, 0.92, d) * smoothstep(-0.2, 0.4, dy)
      region[i] = 0
    }
  }
  // micro-relieve
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    height[i] += 0.035 * (tileFbm2(x / 16, y / 16, W / 16, 5, 3) - 0.5)
  }
  scaleCache[variant] = { height, id, ao, rim, region }
  return scaleCache[variant]
}

// paleta: { back, side, edge, belly, bellyEdge, rimTint, rough }
export function makeScaleTextures(pal, seed = 1, variant = 'body') {
  const { W, H } = SCALE_TEX
  const { height, id, ao, rim, region } = scaleFields(variant)
  const col = new Uint8Array(W * H * 4), rough = new Uint8Array(W * H * 4)
  const back = hex(pal.back), side = hex(pal.side), edge = hex(pal.edge), belly = hex(pal.belly), bellyEdge = hex(pal.bellyEdge)
  const c = new THREE.Color(), tmp = new THREE.Color()
  // trabajar en sRGB (los datos van a una textura sRGB)
  ;[back, side, edge, belly, bellyEdge].forEach(k => k.convertLinearToSRGB())
  const r = rng(seed)
  const hueJit = pal.hueJitter ?? 0.03
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x
    const u = x / W
    const lat = Math.abs(u - 0.5) * 2 // 0 vientre → 1 lomo
    if (region[i] > 0.5) {
      c.copy(belly).lerp(bellyEdge, 0.5 * (1 - rim[i]) * (1 - ao[i]) + 0.25 * (id[i] - 0.5))
      c.multiplyScalar(lerp(0.55, 1.08, ao[i]) * (0.92 + 0.16 * id[i]))
      c.lerp(tmp.copy(bellyEdge).multiplyScalar(1.4), rim[i] * 0.35)
    } else {
      // degradado lomo → flanco
      const g = smoothstep(0.25, 0.95, lat)
      c.copy(side).lerp(back, g)
      // variación por escama
      const v = id[i]
      c.offsetHSL((v - 0.5) * hueJit, (v - 0.5) * 0.08, (v - 0.5) * 0.06)
      c.multiplyScalar(lerp(0.45, 1.0, ao[i]))
      c.lerp(edge, rim[i] * (pal.rimAmount ?? 0.55))
    }
    // moteado fino
    const sp = (tileFbm2(x / 5, y / 5, W / 5, seed + 9, 2) - 0.5) * 0.12
    c.r = clamp(c.r * (1 + sp)); c.g = clamp(c.g * (1 + sp)); c.b = clamp(c.b * (1 + sp))
    const o = i * 4
    col[o] = c.r * 255; col[o + 1] = c.g * 255; col[o + 2] = c.b * 255; col[o + 3] = 255
    const base = region[i] > 0.5 ? pal.roughBelly ?? 0.45 : pal.rough ?? 0.34
    const rr = clamp(base + (1 - ao[i]) * 0.35 + (r() - 0.5) * 0.05 - rim[i] * 0.08)
    rough[o] = 255; rough[o + 1] = rr * 255; rough[o + 2] = 0; rough[o + 3] = 255
  }
  const nrm = normalFromHeight(height, W, H, 9)
  return {
    map: dataTex(col, W, H, { srgb: true }),
    normalMap: dataTex(nrm, W, H),
    roughnessMap: dataTex(rough, W, H),
  }
}

// ——— Cuernos: anillos rugosos ———
export function makeHornTextures() {
  const W = 256, H = 512
  const hgt = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const n = tileFbm2(x / 32, y / 32, 8, 77, 4)
    const ring = Math.pow(0.5 + 0.5 * Math.sin((y / H) * Math.PI * 2 * 18 + n * 3), 3)
    hgt[y * W + x] = ring * 0.6 + n * 0.5 + 0.15 * tileFbm2(x / 6, y / 40, 42, 5, 2)
  }
  const nrm = normalFromHeight(hgt, W, H, 4)
  const col = new Uint8Array(W * H * 4)
  for (let i = 0; i < W * H; i++) { const v = 0.75 + 0.25 * hgt[i]; col[i * 4] = col[i * 4 + 1] = col[i * 4 + 2] = clamp(v) * 255; col[i * 4 + 3] = 255 }
  return { normalMap: dataTex(nrm, W, H), map: dataTex(col, W, H, { srgb: true }) }
}

// ——— Iris en coordenadas polares (u = ángulo, v = distancia al polo), pupila en rendija ———
export function makeIrisTexture({ iris = '#ffb020', irisDark = '#7a2c00', ring = '#1a0800', glow = 1 } = {}) {
  const W = 512, H = 256
  const col = new Uint8Array(W * H * 4)
  const a = hex(iris), b = hex(irisDark), k = hex(ring)
  ;[a, b, k].forEach(x => x.convertLinearToSRGB())
  const c = new THREE.Color()
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const phi = (x / W) * Math.PI * 2
    const r = 1 - y / (H - 1) // ángulo desde el polo / π (0 = centro de la pupila)
    const R = r / 0.3          // el iris llega a ~54° desde el centro
    // pupila en rendija vertical
    const ax = 0.085, ay = 0.78
    const rp = 1 / Math.sqrt((Math.cos(phi) ** 2) / (ax * ax) + (Math.sin(phi) ** 2) / (ay * ay))
    const fib = tileFbm2(x / 6, y / 40, W / 6, 3, 3)
    c.copy(a).lerp(b, clamp(R * 0.9 + (fib - 0.5) * 0.6))
    c.multiplyScalar(0.8 + 0.5 * fib)
    const pupil = smoothstep(rp * 0.9, rp * 1.1, R)
    c.multiplyScalar(pupil)
    c.lerp(k, smoothstep(0.82, 1.02, R))
    const o = (y * W + x) * 4
    col[o] = clamp(c.r) * 255; col[o + 1] = clamp(c.g) * 255; col[o + 2] = clamp(c.b) * 255; col[o + 3] = 255
  }
  const t = dataTex(col, W, H, { srgb: true, repeat: false })
  t.wrapS = THREE.RepeatWrapping
  return t
}

// ——— Ruido de nubes periódico: RGB = normal, A = altura ———
export function makeCloudNoise(size = 512) {
  const hgt = new Float32Array(size * size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // fbm con un poco de deformación del dominio para formas algodonosas
    const wx = tileFbm2(x / 64 + 3.1, y / 64, size / 64, 21, 3) * 2
    const wy = tileFbm2(x / 64, y / 64 + 7.7, size / 64, 22, 3) * 2
    let v = tileFbm2(x / 64 + wx, y / 64 + wy, size / 64, 5, 6, 0.55)
    v = Math.pow(clamp((v - 0.28) / 0.6), 0.85)
    hgt[y * size + x] = v
  }
  const nrm = normalFromHeight(hgt, size, size, 18)
  for (let i = 0; i < size * size; i++) nrm[i * 4 + 3] = hgt[i] * 255
  return dataTex(nrm, size, size, { aniso: 4 })
}

// ——— Atlas 2×2 de bocanadas de nube: RG = pseudo-normal, B = espesor, A = densidad ———
export function makePuffAtlas() {
  const S = 256, W = S * 2
  const data = new Uint8Array(W * W * 4)
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * S, oy = Math.floor(k / 2) * S
    const R = rng(100 + k)
    const blobs = [...Array(7)].map(() => ({ x: (R() - 0.5) * 0.9, y: (R() - 0.5) * 0.5 - 0.05, r: 0.25 + R() * 0.3 }))
    const field = new Float32Array(S * S)
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const px = (x / S) * 2 - 1, py = (y / S) * 2 - 1
      let f = 0
      for (const b of blobs) { const d = Math.hypot(px - b.x, (py - b.y) * 1.15) / b.r; f = Math.max(f, 1 - d * d) }
      const n = tileFbm2(x / 24 + k * 10, y / 24, 1000, 40 + k, 5) - 0.5
      const radial = smoothstep(1.0, 0.55, Math.hypot(px, py * 1.1))
      field[y * S + x] = (f + n * 0.9) * radial - (1 - radial) * 0.3
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const at = (a, b) => field[clamp(b, 0, S - 1) * S + clamp(a, 0, S - 1)]
      const f = at(x, y)
      const gx = (at(x + 3, y) - at(x - 3, y)), gy = (at(x, y + 3) - at(x, y - 3))
      const il = 1 / Math.hypot(gx * 6, gy * 6, 1)
      const edge = Math.min(x, y, S - 1 - x, S - 1 - y) / 24
      const dens = smoothstep(0.02, 0.45, f) * clamp(edge)
      const o = ((oy + y) * W + ox + x) * 4
      data[o] = (-gx * 6 * il * 0.5 + 0.5) * 255
      data[o + 1] = (-gy * 6 * il * 0.5 + 0.5) * 255 // v crece hacia arriba en el quad
      data[o + 2] = clamp(f) * 255
      data[o + 3] = dens * 255
    }
  }
  const t = dataTex(data, W, W, { repeat: false, aniso: 1 })
  return t
}

// ——— Moteado de baja frecuencia (R: manchas grandes, G: medias, B: fino), periódico ———
export function makeMottleTexture(size = 256) {
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = (y * size + x) * 4
    data[o] = clamp(tileFbm2(x / (size / 4), y / (size / 4), 4, 201, 4) * 1.15 - 0.07) * 255
    data[o + 1] = clamp(tileFbm2(x / (size / 12), y / (size / 12), 12, 202, 3) * 1.15 - 0.07) * 255
    data[o + 2] = clamp(tileFbm2(x / 6, y / 6, size / 6, 203, 2)) * 255
    data[o + 3] = 255
  }
  return dataTex(data, size, size, { aniso: 4 })
}

// Utilidades matemáticas deterministas (sin Math.random: todo depende de semillas y del tiempo).
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const lerp = (a, b, t) => a + (b - a) * t
export const invLerp = (a, b, x) => clamp((x - a) / (b - a))
export const remap = (x, a, b, c, d) => lerp(c, d, invLerp(a, b, x))
export const smoothstep = (a, b, x) => { const t = invLerp(a, b, x); return t * t * (3 - 2 * t) }
export const smoother = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10) }
export const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 }
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3)
export const easeIn = t => Math.pow(clamp(t), 3)
export const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)))
export const easeInExpo = t => (t <= 0 ? 0 : Math.pow(2, 10 * clamp(t) - 10))
export const pulse = (t, t0, attack, decay) => (t < t0 ? 0 : t < t0 + attack ? (t - t0) / attack : Math.exp(-(t - t0 - attack) / decay))
export const TAU = Math.PI * 2
export const deg = d => (d * Math.PI) / 180

// PRNG mulberry32
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// hash determinista de enteros → [0,1)
export function hash1(n) {
  let x = Math.imul((n | 0) ^ 0x27d4eb2d, 0x9e3779b1)
  x ^= x >>> 15; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

// Ruido de valor 1D suave (para temblores de cámara, aleteos…)
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i
  const u = f * f * (3 - 2 * f)
  return lerp(hash1(i + seed * 7919), hash1(i + 1 + seed * 7919), u) * 2 - 1
}
export function fbm1(x, seed = 0, oct = 3) {
  let s = 0, a = 0.5, f = 1
  for (let o = 0; o < oct; o++) { s += a * noise1(x * f, seed + o * 13); f *= 2.03; a *= 0.5 }
  return s
}

// Ruido de valor 3D (geometría procedural)
function h3(x, y, z, s) { return hash1(x * 73856093 ^ y * 19349663 ^ z * 83492791 ^ s * 2654435761) }
export function noise3(x, y, z, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf)
  const c000 = h3(xi, yi, zi, seed), c100 = h3(xi + 1, yi, zi, seed), c010 = h3(xi, yi + 1, zi, seed), c110 = h3(xi + 1, yi + 1, zi, seed)
  const c001 = h3(xi, yi, zi + 1, seed), c101 = h3(xi + 1, yi, zi + 1, seed), c011 = h3(xi, yi + 1, zi + 1, seed), c111 = h3(xi + 1, yi + 1, zi + 1, seed)
  return lerp(lerp(lerp(c000, c100, u), lerp(c010, c110, u), v), lerp(lerp(c001, c101, u), lerp(c011, c111, u), v), w) * 2 - 1
}
export function fbm3(x, y, z, seed = 0, oct = 4) {
  let s = 0, a = 0.5, f = 1
  for (let o = 0; o < oct; o++) { s += a * noise3(x * f, y * f, z * f, seed + o * 31); f *= 2.02; a *= 0.5 }
  return s
}

// Ruido 2D periódico (texturas que se repiten sin costura)
export function tileNoise2(x, y, period, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const m = (a) => ((a % period) + period) % period
  const g = (a, b) => hash1(m(a) * 1619 + m(b) * 31337 + seed * 1013)
  return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v)
}
export function tileFbm2(x, y, period, seed = 0, oct = 5, gain = 0.5) {
  let s = 0, a = 0.5, f = 1, norm = 0
  for (let o = 0; o < oct; o++) { s += a * tileNoise2(x * f, y * f, period * f, seed + o * 17); norm += a; f *= 2; a *= gain }
  return s / norm
}

// Secuencia de Halton para el jitter subpíxel del antialiasing temporal
export function halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }

// Interpolación por claves: keys(t, [[t0,v0],[t1,v1,ease],...]) con valores numéricos o arrays
export function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1]
  for (let i = 1; i < ks.length; i++) {
    if (t <= ks[i][0]) {
      const [t0, v0] = ks[i - 1], [t1, v1, ease = easeInOut] = ks[i]
      const u = ease((t - t0) / (t1 - t0))
      if (Array.isArray(v0)) return v0.map((x, j) => lerp(x, v1[j], u))
      return lerp(v0, v1, u)
    }
  }
  return ks[ks.length - 1][1]
}
export const linear = t => clamp(t)

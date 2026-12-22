// Guion de planos de «Duelo de Jade»: 64 s a 120 BPM (1 pulso = 0,5 s, 1 compás = 2 s).
// Cada escena define el estado de los dragones en tiempo absoluto T; cada plano los mira desde
// su propia cámara. Los cortes caen siempre en un pulso para que la música los pueda acentuar.
import * as THREE from 'three'
import { Track, progress, V, vec, dragonSpace, keys, lerp, clamp, smoothstep } from './choreo.js'
import { easeInOut, easeOut, easeIn, fbm1, pulse } from './util.js'

const PEARL = V(0, 55, 0)

// ——— utilidades de coreografía ———
// anillo (vuelta horizontal) con oscilación vertical opcional
function ring({ c, R, a0 = 0, dir = 1, turns = 2, bob = 0, rise = 0, steps = 28 }) {
  const pts = [], n = Math.ceil(turns * steps)
  for (let i = 0; i <= n; i++) {
    const f = i / n, a = a0 + dir * f * turns * Math.PI * 2
    pts.push(V(c[0] + Math.cos(a) * R, c[1] + bob * Math.sin(a * 2) + rise * f, c[2] + Math.sin(a) * R))
  }
  return pts
}
// hélice vertical alrededor de un eje (centro en la base)
function helix({ c, R, pitch, turns, a0 = 0, dir = 1, steps = 26, Rend = null }) {
  const pts = [], n = Math.ceil(turns * steps)
  for (let i = 0; i <= n; i++) {
    const f = i / n, a = a0 + dir * f * turns * Math.PI * 2, r = Rend == null ? R : lerp(R, Rend, f)
    pts.push(V(c[0] + Math.cos(a) * r, c[1] + pitch * turns * f, c[2] + Math.sin(a) * r))
  }
  return pts
}
// pista desplazada respecto a otra (desplazamientos en función de la longitud de arco de la base)
function offsetTrack(base, lat, up, opts = {}) {
  const P = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), X = new THREE.Vector3()
  const pts = []
  for (let s = 0; s <= base.length + 0.01; s += 3) {
    base.sample(s, P, T, N); X.crossVectors(N, T)
    const l = typeof lat === 'function' ? lat(s) : lat, u = typeof up === 'function' ? up(s) : up
    pts.push(P.clone().addScaledVector(X, l).addScaledVector(N, u))
  }
  return new Track(pts, opts)
}
// consultas de pose en tiempo absoluto con la función de estado de escena fn(T)
function Q(dragon, fn) {
  const run = f => { const prev = dragon.stateFn; dragon.stateFn = fn; try { return f() } finally { dragon.stateFn = prev } }
  return {
    head: (T, local = [0, 0, 2.2]) => run(() => dragon.headPos(T, local)),
    at: (T, local, s = null) => run(() => dragonSpace(dragon, T, local, s)),
    frame: T => run(() => dragon.headFrame(T)),
    body: (T, s) => run(() => dragon.bodyPos(T, s)),
  }
}
// trayectoria de cámara suave por puntos (parámetro u en [0,1] por longitud de arco)
function path(pts) {
  const cv = new THREE.CatmullRomCurve3(pts.map(vec), false, 'centripetal')
  return u => cv.getPointAt(clamp(u))
}
const at = (start, fn) => lt => fn(start + lt) // estado de escena → función del plano
// progreso anclado: p(T0) = p0 y después integra la velocidad (claves en tiempo absoluto)
const prog = (T0, p0, ks) => { const f = progress(0, ks); const z = f(T0); return T => p0 + f(T) - z }
const mix = (a, b, u) => a.clone().lerp(b, u)
const add = (a, x, y, z) => a.clone().add(V(x, y, z))
const bob = T => PEARL.clone().add(V(0, 0.6 * Math.sin(T * 1.3), 0))
const pearlAt = T => ({ pearl: { pos: bob(T) } })
const toArr = v => [v.x, v.y, v.z]

export function buildShots(ctx) {
  const { jade, moss, env } = ctx

  // ——— línea de tiempo (s): todos los cortes en pulsos de 0,5 s ———
  const plan = [
    ['S01 apertura', 4], ['S02 escamas', 3], ['S03 contrapicado', 3], ['S04 ojo', 2], ['S05 irrupcion', 3],
    ['S06 orbita', 4], ['S07 rugido musgo', 2], ['S08 rugido jade', 2], ['S09 embestida', 1], ['S10 choque', 2.5],
    ['S11 persecucion', 2.5], ['S12 de frente', 2], ['S13 espiral', 3], ['S14 dentro', 2], ['S15 cenital', 3],
    ['S16 mordisco', 3], ['S17 tormenta', 4], ['S18 picado', 4], ['S19 impacto', 1.5], ['S20 victoria', 3.5],
    ['S21 ascenso', 4], ['S22 titulo', 5],
  ]
  const ST = {}
  { let t = 0; for (const [n, d] of plan) { ST[n.split(' ')[0]] = t; t += d } }
  const shots = []
  const shot = (key, def) => { const p = plan.find(x => x[0].startsWith(key + ' ')); shots.push(Object.assign({ name: p[0], dur: p[1], samples: 8 }, def)); return shots[shots.length - 1] }

  // ═══ Escena 1 (0–15 s): el dragón de jade custodia la perla, girando a su alrededor ═══
  const ringJ = new Track(ring({ c: [0, 55, 0], R: 24, a0: 0.0, dir: 1, turns: 5, bob: 2.2 }), { bank: 5 })
  const pJ1 = progress(150, [[0, 9], [15, 9], [19, 11], [23, 11]])
  const J1 = T => ({ track: ringJ, p: pJ1(T), legF: -0.2, legH: -0.55, paddle: 0.7, eye: 1 })
  const qJ1 = Q(jade, J1)

  // S01 — gran plano general a contraluz; un relámpago revela el paisaje
  {
    const S = ST.S01
    const camA = V(-42, 112, 218), camB = V(-30, 94, 168)
    shot('S01', {
      jade: at(S, J1), samples: 8,
      camera: lt => ({ pos: mix(camA, camB, easeInOut(lt / 4)), target: mix(V(6, 50, -14), V(2, 54, -4), lt / 4), focal: 38, shake: 0.08 }),
      env: lt => ({ cover: 0.82 }),
      fx: lt => pearlAt(S + lt),
      events: [
        { t: 0.55, type: 'lightning', a: [205, 520, -330], b: [170, -95, -290], seed: 11, width: 1.6, branches: 6, power: 1.2 },
        { t: 2.7, type: 'lightning', a: [-260, 480, -560], b: [-230, -95, -480], seed: 12, width: 1.2, branches: 4, power: 0.6 },
      ],
      post: lt => ({ fade: keys(lt, [[0, 0], [0.5, 0], [0.62, 0.55, easeOut], [1.0, 0.3], [1.8, 0.6], [3.2, 1]]), bloom: 0.55 }),
    })
  }
  // S02 — macro: las escamas y espinas se deslizan junto a la cámara
  {
    const S = ST.S02
    // cámara fija junto al anillo, por fuera; el cuerpo pasa de derecha a izquierda
    const a = 1.95, R = 27.2
    const pos0 = V(Math.cos(a) * R, 57.2, Math.sin(a) * R)
    shot('S02', {
      jade: at(S, J1), samples: 8,
      camera: lt => {
        const T = S + lt
        const p = pos0.clone().add(V(0, -0.25 * lt, 0))
        const tg = qJ1.body(T, 17 + lt * 1.5)
        return { pos: p, target: tg, focal: 45, aperture: 0.045, focus: p.distanceTo(tg), shake: 0.05 }
      },
      fx: lt => pearlAt(S + lt),
    })
  }
  // S03 — contrapicado: el vientre del dragón cruza sobre la cámara contra el cielo de tormenta
  {
    const S = ST.S03
    const a = 2.85, R = 24
    const pos = V(Math.cos(a) * (R + 2), 39, Math.sin(a) * (R + 2))
    shot('S03', {
      jade: at(S, J1), samples: 8,
      camera: lt => {
        const T = S + lt
        const h = qJ1.head(T)
        const above = V(Math.cos(a + 0.12) * R, 56, Math.sin(a + 0.12) * R)
        return { pos: pos.clone().add(V(0, lt * 0.6, 0)), target: mix(above, h, 0.35), focal: 17, shake: 0.1 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 1.6, type: 'lightning', a: [-200, 520, 300], b: [-160, -95, 240], seed: 13, width: 1.1, branches: 4, power: 0.5 }],
    })
  }
  // S04 — primerísimo plano del ojo que se abre
  {
    const S = ST.S04
    shot('S04', {
      jade: at(S, T => Object.assign(J1(T), { eye: keys(T - S, [[0, 0.04], [0.35, 0.04], [0.65, 0.55, easeOut], [0.8, 0.45], [1.2, 1, easeOut]]) })), samples: 8,
      camera: lt => {
        const T = S + lt
        const eye = qJ1.at(T, [0.72, 0.54, 1.82])
        const p = qJ1.at(T, [lerp(2.9, 2.5, lt / 2), 1.0, lerp(4.0, 3.6, lt / 2)])
        return { pos: p, target: eye, focal: 55, aperture: 0.012, focus: p.distanceTo(eye), shake: 0.04 }
      },
      fx: lt => pearlAt(S + lt),
    })
  }

  // ═══ Escena 2 (12–23 s): el dragón musgo irrumpe del mar de nubes y se enfrentan ═══
  // pista del musgo: sube desde debajo de las nubes y entra en un anillo exterior en sentido contrario
  const A0 = -0.9, RM = 36
  const ringM = ring({ c: [0, 61, 0], R: RM, a0: A0, dir: -1, turns: 2.2, bob: 3 })
  const rs = ringM[0], tg0 = V(Math.sin(A0), 0, -Math.cos(A0)) // tangente del anillo (dir -1)
  const rise = [add(rs, 0, -260, 0).addScaledVector(tg0, -60), add(rs, 0, -190, 0).addScaledVector(tg0, -54), add(rs, 0, -120, 0).addScaledVector(tg0, -44),
    add(rs, 0, -55, 0).addScaledVector(tg0, -30), add(rs, 0, -14, 0).addScaledVector(tg0, -14)]
  const trM2 = new Track([...rise, ...ringM], { bank: 4 })
  // longitud hasta el inicio del anillo
  let sRing = 0
  { const P = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0); for (let s = 0; s < trM2.length; s += 0.5) { trM2.sample(s, P, T, N); if (P.distanceTo(rs) < 0.6) { sRing = s; break } } }
  const pM2 = prog(12, sRing - 172, [[12, 52], [13.2, 46], [14.6, 20], [15, 12], [19, 12], [23, 12]])
  const M2 = T => ({ track: trM2, p: pM2(T), legF: -0.4, legH: -0.7, paddle: 0.8, jaw: 0.15,
    roll: 0.6 * Math.sin(Math.min(T, 15) * 1.6) * smoothstep(15.5, 12, T) })
  const qM2 = Q(moss, M2)
  const tEmerge = (() => { for (let T = 11; T < 16; T += 0.01) { if (qM2.head(T, [0, 0, 0]).y > -82) return T } return 12.5 })()
  const E = qM2.head(tEmerge, [0, 0, 0])

  // S05 — el dragón oscuro revienta el mar de nubes
  {
    const S = ST.S05
    // la cámara espera junto al punto de salida: el dragón sube a ~26 m y la cabeza pasa por delante
    const perp = V(-tg0.z, 0, tg0.x)
    const cam = E.clone().addScaledVector(perp, 26).addScaledVector(tg0, -8).add(V(0, 14, 0))
    shot('S05', {
      jade: at(S, J1), moss: at(S, T => Object.assign(M2(T), { jaw: keys(T - tEmerge, [[0.1, 0.2], [0.5, 0.95], [1.6, 0.9], [2.2, 0.25]]), shake: keys(T - tEmerge, [[0.3, 0], [0.5, 1], [1.7, 1], [2.2, 0]]) })),
      samples: 8,
      camera: lt => {
        const T = S + lt
        const h = qM2.head(T)
        const tgt = mix(E.clone().add(V(0, 6, 0)), h, smoothstep(tEmerge - S - 0.2, tEmerge - S + 0.7, lt))
        return { pos: cam.clone().add(V(0, lt * 6, 0)).addScaledVector(perp, lt * 3), target: tgt, focal: lerp(28, 22, lt / 3), shake: 0.25 }
      },
      fx: lt => pearlAt(S + lt),
      // estallido de nubes en el punto de salida
      puffs: (lt, T) => {
        const age = T - tEmerge
        if (age < -0.3) return []
        const out = []
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2 + i * 0.37
          const r = 6 + 15 * easeOut(clamp(age / 2.2)) * (0.7 + 0.3 * Math.sin(i * 7.1))
          out.push({ x: E.x + Math.cos(a) * r, y: -84 + 10 * Math.sin(i * 3.3) + 26 * easeOut(clamp(age / 1.6)) * (0.4 + 0.6 * ((i * 13) % 7) / 7), z: E.z + Math.sin(a) * r,
            s: 22 + 16 * ((i * 5) % 4) / 4 + age * 8, asp: 1.4, r: i * 1.7, spin: 0.12, v: i % 4, a: 0.32 * clamp(1.2 - age / 2.6), still: true })
        }
        return out
      },
      events: [
        { t: tEmerge - S, type: 'burst' },
        { t: tEmerge - S + 0.45, type: 'roar', who: 'moss' },
        { t: tEmerge - S + 0.4, type: 'lightning', a: [E.x + 160, 520, E.z - 240], b: [E.x + 120, -95, E.z - 190], seed: 21, width: 1.4, branches: 6, power: 1.1 },
      ],
    })
  }
  // S06 — órbita: los dos dragones se miden girando en sentidos opuestos alrededor de la perla
  {
    const S = ST.S06
    shot('S06', {
      jade: at(S, J1), moss: at(S, M2), samples: 8,
      camera: lt => {
        const a = lerp(2.0, 2.75, easeInOut(lt / 4))
        const pos = V(Math.cos(a) * 58, lerp(66, 61, lt / 4), Math.sin(a) * 58)
        return { pos, target: V(0, 57, 0), focal: 30, shake: 0.12 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 2.0, type: 'lightning', a: [-380, 520, -300], b: [-330, -95, -260], seed: 31, width: 1.2, branches: 5, power: 0.7 }],
    })
  }
  // S07 — rugido del musgo (primer plano, 3/4)
  {
    const S = ST.S07
    const Mr = T => Object.assign(M2(T), { yaw: 0.55, pitch: 0.12, jaw: keys(T - S, [[0, 0.1], [0.25, 1, easeOut], [1.5, 0.95], [1.9, 0.4]]), shake: keys(T - S, [[0.2, 0], [0.35, 1], [1.6, 1], [1.95, 0]]), tongue: keys(T - S, [[0.2, 0], [0.5, 0.7], [1.6, 0.6], [1.9, 0]]) })
    const q = Q(moss, Mr)
    shot('S07', {
      jade: at(S, J1), moss: at(S, Mr), samples: 8,
      camera: lt => {
        const T = S + lt
        const tgt = q.at(T, [0, 0.2, 2.3])
        const pos = q.at(T, [-5.2, 0.4, lerp(9.5, 8.6, lt / 2)])
        return { pos, target: tgt, focal: 42, aperture: 0.03, focus: pos.distanceTo(tgt), shake: 0.2 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 0.25, type: 'roar', who: 'moss' }],
    })
  }
  // S08 — respuesta del jade (contraplano)
  {
    const S = ST.S08
    const Jr = T => Object.assign(J1(T), { yaw: -0.5, pitch: 0.18, jaw: keys(T - S, [[0, 0.1], [0.2, 1, easeOut], [1.5, 0.95], [1.9, 0.3]]), shake: keys(T - S, [[0.15, 0], [0.3, 1], [1.55, 1], [1.9, 0]]), tongue: keys(T - S, [[0.2, 0], [0.5, 0.5], [1.6, 0.5], [1.9, 0]]) })
    const q = Q(jade, Jr)
    shot('S08', {
      jade: at(S, Jr), moss: at(S, M2), samples: 8,
      camera: lt => {
        const T = S + lt
        const tgt = q.at(T, [0, 0.2, 2.3])
        const pos = q.at(T, [5.4, 0.2, lerp(9.0, 8.2, lt / 2)])
        return { pos, target: tgt, focal: 42, aperture: 0.03, focus: pos.distanceTo(tgt), shake: 0.2 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 0.2, type: 'roar', who: 'jade' }],
    })
  }

  // ═══ Escena 3 (23–26,5 s): embestida y choque de cabezas junto a la perla ═══
  const C = V(0, 59, 9) // punto de choque
  const tHit = ST.S10 + 0.5
  const HJ = V(-2, 59, 6.8), HM = V(2, 59, 11.2) // cabezas en el instante del choque
  const trJ3 = new Track([V(-130, 50, 50), V(-90, 53, 30), V(-50, 56, 12), V(-20, 58, 7.2), HJ,
    V(8, 60.5, 4.5), V(20, 63, 0), V(36, 67, -4), V(60, 72, -4)], { bank: 3 })
  const trM3 = new Track([V(130, 66, -40), V(90, 63, -16), V(50, 61, 4), V(20, 59.5, 10.8), HM,
    V(-8, 58, 13.5), V(-20, 55.5, 18), V(-36, 52, 22), V(-60, 48, 22)], { bank: 3 })
  const sHitJ = (() => { const P = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0); let best = 0, bd = 1e9; for (let s = 0; s < trJ3.length; s += 0.1) { trJ3.sample(s, P, T, N); const d = P.distanceTo(HJ); if (d < bd) { bd = d; best = s } } return best })()
  const sHitM = (() => { const P = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0); let best = 0, bd = 1e9; for (let s = 0; s < trM3.length; s += 0.1) { trM3.sample(s, P, T, N); const d = P.distanceTo(HM); if (d < bd) { bd = d; best = s } } return best })()
  const spd3 = [[ST.S09 - 0.5, 8], [ST.S09 + 0.2, 16], [tHit - 0.15, 40], [tHit, 12], [tHit + 0.5, 14], [tHit + 2.5, 20]]
  const pJ3 = (() => { const f = progress(0, spd3); const off = sHitJ - f(tHit); return T => f(T) + off })()
  const pM3 = (() => { const f = progress(0, spd3); const off = sHitM - f(tHit); return T => f(T) + off })()
  const recoil = T => pulse(T, tHit, 0.04, 0.35)
  const J3 = T => ({ track: trJ3, p: pJ3(T), legF: 0.6, legH: -0.5, paddle: 0.4, jaw: keys(T - tHit, [[-0.9, 0.1], [-0.3, 0.9], [0, 0.3], [0.6, 0.2]]), pitch: 0.7 * recoil(T), roll: -0.5 * recoil(T), shake: recoil(T) })
  const M3 = T => ({ track: trM3, p: pM3(T), legF: 0.7, legH: -0.4, paddle: 0.4, jaw: keys(T - tHit, [[-0.9, 0.1], [-0.3, 1], [0, 0.4], [0.6, 0.3]]), pitch: -0.6 * recoil(T), roll: 0.6 * recoil(T), shake: recoil(T) })
  const qJ3 = Q(jade, J3), qM3 = Q(moss, M3)

  // S09 — barrido: ambos se lanzan el uno contra el otro
  {
    const S = ST.S09
    shot('S09', {
      jade: at(S, J3), moss: at(S, M3), samples: 8, shutter: 1.4,
      camera: lt => {
        const T = S + lt
        const hj = qJ3.head(T), hm = qM3.head(T)
        return { pos: V(-6, 54, 52), target: mix(hj, hm, easeInOut(clamp(lt / 0.9))), focal: 26, shake: 0.4 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 0.1, type: 'whoosh' }],
    })
  }
  // S10 — el choque: chispas, onda expansiva y destello
  {
    const S = ST.S10
    shot('S10', {
      jade: at(S, J3), moss: at(S, M3), samples: 8,
      camera: lt => ({ pos: V(-26, 52, -1).add(V(-lt * 2, lt * 0.8, -lt * 1.2)), target: C.clone().add(V(-2 + lt * 2, 1 + lt, 0)), focal: 24, shake: 0.2 }),
      fx: lt => pearlAt(S + lt),
      events: [
        { t: 0.5, type: 'impact', white: 0.85, whiteDecay: 0.16, shake: 4, shakeDecay: 0.45 },
        { t: 0.5, type: 'sparks', pos: toArr(C), dir: [0, 1, 0.3], count: 900, speed: 42, spread: 1.0, seed: 41, life: 1.4, gravity: 9 },
        { t: 0.52, type: 'sparks', pos: toArr(C), dir: [0, -0.4, 1], count: 500, speed: 28, spread: 1.4, seed: 42, life: 1.0, gravity: 6, color: [3.0, 2.2, 1.2] },
      ],
    })
  }

  // ═══ Escena 4 (26,5–31 s): persecución alrededor del pico A ═══
  const trCh = new Track([V(30, 62, 10), V(-10, 58, -16), V(-60, 55, -30), V(-108, 53, -34), V(-150, 51, -18), V(-178, 50, 18), V(-182, 52, 62),
    V(-160, 55, 100), V(-118, 57, 112), V(-76, 59, 100), V(-50, 61, 68), V(-42, 63, 26), V(-30, 65, -14), V(4, 66, -44)], { bank: 6 })
  const trChM = offsetTrack(trCh, s => 5 + 2 * Math.sin(s * 0.03), s => 3.5 + 1.5 * Math.sin(s * 0.05 + 1), { bank: 6 })
  const pCh = prog(ST.S11, 132, [[ST.S11 - 1, 31], [ST.S12 + 2, 33]])
  const J4 = T => ({ track: trCh, p: pCh(T), legF: -0.6, legH: -0.9, paddle: 0.25, waveSpeed: 1.6, undulate: 1.25 })
  const M4 = T => ({ track: trChM, p: pCh(T) - 30, legF: 0.5, legH: -0.8, paddle: 0.5, waveSpeed: 1.6, undulate: 1.25, jaw: 0.35 + 0.45 * Math.max(0, Math.sin(T * 5.2)), yaw: 0.12 * Math.sin(T * 2.3) })
  const qJ4 = Q(jade, J4), qM4 = Q(moss, M4)
  const pkA = env.peakList[0]

  // S11 — travelling lateral a toda velocidad junto a la pared del pico
  {
    const S = ST.S11
    shot('S11', {
      jade: at(S, J4), moss: at(S, M4), samples: 8, shutter: 1.2,
      camera: lt => {
        const T = S + lt
        const hj = qJ4.head(T), hm = qM4.head(T)
        const mid = mix(hj, hm, 0.45)
        const out = V(mid.x - pkA.x, 0, mid.z - pkA.z).normalize()
        const fwd = qJ4.frame(T).fwd
        const pos = mid.clone().addScaledVector(out, 22).add(V(0, 4, 0)).addScaledVector(fwd, 6)
        return { pos, target: mix(hj, hm, 0.5), focal: 22, shake: 0.35, roll: -0.08 }
      },
      events: [{ t: 0.3, type: 'whoosh' }, { t: 1.6, type: 'roar', who: 'moss', gain: 0.6 }],
    })
  }
  // S12 — de frente: la cámara vuela de espaldas delante del jade, con el musgo detrás
  {
    const S = ST.S12
    shot('S12', {
      jade: at(S, J4), moss: at(S, M4), samples: 8, shutter: 1.2,
      camera: lt => {
        const T = S + lt
        const P = V(0, 0, 0), Tn = V(0, 0, 0), N = V(0, 0, 0)
        trCh.sample(pCh(T) + 15 - lt * 1.5, P, Tn, N)
        const X = V(0, 0, 0).crossVectors(N, Tn)
        const pos = P.addScaledVector(N, 2.2).addScaledVector(X, -2.5)
        return { pos, target: mix(qJ4.head(T, [0, 0.4, 1.5]), qM4.head(T), 0.25), focal: 30, shake: 0.45, up: N }
      },
      events: [{ t: 0.6, type: 'roar', who: 'moss', gain: 0.7 }],
    })
  }

  // ═══ Escena 5 (31–39 s): espiral entrelazada ═══
  const K = V(-46, 22, -70)
  const hxJ = new Track(helix({ c: [K.x, K.y, K.z], R: 5.5, pitch: 30, turns: 6, a0: 0 }), { upBias: 0.02 })
  const hxM = new Track(helix({ c: [K.x, K.y, K.z], R: 5.5, pitch: 30, turns: 6, a0: Math.PI }), { upBias: 0.02 })
  const pH = prog(ST.S13, 62, [[ST.S13, 21], [ST.S15 + 3, 24]])
  const J5 = T => ({ track: hxJ, p: pH(T), legF: 0.3, legH: -0.4, paddle: 0.6, yaw: 0.25, jaw: 0.25 + 0.35 * Math.max(0, Math.sin(T * 3.1)) })
  const M5 = T => ({ track: hxM, p: pH(T) - 1.5, legF: 0.4, legH: -0.3, paddle: 0.6, yaw: 0.25, jaw: 0.3 + 0.5 * Math.max(0, Math.sin(T * 2.7 + 1)) })
  const qJ5 = Q(jade, J5), qM5 = Q(moss, M5)

  // S13 — travelling circular alrededor de la espiral
  {
    const S = ST.S13
    shot('S13', {
      jade: at(S, J5), moss: at(S, M5), samples: 8,
      camera: lt => {
        const T = S + lt
        const y = (qJ5.head(T).y + qM5.head(T).y) / 2
        const a = lerp(-0.6, 0.55, easeInOut(lt / 3))
        const pos = V(K.x + Math.cos(a) * 42, y - 6, K.z + Math.sin(a) * 42)
        return { pos, target: V(K.x, y - 6, K.z), focal: 26, shake: 0.2 }
      },
      fx: lt => pearlAt(S + lt),
      events: [{ t: 0.4, type: 'whoosh' }],
    })
  }
  // S14 — dentro de la espiral, mirando hacia arriba (plano holandés)
  {
    const S = ST.S14
    shot('S14', {
      jade: at(S, J5), moss: at(S, M5), samples: 8,
      camera: lt => {
        const T = S + lt
        const y = Math.min(qJ5.head(T).y, qM5.head(T).y)
        const pos = V(K.x + 0.6, y - 30 + lt * 4, K.z + 0.4)
        const ang = lt * 0.5
        return { pos, target: V(K.x, y + 10, K.z), up: V(Math.cos(ang), 0, Math.sin(ang)), focal: 16, shake: 0.25 }
      },
      events: [{ t: 0.9, type: 'roar', who: 'jade', gain: 0.6 }],
    })
  }
  // S15 — plano cenital: la doble hélice sube hacia la cámara sobre el mar de nubes
  {
    const S = ST.S15
    shot('S15', {
      jade: at(S, J5), moss: at(S, M5), samples: 8,
      camera: lt => {
        const T = S + lt
        const y = Math.max(qJ5.head(T).y, qM5.head(T).y)
        const ang = 0.4 + lt * 0.22
        return { pos: V(K.x + 1, y + 34 - lt * 2, K.z + 1), target: V(K.x, y - 20, K.z), up: V(Math.cos(ang), 0, Math.sin(ang)), focal: 22, shake: 0.12 }
      },
      fx: lt => pearlAt(S + lt),
    })
  }

  // ═══ Escena 6 (39–46 s): mordisco y tormenta ═══
  const trB = new Track([V(160, 70, -40), V(120, 64, -60), V(70, 58, -70), V(20, 54, -66), V(-30, 52, -48), V(-70, 52, -20), V(-100, 55, 20), V(-110, 60, 70)], { bank: 3 })
  const pB = prog(ST.S16, 70, [[ST.S16, 17], [ST.S16 + 3, 17]])
  const sBite = pB(ST.S16 + 1.0)
  // el musgo vuela en paralelo y se cierra sobre el cuello del jade
  const trBM = offsetTrack(trB, s => 3.4 + 9 * smoothstep(sBite - 6, sBite - 30, s), s => 1.6 + 2.5 * smoothstep(sBite - 6, sBite - 30, s), { bank: 3 })
  const tBite = ST.S16 + 1.0
  const J6 = T => ({ track: trB, p: pB(T), legF: 0.2, legH: -0.4, paddle: 0.9, yaw: -0.3 * smoothstep(tBite, tBite + 0.4, T), pitch: 0.45 * smoothstep(tBite, tBite + 0.3, T),
    jaw: keys(T - tBite, [[0, 0.1], [0.15, 1, easeOut], [1.6, 0.9], [2.0, 0.5]]), shake: keys(T - tBite, [[0.05, 0], [0.15, 1], [1.7, 1], [2.0, 0.3]]), eye: keys(T - tBite, [[0, 1], [0.1, 0.45], [1.5, 0.55]]) })
  const M6 = T => ({ track: trBM, p: pB(T) - 7.5, legF: 0.8, legH: -0.3, paddle: 0.5, yaw: -0.55 * smoothstep(tBite - 0.5, tBite, T), pitch: -0.1,
    jaw: keys(T - tBite, [[-0.9, 0.2], [-0.25, 1, easeOut], [0, 0.35, easeIn], [2.0, 0.35]]), shake: keys(T - tBite, [[0, 0], [0.1, 0.8], [1.8, 0.6]]) })
  const qJ6 = Q(jade, J6), qM6 = Q(moss, M6)
  const biteP = qM6.head(tBite, [0, -0.2, 3.6])
  {
    const S = ST.S16
    shot('S16', {
      jade: at(S, J6), moss: at(S, M6), samples: 8,
      camera: lt => {
        const T = S + lt
        const nk = qJ6.at(T, [0.8, 0.6, 0], 5)
        const pos = qJ6.at(T, [-8.5, 6.5, lerp(8.5, 7, lt / 3)], 5)
        return { pos, target: mix(nk, qM6.head(T), 0.35), focal: 30, aperture: 0.03, focus: pos.distanceTo(nk), shake: 0.3 }
      },
      env: lt => ({ rain: 0.6, flashGain: 1.2 }),
      events: [
        { t: 1.0, type: 'bite', shake: 1.8, shakeDecay: 0.3 },
        { t: 1.02, type: 'sparks', pos: toArr(biteP), dir: [0, 1, 0], count: 260, speed: 14, spread: 1.5, seed: 61, life: 0.8, gravity: 8 },
        { t: 1.15, type: 'roar', who: 'jade' },
        { t: 1.45, type: 'lightning', a: [130, 520, -250], b: [95, -95, -170], seed: 62, width: 1.6, branches: 7, power: 1.3 },
      ],
    })
  }
  // S17 — gran plano general: los dos caen enroscados entre los picos bajo la tormenta
  const hxT = helix({ c: [70, 125, 60], R: 10, pitch: -26, turns: 5, a0: 0, dir: 1 })
  const trTJ = new Track(hxT, { upBias: 0.01 })
  const trTM = new Track(helix({ c: [70, 125, 60], R: 10, pitch: -26, turns: 5, a0: Math.PI, dir: 1 }), { upBias: 0.01 })
  const pT = prog(ST.S17, 60, [[ST.S17, 26], [ST.S17 + 4, 30]])
  const J7 = T => ({ track: trTJ, p: pT(T), legF: 0.5, legH: 0.2, paddle: 1, roll: 0.3 * Math.sin(T * 2) })
  const M7 = T => ({ track: trTM, p: pT(T), legF: 0.6, legH: 0.3, paddle: 1, jaw: 0.5 })
  {
    const S = ST.S17
    shot('S17', {
      jade: at(S, J7), moss: at(S, M7), samples: 8,
      camera: lt => ({ pos: V(401 - lt * 5, 84 - lt * 2, -126 + lt * 3), target: V(70, lerp(98, 72, lt / 4), 60), focal: 85, shake: 0.15 }),
      env: lt => ({ rain: 1.0, cover: 0.92, flashGain: 1.0, exposure: 0.95 }),
      fx: lt => pearlAt(S + lt),
      events: [
        { t: 0.7, type: 'lightning', a: [-150, 560, 190], b: [-120, -95, 160], seed: 71, width: 2.4, branches: 8, power: 1.2 },
        { t: 2.5, type: 'lightning', a: [-280, 560, 40], b: [-240, -95, 80], seed: 72, width: 2.0, branches: 6, power: 0.9 },
        { t: 3.4, type: 'lightning', a: [10, 520, 330], b: [-10, -95, 290], seed: 73, width: 1.6, branches: 4, power: 0.6 },
      ],
    })
  }

  // ═══ Escena 7 (46–51,5 s): el picado final y el impacto ═══
  const I = V(30, 46, 20) // punto del impacto
  const trD = new Track([V(-60, 190, 120), V(-30, 175, 92), V(-5, 150, 66), V(12, 115, 44), V(24, 78, 28), V(30, 52, 20.5), V(33, 34, 16), V(36, 20, 12)], { upBias: 0.0 })
  const sImp = (() => { const P = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0); let best = 0, bd = 1e9; for (let s = 0; s < trD.length; s += 0.1) { trD.sample(s, P, T, N); const d = P.distanceTo(V(30, 49, 20.4)); if (d < bd) { bd = d; best = s } } return best })()
  const tImp = ST.S19 + 0.0 // el impacto cae justo en el corte a S19 (50,0 s)
  const SLOW = 0.3
  // en S18 el tiempo de la acción corre a 0,3×: T_acción = 46 + lt·0,3 → acaba en 47,2; desde ahí, tiempo real hasta el impacto
  const tImpAction = tImp - 4 + 4 * SLOW // instante de impacto en tiempo de acción si S18 dura 4 s a 0,3×
  const pD = (() => { const f = progress(0, [[ST.S18 - 1, 46], [ST.S18 + 2, 50]]); return T => f(T) + sImp - f(tImpAction) })()
  const trMD = new Track([V(80, 30, -40), V(56, 38, -16), V(38, 44, 6), V(31, 46, 18), V(28, 40, 30), V(24, 22, 40), V(18, -10, 46), V(10, -60, 50), V(4, -120, 52)], { upBias: 0.0 })
  const sImpM = (() => { const P = V(0, 0, 0), T = V(0, 0, 0), N = V(0, 0, 0); let best = 0, bd = 1e9; for (let s = 0; s < trMD.length; s += 0.1) { trMD.sample(s, P, T, N); const d = P.distanceTo(V(31, 46, 18)); if (d < bd) { bd = d; best = s } } return best })()
  const pMD = (() => { const f = progress(0, [[ST.S18 - 1, 14], [tImpAction - 0.05, 14], [tImpAction + 0.1, 30], [tImpAction + 2, 38]]); return T => f(T) + sImpM - f(tImpAction) })()
  const J8 = T => ({ track: trD, p: pD(T), legF: 0.95, legH: -0.2, paddle: 0.15, jaw: keys(T - tImpAction, [[-1.2, 0.2], [-0.4, 1], [0, 0.6], [0.5, 0.3]]), pitch: -0.2, undulate: 0.6, grab: smoothstep(tImpAction - 0.6, tImpAction - 0.1, T) })
  const M8 = T => ({ track: trMD, p: pMD(T), legF: 0.3, legH: -0.2, paddle: 0.8, jaw: keys(T - tImpAction, [[-1.2, 0.3], [-0.6, 1], [0, 0.4]]), pitch: 0.5 * smoothstep(tImpAction - 1.2, tImpAction - 0.5, T), roll: 1.5 * smoothstep(tImpAction, tImpAction + 1.2, T) })
  const qJ8 = Q(jade, J8), qM8 = Q(moss, M8)
  // S18 — picado en cámara lenta con efecto vértigo (dolly zoom)
  {
    const S = ST.S18
    shot('S18', {
      jade: at(S, J8), moss: at(S, M8), samples: 8, timeScale: SLOW,
      camera: (lt, T) => {
        const u = easeInOut(lt / 4)
        const k = lerp(1, 1.9, u) // la cámara se aleja mientras el objetivo cierra: efecto vértigo
        const h = qJ8.head(T, [0, 0.3, 2.2])
        const pos = qJ8.at(T, [-9 * k, -2.5 * k, 5 * k])
        return { pos, target: qJ8.head(T, [0, 0.3, 3.8]), focal: 22 * k, shake: 0.15, roll: -0.12 }
      },
      env: lt => ({ rain: 0.8, flashGain: 1.2 }),
      post: lt => ({ exposure: 1.05, aberr: 0.0012 }),
      fx: (lt, T) => pearlAt(T),
      events: [{ t: 0.2, type: 'slowmo' }, { t: 2.6, type: 'lightning', a: [-120, 560, -200], b: [-90, -95, -150], seed: 81, width: 1.6, branches: 6, power: 0.9 }],
    })
  }
  // S19 — impacto: destello, onda expansiva sobre las nubes
  {
    const S = ST.S19
    shot('S19', {
      jade: at(S, T => J8(T - (S - (ST.S18 + 4 * SLOW)))), moss: at(S, T => M8(T - (S - (ST.S18 + 4 * SLOW)))), samples: 8,
      camera: lt => ({ pos: V(-42 - lt * 4, 98 + lt * 5, 92 + lt * 5), target: I.clone().add(V(0, -6 - 4 * lt, 0)), focal: 24, shake: 0.2 }),
      env: lt => ({ rain: 0.8, flashGain: 1.0 }),
      fx: lt => ({ ...pearlAt(S + lt), shock: { pos: I, normal: V(0, 1, 0), radius: 4 + lt * 115, intensity: 1.7 * Math.exp(-lt / 0.35) * (1 - smoothstep(0.35, 0.7, lt)), maxR: 420 } }),
      events: [
        { t: 0.0, type: 'impact', big: true, white: 1.0, whiteDecay: 0.13, shake: 6, shakeDecay: 0.55 },
        { t: 0.0, type: 'sparks', pos: toArr(I), dir: [0, 1, 0], count: 1400, speed: 55, spread: 1.6, seed: 91, life: 1.6, gravity: 10 },
      ],
    })
  }

  // ═══ Escena 8 (51,5–64 s): victoria, ascenso y título ═══
  const trV = new Track([V(-40, 48, 40), V(-20, 52, 34), V(-2, 56, 24), V(10, 59, 12), V(14, 61, 2), V(12, 63, -8)], { bank: 2 })
  const pV = prog(ST.S20, 40, [[ST.S20, 6], [ST.S20 + 3.5, 3]])
  const J9 = T => ({ track: trV, p: pV(T), hold: 1, legF: 0.5, legH: -0.5, paddle: 0.5, pitch: keys(T - ST.S20, [[0, 0.1], [1.0, 0.75], [3.5, 0.6]]), jaw: keys(T - ST.S20, [[0, 0.1], [0.9, 0.2], [1.2, 1, easeOut], [3.0, 0.95], [3.5, 0.6]]), shake: keys(T - ST.S20, [[1.1, 0], [1.3, 1], [3.0, 1], [3.4, 0]]) })
  const qJ9 = Q(jade, J9)
  // el musgo cae vencido al mar de nubes al fondo
  const trFall = new Track([V(-30, 40, 70), V(-36, 18, 82), V(-41, -10, 92), V(-45, -50, 100), V(-48, -110, 106)], { upBias: 0.0 })
  const M9 = T => ({ track: trFall, p: 30 + (T - ST.S20) * 12 + (T - ST.S20) ** 2 * 3, legF: 0.9, legH: 0.6, paddle: 1.4, roll: (T - ST.S20) * 1.2, undulate: 1.6, waveSpeed: 0.6, jaw: 0.6 })
  {
    const S = ST.S20
    shot('S20', {
      jade: at(S, J9), moss: at(S, M9), samples: 8,
      camera: lt => {
        const T = S + lt
        const h = qJ9.head(T)
        const u = easeInOut(lt / 3.5)
        const pos = V(lerp(18, 13, u), lerp(50, 66, u), lerp(-6, 2, u))
        return { pos, target: h.clone().add(V(0, lerp(-3, 1, u), 0)), focal: lerp(30, 36, u), shake: 0.12 }
      },
      env: lt => ({ rain: 0.25 * (1 - lt / 3.5), cover: lerp(0.8, 0.7, lt / 3.5), sunI: 3.6 }),
      fx: lt => ({ pearl: { pos: jade.handPos(V(0, 0, 0)), glow: 1.2, light: 0.1, halo: 0.3, scale: 0.8 } }),
      post: lt => ({ rays: 0 }),
      events: [{ t: 1.2, type: 'roar', who: 'jade', big: true }],
    })
  }
  // S21 — ascenso en espiral hacia el claro en las nubes
  const HOLE = V(0.2, 0.9, -0.3).normalize()
  const hxUp = new Track(helix({ c: [12, 40, -8], R: 14, pitch: 34, turns: 4.5, a0: 0.6, dir: -1 }), { bank: 2 })
  const pU = prog(ST.S21, 55, [[ST.S21, 12], [ST.S21 + 4, 26]])
  const J10 = T => ({ track: hxUp, p: pU(T), hold: 1, legF: 0.3, legH: -0.7, paddle: 0.6, jaw: 0.15 })
  const qJ10 = Q(jade, J10)
  {
    const S = ST.S21
    shot('S21', {
      jade: at(S, J10), samples: 8,
      camera: lt => {
        const T = S + lt
        const pos = V(14, 14 + lt * 5, -5)
        return { pos, target: pos.clone().addScaledVector(HOLE, 100), up: V(0.55, 0, -0.83), focal: 17, shake: 0.08 }
      },
      env: lt => ({ hole: smoothstep(0, 2.5, lt), cover: 0.78, sunI: 3.8 }),
      fx: lt => ({ pearl: { pos: jade.handPos(V(0, 0, 0)), glow: 1.4, light: 0.15, halo: 0.6, scale: 0.8 } }),
      post: lt => ({ rays: 0.3, raysDir: HOLE, bloom: 0.55 }),
    })
  }
  // S22 — silueta contra el sol y título
  const Pc = V(-60, 90, 120), SUN = V(0.5, 0.18, -0.85).normalize(), RGT = V(0.862, 0, 0.507)
  const Q0 = Pc.clone().addScaledVector(SUN, 150)
  const trEnd = new Track([-150, -90, -30, 30, 90, 150].map((k, i) => Q0.clone().addScaledVector(RGT, k).add(V(0, -16 + i * 6, 0))), { bank: 1 })
  const J11 = T => ({ track: trEnd, p: 92 + (T - ST.S22) * 15, hold: 1, legF: -0.3, legH: -0.7, paddle: 0.6, undulate: 1.2, waveSpeed: 0.8 })
  {
    const S = ST.S22
    shot('S22', {
      jade: at(S, J11), samples: 8,
      camera: lt => ({ pos: Pc.clone().addScaledVector(SUN, lt * 1.2), target: Q0.clone().add(V(0, -8, 0)), focal: 48, shake: 0.06 }),
      env: lt => ({ hole: 1, cover: 0.72, sunI: 3.8 }),
      fx: lt => ({ pearl: { pos: jade.handPos(V(0, 0, 0)), glow: 1.6, light: 0.15, halo: 1.0, scale: 0.8 } }),
      post: lt => ({ rays: 0.2, bloom: 0.45, exposure: 0.85, title: smoothstep(0.8, 1.8, lt) * (1 - smoothstep(4.2, 4.9, lt)), titleWipe: smoothstep(0.8, 2.2, lt) * 1.15, fade: 1 - smoothstep(4.0, 5.0, lt) }),
    })
  }

  return shots
}

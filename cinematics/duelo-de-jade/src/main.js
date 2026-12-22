// Punto de entrada: monta la escena y expone renderFrame(f) para el renderizador por lotes
// y un reproductor de previsualización en tiempo real.
import * as THREE from 'three'
import { WIDTH, HEIGHT, FPS, SHUTTER, FRAMES, DURATION } from './config.js'
import { U } from './atmos.js'
import { Environment } from './environment.js'
import { Dragon } from './dragon.js'
import { Post } from './post.js'
import { FX } from './fx.js'
import { Director } from './director.js'
import { halton } from './util.js'

const params = new URLSearchParams(location.search)
const W = +params.get('w') || WIDTH, H = +params.get('h') || HEIGHT
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
renderer.setPixelRatio(1)
renderer.setSize(W, H, false)
renderer.autoClear = false
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.toneMapping = THREE.NoToneMapping
document.getElementById('stage').appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2(0x000000, 0.0001) // activa USE_FOG; la niebla real es la atmosférica
const camera = new THREE.PerspectiveCamera(40, W / H, 0.25, 9000)
camera.filmGauge = 36

const env = new Environment(scene, renderer)
const jade = new Dragon(scene, { palette: 'jade', seed: 1 })
const moss = new Dragon(scene, { palette: 'moss', seed: 2, length: 50, radius: 1.3 })
const fx = new FX(scene, renderer)
const post = new Post(renderer, W, H)
const director = new Director({ scene, camera, env, jade, moss, fx, post, W, H })
env.buildEnvMap()
await Promise.all([fx.ready, env.ready])

// Renderiza el fotograma f con n sub-muestras (desenfoque de movimiento real + antialiasing)
function renderFrame(f, opts = {}) {
  const T = f / FPS
  const shot = director.shotAt(T)
  const n = opts.samples ?? shot.samples ?? 6
  const shutter = (shot.shutter ?? 1) * SHUTTER / FPS
  post.beginFrame()
  let pp = null
  for (let k = 0; k < n; k++) {
    const tk = n === 1 ? T : T + ((k + 0.5) / n - 0.5) * shutter
    const jx = n === 1 ? 0 : halton(k + 1, 2) - 0.5, jy = n === 1 ? 0 : halton(k + 1, 3) - 0.5
    // muestra de lente (disco) para la profundidad de campo
    const lr = Math.sqrt(halton(k + 1, 5)), la = halton(k + 1, 7) * Math.PI * 2
    const lens = n === 1 ? [0, 0] : [lr * Math.cos(la), lr * Math.sin(la)]
    const p = director.apply(tk, { frameT: T, jitter: [jx, jy], lens, ao: k === 0 })
    if (k === Math.floor(n / 2) || !pp) pp = p
    post.addSample(scene, camera, 1 / n)
  }
  pp.seed = f
  post.finish(pp)
}

// lectura de píxeles para el renderizador (RGBA, filas de abajo arriba)
const gl = renderer.getContext()
const pixels = new Uint8Array(W * H * 4)
function grab() {
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
  let s = ''
  const CH = 0x8000
  for (let i = 0; i < pixels.length; i += CH) s += String.fromCharCode.apply(null, pixels.subarray(i, i + CH))
  return btoa(s)
}

window.DJ = { renderFrame, grab, W, H, FPS, FRAMES, director, jade, moss, env, fx, camera, scene, renderer, U }
window.ready = true

// ——— reproductor de previsualización ———
if (!params.has('render')) {
  const ui = document.getElementById('ui')
  ui.style.display = 'flex'
  const bar = document.getElementById('scrub'), lab = document.getElementById('time'), btn = document.getElementById('play')
  bar.max = FRAMES - 1
  const audio = new Audio('./out/soundtrack.wav')
  let playing = false, t0 = 0, f0 = 0
  const draw = f => { renderFrame(f, { samples: 1 }); bar.value = f; lab.textContent = (f / FPS).toFixed(2) + ' s · ' + director.shotAt(f / FPS).name }
  bar.oninput = () => { playing = false; audio.pause(); btn.textContent = '▶'; draw(+bar.value) }
  btn.onclick = () => {
    playing = !playing; btn.textContent = playing ? '❚❚' : '▶'
    if (playing) { f0 = +bar.value; t0 = performance.now(); audio.currentTime = f0 / FPS; audio.play().catch(() => {}); loop() } else audio.pause()
  }
  const loop = () => { if (!playing) return; const f = Math.floor(f0 + ((performance.now() - t0) / 1000) * FPS); if (f >= FRAMES) { playing = false; btn.textContent = '▶'; return } draw(f); requestAnimationFrame(loop) }
  draw(+(params.get('f') || 0))
}

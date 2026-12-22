// Director: elige el plano activo y aplica cámara, dragones, luz, atmósfera y efectos para un instante.
import * as THREE from 'three'
import { U } from './atmos.js'
import { buildShots } from './shots.js'
import { ENV_DEFAULTS } from './environment.js'
import { fbm1, clamp } from './util.js'
import { computeContactAO } from './dragon.js'

const Y = new THREE.Vector3(0, 1, 0)
const _v = new THREE.Vector3(), _w = new THREE.Vector3()

export class Director {
  constructor(ctx) {
    this.ctx = ctx
    this.shots = buildShots(ctx)
    let t = 0
    for (const s of this.shots) { s.start = t; t += s.dur }
    this.total = t
  }

  shotAt(T) {
    for (const s of this.shots) if (T < s.start + s.dur) return s
    return this.shots[this.shots.length - 1]
  }

  // todos los eventos con tiempo absoluto (para la banda sonora)
  events() {
    const out = []
    for (const s of this.shots) for (const e of s.events || []) out.push(Object.assign({}, e, { t: e.t + s.start, shot: s.name }))
    out.sort((a, b) => a.t - b.t)
    return out
  }

  apply(t, { frameT = t, jitter = [0, 0], lens = [0, 0], ao = true } = {}) {
    const { camera, env, jade, moss, fx, W, H } = this.ctx
    const S = this.shotAt(frameT)
    const lt = t - S.start
    // tiempo de la acción: en cámara lenta avanza más despacio que el del plano
    const td = S.start + lt * (S.timeScale ?? 1)
    // ——— dragones ———
    for (const [key, d] of [['jade', jade], ['moss', moss]]) {
      const fn = S[key]
      if (fn) {
        d.stateFn = tt => fn(tt - S.start)
        d.update(td)
      } else d.group.visible = false
    }
    // la oclusión cambia despacio: basta con calcularla una vez por fotograma
    if (ao) computeContactAO([jade, moss])
    // ——— cámara ———
    const c = S.camera(lt, td)
    camera.position.copy(c.pos)
    camera.up.copy(c.up || Y)
    camera.lookAt(c.target)
    if (c.roll) camera.rotateZ(c.roll)
    // temblor: pulsos de impacto + temblor de mano
    let shake = (c.shake ?? 0.15)
    for (const e of S.events || []) if (e.shake) { const a = lt - e.t; if (a >= 0) shake += e.shake * Math.exp(-a / (e.shakeDecay ?? 0.35)) }
    if (shake > 0) {
      const k = 0.0035 * shake
      camera.rotateY(k * fbm1(t * 9.0, 11)); camera.rotateX(k * fbm1(t * 8.3, 23)); camera.rotateZ(k * 0.6 * fbm1(t * 7.1, 37))
    }
    camera.setFocalLength(c.focal ?? 35)
    camera.aspect = W / H
    // profundidad de campo: la cámara se desplaza sobre la apertura y el encuadre se compensa
    // para que el plano de enfoque no se mueva (se acumula con el resto de sub-muestras)
    let jx = jitter[0], jy = jitter[1]
    if (c.aperture && (lens[0] || lens[1])) {
      const F = c.focus ?? camera.position.distanceTo(c.target)
      const ox = lens[0] * c.aperture, oy = lens[1] * c.aperture
      camera.translateX(ox); camera.translateY(oy)
      const fpx = (H / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)
      jx -= (ox * fpx) / F; jy += (oy * fpx) / F
    }
    if (jx || jy) camera.setViewOffset(W, H, jx, jy, W, H); else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    U.uCamWorld.value.copy(camera.matrixWorld)
    // ——— entorno ———
    const e = Object.assign({}, ENV_DEFAULTS, S.env ? S.env(lt) : {})
    U.uCover.value = e.cover; U.uHole.value = e.hole; U.uSeaY.value = e.sea; U.uFogDensity.value = e.fogDensity
    env.puffMesh.material.uniforms.uPuffGain.value = e.puffGain
    env.sun.intensity = e.sunI; env.hemi.intensity = e.hemiI
    if (e.sunDir) U.uSunDir.value.set(...e.sunDir).normalize()
    env.rim.intensity = e.rimI
    if (e.rimDir) { env.rim.position.set(...e.rimDir).multiplyScalar(100).add(c.target); env.rim.target.position.copy(c.target) }
    // ——— efectos ———
    const fxs = S.fx ? S.fx(lt, td) : {}
    const pearl = fxs.pearl
    if (pearl) fx.setPearl(pearl.pos, pearl); else fx.setPearl(_v, { visible: false })
    const bolts = (S.events || []).filter(ev => ev.type === 'lightning').map(ev => Object.assign({ t0: ev.t }, ev))
    const L = fx.updateLightning(lt, bolts, camera)
    const flash = Math.max(L.flash, fxs.flash ?? 0)
    U.uFlash.value = flash * (e.flashGain ?? 1)
    if (L.flashDir) U.uFlashDir.value.copy(L.flashDir)
    env.flash.intensity = flash * 6 * (e.flashGain ?? 1)
    if (L.flashDir) { env.flash.position.copy(camera.position).addScaledVector(L.flashDir, 100); env.flash.target.position.copy(c.target) }
    const sparks = (S.events || []).filter(ev => ev.type === 'sparks').map(ev => Object.assign({ t0: ev.t }, ev))
    fx.updateSparks(lt, sparks)
    fx.setRain(camera, e.rain ?? 0)
    if (fxs.shock) fx.setShock(fxs.shock.pos, fxs.shock.normal, fxs.shock.radius, fxs.shock.intensity, fxs.shock.maxR); else fx.setShock(_v, _w, 0, 0)
    // ——— nubes y sombras ———
    env.update(camera, t)
    env.updatePuffs(camera, t, S.puffs ? S.puffs(lt, td) : [])
    const focus = c.shadowFocus || c.target
    env.setShadowFocus(focus, c.shadowRadius ?? 45)
    // ——— parámetros de postproducción ———
    const p = Object.assign({ exposure: e.exposure, bloom: 0.5, streak: 0.12, streakThreshold: 4, fade: 1, white: 0 }, S.post ? S.post(lt) : {})
    // destello en blanco de impactos
    for (const ev of S.events || []) if (ev.white) { const a = lt - ev.t; if (a >= -0.02) p.white = Math.max(p.white, ev.white * Math.exp(-Math.max(0, a) / (ev.whiteDecay ?? 0.18))) }
    if (p.rays) {
      // posición del sol en pantalla
      _v.copy(p.raysDir || U.uSunDir.value).normalize().multiplyScalar(3000).add(camera.position).project(camera)
      p.sunScreen = new THREE.Vector2(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5)
      if (_v.z > 1) p.rays = 0
    }
    if (p.title) p.titleTex = fx.titleTex
    p.shotName = S.name
    return p
  }
}

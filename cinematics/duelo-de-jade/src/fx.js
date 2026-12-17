// Efectos: la perla celestial, rayos, chispas, lluvia, onda expansiva y el título final.
import * as THREE from 'three'
import { U, ATMOS_GLSL, atmosUniforms, patchFog } from './atmos.js'
import { rng, clamp, smoothstep, lerp } from './util.js'

const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

// ——— generador de rayos por desplazamiento del punto medio ———
function boltPath(a, b, seed, detail = 7, jag = 0.22) {
  const R = rng(seed)
  let pts = [a.clone(), b.clone()]
  for (let l = 0; l < detail; l++) {
    const np = [pts[0]]
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1]
      const m = p.clone().lerp(q, 0.4 + R() * 0.2)
      const len = p.distanceTo(q)
      m.x += (R() - 0.5) * len * jag; m.y += (R() - 0.5) * len * jag * 0.6; m.z += (R() - 0.5) * len * jag
      np.push(m, q)
    }
    pts = np
  }
  return pts
}
function makeBolt(a, b, seed, { branches = 5, detail = 7, jag = 0.22 } = {}) {
  const R = rng(seed + 99)
  const main = boltPath(a, b, seed, detail, jag)
  const list = [{ pts: main, w: 1 }]
  const len = a.distanceTo(b)
  for (let i = 0; i < branches; i++) {
    const k = Math.floor((0.15 + R() * 0.6) * main.length)
    const s = main[k]
    const dir = b.clone().sub(a).normalize()
    const e = s.clone().addScaledVector(dir, len * (0.15 + R() * 0.25))
    e.x += (R() - 0.5) * len * 0.35; e.z += (R() - 0.5) * len * 0.35
    list.push({ pts: boltPath(s, e, seed * 7 + i, detail - 2, jag * 1.2), w: 0.45 + R() * 0.25 })
  }
  return list
}

export class FX {
  constructor(scene, renderer) {
    this.scene = scene
    this._pearl()
    this._lightning()
    this._sparks()
    this._rain()
    this._shock()
    this.ready = this._title()
  }

  // ——— perla ———
  _pearl() {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: U.uTime, uGlow: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); vP = position; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform float uGlow; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
                     mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
        void main(){
          float fr = pow(1.0 - max(dot(vN, vV), 0.0), 2.5);
          vec3 p = normalize(vP) * 2.5;
          float sw = n3(p + vec3(uTime * 0.9, -uTime * 0.6, uTime * 0.4)) * 0.6 + n3(p * 2.3 - uTime * 1.3) * 0.4;
          vec3 core = mix(vec3(1.0, 0.86, 0.55), vec3(0.75, 0.9, 1.0), sw);
          vec3 c = core * (2.2 + 2.5 * sw) + vec3(0.6, 0.85, 1.0) * fr * 6.0;
          gl_FragColor = vec4(c * uGlow, 1.0);
        }`,
    })
    this.pearl = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 32), mat)
    this.pearlMat = mat
    this.scene.add(this.pearl)
    // halo
    const halo = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(1.0, 0.8, 0.5) }, uI: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(0.0,0.0,0.0,1.0); mv.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float g = exp(-d * d * 6.0) * 0.9 + exp(-d * 2.2) * 0.25; gl_FragColor = vec4(uColor * g * uI * (1.0 - smoothstep(0.85, 1.0, d)), 1.0); }`,
      ...ADD,
    })
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halo)
    this.halo.frustumCulled = false
    this.halo.renderOrder = 20
    this.scene.add(this.halo)
    this.pearlLight = new THREE.PointLight(0xffd090, 0, 90, 1.6)
    this.scene.add(this.pearlLight)
  }

  setPearl(pos, { glow = 1, light = 1, halo = 1, scale = 1, visible = true } = {}) {
    this.pearl.visible = this.halo.visible = visible
    this.pearlLight.intensity = visible ? 1800 * light : 0
    if (!visible) return
    this.pearl.position.copy(pos); this.pearl.scale.setScalar(scale)
    this.pearlMat.uniforms.uGlow.value = glow
    this.halo.position.copy(pos); this.halo.scale.setScalar(9 * halo * scale)
    this.halo.material.uniforms.uI.value = 1.6 * halo
    this.pearlLight.position.copy(pos)
  }

  // ——— rayos ———
  _lightning() {
    this.boltCache = new Map()
    const CAP = 6000
    this.boltPos = new Float32Array(CAP * 3); this.boltUv = new Float32Array(CAP * 2); this.boltI = new Float32Array(CAP)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.boltPos, 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('uv', new THREE.BufferAttribute(this.boltUv, 2).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aI', new THREE.BufferAttribute(this.boltI, 1).setUsage(THREE.DynamicDrawUsage))
    this.boltIdx = new Uint32Array(CAP * 3)
    g.setIndex(new THREE.BufferAttribute(this.boltIdx, 1))
    const mat = new THREE.ShaderMaterial({
      uniforms: atmosUniforms({ uColor: { value: new THREE.Color(0.75, 0.85, 1.0) } }),
      vertexShader: `attribute float aI; varying vec2 vUv; varying float vI; varying vec3 vW; void main(){ vUv = uv; vI = aI; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform vec3 uColor; varying vec2 vUv; varying float vI; varying vec3 vW; ${ATMOS_GLSL}
        void main(){ float x = abs(vUv.y * 2.0 - 1.0); float core = exp(-x * x * 18.0) * 14.0 + exp(-x * 3.0) * 1.2; float f = 1.0 - fogAmount(vW, cameraPosition) * 0.7;
          gl_FragColor = vec4(uColor * core * vI * f, 1.0); }`,
      ...ADD, side: THREE.DoubleSide,
    })
    this.bolts = new THREE.Mesh(g, mat)
    this.bolts.frustumCulled = false
    this.bolts.renderOrder = 30
    this.scene.add(this.bolts)
    this.CAPB = CAP
  }

  // events: [{ t0, a:[x,y,z], b:[x,y,z], seed, width, branches, power }]
  updateLightning(t, events, camera) {
    let nv = 0, ni = 0
    let flash = 0, flashDir = null
    const cam = camera.position
    const side = new THREE.Vector3(), dir = new THREE.Vector3(), view = new THREE.Vector3()
    for (const e of events) {
      const age = t - e.t0
      if (age < -0.01 || age > 0.75) continue
      // parpadeo: descargas de retorno
      const env = Math.max(0, Math.exp(-age / 0.05) * (age >= 0 ? 1 : 0)) + 0.8 * Math.exp(-Math.abs(age - 0.12) / 0.03) + 0.6 * Math.exp(-Math.abs(age - 0.28) / 0.04) + 0.25 * Math.exp(-Math.max(0, age - 0.3) / 0.15) * (age > 0.3 ? 1 : 0)
      const I = clamp(env, 0, 1.4) * (e.power ?? 1)
      if (I < 0.01) continue
      if (I > flash) { flash = I; flashDir = new THREE.Vector3(...e.a).lerp(new THREE.Vector3(...e.b), 0.5).sub(cam).normalize() }
      let bolt = this.boltCache.get(e.seed)
      if (!bolt) { bolt = makeBolt(new THREE.Vector3(...e.a), new THREE.Vector3(...e.b), e.seed, { branches: e.branches ?? 5, detail: e.detail ?? 7, jag: e.jag ?? 0.22 }); this.boltCache.set(e.seed, bolt) }
      for (const br of bolt) {
        const pts = br.pts, w0 = (e.width ?? 1.2) * br.w
        if (nv + pts.length * 2 >= this.CAPB) break
        const base = nv
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i]
          const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)]
          dir.subVectors(q, o).normalize()
          view.subVectors(p, cam).normalize()
          side.crossVectors(dir, view).normalize()
          const w = w0 * (1 - 0.6 * i / pts.length) * Math.max(1, p.distanceTo(cam) * 0.004)
          this.boltPos.set([p.x + side.x * w, p.y + side.y * w, p.z + side.z * w, p.x - side.x * w, p.y - side.y * w, p.z - side.z * w], nv * 3)
          this.boltUv.set([i / pts.length, 0, i / pts.length, 1], nv * 2)
          const fade = br.w < 1 ? 1 - i / pts.length : 1
          this.boltI[nv] = this.boltI[nv + 1] = I * br.w * fade
          nv += 2
        }
        for (let i = 0; i < pts.length - 1; i++) {
          const a = base + i * 2
          this.boltIdx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], ni); ni += 6
        }
      }
    }
    const g = this.bolts.geometry
    g.setDrawRange(0, ni)
    g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = g.attributes.aI.needsUpdate = true
    g.index.needsUpdate = true
    this.bolts.visible = ni > 0
    return { flash, flashDir }
  }

  // ——— chispas ———
  _sparks() {
    const CAP = 4000
    this.spPos = new Float32Array(CAP * 2 * 3); this.spCol = new Float32Array(CAP * 2 * 3)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(this.spPos, 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('color', new THREE.BufferAttribute(this.spCol, 3).setUsage(THREE.DynamicDrawUsage))
    const mat = patchFog(new THREE.LineBasicMaterial({ vertexColors: true, ...ADD }), { additive: true })
    this.sparks = new THREE.LineSegments(g, mat)
    this.sparks.frustumCulled = false
    this.sparks.renderOrder = 25
    this.scene.add(this.sparks)
    this.CAPS = CAP
  }
  // bursts: [{ t0, pos:[...], dir:[...], count, speed, spread, seed, life, color:[r,g,b], gravity }]
  updateSparks(t, bursts) {
    let n = 0
    const d = new THREE.Vector3(), b1 = new THREE.Vector3(), b2 = new THREE.Vector3(), v = new THREE.Vector3()
    for (const B of bursts) {
      const age0 = t - B.t0
      if (age0 < 0 || age0 > (B.life ?? 1.4) * 1.3) continue
      const R = rng(B.seed)
      d.set(...(B.dir || [0, 1, 0])).normalize()
      b1.set(1, 0, 0); if (Math.abs(d.x) > 0.9) b1.set(0, 1, 0)
      b1.crossVectors(d, b1).normalize(); b2.crossVectors(d, b1)
      const col = B.color || [3.5, 1.6, 0.5]
      for (let i = 0; i < B.count && n < this.CAPS; i++) {
        const life = (B.life ?? 1.2) * (0.4 + R() * 0.6)
        const sp = (B.speed ?? 30) * (0.3 + R() * 0.7)
        const a = R() * Math.PI * 2, c = 1 - R() * (1 - Math.cos(B.spread ?? 1.2))
        const s = Math.sqrt(1 - c * c)
        v.copy(d).multiplyScalar(c).addScaledVector(b1, Math.cos(a) * s).addScaledVector(b2, Math.sin(a) * s).multiplyScalar(sp)
        const delay = R() * 0.05
        const age = age0 - delay
        if (age < 0 || age > life) continue
        const g = B.gravity ?? 9
        const drag = 1.6
        const pos = (tt) => {
          const k = (1 - Math.exp(-drag * tt)) / drag
          return [B.pos[0] + v.x * k, B.pos[1] + v.y * k - 0.5 * g * tt * tt, B.pos[2] + v.z * k]
        }
        const p1 = pos(age), p0 = pos(Math.max(0, age - 0.035))
        const fade = Math.pow(1 - age / life, 1.6)
        const cool = age / life
        this.spPos.set([...p0, ...p1], n * 6)
        const r = col[0] * fade, gg = col[1] * fade * (1 - cool * 0.6), bb = col[2] * fade * (1 - cool)
        this.spCol.set([r * 0.6, gg * 0.6, bb * 0.6, r, gg, bb], n * 6)
        n++
      }
    }
    const g = this.sparks.geometry
    g.setDrawRange(0, n * 2)
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
    this.sparks.visible = n > 0
  }

  // ——— lluvia ———
  _rain() {
    const N = 5000
    const seed = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2)
    const R = rng(5)
    for (let i = 0; i < N; i++) {
      const s = [R(), R(), R()]
      seed.set([...s, ...s], i * 6); end[i * 2] = 0; end[i * 2 + 1] = 1
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(seed, 3))
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1))
    const mat = new THREE.ShaderMaterial({
      uniforms: { uCam: { value: new THREE.Vector3() }, uTime: U.uTime, uBox: { value: new THREE.Vector3(70, 50, 70) }, uFall: { value: new THREE.Vector3(-4, -38, 2) }, uLen: { value: 1.6 }, uI: { value: 0 } },
      vertexShader: `attribute float aEnd; uniform vec3 uCam; uniform float uTime; uniform vec3 uBox; uniform vec3 uFall; uniform float uLen; varying float vA;
        void main(){ vec3 p = position * uBox + uFall * uTime; p = uCam + (fract((p - uCam) / uBox) - 0.5) * uBox; p -= normalize(uFall) * uLen * aEnd;
          vec4 mv = viewMatrix * vec4(p, 1.0); vA = (1.0 - aEnd * 0.7) * smoothstep(40.0, 2.0, -mv.z) * smoothstep(0.5, 3.0, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uI; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.55, 0.6, 0.68) * vA * uI, 1.0); }`,
      ...ADD,
    })
    this.rain = new THREE.LineSegments(g, mat)
    this.rain.frustumCulled = false
    this.rain.renderOrder = 26
    this.scene.add(this.rain)
  }
  setRain(camera, intensity) {
    this.rain.visible = intensity > 0
    this.rain.material.uniforms.uI.value = intensity
    this.rain.material.uniforms.uCam.value.copy(camera.position)
  }

  // ——— onda expansiva ———
  _shock() {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uR: { value: 0 }, uI: { value: 0 }, uW: { value: 0.12 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uR; uniform float uI; uniform float uW; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float q = (d - uR) / uW; float ring = exp(-q * q); float inner = (1.0 - smoothstep(0.0, uR, d)) * 0.02; gl_FragColor = vec4(vec3(1.0, 0.85, 0.6) * (ring * 2.2 + inner) * uI, 1.0); }`,
      ...ADD, side: THREE.DoubleSide,
    })
    this.shock = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
    this.shock.frustumCulled = false
    this.shock.renderOrder = 28
    this.scene.add(this.shock)
    this.shock.visible = false
  }
  setShock(pos, normal, radius, intensity, maxR = 400) {
    this.shock.visible = intensity > 0.001
    if (!this.shock.visible) return
    this.shock.position.copy(pos)
    this.shock.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)
    this.shock.scale.setScalar(maxR * 2)
    const u = this.shock.material.uniforms
    u.uR.value = radius / maxR; u.uI.value = intensity; u.uW.value = 0.006 + 0.025 * radius / maxR
  }

  // ——— título ———
  async _title() {
    const W = 1920, H = 804
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const ctx = cv.getContext('2d')
    const fonts = [
      ['DJBrush', './fonts/MaShanZheng-dragon.woff2'],
      ['DJTitle', './fonts/Cinzel-title.woff2'],
    ]
    for (const [name, url] of fonts) {
      try { const f = new FontFace(name, `url(${url})`); await f.load(); document.fonts.add(f) } catch (e) { console.warn('fuente no disponible', url) }
    }
    ctx.clearRect(0, 0, W, H)
    // carácter 龙 (dragón) en pincel dorado
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const gold = ctx.createLinearGradient(0, 160, 0, 560)
    gold.addColorStop(0, '#fff1c4'); gold.addColorStop(0.45, '#e3b44f'); gold.addColorStop(1, '#8a5a12')
    ctx.save()
    ctx.shadowColor = 'rgba(255,190,80,0.55)'; ctx.shadowBlur = 40
    ctx.fillStyle = gold
    ctx.font = '420px DJBrush, serif'
    ctx.fillText('龙', W / 2, 330)
    ctx.restore()
    // sello rojo
    ctx.save()
    ctx.translate(W / 2 + 250, 470); ctx.rotate(-0.04)
    ctx.fillStyle = '#a8191a'; ctx.fillRect(-46, -46, 92, 92)
    ctx.fillStyle = '#f4e3c8'; ctx.font = '62px DJBrush, serif'; ctx.fillText('玉', 0, 4)
    ctx.restore()
    // título
    ctx.save()
    ctx.fillStyle = '#f3e7cf'
    ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18
    ctx.font = '600 92px DJTitle, serif'
    if ('letterSpacing' in ctx) ctx.letterSpacing = '18px'
    ctx.fillText('DUELO DE JADE', W / 2 + 9, 640)
    ctx.restore()
    this.titleTex = new THREE.CanvasTexture(cv)
    this.titleTex.colorSpace = THREE.NoColorSpace
    this.titleTex.flipY = false
    // el sombreado del grade asume RGB lineal: convertir aproximando con pow 2.2 en el shader no es necesario para texto
  }
}

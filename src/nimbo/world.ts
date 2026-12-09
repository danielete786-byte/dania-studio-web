// The exterior world: tower, Madrid around it, sky, post-processing and the render loop.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { HELICE, TowerParams, buildSkin, buildCrown, buildRibs, buildNeedle, buildPlates, buildCore, heightOf, crownHOf, radiusAt, facadePoint, twistAt } from './tower'
import { U, fogU, skyU, cloudU, facadeMaterial, crownMaterial, ribMaterial, metalMaterial, glowMaterial, skyMaterial, litMaterial, cloudMaterial } from './shaders'
import { buildCity, City, mulberry } from './city'
export { mulberry }

// ---------------------------------------------------------------- time of day
type Phase = {
  zenith: string; mid: string; horizon: string; glow: string; glowI: number; stars: number; fog: string; fogD: number
  el: number; az: number; sun: string; sunI: number; sky: string; skyI: number; gnd: string; disk: number
  night: number; clouds: number; cloudLit: string; cloudDark: string; city: string; bloomS: number; bloomT: number; exp: number
}
const PHASES: Phase[] = [
  // 0 · golden afternoon over Madrid
  { zenith: '#2f62a8', mid: '#86acd6', horizon: '#e6dccb', glow: '#ffd6a0', glowI: 0.5, stars: 0, fog: '#c9cfd2', fogD: 0.000125,
    el: 15, az: 122, sun: '#ffe6c4', sunI: 3.0, sky: '#9db8dc', skyI: 0.62, gnd: '#8c7a66', disk: 40,
    night: 0, clouds: 0.42, cloudLit: '#fff6ea', cloudDark: '#d9e0ea', city: '#000000', bloomS: 0.32, bloomT: 1.6, exp: 1.0 },
  // 1 · sunset
  { zenith: '#223f7c', mid: '#7a74a6', horizon: '#ffb57a', glow: '#ff8c42', glowI: 1.25, stars: 0, fog: '#c9a592', fogD: 0.00012,
    el: 2.2, az: 126, sun: '#ffa456', sunI: 2.3, sky: '#8088b6', skyI: 0.42, gnd: '#6e5040', disk: 22,
    night: 0.22, clouds: 0.6, cloudLit: '#ffb98a', cloudDark: '#6f5f84', city: '#000000', bloomS: 0.5, bloomT: 1.15, exp: 1.05 },
  // 2 · blue hour
  { zenith: '#0c1b4c', mid: '#2c3a84', horizon: '#ff8d63', glow: '#ff5f3c', glowI: 0.95, stars: 0.15, fog: '#463c64', fogD: 0.00012,
    el: -5, az: 130, sun: '#ff7a4a', sunI: 0, sky: '#3c4c90', skyI: 0.15, gnd: '#2a2030', disk: 0,
    night: 0.85, clouds: 0.42, cloudLit: '#ff8f72', cloudDark: '#272a52', city: '#3a1c0c', bloomS: 0.68, bloomT: 1.0, exp: 1.08 },
  // 3 · night
  { zenith: '#02061a', mid: '#091236', horizon: '#33264a', glow: '#ff5a3a', glowI: 0.1, stars: 1, fog: '#1a1830', fogD: 0.00013,
    el: -22, az: 135, sun: '#6f86c8', sunI: 0, sky: '#2c2c58', skyI: 0.1, gnd: '#2a1a10', disk: 0,
    night: 1, clouds: 0.18, cloudLit: '#4f4258', cloudDark: '#0c0e1e', city: '#4a2410', bloomS: 0.74, bloomT: 1.0, exp: 1.1 },
  // 4 · dawn above the clouds
  { zenith: '#13245e', mid: '#4b4a9a', horizon: '#ffa070', glow: '#ffb27a', glowI: 1.5, stars: 0.08, fog: '#5c4a72', fogD: 0.00016,
    el: 1.2, az: 100, sun: '#ffb37a', sunI: 1.7, sky: '#5c66aa', skyI: 0.3, gnd: '#3a2a30', disk: 16,
    night: 0.55, clouds: 0.3, cloudLit: '#ffc29a', cloudDark: '#4a3e6e', city: '#1a0c06', bloomS: 0.62, bloomT: 1.05, exp: 1.05 },
]
const C = (h: string) => new THREE.Color(h)
const PH = PHASES.map(p => ({
  ...p, cz: C(p.zenith), cm: C(p.mid), ch: C(p.horizon), cg: C(p.glow), cf: C(p.fog),
  cs: C(p.sun).multiplyScalar(p.sunI), ck: C(p.sky).multiplyScalar(p.skyI), cn: C(p.gnd).multiplyScalar(p.skyI * 0.6),
  cd: C(p.sun).multiplyScalar(p.disk), cl: C(p.cloudLit), cdk: C(p.cloudDark), cc: C(p.city),
}))

export interface CamState { px: number; py: number; pz: number; tx: number; ty: number; tz: number; fov: number; shift: number; shiftY: number }

export class World {
  renderer: THREE.WebGLRenderer
  scene = new THREE.Scene()
  camera: THREE.PerspectiveCamera
  composer: EffectComposer
  bloom: UnrealBloomPass
  finish: ShaderPass
  renderPass: RenderPass
  params: TowerParams = HELICE
  H = heightOf(HELICE)
  tower = new THREE.Group()       // rotates on itself
  top = new THREE.Group()         // crown + needle, lifts in the exploded view
  structure = new THREE.Group()   // core + floor plates
  beacon!: THREE.Mesh
  printer!: THREE.Mesh
  skin!: THREE.Mesh
  facade!: THREE.ShaderMaterial
  city!: City
  cubeRT: THREE.WebGLCubeRenderTarget
  cubeCam: THREE.CubeCamera
  private envDummy: THREE.WebGLCubeRenderTarget   // bound while capturing, so no material samples the cube being drawn
  cam: CamState = { px: 600, py: 160, pz: 980, tx: 0, ty: 300, tz: 0, fov: 38, shift: 0, shiftY: 0 }
  mouse = new THREE.Vector2(); mouseS = new THREE.Vector2()
  phase = 0; private phaseApplied = -1; private envPhase = -1
  towerSpin = 0; autoSpin = 0; parallax = 1
  bloomBase = 0.4
  activeScene: THREE.Scene
  activeCamera: THREE.PerspectiveCamera
  dprCap: number
  private frames = 0; private envDirty = true; private slow = 0
  private tvNight: THREE.Mesh[] = []
  onBeforeRender: ((dt: number) => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    const mobile = matchMedia('(max-width: 820px)').matches
    this.dprCap = mobile ? 1.5 : 1.75
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.dprCap))
    this.renderer.toneMapping = THREE.AgXToneMapping
    this.renderer.toneMappingExposure = 1.0
    this.camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 1, 40000)
    this.camera.layers.enable(1)   // trees and traffic live on layer 1 (left out of the reflection cube)
    this.activeScene = this.scene; this.activeCamera = this.camera
    this.scene.fog = new THREE.FogExp2(0x9fb3c8, 0.00014)

    // environment cube for glass reflections (captured without the tower)
    this.cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
    this.cubeCam = new THREE.CubeCamera(5, 40000, this.cubeRT)
    this.cubeCam.position.set(0, 320, 0)
    this.envDummy = new THREE.WebGLCubeRenderTarget(4)
    this.envDummy.clear(this.renderer, true, true, true)

    this.buildSky()
    this.city = buildCity(this.scene, { mobile, env: this.cubeRT.texture })
    for (const e of this.city.extras) if (e.userData.night) this.tvNight.push(...e.userData.night)
    this.buildTower(); this.buildStructure(); this.buildClouds()

    // post-processing
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2())
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4 })
    this.composer = new EffectComposer(this.renderer, rt)
    this.renderPass = new RenderPass(this.scene, this.camera)
    this.composer.addPass(this.renderPass)
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.4, 0.45, 1.2)
    this.composer.addPass(this.bloom)
    this.finish = new ShaderPass(FinishShader)
    this.composer.addPass(this.finish)
    this.composer.addPass(new OutputPass())

    addEventListener('pointermove', e => { this.mouse.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) })
    addEventListener('resize', () => this.resize())
    this.resize()
    this.setPhase(0, true)
  }

  // ------------------------------------------------------------ builders
  private buildSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(30000, 48, 24), skyMaterial())
    sky.frustumCulled = false; sky.renderOrder = -10
    this.scene.add(sky)
  }

  /** Two decks of clouds for the finale, invisible until `clouds` > 0 and the camera is above them. */
  readonly deckY = 440
  private buildClouds() {
    const g = new THREE.PlaneGeometry(26000, 26000); g.rotateX(-Math.PI / 2)
    ;[[0, 0.62, 0], [1, 0.34, 46]].forEach(([seed, cover, dy]) => {
      const c = new THREE.Mesh(g, cloudMaterial(seed, cover, this.deckY + dy))
      c.position.y = this.deckY + dy; c.renderOrder = 4 + seed; c.frustumCulled = false
      this.scene.add(c)
    })
  }
  set clouds(v: number) { cloudU.uClouds.value = v }

  private crown!: THREE.Mesh
  private ribs!: THREE.Mesh
  private needle!: THREE.Mesh
  ribMat!: THREE.ShaderMaterial

  private buildTower() {
    const p = this.params, env = this.cubeRT.texture
    this.facade = facadeMaterial({ floors: p.floors, bays: p.bays, floorH: p.floorH, env })
    this.skin = new THREE.Mesh(buildSkin(p), this.facade)
    this.skin.renderOrder = 2
    this.ribMat = ribMaterial(env)
    this.ribs = new THREE.Mesh(buildRibs(p), this.ribMat)
    this.crown = new THREE.Mesh(buildCrown(p), crownMaterial(env))
    this.needle = new THREE.Mesh(buildNeedle(p), metalMaterial(env, { glow: 1.1 }))
    this.beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), glowMaterial('#ff2a1a', 0))
    this.top.add(this.crown, this.needle, this.beacon)
    this.tower.add(this.skin, this.ribs, this.top)
    this.applyParams(p)
    // robotic printer ring (construction chapter)
    this.printer = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 160), glowMaterial('#ffd8a0', 9))
    this.printer.rotation.x = Math.PI / 2; this.printer.visible = false
    this.tower.add(this.printer)
    this.scene.add(this.tower)
  }

  /** Rebuild the tower for a new set of parameters (used by the configurator). */
  applyParams(p: TowerParams) {
    this.params = p; this.H = heightOf(p)
    const H = this.H, Hc = crownHOf(p)
    const swap = (m: THREE.Mesh, g: THREE.BufferGeometry) => { m.geometry.dispose(); m.geometry = g }
    swap(this.skin, buildSkin(p))
    const u = this.facade.uniforms
    u.uFloors.value = p.floors; u.uBays.value = p.bays; u.uFloorH.value = p.floorH
    swap(this.ribs, buildRibs(p)); this.ribMat.uniforms.uFloorH.value = p.floorH
    swap(this.crown, buildCrown(p))
    swap(this.needle, buildNeedle(p))
    this.beacon.position.y = H + Hc + p.spire + 0.6
    U.uTwH.value = H; U.uTwR.value = p.rBase; U.uTwC.value = Hc; U.uTwN.value = p.spire
  }

  private buildStructure() {
    const p = this.params
    const paint = (g: THREE.BufferGeometry, hex: string) => {
      const n = g.getAttribute('position').count, c = new THREE.Color(hex), a = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g
    }
    const mat = litMaterial({ rim: 0, build: true })
    const { geometry, matrices } = buildPlates(p, 2)
    const plates = new THREE.InstancedMesh(paint(geometry, '#e9ecef'), mat, matrices.length)
    matrices.forEach((m, i) => plates.setMatrixAt(i, m))
    const core = new THREE.Mesh(paint(buildCore(p), '#cfd4da'), mat)
    this.structure.add(plates, core)
    this.structure.userData.mat = mat
    this.structure.visible = false
    this.tower.add(this.structure)
  }

  // ------------------------------------------------------------ anchors used by the DOM labels
  anchor(name: 'core' | 'panel' | 'rib' | 'slab' | 'crown' | 'base', out = new THREE.Vector3()) {
    const p = this.params, H = this.H, e = U.uExplode.value, sec = (Math.PI * 2) / p.lobes
    switch (name) {
      case 'core': out.set(0, H * 0.72, 0); break
      case 'panel': {
        const t = 0.5, th = 1.5 * sec, a = th + twistAt(p, t)
        facadePoint(p, th, t, 0, out).add(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar((30 + 26 * t) * e))
        break
      }
      case 'rib': {
        const t = 0.3, th = 2 * sec, a = th + twistAt(p, t)
        facadePoint(p, th, t, 1.5, out).add(new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(70 * e))
        break
      }
      case 'slab': facadePoint(p, 0.5 * sec, 0.16, -5, out); break
      case 'crown': out.set(0, H + crownHOf(p) * 0.4 + 60 * e, 0); break
      case 'base': out.set(0, 10, 0); break
    }
    return out.applyMatrix4(this.tower.matrixWorld)
  }

  /** World position + outward normal of a window bay (used to fly into the building). */
  windowFrame(floor: number, th: number) {
    const p = this.params, t = (floor + 0.5) / p.floors
    const pos = facadePoint(p, th, t, 0)
    const a = facadePoint(p, th - 0.002, t), b = facadePoint(p, th + 0.002, t)
    const tan = b.sub(a).normalize()
    const n = new THREE.Vector3(-tan.z, 0, tan.x).normalize()
    if (n.dot(new THREE.Vector3(pos.x, 0, pos.z)) < 0) n.negate()
    return { pos: pos.applyMatrix4(this.tower.matrixWorld), normal: n.transformDirection(this.tower.matrixWorld) }
  }

  // ------------------------------------------------------------ time of day
  setPhase(ph: number, force = false) {
    this.phase = ph
    if (!force && Math.abs(ph - this.phaseApplied) < 0.002) return
    this.phaseApplied = ph
    const i = Math.max(0, Math.min(Math.floor(ph), PH.length - 2)), f = THREE.MathUtils.smoothstep(ph - i, 0, 1)
    const a = PH[i], b = PH[i + 1]
    const L = (x: number, y: number) => x + (y - x) * f
    skyU.uZenith.value.copy(a.cz).lerp(b.cz, f); skyU.uMid.value.copy(a.cm).lerp(b.cm, f)
    skyU.uHorizon.value.copy(a.ch).lerp(b.ch, f); skyU.uGlow.value.copy(a.cg).lerp(b.cg, f)
    skyU.uGlowI.value = L(a.glowI, b.glowI); skyU.uStars.value = L(a.stars, b.stars)
    skyU.uCloudAmt.value = L(a.clouds, b.clouds)
    skyU.uCloudLit.value.copy(a.cl).lerp(b.cl, f); skyU.uCloudDark.value.copy(a.cdk).lerp(b.cdk, f)
    skyU.uCityGlow.value.copy(a.cc).lerp(b.cc, f)
    skyU.uSunDisk.value.copy(a.cd).lerp(b.cd, f)
    fogU.fogColor.value.copy(a.cf).lerp(b.cf, f)
    const fog = this.scene.fog as THREE.FogExp2
    fog.color.copy(fogU.fogColor.value); fog.density = L(a.fogD, b.fogD)
    const el = THREE.MathUtils.degToRad(L(a.el, b.el)), az = THREE.MathUtils.degToRad(L(a.az, b.az))
    U.uSunDir.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az))
    U.uSunCol.value.copy(a.cs).lerp(b.cs, f)
    U.uSkyCol.value.copy(a.ck).lerp(b.ck, f)
    U.uGndCol.value.copy(a.cn).lerp(b.cn, f)
    U.uNight.value = L(a.night, b.night)
    this.bloomBase = L(a.bloomS, b.bloomS)
    this.bloom.threshold = L(a.bloomT, b.bloomT)
    this.renderer.toneMappingExposure = L(a.exp, b.exp)
    if (force || Math.abs(ph - this.envPhase) > 0.03) { this.envDirty = true; this.envPhase = ph }
  }

  setXray(x: number) {
    U.uXray.value = x
    this.facade.depthWrite = x < 0.05
    this.syncStructure()
  }
  setExplode(x: number) {
    U.uExplode.value = x
    this.top.position.y = 60 * x
    this.syncStructure()
  }
  setBuild(t: number) {  // 0 → nothing built, 1 → complete
    const y = t >= 1 ? 99999 : t * (this.H + crownHOf(this.params) + this.params.spire)
    U.uBuildY.value = y
    this.printer.visible = t > 0 && t < 1
    if (this.printer.visible) {
      const r = radiusAt(this.params, Math.min(1, y / this.H)) * 1.22
      this.printer.position.y = y; this.printer.scale.setScalar(Math.max(r * (y > this.H ? 0.6 : 1), 6))
    }
    this.syncStructure()
  }
  private syncStructure() {
    const x = U.uXray.value, e = U.uExplode.value
    this.structure.visible = x > 0.01 || e > 0.01 || U.uBuildY.value < 9999
    ;(this.structure.userData.mat as THREE.ShaderMaterial).uniforms.uRim.value = Math.max(x, e) * 0.5
  }

  resize() {
    const w = innerWidth, h = innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix()
    this.composer?.setPixelRatio(this.renderer.getPixelRatio())
    this.composer?.setSize(w, h)
    this.onResize?.()
  }
  onResize: (() => void) | null = null

  // ------------------------------------------------------------ frame
  update(dt: number, t: number) {
    U.uTime.value = t
    this.mouseS.lerp(this.mouse, 1 - Math.exp(-dt * 3))
    this.autoSpin += dt * 0.045
    this.tower.rotation.y = this.towerSpin + this.autoSpin
    const n = U.uNight.value, blink = Math.sin(t * 2.6) > 0.82
    ;(this.beacon.material as THREE.ShaderMaterial).uniforms.uI.value = (blink ? 30 : 0.6) * Math.min(1, U.uLed.value * 2) * (0.3 + 0.7 * n)
    if (this.tvNight.length) {
      ;(this.tvNight[0].material as THREE.ShaderMaterial).uniforms.uI.value = 1.6 * n
      ;(this.tvNight[1].material as THREE.ShaderMaterial).uniforms.uI.value = (Math.sin(t * 2.1 + 1) > 0.6 ? 14 : 0.4) * (0.2 + 0.8 * n)
    }
    const c = this.cam, cam = this.camera
    const par = (1 - U.uXray.value * 0.5) * this.parallax
    cam.position.set(c.px + this.mouseS.x * 14 * par, c.py - this.mouseS.y * 8 * par, c.pz)
    cam.lookAt(c.tx, c.ty, c.tz)
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix() }
    const W = innerWidth, Hh = innerHeight
    if (Math.abs(c.shift) > 1e-4 || Math.abs(c.shiftY) > 1e-4) cam.setViewOffset(W, Hh, -c.shift * W, -c.shiftY * Hh, W, Hh)
    else if (cam.view && cam.view.enabled) cam.clearViewOffset()
    const dTower = Math.max(1, Math.hypot(cam.position.x, cam.position.z) - 60)
    const near = THREE.MathUtils.clamp(dTower * 0.02, 0.05, 2)
    if (Math.abs(cam.near - near) > 0.01) { cam.near = near; cam.updateProjectionMatrix() }
  }

  render() {
    this.frames++
    if (this.activeScene === this.scene && this.envDirty && this.frames % 12 === 0) {
      const cu = (this.city.buildings.material as THREE.ShaderMaterial).uniforms.uEnv
      this.tower.visible = false; cu.value = this.envDummy.texture
      this.cubeCam.update(this.renderer, this.scene)
      this.tower.visible = true; cu.value = this.cubeRT.texture
      this.envDirty = false
    }
    this.renderPass.scene = this.activeScene; this.renderPass.camera = this.activeCamera
    this.composer.render()
  }

  /** Lower resolution when frames are slow. */
  adapt(dt: number) {
    if (dt > 1 / 38) this.slow++; else this.slow = Math.max(0, this.slow - 1)
    if (this.slow > 40) {
      const pr = this.renderer.getPixelRatio()
      if (pr > 0.75) { this.renderer.setPixelRatio(Math.max(0.75, pr - 0.15)); this.resize() }
      this.slow = 0
    }
  }
}

// ---------------------------------------------------------------- final grade: vignette, grain, flash, chroma
export const FinishShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: U.uTime, uFlash: { value: 0 }, uVig: { value: 0.3 },
    uGrain: { value: 0.025 }, uChroma: { value: 0.00035 }, uSat: { value: 1.08 }, uFade: { value: 0 }, uMist: { value: 0 },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uFlash, uVig, uGrain, uChroma, uSat, uFade, uMist; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 0.7) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5; float r2 = dot(d, d);
      float ca = uChroma * (1.0 + uFlash * 14.0);
      vec2 zoom = d * (1.0 - uFlash * 0.06) + 0.5;
      vec3 c;
      c.r = texture2D(tDiffuse, zoom + d * ca * 8.0).r;
      c.g = texture2D(tDiffuse, zoom).g;
      c.b = texture2D(tDiffuse, zoom - d * ca * 8.0).b;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uSat);
      c *= 1.0 - uVig * smoothstep(0.08, 0.6, r2);
      c += (rnd(vUv * 900.0) - 0.5) * uGrain * (0.4 + l);
      c = mix(c, vec3(1.0, 0.96, 0.92) * 6.0, uFlash * uFlash);
      c = mix(c, vec3(0.95, 0.82, 0.86) * (0.9 + 0.25 * vUv.y), uMist);
      c *= 1.0 - uFade;
      gl_FragColor = vec4(c, 1.0);
    }`,
}

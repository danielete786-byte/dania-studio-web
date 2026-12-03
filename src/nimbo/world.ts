// The exterior world: tower, city, sky, post-processing and the render loop.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { HELICE, TowerParams, buildSkin, buildRoof, buildHelices, buildSlabs, buildDiagrid, buildCore, heightOf, radiusAt, facadePoint } from './tower'
import { U, fogU, skyU, cloudU, facadeMaterial, ledMaterial, glowMaterial, skyMaterial, cityMaterial, groundMaterial, trafficMaterial, holoMaterial, cloudMaterial } from './shaders'

// ---------------------------------------------------------------- time-of-day palettes
type Pal = { zenith: string; mid: string; horizon: string; glow: string; glowI: number; stars: number; fog: string; fogD: number; ledA: string; ledB: string; night: number }
const PALETTES: Pal[] = [
  // 0 · blue hour
  { zenith: '#0a1645', mid: '#33287a', horizon: '#ff7d52', glow: '#ff4f2e', glowI: 1.25, stars: 0.25, fog: '#3a2448', fogD: 0.00019, ledA: '#7ef4ff', ledB: '#ffc46b', night: 0.25 },
  // 1 · deep night
  { zenith: '#02051a', mid: '#0b1040', horizon: '#3d1a4f', glow: '#ff3d86', glowI: 0.35, stars: 1.0, fog: '#170d2b', fogD: 0.00021, ledA: '#a98bff', ledB: '#ff5fa8', night: 1.0 },
  // 2 · dawn
  { zenith: '#0c1850', mid: '#3d3a92', horizon: '#ff9468', glow: '#ffb27a', glowI: 1.5, stars: 0.12, fog: '#4a3868', fogD: 0.00017, ledA: '#ffd27a', ledB: '#9ff3ff', night: 0.45 },
]
const C = (h: string) => new THREE.Color(h)
const PAL = PALETTES.map(p => ({ ...p, cz: C(p.zenith), cm: C(p.mid), ch: C(p.horizon), cg: C(p.glow), cf: C(p.fog), ca: C(p.ledA), cb: C(p.ledB) }))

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
  structure = new THREE.Group()
  crown = new THREE.Group()
  halo!: THREE.Mesh
  halo2!: THREE.Mesh
  beacon!: THREE.Mesh
  printer!: THREE.Mesh
  skin!: THREE.Mesh
  facade!: THREE.ShaderMaterial
  cubeRT: THREE.WebGLCubeRenderTarget
  cubeCam: THREE.CubeCamera
  cam: CamState = { px: 600, py: 160, pz: 980, tx: 0, ty: 300, tz: 0, fov: 38, shift: 0, shiftY: 0 }
  mouse = new THREE.Vector2(); mouseS = new THREE.Vector2()
  phase = 0; private phaseApplied = -1
  towerSpin = 0; autoSpin = 0; parallax = 1
  activeScene: THREE.Scene
  activeCamera: THREE.PerspectiveCamera
  dprCap: number
  private frames = 0; private envDirty = true; private slow = 0
  onBeforeRender: ((dt: number) => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    const mobile = matchMedia('(max-width: 820px)').matches
    this.dprCap = mobile ? 1.5 : 1.75
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.dprCap))
    this.renderer.toneMapping = THREE.AgXToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 1, 40000)
    this.activeScene = this.scene; this.activeCamera = this.camera
    this.scene.fog = new THREE.FogExp2(0x150d24, 0.0002)

    // environment cube for glass reflections (captured without the tower)
    this.cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
    this.cubeCam = new THREE.CubeCamera(5, 40000, this.cubeRT)
    this.cubeCam.position.set(0, 320, 0)

    this.buildSky(); this.buildCity(); this.buildTower(); this.buildStructure(); this.buildClouds()
    this.scene.add(new THREE.HemisphereLight(0x5a6aa8, 0x1a1020, 0.6))

    // post-processing
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2())
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4 })
    this.composer = new EffectComposer(this.renderer, rt)
    this.renderPass = new RenderPass(this.scene, this.camera)
    this.composer.addPass(this.renderPass)
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.7, 0.42, 1.0)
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
  readonly deckY = 430
  private buildClouds() {
    const g = new THREE.PlaneGeometry(26000, 26000); g.rotateX(-Math.PI / 2)
    ;[[0, 0.62, 0], [1, 0.34, 46]].forEach(([seed, cover, dy]) => {
      const c = new THREE.Mesh(g, cloudMaterial(seed, cover, this.deckY + dy))
      c.position.y = this.deckY + dy; c.renderOrder = 4 + seed; c.frustumCulled = false
      this.scene.add(c)
    })
  }
  set clouds(v: number) { cloudU.uClouds.value = v }

  private buildCity() {
    const rnd = mulberry(7)
    const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0)
    const mats: THREE.Matrix4[] = [], rands: number[] = []
    const m = new THREE.Matrix4(), BLOCK = 140, STREET = 22, R = 4300
    const nb = Math.ceil(R / BLOCK)
    for (let i = -nb; i <= nb; i++) for (let j = -nb; j <= nb; j++) {
      const cx = i * BLOCK + BLOCK / 2, cz = j * BLOCK + BLOCK / 2, d = Math.hypot(cx, cz)
      if (d > R || d < 200) continue
      if (rnd() < 0.05) continue
      const inner = BLOCK - STREET, nx = 1 + Math.floor(rnd() * 3), nz = 1 + Math.floor(rnd() * 3)
      const k = Math.exp(-d / 1500)
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        if (rnd() < 0.07) continue
        const lw = inner / nx, lh = inner / nz
        const sx = lw * (0.6 + rnd() * 0.32), sz = lh * (0.6 + rnd() * 0.32)
        let h = (9 + rnd() * 34) * (0.55 + 1.1 * k) * (0.6 + rnd() * 0.7)
        if (rnd() < 0.035 * (0.4 + 1.5 * k) && d > 420) h = 70 + rnd() * 110 * (0.5 + k)
        m.makeScale(sx, h, sz).setPosition(cx - inner / 2 + lw * (a + 0.5), 0, cz - inner / 2 + lh * (b + 0.5))
        mats.push(m.clone()); rands.push(rnd())
      }
    }
    // a few neighbouring supertalls to frame the skyline
    const towers = [[-1900, -1300, 330], [1500, -2100, 280], [-2500, 600, 380], [2300, 1200, 300], [700, 2600, 260], [-1300, 2200, 240], [2800, -500, 350], [-2900, -1900, 270]]
    for (const [x, z, h] of towers) { m.makeScale(48 + rnd() * 20, h, 48 + rnd() * 20).setPosition(x, 0, z); mats.push(m.clone()); rands.push(0.945 + rnd() * 0.05) }
    const inst = new THREE.InstancedMesh(box, cityMaterial(), mats.length)
    mats.forEach((mm, i) => inst.setMatrixAt(i, mm))
    box.setAttribute('aRand', new THREE.InstancedBufferAttribute(new Float32Array(rands), 1))
    inst.frustumCulled = false
    this.scene.add(inst)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), groundMaterial())
    ground.rotation.x = -Math.PI / 2; this.scene.add(ground)

    // traffic on every second street
    const cars: number[] = [], lens: number[] = [], cols: number[] = []
    for (let axis = 0; axis < 2; axis++) for (let i = -14; i <= 14; i++) {
      const lane = i * BLOCK * 2, L = 2 * Math.sqrt(Math.max(0, 3600 ** 2 - lane * lane))
      if (L < 400) continue
      for (const dir of [1, -1]) for (let c = 0; c < 18; c++) {
        cars.push(rnd() * L, dir * (14 + rnd() * 10), axis, lane + dir * 4)
        lens.push(L); cols.push(dir > 0 ? 1 : 0)
      }
    }
    const tg = new THREE.BufferGeometry()
    tg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(lens.length * 3), 3))
    tg.setAttribute('aCar', new THREE.Float32BufferAttribute(cars, 4))
    tg.setAttribute('aLen', new THREE.Float32BufferAttribute(lens, 1))
    tg.setAttribute('aCol', new THREE.Float32BufferAttribute(cols, 1))
    const traffic = new THREE.Points(tg, trafficMaterial()); traffic.frustumCulled = false
    this.scene.add(traffic)
  }

  private roof!: THREE.Mesh
  private helixMeshes: THREE.Mesh[] = []
  private led = ledMaterial()
  private mast!: THREE.Mesh

  private buildTower() {
    const p = this.params
    this.facade = facadeMaterial({ floors: p.floors, bays: p.bays, floorH: p.floorH, env: this.cubeRT.texture })
    this.skin = new THREE.Mesh(buildSkin(p), this.facade)
    this.skin.renderOrder = 2
    this.roof = new THREE.Mesh(buildRoof(p), glowMaterial('#ffcf8f', 1.3))
    this.tower.add(this.skin, this.roof)
    this.halo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.026, 12, 220), glowMaterial('#ffc46b', 0))
    this.halo2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0068, 8, 220), glowMaterial('#9ff3ff', 0))
    this.mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 96, 12), new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.9, roughness: 0.35, envMap: this.cubeRT.texture }))
    this.beacon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), glowMaterial('#ff2a1a', 0))
    this.crown.add(this.halo, this.halo2, this.mast, this.beacon)
    this.tower.add(this.crown)
    this.applyParams(p)
    // podium: a low glass lens around the base
    const prof: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) { const s = i / 24; prof.push(new THREE.Vector2(95 - 50 * Math.pow(s, 1.8), 22 * Math.sin(s * Math.PI / 2))) }
    const pod = new THREE.Mesh(new THREE.LatheGeometry(prof, 160), podiumMaterial(this.cubeRT.texture))
    this.tower.add(pod)
    // robotic printer ring (structure chapter)
    this.printer = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 160), glowMaterial('#ffd8a0', 9))
    this.printer.rotation.x = Math.PI / 2; this.printer.visible = false
    this.tower.add(this.printer)
    this.scene.add(this.tower)
  }

  /** Rebuild the tower for a new set of parameters (used by the configurator). */
  applyParams(p: TowerParams) {
    this.params = p; this.H = heightOf(p)
    const H = this.H, rTop = radiusAt(p, 1)
    this.skin.geometry.dispose(); this.skin.geometry = buildSkin(p)
    const u = this.facade.uniforms
    u.uFloors.value = p.floors; u.uBays.value = p.bays; u.uFloorH.value = p.floorH
    this.roof.geometry.dispose(); this.roof.geometry = buildRoof(p)
    for (const m of this.helixMeshes) { this.tower.remove(m); m.geometry.dispose() }
    this.helixMeshes = buildHelices(p).map(g => new THREE.Mesh(g, this.led))
    this.tower.add(...this.helixMeshes)
    this.halo.scale.setScalar(rTop * 1.62); this.halo.rotation.set(Math.PI / 2 - 0.1, 0, 0); this.halo.position.y = H + 18
    this.halo2.scale.setScalar(rTop * 2.05); this.halo2.rotation.set(Math.PI / 2 + 0.07, 0, 0); this.halo2.position.y = H + 31
    this.mast.position.y = H + 48; this.beacon.position.y = H + 97
  }

  private buildStructure() {
    const p = this.params, H = this.H
    const lineMat = (c: THREE.Color, o: number) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: true })
    const slabs = new THREE.LineSegments(buildSlabs(p), lineMat(new THREE.Color(0.25, 0.75, 1.1), 0.55)); this.structure.add(slabs)
    const core = new THREE.Mesh(buildCore(p), holoMaterial('#ffb35c', 0.32)); this.structure.add(core)
    const grid = new THREE.LineSegments(buildDiagrid(p), lineMat(new THREE.Color(0.45, 1.25, 1.7), 0.7))
    this.structure.add(grid)
    const tmd = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 20), glowMaterial('#ffb84d', 1.6)); tmd.position.y = H - 26
    this.structure.add(tmd)
    this.structure.visible = false
    this.tower.add(this.structure)
  }

  // ------------------------------------------------------------ anchors used by the DOM labels
  anchor(name: 'core' | 'diagrid' | 'tmd' | 'slab' | 'crown' | 'helix' | 'lobby' | 'base', out = new THREE.Vector3()) {
    const p = this.params, H = this.H
    switch (name) {
      case 'core': out.set(0, H * 0.34, 0); break
      case 'tmd': out.set(0, H - 26, 0); break
      case 'diagrid': facadePoint(p, 0.9, 0.58, 0.4, out); break
      case 'slab': facadePoint(p, 2.2, 0.2, 0, out); break
      case 'crown': out.set(0, H + 18, 0); break
      case 'helix': facadePoint(p, 0, 0.42, 0.9, out); break
      case 'lobby': facadePoint(p, 1.4, 90 / 148, 0, out); break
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

  // ------------------------------------------------------------ phases (sky + LEDs)
  setPhase(ph: number, force = false) {
    this.phase = ph
    if (!force && Math.abs(ph - this.phaseApplied) < 0.002) return
    this.phaseApplied = ph
    const i = Math.min(Math.floor(ph), PAL.length - 2), f = THREE.MathUtils.smoothstep(ph - i, 0, 1)
    const a = PAL[i], b = PAL[i + 1]
    skyU.uZenith.value.copy(a.cz).lerp(b.cz, f); skyU.uMid.value.copy(a.cm).lerp(b.cm, f)
    skyU.uHorizon.value.copy(a.ch).lerp(b.ch, f); skyU.uGlow.value.copy(a.cg).lerp(b.cg, f)
    skyU.uGlowI.value = THREE.MathUtils.lerp(a.glowI, b.glowI, f); skyU.uStars.value = THREE.MathUtils.lerp(a.stars, b.stars, f)
    fogU.fogColor.value.copy(a.cf).lerp(b.cf, f)
    ;(this.scene.fog as THREE.FogExp2).color.copy(fogU.fogColor.value)
    ;(this.scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(a.fogD, b.fogD, f)
    U.uLedA.value.copy(a.ca).lerp(b.ca, f); U.uLedB.value.copy(a.cb).lerp(b.cb, f)
    U.uNight.value = THREE.MathUtils.lerp(a.night, b.night, f)
    // the sun sets behind the tower and rises on the opposite side
    skyU.uSunDir.value.set(ph < 1.5 ? -0.55 : 0.98, 0, ph < 1.5 ? -0.84 : -0.18)
    ;(this.halo2.material as THREE.ShaderMaterial).uniforms.uColor.value.copy(U.uLedA.value)
    this.envDirty = true
  }

  setXray(x: number) {
    U.uXray.value = x
    this.structure.visible = x > 0.01 || U.uBuildY.value < this.H + 1
    this.facade.depthWrite = x < 0.05
  }
  setBuild(t: number) {  // 0 → nothing built, 1 → complete
    const y = t >= 1 ? 99999 : t * this.H
    U.uBuildY.value = y
    this.printer.visible = t > 0 && t < 1
    if (this.printer.visible) {
      const r = radiusAt(this.params, t) * 1.16
      this.printer.position.y = y; this.printer.scale.setScalar(r)
    }
    this.structure.visible = U.uXray.value > 0.01 || t < 1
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
    this.halo.rotation.z += dt * 0.12; this.halo2.rotation.z -= dt * 0.07
    ;(this.beacon.material as THREE.ShaderMaterial).uniforms.uI.value = (Math.sin(t * 2.6) > 0.82 ? 30 : 0.5) * Math.min(1, U.uLed.value * 2)
    const c = this.cam, cam = this.camera
    const par = (1 - U.uXray.value * 0.5) * this.parallax
    cam.position.set(c.px + this.mouseS.x * 14 * par, c.py - this.mouseS.y * 8 * par, c.pz)
    cam.lookAt(c.tx, c.ty, c.tz)
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix() }
    const W = innerWidth, Hh = innerHeight
    if (Math.abs(c.shift) > 1e-4 || Math.abs(c.shiftY) > 1e-4) cam.setViewOffset(W, Hh, -c.shift * W, -c.shiftY * Hh, W, Hh)
    else if (cam.view && cam.view.enabled) cam.clearViewOffset()
    const dTower = Math.max(1, Math.hypot(cam.position.x, cam.position.z) - 40)
    const near = THREE.MathUtils.clamp(dTower * 0.02, 0.05, 2)
    if (Math.abs(cam.near - near) > 0.01) { cam.near = near; cam.updateProjectionMatrix() }
  }

  render() {
    this.frames++
    if (this.activeScene === this.scene && this.envDirty && this.frames % 12 === 0) {
      this.tower.visible = false; this.cubeCam.update(this.renderer, this.scene); this.tower.visible = true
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

// ---------------------------------------------------------------- podium material (dark glass + warm bands)
function podiumMaterial(env: THREE.Texture) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: { ...fogU, ...U, uEnv: { value: env } },
    vertexShader: /* glsl */`
      varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; vN = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform samplerCube uEnv; uniform float uIgnite; uniform vec3 uWarm, uLedA;
      varying vec3 vWP; varying vec3 vN; varying vec2 vUv;
      #include <common>
      #include <fog_pars_fragment>
      void main(){
        vec3 V = normalize(vWP - cameraPosition); vec3 N = normalize(vN);
        float F = 0.05 + 0.95 * pow(1.0 - clamp(dot(-V, N), 0.0, 1.0), 5.0);
        vec3 env = textureCube(uEnv, reflect(V, N)).rgb;
        float band = smoothstep(0.08, 0.0, abs(fract(vWP.y / 5.5) - 0.55));
        float mull = smoothstep(0.06, 0.0, abs(fract(vUv.x * 160.0) - 0.5) - 0.44);
        vec3 col = uWarm * (0.55 + band * 1.6) * smoothstep(0.0, 0.3, uIgnite) * (1.0 - mull * 0.85) * (1.0 - F) + env * F;
        col += uLedA * smoothstep(0.5, 0.0, vWP.y) * 2.0 * uIgnite;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  })
}

// ---------------------------------------------------------------- final grade: vignette, grain, flash, chroma
export const FinishShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: U.uTime, uFlash: { value: 0 }, uVig: { value: 0.32 },
    uGrain: { value: 0.03 }, uChroma: { value: 0.00035 }, uSat: { value: 1.12 }, uFade: { value: 0 }, uMist: { value: 0 },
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

export function mulberry(a: number) {
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
}

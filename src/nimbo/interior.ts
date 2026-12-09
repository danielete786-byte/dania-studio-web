// Planta 87: the photoreal office (Cycles panorama) mapped on a depth-displaced sphere,
// plus a live hologram of the tower standing on the desk projector.
import * as THREE from 'three'
import { HELICE, buildSkin, buildCrown, buildRibs, buildNeedle } from './tower'
import { holoMaterial, U } from './shaders'
import { mulberry } from './city'

// Directions are measured from the panorama camera (Blender → three: x, z, -y).
export const SPOTS = {
  screen: new THREE.Vector3(0, 0.32, 5.21),
  holo: new THREE.Vector3(0, -0.55, -3.1),
  windows: new THREE.Vector3(0.6, 0.2, -8.2),
  green: new THREE.Vector3(-9.4, 0.3, 5.2),
  halo: new THREE.Vector3(0, 1.6, -3.1),
  meeting: new THREE.Vector3(9.4, -0.1, 3.1),
  lounge: new THREE.Vector3(-7.6, -0.9, -2.3),
}

export class Interior {
  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(70, 1, 0.05, 400)
  sphere: THREE.Mesh
  holo = new THREE.Group()
  mat: THREE.ShaderMaterial
  yaw = Math.PI; pitch = 0; dolly = 0; fov = 70
  ready = false
  private mouse = new THREE.Vector2(); private mouseS = new THREE.Vector2()

  constructor() {
    const LAT = THREE.MathUtils.degToRad(55)
    const geo = new THREE.SphereGeometry(1, 384, 160, 0, Math.PI * 2, Math.PI / 2 - LAT, LAT * 2)
    geo.scale(-1, 1, 1)
    this.mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, depthWrite: true,
      uniforms: { tPano: { value: null }, tDepth: { value: null }, uHasDepth: { value: 0 }, uFade: { value: 1 }, uExposure: { value: 1 } },
      vertexShader: /* glsl */`
        uniform sampler2D tDepth; uniform float uHasDepth; varying vec2 vUv;
        float s2l(float c){ return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4); }
        void main(){
          vUv = uv;
          float d = 18.0;
          if (uHasDepth > 0.5) { d = s2l(texture2D(tDepth, uv).r) * 40.0; d = d > 39.0 ? 80.0 : max(d, 0.4); }
          vec3 p = normalize(position) * d;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D tPano; uniform float uFade, uExposure; varying vec2 vUv;
        void main(){ vec3 c = texture2D(tPano, vUv).rgb * uExposure; gl_FragColor = vec4(c * uFade, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    this.sphere = new THREE.Mesh(geo, this.mat)
    this.sphere.rotation.y = -Math.PI / 2
    this.sphere.frustumCulled = false
    this.scene.add(this.sphere)
    // dark caps above/below the rendered latitude band
    const caps = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({ color: 0x050407, side: THREE.BackSide }))
    this.scene.add(caps)
    this.buildHologram()
    addEventListener('pointermove', e => this.mouse.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1))
  }

  load(panoUrl: string, depthUrl: string, renderer: THREE.WebGLRenderer) {
    const tl = new THREE.TextureLoader()
    return new Promise<void>(res => {
      tl.load(panoUrl, t => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy()
        t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true
        this.mat.uniforms.tPano.value = t; this.ready = true; res()
      }, undefined, () => res())
      tl.load(depthUrl, t => { t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false
        this.mat.uniforms.tDepth.value = t; this.mat.uniforms.uHasDepth.value = 1 })
    })
  }

  private buildHologram() {
    const p = { ...HELICE, seg: 14, floors: 60, floorH: HELICE.floorH * 2, bays: 30 }
    const cyan = holoMaterial('#62e8ff', 0.85); cyan.uniforms.uScan.value = 1
    const skin = new THREE.Mesh(buildSkin(p), cyan)
    const crown = new THREE.Mesh(buildCrown(p, 10, 24), holoMaterial('#ff8fd8', 0.9))
    const ribs = new THREE.Mesh(buildRibs(p, 1.6), holoMaterial('#e8fdff', 1.4))
    const needle = new THREE.Mesh(buildNeedle(p), holoMaterial('#e8fdff', 1.2))
    const model = new THREE.Group(); model.add(skin, crown, ribs, needle)
    model.scale.set(0.0027, 0.0011, 0.0027)
    this.holo.add(model)
    // tiny city around the tower
    const rnd = mulberry(87), box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0)
    const n = 150, inst = new THREE.InstancedMesh(box, holoMaterial('#3aa8ff', 0.5), n), m = new THREE.Matrix4()
    let k = 0
    while (k < n) {
      const a = rnd() * Math.PI * 2, r = 0.1 + Math.sqrt(rnd()) * 0.22
      const h = 0.008 + rnd() * 0.02 + (rnd() < 0.07 ? 0.06 + rnd() * 0.1 : 0)
      m.makeScale(0.014 + rnd() * 0.02, h, 0.014 + rnd() * 0.02).setPosition(Math.cos(a) * r, 0, Math.sin(a) * r)
      inst.setMatrixAt(k++, m)
    }
    this.holo.add(inst)
    // projector rings + light cone
    for (const [r, o] of [[0.33, 1], [0.24, 0.6]] as const) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0035, 6, 96), holoMaterial('#9ff3ff', o)); ring.rotation.x = Math.PI / 2
      this.holo.add(ring)
    }
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.9, 64, 1, true), holoMaterial('#2fbfff', 0.18))
    cone.position.y = 0.45; this.holo.add(cone)
    this.holo.position.copy(SPOTS.holo).setY(SPOTS.holo.y + 0.02)
    this.scene.add(this.holo)
  }

  setFade(v: number) { this.mat.uniforms.uFade.value = v; this.holo.visible = v > 0.02 }

  update(dt: number) {
    this.mouseS.lerp(this.mouse, 1 - Math.exp(-dt * 3))
    this.holo.rotation.y += dt * 0.35
    const cam = this.camera
    const yaw = this.yaw - this.mouseS.x * 0.08, pitch = this.pitch - this.mouseS.y * 0.05
    const dir = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
    cam.position.copy(dir).multiplyScalar(this.dolly)
    cam.lookAt(cam.position.clone().add(dir))
    if (Math.abs(cam.fov - this.fov) > 0.01) { cam.fov = this.fov; cam.updateProjectionMatrix() }
    U.uTime.value = U.uTime.value
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h
    // keep a comfortable horizontal field of view on portrait screens
    this.camera.updateProjectionMatrix()
  }

  /** Yaw that looks at one of the spots. */
  static yawTo(v: THREE.Vector3) { return Math.atan2(-v.x, -v.z) }
}

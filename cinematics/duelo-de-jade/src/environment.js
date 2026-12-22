// Entorno: cielo de tormenta al atardecer, mar de nubes, picos kársticos, nubes volumétricas falsas y luces.
import * as THREE from 'three'
import { U, ATMOS_GLSL, atmosUniforms, patchFog } from './atmos.js'
import { makeCloudNoise, makePuffAtlas } from './textures.js'
import { rng, fbm3, smoothstep, clamp } from './util.js'

U.uCloudLit = { value: new THREE.Color(0.95, 0.58, 0.34) }
U.uCloudDark = { value: new THREE.Color(0.04, 0.047, 0.062) }
U.uHorizonCool = { value: new THREE.Color(0.075, 0.08, 0.098) }
U.uSeaAmb = { value: new THREE.Color(0.05, 0.06, 0.078) }
U.uCover = { value: 0.75 }
U.uHole = { value: 0 }
U.uHoleDir = { value: new THREE.Vector3(0.2, 0.9, -0.3).normalize() }
U.uSeaY = { value: -90 }
U.uFogBase.value = -90
U.uFogDensity.value = 0.004
U.uFogFalloff.value = 0.008
U.uZenith.value.setRGB(0.018, 0.024, 0.034)
U.uHorizon.value.setRGB(0.8, 0.38, 0.15)

// valores por defecto del entorno (cada plano puede sobrescribirlos)
export const ENV_DEFAULTS = { cover: 0.8, hole: 0, sea: -90, fogDensity: 0.003, sunI: 3.2, hemiI: 0.9, rimI: 0, rimDir: null, exposure: 1, puffGain: 1 }

export class Environment {
  constructor(scene, renderer) {
    this.scene = scene
    this.renderer = renderer
    this.noise = makeCloudNoise(512)
    this.puffTex = makePuffAtlas()
    this._sky()
    this._sea()
    this.ready = this._loadRock()
    this._peaks()
    this._puffs()
    this._lights()
  }

  _sky() {
    const mat = new THREE.ShaderMaterial({
      uniforms: atmosUniforms({ uNoise: { value: this.noise }, uZenith: U.uZenith, uHorizon: U.uHorizon, uGround: U.uGround,
        uCloudLit: U.uCloudLit, uCloudDark: U.uCloudDark, uCover: U.uCover, uHole: U.uHole, uHoleDir: U.uHoleDir, uHorizonCool: U.uHorizonCool }),
      vertexShader: /* glsl */`varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uNoise; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uCloudLit; uniform vec3 uCloudDark;
        uniform float uCover; uniform float uHole; uniform vec3 uHoleDir; uniform float uTime; uniform vec3 uHorizonCool; varying vec3 vDir;
        ${ATMOS_GLSL}
        void main(){
          vec3 d = normalize(vDir); float e = d.y; float sd = max(dot(d, uSunDir), 0.0);
          // horizonte: cálido hacia el sol, gris tormenta en el lado opuesto
          float az = dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)) * 0.5 + 0.5;
          vec3 horizon = mix(uHorizonCool, uHorizon, pow(az, 3.0));
          vec3 sky = mix(horizon, uZenith, pow(clamp(e, 0.0, 1.0), 0.35));
          sky += uSunColor * pow(sd, 10.0) * 0.1;
          vec3 disk = uSunColor * (pow(sd, 4000.0) * 12.0 + pow(sd, 300.0) * 0.5);
          float hp = max(e, 0.0) + 0.07; vec2 uv = d.xz / hp;
          vec2 drift = vec2(uTime * 0.005, uTime * 0.0018);
          vec4 n1 = texture2D(uNoise, uv * 0.09 + drift);
          vec4 n2 = texture2D(uNoise, uv * 0.31 + drift * 1.6 + (n1.xy - 0.5) * 0.07);
          vec4 n3 = texture2D(uNoise, uv * 1.15 + drift * 2.4);
          float dens = n1.a * 0.6 + n2.a * 0.32 + n3.a * 0.14;
          float cov = smoothstep(0.62 - uCover * 0.55, 0.9 - uCover * 0.4, dens);
          float hd = dot(d, uHoleDir);
          float hole = uHole * smoothstep(0.86, 0.955, hd + (n1.a - 0.5) * 0.2 + (n2.a - 0.5) * 0.16 + (n3.a - 0.5) * 0.07);
          float rim = uHole * smoothstep(0.8, 0.93, hd + (n2.a - 0.5) * 0.1) * (1.0 - hole) * (1.0 - smoothstep(0.3, 0.9, dens));
          cov *= 1.0 - hole;
          vec2 nrm = (n1.xy - 0.5) * 0.75 + (n2.xy - 0.5) * 0.32 + (n3.xy - 0.5) * 0.1;
          vec2 sp = normalize(uSunDir.xz + 1e-4);
          float lit = clamp(0.45 + dot(nrm, sp) * 1.6, 0.0, 1.0);
          float thick = clamp(dens * 1.25, 0.0, 1.0);
          // nubes de tormenta: oscuras, encendidas sólo cerca del sol y en los bordes finos
          float toward = pow(sd, 2.5) * 0.85 + pow(az, 4.0) * 0.15;
          vec3 cloud = uCloudDark * (0.75 + 0.5 * lit);
          cloud += uCloudLit * toward * lit * (1.0 - thick * 0.55) * 0.9;
          float edge = clamp(cov * (1.0 - cov) * 4.0, 0.0, 1.0);
          cloud += uSunColor * pow(sd, 60.0) * (0.08 + edge * 0.9) * (1.0 - thick * 0.7);
          cloud *= mix(1.0, 0.5, smoothstep(0.3, 0.9, e) * thick); // panza oscura de tormenta arriba
          cloud += uFlashColor * uFlash * (0.12 + 2.2 * pow(max(dot(d, uFlashDir), 0.0), 6.0)) * (0.5 + n2.a);
          cloud += uSunColor * rim * 0.1;   // bordes finos del claro encendidos (contraluz)
          vec3 holeSky = mix(vec3(0.36, 0.29, 0.22), vec3(0.8, 0.56, 0.33), smoothstep(0.88, 0.995, hd));
          vec3 col = mix(mix(sky + disk, holeSky, hole), cloud, cov * smoothstep(-0.03, 0.08, e));
          vec3 hz = inscatter(d);
          col = mix(col, hz, smoothstep(0.16, 0.0, e) * 0.8);
          col = mix(col, hz * 0.85, smoothstep(0.0, -0.12, e));
          gl_FragColor = vec4(col, 1.0);
        }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    })
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 64, 32), mat)
    this.sky.renderOrder = -10
    this.sky.frustumCulled = false
    this.scene.add(this.sky)
    this.skyMat = mat
  }

  _sea() {
    const mat = new THREE.ShaderMaterial({
      uniforms: atmosUniforms({ uNoise: { value: this.noise }, uCloudLit: U.uCloudLit, uCloudDark: U.uCloudDark, uSeaY: U.uSeaY, uSeaAmb: U.uSeaAmb }),
      vertexShader: /* glsl */`
        uniform sampler2D uNoise; uniform float uTime; uniform float uSeaY; varying vec3 vW;
        void main(){
          vec4 w = modelMatrix * vec4(position, 1.0);
          vec2 drift = vec2(uTime * 0.9, uTime * 0.35);
          float h = texture2D(uNoise, (w.xz + drift) * 0.0011).a;
          float h2 = texture2D(uNoise, (w.xz + drift * 1.4) * 0.004).a;
          w.y = uSeaY + (h - 0.5) * 34.0 + (h2 - 0.5) * 9.0;
          vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uNoise; uniform vec3 uCloudLit; uniform vec3 uCloudDark; uniform vec3 uSeaAmb; uniform float uTime; varying vec3 vW;
        ${ATMOS_GLSL}
        void main(){
          vec2 p = vW.xz; vec2 drift = vec2(uTime * 0.9, uTime * 0.35);
          vec4 a = texture2D(uNoise, (p + drift) * 0.0011);
          vec4 b = texture2D(uNoise, (p + drift * 1.4) * 0.004 + (a.xy - 0.5) * 0.08);
          vec4 c = texture2D(uNoise, (p + drift * 2.0) * 0.014);
          vec4 d = texture2D(uNoise, (p + drift * 2.6) * 0.05);
          // relieve suave: pocas altas frecuencias en la normal (si no, parecen dunas)
          vec2 g = (a.xy - 0.5) * 1.5 + (b.xy - 0.5) * 0.8 + (c.xy - 0.5) * 0.3 + (d.xy - 0.5) * 0.1;
          vec3 n = normalize(vec3(g.x, 1.0, -g.y));
          float h = a.a * 0.5 + b.a * 0.3 + c.a * 0.15 + d.a * 0.05;
          float wrap = clamp((dot(n, uSunDir) + 0.35) / 1.35, 0.0, 1.0);
          float ao = smoothstep(0.2, 0.75, h);
          vec3 col = uSeaAmb * mix(0.4, 1.15, ao);
          col += uSunColor * 0.07 * wrap * wrap * mix(0.25, 1.0, ao);
          vec3 V = normalize(vW - cameraPosition);
          float fwd = pow(max(dot(V, uSunDir), 0.0), 6.0);
          col += uSunColor * fwd * 0.1 * (1.1 - ao * 0.6);
          col += uFlashColor * uFlash * 0.14 * (0.4 + h);
          col = mix(col, inscatter(V), fogAmount(vW, cameraPosition));
          gl_FragColor = vec4(col, 1.0);
        }`,
      fog: false,
    })
    const geo = new THREE.PlaneGeometry(9000, 9000, 220, 220)
    geo.rotateX(-Math.PI / 2)
    this.sea = new THREE.Mesh(geo, mat)
    this.sea.frustumCulled = false
    this.scene.add(this.sea)
  }

  // roca fotográfica (Poly Haven, CC0): albedo, normal y ARM; liquen para repisas y cimas
  async _loadRock() {
    const L = new THREE.TextureLoader()
    const base = new URL('../textures/', import.meta.url).href
    const [d, n, a, l] = await Promise.all(['cliff_side_diff_1k', 'cliff_side_nor_gl_1k', 'cliff_side_arm_1k', 'lichen_rock_diff_1k'].map(f => L.loadAsync(base + f + '.jpg')))
    for (const t of [d, n, a, l]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4 }
    d.colorSpace = l.colorSpace = THREE.SRGBColorSpace
    Object.assign(this.rockU, { tRockD: { value: d }, tRockN: { value: n }, tRockA: { value: a }, tLichD: { value: l } })
    this.peakMat.needsUpdate = true
  }

  _peaks() {
    // proyección triplanar en espacio mundo: sin costuras ni estiramientos en paredes y cimas
    this.rockU = {}
    const rockHook = sh => {
      Object.assign(sh.uniforms, this.rockU)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;')
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWN = normalize(mat3(modelMatrix) * objectNormal);')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWN;
uniform sampler2D tRockD; uniform sampler2D tRockN; uniform sampler2D tRockA; uniform sampler2D tLichD;
// triplanar con ramas: sólo se leen las proyecciones con peso (casi siempre una)
vec4 tri( sampler2D t, vec3 p, vec3 w ) {
  vec4 c = vec4( 0.0 );
  if ( w.x > 0.0 ) c += texture2D( t, p.zy ) * w.x;
  if ( w.y > 0.0 ) c += texture2D( t, p.xz ) * w.y;
  if ( w.z > 0.0 ) c += texture2D( t, p.xy ) * w.z;
  return c;
}`)
        .replace('#include <map_fragment>', `
vec3 wn = normalize( vWN );
vec3 tw = pow( abs( wn ), vec3( 6.0 ) ); tw /= tw.x + tw.y + tw.z;
tw = max( tw - 0.04, 0.0 ); tw /= tw.x + tw.y + tw.z;
vec3 tp = vFogW * 0.05;
vec3 alb = tri( tRockD, tp, tw ).rgb;
float lum = dot( alb, vec3( 0.3, 0.59, 0.11 ) );
alb = mix( vec3( lum ), alb, 0.3 ) * vec3( 1.0, 0.98, 0.94 ) * 1.3;
vec4 arm = tri( tRockA, tp, tw );`)
        .replace('#include <color_fragment>', `
float veg = clamp( vColor.r + smoothstep( 0.6, 0.9, wn.y ) * 0.7, 0.0, 1.0 );
vec3 vegCol = vec3( 0.035, 0.06, 0.03 );
if ( veg > 0.01 ) vegCol = mix( vegCol, tri( tLichD, tp * 1.6, tw ).rgb * vec3( 0.45, 0.62, 0.38 ), 0.4 );
diffuseColor.rgb = mix( alb, vegCol, veg ) * vColor.g * mix( 1.0, arm.r, 0.75 );`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp( mix( arm.g, 0.95, veg ), 0.45, 1.0 );')
        .replace('#include <normal_fragment_maps>', `
{
  vec3 nx = tw.x > 0.0 ? texture2D( tRockN, tp.zy ).xyz * 2.0 - 1.0 : vec3( 0.0, 0.0, 1.0 );
  vec3 ny = tw.y > 0.0 ? texture2D( tRockN, tp.xz ).xyz * 2.0 - 1.0 : vec3( 0.0, 0.0, 1.0 );
  vec3 nz = tw.z > 0.0 ? texture2D( tRockN, tp.xy ).xyz * 2.0 - 1.0 : vec3( 0.0, 0.0, 1.0 );
  nx = vec3( nx.xy + wn.zy, abs( nx.z ) * wn.x );
  ny = vec3( ny.xy + wn.xz, abs( ny.z ) * wn.y );
  nz = vec3( nz.xy + wn.xy, abs( nz.z ) * wn.z );
  vec3 nW = normalize( nx.zyx * tw.x + ny.xzy * tw.y + nz.xyz * tw.z );
  normal = normalize( ( viewMatrix * vec4( nW, 0.0 ) ).xyz );
}`)
    }
    const mat = patchFog(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.5 }), { key: 'rock', hook: rockHook })
    this.peakMat = mat
    const R = rng(4242)
    this.peaks = new THREE.Group()
    const peakList = []
    // lugares fijos para que los planos tengan referencias reconocibles
    const fixed = [[-120, 40, 150, 32], [140, -60, 175, 38], [-60, -190, 210, 45], [230, 140, 160, 40], [-260, -40, 230, 52], [60, 260, 190, 42], [330, -220, 250, 55], [-330, 260, 215, 50]]
    for (const f of fixed) peakList.push({ x: f[0], z: f[1], h: f[2], r: f[3] })
    for (let i = 0; i < 44; i++) {
      const a = R() * Math.PI * 2, d = 380 + Math.pow(R(), 0.7) * 1700
      peakList.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, h: 120 + R() * 260, r: 30 + R() * 55 })
    }
    this.peakList = peakList
    const trees = []
    peakList.forEach((pk, idx) => {
      const g = this._peakGeometry(pk, 900 + idx)
      const m = new THREE.Mesh(g, mat)
      m.position.set(pk.x, -150, pk.z)
      m.castShadow = false; m.receiveShadow = true
      this.peaks.add(m)
      // pinos sobre las zonas altas que miran hacia arriba (repisas y cima)
      const Rt = rng(77 + idx)
      const P = g.getAttribute('position'), Nn = g.getAttribute('normal')
      const H = pk.h + 150, spots = []
      for (let i = 0; i < P.count; i++) if (P.getY(i) > H * 0.62 && Nn.getY(i) > 0.45) spots.push(i)
      const nT = Math.min(spots.length, idx < 8 ? 70 : 25)
      for (let k = 0; k < nT; k++) {
        const i = spots[Math.floor(Rt() * spots.length)]
        trees.push({ x: pk.x + P.getX(i) + (Rt() - 0.5) * 3, y: -150 + P.getY(i) - 0.8, z: pk.z + P.getZ(i) + (Rt() - 0.5) * 3, s: 2.5 + Rt() * 4.5 })
      }
    })
    this.scene.add(this.peaks)
    // árboles instanciados (dos conos)
    const tg = new THREE.ConeGeometry(1, 3, 6); tg.translate(0, 1.5, 0)
    const tg2 = new THREE.ConeGeometry(0.75, 2.4, 6); tg2.translate(0, 3.0, 0)
    const tgeo = mergeGeos([tg, tg2])
    const tmat = patchFog(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }))
    const inst = new THREE.InstancedMesh(tgeo, tmat, trees.length)
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), tc = new THREE.Color()
    const Rc = rng(31)
    trees.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(Rc() - 0.5, 0, Rc() - 0.5).normalize(), (Rc() - 0.5) * 0.25)
      p.set(t.x, t.y, t.z); s.set(t.s * (0.6 + Rc() * 0.35), t.s, t.s * (0.6 + Rc() * 0.35)); M.compose(p, q, s); inst.setMatrixAt(i, M)
      inst.setColorAt(i, tc.setRGB(0.035 + Rc() * 0.03, 0.07 + Rc() * 0.04, 0.035 + Rc() * 0.02))
    })
    this.scene.add(inst)
  }

  // forma del pico (compartida por la malla y por las consultas de superficie de la coreografía)
  _peakShape(pk, seed) {
    const R = rng(seed)
    const bulge = [R() * 0.3, R() * 0.3, R() * 0.25]
    const lean = [(R() - 0.5) * 0.25, (R() - 0.5) * 0.25]
    const H = pk.h + 150
    // radio y desplazamiento a la altura local y (0 = base a -150) y ángulo a
    const at = (a, y) => {
      const f = y / H
      let prof = 1.0 - 0.18 * f + bulge[0] * Math.sin(f * 3.1) + bulge[1] * Math.sin(f * 7 + 1) * 0.3
      const top = smoothstep(0.82, 1.0, f)
      prof *= Math.sqrt(Math.max(0, 1 - top * top * 0.98))
      const ca = Math.cos(a), sa = Math.sin(a)
      const n = fbm3(ca * 1.3 + seed, y * 0.018, sa * 1.3, seed, 4)
      const strata = fbm3(ca * 4 + seed, y * 0.09, sa * 4, seed + 5, 2) * 0.12
      // estrías verticales (karst) y escalones horizontales
      const flute = fbm3(ca * 7 + seed, y * 0.004, sa * 7, seed + 7, 3) * 0.22
      const tier = Math.pow(Math.abs(Math.sin(y * 0.045 + n * 2.0)), 6) * 0.06
      const rr = pk.r * prof * (1 + 0.32 * n + strata + flute - tier)
      return { x: ca * rr + lean[0] * y * 0.25, z: sa * rr + lean[1] * y * 0.25, rr, n, f, tier, ca, sa }
    }
    return { at, H }
  }

  // punto de la superficie del pico i a la altura mundial y, en la dirección horizontal (dx, dz) desde su eje
  peakPoint(i, y, dx, dz, out = new THREE.Vector3()) {
    const pk = this.peakList[i]
    const sh = this._peakShape(pk, 900 + i)
    const q = sh.at(Math.atan2(dz, dx), y + 150)
    return out.set(pk.x + q.x, y, pk.z + q.z)
  }

  _peakGeometry(pk, seed) {
    const rings = 56, segs = 56
    const { at, H } = this._peakShape(pk, seed)
    const pos = [], col = [], uv = [], idx = []
    for (let i = 0; i <= rings; i++) {
      const f = i / rings, y = f * H
      for (let j = 0; j <= segs; j++) {
        const a = (j / segs) * Math.PI * 2
        const q = at(a, y)
        const { n, tier, ca, sa } = q
        pos.push(q.x, y, q.z)
        // color: roca gris-ocre con vegetación hacia la cima y en repisas
        const veg = clamp(smoothstep(0.8, 0.96, f) + (n > 0.12 ? 0.55 : 0) * smoothstep(0.3, 0.85, f) * smoothstep(0.02, 0.1, tier + 0.03))
        const g = 0.55 + 0.45 * fbm3(ca * 6, y * 0.05, sa * 6, seed + 9, 2)
        const streak = 1 - 0.35 * smoothstep(0.1, 0.4, fbm3(ca * 11 + seed, y * 0.01, sa * 11, seed + 3, 2))
        col.push(veg, (0.75 + 0.5 * (g - 0.55) / 0.45) * streak, 0) // r = vegetación, g = brillo (ver rockHook)
        uv.push((j / segs) * 3, y / 40)
      }
    }
    for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
      const a = i * (segs + 1) + j, b = a + segs + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  // ——— nubes: billboards instanciados con iluminación falsa a partir de un atlas de pseudo-normales ———
  _puffs() {
    const CAP = 900
    const base = new THREE.PlaneGeometry(1, 1)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    geo.setAttribute('position', base.getAttribute('position'))
    geo.setAttribute('uv', base.getAttribute('uv'))
        this.puffAttr = {
      center: new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3),
      size: new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1),
      rot: new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1),
      variant: new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1),
      alpha: new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1),
      aspect: new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1),
    }
    for (const [k, a] of Object.entries(this.puffAttr)) { a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('i' + k[0].toUpperCase() + k.slice(1), a) }
    geo.instanceCount = 0
    const mat = new THREE.ShaderMaterial({
      uniforms: atmosUniforms({ uAtlas: { value: this.puffTex }, uCamWorld: U.uCamWorld, uCloudLit: U.uCloudLit, uCloudDark: U.uCloudDark, uSeaAmb: U.uSeaAmb, uPuffGain: { value: 1 } }),
      vertexShader: /* glsl */`
        attribute vec3 iCenter; attribute float iSize; attribute float iRot; attribute float iVariant; attribute float iAlpha; attribute float iAspect;
        uniform mat4 uCamWorld; varying vec2 vUv; varying float vAlpha; varying vec3 vW; varying float vRot;
        void main(){
          vec4 mv = viewMatrix * vec4(iCenter, 1.0);
          float c = cos(iRot), s = sin(iRot);
          vec2 q = position.xy * iSize * vec2(iAspect, 1.0);
          mv.xy += vec2(c * q.x - s * q.y, s * q.x + c * q.y);
          float vd = -mv.z;
          vAlpha = iAlpha * smoothstep(iSize * 0.15, iSize * 0.9, vd);
          float v = floor(iVariant + 0.5);
          vUv = (uv + vec2(mod(v, 2.0), floor(v / 2.0))) * 0.5;
          vRot = iRot;
          vW = (uCamWorld * mv).xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform sampler2D uAtlas; uniform mat4 uCamWorld; uniform vec3 uCloudLit; uniform vec3 uCloudDark; uniform vec3 uSeaAmb; uniform float uPuffGain;
        varying vec2 vUv; varying float vAlpha; varying vec3 vW; varying float vRot;
        ${ATMOS_GLSL}
        void main(){
          vec4 t = texture2D(uAtlas, vUv);
          float a = t.a * vAlpha;
          if (a < 0.003) discard;
          vec2 n2 = t.xy * 2.0 - 1.0;
          float c = cos(vRot), s = sin(vRot);
          n2 = vec2(c * n2.x - s * n2.y, s * n2.x + c * n2.y);
          vec3 nv = normalize(vec3(n2 * 0.8, 0.6 + t.b * 0.5));
          vec3 nw = normalize(mat3(uCamWorld) * nv);
          vec3 V = normalize(vW - cameraPosition);
          float lam = clamp((dot(nw, uSunDir) + 0.3) / 1.3, 0.0, 1.0);
          vec3 col = uSeaAmb * (0.7 + 0.6 * t.b) + uSunColor * 0.07 * lam * lam * (0.5 + 0.5 * t.b);
          float fwd = pow(max(dot(V, uSunDir), 0.0), 6.0);
          col += uSunColor * fwd * (1.0 - t.b) * 0.12;
          col += uFlashColor * uFlash * (0.08 + 0.4 * (1.0 - t.b));
          col *= uPuffGain;
          col = mix(col, inscatter(V), fogAmount(vW, cameraPosition));
          gl_FragColor = vec4(col, a);
        }`,
      transparent: true, depthWrite: false, fog: false,
    })
    this.puffMesh = new THREE.Mesh(geo, mat)
    this.puffMesh.frustumCulled = false
    this.puffMesh.renderOrder = 5
    this.scene.add(this.puffMesh)
    // nubes globales: banco sobre el mar de nubes, jirones alrededor de los picos y alguna nube a media altura
    const R = rng(9)
    this.globalPuffs = []
    for (let i = 0; i < 420; i++) {
      const a = R() * Math.PI * 2, dd = 60 + Math.pow(R(), 0.8) * 1500
      this.globalPuffs.push({ x: Math.cos(a) * dd, y: -88 + R() * 18, z: Math.sin(a) * dd, s: 60 + R() * 110, r: R() * 6.28, v: Math.floor(R() * 4), a: 0.35 + R() * 0.35 })
    }
    for (const pk of this.peakList.slice(0, 30)) {
      for (let k = 0; k < 5; k++) {
        const a = R() * 6.28
        this.globalPuffs.push({ x: pk.x + Math.cos(a) * pk.r * 1.2, y: -80 + R() * (pk.h + 60) * 0.6, z: pk.z + Math.sin(a) * pk.r * 1.2, s: 40 + R() * 50, asp: 2.4 + R() * 1.5, r: (R() - 0.5) * 0.25, v: Math.floor(R() * 4), a: 0.14 + R() * 0.16 })
      }
    }
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, dd = 120 + R() * 600
      this.globalPuffs.push({ x: Math.cos(a) * dd, y: 40 + R() * 90, z: Math.sin(a) * dd, s: 30 + R() * 40, asp: 2 + R() * 1.5, r: (R() - 0.5) * 0.3, v: Math.floor(R() * 4), a: 0.1 + R() * 0.14 })
    }
    this.localPuffs = []
    this.CAP = CAP
  }

  // actualiza las nubes (globales + las locales que define cada plano), ordenadas de atrás adelante
  updatePuffs(camera, t, local = []) {
    const all = this.globalPuffs.concat(local)
    const cam = camera.position
    const list = []
    const drift = t * 0.9
    for (const p of all) {
      const x = p.x + (p.still ? 0 : drift), y = p.y, z = p.z + (p.still ? 0 : drift * 0.35)
      const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z
      const d2 = dx * dx + dy * dy + dz * dz
      if (d2 > 2600 * 2600) continue
      list.push([d2, x, y, z, p])
    }
    list.sort((a, b) => b[0] - a[0])
    const n = Math.min(this.CAP, list.length)
    const A = this.puffAttr
    for (let i = 0; i < n; i++) {
      const [, x, y, z, p] = list[i]
      A.center.array[i * 3] = x; A.center.array[i * 3 + 1] = y; A.center.array[i * 3 + 2] = z
      A.size.array[i] = p.s; A.rot.array[i] = p.r + (p.spin || 0) * t; A.variant.array[i] = p.v; A.alpha.array[i] = p.a; A.aspect.array[i] = p.asp || 1
    }
    for (const a of Object.values(A)) a.needsUpdate = true
    this.puffMesh.geometry.instanceCount = n
  }

  _lights() {
    const sun = new THREE.DirectionalLight(0xffc48a, 3.2)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.04
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 400
    this.scene.add(sun, sun.target)
    this.sun = sun
    this.hemi = new THREE.HemisphereLight(0x6f7f95, 0x3a2f28, 0.9)
    this.scene.add(this.hemi)
    this.flash = new THREE.DirectionalLight(0xc8d8ff, 0)
    this.scene.add(this.flash, this.flash.target)
    this.rim = new THREE.DirectionalLight(0xffb070, 0)
    this.scene.add(this.rim, this.rim.target)
  }

  // reflejos: captura el cielo en un mapa de entorno
  buildEnvMap() {
    const pm = new THREE.PMREMGenerator(this.renderer)
    const sc = new THREE.Scene()
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), this.skyMat)
    sc.add(sky)
    const rt = pm.fromScene(sc, 0.02, 0.1, 200)
    this.scene.environment = rt.texture
    pm.dispose()
  }

  // posiciona la cámara de sombras sobre la acción
  setShadowFocus(center, radius) {
    const s = this.sun, dir = U.uSunDir.value
    s.target.position.copy(center)
    s.position.copy(center).addScaledVector(dir, 200)
    const c = s.shadow.camera
    c.left = -radius; c.right = radius; c.top = radius; c.bottom = -radius
    c.near = 200 - radius * 1.6; c.far = 200 + radius * 1.6
    c.updateProjectionMatrix()
  }

  update(camera, t) {
    U.uTime.value = t
    this.sky.position.copy(camera.position)
  }
}

function mergeGeos(list) {
  const pos = [], nrm = [], idx = []
  let off = 0
  for (const g of list) {
    const p = g.getAttribute('position'), n = g.getAttribute('normal')
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nrm.push(n.getX(i), n.getY(i), n.getZ(i)) }
    const ix = g.index.array
    for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off)
    off += p.count
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3))
  g.setIndex(idx)
  return g
}

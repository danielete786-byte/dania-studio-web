// Dragón chino procedural: cuerpo serpentino sobre una trayectoria, cabeza esculpida con
// desplazamientos gaussianos, mandíbula articulada, cuernos de ciervo, bigotes y crines con inercia.
import * as THREE from 'three'
import { patchFog } from './atmos.js'
import { makeScaleTextures, makeHornTextures, makeIrisTexture, makeMottleTexture } from './textures.js'
import { TubeBatch } from './tubes.js'
import { clamp, lerp, smoothstep, noise1, rng } from './util.js'

export const PALETTES = {
  // albedos en el rango de reptiles reales (ni negro ni saturado): si el albedo es muy oscuro,
  // el reflejo especular del cielo domina y la piel se ve gris plateada
  jade: {
    back: '#1d4630', side: '#457552', edge: '#a7c08f', belly: '#9a917c', bellyEdge: '#4a4030', rough: 0.5, roughBelly: 0.58, rimAmount: 0.4,
    clearcoat: 0.22, sss: [1.0, 0.72, 0.62], mottle: 0.5, hueJitter: 0.045,
    horn0: '#3b2f1d', horn1: '#d9c597', hair0: '#2a4530', hair1: '#6e633d', spine0: '#1f4a2c', spine1: '#8f8152',
    iris: '#f2b33a', irisDark: '#7a3000', eyeGlow: 0.35, whisker0: '#4f4426', whisker1: '#968a66', claw: '#e4d8bc', mouth: '#6e1c1c', tongue: '#a8343c',
  },
  moss: {
    back: '#16261a', side: '#33502f', edge: '#86915c', belly: '#74664c', bellyEdge: '#30240f', rough: 0.58, roughBelly: 0.64, rimAmount: 0.4,
    clearcoat: 0.15, sss: [1.0, 0.7, 0.5], mottle: 0.65, hueJitter: 0.05,
    horn0: '#16120d', horn1: '#6f6554', hair0: '#1c2619', hair1: '#4a4434', spine0: '#18261a', spine1: '#5e2616',
    iris: '#ff5a1a', irisDark: '#5a0800', eyeGlow: 0.9, whisker0: '#2c3520', whisker1: '#6c7048', claw: '#3a342b', mouth: '#4a1010', tongue: '#86242a',
  },
}

const DEFAULT_POSE = { jaw: 0, pitch: 0, yaw: 0, roll: 0, eye: 1, legF: 0, legH: 0, paddle: 1, undulate: 1, waveSpeed: 1, tongue: 0, hold: 0, shake: 0, grab: 0, visible: true, headTurnRoll: 0 }

// ——— interpolación cúbica de estaciones [[z, v], …] ———
function interp(st, z) {
  if (z <= st[0][0]) return st[0][1]
  const n = st.length
  if (z >= st[n - 1][0]) return st[n - 1][1]
  let i = 0
  while (i < n - 2 && st[i + 1][0] < z) i++
  const [z0, y0] = st[i], [z1, y1] = st[i + 1]
  const zm = st[Math.max(0, i - 1)], zp = st[Math.min(n - 1, i + 2)]
  const m0 = (y1 - zm[1]) / Math.max(1e-6, z1 - zm[0]) * (z1 - z0)
  const m1 = (zp[1] - y0) / Math.max(1e-6, zp[0] - z0) * (z1 - z0)
  const u = (z - z0) / (z1 - z0), u2 = u * u, u3 = u2 * u
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * m1
}

const HEAD = {
  z0: -1.0, z1: 4.45,
  top: [[-1.0, 0.0], [-0.92, 0.62], [-0.6, 0.93], [0.0, 1.0], [0.6, 1.12], [1.3, 1.17], [2.0, 0.9], [2.8, 0.76], [3.5, 0.72], [3.95, 0.86], [4.28, 0.62], [4.42, 0.3], [4.45, 0.12]],
  bot: [[-1.0, 0.0], [-0.92, -0.62], [-0.6, -0.9], [0.0, -0.95], [0.45, -0.64], [0.9, -0.36], [2.0, -0.29], [3.0, -0.25], [4.0, -0.2], [4.3, -0.08], [4.42, 0.06], [4.45, 0.1]],
  hw: [[-1.0, 0.0], [-0.92, 0.62], [-0.6, 0.93], [0.0, 1.0], [0.7, 1.06], [1.4, 1.0], [2.0, 0.8], [2.8, 0.62], [3.6, 0.56], [4.0, 0.57], [4.3, 0.42], [4.42, 0.2], [4.45, 0.0]],
  n: [[-1, 2.0], [0, 2.2], [1.5, 2.4], [3.0, 2.7], [4.45, 2.3]],
  nb: [[-1, 2.0], [0, 2.2], [0.9, 3.4], [3.0, 3.2], [4.2, 2.6], [4.45, 2.2]],
  bumps: [
    { c: [0.6, 0.86, 1.55], r: [0.3, 0.17, 0.42], h: 0.27, m: 1 }, // arco superciliar
    { c: [0.82, 0.8, 1.15], r: [0.22, 0.2, 0.32], h: 0.16, m: 1 },
    { c: [0.8, 0.5, 1.78], r: [0.2, 0.17, 0.22], h: -0.2, m: 1 },  // cuenca del ojo
    { c: [0.88, 0.1, 1.45], r: [0.3, 0.25, 0.45], h: 0.13, m: 1 },  // pómulo
    { c: [0.92, -0.2, 0.75], r: [0.25, 0.25, 0.35], h: 0.12, m: 1 }, // comisura
    { c: [0.0, 1.16, 0.9], r: [0.5, 0.25, 0.6], h: 0.1, m: 0 },     // frente
    { c: [0.0, 0.76, 2.9], r: [0.18, 0.12, 0.8], h: 0.07, m: 0 },    // caballete
    { c: [0.27, 0.8, 3.95], r: [0.2, 0.17, 0.25], h: 0.2, m: 1 },    // bulbos nasales
    { c: [0.3, 0.92, 4.12], r: [0.08, 0.07, 0.09], h: -0.13, m: 1 }, // narinas
    { c: [0.56, -0.12, 2.9], r: [0.12, 0.1, 1.2], h: 0.06, m: 1 },   // labio
    { c: [0.6, 0.42, 2.6], r: [0.1, 0.25, 0.9], h: -0.05, m: 1 },    // surco
  ],
  mouthZ: 0.8, mouthA: 0.7,
}
const JAW = {
  z0: 0.15, z1: 3.98,
  top: [[0.15, -0.33], [1.0, -0.32], [2.0, -0.31], [3.0, -0.28], [3.8, -0.26], [3.98, -0.3]],
  bot: [[0.15, -0.95], [0.8, -0.86], [1.6, -0.74], [2.6, -0.62], [3.3, -0.58], [3.75, -0.48], [3.98, -0.3]],
  hw: [[0.15, 0.9], [0.9, 0.86], [2.0, 0.66], [3.0, 0.5], [3.6, 0.45], [3.9, 0.29], [3.98, 0.02]],
  n: [[0, 2.3], [4, 2.5]],
  bumps: [
    { c: [0.0, -0.64, 3.45], r: [0.25, 0.15, 0.3], h: 0.08, m: 0 },
    { c: [0.85, -0.72, 0.8], r: [0.25, 0.25, 0.4], h: 0.1, m: 1 },
  ],
  hinge: [0, -0.24, 0.5],
}

function loftPoint(def, z, th, out) {
  const top = interp(def.top, z), bot = interp(def.bot, z), hw = Math.max(0, interp(def.hw, z))
  const s = Math.sin(th), c = Math.cos(th)
  const n = c < 0 && def.nb ? interp(def.nb, z) : interp(def.n, z)
  const yc = (top + bot) / 2, bt = Math.max(0, top - yc), bb = Math.max(0, yc - bot)
  const ex = 2 / n
  out[0] = hw * Math.sign(s) * Math.pow(Math.abs(s), ex)
  out[1] = yc + (c >= 0 ? bt : bb) * Math.sign(c) * Math.pow(Math.abs(c), ex)
  out[2] = z
  return yc
}

// malla de cabeza/mandíbula: loft + protuberancias + máscara de boca
function buildLoft(def, { rings = 96, segs = 60, vSign = -1, vTile = 2.9, mask }) {
  const per = segs + 1
  const pos = new Float32Array(rings * per * 3), uv = new Float32Array(rings * per * 2), mouth = new Float32Array(rings * per), deep = new Float32Array(rings * per)
  const p = [0, 0, 0]
  for (let i = 0; i < rings; i++) {
    const z = def.z0 + (def.z1 - def.z0) * (i / (rings - 1))
    for (let j = 0; j < per; j++) {
      const th = (j / segs) * Math.PI * 2
      const yc = loftPoint(def, z, th, p)
      let [x, y] = p
      // desplazamientos
      let rx = x, ry = y - yc
      const rl = Math.hypot(rx, ry) || 1
      rx /= rl; ry /= rl
      let d = 0
      for (const b of def.bumps) {
        for (const sgn of b.m ? [1, -1] : [1]) {
          const dx = (x - b.c[0] * sgn) / b.r[0], dy = (y - b.c[1]) / b.r[1], dz = (z - b.c[2]) / b.r[2]
          d += b.h * Math.exp(-(dx * dx + dy * dy + dz * dz))
        }
      }
      const fade = smoothstep(def.z0, def.z0 + 0.15, z) * smoothstep(def.z1, def.z1 - 0.06, z)
      x += rx * d * fade; y += ry * d * fade
      const v = i * per + j
      pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z
      uv[v * 2] = j / segs; uv[v * 2 + 1] = (vSign * z) / vTile
      mouth[v] = mask ? mask(z, th) : 0
      deep[v] = smoothstep(0.9, 3.3, z) // el fondo de la boca queda en sombra
    }
  }
  const idx = []
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
    const a = i * per + j, b = a + per
    idx.push(a, a + 1, b, b, a + 1, b + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setAttribute('aMouth', new THREE.BufferAttribute(mouth, 1))
  g.setAttribute('aDeep', new THREE.BufferAttribute(deep, 1))
  g.setIndex(idx)
  g.computeVertexNormals()
  // costura: promediar normales del primer y último vértice de cada anillo
  const N = g.getAttribute('normal')
  for (let i = 0; i < rings; i++) {
    const a = i * per, b = a + segs
    const nx = N.getX(a) + N.getX(b), ny = N.getY(a) + N.getY(b), nz = N.getZ(a) + N.getZ(b), l = Math.hypot(nx, ny, nz) || 1
    N.setXYZ(a, nx / l, ny / l, nz / l); N.setXYZ(b, nx / l, ny / l, nz / l)
  }
  return g
}

// tubo estático afilado a lo largo de una curva (cuernos, dientes)
function taperTube(points, r0, r1, rings = 24, segs = 10, colors = null, vTile = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
  const batch = new TubeBatch([rings], segs, { uvs: true, colors: !!colors })
  const pts = new Float32Array(rings * 3), rad = new Float32Array(rings)
  for (let i = 0; i < rings; i++) {
    const f = i / (rings - 1), p = curve.getPointAt(f)
    pts.set([p.x, p.y, p.z], i * 3)
    rad[i] = lerp(r0, r1, Math.pow(f, 0.9))
  }
  batch.setTube(0, pts, rad, colors && colors[0], colors && colors[1], vTile)
  return batch.geometry
}

const _P = new THREE.Vector3(), _T = new THREE.Vector3(), _N = new THREE.Vector3(), _X = new THREE.Vector3()
const _P2 = new THREE.Vector3(), _T2 = new THREE.Vector3(), _N2 = new THREE.Vector3()
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qi = new THREE.Quaternion()
const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3()

// Términos de luz extra sobre el modelo físico de three: envoltura difusa (dispersión
// subsuperficial barata), translucidez a contraluz, moteado de la piel y brillo de pelo.
function lightingHook({ wrap = 0, sss = [1, 1, 1], trans = 0, hair = 0, mottle = 0, ao = 0 } = {}) {
  return sh => {
    sh.uniforms.uWrap = { value: wrap }
    sh.uniforms.uTrans = { value: trans }
    sh.uniforms.uSSS = { value: new THREE.Color(...sss) }
    if (mottle) { sh.uniforms.uMottle = { value: Dragon.mottle }; sh.uniforms.uMottleAmt = { value: mottle } }
    const defs = (hair ? '#define HAIR\n' : '') + (mottle ? '#define MOTTLE\n' : '')
    if (ao) {
      // oclusión de contacto por vértice (calculada en CPU, ver computeContactAO)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAO; varying float vAO;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAO = aAO;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAO;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= mix(1.0, vAO, 0.8);')
    }
    if (hair) {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTan; varying vec3 vHairT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHairT = normalize(normalMatrix * aTan);')
    }
    sh.fragmentShader = defs + sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float uWrap; uniform float uTrans; uniform vec3 uSSS;
#ifdef HAIR
varying vec3 vHairT;
#endif
#ifdef MOTTLE
uniform sampler2D uMottle; uniform float uMottleAmt;
#endif`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void RE_Direct_Custom( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float nl = dot( geometryNormal, directLight.direction );
  float w = max( 0.0, ( nl + uWrap ) / ( 1.0 + uWrap ) ) - max( nl, 0.0 );
  float back = pow( clamp( dot( geometryViewDir, -directLight.direction ), 0.0, 1.0 ), 4.0 ) * 0.7 + max( -nl, 0.0 ) * 0.3;
  reflectedLight.directDiffuse += directLight.color * BRDF_Lambert( material.diffuseColor ) * uSSS * ( w + uTrans * back );
#ifdef HAIR
  vec3 T = normalize( vHairT );
  vec3 H = normalize( directLight.direction + geometryViewDir );
  float th = dot( T, H );
  float s1 = pow( sqrt( max( 0.0, 1.0 - th * th ) ), 90.0 );
  vec3 T2 = normalize( T - geometryNormal * 0.2 );
  float th2 = dot( T2, H );
  float s2 = pow( sqrt( max( 0.0, 1.0 - th2 * th2 ) ), 22.0 );
  float vis = clamp( nl * 0.5 + 0.55, 0.0, 1.0 );
  reflectedLight.directSpecular += directLight.color * ( s1 * 0.14 + s2 * material.diffuseColor * 0.8 ) * vis;
#endif
}
#undef RE_Direct
#define RE_Direct RE_Direct_Custom`)
    if (mottle) {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
vec4 mt = texture2D( uMottle, vec2( vMapUv.x * 2.0, vMapUv.y * 0.3 ) );
float mm = ( mt.r - 0.5 ) * 1.3 + ( mt.g - 0.5 ) * 0.7;
diffuseColor.rgb *= 1.0 + uMottleAmt * mm * 0.9;
diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 1.25, 0.92, 0.62 ), uMottleAmt * clamp( -mm * 1.4, 0.0, 1.0 ) * 0.55 );`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp( roughnessFactor + uMottleAmt * ( mt.b - 0.5 ) * 0.2 + uMottleAmt * max( -mm, 0.0 ) * 0.12, 0.05, 1.0 );`)
    }
  }
}

export class Dragon {
  constructor(scene, { palette = 'jade', seed = 1, length = 48, radius = 1.25 } = {}) {
    this.pal = PALETTES[palette]
    this.seed = seed
    this.L = length; this.R = radius
    this.M = 360; this.RS = 40
    this.SN = 6           // longitud del cuello que se curva con la pose de la cabeza
    this.legS = [5.4, 20.5]
    this.group = new THREE.Group()
    scene.add(this.group)
    this.stateFn = null
    this.wavePhase = seed * 1.7
    this._materials()
    this._body()
    this._head()
    this._spines()
    this._legs()
    this._strands()
  }

  // ——— materiales ———
  _materials() {
    const P = this.pal
    const tex = makeScaleTextures(P, this.seed * 13 + 5)
    if (!Dragon.mottle) Dragon.mottle = makeMottleTexture(256)
    const common = {
      map: tex.map, normalMap: tex.normalMap, roughnessMap: tex.roughnessMap, normalScale: new THREE.Vector2(1.0, 1.0),
      roughness: 1, metalness: 0, clearcoat: P.clearcoat, clearcoatRoughness: 0.32, envMapIntensity: 0.85, specularIntensity: 0.7,
    }
    // piel: envoltura subsuperficial + moteado de baja frecuencia
    const skin = { wrap: 0.45, sss: P.sss, trans: 0.12, mottle: P.mottle }
    this.bodyMat = patchFog(new THREE.MeshPhysicalMaterial(common), { key: 'skinAO', hook: lightingHook(Object.assign({ ao: 1 }, skin)) })
    this.limbMat = patchFog(new THREE.MeshPhysicalMaterial(common), { key: 'skin', hook: lightingHook(skin) })
    const mouthCol = new THREE.Color(P.mouth)
    const htex = makeScaleTextures(P, this.seed * 13 + 6, 'head')
    const mouthHook = sh => {
      sh.uniforms.uMouthCol = { value: mouthCol }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aMouth; attribute float aDeep; varying float vMouth; varying float vDeep;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMouth = aMouth; vDeep = aDeep;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vMouth; varying float vDeep; uniform vec3 uMouthCol;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uMouthCol * mix(0.1, 1.0, vDeep), vMouth);')
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = mix(material.clearcoat, 0.9, vMouth);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, vMouth);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, vMouth));')
    }
    const headSkin = lightingHook(skin)
    this.headMat = patchFog(new THREE.MeshPhysicalMaterial(Object.assign({}, common, { map: htex.map, normalMap: htex.normalMap, roughnessMap: htex.roughnessMap })), {
      key: 'mouth', hook: sh => { mouthHook(sh); headSkin(sh) },
    })
    const horn = makeHornTextures()
    this.hornMat = patchFog(new THREE.MeshStandardMaterial({ map: horn.map, normalMap: horn.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), vertexColors: true, roughness: 0.5, metalness: 0, envMapIntensity: 0.7 }),
      { key: 'horn', hook: lightingHook({ wrap: 0.2, sss: [1, 0.85, 0.6], trans: 0.15 }) })
    const iris = makeIrisTexture({ iris: P.iris, irisDark: P.irisDark })
    this.eyeMat = patchFog(new THREE.MeshPhysicalMaterial({ map: iris, emissiveMap: iris, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: P.eyeGlow, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.0, envMapIntensity: 1.6 }))
    this.toothMat = patchFog(new THREE.MeshPhysicalMaterial({ color: 0xd6cdb6, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.2 }),
      { key: 'tooth', hook: lightingHook({ wrap: 0.3, sss: [1, 0.9, 0.75], trans: 0.1 }) })
    this.clawMat = patchFog(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(P.claw), roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.15 }))
    this.throatMat = patchFog(new THREE.MeshStandardMaterial({ color: new THREE.Color(P.mouth).multiplyScalar(0.06), roughness: 0.85, envMapIntensity: 0 }))
    this.tongueMat = patchFog(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(P.tongue), roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.12 }),
      { key: 'tongue', hook: lightingHook({ wrap: 0.5, sss: [1, 0.45, 0.4], trans: 0.2 }) })
    // pelo: brillo anisótropo (Kajiya-Kay) + translucidez a contraluz
    this.hairMat = patchFog(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, envMapIntensity: 0.45 }),
      { key: 'hair', hook: lightingHook({ hair: 1, wrap: 0.5, sss: [1, 0.9, 0.7], trans: 0.35 }) })
    // aletas dorsales finas: muy translúcidas a contraluz
    this.spineMat = patchFog(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.3, envMapIntensity: 0.7 }),
      { key: 'fin', hook: lightingHook({ wrap: 0.6, sss: [1, 0.85, 0.55], trans: 0.7 }) })
  }

  radiusAt(s) {
    const L = this.L, R = this.R
    if (s < 0) return 0.84 * R
    if (s < 7) return R * lerp(0.84, 1.0, smoothstep(0, 7, s))
    if (s < 18) return R * (1.0 + 0.045 * Math.sin(((s - 7) / 11) * Math.PI))
    const f = (s - 18) / (L - 18)
    return R * (1 - 0.93 * Math.pow(f, 1.35))
  }

  // ——— cuerpo ———
  _body() {
    const M = this.M, RS = this.RS, per = RS + 1
    const nv = (M + 1) * per
    this.bPos = new Float32Array(nv * 3); this.bNrm = new Float32Array(nv * 3)
    const uv = new Float32Array(nv * 2)
    // v acumulado: las escamas mantienen su proporción aunque el cuerpo adelgace
    const { ROWS } = { ROWS: 22 }
    let vAcc = 0
    this.vAt = new Float32Array(M + 1)
    for (let i = 0; i <= M; i++) {
      const s = (i / M) * this.L
      if (i > 0) {
        const r = this.radiusAt(s)
        const circ = 2 * Math.PI * r
        const scaleW = circ / 24, rowH = scaleW * 0.55
        vAcc += (this.L / M) / (rowH * ROWS)
      }
      this.vAt[i] = vAcc
      for (let j = 0; j < per; j++) { const v = i * per + j; uv[v * 2] = j / RS; uv[v * 2 + 1] = vAcc }
    }
    const idx = new Uint32Array(M * RS * 6)
    let k = 0
    for (let i = 0; i < M; i++) for (let j = 0; j < RS; j++) {
      const a = i * per + j, b = a + per
      idx[k++] = a; idx[k++] = b; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1; idx[k++] = a + 1
    }
    const g = new THREE.BufferGeometry()
    this.bPosA = new THREE.BufferAttribute(this.bPos, 3).setUsage(THREE.DynamicDrawUsage)
    this.bNrmA = new THREE.BufferAttribute(this.bNrm, 3).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('position', this.bPosA); g.setAttribute('normal', this.bNrmA); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    this.bAO = new Float32Array(nv).fill(1)
    this.bAOA = new THREE.BufferAttribute(this.bAO, 1).setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('aAO', this.bAOA)
    g.setIndex(new THREE.BufferAttribute(idx, 1))
    this.body = new THREE.Mesh(g, this.bodyMat)
    this.body.castShadow = this.body.receiveShadow = true
    this.body.frustumCulled = false
    this.group.add(this.body)
    // perfil de la sección (vientre algo aplanado, cresta dorsal)
    this.cs = []
    for (let j = 0; j <= RS; j++) {
      const th = (j / RS) * Math.PI * 2
      let x = Math.sin(th), y = Math.cos(th)
      if (y < 0) y *= 0.86
      x *= 1.04
      y += 0.07 * Math.exp(-Math.pow(Math.atan2(Math.sin(th), Math.cos(th)) / 0.22, 2))
      // normal 2D aproximada de la sección
      let nx = Math.sin(th) / 1.04, ny = Math.cos(th) / (Math.cos(th) < 0 ? 0.86 : 1)
      const l = Math.hypot(nx, ny); nx /= l; ny /= l
      const belly = smoothstep(0.55, 0.85, -Math.cos(th))
      this.cs.push({ x, y, nx, ny, belly })
    }
    // marcos por anillo (reutilizados por espinas y patas)
    this.ringP = new Float32Array((M + 1) * 3); this.ringT = new Float32Array((M + 1) * 3); this.ringN = new Float32Array((M + 1) * 3)
  }

  // ——— cinemática ———
  // contexto de pose para un instante: marco de la cabeza y rotación de pose
  ctx(t) {
    const st = Object.assign({}, DEFAULT_POSE, this.stateFn(t))
    const c = { st, t, P0: new THREE.Vector3(), T0: new THREE.Vector3(), N0: new THREE.Vector3(), X0: new THREE.Vector3(), F: new THREE.Vector3(), U: new THREE.Vector3(), q: new THREE.Quaternion() }
    st.track.sample(st.p, c.P0, c.T0, c.N0)
    c.X0.crossVectors(c.N0, c.T0)
    // vibración del rugido
    const sh = st.shake
    const yaw = st.yaw + sh * 0.05 * noise1(t * 22, this.seed), pitch = st.pitch + sh * 0.05 * noise1(t * 25, this.seed + 3), roll = st.roll + sh * 0.04 * noise1(t * 19, this.seed + 7)
    _q.setFromAxisAngle(c.N0, yaw)
    _q2.setFromAxisAngle(c.X0, -pitch); _q.multiply(_q2)
    _q2.setFromAxisAngle(c.T0, roll); _q.multiply(_q2)
    c.q.copy(_q)
    c.F.copy(c.T0).applyQuaternion(c.q)
    c.U.copy(c.N0).applyQuaternion(c.q)
    c.dT = new THREE.Vector3().subVectors(c.T0, c.F) // para doblar el cuello
    return c
  }

  // posición en la curva (sin cuello) con ondulación
  _raw(c, s, P, T, N) {
    const st = c.st
    st.track.sample(st.p - s, P, T, N)
    const e = st.undulate * smoothstep(1.5, 9, s) * (1 + 0.7 * smoothstep(0.55 * this.L, this.L, s))
    if (e > 0) {
      const ph = (s / 15) * Math.PI * 2 - c.t * 2.8 * st.waveSpeed + this.wavePhase
      _X.crossVectors(N, T)
      P.addScaledVector(N, 0.55 * e * Math.sin(ph)).addScaledVector(_X, 0.32 * e * Math.sin(ph * 0.72 + 1.3))
    }
  }

  // marco del cuerpo en s (incluye cuello y ondulación); T apunta hacia la cabeza
  frameAt(c, s, P, T, N) {
    const d = 0.25
    this._raw(c, s, P, T, N)
    this._raw(c, s - d, _P2, _T2, _N2)
    const ax = _P2.x, ay = _P2.y, az = _P2.z
    this._raw(c, s + d, _P2, _T2, _N2)
    if (s < this.SN) {
      const SN = this.SN
      const h = u => { u = clamp(u); return u * u * u - 2 * u * u + u }
      const k0 = h(s / SN) * SN, km = h((s - d) / SN) * SN, kp = h((s + d) / SN) * SN
      P.addScaledVector(c.dT, k0)
      T.set(ax + c.dT.x * km - (_P2.x + c.dT.x * kp), ay + c.dT.y * km - (_P2.y + c.dT.y * kp), az + c.dT.z * km - (_P2.z + c.dT.z * kp)).normalize()
      const w = 1 - smoothstep(0, SN, s)
      _qi.identity().slerp(c.q, w * w * (3 - 2 * w))
      N.applyQuaternion(_qi)
    } else {
      T.set(ax - _P2.x, ay - _P2.y, az - _P2.z).normalize()
    }
    N.addScaledVector(T, -N.dot(T)).normalize()
  }

  // matriz de la cabeza (origen en la articulación del cuello)
  headMatrix(c, out) {
    _X.crossVectors(c.U, c.F)
    out.makeBasis(_X, c.U, c.F).setPosition(c.P0)
    return out
  }

  // ——— cabeza ———
  _head() {
    const P = this.pal
    this.head = new THREE.Group()
    this.head.matrixAutoUpdate = false
    this.group.add(this.head)
    const mouthMask = (z, th) => smoothstep(HEAD.mouthZ - 0.15, HEAD.mouthZ + 0.15, z) * smoothstep(HEAD.mouthA + 0.12, HEAD.mouthA - 0.06, Math.abs(th - Math.PI))
    const hg = buildLoft(HEAD, { rings: 110, segs: 64, mask: mouthMask })
    this.headMesh = new THREE.Mesh(hg, this.headMat)
    this.headMesh.castShadow = this.headMesh.receiveShadow = true
    this.head.add(this.headMesh)
    // mandíbula
    this.jaw = new THREE.Group()
    this.jaw.position.set(...JAW.hinge)
    this.head.add(this.jaw)
    const jawMask = (z, th) => smoothstep(3.9, 3.7, z) * smoothstep(0.55, 0.42, Math.min(th, Math.PI * 2 - th))
    const jg = buildLoft(JAW, { rings: 80, segs: 48, mask: jawMask })
    jg.translate(-JAW.hinge[0], -JAW.hinge[1], -JAW.hinge[2])
    this.jawMesh = new THREE.Mesh(jg, this.headMat)
    this.jawMesh.castShadow = this.jawMesh.receiveShadow = true
    this.jaw.add(this.jawMesh)
    // garganta (fondo oscuro de la boca)
    // gira la mitad que la mandíbula para rellenar el hueco lateral de la boca abierta
    this.throatPivot = new THREE.Group()
    this.throatPivot.position.set(...JAW.hinge)
    this.head.add(this.throatPivot)
    const thr = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), this.throatMat)
    thr.scale.set(0.5, 0.2, 1.0); thr.position.set(0 - JAW.hinge[0], -0.3 - JAW.hinge[1], 1.35 - JAW.hinge[2])
    this.throatPivot.add(thr)
    this.throat = thr
    // dientes
    const toothGeo = new THREE.ConeGeometry(1, 1, 8); toothGeo.translate(0, -0.5, 0) // punta hacia -y
    const teeth = []
    const p = [0, 0, 0]
    for (const side of [1, -1]) {
      for (let z = 1.4; z <= 4.05; z += 0.265) {
        const th = Math.PI - side * 0.75
        loftPoint(HEAD, z, th, p)
        const fang = Math.abs(z - 3.52) < 0.14
        const L = fang ? 0.36 : z > 3.8 ? 0.12 : 0.075 + 0.03 * Math.sin(z * 9)
        teeth.push({ pos: [p[0] * 0.9, p[1] + 0.03, z], len: L, r: fang ? 0.08 : 0.04, dir: [-side * 0.12, -1, -0.18], jaw: false })
      }
      for (let z = 1.45; z <= 3.75; z += 0.29) {
        const th = side * 0.75
        loftPoint(JAW, z, th, p)
        const fang = Math.abs(z - 3.19) < 0.15
        const L = fang ? 0.34 : 0.08 + 0.02 * Math.sin(z * 7)
        teeth.push({ pos: [p[0] * 0.9, p[1] - 0.03, z], len: L, r: fang ? 0.07 : 0.035, dir: [-side * 0.1, 1, -0.12], jaw: true })
      }
    }
    const up = new THREE.Vector3(0, -1, 0)
    for (const tooth of teeth) {
      const m = new THREE.Mesh(toothGeo, this.toothMat)
      const d = new THREE.Vector3(...tooth.dir).normalize()
      m.quaternion.setFromUnitVectors(up, d)
      m.scale.set(tooth.r, tooth.len, tooth.r)
      if (tooth.jaw) { m.position.set(tooth.pos[0] - JAW.hinge[0], tooth.pos[1] - JAW.hinge[1], tooth.pos[2] - JAW.hinge[2]); this.jaw.add(m) }
      else { m.position.set(...tooth.pos); this.head.add(m) }
    }
    // ojos con párpado
    this.eyes = []
    for (const side of [1, -1]) {
      const pivot = new THREE.Group()
      pivot.position.set(0.7 * side, 0.52, 1.79)
      const look = new THREE.Vector3(0.52 * side, 0.1, 0.85).normalize()
      pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), look)
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), this.eyeMat)
      // la textura polar tiene el centro de la pupila en el polo +y de la esfera
      pivot.add(eye)
      // párpado superior: casquete semiesférico que gira desde atrás-arriba (abierto) hasta el frente (cerrado)
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.218, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), this.headMat)
      const lidPivot = new THREE.Group()
      lidPivot.add(lid)
      pivot.add(lidPivot)
      this.head.add(pivot)
      this.eyes.push({ pivot, lidPivot })
    }
    // cuernos de ciervo
    const h0 = new THREE.Color(P.horn0), h1 = new THREE.Color(P.horn1)
    for (const s of [1, -1]) {
      const main = [[0.36 * s, 0.98, 0.55], [0.55 * s, 1.5, -0.3], [0.76 * s, 1.85, -1.3], [0.82 * s, 2.05, -2.4], [0.72 * s, 2.12, -3.25]]
      const t1 = [[0.6 * s, 1.62, -0.55], [0.72 * s, 2.2, -0.35], [0.8 * s, 2.62, -0.62]]
      const t2 = [[0.8 * s, 1.94, -1.75], [0.98 * s, 2.45, -1.65], [1.1 * s, 2.78, -1.98]]
      const t3 = [[0.8 * s, 2.06, -2.6], [0.95 * s, 2.5, -2.85]]
      this.head.add(this._mesh(taperTube(main, 0.21, 0.035, 30, 12, [h0, h1], 1.2), this.hornMat, true))
      this.head.add(this._mesh(taperTube(t1, 0.11, 0.022, 14, 8, [h0.clone().lerp(h1, 0.4), h1], 1.2), this.hornMat, true))
      this.head.add(this._mesh(taperTube(t2, 0.1, 0.02, 14, 8, [h0.clone().lerp(h1, 0.55), h1], 1.2), this.hornMat, true))
      this.head.add(this._mesh(taperTube(t3, 0.07, 0.016, 10, 8, [h0.clone().lerp(h1, 0.7), h1], 1.2), this.hornMat, true))
      // oreja: aleta corta
      const ear = [[0.86 * s, 0.62, 0.45], [1.15 * s, 0.75, -0.05], [1.35 * s, 0.82, -0.45]]
      this.head.add(this._mesh(taperTube(ear, 0.13, 0.01, 12, 8, null, 1), this.limbMat, true))
    }
    // lengua (tubo dinámico en espacio de mandíbula)
    this.tongue = new TubeBatch([16], 10, { colors: false })
    this.tongueMesh = new THREE.Mesh(this.tongue.geometry, this.tongueMat)
    this.tongueMesh.frustumCulled = false
    this.jaw.add(this.tongueMesh)
  }

  _mesh(geo, mat, shadow = false) { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = shadow; return m }

  // ——— espinas dorsales ———
  _spines() {
    // púa cónica de sección elíptica (fina de lado, larga a lo largo del lomo), curvada hacia la cola:
    // base en z ∈ [-0.5, 0.5], altura y ∈ [0,1]
    const g = new THREE.BufferGeometry()
    const pos = [], col = [], idx = []
    const c0 = new THREE.Color(this.pal.spine0), c1 = new THREE.Color(this.pal.spine1)
    const rows = 12, segs = 12
    for (let i = 0; i < rows; i++) {
      const f = i / rows
      const zc = -0.55 * f * f - 0.1 * f
      const rz = 0.5 * Math.pow(1 - f, 1.15), rx = 0.085 * Math.pow(1 - f, 0.85)
      const c = c0.clone().lerp(c1, Math.pow(f, 1.4))
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2
        // perfil de hoja: borde de ataque redondeado, borde de salida afilado
        const sa = Math.sin(a), ca = Math.cos(a)
        pos.push(rx * ca * (1 - 0.55 * Math.max(0, -sa)), f, zc + rz * sa)
        col.push(c.r, c.g, c.b)
      }
    }
    const tipI = rows * segs
    pos.push(0, 1.0, -0.65); col.push(c1.r, c1.g, c1.b)
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < segs; j++) {
      const a = i * segs + j, b = i * segs + (j + 1) % segs, c = a + segs, d = b + segs
      idx.push(a, b, c, b, d, c)
    }
    for (let j = 0; j < segs; j++) idx.push((rows - 1) * segs + j, (rows - 1) * segs + (j + 1) % segs, tipI)
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.setIndex(idx); g.computeVertexNormals()
    this.spineS = []
    for (let s = 0.6; s < this.L - 2.2; s += 0.44) this.spineS.push(s)
    this.spines = new THREE.InstancedMesh(g, this.spineMat, this.spineS.length)
    this.spines.castShadow = true
    this.spines.frustumCulled = false
    this.group.add(this.spines)
  }

  // ——— patas ———
  _legs() {
    // 4 patas × (tubo de pata + 4 dedos); garras aparte
    this.legBatch = new TubeBatch([22, 7, 7, 7, 7, 22, 7, 7, 7, 7, 22, 7, 7, 7, 7, 22, 7, 7, 7, 7], 12, { uvs: true, colors: false })
    this.legMesh = new THREE.Mesh(this.legBatch.geometry, this.limbMat)
    this.legMesh.castShadow = this.legMesh.receiveShadow = true
    this.legMesh.frustumCulled = false
    this.group.add(this.legMesh)
    this.clawBatch = new TubeBatch(Array(16).fill(8), 8, { colors: false })
    this.clawMesh = new THREE.Mesh(this.clawBatch.geometry, this.clawMat)
    this.clawMesh.castShadow = true
    this.clawMesh.frustumCulled = false
    this.group.add(this.clawMesh)
  }

  // cinemática de una pata: devuelve puntos clave en mundo
  legKin(c, li, out) {
    const front = li < 2, side = li % 2 === 0 ? 1 : -1
    const s = this.legS[front ? 0 : 1]
    this.frameAt(c, s, _P, _T, _N)
    _X.crossVectors(_N, _T)
    const r = this.radiusAt(s)
    const st = c.st
    const reach = front ? st.legF : st.legH
    const ph = c.t * (front ? 3.1 : 2.7) + (side > 0 ? 0 : Math.PI) + (front ? 0 : 1.3) + this.seed
    const pad = st.paddle * 0.35 * Math.sin(ph)
    const a = clamp(reach + pad, -1, 1)
    // dirección del brazo: de recogido (-1) a extendido hacia delante (+1)
    const tuck = [-0.85, -0.35, 0.42], fwd = [0.78, -0.18, 0.62], mid = [0.05, -0.62, 0.78]
    const mix3 = (u) => (u < 0 ? tuck.map((v, k) => lerp(mid[k], v, -u)) : fwd.map((v, k) => lerp(mid[k], v, u)))
    const d = mix3(a)
    const root = out.root.copy(_P).addScaledVector(_X, side * r * 0.72).addScaledVector(_N, -r * 0.42)
    const dir = _v.set(0, 0, 0).addScaledVector(_T, d[0]).addScaledVector(_N, d[1]).addScaledVector(_X, side * d[2]).normalize()
    const l1 = front ? 1.55 : 1.75, l2 = front ? 1.45 : 1.55
    out.elbow.copy(root).addScaledVector(dir, l1)
    // antebrazo: se dobla hacia delante/abajo; al agarrar apunta al frente
    const bend = lerp(0.9, 0.35, (a + 1) / 2)
    const d2 = _v2.copy(dir).applyAxisAngle(_X, side > 0 ? bend : bend).normalize()
    d2.addScaledVector(_T, 0.35 + 0.3 * a).addScaledVector(_N, -0.25).normalize()
    out.wrist.copy(out.elbow).addScaledVector(d2, l2)
    out.fwd.copy(d2)
    out.T.copy(_T); out.N.copy(_N); out.X.copy(_X).multiplyScalar(side)
    out.r = r; out.a = a; out.side = side
    return out
  }

  // ——— crines, bigotes, barba y mechones ———
  // muchos mechones finos con variación de color por mechón (pocos y gruesos parecen pinchos de plástico)
  _strands() {
    const P = this.pal, R = rng(this.seed * 101 + 7)
    const S = []
    const hc0 = new THREE.Color(P.hair0), hc1 = new THREE.Color(P.hair1)
    const wc0 = new THREE.Color(P.whisker0), wc1 = new THREE.Color(P.whisker1)
    const tint = (c, k) => c.clone().multiplyScalar(1 + (R() - 0.5) * 2 * k)
    const add = o => S.push(Object.assign({ segs: 9, lag: 0.32, flutter: 0.12, curl: 0.4, cexp: 1.4 }, o, { c0: tint(o.c0 || hc0, 0.25), c1: tint(o.c1 || hc1, 0.18) }))
    // bigotes largos
    for (const s of [1, -1]) {
      add({ bind: 'head', root: [0.46 * s, 0.32, 4.02], dir: [1.0 * s, 0.15, -0.35], len: 6.8, r0: 0.022, r1: 0.003, segs: 18, lag: 0.6, flutter: 0.4, curl: 0.5 * s, curlAx: [0, 1, 0], wob: 0.3, c0: wc0, c1: wc1, droop: 0.12, cexp: 1 })
      add({ bind: 'head', root: [0.5 * s, 0.05, 3.7], dir: [0.7 * s, -0.45, -0.5], len: 2.6, r0: 0.016, r1: 0.003, segs: 10, lag: 0.4, flutter: 0.2, curl: 0.5, wob: 0.15, c0: wc0, c1: wc1, droop: 0.2, cexp: 1 })
    }
    // patillas (mejillas)
    for (const s of [1, -1]) for (let i = 0; i < 14; i++) {
      const f = R()
      add({ bind: 'head', root: [s * lerp(0.98, 0.86, f), lerp(-0.05, 0.62, f), lerp(1.05, 0.25, f)], dir: [s * 0.55, lerp(-0.1, 0.35, f) + (R() - 0.5) * 0.3, -0.85], len: 1.5 + R() * 1.6, r0: 0.05, r1: 0.003, curl: 0.8 + R() * 0.7, curlAx: [0, s, 0.3], wob: 0.18, n: 6, rc: 0.09 })
    }
    // nuca
    for (let i = 0; i < 46; i++) {
      const a = (R() - 0.5) * 2.4, z = lerp(0.95, -0.6, R())
      const y = Math.cos(a) * 1.05, x = Math.sin(a) * 1.0
      add({ bind: 'head', root: [x, y, z], dir: [x * 0.4, 0.35 + y * 0.2, -1], len: 2.2 + R() * 2.4, r0: 0.055, r1: 0.003, segs: 11, curl: 0.7 + R() * 0.8, curlAx: [1, (R() - 0.5) * 0.6, 0], wob: 0.22, n: 7, rc: 0.14 })
    }
    // cejas en llama
    for (const s of [1, -1]) for (let i = 0; i < 7; i++) {
      const f = i / 6
      add({ bind: 'head', root: [s * lerp(0.62, 0.86, f), lerp(1.0, 0.86, f), lerp(1.95, 1.2, f)], dir: [s * 0.35, 0.65, -0.65], len: 0.6 + R() * 0.6, r0: 0.04, r1: 0.003, curl: 1.0, curlAx: [s, 0, 0], lag: 0.15, flutter: 0.05, n: 3, rc: 0.05 })
    }
    // barba (en la mandíbula)
    for (let i = 0; i < 22; i++) {
      const z = lerp(1.7, 3.5, R()), x = (R() - 0.5) * 0.7
      add({ bind: 'jaw', root: [x, -0.66 + (z - 1.7) * 0.06, z], dir: [x * 0.5, -0.8, -0.55], len: 0.9 + R() * 1.1, r0: 0.045, r1: 0.003, curl: 0.5, curlAx: [1, 0, 0], wob: 0.2, n: 5, rc: 0.08 })
    }
    // crin del cuello (por encima del lomo, no en los flancos)
    for (let i = 0; i < 32; i++) {
      const s = Math.pow(R(), 1.3) * 7 + 0.3, th = (R() - 0.5) * 1.1
      add({ bind: 'body', s, th, dir: [0, 0.6, -1], len: (1.6 + R() * 1.8) * (1 - s / 12), r0: 0.05, r1: 0.003, curl: 0.6 + R() * 0.6, wob: 0.22, n: 6, rc: 0.1 })
    }
    // penacho de la cola
    for (let i = 0; i < 30; i++) {
      const s = this.L - R() * 3.8, th = (R() - 0.5) * 3.6
      add({ bind: 'body', s, th, dir: [0, 0.3, -1], len: 1.5 + R() * 2.0, r0: 0.055, r1: 0.003, curl: 0.6 + R() * 0.4, lag: 0.38, wob: 0.2, n: 7, rc: 0.14 })
    }
    // mechones de los codos
    for (let li = 0; li < 4; li++) for (let i = 0; i < 6; i++) {
      add({ bind: 'leg', leg: li, off: [(R() - 0.5) * 0.25, (R() - 0.5) * 0.25, (R() - 0.5) * 0.25], dir: [0, 0.3, -1], len: 0.8 + R() * 0.9, r0: 0.045, r1: 0.003, curl: 0.7, wob: 0.18, n: 5, rc: 0.07 })
    }
    // hijos de cada guía: pelos finos que se agrupan hacia la punta (mechones)
    for (const st of S) {
      const n = st.n || 1
      st.kids = []
      for (let k = 0; k < n; k++) {
        let o = new THREE.Vector3()
        if (n > 1) { do o.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); while (o.lengthSq() > 1); o.multiplyScalar(st.rc) }
        const cr = n > 1 ? st.r0 * (0.32 + R() * 0.18) : st.r0
        st.kids.push({ o, lf: n > 1 ? 0.72 + R() * 0.28 : 1, ph: R() * 100, cr, clump: 0.7 + R() * 0.25, c0: tint(st.c0, 0.12), c1: tint(st.c1, 0.12) })
      }
    }
    this.strandList = S
    this.hair = new TubeBatch(S.flatMap(s => s.kids.map(() => s.segs + 1)), 5, { colors: true, tangents: true })
    this.hairMesh = new THREE.Mesh(this.hair.geometry, this.hairMat)
    this.hairMesh.castShadow = true
    this.hairMesh.frustumCulled = false
    this.group.add(this.hairMesh)
    // forma en reposo (espacio local del anclaje): x lateral, y arriba, z adelante
    for (const st of S) {
      const pts = []
      const d = new THREE.Vector3(...st.dir).normalize()
      const ax = new THREE.Vector3(...(st.curlAx || [1, 0, 0])).normalize()
      let p = new THREE.Vector3(...(st.root || [0, 0, 0]))
      const seg = st.len / st.segs
      const wobAx = new THREE.Vector3().crossVectors(d, ax).normalize()
      const wph = R() * 6.28
      for (let k = 0; k <= st.segs; k++) {
        pts.push(p.clone())
        d.applyAxisAngle(ax, (st.curl / st.segs) * (0.5 + k / st.segs))
        if (st.wob) d.applyAxisAngle(wobAx, st.wob * Math.sin(wph + k * 0.9))
        if (st.droop) d.y -= st.droop / st.segs, d.normalize()
        p = p.clone().addScaledVector(d, seg)
      }
      st.rest = pts
      st.seg = seg
      st.phase = R() * 100
      st.rad = [...Array(st.segs + 1)].map((_, k) => lerp(st.r0, st.r1, Math.pow(k / st.segs, 0.75)))
    }
    this._sp = new Float32Array(30 * 3); this._cp = new Float32Array(30 * 3); this._cr = new Float32Array(30)
  }

  // ——— actualización por fotograma ———
  update(t) {
    const c = this.ctx(t)
    const st = c.st
    this.group.visible = st.visible
    if (!st.visible) return c
    this.cur = c
    // cuerpo
    const M = this.M, RS = this.RS, per = RS + 1
    for (let i = 0; i <= M; i++) {
      const s = (i / M) * this.L
      this.frameAt(c, s, _P, _T, _N)
      _X.crossVectors(_N, _T)
      this.ringP.set([_P.x, _P.y, _P.z], i * 3); this.ringT.set([_T.x, _T.y, _T.z], i * 3); this.ringN.set([_N.x, _N.y, _N.z], i * 3)
      const r = this.radiusAt(s) * (i === 0 ? 0.97 : 1)
      const plate = 0.03 * Math.pow(Math.abs(Math.sin(this.vAt[i] * Math.PI * 14 / 1)), 0.5)
      for (let j = 0; j < per; j++) {
        const cs = this.cs[j]
        const rr = r * (1 + plate * cs.belly)
        const v = (i * per + j) * 3
        this.bPos[v] = _P.x + rr * (cs.x * _X.x + cs.y * _N.x)
        this.bPos[v + 1] = _P.y + rr * (cs.x * _X.y + cs.y * _N.y)
        this.bPos[v + 2] = _P.z + rr * (cs.x * _X.z + cs.y * _N.z)
        this.bNrm[v] = cs.nx * _X.x + cs.ny * _N.x
        this.bNrm[v + 1] = cs.nx * _X.y + cs.ny * _N.y
        this.bNrm[v + 2] = cs.nx * _X.z + cs.ny * _N.z
      }
    }
    this.bPosA.needsUpdate = true; this.bNrmA.needsUpdate = true
    // cabeza
    this.headMatrix(c, this.head.matrix)
    this.head.matrixWorldNeedsUpdate = true
    this.jaw.rotation.x = st.jaw * 0.72
    this.throatPivot.rotation.x = st.jaw * 0.36; this.throat.scale.y = 0.2 + st.jaw * 0.24
    // ojos / párpados
    for (const e of this.eyes) e.lidPivot.rotation.x = lerp(-0.25, -2.35, clamp(st.eye))
    // lengua (coordenadas de cabeza con la boca cerrada → espacio de la mandíbula)
    const tp = new Float32Array(16 * 3), tr = new Float32Array(16)
    for (let i = 0; i < 16; i++) {
      const f = i / 15
      const z = lerp(0.75, 2.5 + st.tongue * 1.5, f)
      const y = -0.46 + st.tongue * (0.12 + 0.85 * Math.pow(f, 3))
      const x = Math.sin(f * 3 + t * 4) * 0.04 * st.tongue
      tp.set([x - JAW.hinge[0], y - JAW.hinge[1], z - JAW.hinge[2]], i * 3)
      tr[i] = lerp(0.13, 0.025, Math.pow(f, 1.3))
    }
    this.tongue.setTube(0, tp, tr); this.tongue.commit()
    // espinas
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pp = new THREE.Vector3(), bx = new THREE.Vector3(), mb = new THREE.Matrix4()
    this.spineS.forEach((s, k) => {
      const f = s / this.L * M, i = Math.min(M - 1, Math.floor(f)), u = f - i
      for (let a = 0; a < 3; a++) {
        _P.setComponent(a, lerp(this.ringP[i * 3 + a], this.ringP[i * 3 + 3 + a], u))
        _T.setComponent(a, lerp(this.ringT[i * 3 + a], this.ringT[i * 3 + 3 + a], u))
        _N.setComponent(a, lerp(this.ringN[i * 3 + a], this.ringN[i * 3 + 3 + a], u))
      }
      _T.normalize(); _N.addScaledVector(_T, -_N.dot(_T)).normalize(); bx.crossVectors(_N, _T)
      const r = this.radiusAt(s)
      pp.copy(_P).addScaledVector(_N, r * 1.02)
      const h = (0.45 * smoothstep(0, 2.5, s) * Math.pow(r / this.R, 0.8) + 0.07) * (0.85 + 0.3 * Math.sin(k * 2.3))
      mb.makeBasis(bx, _N, _T).setPosition(pp)
      m.makeScale(h * 0.9, h, h).premultiply(mb)
      this.spines.setMatrixAt(k, m)
    })
    this.spines.instanceMatrix.needsUpdate = true
    // patas
    this._updateLegs(c)
    // crines con inercia
    this._updateStrands(c)
    return c
  }

  _updateLegs(c) {
    const K = { root: new THREE.Vector3(), elbow: new THREE.Vector3(), wrist: new THREE.Vector3(), fwd: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), X: new THREE.Vector3() }
    this.legKinCache = []
    const pts = new Float32Array(22 * 3), rad = new Float32Array(22)
    const fp = new Float32Array(7 * 3), fr = new Float32Array(7), cp = new Float32Array(8 * 3), cr = new Float32Array(8)
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()])
    const tmp = new THREE.Vector3(), base = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3()
    for (let li = 0; li < 4; li++) {
      this.legKin(c, li, K)
      this.legKinCache.push({ wrist: K.wrist.clone(), fwd: K.fwd.clone(), elbow: K.elbow.clone() })
      const front = li < 2
      curve.points[0].copy(K.root).addScaledVector(K.X, -K.r * 0.6)
      curve.points[1].copy(K.root)
      curve.points[2].copy(K.elbow)
      curve.points[3].copy(K.wrist)
      for (let i = 0; i < 22; i++) {
        const f = i / 21
        curve.getPoint(f, tmp)
        pts.set([tmp.x, tmp.y, tmp.z], i * 3)
        rad[i] = (front ? 1 : 1.12) * (f < 0.33 ? lerp(0.5, 0.42, f / 0.33) : f < 0.66 ? lerp(0.42, 0.3, (f - 0.33) / 0.33) : lerp(0.3, 0.2, (f - 0.66) / 0.34))
      }
      this.legBatch.setTube(li * 5, pts, rad, null, null, 0.6, K.N)
      // mano: 3 dedos delante + pulgar
      const grip = clamp(c.st.grab + (c.st.hold && li === 0 ? 1 : 0))
      up.copy(K.N); side.copy(K.X)
      for (let fi = 0; fi < 4; fi++) {
        const spread = fi === 3 ? Math.PI : (fi - 1) * 0.42
        dir.copy(K.fwd).applyAxisAngle(up, spread * (1 - grip * 0.5)).addScaledVector(up, -0.25).normalize()
        base.copy(K.wrist).addScaledVector(dir, 0.12)
        const flen = fi === 3 ? 0.4 : 0.62
        const curl = lerp(0.25, 1.4, grip)
        const ax = tmp.crossVectors(dir, up).normalize()
        const d = dir.clone()
        let p = base.clone()
        for (let k = 0; k < 7; k++) {
          fp.set([p.x, p.y, p.z], k * 3); fr[k] = lerp(0.1, 0.065, k / 6)
          d.applyAxisAngle(ax, -curl / 7)
          p = p.clone().addScaledVector(d, flen / 6)
        }
        this.legBatch.setTube(li * 5 + 1 + fi, fp, fr, null, null, 0.6)
        // garra continuando el dedo, curvada
        const cd = d.clone()
        let q = new THREE.Vector3(fp[18], fp[19], fp[20])
        for (let k = 0; k < 8; k++) {
          cp.set([q.x, q.y, q.z], k * 3); cr[k] = lerp(0.06, 0.004, Math.pow(k / 7, 0.8))
          cd.applyAxisAngle(ax, -0.16 - grip * 0.08)
          q = q.clone().addScaledVector(cd, 0.055)
        }
        this.clawBatch.setTube(li * 4 + fi, cp, cr)
      }
    }
    this.legBatch.commit(); this.clawBatch.commit()
  }

  // anclajes en instantes pasados (inercia): cabeza, mandíbula, cuerpo, patas
  _updateStrands(c) {
    const lags = [0, 0.05, 0.1, 0.16, 0.24, 0.34, 0.46, 0.6]
    const ctxs = lags.map((l, i) => (i === 0 ? c : this.ctx(c.t - l)))
    const headM = ctxs.map(cx => this.headMatrix(cx, new THREE.Matrix4()))
    const jawM = ctxs.map((cx, i) => {
      const j = new THREE.Matrix4().makeRotationX(cx.st.jaw * 0.72)
      j.premultiply(new THREE.Matrix4().makeTranslation(...JAW.hinge))
      j.multiply(new THREE.Matrix4().makeTranslation(-JAW.hinge[0], -JAW.hinge[1], -JAW.hinge[2]))
      return headM[i].clone().multiply(j)
    })
    const bodyCache = new Map()
    const bodyM = (s, th, li) => {
      const key = s * 1000 + th
      if (bodyCache.has(key)) return bodyCache.get(key)
      const arr = ctxs.map(cx => {
        this.frameAt(cx, s, _P, _T, _N)
        _X.crossVectors(_N, _T)
        const r = this.radiusAt(s)
        const nx = Math.sin(th), ny = Math.cos(th)
        const out = new THREE.Vector3().addScaledVector(_X, nx).addScaledVector(_N, ny).normalize()
        const pos = _P.clone().addScaledVector(out, r * 0.95)
        // base local: x = lateral, y = normal de superficie, z = hacia la cabeza
        const lx = new THREE.Vector3().crossVectors(out, _T).normalize()
        return new THREE.Matrix4().makeBasis(lx, out, _T.clone()).setPosition(pos)
      })
      bodyCache.set(key, arr)
      return arr
    }
    const legM = [0, 1, 2, 3].map(li => ctxs.map(cx => {
      const K = { root: new THREE.Vector3(), elbow: new THREE.Vector3(), wrist: new THREE.Vector3(), fwd: new THREE.Vector3(), T: new THREE.Vector3(), N: new THREE.Vector3(), X: new THREE.Vector3() }
      this.legKin(cx, li, K)
      return new THREE.Matrix4().makeBasis(K.X, K.N, K.T).setPosition(K.elbow)
    }))
    const sp = this._sp
    const a = new THREE.Vector3(), b = new THREE.Vector3(), prev = new THREE.Vector3(), d = new THREE.Vector3()
    const speed = this._speed(c)
    let ti = 0
    this.strandList.forEach((st, si) => {
      const mats = st.bind === 'head' ? headM : st.bind === 'jaw' ? jawM : st.bind === 'leg' ? legM[st.leg] : bodyM(st.s, st.th)
      const n = st.segs
      for (let k = 0; k <= n; k++) {
        const lag = st.lag * Math.pow(k / n, 1.15) * clamp(0.35 + speed * 0.05, 0.35, 1.0)
        // localizar intervalo de lags
        let j = 0
        while (j < lags.length - 2 && lags[j + 1] < lag) j++
        const u = clamp((lag - lags[j]) / (lags[j + 1] - lags[j]))
        const rp = st.rest[k]
        if (st.bind === 'body' || st.bind === 'leg') {
          // reposo relativo a la raíz (dir en base local)
          const rr = st.rest[k].clone().sub(st.rest[0])
          if (st.bind === 'leg') rr.add(new THREE.Vector3(...st.off))
          a.copy(rr).applyMatrix4(mats[j]); b.copy(rr).applyMatrix4(mats[j + 1])
        } else {
          a.copy(rp).applyMatrix4(mats[j]); b.copy(rp).applyMatrix4(mats[j + 1])
        }
        a.lerp(b, u)
        // aleteo
        const fl = st.flutter * Math.pow(k / n, 1.5) * (1 + speed * 0.04)
        if (fl > 0) {
          a.x += fl * noise1(c.t * 3.1 + st.phase + k * 0.35, 1)
          a.y += fl * noise1(c.t * 2.7 + st.phase + k * 0.33, 2)
          a.z += fl * noise1(c.t * 3.4 + st.phase + k * 0.31, 3)
        }
        // longitud constante desde la raíz
        if (k > 0) {
          d.subVectors(a, prev)
          const l = d.length() || 1
          a.copy(prev).addScaledVector(d, st.seg / l)
        }
        prev.copy(a)
        sp[k * 3] = a.x; sp[k * 3 + 1] = a.y; sp[k * 3 + 2] = a.z
      }
      // hijos: desplazados de la guía en perpendicular, convergiendo hacia la punta
      const cp = this._cp, cr = this._cr
      for (const kid of st.kids) {
        for (let k = 0; k <= n; k++) {
          const u = k * kid.lf, i0 = Math.min(n - 1, Math.floor(u)), f = u - i0
          const ia = Math.max(0, i0 - 1), ib = Math.min(n, i0 + 2)
          d.set(sp[ib * 3] - sp[ia * 3], sp[ib * 3 + 1] - sp[ia * 3 + 1], sp[ib * 3 + 2] - sp[ia * 3 + 2]).normalize()
          a.copy(kid.o).addScaledVector(d, -kid.o.dot(d))
          const w = (1 - kid.clump * Math.pow(k / n, 1.3)) * (1 + 0.35 * noise1(k * 0.55 + kid.ph, 5))
          cp[k * 3] = sp[i0 * 3] + (sp[i0 * 3 + 3] - sp[i0 * 3]) * f + a.x * w
          cp[k * 3 + 1] = sp[i0 * 3 + 1] + (sp[i0 * 3 + 4] - sp[i0 * 3 + 1]) * f + a.y * w
          cp[k * 3 + 2] = sp[i0 * 3 + 2] + (sp[i0 * 3 + 5] - sp[i0 * 3 + 2]) * f + a.z * w
          cr[k] = lerp(kid.cr, st.r1, Math.pow(k / n, 0.75))
        }
        this.hair.setTube(ti++, cp, cr, kid.c0, kid.c1, 1, null, st.cexp ?? 1.4)
      }
    })
    this.hair.commit()
  }

  _speed(c) {
    const c2 = this.ctx(c.t - 0.05)
    return c.P0.distanceTo(c2.P0) / 0.05
  }

  // ——— consultas para cámara, efectos y coreografía ———
  headPos(t, local = [0, 0, 2.2], out = new THREE.Vector3()) {
    const c = this.ctx(t)
    return out.set(...local).applyMatrix4(this.headMatrix(c, _m))
  }
  headFrame(t) { const c = this.ctx(t); return { pos: c.P0.clone(), fwd: c.F.clone(), up: c.U.clone() } }
  bodyPos(t, s, out = new THREE.Vector3()) { const c = this.ctx(t); this.frameAt(c, s, out, _T, _N); return out }
  // palma de la mano delantera derecha (para sostener la perla)
  handPos(out = new THREE.Vector3()) {
    const k = this.legKinCache && this.legKinCache[0]
    if (!k) return out
    return out.copy(k.wrist).addScaledVector(k.fwd, 0.45)
  }
}

// Oclusión ambiental de contacto: cada anillo del cuerpo (y la cabeza) se aproxima por esferas;
// la oclusión de una esfera vista desde un punto con normal N ≈ cosθ·r²/d² (ángulo sólido ponderado).
// Oscurece las zonas donde los cuerpos se enroscan o se tocan, también entre los dos dragones.
export function computeContactAO(dragons) {
  const cx = [], cy = [], cz = [], cr = [], cs = [], cd = [], cw = []
  const STEP = 3
  const hp = new THREE.Vector3()
  dragons.forEach((d, di) => {
    if (!d.group.visible || !d.cur) return
    const sp = (STEP * d.L) / d.M
    for (let i = 0; i <= d.M; i += STEP) {
      const s = (i / d.M) * d.L, r = d.radiusAt(s)
      cx.push(d.ringP[i * 3]); cy.push(d.ringP[i * 3 + 1]); cz.push(d.ringP[i * 3 + 2]); cr.push(r); cs.push(s); cd.push(di); cw.push(Math.min(1, sp / (2 * r)) * 1.6)
    }
    const hm = d.headMatrix(d.cur, new THREE.Matrix4())
    for (const [z, r] of [[1.1, 1.0], [2.6, 0.7], [3.8, 0.5]]) {
      hp.set(0, 0.1, z).applyMatrix4(hm)
      cx.push(hp.x); cy.push(hp.y); cz.push(hp.z); cr.push(r); cs.push(-z); cd.push(di); cw.push(1)
    }
  })
  const n = cx.length
  dragons.forEach((d, di) => {
    if (!d.group.visible || !d.cur) return
    const per = d.RS + 1, P = d.bPos, N = d.bNrm, A = d.bAO
    for (let i = 0; i <= d.M; i++) {
      const s = (i / d.M) * d.L
      for (let j = 0; j < per; j++) {
        const v = i * per + j, px = P[v * 3], py = P[v * 3 + 1], pz = P[v * 3 + 2], nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2]
        let occ = 0
        for (let k = 0; k < n; k++) {
          const r = cr[k]
          if (cd[k] === di && Math.abs(cs[k] - s) < 2.6 * r + (cs[k] < 0 ? 4 : 0)) continue
          const dx = cx[k] - px, dy = cy[k] - py, dz = cz[k] - pz
          const d2 = dx * dx + dy * dy + dz * dz
          if (d2 > 36 * r * r) continue
          const dist = Math.sqrt(d2), cos = (dx * nx + dy * ny + dz * nz) / dist
          if (cos <= 0) continue
          occ += cw[k] * cos * Math.min(1, (r * r) / d2)
        }
        A[v] = Math.exp(-1.3 * occ)
      }
    }
    d.bAOA.needsUpdate = true
  })
}

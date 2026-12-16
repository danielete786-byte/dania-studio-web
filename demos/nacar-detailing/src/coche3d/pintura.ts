// Pintura del coche: colores a elegir, y el parche de shader que la ensucia de polvo y la deja limpia
// (y mojada un instante) por donde pasa el frente del aclarado.
import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three'

export type Uniforms = {
  uPolvo: { value: number }
  uFrente: { value: number }
  uEspuma: { value: number }
  uTiempo: { value: number }
  uLargo: { value: [number, number] }   // z de la trasera y del morro (espacio del coche)
}

export const crearUniforms = (zTrasera: number, zMorro: number): Uniforms => ({
  uPolvo: { value: 1 }, uFrente: { value: -0.15 }, uEspuma: { value: 0 }, uTiempo: { value: 0 },
  uLargo: { value: [zTrasera, zMorro] },
})

import { PALETA, type ColorId } from './paleta.ts'
export { PALETA, type ColorId, type Acabado, type Pintura } from './paleta.ts'

/** Solo toca color y laca: el parche de polvo (onBeforeCompile) y los uniforms siguen igual. */
export function aplicarAcabado(mats: { p1: MeshPhysicalMaterial; p2: MeshPhysicalMaterial; tapiceria: MeshStandardMaterial }, id: ColorId): void {
  const a = PALETA[id]
  for (const [mat, capa] of [[mats.p1, a.p1], [mats.p2, a.p2]] as const) {
    mat.color.set(capa.color)
    mat.metalness = capa.metalness
    mat.roughness = capa.roughness
    mat.clearcoat = capa.clearcoat
    mat.clearcoatRoughness = capa.clearcoatRoughness
    mat.iridescence = capa.iridescence ?? 0
  }
  mats.tapiceria.color.set(a.tapiceria)
}

const GLSL_RUIDO = /* glsl */`
uniform float uPolvo; uniform float uFrente; uniform float uTiempo; uniform vec2 uLargo;
varying vec3 vPosMundo; varying vec3 vNormalMundo;
float nacarHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nacarRuido(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(nacarHash(i), nacarHash(i + vec3(1,0,0)), f.x), mix(nacarHash(i + vec3(0,1,0)), nacarHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(nacarHash(i + vec3(0,0,1)), nacarHash(i + vec3(1,0,1)), f.x), mix(nacarHash(i + vec3(0,1,1)), nacarHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`
const POLVO = 'vec3(0.323, 0.291, 0.235)'   // #9A9184 en lineal

const sustituir = (src: string, ancla: string, extra: string) => {
  if (!src.includes(ancla)) throw new Error(`Falta ${ancla} en el shader: ¿ha cambiado la versión de three?`)
  return src.replace(ancla, ancla + '\n' + extra)
}

/** Polvo con ruido donde el aclarado aún no ha pasado; franja mojada justo detrás del frente. */
export function ensuciar(mat: MeshPhysicalMaterial, u: Uniforms): void {
  mat.customProgramCacheKey = () => 'nacar-polvo'
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uPolvo: u.uPolvo, uFrente: u.uFrente, uTiempo: u.uTiempo, uLargo: u.uLargo })
    let v = 'varying vec3 vPosMundo; varying vec3 vNormalMundo;\n' + shader.vertexShader
    v = sustituir(v, '#include <project_vertex>',
      'vPosMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNormalMundo = normalize(mat3(modelMatrix) * objectNormal);')
    let f = GLSL_RUIDO + shader.fragmentShader
    f = sustituir(f, '#include <color_fragment>', `
      float nacarLargo = clamp((vPosMundo.z - uLargo.x) / (uLargo.y - uLargo.x), 0.0, 1.0);
      float nacarSucio = uPolvo * smoothstep(uFrente - 0.01, uFrente + 0.03, nacarLargo);
      float nacarGrano = 0.82 + 0.18 * nacarRuido(vPosMundo * 70.0) - 0.2 * nacarRuido(vPosMundo * 3.1);   // película fina, no manchas
      float nacarArriba = 0.6 + 0.4 * max(vNormalMundo.y, 0.0);                                             // más polvo arriba
      float nacarCapa = nacarSucio * clamp(nacarGrano * nacarArriba, 0.0, 1.0);
      float nacarMojado = smoothstep(uFrente - 0.14, uFrente - 0.02, nacarLargo) * (1.0 - step(uFrente, nacarLargo));
      diffuseColor.rgb = mix(diffuseColor.rgb, ${POLVO}, nacarCapa * 0.78);
      diffuseColor.rgb *= 1.0 - 0.15 * nacarMojado;`)
    f = sustituir(f, '#include <roughnessmap_fragment>',
      'roughnessFactor = mix(roughnessFactor, 0.85, nacarCapa);\nroughnessFactor = mix(roughnessFactor, 0.02, nacarMojado);')
    f = sustituir(f, '#include <metalnessmap_fragment>', 'metalnessFactor = mix(metalnessFactor, 0.0, nacarCapa);')
    f = sustituir(f, '#include <lights_physical_fragment>', '#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1.0 - nacarCapa;\n#endif')
    shader.vertexShader = v
    shader.fragmentShader = f
  }
  mat.needsUpdate = true
}

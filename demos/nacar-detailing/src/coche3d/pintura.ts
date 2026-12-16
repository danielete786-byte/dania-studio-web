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

export type ColorId = 'grafito' | 'nacar' | 'carmin' | 'glaciar'
export type Acabado = { color: string; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; iridescence?: number }
export type Pintura = { nombre: string; muestra: string; p1: Acabado; p2: Acabado; tapiceria: string }

// p1 = carrocería, p2 = techo, faldones y detalles (el modelo es bicolor)
export const PALETA: Record<ColorId, Pintura> = {
  grafito: {
    nombre: 'Grafito', muestra: '#2A2E37', tapiceria: '#6E1410',
    p1: { color: '#1C1F26', metalness: 0.6, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#0C0D11', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  nacar: {
    nombre: 'Nácar', muestra: '#E9E4DA', tapiceria: '#CFC6B6',
    p1: { color: '#E9E4DA', metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.7 },
    p2: { color: '#1A1B20', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  carmin: {
    nombre: 'Carmín', muestra: '#9E1414', tapiceria: '#1A1A1D',
    p1: { color: '#8E0B0B', metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#111215', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  glaciar: {
    nombre: 'Glaciar', muestra: '#3D86A8', tapiceria: '#E2DDD3',
    p1: { color: '#2E6F8E', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#0E1216', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
}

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
const POLVO = 'vec3(0.254, 0.220, 0.171)'   // #8A8173 en lineal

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
      float nacarGrano = nacarRuido(vPosMundo * 9.0) * 0.6 + nacarRuido(vPosMundo * 2.3) * 0.4;
      float nacarArriba = 0.55 + 0.45 * max(vNormalMundo.y, 0.0);
      float nacarCapa = nacarSucio * clamp(nacarGrano * nacarArriba * 1.5, 0.0, 1.0);
      float nacarMojado = smoothstep(uFrente - 0.14, uFrente - 0.02, nacarLargo) * (1.0 - step(uFrente, nacarLargo));
      diffuseColor.rgb = mix(diffuseColor.rgb, ${POLVO}, nacarCapa * 0.85);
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

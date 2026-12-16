// Manta de espuma: una capa continua que envuelve la carrocería (como la «manta» del SVG). Reutiliza la
// geometría de cada pieza, la hincha a lo largo de la normal con bultos de ruido y le dibuja celdillas
// de burbuja. Crece de abajo arriba con uEspuma y se deshace (y resbala) cuando pasa el frente del aclarado.
import { Color, Group, Mesh, MeshPhysicalMaterial, Object3D } from 'three'
import type { Uniforms } from './pintura'

const lin = (hex: string) => { const c = new Color(hex).lerp(new Color('#ffffff'), 0.22); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})` }

const RUIDO = /* glsl */`
float mantaHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float mantaRuido(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(mantaHash(i), mantaHash(i + vec3(1,0,0)), f.x), mix(mantaHash(i + vec3(0,1,0)), mantaHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(mantaHash(i + vec3(0,0,1)), mantaHash(i + vec3(1,0,1)), f.x), mix(mantaHash(i + vec3(0,1,1)), mantaHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
uniform float uEspuma; uniform float uFrente; uniform vec2 uLargo; uniform vec2 uAltura;
varying vec3 vPosM; varying float vAlturaM; varying float vLargoM;
`

const CELDAS = /* glsl */`
vec3 mantaHash3(vec3 p) { return vec3(mantaHash(p), mantaHash(p + 19.19), mantaHash(p + 47.31)); }
float mantaCeldas(vec3 p) {            // ~0 en las paredes entre burbujas
  vec3 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(x, y, z), r = g + mantaHash3(i + g) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return sqrt(d2) - sqrt(d1);
}
`

export function crearManta(cuerpos: Mesh[], u: Uniforms, yMin: number, yMax: number): Object3D {
  const uAltura = { value: [yMin, yMax] }
  const mat = new MeshPhysicalMaterial({ roughness: 0.4, sheen: 0.6, sheenColor: new Color('#ffffff'), iridescence: 0.5, iridescenceIOR: 1.3 })
  mat.customProgramCacheKey = () => 'nacar-manta'
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uEspuma: u.uEspuma, uFrente: u.uFrente, uLargo: u.uLargo, uAltura })
    if (!shader.vertexShader.includes('#include <project_vertex>')) throw new Error('Falta project_vertex: ¿otra versión de three?')
    shader.vertexShader = RUIDO + shader.vertexShader.replace('#include <project_vertex>', /* glsl */`
      vec4 wPosManta = modelMatrix * vec4(transformed, 1.0);
      vec3 nManta = normalize(mat3(modelMatrix) * objectNormal);
      vAlturaM = clamp((wPosManta.y - uAltura.x) / (uAltura.y - uAltura.x), 0.0, 1.0);
      vLargoM = clamp((wPosManta.z - uLargo.x) / (uLargo.y - uLargo.x), 0.0, 1.0);
      float bultos = mantaRuido(wPosManta.xyz * 7.0) * 0.7 + mantaRuido(wPosManta.xyz * 19.0) * 0.3;
      float creceM = smoothstep(vAlturaM * 0.8, vAlturaM * 0.8 + 0.18, uEspuma);
      float lavadoM = smoothstep(0.0, 0.08, uFrente - vLargoM);
      wPosManta.xyz += nManta * (0.012 + 0.05 * bultos) * creceM * (1.0 - lavadoM);
      wPosManta.y -= 0.3 * lavadoM;
      vPosM = wPosManta.xyz;
      vec4 mvPosition = viewMatrix * wPosManta;
      gl_Position = projectionMatrix * mvPosition;`)
    shader.fragmentShader = RUIDO + CELDAS + shader.fragmentShader
      .replace('#include <clipping_planes_fragment>', /* glsl */`#include <clipping_planes_fragment>
        float mantaCrece = smoothstep(vAlturaM * 0.8 - 0.02, vAlturaM * 0.8 + 0.04, uEspuma + (mantaRuido(vPosM * 11.0) - 0.5) * 0.1);
        if (mantaCrece < 0.5 || uFrente - vLargoM + (mantaRuido(vPosM * 9.0) - 0.5) * 0.05 > 0.0) discard;`)
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        float mantaZona = vLargoM * 3.0 + (mantaRuido(vPosM * 2.5) - 0.5) * 0.9;
        vec3 mantaTono = mix(mix(${lin('#FF6FB5')}, ${lin('#4CC9F0')}, smoothstep(0.85, 1.15, mantaZona)), ${lin('#FFD23F')}, smoothstep(1.85, 2.15, mantaZona));
        mantaTono = mix(mantaTono, ${lin('#F7F5FC')}, smoothstep(0.6, 0.72, mantaRuido(vPosM * 4.0 + 7.0)) * 0.9);
        float mantaPared = 1.0 - smoothstep(0.0, 0.18, mantaCeldas(vPosM * 22.0));
        diffuseColor.rgb = mix(mantaTono * 0.85, vec3(1.0), mantaPared * 0.5);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(0.5, 0.25, mantaPared);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.26;')
  }
  const grupo = new Group()
  for (const c of cuerpos) {
    c.updateMatrixWorld()
    const capa = new Mesh(c.geometry, mat)
    capa.matrixAutoUpdate = false
    capa.matrix.copy(c.matrixWorld)
    capa.frustumCulled = false
    grupo.add(capa)
  }
  return grupo
}

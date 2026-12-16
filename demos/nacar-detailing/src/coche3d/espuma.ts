// Espuma de colores pegada a la carrocería: miles de burbujas instanciadas en puntos de la superficie.
// Todo el movimiento (brotar, temblar, caer con el aclarado) va en el shader, guiado por los uniforms.
import {
  Color, InstancedBufferAttribute, InstancedMesh, Matrix3, Matrix4, Mesh, MeshPhysicalMaterial, Quaternion,
  SphereGeometry, Vector3,
} from 'three'
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js'
import type { Uniforms } from './pintura'

const TONOS = ['#FF6FB5', '#4CC9F0', '#FFD23F']   // trasera → morro: rosa, azul, amarillo
const BLANCO = '#F7F5FC'

const azar = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

export function crearEspuma(cuerpos: Mesh[], n: number, segmentos: number, u: Uniforms): InstancedMesh {
  const rnd = azar(42)
  // Un muestreador por malla, elegido en proporción a su superficie
  const fuentes = cuerpos.map(m => {
    m.updateMatrixWorld()
    const s = new MeshSurfaceSampler(m).build()
    const escala = new Vector3().setFromMatrixScale(m.matrixWorld)
    return { malla: m, s, area: s.distribution![s.distribution!.length - 1] * escala.x * escala.y, normal: new Matrix3().getNormalMatrix(m.matrixWorld) }
  })
  const total = fuentes.reduce((a, f) => a + f.area, 0)
  const elegir = () => { let r = rnd() * total; for (const f of fuentes) if ((r -= f.area) <= 0) return f; return fuentes[fuentes.length - 1] }

  const [zT, zM] = u.uLargo.value
  const p = new Vector3(), nrm = new Vector3()
  const puntos: { p: Vector3; r: number; largo: number }[] = []
  while (puntos.length < n) {
    const f = elegir()
    f.s.sample(p, nrm)
    p.applyMatrix4(f.malla.matrixWorld); nrm.applyMatrix3(f.normal).normalize()
    if (nrm.y < -0.3) continue                    // los bajos no se cubren: la espuma resbala
    const r = 0.012 + 0.045 * Math.pow(rnd(), 2.6)  // muchas pequeñas, pocas grandes
    // separadas de la carrocería lo justo para asomar por encima de la manta
    puntos.push({ p: p.clone().addScaledVector(nrm, 0.035 + 0.4 * r), r, largo: Math.min(1, Math.max(0, (p.z - zT) / (zM - zT))) })
  }
  const yMin = Math.min(...puntos.map(b => b.p.y)), yMax = Math.max(...puntos.map(b => b.p.y))

  const geo = new SphereGeometry(1, segmentos, Math.max(6, Math.round(segmentos * 0.75)))
  const aparece = new Float32Array(n), largo = new Float32Array(n)
  const mat = new MeshPhysicalMaterial({
    roughness: 0.14, sheen: 1, sheenColor: new Color('#ffffff'), sheenRoughness: 0.3,
    iridescence: 0.8, iridescenceIOR: 1.3, envMapIntensity: 1.1,
  })
  const malla = new InstancedMesh(geo, mat, n)
  const m4 = new Matrix4(), q = new Quaternion(), esc = new Vector3(), color = new Color()
  puntos.forEach((b, i) => {
    malla.setMatrixAt(i, m4.compose(b.p, q, esc.setScalar(b.r)))
    const zona = Math.min(2, Math.max(0, Math.floor(b.largo * 3 + (rnd() - 0.5) * 0.9)))
    malla.setColorAt(i, color.set(rnd() < 0.14 ? BLANCO : TONOS[zona]))
    aparece[i] = Math.min(0.88, ((b.p.y - yMin) / (yMax - yMin || 1)) * 0.8 + rnd() * 0.12)
    largo[i] = b.largo
  })
  geo.setAttribute('aAparece', new InstancedBufferAttribute(aparece, 1))
  geo.setAttribute('aLargo', new InstancedBufferAttribute(largo, 1))

  mat.customProgramCacheKey = () => 'nacar-espuma'
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { uEspuma: u.uEspuma, uFrente: u.uFrente, uTiempo: u.uTiempo })
    shader.vertexShader = 'attribute float aAparece; attribute float aLargo;\nuniform float uEspuma; uniform float uFrente; uniform float uTiempo;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float lavado = smoothstep(0.0, 0.06, uFrente - aLargo);
        float crece = smoothstep(aAparece, aAparece + 0.12, uEspuma) * (1.0 - lavado);
        transformed *= crece * (1.0 + 0.05 * sin(uTiempo * 2.2 + aLargo * 23.0 + aAparece * 11.0));
        transformed.y -= 0.25 * lavado / max(length(instanceMatrix[0].xyz), 1e-4);`)
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ndiffuseColor.rgb = mix(vColor, vec3(1.0), 0.4);   // pastel, como la manta\ntotalEmissiveRadiance += diffuseColor.rgb * 0.3;\n#endif')
  }
  malla.frustumCulled = false
  return malla
}

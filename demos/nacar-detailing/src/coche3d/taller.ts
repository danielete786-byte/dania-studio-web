// El taller: un entorno de luz propio (techo de hexágonos LED y dos tiras laterales) que la laca
// refleja de verdad, y un suelo pulido que refleja el coche y se funde con el fondo de la página.
import {
  BackSide, Box3, BoxGeometry, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, Object3D, PMREMGenerator,
  PlaneGeometry, RingGeometry, Scene, ShaderMaterial, Texture, Vector3, WebGLRenderer,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

const R_HEX = 0.38, ALTO_TECHO = 4

export function crearEntorno(renderer: WebGLRenderer): Texture {
  const sala = new Scene()
  sala.add(new Mesh(new BoxGeometry(30, 12, 30).translate(0, 5.99, 0), new MeshBasicMaterial({ color: new Color('#2A2D36'), side: BackSide })))
  const suelo = new Mesh(new PlaneGeometry(30, 30), new MeshBasicMaterial({ color: new Color('#16181E') }))
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = 0.001
  sala.add(suelo)
  // Rejilla de hexágonos (misma proporción que el techo LED dibujado en la portada)
  const w = Math.sqrt(3) * R_HEX, anillos = []
  for (let fila = -12; fila <= 12; fila++)
    for (let col = -10; col <= 10; col++) {
      const g = new RingGeometry(R_HEX - 0.06, R_HEX, 6, 1).rotateX(Math.PI / 2).rotateY(Math.PI / 6)
      anillos.push(g.translate(col * w + (fila % 2 ? w / 2 : 0), ALTO_TECHO, fila * 1.5 * R_HEX))
    }
  sala.add(new Mesh(mergeGeometries(anillos), new MeshBasicMaterial({ color: new Color(9, 9.3, 10), side: BackSide })))
  // Dos tiras de luz a los lados: dibujan las líneas largas de brillo en los costados
  for (const x of [-6, 6]) {
    const tira = new Mesh(new PlaneGeometry(12, 0.9), new MeshBasicMaterial({ color: new Color(4, 4.1, 4.4) }))
    tira.position.set(x, 1.7, 0); tira.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
    sala.add(tira)
  }
  const pmrem = new PMREMGenerator(renderer)
  const entorno = pmrem.fromScene(sala, 0.01, 0.1, 50).texture
  pmrem.dispose()
  return entorno
}

const SHADER_REFLEJO = {
  name: 'ReflejoSuelo',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uReflejo: { value: 0.12 }, uRadio: { value: 4 } },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vPos;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vPos = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uReflejo; uniform float uRadio; varying vec4 vUv; varying vec3 vPos;
    void main() {
      vec2 uv = vUv.xy / vUv.w, px = 1.5 / vec2(textureSize(tDiffuse, 0));
      vec4 c = texture2D(tDiffuse, uv) * 0.36;                       // desenfoque corto: suelo pulido, no espejo
      c += (texture2D(tDiffuse, uv + vec2(px.x, 0.)) + texture2D(tDiffuse, uv - vec2(px.x, 0.))
          + texture2D(tDiffuse, uv + vec2(0., px.y)) + texture2D(tDiffuse, uv - vec2(0., px.y))) * 0.16;
      float fundido = 1.0 - smoothstep(uRadio * 0.35, uRadio, length(vPos.xz));
      gl_FragColor = vec4(c.rgb, c.a * uReflejo * fundido);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}

function sombraContacto(caja: Box3): Mesh {
  const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 128
  const ctx = lienzo.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64)
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.55, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128)
  const t = caja.getSize(new Vector3())
  const m = new Mesh(new PlaneGeometry(t.x * 1.35, t.z * 1.2), new MeshBasicMaterial({ map: new CanvasTexture(lienzo), transparent: true, depthWrite: false }))
  m.rotation.x = -Math.PI / 2; m.position.set((caja.min.x + caja.max.x) / 2, 0.004, (caja.min.z + caja.max.z) / 2)
  return m
}

/** Devuelve el suelo; `userData.fijarReflejo(v)` sube o baja la intensidad del reflejo (0..1). */
export function crearSuelo(conReflejo: boolean, caja: Box3): Object3D {
  const grupo = new Group()
  grupo.add(sombraContacto(caja))
  if (!conReflejo) { grupo.userData.fijarReflejo = () => {}; return grupo }
  const ancho = Math.min(1024, Math.round(innerWidth * Math.min(devicePixelRatio, 2) * 0.5))
  const espejo = new Reflector(new PlaneGeometry(16, 16), {
    textureWidth: ancho, textureHeight: Math.round(ancho * (innerHeight / innerWidth)), shader: SHADER_REFLEJO, multisample: 0,
  })
  const mat = espejo.material as ShaderMaterial
  mat.transparent = true; mat.depthWrite = false
  espejo.rotation.x = -Math.PI / 2; espejo.position.y = -0.002
  grupo.add(espejo)
  grupo.userData.fijarReflejo = (v: number) => { mat.uniforms.uReflejo.value = v }
  return grupo
}

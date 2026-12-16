// Cortina de agua del aclarado: una lámina vertical de chorros que recorre el coche de la trasera al
// morro siguiendo uFrente, con gotas cayendo alrededor.
import {
  AdditiveBlending, Box3, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, Object3D, PlaneGeometry,
  Points, ShaderMaterial, Vector3,
} from 'three'
import type { Uniforms } from './pintura'

const AZUL = new Color('#D6F2FF')

export function crearCortina(caja: Box3, u: Uniforms): Object3D {
  const t = caja.getSize(new Vector3()), alto = t.y * 1.7
  const grupo = new Group()
  grupo.position.x = (caja.min.x + caja.max.x) / 2

  const lamina = new Mesh(new PlaneGeometry(t.x * 1.5, alto, 1, 1).translate(0, alto / 2, 0), new ShaderMaterial({
    uniforms: { uTiempo: u.uTiempo, uColor: { value: AZUL } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uTiempo; uniform vec3 uColor; varying vec2 vUv;
      float h(float n) { return fract(sin(n) * 43758.5453); }
      void main() {
        float col = floor(vUv.x * 70.0), x = fract(vUv.x * 70.0);
        float chorro = smoothstep(0.5, 0.0, abs(x - 0.5 - (h(col) - 0.5) * 0.4)) * (0.35 + 0.65 * h(col + 3.1));
        float ola = 0.55 + 0.45 * sin((vUv.y * 9.0 + uTiempo * (5.0 + 3.0 * h(col + 7.0))) + h(col) * 6.28);
        float borde = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x) * smoothstep(1.0, 0.72, vUv.y);
        float bruma = smoothstep(0.45, 0.0, vUv.y) * 0.22;                      // agua pulverizada abajo
        float a = (chorro * ola * 0.8 + bruma) * borde;
        gl_FragColor = vec4(uColor * a, a);
      }`,
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  }))
  grupo.add(lamina)

  // Gotas: caen en bucle dentro de una franja alrededor de la lámina
  const n = 500, pos = new Float32Array(n * 3), semilla = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * t.x * 1.5
    pos[i * 3 + 1] = Math.random() * alto
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5
    semilla[i] = Math.random()
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(pos, 3))
  geo.setAttribute('aSemilla', new BufferAttribute(semilla, 1))
  const gotas = new Points(geo, new ShaderMaterial({
    uniforms: { uTiempo: u.uTiempo, uColor: { value: AZUL }, uAlto: { value: alto } },
    vertexShader: /* glsl */`
      attribute float aSemilla; uniform float uTiempo; uniform float uAlto;
      void main() {
        vec3 p = position; p.y = mod(p.y - uTiempo * (2.5 + 2.0 * aSemilla), uAlto);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.0 + 3.0 * aSemilla) * (6.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: 'uniform vec3 uColor; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uColor, 0.8 * (1.0 - d * 2.0)); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  }))
  gotas.frustumCulled = false
  grupo.add(gotas)
  grupo.visible = false
  return grupo
}

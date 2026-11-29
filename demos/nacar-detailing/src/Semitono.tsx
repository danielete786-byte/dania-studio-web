import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Semitono en vivo (skill efectos-dither, shader 2) con dos cambios: los puntos toman el color de la espuma
// y crecen cerca del cursor. Sin ratón, el «cursor» da vueltas solo.
const FRAG = /* glsl */ `
uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uImgRes; uniform float uTime; uniform vec2 uMouse;
uniform float uCell; uniform vec3 uPaper; uniform float uFuerza;
varying vec2 vUv;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec2 coverUv(vec2 uv) {
  float rs = uRes.x / uRes.y, ri = uImgRes.x / uImgRes.y;
  vec2 k = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * k + 0.5;
}
void main() {
  vec2 p = vUv * uRes;
  vec2 q = rot(0.6) * p;
  vec2 center = (floor(q / uCell) + 0.5) * uCell;
  vec2 uvC = (rot(-0.6) * center) / uRes;
  vec3 col = texture2D(uTex, coverUv(uvC)).rgb;
  float d = clamp((luma(col) - 0.08) / 0.92, 0.0, 1.0);          // luces = puntos grandes (fondo oscuro)
  vec2 a = vec2(uRes.x / uRes.y, 1.0);
  float cerca = smoothstep(0.32, 0.0, distance(uvC * a, uMouse * a));
  float r = uCell * 0.5 * sqrt(d) * (1.0 + uFuerza * cerca);
  float tinta = 1.0 - smoothstep(r - 1.0, r + 1.0, length(q - center));
  vec3 punto = mix(col, vec3(1.0), 0.12) * (1.0 + 0.25 * cerca);
  gl_FragColor = vec4(mix(uPaper, punto, tinta), 1.0);
}`

const hex = (h: string) => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)

export default function Semitono({ src, alt }: { src: string; alt: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: false }) }
    catch { el.innerHTML = `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover"/>`; return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const dpr = Math.min(devicePixelRatio, 2)
    const u: Record<string, THREE.IUniform> = {
      uTex: { value: null }, uRes: { value: new THREE.Vector2() }, uImgRes: { value: new THREE.Vector2(16, 9) },
      uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.62, 0.5) },
      uCell: { value: 11 * dpr }, uPaper: { value: hex('#0E0F13') }, uFuerza: { value: 0.9 },
    }
    const tex = new THREE.TextureLoader().load(src, t => { u.uImgRes.value.set(t.image.width, t.image.height); render() })
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false
    u.uTex.value = tex
    const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FRAG,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' })
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat))
    const render = () => renderer.render(scene, cam)
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight); renderer.getDrawingBufferSize(u.uRes.value); render() }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()

    const objetivo = u.uMouse.value.clone()
    let tocado = 0
    const mover = (e: PointerEvent) => { const r = el.getBoundingClientRect()
      objetivo.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); tocado = performance.now() }
    el.addEventListener('pointermove', mover)
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop); if (!visible) return
      if (performance.now() - tocado > 2500) {      // piloto automático si nadie mueve el cursor
        const s = t / 1000
        objetivo.set(0.5 + 0.32 * Math.sin(s * 0.5), 0.5 + 0.28 * Math.sin(s * 0.8 + 1))
      }
      u.uMouse.value.lerp(objetivo, 0.08); u.uTime.value = t / 1000; render()
    }
    if (!reducido) raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', mover)
      tex.dispose(); mat.dispose(); renderer.dispose(); el.innerHTML = '' }
  }, [src])
  return <div ref={host} className="h-full w-full" role="img" aria-label={alt} />
}

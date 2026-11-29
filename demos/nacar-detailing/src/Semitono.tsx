import { useEffect, useRef } from 'react'

// Semitono en vivo (skill efectos-dither) con WebGL directo: sin three.js, que pesaba 450 KB solo para
// pintar un rectángulo. Los puntos toman el color de la espuma y crecen cerca del cursor;
// sin ratón, el «cursor» da vueltas solo.
const VERT = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`
const FRAG = `
precision highp float;
uniform sampler2D uTex; uniform vec2 uRes; uniform vec2 uImgRes; uniform vec2 uMouse;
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
  float d = clamp((luma(col) - 0.08) / 0.92, 0.0, 1.0);
  vec2 a = vec2(uRes.x / uRes.y, 1.0);
  float cerca = smoothstep(0.32, 0.0, distance(uvC * a, uMouse * a));
  float r = uCell * 0.5 * sqrt(d) * (1.0 + uFuerza * cerca);
  float tinta = 1.0 - smoothstep(r - 1.0, r + 1.0, length(q - center));
  vec3 punto = mix(col, vec3(1.0), 0.12) * (1.0 + 0.25 * cerca);
  gl_FragColor = vec4(mix(uPaper, punto, tinta), 1.0);
}`

export default function Semitono({ src, alt }: { src: string; alt: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'width:100%;height:100%;display:block'
    const gl = canvas.getContext('webgl', { antialias: false })
    const respaldo = () => { el.innerHTML = `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover"/>` }
    if (!gl) { respaldo(); return }
    const sh = (tipo: number, codigo: string) => {
      const s = gl.createShader(tipo)!; gl.shaderSource(s, codigo); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
      return s
    }
    const prog = gl.createProgram()!
    try { gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog) }
    catch (e) { console.warn(e); respaldo(); return }
    gl.useProgram(prog)
    el.appendChild(canvas)
    // Un triángulo que cubre toda la pantalla
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const dpr = Math.min(devicePixelRatio, 2)
    gl.uniform1f(u('uCell'), 11 * dpr); gl.uniform3f(u('uPaper'), 14 / 255, 15 / 255, 19 / 255); gl.uniform1f(u('uFuerza'), 0.9)
    gl.uniform2f(u('uImgRes'), 16, 9); gl.uniform1i(u('uTex'), 0)

    let listo = false
    const tex = gl.createTexture()
    const img = new Image()
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      gl.uniform2f(u('uImgRes'), img.width, img.height); listo = true; dibujar()
    }
    img.src = src

    const raton = { x: 0.62, y: 0.5 }, objetivo = { ...raton }
    const dibujar = () => {
      if (!listo) return
      gl.uniform2f(u('uMouse'), raton.x, raton.y); gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const resize = () => {
      canvas.width = Math.round(el.clientWidth * dpr); canvas.height = Math.round(el.clientHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u('uRes'), canvas.width, canvas.height); dibujar()
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()

    let tocado = 0
    const mover = (e: PointerEvent) => { const r = el.getBoundingClientRect()
      objetivo.x = (e.clientX - r.left) / r.width; objetivo.y = 1 - (e.clientY - r.top) / r.height; tocado = performance.now() }
    el.addEventListener('pointermove', mover)
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop); if (!visible) return
      if (performance.now() - tocado > 2500) {          // piloto automático si nadie mueve el cursor
        const s = t / 1000; objetivo.x = 0.5 + 0.32 * Math.sin(s * 0.5); objetivo.y = 0.5 + 0.28 * Math.sin(s * 0.8 + 1)
      }
      raton.x += (objetivo.x - raton.x) * 0.08; raton.y += (objetivo.y - raton.y) * 0.08; dibujar()
    }
    if (!reducido) raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', mover)
      gl.getExtension('WEBGL_lose_context')?.loseContext(); el.innerHTML = '' }
  }, [src])
  return <div ref={host} className="h-full w-full" role="img" aria-label={alt} />
}

# Efectos en vivo con shaders (three.js) y CSS

Índice: 1 componente base (three.js) · 1b base ligera sin three.js · 2 halftone · 3 Bayer · 4 pixelado · 5 distorsión + aberración · 6 grano · 7 texturas CSS

**¿Cuál de las dos bases?** Si la página ya carga three.js (por ejemplo, para una escena 3D), usa la 1. Si no, usa la **1b**: pesa unos 4 KB frente a los ~450 KB de three.js, y para pintar un rectángulo con un shader no hace falta más. Los fragment shaders de las secciones 2-6 sirven para las dos.

Todos los fragment shaders comparten la cabecera de la sección 1. Las texturas se dejan en su espacio de color por defecto (sin `colorSpace`) y el shader no hace conversión de color: así los colores pasan tal cual, sin lavarse ni oscurecerse.

## 1. Componente base (React + three.js)

Plano a pantalla completa con una textura (imagen o vídeo) y un fragment shader intercambiable.

```tsx
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Props = { src: string; fragment: string; video?: boolean; uniforms?: Record<string, THREE.IUniform>; className?: string; alt: string }

export default function EfectoShader({ src, fragment, video, uniforms = {}, className, alt }: Props) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true }) }
    catch { el.innerHTML = `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover"/>`; return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    let tex: THREE.Texture, vid: HTMLVideoElement | undefined
    if (video) {
      vid = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' })
      vid.play().catch(() => {}); tex = new THREE.VideoTexture(vid)
    } else tex = new THREE.TextureLoader().load(src, t => { u.uImgRes.value.set(t.image.width, t.image.height); render() })
    tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false

    const u: Record<string, THREE.IUniform> = {
      uTex: { value: tex }, uRes: { value: new THREE.Vector2() }, uImgRes: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, ...uniforms }
    const mat = new THREE.ShaderMaterial({ uniforms: u, fragmentShader: fragment,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' })
    const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat))

    const render = () => renderer.render(scene, cam)
    const resize = () => { renderer.setSize(el.clientWidth, el.clientHeight); renderer.getDrawingBufferSize(u.uRes.value); render() }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect()
      u.uMouse.value.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height) }
    el.addEventListener('pointermove', onMove)

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (!visible) return
      if (vid && vid.videoWidth) u.uImgRes.value.set(vid.videoWidth, vid.videoHeight)
      u.uTime.value = t / 1000; render() }
    if (!reduced) raf = requestAnimationFrame(loop)

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', onMove)
      vid?.pause(); tex.dispose(); mat.dispose(); renderer.dispose(); el.innerHTML = '' }
  }, [src, fragment, video])
  return <div ref={host} className={className} role="img" aria-label={alt} />
}
```

Cabecera común de los fragment shaders (pégala al principio de cada uno):

```glsl
uniform sampler2D uTex;
uniform vec2 uRes;      // tamaño del canvas en píxeles reales
uniform vec2 uImgRes;   // tamaño de la imagen o vídeo
uniform float uTime;
uniform vec2 uMouse;    // 0-1, origen abajo a la izquierda
varying vec2 vUv;

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// Encaja la imagen como object-fit: cover
vec2 coverUv(vec2 uv) {
  float rs = uRes.x / uRes.y, ri = uImgRes.x / uImgRes.y;
  vec2 k = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * k + 0.5;
}
vec3 img(vec2 uv) { return texture2D(uTex, coverUv(uv)).rgb; }
```

Uniforms extra: `uniforms={{ uCell: { value: 10 }, uInk: { value: hex('#D4A537') } }}`. Para los colores usa este helper y **no** `new THREE.Color('#…')`: `THREE.Color` convierte el color a espacio lineal y, como el shader no reconvierte, saldría bastante más oscuro.

```ts
const hex = (h: string) => new THREE.Vector3(
  parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)
```

Los tamaños van en píxeles reales del canvas: multiplícalos por `Math.min(devicePixelRatio, 2)` si los piensas en píxeles CSS. Con movimiento reducido el componente no anima: con vídeo, muestra mejor el poster como imagen.

## 1b. Base ligera sin three.js (WebGL directo)

```tsx
import { useEffect, useRef } from 'react'

type Valor = number | number[]
type Props = { src: string; fragment: string; uniforms?: Record<string, Valor>; className?: string; alt: string }
const VERT = 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }'

export default function EfectoShaderLigero({ src, fragment, uniforms = {}, className, alt }: Props) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current!, canvas = document.createElement('canvas')
    canvas.style.cssText = 'width:100%;height:100%;display:block'
    const gl = canvas.getContext('webgl', { antialias: false })
    const respaldo = () => { el.innerHTML = `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover"/>` }
    if (!gl) return respaldo()
    const sh = (t: number, c: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, c); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s }
    const prog = gl.createProgram()!
    try { gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision highp float;\n' + fragment)); gl.linkProgram(prog) }
    catch (e) { console.warn(e); return respaldo() }
    gl.useProgram(prog); el.appendChild(canvas)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())                     // un triángulo que cubre todo
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
    const set = (n: string, v: Valor) => { const l = gl.getUniformLocation(prog, n); if (!l) return
      const a = typeof v === 'number' ? [v] : v
      if (a.length === 1) gl.uniform1f(l, a[0]); else if (a.length === 2) gl.uniform2f(l, a[0], a[1])
      else if (a.length === 3) gl.uniform3f(l, a[0], a[1], a[2]); else gl.uniform4f(l, a[0], a[1], a[2], a[3]) }
    for (const [k, v] of Object.entries(uniforms)) set(k, v)
    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0); set('uImgRes', [16, 9])

    let listo = false
    const img = new Image()
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      // Sin mipmaps y con CLAMP: así WebGL 1 acepta imágenes de cualquier tamaño
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      set('uImgRes', [img.width, img.height]); listo = true; dibujar(performance.now())
    }
    img.src = src

    const dpr = Math.min(devicePixelRatio, 2), raton = [0.5, 0.5]
    const dibujar = (t: number) => { if (!listo) return; set('uTime', t / 1000); set('uMouse', raton); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    const resize = () => { canvas.width = Math.round(el.clientWidth * dpr); canvas.height = Math.round(el.clientHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height); set('uRes', [canvas.width, canvas.height]); dibujar(performance.now()) }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()
    const mover = (e: PointerEvent) => { const r = el.getBoundingClientRect()
      raton[0] = (e.clientX - r.left) / r.width; raton[1] = 1 - (e.clientY - r.top) / r.height }
    el.addEventListener('pointermove', mover)
    let raf = 0, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (visible) dibujar(t) }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', mover)
      gl.getExtension('WEBGL_lose_context')?.loseContext(); el.innerHTML = '' }
  }, [src, fragment])
  return <div ref={host} className={className} role="img" aria-label={alt} />
}
```

Los colores van como arrays 0-1: `const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)`, y se pasan así: `uniforms={{ uCell: 10, uInk: rgb('#D4A537') }}`. Aquí no hay gestión de color: el hex sale tal cual. El componente antepone `precision highp float;` al fragment, así que no la escribas en el shader. Las uniforms `uTex`, `uRes`, `uImgRes`, `uTime` y `uMouse` las rellena él.

## 2. Halftone

```glsl
uniform float uCell;    // separación entre puntos, px (p. ej. 10)
uniform float uAngle;   // radianes (0.785 = 45°)
uniform vec3 uInk;      // color del punto
uniform vec3 uPaper;    // color de fondo
uniform float uInvert;  // 1.0 = puntos en las luces (sobre fondo oscuro)

void main() {
  vec2 p = vUv * uRes;
  vec2 q = rot(uAngle) * p;                       // espacio de la rejilla girada
  vec2 center = (floor(q / uCell) + 0.5) * uCell;
  vec2 uvC = (rot(-uAngle) * center) / uRes;      // centro de la celda en UV
  float d = 1.0 - luma(img(uvC));
  d = mix(d, 1.0 - d, uInvert);
  d = clamp((d - 0.03) / 0.97, 0.0, 1.0);          // el blanco casi puro no deja puntos
  float r = uCell * 0.7071 * sqrt(d);             // área del punto ∝ oscuridad
  float ink = 1.0 - smoothstep(r - 1.0, r + 1.0, length(q - center));
  gl_FragColor = vec4(mix(uPaper, uInk, ink), 1.0);
}
```
Interactivo: haz que `uCell` dependa de la distancia a `uMouse` (puntos más grandes cerca del cursor) o anímalo con el scroll.

## 3. Bayer (tramado ordenado, 2 colores)

```glsl
uniform float uPixel;   // tamaño del píxel, px (2-4)
uniform vec3 uDark;
uniform vec3 uLight;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 px = floor(vUv * uRes / uPixel);
  vec2 uv = (px + 0.5) * uPixel / uRes;           // muestrea el centro del bloque
  float t = bayer8(px) + 1.0 / 128.0;
  gl_FragColor = vec4(luma(img(uv)) > t ? uLight : uDark, 1.0);
}
```
Para una rampa de N colores: `float v = luma * (N - 1.0); float idx = floor(v + t);` y elige el color por índice.

## 4. Pixelado

```glsl
uniform float uPixel;
void main() {
  vec2 uv = (floor(vUv * uRes / uPixel) + 0.5) * uPixel / uRes;
  gl_FragColor = vec4(img(uv), 1.0);
}
```
Transición «de píxeles a nítido»: anima `uPixel` de 40 a 1 con GSAP al entrar en pantalla.

## 5. Distorsión de onda y aberración cromática

```glsl
uniform float uAmount;  // 0 = imagen limpia, 1 = efecto completo (anímalo en hover)

void main() {
  vec2 uv = vUv;
  uv.x += sin(uv.y * 18.0 + uTime * 2.0) * 0.004 * uAmount;   // onda
  vec2 dir = (uv - uMouse) * 0.012 * uAmount;                 // separa canales desde el cursor
  gl_FragColor = vec4(img(uv + dir).r, img(uv).g, img(uv - dir).b, 1.0);
}
```
En hover: `gsap.to(uniforms.uAmount, { value: 1, duration: 0.6, ease: 'power3.out' })` y de vuelta a 0 al salir.

## 6. Grano

Añádelo al final de cualquier shader, antes de escribir `gl_FragColor`:
```glsl
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// ...
col += (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.06;
```

## 7. Texturas de puntos solo con CSS

```css
/* Rejilla de puntos decorativa */
.puntos {
  background-image: radial-gradient(circle, rgb(212 165 55 / .45) 0 1.2px, transparent 1.6px);
  background-size: 12px 12px;
}
/* Que se desvanezca hacia abajo (o hacia los bordes con radial-gradient).
   Ponlo en una capa vacía (<div aria-hidden class="absolute inset-0 puntos puntos-fade">), no en la sección:
   la máscara también ocultaría el contenido. */
.puntos-fade { mask-image: linear-gradient(to bottom, #000 0%, transparent 80%); }
/* Pixel art y Bayer: que el navegador no lo suavice al escalar */
.nitido { image-rendering: pixelated; }
```
Un semitono «de verdad» (puntos que cambian de tamaño según la imagen) no sale bien solo con CSS: usa `dither.py` (estático) o el shader de la sección 2.

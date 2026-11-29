# Escena cinematográfica de dispositivo con three.js

Móvil con canto redondeado, pantalla con vídeo o imagen (que no se ve afectada por la iluminación), reflejos de estudio, luz de recorte en color de marca, sombra de contacto y profundidad de campo. El fondo es un color sólido: la profundidad de campo no conserva la transparencia, así que pon el mismo color que la sección. Úsala cuando el móvil sea **el** protagonista de una sección. Para rejillas con varios móviles, `assets/PhoneMockup.tsx` (CSS) pesa mucho menos.

## Módulo `escenaMovil.ts`

```ts
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export type OpcionesEscena = {
  src: string                 // vídeo o imagen de la pantalla (proporción ~9:19.5)
  fondo?: number              // color de fondo = el de la sección (por defecto blanco)
  luzMarca?: number           // color de la luz de recorte
  marco?: number              // color del cuerpo
  desenfoque?: boolean        // profundidad de campo (BokehPass)
}

export function crearEscenaMovil(el: HTMLElement, o: OpcionesEscena) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  // Sin tone mapping: con EffectComposer se aplicaría a toda la imagen (pantalla y fondo incluidos) y los blancos saldrían grises
  renderer.toneMapping = THREE.NoToneMapping
  el.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(o.fondo ?? 0xffffff)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50)   // focal larga = poca deformación, aspecto «producto»
  cam.position.set(0, 0, 9)

  // Cuerpo
  const W = 1.6, H = 3.3, D = 0.16
  const movil = new THREE.Group(); scene.add(movil)
  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 8, 0.2),
    new THREE.MeshPhysicalMaterial({ color: o.marco ?? 0x15171d, metalness: 0.85, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 }))
  movil.add(cuerpo)

  // Pantalla: forma redondeada con UV normalizadas a 0-1
  const sw = W - 0.1, sh = H - 0.1, r = 0.17
  const s = new THREE.Shape()
  s.moveTo(-sw / 2 + r, -sh / 2); s.lineTo(sw / 2 - r, -sh / 2); s.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + r)
  s.lineTo(sw / 2, sh / 2 - r); s.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - r, sh / 2)
  s.lineTo(-sw / 2 + r, sh / 2); s.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - r)
  s.lineTo(-sw / 2, -sh / 2 + r); s.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + r, -sh / 2)
  const geo = new THREE.ShapeGeometry(s, 12)
  const pos = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / sw + 0.5, pos.getY(i) / sh + 0.5)

  // Recorta el contenido como object-fit: cover para que no se deforme si no es 9:19.5
  const encajar = (w: number, h: number) => {
    const ra = (w / h) / (sw / sh)
    if (ra > 1) { tex.repeat.set(1 / ra, 1); tex.offset.set((1 - 1 / ra) / 2, 0) }
    else { tex.repeat.set(1, ra); tex.offset.set(0, (1 - ra) / 2) }
  }
  let video: HTMLVideoElement | undefined, tex: THREE.Texture
  if (/\.(mp4|webm|mov)(\?|#|$)/i.test(o.src)) {
    const v = video = Object.assign(document.createElement('video'), { src: o.src, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' })
    v.addEventListener('loadedmetadata', () => encajar(v.videoWidth, v.videoHeight))
    v.play().catch(() => {}); tex = new THREE.VideoTexture(v)
  } else tex = new THREE.TextureLoader().load(o.src, t => encajar(t.image.width, t.image.height))
  tex.colorSpace = THREE.SRGBColorSpace
  // MeshBasicMaterial: la pantalla emite su propio color, sin que la ilumine la escena
  const pantalla = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex }))
  pantalla.position.z = D / 2 + 0.002; movil.add(pantalla)
  const isla = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.34, 4, 16), new THREE.MeshBasicMaterial({ color: 0x000000 }))
  isla.rotation.z = Math.PI / 2; isla.scale.z = 0.05; isla.position.set(0, sh / 2 - 0.15, D / 2 + 0.006); movil.add(isla)

  // Luces: principal cálida + recorte en color de marca desde atrás
  const key = new THREE.DirectionalLight(0xfff3e0, 1.6); key.position.set(3, 4, 5); scene.add(key)
  const rim = new THREE.DirectionalLight(o.luzMarca ?? 0xf2c94c, 3); rim.position.set(-4, 2, -4); scene.add(rim)

  // Sombra de contacto: degradado radial en un plano bajo el móvil
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(10,19,48,0.45)'); grad.addColorStop(1, 'rgba(10,19,48,0)')
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }))
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = -H / 2 - 0.35; scene.add(sombra)

  // Pose de reposo: tres cuartos
  movil.rotation.set(0.12, -0.5, 0.04)

  // Postprocesado: profundidad de campo enfocada en el móvil
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, cam))
  if (o.desenfoque !== false) composer.addPass(new BokehPass(scene, cam, { focus: 9, aperture: 0.0015, maxblur: 0.006 }))
  composer.addPass(new OutputPass())

  const resize = () => { const w = el.clientWidth, h = el.clientHeight
    renderer.setSize(w, h); composer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
  const ro = new ResizeObserver(resize); ro.observe(el); resize()

  let raf = 0, visible = true
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; video && (visible ? video.play().catch(() => {}) : video.pause()) })
  io.observe(el)
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches
  const t0 = performance.now()
  const loop = () => { raf = requestAnimationFrame(loop); if (!visible) return
    const t = (performance.now() - t0) / 1000
    if (!reducido) movil.position.y = Math.sin(t * 1.1) * 0.05          // flotación sutil
    composer.render() }
  loop()

  return {
    movil, camara: cam,
    destruir() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); video?.pause()
      tex.dispose(); pmrem.dispose(); composer.dispose(); renderer.dispose(); el.innerHTML = '' },
  }
}
```

## Uso en React

```tsx
useEffect(() => {
  let e: ReturnType<typeof crearEscenaMovil> | undefined
  try { e = crearEscenaMovil(ref.current!, { src: asset('videos/short.mp4') }) }
  catch { ref.current!.innerHTML = `<img src="${asset('mockups/short.webp')}" alt="" style="width:100%;height:100%;object-fit:contain"/>` }
  return () => e?.destruir()
}, [])
// <div ref={ref} className="h-[640px] w-full" role="img" aria-label="Short de marca en un móvil" />
```
Cárgalo con `lazy()` + `Suspense` (como `Logo3D` en este repo) para que three.js no retrase la primera carga.

## Movimiento de cámara con el scroll

```ts
const { movil } = e
gsap.timeline({ scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'bottom top', scrub: 0.8 } })
  .fromTo(movil.rotation, { y: -0.9, x: 0.25 }, { y: 0.35, x: 0.05, ease: 'none' })
  .fromTo(movil.position, { x: 0.6 }, { x: -0.3, ease: 'none' }, 0)
```
Giros pequeños (menos de 60° en total): la maqueta debe enseñar la pantalla, no dar vueltas.

## Ajustes finos

- **Más «cine»**: sube `aperture` (0.003-0.005) y pon objetos desenfocados delante o detrás (otro móvil, formas en color de marca). Sin nada delante ni detrás, la profundidad de campo apenas se nota.
- **Rendimiento**: `BokehPass` es caro en móviles. Desactívalo con `desenfoque: false` cuando `matchMedia('(max-width: 768px)')` se cumpla.
- **Qué poner en pantalla**: contenido vertical (9:16 o 9:19.5). Si es horizontal, se recorta por los lados. Mejor una captura de móvil hecha con `scripts/capturar.mjs` o el vídeo vertical original.

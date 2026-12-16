// Monta el coche 3D de la portada sobre un <canvas> y lo mueve con el progreso del scroll.
// Solo dibuja cuando se ve y cuando algo cambia (o mientras hay espuma o agua animándose).
import {
  Box3, LoadingManager, Material, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera,
  Scene, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { ajustes, type Calidad } from './calidad'
import { cajaDe, encuadrar, type Zona } from './encuadre'
import { crearEspuma } from './espuma'
import { crearManta } from './manta'
import { estadoEn } from './linea'
import { PALETA, aplicarAcabado, crearUniforms, ensuciar, type ColorId } from './pintura'
import { crearEntorno, crearSuelo } from './taller'
import { crearCortina } from './agua'
import { sinDataUri } from './urls'

export type Opciones = {
  lienzo: HTMLCanvasElement
  zona: () => DOMRect                // rectángulo (en pantalla) donde debe caber el coche
  calidad: Exclude<Calidad, 'svg'>
  url: string
  alCargar: () => void
  alFallar: (e: unknown) => void
}
export type ControlCoche3D = { progreso(p: number): void; color(id: ColorId): void; destruir(): void }

const ALTO_COCHE = 0.74   // parte del rectángulo del SVG que ocupa la carrocería (el resto es su reflejo)
// Hay espuma a la vista: desde que empieza a crecer hasta que el aclarado pasa del morro (manta y burbujas ya no se ven)
const conEspuma = (e: ReturnType<typeof estadoEn>) => e.espuma > 0 && e.frente < 1.08

export function montarCoche3D(o: Opciones): ControlCoche3D {
  const aj = ajustes(o.calidad)
  const renderer = new WebGLRenderer({ canvas: o.lienzo, antialias: o.calidad !== 'baja', alpha: true, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.25
  renderer.setPixelRatio(Math.min(devicePixelRatio, aj.pixelRatioMax))
  const escena = new Scene()
  escena.environment = crearEntorno(renderer)
  const camara = new PerspectiveCamera(30, 1, 0.1, 100)

  let p = 0, colorActual: ColorId = 'grafito', vivo = true, visible = true, sucio = true, listo = false
  let giro = 0, giroObjetivo = 0, ultimo = performance.now(), raf = 0
  let caja: Box3 | null = null
  let u: ReturnType<typeof crearUniforms> | null = null
  let suelo: Object3D | null = null, cortina: Object3D | null = null, manta: Object3D | null = null, burbujas: Object3D | null = null
  const mats = { p1: [] as MeshPhysicalMaterial[], p2: [] as MeshPhysicalMaterial[], tapiceria: [] as MeshStandardMaterial[], faro: [] as MeshStandardMaterial[], piloto: [] as MeshStandardMaterial[] }

  const pintar = (id: ColorId) => {
    const n = Math.max(mats.p1.length, mats.p2.length, mats.tapiceria.length)
    for (let i = 0; i < n; i++)
      aplicarAcabado({ p1: mats.p1[i] ?? mats.p1[0], p2: mats.p2[i] ?? mats.p2[0], tapiceria: mats.tapiceria[i] ?? mats.tapiceria[0] }, id)
  }

  const zonaNdc = (): Zona => {
    const c = o.lienzo.getBoundingClientRect(), z = o.zona()
    const x = (v: number) => ((v - c.left) / c.width) * 2 - 1, y = (v: number) => 1 - ((v - c.top) / c.height) * 2
    return { x0: x(z.left), x1: x(z.right), y0: y(z.top + z.height * ALTO_COCHE), y1: y(z.top) }
  }

  const aplicar = () => {
    if (!caja || !u) return
    const e = estadoEn(p)
    u.uEspuma.value = e.espuma
    u.uFrente.value = e.frente
    const fin = PALETA[colorActual]
    for (const [lista, capa] of [[mats.p1, fin.p1], [mats.p2, fin.p2]] as const)
      for (const m of lista) m.clearcoatRoughness = capa.clearcoatRoughness + (1 - e.brillo) * 0.2   // pulido final
    escena.environmentRotation.y = -0.4 + 1.3 * e.brillo                                         // destello que recorre la laca
    suelo?.userData.fijarReflejo(0.14 + 0.26 * e.brillo)
    for (const m of mats.faro) m.emissiveIntensity = 0.15 + 7 * e.faros
    for (const m of mats.piloto) m.emissiveIntensity = 0.3 + 3 * e.faros
    if (cortina) {
      cortina.visible = e.frente > -0.08 && e.frente < 1.08
      const [zT, zM] = u.uLargo.value
      cortina.position.z = zT + e.frente * (zM - zT)
    }
    // Sin espuma no se dibujan: son casi la mitad de los triángulos y en el giro final cada fotograma cuenta
    if (manta) manta.visible = conEspuma(e)
    if (burbujas) burbujas.visible = conEspuma(e)
    if (!e.interactivo) giroObjetivo = 0
    encuadrar(camara, caja, zonaNdc(), e.orbita + giro)
    sucio = true
  }

  const ajustarTamano = () => {
    const { clientWidth: w, clientHeight: h } = o.lienzo
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camara.aspect = w / h
    aplicar()
  }

  const fotograma = (ahora: number) => {
    raf = 0
    if (!vivo || !visible) return
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora
    const e = estadoEn(p)
    const animado = conEspuma(e) || Math.abs(giroObjetivo - giro) > 1e-3
    if (u && animado) { u.uTiempo.value += dt; sucio = true }
    if (Math.abs(giroObjetivo - giro) > 1e-4) { giro += (giroObjetivo - giro) * Math.min(1, dt * 8); aplicar() }
    if (sucio && listo) { renderer.render(escena, camara); sucio = false }
    if (animado || sucio) pedir()
  }
  const pedir = () => { if (!raf && vivo && visible) { ultimo = performance.now(); raf = requestAnimationFrame(fotograma) } }

  // Carga del modelo. Los data: pasan a blob: porque algunas CSP (la del visor de artefactos) bloquean fetch('data:…').
  const blobs: string[] = []
  const soltarBlobs = () => { blobs.forEach(b => URL.revokeObjectURL(b)); blobs.length = 0 }
  const gestor = new LoadingManager()
  gestor.setURLModifier(url => { const r = sinDataUri(url); if (r !== url) blobs.push(r); return r })
  new GLTFLoader(gestor).setMeshoptDecoder(MeshoptDecoder).load(o.url, gltf => {
    soltarBlobs()
    if (!vivo) return
    const coche = gltf.scene
    coche.traverse(obj => {
      const m = obj as Mesh
      if (!m.isMesh) return
      const lista = (Array.isArray(m.material) ? m.material : [m.material]) as Material[]
      lista.forEach((mat, i) => {
        if (mat.name === 'cristal') {
          const cristal = new MeshPhysicalMaterial({ name: 'cristal', color: '#0A0D12', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.6, envMapIntensity: 1.3 })
          if (Array.isArray(m.material)) m.material[i] = cristal; else m.material = cristal
        }
        if (mat.name === 'pintura-1') mats.p1.push(mat as MeshPhysicalMaterial)
        if (mat.name === 'pintura-2') mats.p2.push(mat as MeshPhysicalMaterial)
        if (mat.name === 'tapiceria') mats.tapiceria.push(mat as MeshStandardMaterial)
        if (mat.name === 'faro') mats.faro.push(mat as MeshStandardMaterial)
        if (mat.name === 'piloto') mats.piloto.push(mat as MeshStandardMaterial)
      })
    })
    escena.add(coche)
    caja = cajaDe(coche)
    u = crearUniforms(caja.min.z, caja.max.z)
    for (const m of [...mats.p1, ...mats.p2]) ensuciar(m, u)
    coche.traverse(obj => { const m = obj as Mesh; if (m.isMesh && (m.material as Material).name === 'cristal') ensuciar(m.material as MeshPhysicalMaterial, u!) })
    pintar(colorActual)
    const cuerpos: Mesh[] = []
    coche.traverse(obj => { const m = obj as Mesh; if (m.isMesh && ['pintura-1', 'pintura-2'].includes((m.material as Material).name)) cuerpos.push(m) })
    const cristales: Mesh[] = []
    coche.traverse(obj => { const m = obj as Mesh; if (m.isMesh && (m.material as Material).name === 'cristal') cristales.push(m) })
    manta = crearManta([...cuerpos, ...cristales], u, caja.min.y, caja.max.y); escena.add(manta)
    burbujas = crearEspuma(cuerpos, aj.burbujas, aj.segmentos, u); escena.add(burbujas)
    cortina = crearCortina(caja, u); escena.add(cortina)
    suelo = crearSuelo(aj.reflejoSuelo, caja); escena.add(suelo)
    ajustarTamano()
    renderer.compile(escena, camara)
    listo = true
    renderer.render(escena, camara); sucio = false
    o.alCargar()
    pedir()
  }, undefined, e => { soltarBlobs(); if (vivo) o.alFallar(e) })

  // Contexto WebGL perdido (el móvil lo recupera para otra app, falta memoria…): se para y vuelve el dibujo
  const perdido = () => {
    if (!vivo) return
    vivo = false
    if (raf) { cancelAnimationFrame(raf); raf = 0 }
    o.alFallar(new Error('Se perdió el contexto WebGL'))
  }
  o.lienzo.addEventListener('webglcontextlost', perdido)

  // Visibilidad, tamaño y arrastre
  const io = new IntersectionObserver(([ent]) => { visible = ent.isIntersecting; if (visible) { sucio = true; pedir() } })
  io.observe(o.lienzo)
  const ro = new ResizeObserver(() => { ajustarTamano(); pedir() })
  ro.observe(o.lienzo)
  let arrastre: { x: number; id: number } | null = null
  const abajo = (ev: PointerEvent) => {
    if (!estadoEn(p).interactivo) return
    arrastre = { x: ev.clientX, id: ev.pointerId }
    o.lienzo.setPointerCapture(ev.pointerId)
  }
  const mover = (ev: PointerEvent) => {
    if (!arrastre || ev.pointerId !== arrastre.id) return
    giroObjetivo = Math.max(-2.6, Math.min(2.6, giroObjetivo + (ev.clientX - arrastre.x) * 0.008))
    arrastre.x = ev.clientX
    pedir()
  }
  const arriba = () => { arrastre = null }
  o.lienzo.addEventListener('pointerdown', abajo)
  o.lienzo.addEventListener('pointermove', mover)
  o.lienzo.addEventListener('pointerup', arriba)
  o.lienzo.addEventListener('pointercancel', arriba)

  if (new URLSearchParams(location.search).has('depurar'))
    Object.assign(window, { __coche3d: { renderer, escena, camara, get listo() { return listo }, get p() { return p }, get caja() { return caja } } })

  return {
    progreso(v) { p = v; aplicar(); pedir() },
    color(id) { colorActual = id; pintar(id); aplicar(); pedir() },
    destruir() {
      vivo = false
      if (raf) cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      o.lienzo.removeEventListener('pointerdown', abajo)
      o.lienzo.removeEventListener('pointermove', mover)
      o.lienzo.removeEventListener('pointerup', arriba)
      o.lienzo.removeEventListener('pointercancel', arriba)
      o.lienzo.removeEventListener('webglcontextlost', perdido)
      escena.traverse(obj => {
        const m = obj as Mesh
        if (m.isMesh) { m.geometry.dispose(); for (const mat of [m.material].flat()) mat.dispose() }
      })
      escena.environment?.dispose()
      renderer.dispose()
    },
  }
}

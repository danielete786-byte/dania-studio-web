import './style.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { World } from './world'
import { Interior, SPOTS } from './interior'
import { Configurator } from './config'
import { U } from './shaders'
import { heightOf, topOf, thetaAtArc, HELICE } from './tower'

gsap.registerPlugin(ScrollTrigger)
const BASE = import.meta.env.BASE_URL
const img = (f: string) => `${BASE}nimbo/img/${f}`
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const isMobile = () => innerWidth < 820
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(document.querySelectorAll(s)) as T[]

// ------------------------------------------------------------------ static assets in HTML respect the base path
$$<HTMLImageElement>('img[src^="/nimbo/"]').forEach(i => (i.src = BASE + i.getAttribute('src')!.slice(1)))

// ------------------------------------------------------------------ smooth scroll
let lenis: Lenis | null = null
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis!.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
$$<HTMLAnchorElement>('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href')!; if (id.length < 2 && id !== '#top') return
  const el = id === '#top' ? document.body : document.querySelector(id); if (!el) return
  e.preventDefault(); lenis ? lenis.scrollTo(el as HTMLElement, { duration: 2.2 }) : (el as HTMLElement).scrollIntoView({ behavior: 'smooth' })
}))

// ------------------------------------------------------------------ WebGL or poster fallback
const canvas = $<HTMLCanvasElement>('#gl')
let world: World | null = null
try {
  if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl2')
  world = new World(canvas)
} catch (e) {
  console.warn('NIMBO: WebGL unavailable, showing still images', e)
  canvas.remove(); $('#poster').hidden = false
}
const interior = world ? new Interior() : null
const config = world ? new Configurator(world, $('#disena')) : null

// ------------------------------------------------------------------ story state, animated by the scroll timeline
// Window of the office: floor 87 (~350 m), a bay near the middle of a face (away from the corner ribs).
const P_IN = 0.4, P_OUT = 0.6, WIN_FLOOR = 87, WIN_TH = thetaAtArc(HELICE, 19.5 / HELICE.bays)
const TOP = topOf(HELICE)
const S = {
  alpha: 0.55, rho: 1580, y: 420, ty: 330, fov: 34, shift: 0.19, shiftY: 0,
  win: 0, wdist: 60, align: 0, spin: 0, spinRate: 1, phase: 0, xray: 0, explode: 0, build: 1, flash: 0, clouds: 0,
  iyaw: Math.PI, ipitch: 0.02, idolly: -0.7, ifov: 78,
}
const flare = { i: 1 }   // extra kick on the LED ribs when they finish igniting
const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
const yaw = (v: THREE.Vector3) => Interior.yawTo(v)
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

function buildTimeline() {
  const m = isMobile()
  const sh = (v: number) => (m ? 0 : v)
  tl.set(S, {}, 0)
  // golden afternoon → sunset → blue hour → night while we climb around the tower
  tl.to(S, { phase: 1, duration: 0.09, ease: 'sine.inOut' }, 0.08)
  tl.to(S, { phase: 2, duration: 0.07, ease: 'sine.inOut' }, 0.17)
  tl.to(S, { phase: 3, duration: 0.08, ease: 'sine.inOut' }, 0.24)
  tl.to(S, { alpha: 0.9, rho: m ? 1250 : 900, y: 250, ty: m ? 330 : 300, fov: 38, shift: sh(0.17), ease: 'sine.inOut', duration: 0.08 }, 0.02)
  tl.to(S, { alpha: 1.45, rho: m ? 820 : 560, y: 360, ty: 400, fov: 40, shift: sh(-0.17), ease: 'sine.inOut', duration: 0.07 }, 0.1)
  tl.to(S, { alpha: 2.05, rho: m ? 700 : 430, y: 560, ty: 560, ease: 'sine.inOut', duration: 0.065 }, 0.17)
  tl.to(S, { shift: sh(0.15), ease: 'sine.inOut', duration: 0.03 }, 0.207)   // after "El viento…" (right) has gone
  tl.to(S, { alpha: 2.45, rho: 240, y: 356, ty: 350, fov: 36, shift: 0, ease: 'sine.inOut', duration: 0.06 }, 0.235)
  tl.to(S, { spinRate: 0, duration: 0.03 }, 0.24)
  tl.to(S, { align: 1, duration: 0.055, ease: 'sine.inOut' }, 0.235)   // orbit round to the window of floor 87
  // approach the window of floor 87 and go through the glass
  tl.to(S, { win: 1, duration: 0.06, ease: 'power2.inOut' }, 0.29)
  tl.to(S, { wdist: 11, duration: 0.098, ease: 'power2.in' }, 0.29)
  tl.to(S, { fov: 30, duration: 0.1, ease: 'sine.in' }, 0.29)
  tl.to(S, { flash: 1, duration: 0.02, ease: 'power2.in' }, P_IN - 0.02)
  tl.to(S, { flash: 0, duration: 0.018, ease: 'power2.out' }, P_IN)
  // inside: a slow look around the office
  tl.to(S, { idolly: 0, ifov: 70, duration: 0.03, ease: 'power2.out' }, P_IN)
  tl.to(S, { iyaw: yaw(SPOTS.green), duration: 0.045, ease: 'sine.inOut' }, P_IN + 0.04)
  tl.to(S, { iyaw: yaw(SPOTS.lounge), ipitch: -0.04, duration: 0.04, ease: 'sine.inOut' }, P_IN + 0.085)
  tl.to(S, { iyaw: yaw(SPOTS.holo) + 0.05, ipitch: -0.1, ifov: 64, duration: 0.045, ease: 'sine.inOut' }, P_IN + 0.125)
  tl.to(S, { idolly: 0.55, ipitch: -0.02, ifov: 58, duration: 0.03, ease: 'power2.in' }, P_OUT - 0.03)
  tl.to(S, { flash: 1, duration: 0.01, ease: 'power2.in' }, P_OUT - 0.01)
  tl.to(S, { flash: 0, duration: 0.02, ease: 'power2.out' }, P_OUT)
  // back outside at night: pull away while the tower spins on itself
  tl.set(S, { wdist: 13, fov: 34, alpha: 2.45, rho: 240, y: 356, ty: 350 }, P_OUT)
  tl.to(S, { win: 0, duration: 0.05, ease: 'power2.inOut' }, P_OUT + 0.002)
  tl.to(S, { wdist: 60, duration: 0.05, ease: 'power2.out' }, P_OUT)
  tl.to(S, { align: 0, duration: 0.045, ease: 'sine.inOut' }, P_OUT + 0.004)
  tl.to(S, { alpha: 3.3, rho: m ? 1700 : 1250, y: 380, ty: 380, fov: 38, shift: sh(-0.16), duration: 0.09, ease: 'sine.inOut' }, P_OUT + 0.01)
  tl.to(S, { spin: Math.PI * 2, duration: 0.11, ease: 'sine.inOut' }, P_OUT + 0.02)
  tl.to(S, { spinRate: 1, duration: 0.02 }, P_OUT + 0.12)
  tl.to(S, { shift: sh(0.16), duration: 0.028, ease: 'sine.inOut' }, 0.685)   // after "Mírala…" (top right) has gone
  // structure: the tower comes apart (x-ray), then robotic "printing"
  tl.to(S, { xray: 1, duration: 0.03, ease: 'sine.inOut' }, 0.72)
  tl.to(S, { explode: 1, duration: 0.04, ease: 'power2.inOut' }, 0.725)
  tl.to(S, { alpha: 3.9, rho: m ? 1600 : 1150, y: 420, ty: 390, shift: sh(0.18), duration: 0.08, ease: 'sine.inOut' }, 0.72)
  tl.to(S, { xray: 0, explode: 0, build: 0, duration: 0.012 }, 0.8)
  tl.to(S, { build: 1, duration: 0.08, ease: 'none' }, 0.812)
  tl.to(S, { alpha: 4.6, rho: m ? 1700 : 1300, y: 330, ty: 380, shift: sh(-0.17), duration: 0.09, ease: 'sine.inOut' }, 0.8)
  // finale: rise to the crown at dawn, above the clouds
  tl.to(S, { phase: 4, duration: 0.08, ease: 'sine.inOut' }, 0.89)
  tl.to(S, { clouds: 1, duration: 0.04, ease: 'none' }, 0.905)
  tl.to(S, { alpha: 5.5, rho: m ? 600 : 430, y: 600, ty: m ? 600 : 612, fov: m ? 54 : 42, shift: sh(0.2), shiftY: 0, duration: 0.11, ease: 'sine.inOut' }, 0.89)
  tl.to({}, { duration: 0.0001 }, 1)

  // text beats
  $$('.beat').forEach(el => {
    const a = +el.dataset.in!, b = +el.dataset.out!
    const inner = el.querySelectorAll(':scope > *')
    if (!el.hasAttribute('data-hero')) {
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.003 }, a)
      const lines = el.querySelectorAll('.ln > span')
      if (lines.length) tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.02, stagger: 0.005, ease: 'power3.out' }, a)
      tl.fromTo(el.querySelectorAll('.num, .mega, .title, .body'), { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.016, stagger: 0.004, ease: 'power3.out' }, a)
    }
    if (b <= 1) {
      tl.to(inner, { y: -36, duration: 0.012, ease: 'power1.in' }, b - 0.012)
      tl.to(el, { autoAlpha: 0, duration: 0.012, ease: 'power1.in' }, b - 0.012)
    }
  })
  // interior hotspots & structure tags: opacity on the timeline, position every frame
  ;[...$$('.spot'), ...$$('.tag')].forEach(el => {
    const st = { o: 0 }; (el as any)._st = st
    tl.to(st, { o: 1, duration: 0.008 }, +el.dataset.in!)
    tl.to(st, { o: 0, duration: 0.008 }, +el.dataset.out! - 0.008)
  })
}

// ------------------------------------------------------------------ HUD (elevator display)
const hud = { floor: $('#hud-floor'), alt: $('#hud-alt'), mark: $('#hud-mark'), root: $('#hud') }
let hudLast = ''
function setHud(floor: number, alt: number) {
  const f = String(Math.max(0, Math.round(floor))).padStart(3, '0'), key = f + alt
  if (key === hudLast) return
  hudLast = key
  hud.floor.textContent = f
  hud.alt.textContent = `+${Math.max(0, Math.round(alt))} m`
  hud.mark.style.bottom = `${Math.min(100, Math.max(0, alt / TOP * 100))}%`
}

// ------------------------------------------------------------------ projected labels
const v3 = new THREE.Vector3()
function place(el: HTMLElement, p: THREE.Vector3, cam: THREE.Camera, opacity: number) {
  v3.copy(p).project(cam)
  const vis = v3.z < 1 && Math.abs(v3.x) < 0.92 && Math.abs(v3.y) < 0.9 ? 1 : 0
  const o = opacity * vis
  el.style.opacity = String(o)
  el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
  if (o > 0.01) el.style.transform = `translate3d(${((v3.x + 1) / 2 * innerWidth).toFixed(1)}px, ${((1 - v3.y) / 2 * innerHeight).toFixed(1)}px, 0)`
}

// ------------------------------------------------------------------ main loop
let mode: 'story' | 'config' | 'off' = 'story'
const CFG_PHASE = 1.55   // configurator: between sunset and blue hour, LEDs on
let last = performance.now(), elapsed = 0
const story = $('#historia'), cfgSec = $('#disena'), bar = $('#story-bar'), nav = $('.nav')
const spots = $$('.spot'), tags = $$('.tag')

function frame() {
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt
  if (!world || !interior || !config) return
  const sr = story.getBoundingClientRect(), cr = cfgSec.getBoundingClientRect()
  const next = sr.bottom > 1 ? 'story' : (cr.top < innerHeight && cr.bottom > innerHeight * 0.25 ? 'config' : 'off')
  if (next !== mode) {
    if (mode === 'config') config.leave()
    if (next === 'config') config.enter()
    mode = next
    hud.root.classList.toggle('off', mode !== 'story')
    nav.classList.toggle('solid', mode !== 'story')
  }
  if (mode === 'off') return
  world.adapt(dt)

  if (mode === 'config') {
    world.activeScene = world.scene; world.activeCamera = world.camera
    world.renderer.toneMapping = THREE.AgXToneMapping
    world.setXray(0); world.setBuild(1); world.finish.uniforms.uFlash.value = 0
    world.setExplode(0); world.setPhase(CFG_PHASE)
    world.clouds = 0; world.finish.uniforms.uMist.value = 0; world.bloom.strength = world.bloomBase
    config.update(dt, isMobile())
    world.update(dt, elapsed)
    world.render()
    return
  }

  const p = tl.progress()
  bar.style.transform = `scaleX(${p})`
  const inside = p >= P_IN && p < P_OUT
  // exterior state
  world.setPhase(S.phase)
  world.towerSpin = S.spin
  world.autoSpin += dt * 0.045 * (S.spinRate - 1)   // spinRate 1 = normal idle rotation
  world.setXray(S.xray); world.setExplode(S.explode); world.setBuild(S.build)
  world.ribMat.uniforms.uBoost.value = flare.i
  const c = world.cam
  let alpha = S.alpha
  const wf = (S.align > 0.0001 || S.win > 0.0001) ? (world.tower.updateMatrixWorld(), world.windowFrame(WIN_FLOOR, WIN_TH)) : null
  if (wf && S.align > 0.0001) alpha += wrap(Math.atan2(wf.pos.x, wf.pos.z) - alpha) * S.align
  c.px = Math.sin(alpha) * S.rho; c.py = S.y; c.pz = Math.cos(alpha) * S.rho
  c.tx = 0; c.ty = S.ty; c.tz = 0; c.fov = S.fov; c.shift = S.shift; c.shiftY = S.shiftY
  if (wf && S.win > 0.0001) {
    // blend in polar coordinates around the tower so the camera never cuts through it
    const e = S.win, wx = wf.pos.x + wf.normal.x * S.wdist, wz = wf.pos.z + wf.normal.z * S.wdist
    const a0 = Math.atan2(c.px, c.pz), r0 = Math.hypot(c.px, c.pz)
    const a = a0 + wrap(Math.atan2(wx, wz) - a0) * e, r = r0 + (Math.hypot(wx, wz) - r0) * e
    c.px = Math.sin(a) * r; c.pz = Math.cos(a) * r
    c.py += (wf.pos.y + wf.normal.y * S.wdist - c.py) * e
    c.tx += (wf.pos.x - c.tx) * e; c.ty += (wf.pos.y - c.ty) * e; c.tz += (wf.pos.z - c.tz) * e
  }
  world.finish.uniforms.uFlash.value = S.flash
  world.clouds = S.clouds
  world.finish.uniforms.uMist.value = inside ? 0 : S.clouds * Math.exp(-Math.abs(c.py - world.deckY - 24) / 24) * 0.78
  world.parallax = 1 - S.win
  world.update(dt, elapsed)

  if (inside) {
    interior.yaw = S.iyaw; interior.pitch = S.ipitch; interior.dolly = S.idolly; interior.fov = S.ifov
    interior.camera.aspect = innerWidth / innerHeight
    interior.update(dt)
    world.activeScene = interior.scene; world.activeCamera = interior.camera
    world.renderer.toneMapping = THREE.NoToneMapping
    world.bloom.strength = 0.55
    setHud(WIN_FLOOR, (WIN_FLOOR + 0.5) * HELICE.floorH)
  } else {
    world.activeScene = world.scene; world.activeCamera = world.camera
    world.renderer.toneMapping = THREE.AgXToneMapping
    world.bloom.strength = world.bloomBase * (1 - 0.35 * S.xray) * (S.build < 1 ? 0.7 : 1)
    const building = S.build < 1 && S.build > 0
    setHud(building ? S.build * HELICE.floors : c.py / HELICE.floorH, building ? S.build * heightOf(HELICE) : c.py)
  }
  world.render()
  // labels
  world.camera.updateMatrixWorld()
  for (const el of spots) place(el, SPOTS[el.dataset.spot as keyof typeof SPOTS], interior.camera, inside ? (el as any)._st.o : 0)
  for (const el of tags) place(el, world.anchor(el.dataset.tag as any), world.camera, inside ? 0 : (el as any)._st.o)
}

// ------------------------------------------------------------------ projects: elevator doors
function projects() {
  $$('.proj').forEach(pr => {
    const fig = pr.querySelector('.proj-fig')!, im = pr.querySelector('img')!
    const doors = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 82%', end: 'top 22%', scrub: 0.8 } })
    doors.to(pr.querySelector('.door.l'), { xPercent: -101, ease: 'power2.inOut' }, 0)
      .to(pr.querySelector('.door.r'), { xPercent: 101, ease: 'power2.inOut' }, 0)
    gsap.fromTo(im, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } })
    gsap.from(pr.querySelectorAll('.proj-text > *'), { y: 40, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: pr, start: 'top 60%' } })
    ScrollTrigger.create({ trigger: pr, start: 'top center', end: 'bottom center', onToggle: s => {
      if (!s.isActive) return
      const alt = parseInt(pr.dataset.alt!.replace(/\D/g, ''), 10)
      setHud(+pr.dataset.floor!, alt)
      gsap.fromTo(hud.floor, { color: '#ffc46b' }, { color: '#f3f5ff', duration: 1.2 })
    } })
  })
  gsap.from('.proj-head > *', { y: 50, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.proj-head', start: 'top 75%' } })
  gsap.from('.contact-title, .contact .body, .contact-actions, .offices', { y: 60, opacity: 0, stagger: 0.1, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top 70%' } })
}

// ------------------------------------------------------------------ boot
async function boot() {
  const pct = $('#ld-pct')
  let shown = 0
  const tick = (v: number) => { shown = Math.max(shown, v); pct.textContent = String(Math.round(shown)) }
  tick(8)
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))])
  tick(30)
  buildTimeline()
  ScrollTrigger.create({ trigger: story, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 1.1, animation: tl })
  projects()
  if (world && interior) {
    // compile shaders while the loader is visible
    world.update(0, 0)
    try { await world.renderer.compileAsync(world.scene, world.camera) } catch { /* older drivers */ }
    tick(70)
    world.render()
    tick(100)
    // interior: small preview first, then the 8K panorama
    const big = world.renderer.capabilities.maxTextureSize >= 8192 && innerWidth > 900
    interior.load(img('interior-2k.webp'), img('interior-depth.png'), world.renderer).then(() => {
      setTimeout(() => interior.load(img(big ? 'interior-8k.webp' : 'interior-4k.webp'), img('interior-depth.png'), world!.renderer), 2500)
    })
    gsap.ticker.add(frame)
  } else tick(100)
  $('#loader').classList.add('done')
  intro()
  addEventListener('load', () => ScrollTrigger.refresh())
}

function intro() {
  const heroBeat = $('.pos-hero')
  gsap.set(heroBeat, { autoAlpha: 1 })
  const t = gsap.timeline({ delay: 0.25 })
  if (reduced) { U.uIgnite.value = 1; U.uLed.value = 1; flare.i = 1 }
  else {
    t.to(U.uIgnite, { value: 1, duration: 3.4, ease: 'power1.inOut' }, 0.2)
    t.to(U.uLed, { value: 1, duration: 2.6, ease: 'power2.inOut' }, 1.1)
    t.to(flare, { i: 1.9, duration: 0.35, ease: 'power2.out' }, 3.3).to(flare, { i: 1, duration: 1.2, ease: 'power2.inOut' })
  }
  t.fromTo('.pos-hero .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.5, stagger: 0.13, ease: 'power4.out' }, reduced ? 0 : 2.3)
  t.fromTo('.pos-hero .lede, .pos-hero .cue', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'power3.out' }, reduced ? 0 : 3.0)
  t.fromTo('.nav, .hud', { opacity: 0 }, { opacity: 1, duration: 1.2 }, reduced ? 0 : 2.6)
}

boot()
;(window as any).__nimbo = { get lenis() { return lenis }, tl, S, get world() { return world }, get config() { return config } }

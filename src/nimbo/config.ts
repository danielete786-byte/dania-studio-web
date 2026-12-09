// "Diseña tu torre": sliders rebuild the very same parametric tower the story uses.
import * as THREE from 'three'
import { HELICE, TowerParams, topOf, radiusAt, planInfo } from './tower'
import { U } from './shaders'
import type { World } from './world'

const LEDS: Record<string, [string, string]> = {
  arcoiris: ['#7ef4ff', '#ff5fa8'],
  hielo: ['#7ef4ff', '#ffc46b'],
  aurora: ['#7dff9e', '#5fd0ff'],
  ambar: ['#ffb35c', '#ff6a3d'],
  magenta: ['#ff5fa8', '#a98bff'],
}
const fmt = new Intl.NumberFormat('es-ES')

export class Configurator {
  params: TowerParams = { ...HELICE, floors: 120 }
  led = 'arcoiris'
  alpha = 0.6
  private dirty = true
  private panel: HTMLElement
  private drag: { x: number; a: number } | null = null
  active = false

  constructor(private world: World, private root: HTMLElement) {
    this.panel = root.querySelector('.cfg-panel') as HTMLElement
    const $ = (id: string) => document.getElementById(id) as HTMLInputElement
    const bind = (id: string, out: string, fn: (v: number) => void, show: (v: number) => string) => {
      const el = $(id), o = document.getElementById(out)!
      const upd = () => {
        const v = +el.value; fn(v); o.textContent = show(v)
        el.style.setProperty('--v', ((v - +el.min) / (+el.max - +el.min)) * 100 + '%')
        this.dirty = true; this.readouts()
      }
      el.addEventListener('input', upd); upd()
    }
    bind('c-floors', 'o-floors', v => (this.params.floors = v), v => String(v))
    bind('c-twist', 'o-twist', v => (this.params.twist = THREE.MathUtils.degToRad(v)), v => v + '°')
    bind('c-taper', 'o-taper', v => (this.params.taper = v / 100), v => v + ' %')
    bind('c-lobes', 'o-lobes', v => (this.params.lobes = v), v => String(v))
    root.querySelectorAll<HTMLButtonElement>('[data-led]').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('[data-led]').forEach(x => x.setAttribute('aria-checked', String(x === b)))
      this.led = b.dataset.led!; if (this.active) this.applyLed()
    }))
    // "Quiero esta torre": the shared anchor handler scrolls to #contacto; here we attach the design to the email
    document.getElementById('cfg-send')!.addEventListener('click', () => {
      const p = this.params
      const luz = root.querySelector(`[data-led="${this.led}"]`)?.textContent ?? this.led
      const resumen = `${p.floors} plantas, ${Math.round(topOf(p))} m de altura, giro de ${Math.round(THREE.MathUtils.radToDeg(p.twist))}°, ` +
        `estrechamiento del ${Math.round(p.taper * 100)} %, ${p.lobes} esquinas y luz ${luz}.`
      const out = document.getElementById('ct-tower')
      if (out) { out.textContent = `Tu torre: ${resumen} Va incluida en el email.`; out.hidden = false }
      const mail = document.getElementById('mail') as HTMLAnchorElement | null
      if (mail) mail.href = `mailto:hola@nimbo.example?subject=${encodeURIComponent('Mi torre NIMBO')}&body=${encodeURIComponent(`Hola, NIMBO. Me gustaría estudiar esta torre: ${resumen}`)}`
    })
    // drag to orbit (anywhere outside the panel)
    addEventListener('pointerdown', e => {
      if (!this.active || (e.target as HTMLElement).closest('.cfg-panel, .nav, a, button, input')) return
      this.drag = { x: e.clientX, a: this.alpha }
    })
    addEventListener('pointermove', e => { if (this.drag) this.alpha = this.drag.a - (e.clientX - this.drag.x) * 0.006 })
    addEventListener('pointerup', () => (this.drag = null))
  }

  private readouts() {
    const p = this.params, A = planInfo(p).area
    let area = 0
    for (let i = 0; i < p.floors; i++) { const r = radiusAt(p, i / p.floors); area += A * r * r * 0.86 }
    document.getElementById('r-height')!.textContent = Math.round(topOf(p)) + ' m'
    document.getElementById('r-area')!.textContent = fmt.format(Math.round(area / 1000) * 1000) + ' m²'
    document.getElementById('r-step')!.textContent = (THREE.MathUtils.radToDeg(p.twist) / p.floors).toFixed(1).replace('.', ',') + '°'
  }

  private applyLed() {
    const [a, b] = LEDS[this.led]; U.uLedA.value.set(a); U.uLedB.value.set(b)
    U.uRainbow.value = this.led === 'arcoiris' ? 1 : 0
  }
  /** Back to the flagship's own light when leaving the section. */
  private resetLed() { const [a, b] = LEDS.arcoiris; U.uLedA.value.set(a); U.uLedB.value.set(b); U.uRainbow.value = 1 }

  enter() { this.active = true; this.dirty = true; this.applyLed(); U.uLed.value = 1; U.uIgnite.value = 1 }
  leave() { this.active = false; this.world.applyParams(HELICE); this.resetLed(); this.world.setPhase(this.world.phase, true) }

  /** Camera + rebuild, called every frame while the section is on screen. */
  update(dt: number, mobile: boolean) {
    if (this.dirty) { this.world.applyParams({ ...this.params }); this.dirty = false }
    if (!this.drag) this.alpha += dt * 0.12
    const H = topOf(this.params), w = this.world, fov = 40
    let rho = H * 1.38 + 120, ty = H * 0.48, shiftY = 0
    if (mobile) {
      // phones: fit the whole tower in the strip between the nav and the top of the panel
      const vh = innerHeight, top = 72
      const bottom = Math.min(vh - 16, Math.max(this.panel.getBoundingClientRect().top - 14, vh * 0.46))
      const f = Math.max(0.25, ((bottom - top) / vh) * 0.9)
      rho = H / (2 * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * f)
      ty = H * 0.5
      shiftY = ((top + bottom) / 2 - vh / 2) / vh
    }
    w.cam.px = Math.sin(this.alpha) * rho; w.cam.pz = Math.cos(this.alpha) * rho
    w.cam.py = H * 0.3 + 60; w.cam.tx = 0; w.cam.ty = ty; w.cam.tz = 0; w.cam.fov = fov
    w.cam.shift = mobile ? 0 : 0.2; w.cam.shiftY = shiftY
    w.towerSpin = 0
  }
}

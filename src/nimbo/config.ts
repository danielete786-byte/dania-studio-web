// "Diseña tu torre": sliders rebuild the very same parametric tower the story uses.
import * as THREE from 'three'
import { HELICE, TowerParams, heightOf, radiusAt } from './tower'
import { U } from './shaders'
import type { World } from './world'

const LEDS: Record<string, [string, string]> = {
  hielo: ['#7ef4ff', '#ffc46b'],
  aurora: ['#7dff9e', '#5fd0ff'],
  ambar: ['#ffb35c', '#ff6a3d'],
  magenta: ['#ff5fa8', '#a98bff'],
}
const fmt = new Intl.NumberFormat('es-ES')

export class Configurator {
  params: TowerParams = { ...HELICE, floors: 120 }
  led = 'hielo'
  alpha = 0.6
  private dirty = true
  private drag: { x: number; a: number } | null = null
  active = false

  constructor(private world: World, private root: HTMLElement) {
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
    bind('c-lobes', 'o-lobes', v => { this.params.lobes = v; this.params.lobeAmp = v === 3 ? 0.1 : 0.1 * 9 / (v * v) * 1.6 }, v => String(v))
    root.querySelectorAll<HTMLButtonElement>('[data-led]').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('[data-led]').forEach(x => x.setAttribute('aria-checked', String(x === b)))
      this.led = b.dataset.led!; if (this.active) this.applyLed()
    }))
    // "Quiero esta torre": the shared anchor handler scrolls to #contacto; here we attach the design to the email
    document.getElementById('cfg-send')!.addEventListener('click', () => {
      const p = this.params
      const luz = root.querySelector(`[data-led="${this.led}"]`)?.textContent ?? this.led
      const resumen = `${p.floors} plantas, ${Math.round(heightOf(p))} m de altura, giro de ${Math.round(THREE.MathUtils.radToDeg(p.twist))}°, ` +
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
    const p = this.params, H = heightOf(p)
    let area = 0
    for (let i = 0; i < p.floors; i++) { const r = radiusAt(p, i / p.floors); area += Math.PI * r * r * (1 + p.lobeAmp * p.lobeAmp / 2) * 0.86 }
    document.getElementById('r-height')!.textContent = Math.round(H) + ' m'
    document.getElementById('r-area')!.textContent = fmt.format(Math.round(area / 1000) * 1000) + ' m²'
    document.getElementById('r-step')!.textContent = (THREE.MathUtils.radToDeg(p.twist) / p.floors).toFixed(1).replace('.', ',') + '°'
  }

  private applyLed() { const [a, b] = LEDS[this.led]; U.uLedA.value.set(a); U.uLedB.value.set(b) }

  enter() { this.active = true; this.dirty = true; this.applyLed(); U.uLed.value = 1; U.uIgnite.value = 1 }
  leave() { this.active = false; this.world.applyParams(HELICE); this.world.setPhase(this.world.phase, true) }

  /** Camera + rebuild, called every frame while the section is on screen. */
  update(dt: number, mobile: boolean) {
    if (this.dirty) { this.world.applyParams({ ...this.params }); this.dirty = false }
    if (!this.drag) this.alpha += dt * 0.12
    const H = heightOf(this.params), w = this.world
    const rho = H * (mobile ? 2.1 : 1.45) + 120
    w.cam.px = Math.sin(this.alpha) * rho; w.cam.pz = Math.cos(this.alpha) * rho
    w.cam.py = H * 0.32 + 60; w.cam.tx = 0; w.cam.ty = H * (mobile ? 0.62 : 0.5); w.cam.tz = 0; w.cam.fov = 40
    w.towerSpin = 0
  }
}

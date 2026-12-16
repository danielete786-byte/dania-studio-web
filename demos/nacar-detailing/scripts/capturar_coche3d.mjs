#!/usr/bin/env node
// Verifica el coche 3D de la portada en un navegador real (Chromium sin cabeza):
// capturas en varios puntos del scroll (escritorio y móvil), errores de consola, llamadas de dibujo,
// alternativa SVG si el modelo no carga y pausa del render con el héroe fuera de vista.
// Uso (tras `npx vite build --config demos/nacar-detailing/vite.config.ts`):
//   node demos/nacar-detailing/scripts/capturar_coche3d.mjs [carpeta-de-salida]
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const demo = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
const salida = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(demo, 'origen', 'capturas')
const VISTAS = arg('vistas', 'escritorio,movil').split(','), PUNTOS = arg('puntos', '0,0.3,0.62,0.86,1').split(',').map(Number)
const COMPLETA = !process.argv.includes('--puntos') && !process.argv.includes('--vistas')
mkdirSync(salida, { recursive: true })

const PUERTO = 4318, BASE = `http://localhost:${PUERTO}`
const servidor = spawn('npx', ['vite', 'preview', '--config', path.join(demo, 'vite.config.ts'), '--port', String(PUERTO), '--strictPort'],
  { cwd: path.join(demo, '..', '..'), stdio: 'ignore' })
const esperar = ms => new Promise(r => setTimeout(r, ms))
for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break } catch { await esperar(250) } }

const ir = (page, p) => page.evaluate(p => {
  const s = document.querySelector('section[aria-label="El ritual en cuatro pasos"]')
  window.scrollTo(0, s.offsetTop + p * (s.offsetHeight - innerHeight))
}, p)
const fallos = []
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  for (const [nombre, width, height] of [['escritorio', 1440, 900], ['movil', 390, 844]].filter(v => VISTAS.includes(v[0]))) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    const errores = []
    page.on('console', m => { if (m.type() === 'error') errores.push(m.text()) })
    page.on('pageerror', e => errores.push(e.message))
    await page.goto(`${BASE}/?depurar&calidad=alta`)
    await page.waitForFunction(() => window.__coche3d?.listo, null, { timeout: 120000 })
    const triangulos = {}
    for (const p of PUNTOS) {
      await ir(page, p)
      await esperar(2500)
      await page.screenshot({ path: path.join(salida, `${nombre}-${String(p).replace('.', '_')}.png`) })
      const info = await page.evaluate(() => { const r = window.__coche3d.renderer.info.render; return { llamadas: r.calls, triangulos: r.triangles } })
      console.log(nombre, 'p=' + p, JSON.stringify(info))
      triangulos[p] = info.triangulos
    }
    // Sin espuma (polvo y brillo final) no se dibujan la manta ni las burbujas: es lo que más pesa en el móvil
    for (const p of [0, 1].filter(v => v in triangulos && 0.3 in triangulos))
      if (!(triangulos[p] < triangulos[0.3] * 0.75)) fallos.push(`${nombre}: en p=${p} se dibujan ${triangulos[p]} triángulos, casi como con espuma (${triangulos[0.3]})`)
    if (nombre === 'escritorio' && PUNTOS.includes(1)) {
      // Final del lavado: cambiar de color y girar arrastrando
      await page.getByRole('button', { name: 'Pintura Nácar' }).click()
      await esperar(1500)
      await page.screenshot({ path: path.join(salida, 'escritorio-nacar.png') })
      const antes = await page.evaluate(() => window.__coche3d.camara.position.toArray())
      await page.mouse.move(720, 560); await page.mouse.down(); await page.mouse.move(420, 560, { steps: 12 }); await page.mouse.up()
      await esperar(1500)
      const despues = await page.evaluate(() => window.__coche3d.camara.position.toArray())
      await page.screenshot({ path: path.join(salida, 'escritorio-giro.png') })
      const movida = Math.hypot(...antes.map((v, i) => v - despues[i]))
      console.log('giro: la cámara se movió', movida.toFixed(2), 'm')
      if (movida < 0.5) fallos.push('arrastrar no gira el coche')
      const pulsado = await page.getByRole('button', { name: 'Pintura Nácar' }).getAttribute('aria-pressed')
      if (pulsado !== 'true') fallos.push('la muestra Nácar no queda marcada')
    }
    if (!COMPLETA) { await page.close(); continue }
    // Héroe fuera de vista: el render se para
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await esperar(800)
    const f1 = await page.evaluate(() => window.__coche3d.renderer.info.render.frame)
    await esperar(2000)
    const f2 = await page.evaluate(() => window.__coche3d.renderer.info.render.frame)
    console.log(nombre, 'fotogramas fuera de vista:', f2 - f1)
    if (f2 !== f1) fallos.push(`${nombre}: sigue dibujando fuera de vista (${f2 - f1} fotogramas)`)
    if (errores.length) fallos.push(`${nombre}: errores de consola: ${errores.join(' | ')}`)
    await page.close()
  }
  // Contexto WebGL perdido (pasa en móviles): vuelve el SVG en vez de un hueco vacío
  if (COMPLETA || process.argv.includes('--contexto')) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.goto(`${BASE}/?depurar&calidad=alta`)
  await page.waitForFunction(() => window.__coche3d?.listo, null, { timeout: 120000 })
  const opacidadSvg = () => page.evaluate(() => getComputedStyle(document.querySelector('.coche').parentElement).opacity)
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.coche').parentElement).opacity === '0', null, { timeout: 20000 })
  await page.evaluate(() => window.__coche3d.renderer.getContext().getExtension('WEBGL_lose_context').loseContext())
  let svg = await opacidadSvg()
  for (let i = 0; i < 20 && svg !== '1'; i++) { await esperar(500); svg = await opacidadSvg() }
  console.log('contexto perdido: opacidad del SVG =', svg)
  if (svg !== '1') fallos.push('contexto WebGL perdido: el SVG no vuelve')
  if (errores.length) fallos.push('contexto perdido: errores sin capturar: ' + errores.join(' | '))
  await page.close()
  }
  // Modelo que no carga: se queda el SVG
  if (COMPLETA) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errores = []
  page.on('pageerror', e => errores.push(e.message))
  await page.goto(`${BASE}/?depurar&calidad=alta&modelo=roto`)
  await esperar(4000)
  const svg = await page.evaluate(() => getComputedStyle(document.querySelector('.coche').parentElement).opacity)
  console.log('modelo roto: opacidad del SVG =', svg)
  if (svg !== '1') fallos.push('modelo roto: el SVG no se ve')
  if (errores.length) fallos.push('modelo roto: errores sin capturar: ' + errores.join(' | '))
  await page.screenshot({ path: path.join(salida, 'modelo-roto.png') })
  }
} finally {
  await browser.close()
  servidor.kill()
}
console.log(fallos.length ? 'FALLOS:\n- ' + fallos.join('\n- ') : 'OK: sin fallos')
process.exit(fallos.length ? 1 : 0)

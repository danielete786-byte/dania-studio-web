// Captura una web a tamaño de móvil y/o escritorio para meterla en una maqueta (Ultramock, PhoneMockup, three.js).
// Uso:
//   node .claude/skills/maquetas-3d/scripts/capturar.mjs URL SALIDA_BASE [--movil] [--escritorio]
//        [--selector "#portfolio"] [--esperar 2500] [--completa]
// Ejemplo:
//   node .claude/skills/maquetas-3d/scripts/capturar.mjs http://localhost:4173/dania-studio-web/ capturas/home --movil --escritorio
// Genera SALIDA_BASE-movil.png (390×844 a 3x) y SALIDA_BASE-escritorio.png (1440×900 a 2x).
// Usa puppeteer-core (dependencia del repo). Navegador: variable CHROME_PATH o rutas habituales.
import { existsSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import puppeteer from 'puppeteer-core'

const args = process.argv.slice(2)
const [url, base] = args.filter((a, i) => !a.startsWith('--') && !['--selector', '--esperar'].includes(args[i - 1]))
if (!url || !base) { console.error('Uso: node capturar.mjs URL SALIDA_BASE [--movil] [--escritorio] [--selector SEL] [--esperar MS] [--completa]'); process.exit(1) }
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined }
const flag = n => args.includes(n)
const selector = opt('--selector'), esperar = Number(opt('--esperar') ?? 2500), completa = flag('--completa')
const dispositivos = [
  flag('--movil') || !flag('--escritorio') ? { nombre: 'movil', viewport: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } } : null,
  flag('--escritorio') ? { nombre: 'escritorio', viewport: { width: 1440, height: 900, deviceScaleFactor: 2 } } : null,
].filter(Boolean)

const candidatos = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  '/opt/pw-browsers/chromium/chrome-linux/chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean)
const executablePath = candidatos.find(p => existsSync(p))
if (!executablePath) { console.error('No encuentro Chrome. Indica la ruta con CHROME_PATH=/ruta/a/chrome'); process.exit(1) }

const b = await puppeteer.launch({ executablePath, headless: true,
  args: ['--no-sandbox', '--hide-scrollbars', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
mkdirSync(dirname(base) || '.', { recursive: true })
for (const d of dispositivos) {
  const p = await b.newPage()
  await p.setViewport(d.viewport)
  await p.goto(url, { waitUntil: 'networkidle0', timeout: 90000 })
  await p.evaluate(() => document.fonts.ready)
  if (selector) {
    const ok = await p.evaluate(s => { const el = document.querySelector(s); if (!el) return false
      window.scrollTo(0, el.getBoundingClientRect().top + scrollY); return true }, selector)
    if (!ok) console.warn(`Aviso: no existe ${selector}; capturo desde arriba`)
  }
  await new Promise(r => setTimeout(r, esperar))   // deja terminar animaciones de entrada
  const out = `${base}-${d.nombre}.png`
  await p.screenshot({ path: out, fullPage: completa })
  console.log(`${out} · ${d.viewport.width}×${d.viewport.height} @${d.viewport.deviceScaleFactor}x`)
  await p.close()
}
await b.close()

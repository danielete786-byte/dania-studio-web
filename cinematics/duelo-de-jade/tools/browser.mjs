// Lanza Chromium headless y abre la escena en modo render.
// Sin GPU usa SwiftShader (CPU); con GPU, pasa --gpu para usar la aceleración por hardware.
import { createRequire } from 'node:module'
import { startServer } from './server.mjs'

const require = createRequire(import.meta.url)

async function loadChromium() {
  try { return require('playwright').chromium } catch {}
  try { return (await import('playwright')).chromium } catch {}
  throw new Error('Falta Playwright: npm i -D playwright  (y npx playwright install chromium)')
}

export async function openScene({ w, h, query = '', gpu = process.argv.includes('--gpu'), log = true } = {}) {
  const chromium = await loadChromium()
  const { server, port } = await startServer()
  const args = gpu ? ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  const browser = await chromium.launch({ args })
  const page = await browser.newPage({ viewport: { width: Math.min(w, 1920), height: Math.min(h, 1080) } })
  page.on('pageerror', e => console.error('[página] error:', e.message))
  if (log) page.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver Message/.test(t)) console.log('[página]', t) })
  const url = `http://127.0.0.1:${port}/cinematics/duelo-de-jade/index.html?render=1&w=${w}&h=${h}${query ? '&' + query : ''}`
  await page.goto(url)
  await page.waitForFunction(() => window.ready === true, null, { timeout: 240000 })
  return {
    page,
    async frame(f, samples) {
      return page.evaluate(([f, s]) => { window.DJ.renderFrame(f, s ? { samples: s } : {}); return window.DJ.grab() }, [f, samples])
    },
    async close() { await browser.close(); server.close() },
  }
}

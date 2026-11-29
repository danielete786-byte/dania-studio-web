// Rasteriza un SVG a PNG con fondo transparente. Uso: node render-svg.cjs entrada.svg salida.png ancho [ocultar-selectores]
const { chromium } = require('playwright'); const fs = require('fs')
;(async () => {
  const [inp, out, w, hide = ''] = process.argv.slice(2)
  const svg = fs.readFileSync(inp, 'utf8')
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: Math.round(+w * 0.36) } })
  await p.setContent(`<style>html,body{margin:0;background:transparent} svg{width:100%;height:auto;display:block} ${hide ? hide + '{display:none}' : ''}</style>${svg}`)
  await p.waitForTimeout(300)
  await p.locator('svg').screenshot({ path: out, omitBackground: true }); await b.close(); console.log(out)
})()

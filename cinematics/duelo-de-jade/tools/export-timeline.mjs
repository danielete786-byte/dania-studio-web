// Exporta el guion temporal (planos + eventos) para sincronizar la banda sonora.
// node tools/export-timeline.mjs [--out audio/timeline.json]
import fs from 'node:fs'
import { openScene } from './browser.mjs'

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const out = arg('out', 'audio/timeline.json')
const sc = await openScene({ w: 64, h: 27, log: false })
const data = await sc.page.evaluate(() => {
  const d = window.DJ.director
  const num = x => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x)
  return {
    fps: window.DJ.FPS,
    duration: d.total,
    shots: d.shots.map(s => ({ name: s.name, start: num(s.start), dur: num(s.dur), timeScale: s.timeScale ?? 1 })),
    events: d.events().map(e => {
      const o = {}
      for (const [k, v] of Object.entries(e)) if (['number', 'string', 'boolean'].includes(typeof v)) o[k] = num(v)
      if (e.pos) o.pos = e.pos.map(num)
      return o
    }),
  }
})
await sc.close()
fs.writeFileSync(out, JSON.stringify(data, null, 1))
console.log(`${data.shots.length} planos, ${data.events.length} eventos → ${out}`)
for (const e of data.events) console.log(e.t.toFixed(2).padStart(6), e.type.padEnd(10), e.shot, e.who || '', e.big ? 'big' : '', e.power ?? '')

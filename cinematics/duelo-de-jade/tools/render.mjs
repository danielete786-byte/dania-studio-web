// Render final por bloques con varios navegadores en paralelo (reanudable).
// node tools/render.mjs [--workers 4] [--chunk 24] [--from 0] [--to 1535] [--w 1920 --h 804] [--samples n] [--out out/render]
// Cada bloque se codifica casi sin pérdida en <out>/chunks/cNNNN.mkv; si ya existe se salta.
// Al terminar une los bloques en <out>/video.mkv (sin audio). El montaje final lo hace tools/encode.mjs.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import path from 'node:path'
import { openScene } from './browser.mjs'
import { FRAMES } from '../src/config.js'

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const W = +arg('w', 1920), H = +arg('h', 804)
const WORKERS = +arg('workers', 4), CHUNK = +arg('chunk', 24)
const FROM = +arg('from', 0), TO = +arg('to', FRAMES - 1)
const SAMPLES = arg('samples') ? +arg('samples') : undefined
const OUT = arg('out', 'out/render')
const CH = path.join(OUT, 'chunks')
fs.mkdirSync(CH, { recursive: true })

const all = []
for (let a = FROM; a <= TO; a += CHUNK) all.push({ a, b: Math.min(a + CHUNK - 1, TO), file: path.join(CH, `c${String(a).padStart(4, '0')}.mkv`), tries: 0 })
const queue = all.filter(c => !fs.existsSync(c.file))
const total = queue.reduce((n, c) => n + c.b - c.a + 1, 0)
console.log(`${all.length} bloques, ${queue.length} pendientes (${total} fotogramas) · ${WORKERS} procesos · ${W}×${H}`)

let done = 0
const t0 = Date.now()
const fmt = s => `${Math.floor(s / 60)}m${String(Math.round(s % 60)).padStart(2, '0')}s`

async function encodeChunk(sc, c) {
  const tmp = c.file.replace(/\.mkv$/, '.part.mkv')
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', '24', '-i', '-',
    '-vf', 'vflip', '-c:v', 'libx264', '-preset', 'fast', '-crf', '10', '-pix_fmt', 'yuv444p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] })
  const closed = once(ff, 'close')
  for (let f = c.a; f <= c.b; f++) {
    const buf = Buffer.from(await sc.frame(f, SAMPLES), 'base64')
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain')
    done++
  }
  ff.stdin.end()
  const [code] = await closed
  if (code !== 0) throw new Error(`ffmpeg salió con ${code} en el bloque ${c.a}`)
  fs.renameSync(tmp, c.file)
}

async function worker(id) {
  let sc = null
  while (queue.length) {
    const c = queue.shift()
    try {
      if (!sc) sc = await openScene({ w: W, h: H, log: false })
      const s0 = Date.now(), d0 = done
      await encodeChunk(sc, c)
      const el = (Date.now() - t0) / 1000, rate = done / el
      console.log(`[p${id}] bloque ${c.a}–${c.b} en ${((Date.now() - s0) / 1000).toFixed(0)} s (${((Date.now() - s0) / 1000 / (done - d0 || 1)).toFixed(1)} s/fot) · ${done}/${total} · ${fmt(el)} · quedan ~${fmt((total - done) / rate)}`)
    } catch (e) {
      console.error(`[p${id}] fallo en el bloque ${c.a}: ${e.message}`)
      try { await sc?.close() } catch {}
      sc = null
      if (++c.tries <= 2) queue.push(c); else throw e
    }
  }
  await sc?.close()
}

await Promise.all([...Array(WORKERS)].map((_, i) => worker(i)))

// unir los bloques
const missing = all.filter(c => !fs.existsSync(c.file))
if (missing.length) { console.error('faltan bloques:', missing.map(c => c.a).join(',')); process.exit(1) }
const list = path.join(OUT, 'chunks.txt')
fs.writeFileSync(list, all.map(c => `file '${path.resolve(c.file)}'`).join('\n') + '\n')
await new Promise((res, rej) => {
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(OUT, 'video.mkv')], { stdio: 'inherit' })
  ff.on('close', c => (c === 0 ? res() : rej(new Error('concat ' + c))))
})
console.log(`listo → ${path.join(OUT, 'video.mkv')} en ${fmt((Date.now() - t0) / 1000)}`)

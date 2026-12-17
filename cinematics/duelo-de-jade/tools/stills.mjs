// Fotogramas de verificación y hojas de contacto.
// node tools/stills.mjs --frames 0,48,96 [--w 960 --h 402] [--samples 1] [--out dir] [--sheet sheet.png] [--query look=1] [--eval 'código JS de depuración']
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { openScene } from './browser.mjs'

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const W = +arg('w', 960), H = +arg('h', 402)
const out = arg('out', 'out/stills')
const samples = arg('samples') ? +arg('samples') : 1
let frames = arg('frames', '0').split(',').flatMap(s => {
  if (s.includes(':')) { const [a, b, st] = s.split(':').map(Number); const r = []; for (let f = a; f <= b; f += st || 1) r.push(f); return r }
  return [Number(s)]
})
fs.mkdirSync(out, { recursive: true })

function toPng(b64, file) {
  return new Promise((res, rej) => {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-vf', 'vflip', '-frames:v', '1', file])
    ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg ' + c))))
    ff.stdin.end(Buffer.from(b64, 'base64'))
  })
}

const sc = await openScene({ w: W, h: H, query: arg('query', '') })
if (arg('eval')) await sc.page.evaluate(code => { (0, eval)(code) }, arg('eval'))
// --pershot n [--only S05,S06]: n fotogramas repartidos por cada plano
if (arg('pershot')) {
  const n = +arg('pershot'), only = arg('only') ? arg('only').split(',') : null
  const list = await sc.page.evaluate(() => window.DJ.director.shots.map(s => ({ name: s.name, start: s.start, dur: s.dur })))
  frames = []
  for (const s of list) {
    if (only && !only.some(o => s.name.startsWith(o + ' '))) continue
    for (let i = 0; i < n; i++) frames.push(Math.min(Math.round((s.start + s.dur * (i + 0.5) / n) * 24), Math.round((s.start + s.dur) * 24) - 1))
  }
}
const files = []
for (const f of frames) {
  const t0 = Date.now()
  const b64 = await sc.frame(f, samples)
  const file = path.join(out, `f${String(f).padStart(4, '0')}.png`)
  await toPng(b64, file)
  const name = await sc.page.evaluate(f => window.DJ.director.shotAt(f / window.DJ.FPS).name, f)
  console.log(`fotograma ${f} (${(f / 24).toFixed(2)} s · ${name}) → ${file} en ${Date.now() - t0} ms`)
  files.push({ file, f, name })
}
await sc.close()

const sheet = arg('sheet')
if (sheet) {
  const cols = +arg('cols', 3)
  const inputs = files.flatMap(x => ['-i', x.file])
  const n = files.length, rows = Math.ceil(n / cols)
  const tw = Math.round(W / 2), th = Math.round(H / 2)
  let fc = files.map((x, i) => `[${i}:v]scale=${tw}:${th},drawtext=text='${x.f} ${x.name.replace(/'/g, '')}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.5[v${i}]`).join(';')
  const pads = []
  for (let i = n; i < rows * cols; i++) { fc += `;color=black:s=${tw}x${th}:d=1[p${i}]`; pads.push(`[p${i}]`) }
  fc += ';' + files.map((_, i) => `[v${i}]`).join('') + pads.join('') + `xstack=inputs=${rows * cols}:layout=` +
    [...Array(rows * cols)].map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join('|') + '[out]'
  await new Promise((res, rej) => {
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', fc, '-map', '[out]', '-frames:v', '1', sheet], { stdio: 'inherit' })
    ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg sheet ' + c))))
  })
  console.log('hoja de contacto →', sheet)
}

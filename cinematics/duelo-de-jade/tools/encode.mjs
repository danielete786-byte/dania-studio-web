// Montaje final: imagen renderizada + banda sonora → MP4 H.264/AAC 1920×1080 (bandas negras 2,39:1).
// node tools/encode.mjs [--video out/render/video.mkv] [--audio out/soundtrack.wav]
//                       [--out out/duelo-de-jade.mp4 --rate 6M] [--web out/duelo-de-jade-web.mp4 --web-rate 3.4M]
// Dos pasadas por salida para clavar el tamaño; el máster sirve para subir a redes y la versión web pesa < 30 MB.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const video = arg('video', 'out/render/video.mkv'), audio = arg('audio', 'out/soundtrack.wav')
const outputs = [
  { file: arg('out', 'out/duelo-de-jade.mp4'), rate: arg('rate', '6M'), abr: '256k' },
  { file: arg('web', 'out/duelo-de-jade-web.mp4'), rate: arg('web-rate', '3.4M'), abr: '160k' },
]
// los bloques se convirtieron de RGB con la matriz BT.601 por defecto: se pasa a BT.709 y se etiqueta
const vf = 'scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv,pad=1920:1080:0:(oh-ih)/2:black,format=yuv420p'
const color = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']

function ff(args) {
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: 'inherit' })
  if (r.status !== 0) throw new Error('ffmpeg falló: ' + args.join(' '))
}

for (const o of outputs) {
  const log = o.file.replace(/\.mp4$/, '') + '-2pass'
  const common = ['-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'film', '-profile:v', 'high', '-b:v', o.rate,
    '-maxrate', `${parseFloat(o.rate) * 1.8}M`, '-bufsize', `${parseFloat(o.rate) * 3}M`, '-g', '48', '-r', '24', ...color, '-passlogfile', log]
  const t0 = Date.now()
  ff(['-i', video, ...common, '-pass', '1', '-an', '-f', 'mp4', '/dev/null'])
  ff(['-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', ...common, '-pass', '2',
    '-c:a', 'aac', '-b:a', o.abr, '-ar', '48000', '-shortest', '-movflags', '+faststart', o.file])
  for (const f of fs.readdirSync(path.dirname(log))) if (f.startsWith(path.basename(log))) fs.rmSync(path.join(path.dirname(log), f))
  const mb = fs.statSync(o.file).size / 1048576
  console.log(`${o.file}: ${mb.toFixed(1)} MB en ${((Date.now() - t0) / 1000).toFixed(0)} s`)
}

// póster (fotograma del título) para la web y el README
ff(['-ss', '62', '-i', outputs[0].file, '-frames:v', '1', '-q:v', '3', 'out/poster.jpg'])
console.log('póster → out/poster.jpg')

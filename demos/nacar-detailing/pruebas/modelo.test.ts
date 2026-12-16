// Comprueba el GLB que usa la portada: comprimido, sin variantes, con los nombres de material que
// espera el código y sin el logo de Khronos en la matrícula.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import sharp from 'sharp'

const RUTA = new URL('../public/modelos/coche-concepto.glb', import.meta.url)

function leerGlb() {
  const d = readFileSync(RUTA)
  const largo = d.readUInt32LE(12)
  const json = JSON.parse(d.subarray(20, 20 + largo).toString('utf8'))
  const bin = d.subarray(20 + largo + 8)
  return { json, bin }
}

test('el modelo pesa como mucho 2,7 MB', () => {
  assert.ok(statSync(RUTA).size <= 2_700_000, `pesa ${statSync(RUTA).size} bytes`)
})

test('no lleva variantes de material y está comprimido', () => {
  const { json } = leerGlb()
  assert.ok(!json.extensionsUsed.includes('KHR_materials_variants'))
  for (const ext of ['EXT_meshopt_compression', 'EXT_texture_webp', 'KHR_mesh_quantization'])
    assert.ok(json.extensionsUsed.includes(ext), `falta ${ext}`)
})

test('tiene los materiales que usa el código, con nombre en castellano', () => {
  const nombres = leerGlb().json.materials.map((m: { name?: string }) => m.name)
  for (const n of ['pintura-1', 'pintura-2', 'cristal', 'faro', 'piloto', 'tapiceria', 'matricula'])
    assert.ok(nombres.includes(n), `falta el material ${n}`)
  for (const n of ['Paint 1 Pearl', 'Paint 1 Graphite', 'Paint 2 Pearl', 'Paint 2 Graphite'])
    assert.ok(!nombres.includes(n), `sobra la variante ${n}`)
})

test('las piezas están unidas: como mucho 40 mallas', () => {
  assert.ok(leerGlb().json.meshes.length <= 40)
})

test('la matrícula es WebP y no lleva el logo rojo de Khronos', async () => {
  const { json, bin } = leerGlb()
  const mat = json.materials.find((m: { name?: string }) => m.name === 'matricula')
  const tex = json.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
  const fuente = tex.extensions?.EXT_texture_webp?.source ?? tex.source
  const img = json.images[fuente]
  assert.equal(img.mimeType, 'image/webp')
  const vista = json.bufferViews[img.bufferView]
  const bytes = bin.subarray(vista.byteOffset ?? 0, (vista.byteOffset ?? 0) + vista.byteLength)
  const { data, info } = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  let rojos = 0
  for (let i = 0; i < data.length; i += info.channels)
    if (data[i] > 150 && data[i + 1] < 90 && data[i + 2] < 90) rojos++
  assert.equal(rojos, 0, `hay ${rojos} píxeles rojos (¿logo de Khronos?)`)
})

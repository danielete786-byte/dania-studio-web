#!/usr/bin/env node
// Prepara el coche 3D de la portada a partir del «Car Concept» de Khronos (CC BY 4.0):
// quita las variantes y el logo de la matrícula, pone nombres en castellano a los materiales que usa
// el código, une piezas (menos llamadas de dibujo) y comprime (meshopt + WebP).
// Uso: node scripts/preparar_coche.mjs <entrada.glb> <salida.glb>
import { NodeIO, getBounds } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, flatten, join, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'

const [entrada, salida] = process.argv.slice(2)
if (!entrada || !salida) { console.error('Uso: node preparar_coche.mjs <entrada.glb> <salida.glb>'); process.exit(1) }

const NOMBRES = {
  'Paint 1 Carmine': 'pintura-1', 'Paint 2 Carmine': 'pintura-2', Glass: 'cristal', Headlight: 'faro',
  Brakelight: 'piloto', 'Interior 3 Carmine': 'tapiceria', License: 'matricula',
}

// Placa de matrícula propia (512×128, como la original)
const placa = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="128">
  <rect width="512" height="128" fill="#0B0D12"/>
  <rect x="6" y="6" width="500" height="116" rx="10" fill="none" stroke="#E9E4DA" stroke-opacity=".55" stroke-width="3"/>
  <text x="256" y="82" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-weight="700"
    font-size="54" letter-spacing="10" fill="#E9E4DA">NÁCAR</text>
</svg>`)).png().toBuffer()

await MeshoptEncoder.ready
await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
const doc = await io.read(entrada)
const raiz = doc.getRoot()

// 1. Fuera las variantes: los materiales que solo usaban ellas quedan huérfanos y prune() los borra
raiz.listExtensionsUsed().find(e => e.extensionName === 'KHR_materials_variants')?.dispose()

// 2. Nombres y matrícula
for (const m of raiz.listMaterials()) {
  const nuevo = NOMBRES[m.getName()]
  if (nuevo) m.setName(nuevo)
}
const matricula = raiz.listMaterials().find(m => m.getName() === 'matricula')
const texLogo = matricula.getBaseColorTexture()
matricula.setBaseColorTexture(doc.createTexture('placa-nacar').setImage(placa).setMimeType('image/png'))
// La misma textura del logo iba como emisiva (factor 1) en llantas, retrovisores, volante…: el logo
// brillaría en los tapacubos. Fuera en todos.
for (const m of raiz.listMaterials())
  if (m.getEmissiveTexture() === texLogo) m.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0])
// Las tangentes pesan y three.js no las necesita para el mapa de normales (las deriva en el shader)
for (const malla of raiz.listMeshes())
  for (const prim of malla.listPrimitives()) prim.setAttribute('TANGENT', null)

// 3. Menos piezas y compresión
await doc.transform(
  prune(), dedup(), flatten(), join({ keepNamed: false }), weld(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
)

// Datos para el código: caja del coche y hacia dónde mira (centro de los faros)
const escena = raiz.listScenes()[0]
const caja = getBounds(escena)
console.log('caja', caja.min.map(v => v.toFixed(3)), caja.max.map(v => v.toFixed(3)))
for (const nodo of raiz.listNodes()) {
  const malla = nodo.getMesh()
  if (malla?.listPrimitives().some(p => p.getMaterial()?.getName() === 'faro')) {
    const b = getBounds(nodo)
    console.log('faro centro', b.min.map((v, i) => ((v + b.max[i]) / 2).toFixed(3)))
  }
}
console.log('mallas', raiz.listMeshes().length, 'materiales', raiz.listMaterials().map(m => m.getName()).join(', '))
await io.write(salida, doc)

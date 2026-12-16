import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveObjectURL } from 'node:buffer'
import { sinDataUri } from '../src/coche3d/urls.ts'

// La CSP del visor de artefactos (connect-src 'self' blob:) bloquea fetch('data:…'),
// y three r169 carga los buffers del glTF con fetch. Un blob: sí está permitido.
const bytesDe = async (url: string) => {
  const blob = resolveObjectURL(url)
  assert.ok(blob, 'el blob: debe existir')
  return { bytes: [...new Uint8Array(await blob.arrayBuffer())], tipo: blob.type }
}

test('un data: URI en base64 pasa a blob: con los mismos bytes y tipo', async () => {
  const url = sinDataUri('data:application/octet-stream;base64,AAEC/w==')
  assert.match(url, /^blob:/)
  assert.deepEqual(await bytesDe(url), { bytes: [0, 1, 2, 255], tipo: 'application/octet-stream' })
  URL.revokeObjectURL(url)
})

test('un data: URI sin base64 (texto con %XX) también pasa a blob:', async () => {
  const url = sinDataUri('data:text/plain,hola%20%C3%B1')
  assert.match(url, /^blob:/)
  const { bytes } = await bytesDe(url)
  assert.equal(new TextDecoder().decode(new Uint8Array(bytes)), 'hola ñ')
  URL.revokeObjectURL(url)
})

test('deja intactas las URL que no son data:', () => {
  for (const url of ['./modelos/coche-concepto.glb', 'blob:http://x/1', 'https://ejemplo.es/a.bin']) {
    assert.equal(sinDataUri(url), url)
  }
})

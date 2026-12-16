import test from 'node:test'
import assert from 'node:assert/strict'
import { ajustes, elegirCalidad } from '../src/coche3d/calidad.ts'

const base = { webgl2: true, reducido: false, ancho: 1440, nucleos: 8, memoria: 8 }

test('sin WebGL2 o con «reducir movimiento» se queda el SVG', () => {
  assert.equal(elegirCalidad({ ...base, webgl2: false }), 'svg')
  assert.equal(elegirCalidad({ ...base, reducido: true }), 'svg')
})

test('equipos flojos van en calidad baja', () => {
  assert.equal(elegirCalidad({ ...base, memoria: 2 }), 'baja')
  assert.equal(elegirCalidad({ ...base, nucleos: 4 }), 'baja')
})

test('móvil normal en media, escritorio en alta', () => {
  assert.equal(elegirCalidad({ ...base, ancho: 390 }), 'media')
  assert.equal(elegirCalidad(base), 'alta')
})

test('sin datos de núcleos o memoria no se penaliza', () => {
  assert.equal(elegirCalidad({ webgl2: true, reducido: false, ancho: 1440 }), 'alta')
})

test('los ajustes bajan con la calidad', () => {
  assert.equal(ajustes('baja').reflejoSuelo, false)
  assert.equal(ajustes('alta').reflejoSuelo, true)
  assert.ok(ajustes('alta').burbujas > ajustes('media').burbujas)
  assert.ok(ajustes('media').burbujas > ajustes('baja').burbujas)
  assert.ok(ajustes('alta').pixelRatioMax >= ajustes('media').pixelRatioMax)
})

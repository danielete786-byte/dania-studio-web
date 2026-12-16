import test from 'node:test'
import assert from 'node:assert/strict'
import { estadoEn } from '../src/coche3d/linea.ts'

test('al empezar: polvo, sin espuma, sin brillo y el aclarado aún no ha llegado', () => {
  const e = estadoEn(0)
  assert.equal(e.paso, 0); assert.equal(e.espuma, 0); assert.equal(e.brillo, 0)
  assert.equal(e.faros, 0); assert.equal(e.interactivo, false)
  assert.ok(e.frente < 0)
})

test('paso 1: la espuma va creciendo y está completa antes de aclarar', () => {
  const e = estadoEn(0.3)
  assert.equal(e.paso, 1)
  assert.ok(e.espuma > 0 && e.espuma < 1)
  assert.equal(estadoEn(0.42).espuma, 1)
})

test('paso 2: el frente del aclarado recorre el coche', () => {
  const e = estadoEn(0.6)
  assert.equal(e.paso, 2)
  assert.ok(e.frente > 0 && e.frente < 1)
  assert.ok(estadoEn(0.8).frente > 1)
})

test('al final: espejo, faros encendidos y se puede girar', () => {
  const e = estadoEn(1)
  assert.equal(e.paso, 3); assert.equal(e.brillo, 1); assert.equal(e.faros, 1); assert.equal(e.interactivo, true)
  assert.equal(estadoEn(0.93).interactivo, false)
})

test('fuera de rango se acota a 0..1', () => {
  assert.deepEqual(estadoEn(-1), estadoEn(0))
  assert.deepEqual(estadoEn(2), estadoEn(1))
})

test('la cámara gira siempre en el mismo sentido', () => {
  let anterior = -Infinity
  for (let p = 0; p <= 1.0001; p += 0.05) {
    const o = estadoEn(p).orbita
    assert.ok(o >= anterior, `retrocede en p=${p.toFixed(2)}`)
    anterior = o
  }
  assert.ok(estadoEn(1).orbita > estadoEn(0).orbita)
})

test('no guarda estado: subir después de llegar al final da lo mismo', () => {
  const antes = estadoEn(0.2)
  estadoEn(1)
  assert.deepEqual(estadoEn(0.2), antes)
})

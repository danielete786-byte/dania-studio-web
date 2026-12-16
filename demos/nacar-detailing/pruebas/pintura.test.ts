import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshPhysicalMaterial, MeshStandardMaterial, ShaderLib } from 'three'
import { PALETA, aplicarAcabado, crearUniforms, ensuciar } from '../src/coche3d/pintura.ts'

const HEX = /^#[0-9A-Fa-f]{6}$/

test('la paleta tiene cuatro acabados completos', () => {
  assert.deepEqual(Object.keys(PALETA).sort(), ['carmin', 'glaciar', 'grafito', 'nacar'])
  for (const [id, a] of Object.entries(PALETA)) {
    assert.ok(a.nombre.length > 0, id)
    assert.match(a.muestra, HEX, id); assert.match(a.tapiceria, HEX, id)
    for (const capa of [a.p1, a.p2]) {
      assert.match(capa.color, HEX, id)
      for (const k of ['metalness', 'roughness', 'clearcoat', 'clearcoatRoughness'] as const)
        assert.ok(capa[k] >= 0 && capa[k] <= 1, `${id}.${k}`)
    }
  }
})

const materiales = () => ({ p1: new MeshPhysicalMaterial(), p2: new MeshPhysicalMaterial(), tapiceria: new MeshStandardMaterial() })

test('aplicar un acabado cambia color y laca de las dos pinturas y la tapicería', () => {
  const m = materiales()
  aplicarAcabado(m, 'carmin')
  const a = PALETA.carmin
  assert.equal('#' + m.p1.color.getHexString(), a.p1.color.toLowerCase())
  assert.equal('#' + m.p2.color.getHexString(), a.p2.color.toLowerCase())
  assert.equal('#' + m.tapiceria.color.getHexString(), a.tapiceria.toLowerCase())
  assert.equal(m.p1.clearcoat, a.p1.clearcoat)
  assert.equal(m.p1.iridescence, a.p1.iridescence ?? 0)
  aplicarAcabado(m, 'nacar')
  assert.equal(m.p1.iridescence, PALETA.nacar.p1.iridescence)
})

test('cambiar de color no quita el polvo (el parche del shader se conserva)', () => {
  const m = materiales(), u = crearUniforms(-1.94, 2.42)
  ensuciar(m.p1, u)
  const parche = m.p1.onBeforeCompile, clave = m.p1.customProgramCacheKey()
  aplicarAcabado(m, 'glaciar')
  assert.equal(m.p1.onBeforeCompile, parche)
  assert.equal(m.p1.customProgramCacheKey(), clave)
})

test('ensuciar engancha el polvo en el shader físico real de three', () => {
  const mat = new MeshPhysicalMaterial({ clearcoat: 1 }), u = crearUniforms(-1.94, 2.42)
  const claveLimpia = mat.customProgramCacheKey()
  ensuciar(mat, u)
  assert.notEqual(mat.customProgramCacheKey(), claveLimpia)
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader }
  mat.onBeforeCompile(shader as never, null as never)
  assert.equal(shader.uniforms.uFrente, u.uFrente)
  assert.equal(shader.uniforms.uPolvo, u.uPolvo)
  assert.match(shader.vertexShader, /vPosMundo\s*=/)
  for (const marca of ['nacarCapa', 'roughnessFactor = mix', 'metalnessFactor = mix', 'material.clearcoat *='])
    assert.ok(shader.fragmentShader.includes(marca), `falta «${marca}» en el fragment shader`)
})

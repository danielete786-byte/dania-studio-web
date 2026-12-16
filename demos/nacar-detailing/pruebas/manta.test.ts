import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, ShaderLib } from 'three'
import { crearManta } from '../src/coche3d/manta.ts'
import { crearUniforms } from '../src/coche3d/pintura.ts'

const cuerpo = new Mesh(new BoxGeometry(2.5, 1.1, 4.3), new MeshBasicMaterial())
cuerpo.position.set(0, 0.55, 0.24); cuerpo.rotation.y = 0.3
cuerpo.updateMatrixWorld()
const u = crearUniforms(-1.94, 2.42)
const manta = crearManta([cuerpo], u, 0, 1.15)

test('una capa por pieza, compartiendo la geometría y colocada justo encima de la carrocería', () => {
  assert.equal(manta.children.length, 1)
  const capa = manta.children[0] as Mesh
  assert.equal(capa.geometry, cuerpo.geometry)
  assert.ok(capa.matrix.equals(cuerpo.matrixWorld))
  assert.equal(capa.matrixAutoUpdate, false)
})

test('el shader de la manta se engancha al físico real: crece desde abajo y se va con el aclarado', () => {
  const mat = (manta.children[0] as Mesh).material as MeshPhysicalMaterial
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader }
  mat.onBeforeCompile(shader as never, null as never)
  assert.equal(shader.uniforms.uEspuma, u.uEspuma)
  assert.equal(shader.uniforms.uFrente, u.uFrente)
  assert.equal(shader.uniforms.uLargo, u.uLargo)
  assert.ok('uAltura' in shader.uniforms)
  assert.ok(!shader.vertexShader.includes('#include <project_vertex>'), 'debe sustituir la proyección para desplazar en espacio de mundo')
  assert.match(shader.vertexShader, /wPosManta/)
  assert.match(shader.fragmentShader, /discard/)
  assert.notEqual(mat.customProgramCacheKey(), new MeshPhysicalMaterial().customProgramCacheKey())
})

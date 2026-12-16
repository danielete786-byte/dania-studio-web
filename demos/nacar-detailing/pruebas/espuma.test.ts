import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, BoxGeometry, Color, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { crearEspuma } from '../src/coche3d/espuma.ts'
import { crearUniforms } from '../src/coche3d/pintura.ts'

// Una «carrocería» de prueba con la caja del coche
const geo = new BoxGeometry(2.5, 1.1, 4.3).translate(0, 0.55, 0.24)
const cuerpo = new Mesh(geo, new MeshBasicMaterial())
cuerpo.updateMatrixWorld()
const caja = new Box3().setFromObject(cuerpo)
const u = crearUniforms(caja.min.z, caja.max.z)
const espuma = crearEspuma([cuerpo], 500, 8, u)

const posiciones = () => Array.from({ length: espuma.count }, (_, i) => {
  const m = new Matrix4(); espuma.getMatrixAt(i, m); return new Vector3().setFromMatrixPosition(m)
})
const COLORES = { rosa: '#ff6fb5', azul: '#4cc9f0', amarillo: '#ffd23f', blanco: '#f7f5fc' }
const nombreColor = (i: number) => {
  const c = new Color(); espuma.getColorAt(i, c)
  const hex = '#' + c.getHexString()
  return (Object.entries(COLORES).find(([, h]) => h === hex) ?? ['otro'])[0]
}

test('crea las burbujas pedidas', () => {
  assert.equal(espuma.count, 500)
})

test('todas las burbujas están pegadas a la carrocería', () => {
  const amplia = caja.clone().expandByScalar(0.075)
  for (const p of posiciones()) assert.ok(amplia.containsPoint(p), `burbuja fuera: ${p.toArray()}`)
})

test('la espuma brota de abajo arriba', () => {
  const aparece = espuma.geometry.getAttribute('aAparece')
  const orden = posiciones().map((p, i) => ({ y: p.y, t: aparece.getX(i) })).sort((a, b) => a.y - b.y)
  const media = (xs: { t: number }[]) => xs.reduce((s, x) => s + x.t, 0) / xs.length
  const q = Math.floor(orden.length / 5)
  assert.ok(media(orden.slice(0, q)) < media(orden.slice(-q)))
})

test('colores por zonas: trasera rosa, centro azul, morro amarillo, y ~14 % blancas', () => {
  const largo = espuma.geometry.getAttribute('aLargo')
  const zonas = [0, 1, 2].map(() => ({ rosa: 0, azul: 0, amarillo: 0, blanco: 0, otro: 0 } as Record<string, number>))
  for (let i = 0; i < espuma.count; i++) zonas[Math.min(2, Math.floor(largo.getX(i) * 3))][nombreColor(i)]++
  const dominante = (z: Record<string, number>) => ['rosa', 'azul', 'amarillo'].sort((a, b) => z[b] - z[a])[0]
  assert.deepEqual(zonas.map(dominante), ['rosa', 'azul', 'amarillo'])
  const blancas = zonas.reduce((s, z) => s + z.blanco, 0) / espuma.count
  assert.ok(blancas > 0.09 && blancas < 0.19, `blancas ${blancas}`)
  assert.equal(zonas.reduce((s, z) => s + z.otro, 0), 0)
})

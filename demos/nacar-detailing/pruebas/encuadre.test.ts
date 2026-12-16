import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, PerspectiveCamera, Vector3 } from 'three'
import { encuadrar } from '../src/coche3d/encuadre.ts'
import { estadoEn } from '../src/coche3d/linea.ts'

const caja = new Box3(new Vector3(-1.27, 0, -1.94), new Vector3(1.27, 1.15, 2.42))
const zona = { x0: -0.9, x1: 0.9, y0: -0.85, y1: -0.05 }
const esquinas = () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => new Vector3(
  i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y, i & 4 ? caja.max.z : caja.min.z))

for (const [nombre, aspecto] of [['móvil 390×844', 390 / 844], ['tableta 768×1024', 768 / 1024],
  ['portátil 1440×900', 1440 / 900], ['panorámica 1920×900', 1920 / 900]] as const) {
  for (const p of [0, 0.5, 1]) {
    test(`${nombre}, p=${p}: el coche entero cabe en la zona y la aprovecha`, () => {
      const camara = new PerspectiveCamera(30, aspecto, 0.1, 100)
      encuadrar(camara, caja, zona, estadoEn(p).orbita)
      camara.updateMatrixWorld()
      const ndc = esquinas().map(v => v.project(camara))
      const tol = 0.02
      for (const v of ndc) {
        assert.ok(v.x >= zona.x0 - tol && v.x <= zona.x1 + tol, `x=${v.x.toFixed(3)} fuera`)
        assert.ok(v.y >= zona.y0 - tol && v.y <= zona.y1 + tol, `y=${v.y.toFixed(3)} fuera`)
      }
      const holgura = Math.min(...ndc.flatMap(v => [v.x - zona.x0, zona.x1 - v.x, v.y - zona.y0, zona.y1 - v.y]))
      assert.ok(holgura < 0.06, `sobra espacio: ${holgura.toFixed(3)}`)
    })
  }
}

test('el morro queda a la derecha de la pantalla', () => {
  const camara = new PerspectiveCamera(30, 1440 / 900, 0.1, 100)
  encuadrar(camara, caja, zona, estadoEn(1).orbita)
  camara.updateMatrixWorld()
  const morro = new Vector3(0, 0.6, 2.4).project(camara), trasera = new Vector3(0, 0.6, -1.9).project(camara)
  assert.ok(morro.x > trasera.x)
})

test('la caja del coche es la de sus vértices aunque las piezas vengan giradas (modelo cuantizado)', async () => {
  const { Mesh, Group, BoxGeometry } = await import('three')
  const { cajaDe } = await import('../src/coche3d/encuadre.ts')
  // Una pieza de 2×1×4 m girada 45° y escalada, como las mallas cuantizadas del GLB
  const pieza = new Mesh(new BoxGeometry(1, 0.5, 2))
  pieza.scale.setScalar(2); pieza.rotation.y = Math.PI / 4
  const coche = new Group(); coche.add(pieza)
  const c = cajaDe(coche)
  const exacto = (Math.SQRT2 / 2) * (2 + 4) / 2   // semiextensión en x y z del rectángulo 2×4 girado 45°
  assert.ok(Math.abs(c.max.x - exacto) < 1e-6, `max.x=${c.max.x}`)
  assert.ok(Math.abs(c.max.y - 0.5) < 1e-6, `max.y=${c.max.y}`)
})

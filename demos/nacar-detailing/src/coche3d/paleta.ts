// Colores de pintura a elegir. Sin three.js: la portada lo importa sin cargar la escena 3D.

export type ColorId = 'grafito' | 'nacar' | 'carmin' | 'glaciar'
export type Acabado = { color: string; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; iridescence?: number }
export type Pintura = { nombre: string; muestra: string; p1: Acabado; p2: Acabado; tapiceria: string }

// p1 = carrocería, p2 = techo, faldones y detalles (el modelo es bicolor)
export const PALETA: Record<ColorId, Pintura> = {
  grafito: {
    nombre: 'Grafito', muestra: '#4A505C', tapiceria: '#6E1410',
    p1: { color: '#3B404B', metalness: 0.75, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#0C0D11', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  nacar: {
    nombre: 'Nácar', muestra: '#E9E4DA', tapiceria: '#CFC6B6',
    p1: { color: '#E9E4DA', metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.7 },
    p2: { color: '#1A1B20', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  carmin: {
    nombre: 'Carmín', muestra: '#9E1414', tapiceria: '#1A1A1D',
    p1: { color: '#8E0B0B', metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#111215', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
  glaciar: {
    nombre: 'Glaciar', muestra: '#3D86A8', tapiceria: '#E2DDD3',
    p1: { color: '#2E6F8E', metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 },
    p2: { color: '#0E1216', metalness: 0.4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 },
  },
}

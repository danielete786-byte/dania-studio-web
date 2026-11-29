// Todos los textos de la demo. NÁCAR es un taller ficticio.
export const pasos = [
  { n: '01', titulo: 'Prelavado', dato: 'Desengrasante pH 10 en bajos y llantas' },
  { n: '02', titulo: 'Triple espuma', dato: 'Rosa, azul y amarilla · pH 7 · 5 min de contacto' },
  { n: '03', titulo: 'Aclarado', dato: 'Agua osmotizada: sin cal ni marcas al secar' },
  { n: '04', titulo: 'Sellado cerámico', dato: 'Dureza 9H · protección de 3 años' },
]

export const rituales = [
  { nombre: 'Signature', incluye: 'Triple espuma, lavado a dos cubos, llantas y pasos de rueda, secado con aire filtrado.', tiempo: '3 h', precio: 120 },
  { nombre: 'Interior', incluye: 'Aspirado, vapor en tapicerías, cuero limpio e hidratado, cristales sin velo.', tiempo: '4 h', precio: 160 },
  { nombre: 'Corrección de pintura', incluye: 'Medición del barniz panel a panel, pulido en dos pasos, sin remolinos ni hologramas.', tiempo: '2 días', precio: 480 },
  { nombre: 'Cerámico 9H', incluye: 'Descontaminado, pulido de abrillantado y recubrimiento curado con infrarrojos.', tiempo: '2 días', precio: 890 },
]

export const informe = {
  numero: '2318', fecha: '14/11/2026', coche: 'GT coupé · negro sólido',
  espesor: [['Capó', 121], ['Techo', 109], ['Puerta izq.', 118], ['Aleta trasera', 126]] as [string, number][],
  brillo: { antes: 61, despues: 94 },
  revision: '6 meses',
}

export const contacto = { direccion: 'Calle del Pulido 12, Valencia', telefono: '960 00 00 00', horario: 'Lunes a sábado · 8:00 a 19:00' }

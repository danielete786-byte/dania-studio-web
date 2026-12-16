/**
 * Convierte un `data:` URI en una URL `blob:` con los mismos bytes; cualquier otra URL la devuelve igual.
 *
 * Por qué: three r169 carga los buffers del glTF con fetch(), y una CSP con `connect-src 'self' blob:`
 * (la del visor de artefactos de claude.ai) bloquea fetch('data:…') pero permite blob:.
 * Se engancha con `LoadingManager.setURLModifier`. Quien la use revoca las blob: cuando ya no hagan falta.
 */
export function sinDataUri(url: string): string {
  if (!url.startsWith('data:')) return url
  const coma = url.indexOf(',')
  const cabecera = url.slice(5, coma)
  const datos = url.slice(coma + 1)
  const esBase64 = cabecera.endsWith(';base64')
  const tipo = (esBase64 ? cabecera.slice(0, -7) : cabecera).split(';')[0] || 'text/plain'
  let bytes: Uint8Array<ArrayBuffer>
  if (esBase64) {
    const binario = atob(datos)
    bytes = new Uint8Array(binario.length)
    for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i)
  } else {
    bytes = new TextEncoder().encode(decodeURIComponent(datos))
  }
  return URL.createObjectURL(new Blob([bytes], { type: tipo }))
}

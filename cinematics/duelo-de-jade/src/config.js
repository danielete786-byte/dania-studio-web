// Parámetros globales del cortometraje «Duelo de Jade».
export const FPS = 24
export const DURATION = 64            // segundos
export const FRAMES = FPS * DURATION  // 1536 fotogramas
export const BPM = 120                // la música y los cortes comparten esta rejilla
export const BEAT = 60 / BPM          // 0,5 s → 12 fotogramas por pulso
export const BAR = BEAT * 4
// Imagen activa 2,39:1 (las bandas negras hasta 1080 se añaden al codificar).
export const WIDTH = 1920
export const HEIGHT = 804
export const SHUTTER = 0.5            // obturador de 180°: fracción del fotograma expuesta

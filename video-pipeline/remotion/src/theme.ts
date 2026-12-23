// Color de acento del vídeo. Cámbialo según la categoría:
//   IA           -> azul   { accent: "#0B84F3", accentLight: "#5CC2FF" }
//   Videojuegos  -> rosa   { accent: "#FF2E88", accentLight: "#FF8FC2" }
//   (o el color de marca de la empresa protagonista, p. ej. verde Nvidia "#76B900"/"#A6F23A")
//   Promos de DanIA Studio -> dorado de la web { accent: "#D4A537", accentLight: "#F2C94C" }
export const THEME = { accent: "#FF2E88", accentLight: "#FF8FC2" }; // rosa (videojuegos)
/** Volumen de la música (× los niveles de Video.tsx). 1 = base genérica de audio_fx.py; con tts/score.py (música a medida, ya con el hueco para la voz), 1.2. */
export const MUSIC_GAIN = 1.2; // música a medida (tts/score.py)

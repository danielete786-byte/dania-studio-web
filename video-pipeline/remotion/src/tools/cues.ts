/**
 * Lista de sonidos del vídeo, para tts/mix.py: recorre <SfxCues/> sin navegador e imprime en JSON los fotogramas totales,
 * la curva de la música y cada efecto {at, src, volume, dur}. Lo ejecuta mix.py con esbuild + node.
 */
import { SfxCues } from "../scenes";
import { MUSIC_GAIN } from "../theme";
import { cutSfx, musicCurve, TOTAL_FRAMES } from "../Video";

type Props = { at?: number; from?: number; durationInFrames?: number; src?: string; volume?: number; children?: unknown };
const cues = cutSfx().map((c) => ({ ...c, dur: 60 }));
const walk = (n: unknown, from: number, dur: number): void => {
  if (Array.isArray(n)) return n.forEach((x) => walk(x, from, dur));
  const p = (n as { props?: Props } | null)?.props;
  if (!p) return;
  const at = from + (p.at ?? p.from ?? 0);
  if (typeof p.src === "string") cues.push({ at: Math.max(0, at), src: p.src.replace(/^.*\//, "").replace(/\.wav$/, ""), volume: p.volume ?? 0.5, dur });
  else walk(p.children, at, p.durationInFrames ?? dur);
};
walk((SfxCues as unknown as () => unknown)(), 0, 90);
console.log(JSON.stringify({ frames: TOTAL_FRAMES, gain: MUSIC_GAIN, music: musicCurve(), cues }));
(globalThis as unknown as { process: { exit: (code: number) => void } }).process.exit(0); // sin esperar a las fuentes

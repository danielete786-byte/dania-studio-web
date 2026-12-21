/**
 * Composición genérica: monta las escenas de scenes.tsx sobre la línea de tiempo
 * de la voz (src/data/timeline.json), con subtítulos, grano, música y SFX.
 * NO hace falta tocar este archivo: cada historia se escribe en scenes.tsx.
 * Transiciones con solape: en SceneDef, `Enter` (envoltorio de entrada) + `overlap` (fotogramas que la escena anterior sigue debajo).
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions, Flash, Grain } from "./components";
import { C, clamp, msToF, popSpring, seg, TL, wordMs } from "./lib";
import { SCENES, SfxCues } from "./scenes";
import { MUSIC_GAIN } from "./theme";

const LEAD_MS = 160; // la imagen cambia un pelín antes que la voz
export const TOTAL_FRAMES = msToF(TL.durationMs);

/** Inicio (ms) de la voz de una escena: el de su bloque o, con `startWord`, el de esa palabra del bloque. */
export const sceneVoiceMs = (s: { firstSeg: string; startWord?: string }) =>
  (s.startWord ? wordMs(s.firstSeg, s.startWord) : null) ?? seg(s.firstSeg).startMs;

const sceneStarts = () => {
  const starts = SCENES.map((s, i) => (i === 0 ? 0 : sceneVoiceMs(s) - LEAD_MS));
  return SCENES.map((s, i) => {
    const startMs = starts[i];
    const endF = i < SCENES.length - 1 ? msToF(starts[i + 1]) : TOTAL_FRAMES;
    return { ...s, startMs, from: msToF(startMs), dur: endF - msToF(startMs) };
  });
};

/** Volumen de la música: baja bajo la voz; en las pausas largas entre bloques (>= 0,9 s, como en las promos) sube un poco y vuelve a bajar. */
export const musicCurve = () => {
  const voiceEndF = msToF(TL.segments[TL.segments.length - 1].endMs);
  const music = { xs: [0, 8], ys: [0.3, 0.12] };
  TL.segments.slice(0, -1).forEach((s, i) => {
    const a = msToF(s.endMs);
    const b = msToF(TL.segments[i + 1].startMs);
    if (b - a >= 27) {
      music.xs.push(a + 4, a + 12, b - 10, b - 3);
      music.ys.push(0.12, 0.22, 0.22, 0.12);
    }
  });
  music.xs.push(voiceEndF, voiceEndF + 12);
  music.ys.push(0.12, 0.28);
  return music;
};
/** Barrido por defecto en el corte de las escenas que no llevan `sfx: null`. */
export const cutSfx = () =>
  sceneStarts()
    .slice(1)
    .flatMap((s, i) => (s.sfx === null ? [] : [{ at: Math.max(0, s.from - 6), src: s.sfx ?? (i % 2 ? "whoosh_down" : "whoosh"), volume: 0.45 }]));

const SceneWrap: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (first) return <AbsoluteFill>{children}</AbsoluteFill>;
  const s = popSpring(frame, fps, 0);
  return (
    <AbsoluteFill style={{ scale: String(interpolate(s, [0, 1], [1.18, 1])), filter: `blur(${interpolate(frame, [0, 5], [10, 0], clamp)}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Main: React.FC = () => {
  const scenes = sceneStarts();
  const music = musicCurve();
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      {scenes.map((s, i) => (
        <Sequence key={s.key} from={s.from} durationInFrames={s.dur + (scenes[i + 1]?.overlap ?? 0)} premountFor={30}>
          {s.Enter && i > 0 ? (
            <s.Enter>
              <s.C dur={s.dur} startMs={s.startMs} />
            </s.Enter>
          ) : (
            <SceneWrap first={i === 0}>
              <s.C dur={s.dur} startMs={s.startMs} />
            </SceneWrap>
          )}
          {s.flash ? (
            <Sequence durationInFrames={10} layout="none">
              <Flash color={s.flash} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}
      <Captions />
      <Grain />
      <Audio src={staticFile("voice.wav")} volume={1} />
      <Audio src={staticFile("sfx/music.wav")} volume={(f) => MUSIC_GAIN * interpolate(f, music.xs, music.ys, clamp)} />
      {cutSfx().map((c) => (
        <Sequence key={c.at} from={c.at} durationInFrames={60} layout="none">
          <Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.volume} />
        </Sequence>
      ))}
      <SfxCues />
    </AbsoluteFill>
  );
};

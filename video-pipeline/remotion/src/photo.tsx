/**
 * FOTOS HIPERREALISTAS EN ULTRA HD dentro del vídeo (las genera ./img.sh con imagegen/gen.py: RealVisXL + Real-ESRGAN a
 * 2160×3840 + mapa de profundidad). <UhdPhoto> las mueve con zoom lento y PARALLAX 2.5D (feDisplacementMap con el mapa
 * de profundidad: lo cercano se desplaza más que el fondo), con un velo de color y viñeta para que el texto se lea.
 *
 *   <UhdPhoto dir="2026-12-05-ia" name="datacenter" dur={durFrames} tint={BLUE} />
 *   <Glint at={12} />                     ← destello de luz que cruza la foto
 *
 * Avisa en pantalla de que son imágenes generadas con IA (p. ej. una línea al pie: «Imágenes generadas con IA»).
 */
import React from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { clamp, EASE_MOVE } from "./lib";

export const photoSrc = (dir: string, name: string) => staticFile(`img/${dir}/${name}.jpg`);
export const depthSrc = (dir: string, name: string) => staticFile(`img/${dir}/${name}_depth.png`);
const BOX = { x: -54, y: -96, w: 1188, h: 2112 }; // 9:16 con margen para que el desplazamiento no deje bordes

/** Espera a que la foto y su mapa estén decodificados antes de dar el fotograma por bueno. */
const usePreload = (srcs: string[]) => {
  const [handle] = React.useState(() => delayRender(`foto ${srcs[0]}`, { timeoutInMilliseconds: 90000 }));
  React.useEffect(() => {
    Promise.all(
      srcs.map((s) => {
        const im = new Image();
        im.src = s;
        return im.decode().catch(() => undefined);
      }),
    ).finally(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
};

export type UhdPhotoProps = {
  dir: string;
  name: string;
  /** fotogramas que dura el movimiento (normalmente, la duración de la escena) */
  dur: number;
  /** zoom inicial y final */
  zoom?: [number, number];
  /** desplazamiento por profundidad (px) al principio y al final: el parallax 2.5D */
  par?: [number, number];
  /** paneo (px) al final */
  pan?: [number, number];
  /** encuadre fijo (px): mueve la foto entera, p. ej. para bajar una lámpara que tapa el titular (sube el zoom a la vez) */
  base?: [number, number];
  /** oscurecido general 0-1 (más alto = texto más legible) */
  dim?: number;
  blur?: number;
  /** color del velo (el de acento de la noticia) */
  tint?: string;
};

export const UhdPhoto: React.FC<UhdPhotoProps> = ({ dir, name, dur, zoom = [1.05, 1.18], par = [-26, 26], pan = [0, 0], base = [0, 0], dim = 0.25, blur = 0, tint = "#5574FF" }) => {
  const frame = useCurrentFrame();
  const fid = "ph" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const img = photoSrc(dir, name);
  const depth = depthSrc(dir, name);
  usePreload([img, depth]);
  const e = Easing.bezier(0.33, 0, 0.67, 1)(interpolate(frame, [0, Math.max(1, dur)], [0, 1], clamp));
  const s = interpolate(e, [0, 1], zoom);
  const d = interpolate(e, [0, 1], par);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#02030a" }}>
      <AbsoluteFill
        style={{
          scale: String(s),
          translate: `${base[0] + interpolate(e, [0, 1], [0, pan[0]])}px ${base[1] + interpolate(e, [0, 1], [0, pan[1]])}px`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      >
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <filter id={fid} filterUnits="userSpaceOnUse" x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} colorInterpolationFilters="sRGB">
              <feImage href={depth} x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} preserveAspectRatio="none" result="depth" />
              <feDisplacementMap in="SourceGraphic" in2="depth" scale={d} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <image href={img} x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} preserveAspectRatio="none" filter={`url(#${fid})`} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${tint}38, transparent 55%, ${tint}1f)`, mixBlendMode: "soft-light" }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(2,4,14,${Math.min(0.9, 0.5 + dim * 0.4)}) 0%, rgba(2,4,14,${dim}) 24%, rgba(2,4,14,${dim * 0.55}) 52%, rgba(2,4,14,${Math.min(0.94, dim + 0.5)}) 100%)`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 45%, transparent 55%, rgba(0,0,8,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Destello de luz que cruza la foto (brillo cinematográfico). */
export const Glint: React.FC<{ at: number; dur?: number; color?: string }> = ({ at, dur = 20, color = "rgba(210,220,255,0.28)" }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + dur) return null;
  const p = interpolate(frame, [at, at + dur], [-20, 120], { ...clamp, easing: EASE_MOVE });
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(115deg, transparent ${p - 14}%, ${color} ${p}%, transparent ${p + 14}%)`, mixBlendMode: "screen", pointerEvents: "none" }}
    />
  );
};

/** Aviso obligatorio cuando salen imágenes generadas con IA. */
export const AiImageNote: React.FC<{ top?: number; text?: string; align?: "center" | "right" }> = ({ top = 1250, text, align = "center" }) => (
  <div
    style={{
      position: "absolute",
      top,
      ...(align === "right" ? { right: 80, textAlign: "right", lineHeight: 1.25 } : { width: "100%", textAlign: "center" }),
      whiteSpace: "pre-line",
      fontFamily: "Montserrat",
      fontWeight: 800,
      fontSize: 22,
      letterSpacing: 3,
      color: "rgba(255,255,255,0.7)",
      textShadow: "0 2px 6px rgba(0,0,0,0.9)",
    }}
  >
    {text ?? (align === "right" ? "IMÁGENES GENERADAS\nCON IA" : "IMÁGENES GENERADAS CON IA")}
  </div>
);

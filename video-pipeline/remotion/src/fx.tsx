/**
 * KIT DE EFECTOS «ESTILO V2» — el estilo aprobado con el vídeo de Monster Hunter Wilds (4 dic 2026):
 * «así están durísimos los vídeos, mantén esta forma de hacerlos».
 *
 * Piezas genéricas (sin marcas ni personajes) que toman por defecto el color de acento de la categoría
 * (C.nv / C.nvLight, definidos en theme.ts). Receta completa: sección «Estilo v2» de video-pipeline/README.md.
 * Ejemplo de uso de todo el kit: remotion/examples/mh-wilds-switch2-v2-scenes.tsx.
 * Desde el 5 dic los cortes y las marcas van TEMATIZADOS según la noticia (transitions.tsx); ejemplo sin garras:
 * remotion/examples/openai-ingresos-scenes.tsx.
 *
 *   Transición   makeEnter(tipo, ±1, color, light) de transitions.tsx (glitch, bars, pixel, scan, iris, warp) con TEAR
 *                → en SCENES: { Enter, overlap: TEAR, sfx: null } + Sfx TRANS_SFX[tipo] en sceneF(id) - 1.
 *                Las garras de este archivo (makeSlashEnter(±1), sonido "slash") SOLO en noticias de acción, monstruos,
 *                terror o peleas.
 *   Apertura     makeEnter(tipo, 1, color, light, -3) envolviendo el mundo del gancho;
 *                con garras: tearClip(frame, dir, start, dur) como clipPath + <SlashStrokes dir start />
 *   Texto        MetalText (degradado metálico + brillo + separación cromática) · Slam (cae con «fantasmas») · Letters
 *   Impacto      Shockwave · Sparks · Starburst · WhiteFlash · SpeedLines · SlashMark (3 cortes; solo acción/monstruos)
 *                + marcas por tema en transitions.tsx: ArrowMark · CircleMark · TargetMark · PixelBurst · Glitchy
 *   Ambiente     Embers (brasas / partículas; `palette` para otros colores) · ridge (siluetas para capas en parallax)
 *   Sonido       Sfx (un .wav de public/sfx en un fotograma) · sceneF(id) (primer fotograma de la escena del bloque id)
 */
import React, { useId } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, clamp, EASE_IN, EASE_MOVE, FONT_HEAD, msToF, seg } from "./lib";

export const GOLD = "#FFD27A";
export const AMBER = "#FFB547";
export const GREEN = "#3DFF9A";
export const EASE_BACK = Easing.bezier(0.34, 1.56, 0.64, 1);

/** Fotograma f: de a a b pasa de from a to (con clamp; por defecto easing de entrada). */
export const lerp = (f: number, a: number, b: number, from: number, to: number, easing = EASE_IN) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

/** id único por instancia para gradientes y filtros SVG (dos instancias con colores distintos no se pisan). */
const useSvgId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");

// =====================================================================
// CORTE / ZARPAZO: 3 franjas diagonales que rasgan la pantalla (solo noticias de acción o monstruos;
// para el resto, las transiciones tematizadas de transitions.tsx)
// =====================================================================
type V2 = [number, number];
const slashAxes = (dir: 1 | -1) => {
  const a = (28 * Math.PI) / 180;
  return { u: [-Math.sin(a) * dir, Math.cos(a)] as V2, n: [Math.cos(a), Math.sin(a) * dir] as V2 };
};
const OFFS = [-270, 0, 270];
const bandPath = (o: number, w: number, dir: 1 | -1, L = 1600) => {
  const { u, n } = slashAxes(dir);
  const x0 = 540 + n[0] * o;
  const y0 = 960 + n[1] * o;
  const p = (s: number, t: number) => `${(x0 + u[0] * s + n[0] * t).toFixed(1)} ${(y0 + u[1] * s + n[1] * t).toFixed(1)}`;
  return `M ${p(-L, -w)} L ${p(L, -w)} L ${p(L, w)} L ${p(-L, w)} Z`;
};

/** clip-path con las 3 franjas, que se ensanchan hasta cubrirlo todo; undefined = sin recorte. */
export const tearClip = (frame: number, dir: 1 | -1, start: number, dur: number): string | undefined => {
  if (frame >= start + dur) return undefined;
  const d = OFFS.map((o, k) => bandPath(o, lerp(frame, start + 1 + k * 1.5, start + dur, 0, 800, Easing.bezier(0.55, 0, 0.25, 1)), dir)).join(" ");
  return `path("${d}")`;
};

/** Los 3 trazos luminosos del corte (se dibujan y se desvanecen en ~20 fotogramas desde `start`). */
export const SlashStrokes: React.FC<{ dir: 1 | -1; start?: number; color?: string; light?: string }> = ({ dir, start = 0, color = C.nv, light = C.nvLight }) => {
  const frame = useCurrentFrame();
  const blurId = useSvgId("slashBlur");
  const t = frame - start;
  if (t < -4 || t > 22) return null;
  const { u, n } = slashAxes(dir);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <filter id={blurId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {OFFS.map((o, k) => {
        const cx = 540 + n[0] * o;
        const cy = 960 + n[1] * o;
        const L = 1300;
        const d = `M ${cx - u[0] * L} ${cy - u[1] * L} Q ${cx + n[0] * 40} ${cy + n[1] * 40} ${cx + u[0] * L} ${cy + u[1] * L}`;
        const s = k * 1.5;
        const draw = lerp(t, s - 3, s + 3, 0, 1);
        const fade = interpolate(t, [s + 5, s + 16], [1, 0], clamp);
        const len = 2700;
        const off = len * (1 - draw);
        return (
          <g key={k} opacity={fade}>
            <path d={d} stroke={color} strokeWidth={90} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} filter={`url(#${blurId})`} opacity={0.85} />
            <path d={d} stroke={light} strokeWidth={30} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} />
            <path d={d} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} />
          </g>
        );
      })}
    </svg>
  );
};

/** Duración del corte en fotogramas: úsala como `overlap` de la escena que entra. */
export const TEAR = 13;

/**
 * Envoltorio de entrada para SceneDef.Enter: la escena nueva rasga la anterior (que sigue debajo durante `overlap`),
 * con zoom 1.12→1 y temblor. Alterna dir 1 / -1 entre escenas.
 */
export const makeSlashEnter = (dir: 1 | -1, color?: string, light?: string): React.FC<{ children: React.ReactNode }> => {
  const Enter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const frame = useCurrentFrame();
    const s = lerp(frame, 0, TEAR + 8, 1.12, 1);
    const k = Math.max(0, 1 - frame / 10);
    const shx = (random(`sex${frame}`) - 0.5) * 22 * k;
    const shy = (random(`sey${frame}`) - 0.5) * 22 * k;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: tearClip(frame, dir, 0, TEAR), scale: String(s), translate: `${shx}px ${shy}px` }}>{children}</AbsoluteFill>
        <SlashStrokes dir={dir} color={color} light={light} />
      </AbsoluteFill>
    );
  };
  return Enter;
};

// =====================================================================
// AMBIENTE
// =====================================================================
/** Silueta irregular (montañas, rocas, edificios) para una capa de fondo: base = altura del suelo, amp = altura máx. */
export const ridge = (seedName: string, base: number, amp: number, step: number) => {
  let d = `M -300 1920 L -300 ${base}`;
  for (let x = -300; x <= 2200; x += step) d += ` L ${x} ${(base - amp * (0.2 + 0.8 * random(`${seedName}${x}`))).toFixed(0)}`;
  return `${d} L 2200 1920 Z`;
};

/** Brasas / partículas que suben con vaivén. palette = [centro, medio, borde]. */
export const Embers: React.FC<{ n?: number; seed?: string; size?: number; opacity?: number; speed?: number; palette?: [string, string, string] }> = ({
  n = 30,
  seed = "em",
  size = 1,
  opacity = 0.9,
  speed = 1,
  palette = ["#FFF4CC", "#FFB547", "#FF5A2E"],
}) => {
  const frame = useCurrentFrame();
  const gradId = useSvgId("ember");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <radialGradient id={gradId}>
          <stop offset="0" stopColor={palette[0]} />
          <stop offset="0.35" stopColor={palette[1]} stopOpacity="0.9" />
          <stop offset="1" stopColor={palette[2]} stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const r = (4 + random(`${seed}r${i}`) * 9) * size;
        const sp = (1.4 + random(`${seed}s${i}`) * 3) * speed;
        const y = 1980 - ((random(`${seed}y${i}`) * 2100 + frame * sp) % 2150);
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(frame / (16 + (i % 7)) + i) * 28;
        const tw = 0.55 + 0.45 * Math.sin(frame / 5 + i * 1.7);
        return <circle key={i} cx={x} cy={y} r={r} fill={`url(#${gradId})`} opacity={opacity * tw} />;
      })}
    </svg>
  );
};

/** Líneas de velocidad radiales (con hueco en el centro cx, cy). */
export const SpeedLines: React.FC<{ cx: number; cy: number; opacity?: number }> = ({ cx, cy, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const m = `radial-gradient(circle at ${cx}px ${cy}px, transparent 0px, transparent 250px, #000 560px)`;
  return (
    <AbsoluteFill
      style={{
        background: `repeating-conic-gradient(from ${(frame * 0.7).toFixed(2)}deg at ${cx}px ${cy}px, rgba(255,235,210,0.16) 0deg 1.3deg, rgba(255,235,210,0) 1.3deg 6deg)`,
        WebkitMaskImage: m,
        maskImage: m,
        opacity,
      }}
    />
  );
};

// =====================================================================
// TEXTO
// =====================================================================
/** Titular con degradado metálico (top→mid→bot), barrido de brillo en shineAt, separación cromática (split px) y halo. */
export const MetalText: React.FC<{ text: string; size: number; top: string; mid: string; bot: string; shineAt: number; split?: number; glow?: string }> = ({
  text,
  size,
  top,
  mid,
  bot,
  shineAt,
  split = 0,
  glow,
}) => {
  const frame = useCurrentFrame();
  const p = lerp(frame, shineAt, shineAt + 20, 0, 1, EASE_MOVE);
  const base: React.CSSProperties = { fontFamily: FONT_HEAD, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.005em", whiteSpace: "nowrap", textTransform: "uppercase" };
  return (
    <div style={{ position: "relative" }}>
      {split > 0.5 ? (
        <>
          <div style={{ ...base, position: "absolute", left: -split, top: 0, color: "#ff1f5a", opacity: 0.85, mixBlendMode: "screen" }}>{text}</div>
          <div style={{ ...base, position: "absolute", left: split, top: 0, color: "#22e4ff", opacity: 0.85, mixBlendMode: "screen" }}>{text}</div>
        </>
      ) : null}
      {/* da el tamaño; el texto pintado va encima con 0,22em más de alto: `background-clip: text` solo pinta dentro de la caja y cortaba las tildes (Í, É, Á) */}
      <div style={{ ...base, visibility: "hidden" }}>{text}</div>
      <div
        style={{
          ...base,
          position: "absolute",
          left: 0,
          right: 0,
          top: "-0.22em",
          paddingTop: "0.22em",
          color: "transparent",
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 60%), linear-gradient(180deg, ${top} 0%, ${top} 17.5%, ${mid} 62.9%, ${bot} 100%)`,
          backgroundSize: "300% 100%, 100% 100%",
          backgroundPosition: `${interpolate(p, [0, 1], [100, 0])}% 0, 0 0`,
          backgroundRepeat: "no-repeat",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          filter: `drop-shadow(0 7px 0 ${C.ink})${glow ? ` drop-shadow(0 0 26px ${glow})` : ""}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Golpe: entra grande (from×) y cae a su sitio en `dur` fotogramas dejando dos «fantasmas» (desenfoque de movimiento falso). */
export const Slam: React.FC<{ at: number; children: React.ReactNode; from?: number; dur?: number; style?: React.CSSProperties; rotate?: number }> = ({
  at,
  children,
  from = 2.4,
  dur = 6,
  style,
  rotate = 0,
}) => {
  const frame = useCurrentFrame();
  const p = lerp(frame, at, at + dur, 0, 1);
  const sc = interpolate(p, [0, 1], [from, 1]);
  const ghost = interpolate(frame, [at, at + dur + 4], [0.55, 0], clamp);
  return (
    <div style={{ position: "relative", opacity: frame >= at ? 1 : 0, rotate: `${rotate * (1 - p)}deg`, ...style }}>
      {ghost > 0.02
        ? [1.3, 1.65].map((g, i) => (
            <div key={i} style={{ position: "absolute", inset: 0, scale: String(1 + (sc - 1) * g + (1 - p) * 0.12 * (i + 1)), opacity: ghost * (0.55 - i * 0.22) }}>
              {children}
            </div>
          ))
        : null}
      <div style={{ scale: String(sc) }}>{children}</div>
    </div>
  );
};

/** Texto letra a letra: cada letra salta desde abajo girando (solo textos cortos). */
export const Letters: React.FC<{ text: string; at: number; size: number; color: string; stagger?: number; style?: React.CSSProperties }> = ({ text, at, size, color, stagger = 1.2, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", fontFamily: FONT_HEAD, fontSize: size, color, lineHeight: 1.05, whiteSpace: "pre", ...style }}>
      {text.split("").map((ch, i) => {
        const p = lerp(frame, at + i * stagger, at + i * stagger + 7, 0, 1, EASE_BACK);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: frame >= at + i * stagger ? 1 : 0,
              translate: `0 ${(1 - p) * 70}px`,
              scale: String(Math.max(0.01, 0.3 + 0.7 * p)),
              rotate: `${(1 - p) * (i % 2 ? 14 : -14)}deg`,
              textShadow: `0 7px 0 ${C.ink}`,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// =====================================================================
// IMPACTO
// =====================================================================
/** Dos anillos que se expanden desde (x, y) en el fotograma `at`. */
export const Shockwave: React.FC<{ at: number; x: number; y: number; color?: string; max?: number; width?: number }> = ({ at, x, y, color = C.nv, max = 950, width = 40 }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > at + 26) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {[0, 5].map((d, i) => {
        const p = lerp(frame, at + d, at + d + 18, 0, 1);
        if (p <= 0 || p >= 1) return null;
        return <circle key={i} cx={x} cy={y} r={30 + p * max} fill="none" stroke={i ? color : "#fff"} strokeWidth={width * (1 - p) + 2} opacity={(1 - p) * 0.85} />;
      })}
    </svg>
  );
};

/** Chispas que salen disparadas desde (x, y) con gravedad. `seed` distinto en cada uso. */
export const Sparks: React.FC<{ at: number; x: number; y: number; n?: number; seed: string; speed?: number; dur?: number; colors?: string[] }> = ({
  at,
  x,
  y,
  n = 34,
  seed,
  speed = 26,
  dur = 22,
  colors = [GOLD, C.nvLight, "#FFFFFF", AMBER],
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dur) return null;
  const k = 1 - Math.pow(1 - t / dur, 2.4);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = random(`${seed}a${i}`) * Math.PI * 2;
        const v = speed * (0.35 + 0.65 * random(`${seed}v${i}`));
        const dist = v * dur * 0.55 * k;
        const px = x + Math.cos(ang) * dist;
        const py = y + Math.sin(ang) * dist + 0.06 * t * t;
        const len = 8 + v * 1.1 * (1 - t / dur);
        return (
          <line
            key={i}
            x1={px - Math.cos(ang) * len}
            y1={py - Math.sin(ang) * len}
            x2={px}
            y2={py}
            stroke={colors[i % colors.length]}
            strokeWidth={2.5 + 3 * random(`${seed}w${i}`)}
            strokeLinecap="round"
            opacity={1 - t / dur}
          />
        );
      })}
    </svg>
  );
};

/** Estallido de rayos giratorio centrado en su contenedor (ponlo detrás de un titular). */
export const Starburst: React.FC<{ at: number; r: number; color: string; rays?: number }> = ({ at, r, color, rays = 18 }) => {
  const frame = useCurrentFrame();
  const gradId = useSvgId("burst");
  if (frame < at) return null;
  const p = lerp(frame, at, at + 8, 0, 1);
  return (
    <svg
      width={r * 2}
      height={r * 2}
      viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}
      style={{ position: "absolute", left: `calc(50% - ${r}px)`, top: `calc(50% - ${r}px)`, rotate: `${(frame - at) * 1.1}deg`, scale: String(p), opacity: 0.6 }}
    >
      <defs>
        <radialGradient id={gradId} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={r}>
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: rays }, (_, i) => {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + (Math.PI / rays) * 0.6;
        return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} L ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill={`url(#${gradId})`} />;
      })}
    </svg>
  );
};

/** Tres cortes luminosos que se dibujan (marca de la casa; detrás de titulares o en pantallas). rest = brillo final. */
export const SlashMark: React.FC<{ at: number; size: number; style?: React.CSSProperties; rest?: number; color?: string; light?: string }> = ({
  at,
  size,
  style,
  rest = 0.45,
  color = C.nv,
  light = C.nvLight,
}) => {
  const frame = useCurrentFrame();
  const glowId = useSvgId("slashGlow");
  return (
    <svg viewBox="0 0 300 300" width={size} height={size} style={{ position: "absolute", overflow: "visible", ...style }}>
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {[0, 1, 2].map((k) => {
        const p = lerp(frame, at + k * 1.5, at + k * 1.5 + 5, 0, 1);
        const d = `M ${250 - k * 72} ${12 + k * 8} Q ${200 - k * 72} 150 ${110 - k * 72} ${288 - k * 8}`;
        const glow = interpolate(frame, [at + 5, at + 22], [1, rest], clamp);
        return (
          <g key={k}>
            <path d={d} stroke={color} strokeWidth={30} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} filter={`url(#${glowId})`} opacity={glow} />
            <path d={d} stroke={k === 1 ? "#fff" : light} strokeWidth={11} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          </g>
        );
      })}
    </svg>
  );
};

/** Destello blanco de pantalla completa (pico en at+1, se apaga en `dur` fotogramas). */
export const WhiteFlash: React.FC<{ at: number; peak?: number; dur?: number }> = ({ at, peak = 0.4, dur = 7 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + dur], [0, peak, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} /> : null;
};

// =====================================================================
// SONIDO (para SfxCues)
// =====================================================================
/** Un efecto de public/sfx/<src>.wav (generados por tts/audio_fx.py) en el fotograma `at` del vídeo. */
export const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);

/** Primer fotograma de la escena cuyo bloque es `id` (igual que Video.tsx). El corte suena en sceneF(id) - 1. */
export const sceneF = (id: string) => msToF(seg(id).startMs - 160);

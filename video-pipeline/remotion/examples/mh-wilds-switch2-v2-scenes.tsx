/**
 * HISTORIA: «Monster Hunter Wilds sale hoy en Nintendo Switch 2, con juego cruzado y juego local» (Videojuegos · 4 dic 2026).
 * Nota oficial de Capcom a inversores (10 sept. 2026): sale el 4 dic 2026 en Switch 2, con juego cruzado y juego local;
 * parte de su estrategia multiplataforma, que también lleva 3 remakes de Resident Evil a Switch 2.
 * Fuentes: Capcom (IR), Nintendo Life, VGC.
 * Sin logos de Capcom ni de Nintendo (no están en simple-icons; PlayStation sí) ni arte oficial (hosts de Capcom no permitidos):
 * todo el arte es dibujo propio, sin monstruos ni personajes del juego.
 *
 * Versión 2 («que deje boquiabierto»): zarpazos que rasgan la pantalla como transición entre escenas, mundo con
 * parallax y brasas, rugido con onda expansiva, consola que se enciende e instala el juego, sala de caza con
 * 4 cazadores, radar de juego local, cartas que se voltean, y dos efectos gta-fx traducidos (misión «JUEGO CRUZADO»
 * y sello «CONFIRMADO · Fuente: Capcom»).
 */
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CommentBubble } from "./art";
import { MaskLine, punch, useShake } from "./components";
import { C, clamp, EASE_IN, EASE_MOVE, FONT_BODY, FONT_HEAD, msToF, popSpring, seg, wordF } from "./lib";
import { BrandLogo, GtaFx, HookBadge, NewsBar, SceneDef, SceneProps } from "./news";

const DATE = "4 DIC";
const Bar: React.FC<{ active: number }> = ({ active }) => <NewsBar active={active} total={4} label="VIDEOJUEGOS" date={DATE} />;
const PINK = C.nv;
const PINK_L = C.nvLight;
const AMBER = "#FFB547";
const GOLD = "#FFD27A";
const GREEN = "#3DFF9A";
const EASE_BACK = Easing.bezier(0.34, 1.56, 0.64, 1);

const lerp = (f: number, a: number, b: number, from: number, to: number, easing = EASE_IN) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing });

// =====================================================================
// ZARPAZO: 3 franjas diagonales que rasgan la pantalla (transición y apertura)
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
/** clip-path con las 3 franjas, que se ensanchan hasta cubrirlo todo; undefined = sin recorte */
const tearClip = (frame: number, dir: 1 | -1, start: number, dur: number): string | undefined => {
  if (frame >= start + dur) return undefined;
  const d = OFFS.map((o, k) => bandPath(o, lerp(frame, start + 1 + k * 1.5, start + dur, 0, 800, Easing.bezier(0.55, 0, 0.25, 1)), dir)).join(" ");
  return `path("${d}")`;
};

const ClawStrokes: React.FC<{ dir: 1 | -1; start?: number; color?: string }> = ({ dir, start = 0, color = PINK }) => {
  const frame = useCurrentFrame();
  const t = frame - start;
  if (t < -4 || t > 22) return null;
  const { u, n } = slashAxes(dir);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <filter id="clawBlur" x="-50%" y="-50%" width="200%" height="200%">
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
            <path d={d} stroke={color} strokeWidth={90} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} filter="url(#clawBlur)" opacity={0.85} />
            <path d={d} stroke={PINK_L} strokeWidth={30} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} />
            <path d={d} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={off} />
          </g>
        );
      })}
    </svg>
  );
};

const TEAR = 13;
const makeSlashEnter = (dir: 1 | -1): React.FC<{ children: React.ReactNode }> => {
  const Enter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const frame = useCurrentFrame();
    const s = lerp(frame, 0, TEAR + 8, 1.12, 1);
    const k = Math.max(0, 1 - frame / 10);
    const shx = (random(`sex${frame}`) - 0.5) * 22 * k;
    const shy = (random(`sey${frame}`) - 0.5) * 22 * k;
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ clipPath: tearClip(frame, dir, 0, TEAR), scale: String(s), translate: `${shx}px ${shy}px` }}>{children}</AbsoluteFill>
        <ClawStrokes dir={dir} />
      </AbsoluteFill>
    );
  };
  return Enter;
};
const enterA = makeSlashEnter(1);
const enterB = makeSlashEnter(-1);

// =====================================================================
// MUNDO: atardecer salvaje con parallax, sol, rayos, aves, viento y brasas (dibujo propio)
// =====================================================================
const ridge = (seedName: string, base: number, amp: number, step: number) => {
  let d = `M -300 1920 L -300 ${base}`;
  for (let x = -300; x <= 2200; x += step) d += ` L ${x} ${(base - amp * (0.2 + 0.8 * random(`${seedName}${x}`))).toFixed(0)}`;
  return `${d} L 2200 1920 Z`;
};
const FAR = ridge("far", 1150, 150, 70);
const MESAS =
  "M -300 1920 L -300 1190 L -140 1188 L -110 1100 L 120 1088 L 150 1186 L 470 1192 L 500 1118 L 560 1046 L 700 1040 L 730 1112 L 760 1194 L 1080 1190 L 1110 1076 L 1360 1066 L 1390 1186 L 1640 1190 L 1680 1104 L 1880 1098 L 1910 1192 L 2200 1192 L 2200 1920 Z";
const ARCH = "M 150 1200 C 140 990 470 960 480 1200 L 428 1200 C 422 1040 205 1048 205 1200 Z";
const DUNES = "M -300 1920 L -300 1290 Q 0 1215 300 1275 T 900 1262 T 1500 1282 T 2100 1262 L 2200 1270 L 2200 1920 Z";
const GROUND = "M -300 1920 L -300 1395 Q 200 1345 600 1392 T 1400 1384 T 2200 1392 L 2200 1920 Z";
const SUN = { x: 850, y: 1065 };

const Embers: React.FC<{ n?: number; seed?: string; size?: number; opacity?: number; speed?: number }> = ({ n = 30, seed = "em", size = 1, opacity = 0.9, speed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <defs>
        <radialGradient id="emberGrad">
          <stop offset="0" stopColor="#FFF4CC" />
          <stop offset="0.35" stopColor="#FFB547" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FF5A2E" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const r = (4 + random(`${seed}r${i}`) * 9) * size;
        const sp = (1.4 + random(`${seed}s${i}`) * 3) * speed;
        const y = 1980 - ((random(`${seed}y${i}`) * 2100 + frame * sp) % 2150);
        const x = random(`${seed}x${i}`) * 1080 + Math.sin(frame / (16 + (i % 7)) + i) * 28;
        const tw = 0.55 + 0.45 * Math.sin(frame / 5 + i * 1.7);
        return <circle key={i} cx={x} cy={y} r={r} fill="url(#emberGrad)" opacity={opacity * tw} />;
      })}
    </svg>
  );
};

const Birds: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const row = Math.abs(i - 3);
        const x = 1160 - frame * 4.2 + row * 48;
        const y = 600 + (i < 3 ? -1 : 1) * row * 24 + Math.sin(frame / 9 + i) * 4;
        const fl = Math.sin(frame / 2.6 + i * 0.9);
        const s = 1 - row * 0.08;
        return (
          <path
            key={i}
            d={`M ${x - 17 * s} ${y} Q ${x - 8 * s} ${y - 11 * fl * s} ${x} ${y} Q ${x + 8 * s} ${y - 11 * fl * s} ${x + 17 * s} ${y}`}
            stroke="#2a0f18"
            strokeWidth={3.5}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

const Wilds: React.FC<{ dark?: number; pan?: number; rays?: number; birds?: boolean }> = ({ dark = 0.3, pan = 1, rays = 1, birds = false }) => {
  const frame = useCurrentFrame();
  const px = (k: number) => `translate(${(-frame * pan * k).toFixed(1)} 0)`;
  const rayMask = `radial-gradient(circle at ${SUN.x}px ${SUN.y}px, #000 0%, rgba(0,0,0,0.65) 30%, transparent 68%)`;
  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: "linear-gradient(180deg, #12071c 0%, #2c0f2c 16%, #5e1c33 32%, #a63c30 45%, #e07d38 53%, #ffbf66 59%, #ffd98f 62%, #7a3418 72%, #2a110c 86%, #120708 100%)",
      }}
    >
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 60 }, (_, i) => (
          <circle
            key={i}
            cx={random(`stx${i}`) * 1080}
            cy={random(`sty${i}`) * 640}
            r={1 + random(`str${i}`) * 1.8}
            fill="#FFE9D6"
            opacity={(0.25 + 0.5 * random(`sto${i}`)) * (0.6 + 0.4 * Math.sin(frame / 6 + i))}
          />
        ))}
      </svg>
      {rays > 0 ? (
        <AbsoluteFill
          style={{
            background: `repeating-conic-gradient(from ${(frame * 0.25).toFixed(2)}deg at ${SUN.x}px ${SUN.y}px, rgba(255,220,150,0.17) 0deg 2.5deg, rgba(255,220,150,0) 2.5deg 9deg)`,
            opacity: rays,
            WebkitMaskImage: rayMask,
            maskImage: rayMask,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${SUN.x}px ${SUN.y}px, rgba(255,246,206,1) 0px, rgba(255,224,146,0.98) 118px, rgba(255,190,100,0.55) 172px, rgba(255,140,70,0.2) 330px, rgba(255,120,60,0) 640px)`,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={px(0.08)}>
          <path d={FAR} fill="#7d2d3b" opacity={0.86} />
        </g>
        <g transform={px(0.2)}>
          <path d={MESAS} fill="#401723" />
          <path d={ARCH} fill="#401723" />
        </g>
        {birds ? <Birds /> : null}
        <g transform={px(0.45)}>
          <path d={DUNES} fill="#230d15" />
        </g>
        <g transform={px(0.9)}>
          <path d={GROUND} fill="#110609" />
          {Array.from({ length: 46 }, (_, i) => {
            const x = -300 + i * 55 + random(`gx${i}`) * 30;
            const h = 34 + random(`gh${i}`) * 60;
            const sw = Math.sin(frame / 11 + i) * 9;
            return <path key={i} d={`M ${x} 1408 Q ${x + sw} ${1408 - h / 2} ${x + sw * 1.7} ${1408 - h}`} stroke="#140709" strokeWidth={5} fill="none" strokeLinecap="round" />;
          })}
        </g>
        {Array.from({ length: 9 }, (_, i) => {
          const x = ((i * 420 + frame * (12 + (i % 3) * 4)) % 1700) - 300;
          const y = 520 + i * 95 + random(`wy${i}`) * 40;
          return <line key={i} x1={x} y1={y} x2={x + 150 + (i % 3) * 60} y2={y - 6} stroke="#FFE6C2" strokeOpacity={0.12} strokeWidth={2} strokeLinecap="round" />;
        })}
      </svg>
      <Embers n={28} seed="bg" size={0.8} opacity={0.7} />
      <AbsoluteFill style={{ background: `rgba(10,4,8,${dark})` }} />
    </AbsoluteFill>
  );
};

// =====================================================================
// PIEZAS DE IMPACTO
// =====================================================================
const MetalText: React.FC<{ text: string; size: number; top: string; mid: string; bot: string; shineAt: number; split?: number; glow?: string }> = ({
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
      <div
        style={{
          ...base,
          position: "relative",
          color: "transparent",
          backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.95) 50%, rgba(255,255,255,0) 60%), linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${bot} 100%)`,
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

/** Golpe: entra grande y cae a su sitio dejando dos «fantasmas» (desenfoque de movimiento falso). */
const Slam: React.FC<{ at: number; children: React.ReactNode; from?: number; dur?: number; style?: React.CSSProperties; rotate?: number }> = ({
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

const Shockwave: React.FC<{ at: number; x: number; y: number; color?: string; max?: number; width?: number }> = ({ at, x, y, color = PINK, max = 950, width = 40 }) => {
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

const Sparks: React.FC<{ at: number; x: number; y: number; n?: number; seed: string; speed?: number; dur?: number; colors?: string[] }> = ({
  at,
  x,
  y,
  n = 34,
  seed,
  speed = 26,
  dur = 22,
  colors = [GOLD, PINK_L, "#FFFFFF", AMBER],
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

const Starburst: React.FC<{ at: number; r: number; color: string; rays?: number }> = ({ at, r, color, rays = 18 }) => {
  const frame = useCurrentFrame();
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
        <radialGradient id="burstGrad" gradientUnits="userSpaceOnUse" cx="0" cy="0" r={r}>
          <stop offset="0" stopColor={color} stopOpacity="0.95" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: rays }, (_, i) => {
        const a0 = (i / rays) * Math.PI * 2;
        const a1 = a0 + (Math.PI / rays) * 0.6;
        return <path key={i} d={`M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} L ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`} fill="url(#burstGrad)" />;
      })}
    </svg>
  );
};

/** Marcas de garra que se dibujan (decoración) */
const ClawMark: React.FC<{ at: number; size: number; style?: React.CSSProperties; rest?: number }> = ({ at, size, style, rest = 0.45 }) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 300 300" width={size} height={size} style={{ position: "absolute", overflow: "visible", ...style }}>
      <defs>
        <filter id="clawMarkGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      {[0, 1, 2].map((k) => {
        const p = lerp(frame, at + k * 1.5, at + k * 1.5 + 5, 0, 1);
        const d = `M ${250 - k * 72} ${12 + k * 8} Q ${200 - k * 72} 150 ${110 - k * 72} ${288 - k * 8}`;
        const glow = interpolate(frame, [at + 5, at + 22], [1, rest], clamp);
        return (
          <g key={k}>
            <path d={d} stroke={PINK} strokeWidth={30} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} filter="url(#clawMarkGlow)" opacity={glow} />
            <path d={d} stroke={k === 1 ? "#fff" : PINK_L} strokeWidth={11} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
          </g>
        );
      })}
    </svg>
  );
};

const Letters: React.FC<{ text: string; at: number; size: number; color: string; stagger?: number; style?: React.CSSProperties }> = ({ text, at, size, color, stagger = 1.2, style }) => {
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

const SpeedLines: React.FC<{ cx: number; cy: number; opacity?: number }> = ({ cx, cy, opacity = 1 }) => {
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

const WhiteFlash: React.FC<{ at: number; peak?: number; dur?: number }> = ({ at, peak = 0.4, dur = 7 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + dur], [0, peak, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: o, pointerEvents: "none" }} /> : null;
};

// =====================================================================
// CONSOLA PORTÁTIL GENÉRICA (dibujo propio, sin marca)
// =====================================================================
const Handheld: React.FC<{ w: number; screen?: React.ReactNode; glow?: number }> = ({ w, screen, glow = 0 }) => {
  const h = w * 0.45;
  return (
    <div style={{ position: "relative", width: w, height: h, filter: glow > 0.01 ? `drop-shadow(0 0 ${(34 * glow).toFixed(1)}px ${PINK})` : undefined }}>
      <svg viewBox="0 0 400 180" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="hhBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b3b46" />
            <stop offset="1" stopColor="#1b1b21" />
          </linearGradient>
        </defs>
        <ellipse cx="200" cy="200" rx="185" ry="9" fill="#000" opacity="0.45" />
        <rect x="0" y="0" width="76" height="180" rx="36" fill="url(#hhBody)" />
        <rect x="324" y="0" width="76" height="180" rx="36" fill="url(#hhBody)" />
        <rect x="68" y="3" width="5" height="174" rx="2" fill={PINK} opacity="0.9" />
        <rect x="327" y="3" width="5" height="174" rx="2" fill={PINK} opacity="0.9" />
        <rect x="71" y="0" width="258" height="180" rx="10" fill="#141419" />
        <rect x="80" y="12" width="240" height="156" rx="6" fill="#06060a" />
        <circle cx="36" cy="56" r="18" fill="#0d0d11" />
        <circle cx="36" cy="56" r="12" fill="#4b4b57" />
        {[0, 1, 2, 3].map((k) => (
          <circle key={`l${k}`} cx={36 + [0, 13, 0, -13][k]} cy={112 + [-13, 0, 13, 0][k]} r="6" fill="#5e5e6c" />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <circle key={`r${k}`} cx={364 + [0, 13, 0, -13][k]} cy={52 + [-13, 0, 13, 0][k]} r="6" fill="#77778a" />
        ))}
        <circle cx="364" cy="118" r="18" fill="#0d0d11" />
        <circle cx="364" cy="118" r="12" fill="#4b4b57" />
      </svg>
      <div style={{ position: "absolute", left: w * 0.2, top: h * 0.0667, width: w * 0.6, height: h * 0.8667, overflow: "hidden", borderRadius: 4 }}>
        {screen}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 38%, rgba(255,255,255,0) 60%)" }} />
      </div>
    </div>
  );
};

const ScreenClaw: React.FC<{ at: number; size: number }> = ({ at, size }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #4a1426 0%, #12070d 75%)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "relative", width: size, height: size }}>
      <ClawMark at={at} size={size} rest={0.7} />
    </div>
  </AbsoluteFill>
);

// =====================================================================
// 1. GANCHO — la pantalla se rasga, ruge el título y la consola instala el juego
// =====================================================================
const HookScreen: React.FC<{ fOn: number; fDone: number }> = ({ fOn, fDone }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < fOn) return <AbsoluteFill style={{ background: "#040406" }} />;
  const on = interpolate(frame, [fOn, fOn + 6], [0, 1], clamp);
  const pct = Math.round(lerp(frame, fOn + 3, fDone, 0, 100, Easing.bezier(0.25, 0, 0.25, 1)));
  const done = frame >= fDone;
  const flash = interpolate(frame, [fDone, fDone + 7], [1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at 50% 60%, #4a1426 0%, #160a12 72%)",
        alignItems: "center",
        justifyContent: "center",
        scale: `1 ${interpolate(on, [0, 0.4, 1], [0.02, 0.05, 1]).toFixed(3)}`,
        opacity: Math.min(1, on * 3),
      }}
    >
      {!done ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "82%" }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 28, color: AMBER, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>MONSTER HUNTER WILDS</div>
          <div style={{ width: "100%", height: 18, borderRadius: 9, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 9, background: `linear-gradient(90deg, ${PINK}, ${AMBER})`, boxShadow: `0 0 18px ${PINK}` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 20, color: "#fff" }}>
            <span style={{ opacity: 0.75 }}>INSTALANDO…</span>
            <span>{pct}%</span>
          </div>
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 230, height: 230, marginLeft: -115, marginTop: -115 }}>
            <ClawMark at={fDone + 1} size={230} rest={0.55} />
          </div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 76, color: "#fff", textShadow: `0 0 26px ${PINK}, 0 5px 0 ${C.ink}`, scale: String(popSpring(frame, fps, fDone)) }}>¡A CAZAR!</div>
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: done ? flash : 0 }} />
    </AbsoluteFill>
  );
};

const Hook: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("hook", q, startMs);
  const fWilds = w("wilds") - 1;
  const fSw = w("switch");
  const fHoy = w("hoy");
  const fUp = fSw - 13;
  const fDone = fHoy - 6;
  const shA = useShake(fWilds, 12, 24);
  const shB = useShake(fHoy - 2, 10, 18);
  const z = interpolate(frame, [0, dur], [1, 1.035]) * punch(frame, fps, fWilds, 0.05) * punch(frame, fps, fHoy - 2, 0.06);
  const up = spring({ frame: frame - fUp, fps, config: { damping: 13, stiffness: 120, mass: 0.9 } });
  const split = frame >= fWilds ? interpolate(frame, [fWilds, fWilds + 9], [16, 0], clamp) : 0;
  const glow = frame >= fSw ? 0.6 + 0.4 * Math.sin(frame / 4) : 0;
  return (
    <AbsoluteFill style={{ background: "#0a0406" }}>
      <AbsoluteFill style={{ scale: String(z), translate: `${shA.x + shB.x}px ${shA.y + shB.y}px` }}>
        <AbsoluteFill style={{ clipPath: tearClip(frame, 1, -3, 17) }}>
          <Wilds dark={0.2} birds />
        </AbsoluteFill>
        <ClawStrokes dir={1} start={-3} />
        <Shockwave at={fWilds} x={540} y={520} color={PINK} />
        <Shockwave at={fHoy - 2} x={540} y={1160} color={GOLD} max={700} />

        {/* título: MONSTER HUNTER (visible desde el 1er fotograma) + WILDS con rugido */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 226, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Slam at={-5} from={1.7} dur={8}>
            <MetalText text="MONSTER HUNTER" size={134} top="#FFEBB0" mid={AMBER} bot="#FF7A2E" shineAt={30} split={split * 0.6} />
          </Slam>
          <div style={{ position: "relative", marginTop: -4 }}>
            <ClawMark at={fWilds - 2} size={420} style={{ left: "50%", top: "50%", marginLeft: -210, marginTop: -215 }} />
            <Slam at={fWilds} from={2.9} dur={6}>
              <MetalText text="WILDS" size={238} top="#FFFFFF" mid="#FFF0F6" bot="#FFB3D1" shineAt={fWilds + 16} split={split} glow={PINK} />
            </Slam>
          </div>
        </div>

        {/* la consola sube girando, se enciende e instala el juego */}
        <div style={{ position: "absolute", left: 540 - 310, top: 694, width: 620, perspective: "1400px", opacity: frame >= fUp ? 1 : 0 }}>
          <div
            style={{
              transform: `translateY(${interpolate(up, [0, 1], [720, 0])}px) rotateX(${interpolate(up, [0, 1], [72, 0])}deg) rotateZ(${interpolate(up, [0, 1], [-9, 0])}deg)`,
              transformOrigin: "50% 100%",
            }}
          >
            <Handheld w={620} glow={glow} screen={<HookScreen fOn={fSw} fDone={fDone} />} />
          </div>
        </div>
        <Letters text="EN SWITCH 2" at={fSw} size={92} color="#FFFFFF" style={{ position: "absolute", left: 0, right: 0, top: 985 }} />

        {/* ¡SALE HOY! */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1112, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative" }}>
            <Starburst at={fHoy - 2} r={340} color={GOLD} />
            <Slam at={fHoy - 2} from={3.2} dur={5} rotate={-14}>
              <div
                style={{
                  fontFamily: FONT_HEAD,
                  fontSize: 104,
                  lineHeight: 1.1,
                  color: C.ink,
                  background: C.yellow,
                  padding: "0 46px 4px",
                  borderRadius: 18,
                  rotate: "-4deg",
                  boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.65)`,
                }}
              >
                ¡SALE HOY!
              </div>
            </Slam>
          </div>
        </div>
        <Sparks at={fWilds} x={540} y={520} n={44} seed="hw" speed={34} />
        <Sparks at={fHoy - 2} x={540} y={1160} n={36} seed="hh" speed={30} />
      </AbsoluteFill>
      <Embers n={12} seed="hf" size={1.9} opacity={0.85} speed={1.5} />
      <div style={{ position: "absolute", inset: 0, translate: `${lerp(frame, -2, 6, -60, 0)}px 0` }}>
        <HookBadge label="ÚLTIMA HORA" date="4 DIC 2026" />
      </div>
      <WhiteFlash at={fWilds} peak={0.45} />
      <WhiteFlash at={fHoy - 2} peak={0.3} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 2. LEMA — «Te lo cuento en menos de un minuto»
// =====================================================================
const LemaWild: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fMenos = wordF("lema", "menos", startMs);
  const sh = useShake(fMenos - 2, 9, 16);
  const sweep = lerp(frame, 0, dur, 0, 1, EASE_MOVE);
  const ang = lerp(frame, 0, dur, 0, 560, Easing.bezier(0.2, 0.75, 0.3, 1));
  const R = 230;
  const L = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px`, scale: String(punch(frame, fps, fMenos - 2, 0.05)) }}>
      <Wilds dark={0.62} rays={0.5} />
      <SpeedLines cx={540} cy={600} />
      <div style={{ position: "absolute", left: 540 - 280, top: 300, width: 560, height: 600, scale: String(popSpring(frame, fps, 0)) }}>
        <svg width={560} height={600} viewBox="0 -40 560 600" style={{ overflow: "visible" }}>
          <defs>
            <filter id="lemaGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <rect x="250" y="-38" width="60" height="40" rx="8" fill="#fff" />
          <circle cx="280" cy="280" r={R + 24} fill="#0d0609" stroke="#fff" strokeWidth="10" />
          <circle cx="280" cy="280" r={R} fill="none" stroke="#2a1820" strokeWidth="34" />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="44" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" filter="url(#lemaGlow)" opacity={0.7} />
          <circle cx="280" cy="280" r={R} fill="none" stroke={PINK} strokeWidth="34" strokeDasharray={L} strokeDashoffset={L * (1 - sweep * 0.92)} transform="rotate(-90 280 280)" strokeLinecap="round" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="280" y1="70" x2="280" y2="95" stroke="#fff" strokeWidth="6" transform={`rotate(${i * 30} 280 280)`} />
          ))}
          {[5, 4, 3, 2, 1].map((k) => (
            <line key={k} x1="280" y1="280" x2="280" y2="112" stroke={PINK_L} strokeWidth="10" strokeLinecap="round" opacity={0.1 * (6 - k)} transform={`rotate(${ang - k * 7} 280 280)`} />
          ))}
          <line x1="280" y1="280" x2="280" y2="110" stroke={C.red} strokeWidth="10" strokeLinecap="round" transform={`rotate(${ang} 280 280)`} />
          <circle cx="280" cy="280" r="18" fill={C.red} />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <MaskLine delay={0} size={104} shadow={C.ink}>
          Te lo cuento en
        </MaskLine>
        <Slam at={fMenos - 2} from={2.3} dur={5} rotate={6}>
          <div style={{ marginTop: 12, fontFamily: FONT_HEAD, fontSize: 118, color: C.ink, background: PINK, padding: "0 30px 10px", rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 60px ${PINK}` }}>
            MENOS DE 1 MINUTO
          </div>
        </Slam>
      </div>
      <Sparks at={fMenos - 2} x={540} y={1130} n={30} seed="lm" />
      <Embers n={10} seed="lf" size={1.7} opacity={0.7} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 3. JUEGO CRUZADO — misión (gta-fx) + sala de caza con 4 cazadores
// =====================================================================
const PcIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <rect x="8" y="14" width="84" height="56" rx="7" fill="none" stroke="#fff" strokeWidth="7" />
    <rect x="17" y="23" width="66" height="38" rx="2" fill={PINK} opacity="0.6" />
    <path d="M 41 72 L 37 85 L 63 85 L 59 72 Z" fill="#fff" />
    <rect x="28" y="85" width="44" height="7" rx="3.5" fill="#fff" />
  </svg>
);

const SyncIcon: React.FC<{ s: number; spin: number }> = ({ s, spin }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ rotate: `${spin}deg` }}>
    <path d="M -31 -6 A 32 32 0 0 1 22 -23" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
    <path d="M 10 -33 L 25 -21 L 10 -9" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 31 6 A 32 32 0 0 1 -22 23" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
    <path d="M -10 33 L -25 21 L -10 9" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

type Player = { n: number; name: string; sub: string; at: number; emblem: React.ReactNode; me?: boolean };
const CARD_W = 400;
const CARD_H = 228;
const GRID_TOP = 590;
const GAP = 28;
const cardPos = (i: number) => ({ x: i % 2 ? 540 + GAP / 2 : 540 - GAP / 2 - CARD_W, y: GRID_TOP + Math.floor(i / 2) * (CARD_H + GAP) });

const LobbyCard: React.FC<{ p: Player; i: number; fFull: number }> = ({ p, i, fFull }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pos = cardPos(i);
  const j = p.at;
  const joined = p.me || frame >= j - 1;
  const flip = p.me ? 0 : frame < j - 1 ? lerp(frame, j - 5, j - 1, 0, 90) : lerp(frame, j - 1, j + 7, -90, 0, EASE_BACK);
  const enter = popSpring(frame, fps, 1 + i * 3);
  const pulse = (joined ? interpolate(frame, [j, j + 14], [1, 0], clamp) : 0) + interpolate(frame, [fFull, fFull + 16], [1, 0], clamp);
  const dots = ".".repeat(1 + (Math.floor(frame / 6) % 3));
  const scanY = ((frame * 9 + i * 60) % (CARD_H + 120)) - 60;
  return (
    <div style={{ position: "absolute", left: pos.x, top: pos.y, width: CARD_W, height: CARD_H, perspective: "1100px", scale: String(enter * (1 + 0.05 * pulse)) }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${flip}deg)`,
          borderRadius: 26,
          overflow: "hidden",
          background: joined ? "linear-gradient(135deg, rgba(255,46,136,0.34) 0%, rgba(24,10,18,0.92) 62%)" : "rgba(18,9,14,0.78)",
          border: `4px solid ${joined ? PINK : "rgba(255,255,255,0.18)"}`,
          boxShadow: joined ? `0 0 ${(20 + 40 * pulse).toFixed(0)}px ${PINK}, 0 18px 40px rgba(0,0,0,0.5)` : "0 18px 40px rgba(0,0,0,0.5)",
        }}
      >
        {!joined ? <div style={{ position: "absolute", left: 0, right: 0, top: scanY, height: 60, background: "linear-gradient(180deg, rgba(255,143,194,0) 0%, rgba(255,143,194,0.16) 50%, rgba(255,143,194,0) 100%)" }} /> : null}
        <div style={{ position: "absolute", left: 22, top: 50, width: 124, height: 124, borderRadius: 22, background: "rgba(255,255,255,0.06)", border: "2px solid rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {joined ? (
            p.emblem
          ) : (
            <svg width={70} height={70} viewBox="-35 -35 70 70" style={{ rotate: `${frame * 9}deg` }}>
              <circle r="26" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="7" />
              <path d="M 0 -26 A 26 26 0 0 1 26 0" fill="none" stroke={PINK_L} strokeWidth="7" strokeLinecap="round" />
            </svg>
          )}
        </div>
        <div style={{ position: "absolute", left: 166, right: 14, top: 26, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 22, letterSpacing: "0.12em", color: AMBER }}>CAZADOR {p.n}</div>
          {joined ? (
            <>
              <div style={{ fontFamily: FONT_HEAD, fontSize: p.name.length > 5 ? 50 : 64, lineHeight: 1.05, color: "#fff", whiteSpace: "nowrap" }}>{p.name}</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 800, fontSize: 19, color: "rgba(255,255,255,0.75)", letterSpacing: "0.06em" }}>{p.sub}</div>
            </>
          ) : (
            <div style={{ fontFamily: FONT_HEAD, fontSize: 44, lineHeight: 1.3, color: "rgba(255,255,255,0.55)" }}>BUSCANDO{dots}</div>
          )}
        </div>
        {joined ? (
          <div
            style={{
              position: "absolute",
              left: 166,
              bottom: 20,
              fontFamily: FONT_BODY,
              fontWeight: 900,
              fontSize: 22,
              color: p.me ? C.ink : "#fff",
              background: p.me ? GREEN : PINK,
              padding: "6px 16px",
              borderRadius: 999,
              letterSpacing: "0.06em",
              scale: String(p.me ? 1 : popSpring(frame, fps, j + 2)),
            }}
          >
            {p.me ? "TÚ" : "¡SE UNE!"}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const Cross: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cross", q, startMs);
  const joins = [w("playstation"), w("xbox"), w("pc")];
  const fFull = joins[2] + 9;
  const z = interpolate(frame, [0, dur], [1, 1.04]) * joins.reduce((acc, j) => acc * punch(frame, fps, j - 1, 0.022), 1);
  const players: Player[] = [
    { n: 1, name: "SWITCH 2", sub: "NINTENDO", at: -100, me: true, emblem: <Handheld w={112} screen={<ScreenClaw at={-20} size={50} />} /> },
    { n: 2, name: "PS5", sub: "PLAYSTATION", at: joins[0], emblem: <BrandLogo slug="playstation" size={80} color="#FFFFFF" /> },
    { n: 3, name: "XBOX", sub: "SERIES X|S", at: joins[1], emblem: <div style={{ fontFamily: FONT_HEAD, fontSize: 44, color: "#fff" }}>XBOX</div> },
    { n: 4, name: "PC", sub: "ORDENADOR", at: joins[2], emblem: <PcIcon s={86} /> },
  ];
  const count = 1 + joins.filter((j) => frame >= j - 1).length;
  const full = frame >= fFull;
  const hub = { x: 540, y: GRID_TOP + CARD_H + GAP / 2 };
  return (
    <AbsoluteFill>
      <Wilds dark={0.55} rays={0.7} />
      <AbsoluteFill style={{ scale: String(z) }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {players.slice(1).map((p, i) => {
            const c = cardPos(i + 1);
            const tx = c.x + CARD_W / 2;
            const ty = c.y + CARD_H / 2;
            const t = lerp(frame, p.at - 6, p.at - 1, 0, 1);
            const hot = interpolate(frame, [p.at - 1, p.at + 14], [1, 0.35], clamp);
            return t > 0 ? (
              <g key={i}>
                <line x1={hub.x} y1={hub.y} x2={hub.x + (tx - hub.x) * t} y2={hub.y + (ty - hub.y) * t} stroke={PINK} strokeWidth={22} opacity={0.35 * hot} strokeLinecap="round" />
                <line x1={hub.x} y1={hub.y} x2={hub.x + (tx - hub.x) * t} y2={hub.y + (ty - hub.y) * t} stroke="#fff" strokeWidth={5} opacity={hot} strokeLinecap="round" />
              </g>
            ) : null;
          })}
        </svg>
        {players.map((p, i) => (
          <LobbyCard key={p.n} p={p} i={i} fFull={fFull} />
        ))}
        <div
          style={{
            position: "absolute",
            left: hub.x - 56,
            top: hub.y - 56,
            width: 112,
            height: 112,
            borderRadius: 56,
            background: full ? GREEN : PINK,
            boxShadow: `0 0 ${full ? 50 : 30}px ${full ? GREEN : PINK}, 0 0 0 8px rgba(10,4,8,0.85)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            scale: String(popSpring(frame, fps, 6)),
          }}
        >
          <SyncIcon s={70} spin={frame * (full ? 9 : 4)} />
        </div>
        {joins.map((j, i) => {
          const c = cardPos(i + 1);
          return <Sparks key={i} at={j - 1} x={c.x + CARD_W / 2} y={c.y + CARD_H / 2} n={26} seed={`cj${i}`} speed={24} dur={18} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: GRID_TOP + 2 * CARD_H + GAP + 34, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontWeight: 900,
              fontSize: 40,
              color: full ? C.ink : "#fff",
              background: full ? GREEN : "rgba(10,4,8,0.8)",
              border: `3px solid ${full ? GREEN : PINK}`,
              padding: "10px 28px",
              borderRadius: 999,
              letterSpacing: "0.05em",
              scale: String(full ? 0.7 + 0.3 * popSpring(frame, fps, fFull) : popSpring(frame, fps, 10)),
              boxShadow: full ? `0 0 40px ${GREEN}` : "none",
            }}
          >
            {full ? "¡GRUPO COMPLETO! 4/4" : `SALA DE CAZA · ${count}/4`}
          </div>
        </div>
      </AbsoluteFill>
      <GtaFx name="mh-mision" from={12} style={{ translate: "0 -110px" }} />
      <Bar active={1} />
      <Embers n={10} seed="cf" size={1.6} opacity={0.6} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 4. JUEGO LOCAL — radar que encuentra consolas cercanas
// =====================================================================
const RCX = 540;
const RCY = 830;
const RR = 420;

const Bolt: React.FC<{ x1: number; y1: number; x2: number; y2: number; at: number; seed: string }> = ({ x1, y1, x2, y2, at, seed }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const draw = lerp(frame, at, at + 6, 0, 1);
  const tick = Math.floor(frame / 2);
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const nl = Math.hypot(nx, ny) || 1;
  const pts: string[] = [];
  const N = 9;
  for (let k = 0; k <= N; k++) {
    const t = (k / N) * draw;
    const j = k === 0 || k === N ? 0 : (random(`${seed}${k}-${tick}`) - 0.5) * 34;
    pts.push(`${(x1 + (x2 - x1) * t + (nx / nl) * j).toFixed(1)},${(y1 + (y2 - y1) * t + (ny / nl) * j).toFixed(1)}`);
  }
  const flick = 0.75 + 0.25 * random(`${seed}f${tick}`);
  return (
    <g opacity={flick}>
      <polyline points={pts.join(" ")} fill="none" stroke={C.yellow} strokeWidth={16} opacity={0.3} strokeLinejoin="round" />
      <polyline points={pts.join(" ")} fill="none" stroke="#FFF6C9" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

const Local: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("local", q, startMs);
  const fLoc = w("local");
  const fOtras = w("otras");
  const fCons = w("consolas");
  const fCerca = w("cerca");
  const sats = [
    { x: 245, y: 600, r: -9, at: fOtras - 2 },
    { x: 835, y: 600, r: 9, at: fOtras + 4 },
    { x: 540, y: 1085, r: 0, at: fCons + 3 },
  ];
  const sh = useShake(fLoc - 2, 9, 14);
  const z = interpolate(frame, [0, dur], [1, 1.04]) * punch(frame, fps, fLoc - 2, 0.04);
  const ring = lerp(frame, fCerca - 2, fCerca + 10, 580, 440);
  const radarMask = `circle(${RR}px at ${RCX}px ${RCY}px)`;
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Wilds dark={0.6} rays={0.5} />
      <AbsoluteFill style={{ scale: String(z) }}>
        <AbsoluteFill style={{ clipPath: radarMask, background: `conic-gradient(from ${(frame * 6).toFixed(1)}deg at ${RCX}px ${RCY}px, rgba(255,46,136,0) 0deg, rgba(255,46,136,0) 290deg, rgba(255,46,136,0.42) 360deg)` }} />
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {[RR / 3, (2 * RR) / 3, RR].map((r, i) => (
            <circle key={i} cx={RCX} cy={RCY} r={r} fill="none" stroke={PINK_L} strokeOpacity={0.28} strokeWidth={2.5} />
          ))}
          <line x1={RCX - RR} y1={RCY} x2={RCX + RR} y2={RCY} stroke={PINK_L} strokeOpacity={0.18} strokeWidth={2} />
          <line x1={RCX} y1={RCY - RR} x2={RCX} y2={RCY + RR} stroke={PINK_L} strokeOpacity={0.18} strokeWidth={2} />
          {[0, 1, 2].map((k) => {
            const p = ((frame + k * 16) % 48) / 48;
            return <circle key={`p${k}`} cx={RCX} cy={RCY} r={80 + p * (RR - 80)} fill="none" stroke={PINK} strokeWidth={4} opacity={(1 - p) * 0.55} />;
          })}
          {sats.map((s, i) => (
            <Bolt key={i} x1={RCX} y1={RCY} x2={s.x} y2={s.y} at={s.at + 4} seed={`b${i}`} />
          ))}
          {frame >= fCerca - 2 ? (
            <circle
              cx={RCX}
              cy={RCY}
              r={ring}
              fill="none"
              stroke={C.yellow}
              strokeWidth={6}
              strokeDasharray="22 14"
              strokeDashoffset={-frame * 3}
              opacity={lerp(frame, fCerca - 2, fCerca + 4, 0, 1)}
            />
          ) : null}
        </svg>
        {sats.map((s, i) => (
          <React.Fragment key={i}>
            <Shockwave at={s.at} x={s.x} y={s.y} color={C.yellow} max={170} width={16} />
            <div style={{ position: "absolute", left: s.x - 115, top: s.y - 52, rotate: `${s.r}deg`, scale: String(frame >= s.at ? popSpring(frame, fps, s.at) : 0) }}>
              <Handheld w={230} glow={0.5} screen={<ScreenClaw at={s.at + 3} size={70} />} />
            </div>
          </React.Fragment>
        ))}
        <div style={{ position: "absolute", left: RCX - 200, top: RCY - 90, scale: String(popSpring(frame, fps, 0)) }}>
          <Handheld w={400} glow={0.8} screen={<ScreenClaw at={4} size={120} />} />
        </div>
      </AbsoluteFill>
      <Bar active={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 236, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 30 }}>
        <MaskLine delay={4} size={150} shadow={C.ink}>
          Juego
        </MaskLine>
        <Slam at={fLoc - 2} from={2.6} dur={5} style={{ paddingBottom: 8 }}>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 150, lineHeight: 1.02, color: PINK, textShadow: `6px 6px 0 ${C.ink}, 0 0 40px ${PINK}` }}>LOCAL</div>
        </Slam>
      </div>
      <Sparks at={fLoc - 2} x={720} y={320} n={28} seed="ll" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1168, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 44,
            color: C.ink,
            background: C.yellow,
            padding: "10px 28px",
            borderRadius: 999,
            textTransform: "uppercase",
            scale: String(frame >= fCerca - 2 ? popSpring(frame, fps, fCerca - 2) : 0),
            boxShadow: "0 0 40px rgba(255,210,63,0.6)",
          }}
        >
          Con otras consolas cerca
        </div>
      </div>
      <Embers n={10} seed="lof" size={1.6} opacity={0.6} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 5. EL PLAN DE CAPCOM — tablero de estrategia, juegos que entran en la consola, 3 cartas que se voltean
// =====================================================================
const GameCard: React.FC<{ w: number; hue: number }> = ({ w, hue }) => (
  <div
    style={{
      width: w,
      height: w * 1.4,
      borderRadius: 12,
      background: `linear-gradient(160deg, hsl(${hue} 70% 45%) 0%, hsl(${hue + 40} 60% 18%) 100%)`,
      border: "3px solid rgba(255,255,255,0.75)",
      boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: FONT_HEAD,
      fontSize: w * 0.5,
      color: "rgba(255,255,255,0.85)",
    }}
  >
    ?
  </div>
);

const ReCard: React.FC<{ n: number; x: number; y: number; rot: number; fIn: number; fFlip: number }> = ({ n, x, y, rot, fIn, fFlip }) => {
  const frame = useCurrentFrame();
  if (frame < fIn) return null;
  const p = lerp(frame, fIn, fIn + 6, 0, 1);
  const front = frame >= fFlip;
  const ang = front ? lerp(frame, fFlip, fFlip + 8, -90, 0, EASE_BACK) : lerp(frame, fFlip - 4, fFlip, 0, 90);
  const shine = lerp(frame, fFlip + 6, fFlip + 24, 0, 1, EASE_MOVE);
  const W = 214;
  const H = 300;
  return (
    <div
      style={{
        position: "absolute",
        left: x - W / 2,
        top: y - H / 2,
        width: W,
        height: H,
        perspective: "1000px",
        rotate: `${rot + (1 - p) * rot * 3}deg`,
        scale: String(interpolate(p, [0, 1], [1.9, 1])),
        translate: `0 ${(1 - p) * -160}px`,
        opacity: Math.min(1, p * 3),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${ang}deg)`,
          borderRadius: 20,
          overflow: "hidden",
          border: `4px solid ${front ? AMBER : PINK}`,
          background: front ? "linear-gradient(180deg, #2a1010 0%, #0b0708 100%)" : "linear-gradient(160deg, #3a0f24 0%, #12070d 100%)",
          boxShadow: `0 0 ${front ? 36 : 24}px ${front ? AMBER : PINK}, 0 20px 40px rgba(0,0,0,0.55)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        {front ? (
          <>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 52, lineHeight: 1.02, color: "#fff", textAlign: "center" }}>
              RESIDENT
              <br />
              EVIL
            </div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, color: C.ink, background: AMBER, padding: "4px 14px", borderRadius: 999 }}>REMAKE</div>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${-40 + shine * 140}%, rgba(255,255,255,0.35) ${-30 + shine * 140}%, rgba(255,255,255,0) ${-20 + shine * 140}%)` }} />
          </>
        ) : (
          <>
            <div style={{ position: "relative", width: 150, height: 150 }}>
              <ClawMark at={fIn - 10} size={150} rest={0.5} />
            </div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 96, lineHeight: 1, color: "#fff", textShadow: `0 0 24px ${PINK}` }}>{n}</div>
          </>
        )}
      </div>
    </div>
  );
};

const ROUTE = "M -60 1200 C 160 1150 120 900 320 900 C 470 900 420 1060 560 1010 C 680 970 700 860 760 830";

const Capcom: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("capcom", q, startMs);
  const fPlan = w("plan");
  const fCap = w("capcom");
  const fMas = w("mas");
  const fJuegos = w("juegos");
  const fComo = w("como");
  const fTres = w("3");
  const fRem = w("remakes");
  const fRes = w("resident");
  const shrink = lerp(frame, fComo - 4, fComo + 8, 0, 1, EASE_MOVE);
  const phase1 = 1 - lerp(frame, fComo - 2, fComo + 6, 0, 1);
  const sh = useShake(fTres - 2, 8, 12);
  const z = interpolate(frame, [0, dur], [1, 1.04]) * punch(frame, fps, fPlan - 2, 0.04) * punch(frame, fps, fTres - 2, 0.03);
  const absorbed = Array.from({ length: 6 }, (_, k) => fMas - 4 + k * 4 + 12).filter((t) => frame >= t).length;
  const screenFlash = Array.from({ length: 6 }, (_, k) => interpolate(frame, [fMas + 8 + k * 4, fMas + 14 + k * 4], [1, 0], clamp) * (frame >= fMas + 8 + k * 4 ? 1 : 0)).reduce((a, b) => Math.max(a, b), 0);
  const route = lerp(frame, 4, fCap + 6, 0, 1, EASE_MOVE);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Wilds dark={0.7} rays={0.4} />
      <AbsoluteFill style={{ scale: String(z) }}>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <pattern id="plangrid" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(${(-frame * 0.8).toFixed(1)} 0)`}>
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke={PINK_L} strokeOpacity="0.12" strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#plangrid)" />
          <g opacity={phase1}>
            <path d={ROUTE} fill="none" stroke={PINK} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} opacity={0.3} />
            <path d={ROUTE} fill="none" stroke={PINK_L} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} />
            {[
              [320, 900],
              [560, 1010],
            ].map(([x, y], i) => (
              <g key={i} opacity={lerp(frame, 10 + i * 8, 16 + i * 8, 0, 1)}>
                <circle cx={x} cy={y} r={16} fill={C.yellow} />
                <circle cx={x} cy={y} r={30} fill="none" stroke={C.yellow} strokeWidth={4} opacity={0.6} />
              </g>
            ))}
          </g>
        </svg>

        {/* la consola recibe juegos */}
        <div style={{ position: "absolute", left: 760 - 190, top: 830 - 86, opacity: phase1, scale: String(popSpring(frame, fps, 2) * (1 + 0.04 * screenFlash)) }}>
          <Handheld
            w={380}
            glow={0.5 + 0.8 * screenFlash}
            screen={
              <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #4a1426 0%, #12070d 75%)", alignItems: "center", justifyContent: "center" }}>
                {absorbed > 0 ? (
                  <div style={{ fontFamily: FONT_HEAD, fontSize: 110, lineHeight: 1, color: "#fff", textShadow: `0 0 24px ${PINK}`, scale: String(1 + 0.3 * screenFlash) }}>+</div>
                ) : (
                  <ScreenClaw at={6} size={110} />
                )}
                <AbsoluteFill style={{ background: "#fff", opacity: screenFlash * 0.7 }} />
              </AbsoluteFill>
            }
          />
        </div>
        {Array.from({ length: 6 }, (_, k) => {
          const t0 = fMas - 4 + k * 4;
          const p = lerp(frame, t0, t0 + 12, 0, 1, Easing.bezier(0.45, 0, 0.75, 1));
          if (frame < t0 || p >= 1) return null;
          const fromX = k % 2 ? 1160 : -80;
          const fromY = 1250 - (k % 3) * 120;
          const x = interpolate(p, [0, 1], [fromX, 760]);
          const y = interpolate(p, [0, 1], [fromY, 830]) - Math.sin(p * Math.PI) * 260;
          return (
            <div key={k} style={{ position: "absolute", left: x - 55, top: y - 77, scale: String(interpolate(p, [0, 1], [1, 0.15])), rotate: `${(1 - p) * (k % 2 ? 40 : -40)}deg`, opacity: phase1 }}>
              <GameCard w={110} hue={(k * 47) % 360} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 120, top: 1040, opacity: phase1 }}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontWeight: 900,
              fontSize: 40,
              color: "#fff",
              background: PINK,
              padding: "10px 26px",
              borderRadius: 999,
              scale: String(frame >= fJuegos - 2 ? popSpring(frame, fps, fJuegos - 2) : 0),
              boxShadow: `0 0 30px ${PINK}`,
            }}
          >
            + JUEGOS PARA SWITCH 2
          </div>
        </div>

        {/* 3 remakes */}
        {[0, 1, 2].map((k) => (
          <ReCard key={k} n={k + 1} x={[300, 540, 780][k]} y={[588, 568, 588][k]} rot={[-8, 0, 8][k]} fIn={fTres - 3 + k * 4} fFlip={fRes - 1 + k * 3} />
        ))}
        {[0, 1, 2].map((k) => (
          <Sparks key={k} at={fTres - 3 + k * 4 + 5} x={[300, 540, 780][k]} y={[700, 680, 700][k]} n={18} seed={`rc${k}`} speed={20} dur={16} />
        ))}
      </AbsoluteFill>

      {/* título: EL PLAN / DE CAPCOM (se encoge cuando llegan las cartas) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 226,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          scale: String(interpolate(shrink, [0, 1], [1, 0.56])),
          transformOrigin: "50% 0%",
        }}
      >
        <Slam at={fPlan - 3} from={2.4} dur={5}>
          <MetalText text="EL PLAN" size={168} top="#FFFFFF" mid="#FFF0F6" bot="#FFB3D1" shineAt={fCap + 8} />
        </Slam>
        <Slam at={fCap - 2} from={2.2} dur={5} style={{ marginTop: -10 }}>
          <MetalText text="DE CAPCOM" size={124} top="#FFEBB0" mid={AMBER} bot="#FF7A2E" shineAt={fCap + 14} />
        </Slam>
      </div>
      <Bar active={3} />
      <Sparks at={fPlan - 3} x={540} y={320} n={30} seed="cp" />
      <GtaFx name="mh-confirmado" from={fRem + 1} style={{ translate: "0 -95px" }} />
      <Embers n={10} seed="caf" size={1.6} opacity={0.6} />
    </AbsoluteFill>
  );
};

// =====================================================================
// 6. CIERRE — encuesta con toque en «SÍ» + «Te leo en comentarios»
// =====================================================================
const Cierre: React.FC<SceneProps> = ({ startMs, dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = (q: string) => wordF("cierre", q, startMs);
  const fSw = w("switch");
  const fTe = w("te");
  const fCom = w("comentarios");
  const fTap = fSw + 14;
  const tx = lerp(frame, fSw - 4, fTap - 2, 960, 330, EASE_MOVE);
  const ty = lerp(frame, fSw - 4, fTap - 2, 1250, 770, EASE_MOVE);
  const press = interpolate(frame, [fTap - 2, fTap, fTap + 3, fTap + 9], [1, 0.86, 1.08, 1], clamp);
  const sh = useShake(fTe - 2, 8, 12);
  const z = interpolate(frame, [0, dur], [1, 1.03]);
  return (
    <AbsoluteFill style={{ translate: `${sh.x}px ${sh.y}px` }}>
      <Wilds dark={0.55} rays={0.8} birds />
      <AbsoluteFill style={{ scale: String(z) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center" }}>
          <MaskLine delay={0} size={150} shadow={C.ink}>
            ¿Lo jugarás
          </MaskLine>
          <MaskLine delay={4} size={150} color={PINK_L} shadow={C.ink}>
            en Switch 2?
          </MaskLine>
        </div>
        <div style={{ position: "absolute", left: 120, right: 120, top: 650, display: "flex", gap: 40, justifyContent: "center" }}>
          {[
            { t: "SÍ", c: PINK },
            { t: "NO", c: C.red },
          ].map((b, i) => (
            <div
              key={b.t}
              style={{
                position: "relative",
                width: 360,
                height: 200,
                borderRadius: 30,
                background: b.c,
                color: "#fff",
                fontFamily: FONT_HEAD,
                fontSize: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                scale: String(popSpring(frame, fps, 6 + i * 4) * (i === 0 ? press : 1 + 0.03 * Math.sin((frame + 10) / 5))),
                boxShadow: `0 0 ${i === 0 && frame >= fTap ? 70 : 40}px ${b.c}`,
              }}
            >
              {b.t}
              {i === 0 && frame >= fTap ? (
                <div style={{ position: "absolute", right: -18, top: -18, width: 66, height: 66, borderRadius: 33, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", scale: String(popSpring(frame, fps, fTap)) }}>
                  <svg width={40} height={40} viewBox="0 0 40 40">
                    <path d="M 8 21 L 17 30 L 33 11" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <Shockwave at={fTap} x={330} y={750} color={PINK_L} max={300} width={20} />
        <Sparks at={fTap} x={330} y={750} n={22} seed="ct" speed={20} dur={16} />
        {frame >= fSw - 4 && frame < fTap + 16 ? (
          <div style={{ position: "absolute", left: tx - 38, top: ty - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.9)", border: `6px solid ${C.ink}`, scale: String(frame >= fTap - 2 && frame < fTap + 4 ? 0.8 : 1), opacity: interpolate(frame, [fTap + 8, fTap + 16], [1, 0], clamp) }} />
        ) : null}
        <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center" }}>
          <Slam at={fTe - 2} from={2.4} dur={5} rotate={-8}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 84, lineHeight: 1.15, color: "#fff", background: PINK, padding: "0 30px 4px", borderRadius: 16, rotate: "-2deg", boxShadow: `0 10px 0 ${C.ink}, 0 0 50px ${PINK}` }}>
              TE LEO EN COMENTARIOS
            </div>
          </Slam>
        </div>
        <div style={{ position: "absolute", left: 540 - 105, top: 1036, scale: String(frame >= fCom - 2 ? popSpring(frame, fps, fCom - 2) : 0), rotate: `${Math.sin(frame / 5) * 5}deg` }}>
          <CommentBubble w={210} />
        </div>
        {[0, 1, 2, 3].map((k) => {
          const t0 = fCom + k * 5;
          const p = lerp(frame, t0, t0 + 40, 0, 1, Easing.bezier(0.2, 0.6, 0.4, 1));
          if (frame < t0) return null;
          const x = [170, 880, 250, 820][k];
          return (
            <div key={k} style={{ position: "absolute", left: x - 40, top: 1180 - p * 420, opacity: 1 - p, rotate: `${Math.sin(frame / 6 + k) * 10}deg`, scale: String(0.4 + 0.3 * k * 0.3 + 0.2) }}>
              <CommentBubble w={110} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1236, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 800, fontSize: 28, color: "#fff", opacity: lerp(frame, 10, 20, 0, 0.75) }}>
          Fuentes: Capcom · Nintendo Life · VGC
        </div>
      </AbsoluteFill>
      <Bar active={4} />
      <Embers n={12} seed="cif" size={1.6} opacity={0.6} />
    </AbsoluteFill>
  );
};

// =====================================================================
// MINIATURA (portada TikTok 1080×1920; zona clave y 240-1680)
// =====================================================================
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: "#0a0406" }}>
    <Wilds dark={0.22} birds={false} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 44, color: "#fff", background: C.red, padding: "10px 26px", borderRadius: 10, letterSpacing: "0.08em" }}>● ÚLTIMA HORA</div>
      <div style={{ marginTop: 18 }}>
        <MetalText text="MONSTER HUNTER" size={140} top="#FFEBB0" mid={AMBER} bot="#FF7A2E" shineAt={-100} />
      </div>
      <div style={{ position: "relative", marginTop: -6 }}>
        <ClawMark at={-40} size={440} rest={0.8} style={{ left: "50%", top: "50%", marginLeft: -220, marginTop: -225 }} />
        <MetalText text="WILDS" size={240} top="#FFFFFF" mid="#FFF0F6" bot="#FFB3D1" shineAt={-100} glow={PINK} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 540 - 300, top: 790 }}>
      <Handheld
        w={600}
        glow={0.9}
        screen={
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, #4a1426 0%, #160a12 72%)", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 220, height: 220, marginLeft: -110, marginTop: -110 }}>
              <ClawMark at={-40} size={220} rest={0.6} />
            </div>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 76, color: "#fff", textShadow: `0 0 26px ${PINK}, 0 5px 0 ${C.ink}` }}>¡A CAZAR!</div>
          </AbsoluteFill>
        }
      />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 130, lineHeight: 1.1, color: C.ink, background: C.yellow, padding: "0 40px 4px", borderRadius: 18, boxShadow: `0 12px 0 ${C.ink}, 0 0 70px rgba(255,210,63,0.6)` }}>YA EN SWITCH 2</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1350, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 46, color: "#fff", background: PINK, padding: "10px 28px", borderRadius: 999, boxShadow: `0 0 40px ${PINK}` }}>CON JUEGO CRUZADO</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1620, textAlign: "center", fontFamily: FONT_BODY, fontWeight: 900, fontSize: 40, color: "#fff", opacity: 0.9 }}>VIDEOJUEGOS · TE LO CUENTO EN 1 MINUTO</div>
  </AbsoluteFill>
);

export const SCENES: SceneDef[] = [
  { key: "hook", firstSeg: "hook", C: Hook },
  { key: "lema", firstSeg: "lema", C: LemaWild, Enter: enterB, overlap: TEAR, sfx: null },
  { key: "cross", firstSeg: "cross", C: Cross, Enter: enterA, overlap: TEAR, sfx: null },
  { key: "local", firstSeg: "local", C: Local, Enter: enterB, overlap: TEAR, sfx: null },
  { key: "capcom", firstSeg: "capcom", C: Capcom, Enter: enterA, overlap: TEAR, sfx: null },
  { key: "cierre", firstSeg: "cierre", C: Cierre, Enter: enterB, overlap: TEAR, sfx: null },
];

// sfx: impact, whoosh, whoosh_down, riser, pop, ding, glitch, shutter, cash, slash, boom, roar, lock, stamp, tick, shimmer
const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.5 }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={90} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);
const sceneF = (id: string) => msToF(seg(id).startMs - 160);
export const SfxCues: React.FC = () => {
  const at = (segId: string, q: string, n = 0) => wordF(segId, q, 0, n);
  return (
    <>
      {/* gancho: zarpazo + golpe, rugido en WILDS, consola, 100 % y ¡SALE HOY! */}
      <Sfx at={0} src="boom" volume={0.45} />
      <Sfx at={0} src="slash" volume={0.5} />
      <Sfx at={at("hook", "wilds") - 2} src="roar" volume={0.4} />
      <Sfx at={at("hook", "wilds") - 1} src="impact" volume={0.35} />
      <Sfx at={at("hook", "switch") - 13} src="whoosh" volume={0.35} />
      <Sfx at={at("hook", "switch")} src="pop" volume={0.3} />
      <Sfx at={at("hook", "hoy") - 6} src="ding" volume={0.28} />
      <Sfx at={at("hook", "hoy") - 2} src="impact" volume={0.5} />
      {/* zarpazo en cada cambio de escena */}
      {["lema", "cross", "local", "capcom", "cierre"].map((id) => (
        <Sfx key={id} at={sceneF(id) - 1} src="slash" volume={0.5} />
      ))}
      <Sfx at={at("lema", "menos") - 2} src="stamp" volume={0.45} />
      <Sfx at={at("lema", "minuto")} src="ding" volume={0.28} />
      <Sfx at={at("cross", "cruzado") - 3} src="impact" volume={0.38} />
      <Sfx at={at("cross", "cruzado") + 6} src="shimmer" volume={0.3} />
      <Sfx at={at("cross", "playstation") - 1} src="lock" volume={0.42} />
      <Sfx at={at("cross", "xbox") - 1} src="lock" volume={0.42} />
      <Sfx at={at("cross", "pc") - 1} src="lock" volume={0.42} />
      <Sfx at={at("cross", "pc") + 9} src="shimmer" volume={0.3} />
      <Sfx at={at("local", "local") - 2} src="impact" volume={0.4} />
      <Sfx at={at("local", "otras") - 2} src="pop" volume={0.3} />
      <Sfx at={at("local", "otras") + 4} src="pop" volume={0.3} />
      <Sfx at={at("local", "consolas") + 3} src="pop" volume={0.3} />
      <Sfx at={at("local", "cerca") - 2} src="ding" volume={0.25} />
      <Sfx at={at("capcom", "plan") - 3} src="impact" volume={0.4} />
      <Sfx at={at("capcom", "capcom") - 2} src="stamp" volume={0.38} />
      <Sfx at={at("capcom", "mas") - 4} src="whoosh" volume={0.3} />
      <Sfx at={at("capcom", "juegos") - 2} src="pop" volume={0.3} />
      <Sfx at={at("capcom", "3") - 3} src="stamp" volume={0.35} />
      <Sfx at={at("capcom", "3") + 1} src="stamp" volume={0.3} />
      <Sfx at={at("capcom", "3") + 5} src="stamp" volume={0.3} />
      <Sfx at={at("capcom", "remakes") + 10} src="stamp" volume={0.45} />
      <Sfx at={at("capcom", "resident") - 2} src="whoosh" volume={0.3} />
      <Sfx at={at("capcom", "resident") + 3} src="shimmer" volume={0.3} />
      <Sfx at={at("cierre", "switch") + 14} src="lock" volume={0.4} />
      <Sfx at={at("cierre", "te") - 2} src="impact" volume={0.35} />
      <Sfx at={at("cierre", "comentarios")} src="pop" volume={0.45} />
    </>
  );
};

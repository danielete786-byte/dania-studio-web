/**
 * TRANSICIONES Y MARCAS TEMATIZADAS — cada vídeo usa la familia del TEMA de su noticia.
 * El zarpazo / arañazo de fx.tsx (makeSlashEnter, tearClip + SlashStrokes, SlashMark) queda SOLO para noticias de
 * acción, monstruos, terror o peleas; no es el estilo por defecto.
 *
 * Mismo uso que makeSlashEnter (dura TEAR fotogramas y tapa del todo la escena anterior antes de que desaparezca):
 *   const enterA = makeEnter("bars", 1); const enterB = makeEnter("bars", -1);          // a nivel de módulo
 *   SCENES: { key, firstSeg, C, Enter: enterA, overlap: TEAR, sfx: null }  +  <Sfx at={sceneF(id) - 1} src={TRANS_SFX.bars} />
 *   Apertura del gancho: const Open = makeEnter(kind, 1, color, light, -3) y <Open><Mundo /></Open> (sin SlashStrokes)
 *
 *   Tema de la noticia                         kind      dir 1 / -1                         Marca de impacto            SFX
 *   IA, software, chips, ciberseguridad        "glitch"  deriva a la dcha / izda            Glitchy (texto), TargetMark  glitch
 *   Bolsa, dinero, resultados, despidos        "bars"    velas que suben / caen (crisis)     ArrowMark ▼▲, CircleMark    bars
 *   Videojuegos, consolas, lanzamientos        "pixel"   píxeles desde la izda / dcha        PixelBurst, TargetMark       blip
 *   Filtraciones, rumores, informes, leyes     "scan"    escáner de arriba / de abajo        CircleMark                   scan
 *   Cine, series, cámaras, móviles             "iris"    diafragma gira a un lado / otro     CircleMark                   shutter
 *   Espacio, ciencia, cohetes, satélites       "warp"    salto (igual en los dos)            TargetMark                   warp
 *   Acción, monstruos, terror, peleas          "slash"   = makeSlashEnter de fx.tsx          SlashMark                    slash
 * Se pueden combinar dos familias si la noticia mezcla temas (p. ej. IA + bolsa: apertura "glitch", cortes "bars"),
 * pero cada vídeo con una sola familia principal.
 */
import React, { useId } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { EASE_BACK, lerp, makeSlashEnter, SpeedLines, TEAR } from "./fx";
import { C, clamp } from "./lib";

export type TransKind = "glitch" | "bars" | "pixel" | "scan" | "iris" | "warp" | "slash";
/** Sonido del corte de cada familia (archivos de public/sfx). */
export const TRANS_SFX: Record<TransKind, string> = { glitch: "glitch", bars: "bars", pixel: "blip", scan: "scan", iris: "shutter", warp: "warp", slash: "slash" };

const CYAN = "#00F0FF";
const MAGENTA = "#FF2BD6";
const UP = "#3DFF9A";
const DOWN = "#FF3B4E";
const W = 1080;
const H = 1920;
/** A partir de este fotograma la escena nueva ya tapa todo (la anterior se desmonta en TEAR). */
const DONE = TEAR - 1;
const useSvgId = (prefix: string) => prefix + useId().replace(/[^a-zA-Z0-9_-]/g, "");

type EP = { children: React.ReactNode; dir: 1 | -1; color: string; light: string; start: number };

// ---------------------------------------------------------------- IA / tecnología: glitch digital
const GlitchEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const amp = interpolate(f, [0, DONE - 1], [1, 0], { ...clamp, easing: Easing.bezier(0.3, 0, 0.6, 1) });
  const step = Math.floor(f / 2);
  const N = 7;
  const cuts = [0, ...Array.from({ length: N - 1 }, (_, i) => random(`gc${step}-${i}`) * H).sort((a, b) => a - b), H];
  const sc = lerp(f, 0, DONE, 1.06, 1);
  return (
    <AbsoluteFill>
      {cuts.slice(0, -1).map((y0, i) => {
        const y1 = cuts[i + 1];
        if (y1 - y0 < 2 || (f < 3 && random(`gs${step}-${i}`) < 0.35)) return null;
        const off = (random(`go${step}-${i}`) - 0.5) * 2 * 260 * amp + dir * 50 * amp;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${y0.toFixed(0)}px 0 ${(H - y1).toFixed(0)}px 0)`, translate: `${off.toFixed(1)}px 0`, scale: String(sc) }}>
            {children}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
        {Array.from({ length: 9 }, (_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: random(`gx${step}-${k}`) * 700 - 200,
              top: random(`gy${step}-${k}`) * H,
              width: 200 + random(`gw${step}-${k}`) * 900,
              height: 4 + random(`gh${step}-${k}`) * 46,
              background: [CYAN, MAGENTA, color, light][k % 4],
              opacity: 0.75 * amp,
            }}
          />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0px, rgba(0,0,0,0.3) 2px, transparent 2px, transparent 5px)", opacity: amp }} />
      <AbsoluteFill style={{ background: color, mixBlendMode: "screen", opacity: interpolate(f, [0, 1, 4], [0.45, 0.3, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- bolsa / dinero: velas de bolsa que suben (o caen)
const BarsEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("barsBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const N = 9;
  const CW = W / N;
  const rising = dir === 1;
  const cols = Array.from({ length: N }, (_, i) => {
    // empiezan las columnas de la derecha: la línea que une las velas sube a la derecha (alza) o baja (caída)
    const order = N - 1 - i;
    const d = order * 0.5 + random(`bd${i}`) * 1.0;
    const p = interpolate(f, [d, d + 6.5], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.8, 0.4, 1) });
    const edge = rising ? H - p * (H + 60) : p * (H + 60);
    return { x: i * CW, p, edge };
  });
  const rects = cols
    .map(({ x, edge }) => (rising ? `M ${x - 1} ${edge.toFixed(1)} H ${x + CW + 1} V ${H} H ${x - 1} Z` : `M ${x - 1} 0 H ${x + CW + 1} V ${edge.toFixed(1)} H ${x - 1} Z`))
    .join(" ");
  const pts = cols.map((c) => `${(c.x + CW / 2).toFixed(1)},${c.edge.toFixed(1)}`).join(" ");
  const tone = rising ? UP : DOWN;
  const fade = interpolate(f, [DONE - 3, DONE], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `path("${rects}")` }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: fade, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        {cols.map((c, i) =>
          c.p > 0.01 && c.p < 0.995 ? (
            <g key={i}>
              <line x1={c.x + CW / 2} x2={c.x + CW / 2} y1={c.edge - 80} y2={c.edge + 80} stroke={i % 3 === 1 ? (rising ? DOWN : UP) : tone} strokeWidth={5} />
              <rect x={c.x + CW * 0.27} y={c.edge - 36} width={CW * 0.46} height={72} rx={7} fill={i % 3 === 1 ? (rising ? DOWN : UP) : tone} />
            </g>
          ) : null,
        )}
        <polyline points={pts} fill="none" stroke={color} strokeWidth={26} strokeLinejoin="round" filter={`url(#${blurId})`} opacity={0.85} />
        <polyline points={pts} fill="none" stroke={light} strokeWidth={9} strokeLinejoin="round" />
        <polyline points={pts} fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- videojuegos: fundido de píxeles 8 bits
const PixelEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const S = 90;
  const COLS = 12;
  const ROWS = 22;
  let d = "";
  const lit: { x: number; y: number; k: number }[] = [];
  for (let r = 0; r < ROWS; r++) {
    let run = -1;
    for (let c = 0; c <= COLS; c++) {
      let on = false;
      if (c < COLS) {
        const cc = dir === 1 ? c : COLS - 1 - c;
        const tc = ((cc + r * 0.5) / (COLS - 1 + (ROWS - 1) * 0.5)) * 7.5 + random(`pt${c}_${r}`) * 2.5;
        on = f >= tc;
        if (f >= tc - 1.5 && f < tc + 1) lit.push({ x: c * S, y: r * S, k: (c + r) % 3 });
      }
      if (on && run < 0) run = c;
      if (!on && run >= 0) {
        d += `M ${run * S} ${r * S} H ${c * S} V ${(r + 1) * S} H ${run * S} Z `;
        run = -1;
      }
    }
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: d ? `path("${d}")` : "inset(100%)" }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {lit.map((p, i) => (
          <rect key={i} x={p.x + 6} y={p.y + 6} width={S - 12} height={S - 12} fill={[color, light, "#FFFFFF"][p.k]} opacity={0.92} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- filtraciones / informes: escáner
const ScanEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.55, 1) });
  const y = dir === 1 ? p * H : H - p * H;
  const clip = dir === 1 ? `inset(0 0 ${(H - y).toFixed(1)}px 0)` : `inset(${y.toFixed(1)}px 0 0 0)`;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: dir === 1 ? y - 240 : y,
          height: 240,
          background: `linear-gradient(${dir === 1 ? "180deg" : "0deg"}, rgba(0,0,0,0), ${color}77)`,
          mixBlendMode: "screen",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 16, height: 32, background: light, filter: "blur(12px)", opacity: 0.95 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 3, height: 6, background: "#fff" }} />
      {Array.from({ length: 16 }, (_, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: k * 68 + random(`sk${k}`) * 30,
            top: dir === 1 ? y - 26 - random(`sh${k}-${f}`) * 34 : y + 10,
            width: 5,
            height: 10 + random(`sl${k}-${f}`) * 26,
            background: k % 3 ? light : "#fff",
            opacity: 0.85,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cine / cámaras: diafragma que se abre
const IrisEnter: React.FC<EP> = ({ children, dir, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("irisBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.3, 1) });
  const R = p * 1320;
  const rot = dir * 70 * (1 - p);
  const pts = Array.from({ length: 6 }, (_, k) => {
    const a = ((rot + k * 60) * Math.PI) / 180;
    return [540 + R * Math.cos(a), 960 + R * Math.sin(a)];
  });
  const poly = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  const ptsStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: poly, scale: String(lerp(f, 0, DONE, 1.15, 1)) }}>{children}</AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>
        {pts.map(([x, y], k) => {
          const [x2, y2] = pts[(k + 1) % 6];
          const len = Math.hypot(x2 - x, y2 - y) || 1;
          return <line key={k} x1={x} y1={y} x2={x - ((x2 - x) / len) * 1100} y2={y - ((y2 - y) / len) * 1100} stroke={light} strokeWidth={4} opacity={0.55} />;
        })}
        <polygon points={ptsStr} fill="none" stroke={color} strokeWidth={28} filter={`url(#${blurId})`} opacity={0.85} />
        <polygon points={ptsStr} fill="none" stroke={light} strokeWidth={8} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- espacio / ciencia: salto al hiperespacio
const WarpEnter: React.FC<EP> = ({ children, color, light, start }) => {
  const f = useCurrentFrame() - start;
  const blurId = useSvgId("warpBlur");
  if (f < 0) return null;
  if (f >= DONE) return <AbsoluteFill>{children}</AbsoluteFill>;
  const p = interpolate(f, [0, DONE - 1], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1) });
  const r = p * 1180;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r.toFixed(1)}px at 540px 960px)`, scale: String(lerp(f, 0, DONE, 0.6, 1, Easing.bezier(0.2, 0.8, 0.3, 1))) }}>
        {children}
      </AbsoluteFill>
      <SpeedLines cx={540} cy={960} opacity={1 - p} />
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <circle cx={540} cy={960} r={r} fill="none" stroke={color} strokeWidth={10 + 40 * (1 - p)} filter={`url(#${blurId})`} />
        <circle cx={540} cy={960} r={r} fill="none" stroke={light} strokeWidth={6} />
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [DONE - 4, DONE - 2, DONE], [0, 0.35, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const KINDS = { glitch: GlitchEnter, bars: BarsEnter, pixel: PixelEnter, scan: ScanEnter, iris: IrisEnter, warp: WarpEnter };

/**
 * Envoltorio de entrada para SceneDef.Enter (o para la apertura del gancho con `start` negativo, p. ej. -3).
 * Llámalo a nivel de módulo, nunca dentro de un componente (crearía un componente nuevo en cada fotograma).
 */
export const makeEnter = (kind: TransKind, dir: 1 | -1 = 1, color?: string, light?: string, start = 0): React.FC<{ children: React.ReactNode }> => {
  if (kind === "slash") return makeSlashEnter(dir, color, light);
  const Comp = KINDS[kind];
  const Enter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <Comp dir={dir} color={color ?? C.nv} light={light ?? C.nvLight} start={start}>
      {children}
    </Comp>
  );
  return Enter;
};

// =====================================================================
// MARCAS DE IMPACTO TEMATIZADAS (en vez del arañazo SlashMark)
// =====================================================================
/** Bolsa: tres chevrones ▼ (o ▲) que caen en cascada detrás de una cifra. Colócala como SlashMark (style con left/top). */
export const ArrowMark: React.FC<{ at: number; size: number; dir?: "down" | "up"; color?: string; light?: string; rest?: number; style?: React.CSSProperties }> = ({
  at,
  size,
  dir = "down",
  color,
  light,
  rest = 0.75,
  style,
}) => {
  const frame = useCurrentFrame();
  const glowId = useSvgId("arrowGlow");
  const t = frame - at;
  if (t < -1) return null;
  const sgn = dir === "down" ? 1 : -1;
  const col = color ?? (dir === "down" ? DOWN : UP);
  const lit = light ?? (dir === "down" ? "#FF8A95" : "#A6FFD0");
  const settle = interpolate(t, [10, 22], [1, rest], clamp);
  return (
    <svg viewBox="-100 -100 200 200" width={size} height={size} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}>
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      {[0, 1, 2].map((k) => {
        const tk = t - k * 2;
        const a = interpolate(tk, [0, 3], [0, 1], clamp);
        const y = (k - 1) * 46 * sgn + interpolate(tk, [0, 7], [-70 * sgn, 0], { ...clamp, easing: EASE_BACK });
        const d = `M -72 ${-30 * sgn} L 0 ${30 * sgn} L 72 ${-30 * sgn}`;
        return (
          <g key={k} transform={`translate(0 ${y.toFixed(1)})`} opacity={a * settle * (0.45 + 0.275 * k)}>
            <path d={d} stroke={col} strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#${glowId})`} />
            <path d={d} stroke={lit} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
    </svg>
  );
};

/** Rotulador: elipse a mano alzada que se dibuja alrededor de una cifra o palabra (noticias, informes, cine). */
export const CircleMark: React.FC<{ at: number; w: number; h: number; color?: string; width?: number; dur?: number; style?: React.CSSProperties }> = ({
  at,
  w,
  h,
  color = "#FFD23F",
  width = 12,
  dur = 9,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = -Math.PI * 0.62 + (i / 64) * 1.12 * 2 * Math.PI;
    const k = 1 + 0.035 * Math.sin(i * 0.7) + 0.07 * (i / 64);
    pts.push(`${(w / 2 + Math.cos(a) * (w / 2) * k).toFixed(1)} ${(h / 2 + Math.sin(a) * (h / 2) * k).toFixed(1)}`);
  }
  const draw = interpolate(t, [0, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.2, 1) });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", rotate: "-4deg", ...style }}>
      <path d={`M ${pts.join(" L ")}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
    </svg>
  );
};

/** HUD: cuatro esquinas que se cierran sobre el objetivo y lo «fijan» (videojuegos, tecnología, espacio). */
export const TargetMark: React.FC<{ at: number; size: number; color?: string; light?: string; style?: React.CSSProperties }> = ({ at, size, color, light, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const col = color ?? C.nv;
  const lit = light ?? C.nvLight;
  const s = interpolate(t, [0, 8], [1.7, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1) });
  const op = interpolate(t, [0, 3], [0, 1], clamp);
  const c = size / 2;
  const L = size * 0.18;
  const lock = interpolate(t, [8, 16], [0, 1], clamp);
  const corner = (x: number, y: number, sx: number, sy: number) => `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  return (
    <svg width={size} height={size} style={{ position: "absolute", overflow: "visible", pointerEvents: "none", ...style }}>
      <g transform={`translate(${c} ${c}) scale(${s.toFixed(3)}) translate(${-c} ${-c})`} opacity={op}>
        {[corner(0, 0, 1, 1), corner(size, 0, -1, 1), corner(0, size, 1, -1), corner(size, size, -1, -1)].map((d, i) => (
          <path key={i} d={d} fill="none" stroke={lit} strokeWidth={10} strokeLinecap="square" />
        ))}
      </g>
      <circle cx={c} cy={c} r={c * 0.8} fill="none" stroke={col} strokeWidth={5} strokeDasharray="20 14" transform={`rotate(${(t * 2).toFixed(1)} ${c} ${c})`} opacity={op * 0.8} />
      {t >= 8 ? <circle cx={c} cy={c} r={c * (0.8 + 0.5 * lock)} fill="none" stroke="#fff" strokeWidth={6 * (1 - lock)} opacity={1 - lock} /> : null}
    </svg>
  );
};

/** Videojuegos: estallido de píxeles cuadrados con gravedad (en vez de chispas). */
export const PixelBurst: React.FC<{ at: number; x: number; y: number; seed: string; n?: number; size?: number; speed?: number; dur?: number; colors?: string[] }> = ({
  at,
  x,
  y,
  seed,
  n = 26,
  size = 18,
  speed = 26,
  dur = 22,
  colors,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dur) return null;
  const pal = colors ?? ["#FFFFFF", C.nvLight, C.nv, "#FFD23F"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const v = speed * (0.35 + 0.65 * random(`${seed}v${i}`));
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 0.9 * t * t;
        const s = Math.round((size * (0.5 + random(`${seed}s${i}`))) / 6) * 6;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: Math.round(px / 6) * 6, top: Math.round(py / 6) * 6, width: s, height: s, background: pal[i % pal.length], opacity: 1 - t / dur }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** IA / tecnología: el texto que envuelve tiembla con separación RGB y franjas desplazadas durante `dur` fotogramas. */
export const Glitchy: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dur = 10, children, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const on = t >= 0 && t < dur;
  const amp = on ? 1 - t / dur : 0;
  const step = Math.floor(frame / 2);
  const split = 12 * amp;
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        filter: on ? `drop-shadow(${-split}px 0 0 ${CYAN}) drop-shadow(${split}px 0 0 ${MAGENTA})` : undefined,
        ...style,
      }}
    >
      <div style={{ visibility: on ? "hidden" : "visible" }}>{children}</div>
      {on
        ? [0, 1, 2, 3].map((k) => (
            <div
              key={k}
              style={{
                position: "absolute",
                inset: 0,
                clipPath: `inset(${k * 25}% 0 ${75 - k * 25}% 0)`,
                translate: `${((random(`gl${step}-${k}`) - 0.5) * 70 * amp).toFixed(1)}px 0`,
              }}
            >
              {children}
            </div>
          ))
        : null}
    </div>
  );
};
